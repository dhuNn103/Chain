const crypto = require('crypto');
const fs = require('fs');
const fsp = require('fs').promises;
const path = require('path');
const config = require('../config');
const db = require('../db/database');
const logger = require('../logger');

// Constant-time string comparison to prevent timing attacks
function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Run dummy comparison of same length to prevent timing leaks based on string length
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function normalizePhone(ph) {
  if (!ph) return '';
  return String(ph).replace(/[\s\.\-\(\)]/g, '').replace(/^\+84/, '0');
}

function maskEmail(email) {
  if (!email || !email.includes('@')) return email || '';
  const [name, domain] = email.split('@');
  if (name.length <= 2) return `${name[0]}*@${domain}`;
  return `${name[0]}${'*'.repeat(Math.max(1, name.length - 2))}${name.slice(-1)}@${domain}`;
}

function maskPhone(phone) {
  if (!phone) return '';
  const clean = normalizePhone(phone);
  if (clean.length < 6) return clean;
  return `${clean.slice(0, 3)}****${clean.slice(-3)}`;
}

// One password policy shared by interactive changes, OTP resets and state updates.
function passwordPolicyError(value) {
  const password = String(value ?? '');
  if (password.length < 8 || password.length > 256) {
    return 'Mật khẩu phải có từ 8 đến 256 ký tự.';
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return 'Mật khẩu phải gồm chữ hoa, chữ thường, số và ký tự đặc biệt.';
  }
  return null;
}

class AuthService {
  constructor() {
    this.sessionFile = config.SESSION_FILE || path.join(__dirname, '..', '.sessions.json');
    // Map: token -> { username, role, expiresAt }
    this.tokens = new Map();
    // Map: username -> { n: number, until: number }
    this.fails = new Map();
    // Map: username -> { otp, expiresAt, attempts, method, maskedTarget, createdAt }
    this.resetOtps = new Map();
    // Password recovery throttles: 5 OTP requests / IP / 15 min, one OTP / account / 60 sec.
    this.resetRequestIpHits = new Map();
    this.resetAccountCooldowns = new Map();
    // Separate IP limiter for OTP verification; OTP records also cap guesses at 5.
    this.resetVerifyIpHits = new Map();
    this.saveTimer = null;

    this.loadSessions();

    // Periodic cleanup of expired tokens and old lockout records every 5 minutes
    this.cleanupTimer = setInterval(() => this.cleanup(), 5 * 60 * 1000);
    if (this.cleanupTimer.unref) this.cleanupTimer.unref();
  }

  // Load persistent sessions from disk on startup
  loadSessions() {
    if (!fs.existsSync(this.sessionFile)) return;
    try {
      const content = fs.readFileSync(this.sessionFile, 'utf8');
      const parsed = JSON.parse(content);
      const now = Date.now();
      if (Array.isArray(parsed)) {
        let loadedCount = 0;
        for (const item of parsed) {
          if (item && item.token && item.expiresAt > now) {
            this.tokens.set(item.token, {
              username: item.username,
              role: item.role,
              expiresAt: item.expiresAt
            });
            loadedCount++;
          }
        }
        if (loadedCount > 0) {
          logger.info(`Đã khôi phục ${loadedCount} phiên đăng nhập hợp lệ từ đĩa.`);
        }
      }
    } catch (_) {}
  }

  // Debounced session persistence
  scheduleSaveSessions() {
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(async () => {
      this.saveTimer = null;
      try {
        const list = [];
        for (const [token, data] of this.tokens.entries()) {
          list.push({ token, ...data });
        }
        await fsp.writeFile(this.sessionFile, JSON.stringify(list), 'utf8');
      } catch (_) {}
    }, 150);
  }

  // Generate cryptographically secure session token
  generateToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Cleanup expired tokens, old lockout records and expired reset OTPs
  cleanup() {
    const now = Date.now();
    let changed = false;
    for (const [token, data] of this.tokens.entries()) {
      if (data.expiresAt && data.expiresAt < now) {
        this.tokens.delete(token);
        changed = true;
      }
    }
    for (const [username, failData] of this.fails.entries()) {
      const lockExpired = !failData.until || failData.until <= now;
      const lastFailureAt = Number(failData.lastFailureAt || failData.updatedAt || 0);
      const idleTooLong = !lastFailureAt || now - lastFailureAt >= 15 * 60 * 1000;
      // Keep active lockouts, but do not retain stale counters/unknown usernames forever.
      if (lockExpired && (!failData.n || idleTooLong)) {
        this.fails.delete(username);
      }
    }
    for (const [username, otpData] of this.resetOtps.entries()) {
      if (otpData.expiresAt < now) this.resetOtps.delete(username);
    }
    for (const [username, until] of this.resetAccountCooldowns.entries()) {
      if (until <= now) this.resetAccountCooldowns.delete(username);
    }
    for (const limiter of [this.resetRequestIpHits, this.resetVerifyIpHits]) {
      for (const [ip, timestamps] of limiter.entries()) {
        const active = timestamps.filter(timestamp => now - timestamp < 15 * 60 * 1000);
        if (active.length) limiter.set(ip, active);
        else limiter.delete(ip);
      }
    }
    if (changed) {
      this.scheduleSaveSessions();
    }
  }

