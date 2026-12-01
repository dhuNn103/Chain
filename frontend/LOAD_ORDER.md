# Frontend script load order

The application is loaded as classic scripts (not ES modules) because legacy inline HTML handlers call global functions. The registry is initialized first, page functions and screen templates load next, shared state/runtime loads after those definitions, and the entry file calls `boot()` last.

1. `frontend/registry.js`
2. `frontend/pages/pos/index.js`
3. `frontend/pages/auth/index.js`
4. `frontend/pages/kds/index.js`
5. `frontend/pages/waiter/index.js`
6. `frontend/pages/menu/index.js`
7. `frontend/pages/tables/index.js`
8. `frontend/pages/qr-order/index.js`
9. `frontend/pages/qr-management/index.js`
10. `frontend/pages/reservations/index.js`
11. `frontend/pages/attendance/index.js`
12. `frontend/pages/settings/index.js`
13. `frontend/pages/reports/index.js`
14. `frontend/pages/dashboard/index.js`
15. `frontend/pages/homepage/index.js`
16. `frontend/runtime/legacy-runtime.js`
17. `frontend/entry.js`

The original unmodified application bundle is retained at `archive/legacy-app.original.js` for rollback/reference. CSS remains unchanged. Do not reorder scripts or use `type="module"` until global inline handlers are migrated.
