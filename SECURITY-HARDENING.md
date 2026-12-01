# Security hardening applied

## Required deployment steps
1. Copy `.env.example` to `.env` and set unique, strong `ADMIN_PASSWORD`, `MANAGER_PASSWORD`, `WAITER_PASSWORD`, and `KITCHEN_PASSWORD` values before first run. A fresh installation refuses to start if these are missing.
2. Change every staff account password immediately after deployment. Passwords use salted Node.js `crypto.scrypt`; legacy plaintext records are migrated automatically at startup.
3. Set `CORS_ORIGIN` to exact trusted origins, comma-separated. Leave empty for same-origin only.
4. Keep `TRUST_PROXY=false` unless a trusted reverse proxy overwrites `X-Forwarded-For`.
5. Serve over HTTPS. `COOKIE_SECURE` defaults to true; set false only for local HTTP development.
6. Production `data.json`, `backups/`, and session files are excluded from this source package and `.gitignore`. Existing JSON backups are migrated to hashed passwords at startup; keep backups securely outside source control.

## Applied changes
- `GET /api/state` never returns password fields or hashes, including to Admin.
- User passwords are stored as per-password salted scrypt hashes; startup migrates legacy plaintext records and persists the new hashes.
- SVG logo uploads are rejected; PNG/JPEG/WEBP are accepted and re-encoded.
- `/api/health` returns only `{ status: "ok" }` to unauthenticated/non-admin callers.
- `X-Forwarded-For` is ignored unless `TRUST_PROXY=true`.
- CORS has an exact-origin allowlist and no wildcard default.
- Session TTL defaults to 12 hours and is capped at 168 hours.
- SMTP TLS certificate validation is enabled.
- Password policy is shared across current-password change, OTP reset and `PUT /api/state`: 8–256 characters with lowercase, uppercase, digit and special character. OTP requests are limited to 5 per IP / 15 minutes, with a 60-second per-account cooldown; OTP verification is limited to 10 attempts per IP / 15 minutes and 5 guesses per OTP. Password recovery cannot clear an active account lockout.
- HTTP routes and SSE use the same client-IP resolver. `X-Forwarded-For` is used only when `TRUST_PROXY=true`, and the first forwarded value must be a valid IP address.
- Reservation availability uses a ±120-minute window for confirmed/seated reservations instead of blocking a table for the entire date. When a seated reservation is moved off today or is no longer seated, the old table is recalculated and remains busy if an unpaid order or another seated reservation still occupies it.
- Test runtime files `test_data.json*` and `test_sessions.json*` are ignored by Git so interrupted test runs do not leave easy-to-commit data files.
- CSP and production HSTS headers are added.
- Only Admin can modify system configuration (`cfg`, SMTP and bank accounts) or manage staff accounts. Manager can manage menu/inventory; Waiter/Kitchen cannot modify those branches. Audit logs are append-only and client-provided `log` arrays are ignored.
- Any staff member can change their own password from the Attendance screen or `POST /api/auth/change-password`; the endpoint verifies the current password, enforces the password policy and failed-attempt lockout, rotates the current HttpOnly cookie, and revokes the user's other sessions. The state sync path also prevents staff from changing another user's password.
- Public QR/homepage state and non-admin staff state omit SMTP credentials and bank account details.
- Persisted image URLs are validated server-side; frontend image rendering only accepts HTTP(S), safe local paths or PNG/JPEG/WEBP data URLs. Banner links are restricted to internal anchors or HTTP(S), and banner background values are validated as colors.

## Token storage note
Login issues an HttpOnly, SameSite=Strict cookie, with `Secure` enabled for production HTTPS and disabled in the provided local-development `.env.example`. The frontend no longer persists bearer tokens in localStorage; same-origin requests use the cookie automatically. Legacy bearer headers remain accepted only for trusted integrations.

## Additional edge-case fixes (V4)
- Admin reservation creation and updates preflight table/time conflicts before changing state. Confirmed/seated reservations on the same table and date conflict inclusively within ±120 minutes; the current reservation is excluded during its own update, and a conflict returns HTTP 409 without mutating the record.
- Deleting a seated reservation for today recalculates table occupancy after removal. The table remains `busy` when an unpaid/open order or another seated reservation still occupies it.
- Failed-login counters record the last failure time and expire after 15 minutes of inactivity. The login path resets stale counters immediately even if periodic cleanup has not run yet; active lockouts are preserved.
- Reservation alert emails HTML-escape all reservation-supplied values before interpolation and validate the configured base URL scheme before using it in an `href`.
- Both reservation and newsletter CSV exports use the shared `src/utils/csv.js` serializer. Formula-triggering text beginning with `=`, `+`, `-`, or `@` (including after whitespace/control characters) is prefixed with an apostrophe and quotes are escaped.
- Regression coverage: backend suite 61/61 passing; frontend smoke suite 17/17 passing; syntax checked for all 55 JavaScript files.