  // Authenticate user with credentials using constant-time check
  login(username, password) {
    const uStr = String(username || '').trim();
    const users = (db.state && Array.isArray(db.state.users)) ? db.state.users : [];
    // Priority exact match, fallback to case-insensitive match
    const user = users.find(x => x && x.u === uStr) || 
                 users.find(x => x && x.u && x.u.toLowerCase() === uStr.toLowerCase());
    const failKey = user ? user.u.toLowerCase() : uStr.toLowerCase();
    const failRecord = this.fails.get(failKey) || { n: 0, until: 0 };
    const now = Date.now();
    // Enforce the 15-minute inactivity window on the request path as well as
    // in periodic cleanup, so a new attempt cannot inherit a stale counter.
    if (!failRecord.until && failRecord.lastFailureAt && now - failRecord.lastFailureAt >= 15 * 60 * 1000) {
      failRecord.n = 0;
      failRecord.until = 0;
      this.fails.delete(failKey);
    }

    // Check account lockout (Protects all accounts against brute-force attacks)
    if (failRecord.until > now) {
      const waitMinutes = Math.ceil((failRecord.until - now) / 60000);
      return {
        success: false,
        status: 429,
        error: `Tài khoản bị khóa do nhập sai quá 5 lần. Vui lòng thử lại sau ${waitMinutes} phút.`
      };
    }

    // Verify username and password using timingSafeEqual
    let passwordMatches = false;
    if (user && typeof user.p === 'string') {
      const match = user.p.match(/^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/i);
      if (match) {
        const actual = crypto.scryptSync(String(password), Buffer.from(match[1], 'hex'), 64);
        passwordMatches = timingSafeEqual(actual.toString('hex'), match[2].toLowerCase());
      } else {
        passwordMatches = timingSafeEqual(user.p, String(password));
        if (passwordMatches) {
          user.p = db.hashPassword(password);
          db.bump();
        }
      }
    }

    if (!user || !passwordMatches) {
      failRecord.n++;
      failRecord.lastFailureAt = now;
      if (failRecord.n >= config.LOGIN_MAX_FAILURES) {
        failRecord.until = now + config.LOGIN_LOCKOUT_TIME_MS;
        failRecord.n = 0;
        logger.warn(`Tài khoản ${failKey} bị tạm khóa 15 phút do 5 lần đăng nhập sai.`);
      }
      this.fails.set(failKey, failRecord);
      return {
        success: false,
        status: 401,
        error: 'Tên đăng nhập hoặc mật khẩu không chính xác.'
      };
    }

    // Check if account is active
    if (user.st !== 'active') {
      return {
        success: false,
        status: 403,
        error: 'Tài khoản đã bị khóa hoặc vô hiệu hóa.'
      };
    }

    // Reset failure counter on successful login
    this.fails.delete(failKey);

    // Create session token with sliding TTL
    const token = this.generateToken();
    const expiresAt = now + config.SESSION_TTL_MS;
    this.tokens.set(token, {
      username: user.u,
      role: user.role,
      expiresAt
    });

    this.scheduleSaveSessions();

    logger.info(`Người dùng '${user.name}' (${user.u} - ${user.role}) đăng nhập thành công.`);

    // Return user info without password
    const { p: _password, ...publicUser } = user;
    return {
      success: true,
      status: 200,
      token,
      user: publicUser
    };
  }

