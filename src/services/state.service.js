const db = require('../db/database');
const authService = require('./auth.service');
const logger = require('../logger');

class StateService {
  // Calculate dish sales count dictionary from invoices and active orders
  calculateDishSales(state) {
    if (!state) return {};
    const countMap = {};
    const add = (name, qty) => {
      if (!name) return;
      const nm = String(name).trim();
      const l = nm.toLowerCase();
      countMap[nm] = (countMap[nm] || 0) + qty;
      if (l !== nm) countMap[l] = (countMap[l] || 0) + qty;
    };

    (state.inv || []).forEach(invoice => {
      (invoice.items || []).forEach(item => {
        if (item && item.name) {
          add(item.name, Number(item.qty) || 1);
        }
      });
    });

    const liveOrders = (state.orders || []).filter(o => o && o.pay !== 'paid');
    liveOrders.forEach(order => {
      (order.items || []).forEach(item => {
        if (item && item.st !== 'cancel' && item.name) {
          add(item.name, Number(item.qty) || 1);
        }
      });
    });

    return countMap;
  }

  // Calculate top 6 most popular dish IDs from invoices and active orders
  calculateHotIds(state) {
    if (!state) return [];
    const countMap = this.calculateDishSales(state);

    return (state.menu || [])
      .filter(m => m && m.st !== 'hide' && (countMap[m.name] || countMap[String(m.name).trim().toLowerCase()]))
      .map(m => ({ id: m.id, q: countMap[m.name] || countMap[String(m.name).trim().toLowerCase()] || 0 }))
      .sort((a, b) => b.q - a.q)
      .slice(0, 6)
      .map(x => x.id);
  }

  // Get sanitized state for guest scanning table QR code or viewing homepage
  getPublicState(tableId) {
    const s = db.state || {};
    const t = Number(tableId);
    const c = s.cfg || {};
    // Public QR/homepage payload must never include payment account records or SMTP secrets.
    const publicCfg = { ...c };
    delete publicCfg.smtp;
    delete publicCfg.banks;

    return {
      v: db.v,
      state: {
        cfg: {
          ...publicCfg,
          name: c.name,
          logo: c.logo,
          phone: c.phone || '',
          addr: c.addr || '',
          email: c.email || '',
          open: c.open || '08:00',
          close: c.close || '23:00',
          msg: c.msg || '',
          late: c.late,
          qrAuto: c.qrAuto,
          slogan: c.slogan || '',
          desc: c.desc || c.heroDesc || c.storyDesc || '',
          heroDesc: c.desc || c.heroDesc || '',
          storyDesc: c.desc || c.storyDesc || '',
          socialFb: c.socialFb || '',
          socialZalo: c.socialZalo || '',
          socialYoutube: c.socialYoutube || '',
          banners: Array.isArray(c.banners) ? c.banners : [],
          hpFeatures: c.hpFeatures,
          hpServices: c.hpServices,
          hpDishes: c.hpDishes,
          hpAboutTitle: c.hpAboutTitle,
          hpAboutDesc: c.hpAboutDesc,
          hpAboutImg: c.hpAboutImg,
          hpAboutBadge: c.hpAboutBadge,
          hpAboutBtnText: c.hpAboutBtnText,
          hpBookingTitle: c.hpBookingTitle,
          hpBookingDesc: c.hpBookingDesc,
          hpBookingImg: c.hpBookingImg,
          hpBookingBtnText: c.hpBookingBtnText,
          hpBookingBadge: c.hpBookingBadge,
          hpFooterBio: c.hpFooterBio,
          hpCopyright: c.hpCopyright
        },
        menu: (s.menu || []).filter(m => m.st !== 'hide'),
        tables: (s.tables || []).filter(x => x.id === t),
        orders: (s.orders || []).filter(o => o.table === t && o.pay !== 'paid'),
        hot: this.calculateHotIds(s),
        dishSales: this.calculateDishSales(s)
      }
    };
  }

  // Get full or role-filtered state for staff
  getState(user) {
    return {
      v: db.v,
      state: authService.viewFor(user)
    };
  }