  // Verify and rotate the authenticated user's password without exposing hashes.
  changePassword(token, currentPassword, newPassword) {
    const user = this.getUserFromToken(token);
    if (!user) return { success: false, status: 401, error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' };

    const current = String(currentPassword || '');
    const next = String(newPassword || '');
    const failKey = user.u.toLowerCase();
    const failRecord = this.fails.get(failKey) || { n: 0, until: 0 };
    if (failRecord.until > Date.now()) {
      const waitMinutes = Math.max(1, Math.ceil((failRecord.until - Date.now()) / 60000));
      return { success: false, status: 429, error: `Tài khoản tạm khóa do xác thực sai. Vui lòng thử lại sau ${waitMinutes} phút.` };
    }
    const policyError = passwordPolicyError(next);
    if (policyError) return { success: false, status: 400, error: policyError };

    let matches = false;
    const hashMatch = typeof user.p === 'string' && user.p.match(/^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/i);
    if (hashMatch) {
      const actual = crypto.scryptSync(current, Buffer.from(hashMatch[1], 'hex'), 64).toString('hex');
      matches = timingSafeEqual(actual, hashMatch[2].toLowerCase());
    } else if (typeof user.p === 'string') {
      matches = timingSafeEqual(user.p, current);
      if (matches) user.p = db.hashPassword(current);
    }
    if (!matches) {
      failRecord.n++;
      if (failRecord.n >= config.LOGIN_MAX_FAILURES) {
        failRecord.until = Date.now() + config.LOGIN_LOCKOUT_TIME_MS;
        failRecord.n = 0;
      }
      this.fails.set(failKey, failRecord);
      return { success: false, status: failRecord.until > Date.now() ? 429 : 401, error: 'Mật khẩu hiện tại không chính xác.' };
    }
    if (timingSafeEqual(current, next)) return { success: false, status: 400, error: 'Mật khẩu mới phải khác mật khẩu hiện tại.' };

    this.fails.delete(failKey);
    user.p = db.hashPassword(next);
    db.bump();
    this.revokeSessionsForUser(user.u);

    // Replace the current session with a fresh token; all other sessions stay revoked.
    const rotatedToken = this.generateToken();
    this.tokens.set(rotatedToken, { username: user.u, role: user.role, expiresAt: Date.now() + config.SESSION_TTL_MS });
    this.scheduleSaveSessions();
    const { p: _password, password: _legacyPassword, ...publicUser } = user;
    logger.info(`[AuthService] Người dùng '${user.name}' (${user.u}) đã tự đổi mật khẩu thành công.`);
    return { success: true, status: 200, token: rotatedToken, user: publicUser };
  }

  // Validate request token and return user object
  getUserFromToken(token) {
    if (!token) return null;
    const session = this.tokens.get(token);
    if (!session) return null;

    const now = Date.now();
    if (session.expiresAt && session.expiresAt < now) {
      this.tokens.delete(token);
      this.scheduleSaveSessions();
      return null;
    }

    // Refresh sliding session TTL
    session.expiresAt = now + config.SESSION_TTL_MS;

    const users = (db.state && Array.isArray(db.state.users)) ? db.state.users : [];
    const user = users.find(x => x.u === session.username && x.st === 'active');
    return user || null;
  }

  // Invalidate token on logout
  logout(token) {
    if (token && this.tokens.has(token)) {
      this.tokens.delete(token);
      this.scheduleSaveSessions();
      return true;
    }
    return false;
  }

  // Revoke all active sessions for a specific user (e.g. on password change)
  revokeSessionsForUser(username) {
    if (!username) return 0;
    const target = String(username).toLowerCase();
    let count = 0;
    for (const [token, data] of this.tokens.entries()) {
      if (data && data.username && data.username.toLowerCase() === target) {
        this.tokens.delete(token);
        count++;
      }
    }
    if (count > 0) {
      this.scheduleSaveSessions();
      logger.info(`Đã thu hồi ${count} phiên đăng nhập của người dùng '${username}'.`);
    }
    return count;
  }

  // Never expose password hashes or password fields to any browser role.
  viewFor(user) {
    if (!db.state) return {};
    const stateUsers = Array.isArray(db.state.users) ? db.state.users : [];
    const safeState = {
      ...db.state,
      users: stateUsers.map(({ p: _password, password: _legacyPassword, ...safeUser }) => safeUser)
    };
    // Bank account details and SMTP credentials are restricted to Admin.
    if (!user || user.role !== 'admin') {
      safeState.cfg = { ...(db.state.cfg || {}) };
      delete safeState.cfg.banks;
      delete safeState.cfg.smtp;
    }
    return safeState;
  }

  // Find user by username, email or phone
  findUserByIdentifier(rawIdentifier) {
    if (!rawIdentifier) return null;
    const q = String(rawIdentifier).trim();
    if (!q) return null;
    const qLower = q.toLowerCase();
    const qPhone = normalizePhone(q);

    const users = (db.state && Array.isArray(db.state.users)) ? db.state.users : [];

    // 1. Check exact username match first, then case-insensitive
    let found = users.find(u => u && u.u && u.u === q) ||
                users.find(u => u && u.u && u.u.toLowerCase() === qLower);
    if (found) return { user: found, matchedBy: 'username' };

    // 2. Check email match
    if (q.includes('@')) {
      found = users.find(u => u && u.em && u.em.toLowerCase() === qLower);
      if (found) return { user: found, matchedBy: 'email' };
    }

    // 3. Check phone match
    if (qPhone && qPhone.length >= 8) {
      found = users.find(u => u && u.ph && normalizePhone(u.ph) === qPhone);
      if (found) return { user: found, matchedBy: 'phone' };
    }

    // 4. Fallback search (match email or phone anywhere)
    found = users.find(u => {
      if (!u) return false;
      if (u.em && u.em.toLowerCase() === qLower) return true;
      if (u.ph && qPhone && normalizePhone(u.ph) === qPhone) return true;
      return false;
    });
    if (found) return { user: found, matchedBy: 'identifier' };

    return null;
  }

  // Request password reset OTP via Email or Phone / SMS
  async requestPasswordReset(rawIdentifier, clientIp = 'unknown') {
    const q = String(rawIdentifier || '').trim();
    if (!q) {
      return {
        success: false,
        status: 400,
        error: 'Vui lòng nhập email, số điện thoại hoặc tên đăng nhập của bạn.'
      };
    }

    const now = Date.now();
    const ipKey = String(clientIp || 'unknown').slice(0, 128);
    const activeIpHits = (this.resetRequestIpHits.get(ipKey) || []).filter(timestamp => now - timestamp < 15 * 60 * 1000);
    if (activeIpHits.length >= 5) {
      this.resetRequestIpHits.set(ipKey, activeIpHits);
      return { success: false, status: 429, error: 'Bạn đã yêu cầu quá nhiều mã OTP. Vui lòng thử lại sau 15 phút.' };
    }
    activeIpHits.push(now);
    this.resetRequestIpHits.set(ipKey, activeIpHits);

    const match = this.findUserByIdentifier(q);
    if (!match || !match.user) {
      return {
        success: false,
        status: 404,
        error: 'Không tìm thấy tài khoản nhân viên nào khớp với thông tin đã nhập.'
      };
    }

    const user = match.user;
    const accountKey = String(user.u || '').toLowerCase();
    const cooldownUntil = this.resetAccountCooldowns.get(accountKey) || 0;
    if (cooldownUntil > now) {
      const waitSeconds = Math.max(1, Math.ceil((cooldownUntil - now) / 1000));
      return { success: false, status: 429, error: `Vui lòng chờ ${waitSeconds} giây trước khi yêu cầu mã OTP mới cho tài khoản này.` };
    }
    if (user.st !== 'active') {
      return {
        success: false,
        status: 403,
        error: 'Tài khoản này đã bị khóa hoặc ngừng hoạt động. Vui lòng liên hệ Quản trị viên.'
      };
    }

    // Check if user has email or phone
    const hasEmail = Boolean(user.em && user.em.trim());
    const hasPhone = Boolean(user.ph && user.ph.trim());

    if (!hasEmail && !hasPhone) {
      return {
        success: false,
        status: 400,
        error: 'Tài khoản này chưa cập nhật email hoặc số điện thoại. Vui lòng liên hệ Quản trị viên.'
      };
    }

    // Determine target method and masked target
    let method = 'email';
    let maskedTarget = '';

    if (match.matchedBy === 'phone' || (!hasEmail && hasPhone)) {
      method = 'sms';
      maskedTarget = maskPhone(user.ph);
    } else if (match.matchedBy === 'email' || (hasEmail && !hasPhone)) {
      method = 'email';
      maskedTarget = maskEmail(user.em);
    } else {
      // User matched by username, and has both email & phone
      method = 'both';
      maskedTarget = `${maskEmail(user.em)} và SĐT ${maskPhone(user.ph)}`;
    }

    // Generate 6-digit cryptographic numeric OTP
    const otp = String(crypto.randomInt(100000, 999999));
    const expiresAt = now + 10 * 60 * 1000; // 10 minutes
    this.resetAccountCooldowns.set(accountKey, now + 60 * 1000);

    this.resetOtps.set(user.u, {
      otp,
      expiresAt,
      attempts: 0,
      createdAt: now,
      method,
      maskedTarget
    });

    // Send via email if applicable
    if (hasEmail && (method === 'email' || method === 'both')) {
      try {
        const emailService = require('./email.service');
        await emailService.sendPasswordResetOtp(user, otp, user.em);
      } catch (err) {
        logger.error(`[AuthService] Lỗi khi gửi OTP qua email: ${err.message}`);
      }
    }

    // Send/log via SMS if applicable
    if (hasPhone && (method === 'sms' || method === 'both')) {
      logger.info(`[AuthService/SMS] Gửi mã OTP [${otp}] tới số điện thoại: ${user.ph} (Tài khoản: ${user.u})`);
    }

    let message = '';
    if (method === 'email') {
      message = `Mã xác thực OTP đã được gửi đến email ${maskedTarget}.`;
    } else if (method === 'sms') {
      message = `Mã xác thực OTP đã được gửi đến số điện thoại ${maskedTarget}.`;
    } else {
      message = `Mã xác thực OTP đã được gửi đến email ${maskedTarget}.`;
    }

    const resultObj = {
      success: true,
      status: 200,
      username: user.u,
      name: user.name,
      method,
      maskedTarget,
      message
    };

    // Only expose raw OTP in test environment for automated test suites
    if (config.NODE_ENV === 'test') {
      resultObj.otp = otp;
    }

    return resultObj;
  }

  // Verify OTP and reset password
  verifyAndResetPassword(rawUsername, rawOtp, rawNewPassword, clientIp = 'unknown') {
    const u = String(rawUsername || '').trim();
    const otp = String(rawOtp || '').trim();
    const p = String(rawNewPassword || '');

    if (!u) {
      return { success: false, status: 400, error: 'Thiếu tên tài khoản cần đặt lại.' };
    }
    if (!otp) {
      return { success: false, status: 400, error: 'Vui lòng nhập mã xác thực OTP 6 số.' };
    }
    const policyError = passwordPolicyError(p);
    if (policyError) return { success: false, status: 400, error: policyError };

    const now = Date.now();
    const ipKey = String(clientIp || 'unknown').slice(0, 128);
    const verifyIpHits = (this.resetVerifyIpHits.get(ipKey) || []).filter(timestamp => now - timestamp < 15 * 60 * 1000);
    if (verifyIpHits.length >= 10) {
      this.resetVerifyIpHits.set(ipKey, verifyIpHits);
      return { success: false, status: 429, error: 'Quá nhiều lần xác thực OTP từ địa chỉ IP này. Vui lòng thử lại sau 15 phút.' };
    }
    verifyIpHits.push(now);
    this.resetVerifyIpHits.set(ipKey, verifyIpHits);

    const lockedAccount = this.fails.get(u.toLowerCase());
    if (lockedAccount && lockedAccount.until > now) {
      const waitMinutes = Math.max(1, Math.ceil((lockedAccount.until - now) / 60000));
      return { success: false, status: 429, error: `Tài khoản đang bị khóa do đăng nhập sai. Vui lòng thử lại sau ${waitMinutes} phút.` };
    }

    const record = this.resetOtps.get(u);

    if (!record || record.expiresAt < now) {
      if (record) this.resetOtps.delete(u);
      return {
        success: false,
        status: 400,
        error: 'Mã OTP đã hết hạn hoặc không tồn tại. Vui lòng bấm "Gửi lại mã".'
      };
    }

    if (record.attempts >= 5) {
      this.resetOtps.delete(u);
      return {
        success: false,
        status: 429,
        error: 'Bạn đã nhập sai mã OTP quá 5 lần. Vui lòng yêu cầu mã xác thực mới.'
      };
    }

    if (!timingSafeEqual(String(record.otp), otp)) {
      record.attempts++;
      const left = 5 - record.attempts;
      return {
        success: false,
        status: 400,
        error: `Mã OTP không chính xác. Bạn còn ${left} lần thử.`
      };
    }

    // OTP is valid! Find user in database state
    const users = (db.state && Array.isArray(db.state.users)) ? db.state.users : [];
    const user = users.find(x => x.u === u);
    if (!user) {
      return { success: false, status: 404, error: 'Tài khoản không tồn tại trong hệ thống.' };
    }

    // Update password
    user.p = db.hashPassword(p);
    // Clear lockout
    this.fails.delete(u.toLowerCase());
    this.fails.delete(u);
    // Clear reset OTP record
    this.resetOtps.delete(u);
    // Invalidate all existing active sessions of this user
    this.revokeSessionsForUser(user.u);

    // Persist changes
    db.bump();

    logger.info(`[AuthService] Người dùng '${user.name}' (${user.u}) đã đổi mật khẩu thành công qua OTP.`);

    return {
      success: true,
      status: 200,
      username: user.u,
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay bằng mật khẩu mới.'
    };
  }
}

const authService = new AuthService();
authService.passwordPolicyError = passwordPolicyError;
authService.isPasswordPolicyValid = value => passwordPolicyError(value) === null;
module.exports = authService;