  // Update system state from client with conflict detection and authorization
  updateState(user, body) {
    if (body.v !== db.v) {
      return {
        status: 409,
        data: {
          error: 'conflict',
          v: db.v,
          state: authService.viewFor(user)
        }
      };
    }

    if (!body.state || typeof body.state !== 'object') {
      return {
        status: 400,
        data: { error: 'Dữ liệu không hợp lệ' }
      };
    }

    const val = db.validateState(body.state);
    if (!val.valid) {
      return {
        status: 400,
        data: { error: val.reason }
      };
    }

    // Permission matrix:
    // - Only admin may change system configuration (including SMTP and bank accounts).
    // - Admin and manager may manage menu and inventory.
    // - Audit logs are append-only and can never be replaced by client state.
    // - Only admin may manage other staff accounts; operational users may update only
    //   their own password when explicitly supplied in the users array.
    const isAdmin = user && user.role === 'admin';
    const isManager = user && user.role === 'manager';

    if (!isAdmin) {
      body.state.cfg = db.state.cfg;
    }
    if (!isAdmin && !isManager) {
      body.state.menu = db.state.menu;
      body.state.inv = db.state.inv;
    }
    body.state.log = db.state.log;

    const oldUsers = Array.isArray(db.state.users) ? db.state.users : [];
    const incomingUsers = Array.isArray(body.state.users) ? body.state.users : [];
    const isPasswordHash = value => typeof value === 'string' && /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/i.test(value);
    const mapPasswordUpdate = (incoming, oldUser) => {
      if (!incoming || typeof incoming !== 'object') return incoming;
      if (incoming.p === undefined || incoming.p === null || incoming.p === '') {
        return oldUser ? { ...incoming, p: oldUser.p } : incoming;
      }
      // A browser never receives the stored hash. Accept a hash only when it is
      // exactly the existing value; all new passwords must be plaintext here and
      // pass the shared policy before the server hashes them.
      if (isPasswordHash(incoming.p)) {
        if (oldUser && incoming.p === oldUser.p) return { ...incoming, p: oldUser.p };
        return { ...incoming, __invalidPasswordUpdate: true, __passwordPolicyError: 'Không chấp nhận mật khẩu hash không hợp lệ.' };
      }
      const policyError = typeof incoming.p === 'string' ? authService.passwordPolicyError(incoming.p) : 'Mật khẩu phải là chuỗi hợp lệ.';
      if (policyError) {
        return { ...incoming, __invalidPasswordUpdate: true, __passwordPolicyError: policyError };
      }
      return { ...incoming, p: db.hashPassword(incoming.p) };
    };

    if (!isAdmin) {
      body.state.users = oldUsers.map(oldUser => {
        if (!oldUser || oldUser.u !== user.u) return oldUser;
        const incoming = incomingUsers.find(candidateUser => candidateUser && candidateUser.u === oldUser.u);
        if (!incoming) return oldUser;
        const mapped = mapPasswordUpdate(incoming, oldUser);
        if (mapped.__invalidPasswordUpdate) return mapped;
        if (mapped.p !== oldUser.p) authService.revokeSessionsForUser(oldUser.u);
        return mapped;
      });
      const invalidPasswordUser = body.state.users.find(candidateUser => candidateUser && candidateUser.__invalidPasswordUpdate);
      if (invalidPasswordUser) {
        return { status: 400, data: { error: invalidPasswordUser.__passwordPolicyError || 'Mật khẩu mới không hợp lệ.' } };
      }
    } else if (incomingUsers.length && oldUsers.length) {
      body.state.users = incomingUsers.map(incoming => {
        if (!incoming || typeof incoming !== 'object') return incoming;
        const oldUser = oldUsers.find(existing => existing && existing.u === incoming.u);
        return mapPasswordUpdate(incoming, oldUser);
      });
      const invalidPasswordUser = body.state.users.find(candidateUser => candidateUser && candidateUser.__invalidPasswordUpdate);
      if (invalidPasswordUser) {
        return { status: 400, data: { error: invalidPasswordUser.__passwordPolicyError || 'Mật khẩu mới không hợp lệ.' } };
      }
      // Invalidate sessions if a staff password changes, account is deactivated or deleted.
      for (const oldUser of oldUsers) {
        if (!oldUser || !oldUser.u) continue;
        const newUser = body.state.users.find(candidateUser => candidateUser && candidateUser.u === oldUser.u);
        if (!newUser || newUser.p !== oldUser.p || (newUser.st !== 'active' && oldUser.st === 'active')) {
          authService.revokeSessionsForUser(oldUser.u);
        }
      }
    } else {
      body.state.users = oldUsers;
    }

    // Preserve sequence counter if missing in update
    if (typeof body.state.seq !== 'number') {
      body.state.seq = (db.state && db.state.seq) || 1;
    }

    // Server-derived append-only audit record. Never accept a client-supplied log array.
    const previousState = db.state || {};
    const changedBranches = Object.keys(body.state).filter(key =>
      key !== 'log' && JSON.stringify(body.state[key]) !== JSON.stringify(previousState[key])
    );
    const nextLog = Array.isArray(previousState.log) ? previousState.log.slice() : [];
    if (changedBranches.length) {
      const labels = {
        cfg: 'cấu hình hệ thống', menu: 'thực đơn', inv: 'hóa đơn', tables: 'bàn',
        orders: 'đơn hàng', users: 'tài khoản nhân viên', customers: 'khách hàng',
        reservations: 'đặt bàn', subscribers: 'người đăng ký', shift: 'ca làm việc', shifts: 'đối soát ca'
      };
      nextLog.push({
        t: Date.now(),
        by: (user && (user.name || user.u)) || 'Nhân viên',
        a: 'Cập nhật dữ liệu',
        d: `Nhánh dữ liệu: ${changedBranches.map(key => labels[key] || key).join(', ')}`
      });
      if (nextLog.length > 2000) nextLog.splice(0, nextLog.length - 2000);
    }
    body.state.log = nextLog;

    db.state = body.state;
    const newVer = db.bump();

    return {
      status: 200,
      data: { v: newVer }
    };
  }
}

module.exports = new StateService();
