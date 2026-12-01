# Frontend architecture

Frontend screens are separated under `frontend/pages/` and the static server serves `/frontend/*` directly from this folder.

## Screen ownership

| Screen / feature | Source file | Notes |
|---|---|---|
| Authentication | `pages/auth/index.js` | Login, logout, password recovery UI |
| POS | `pages/pos/index.js` | POS screen, order flow, table selection and payment helpers |
| KDS | `pages/kds/index.js` | Kitchen display and kitchen actions |
| Waiter | `pages/waiter/index.js` | Waiter service screen and serve actions |
| Menu management | `pages/menu/index.js` | Menu CRUD, categories, availability and menu templates |
| Table management | `pages/tables/index.js` | Table CRUD, type changes and the existing management modal launched from POS |
| Customer QR order | `pages/qr-order/index.js` | Public QR menu and cart/order flow |
| QR administration | `pages/qr-management/index.js` | Table QR listing, preview, print and download |
| Reservations | `pages/reservations/index.js` | Booking list, create/edit, deposit and table assignment |
| Employees / attendance | `pages/attendance/index.js` | Staff/account and attendance UI |
| Settings / shifts / activity log | `pages/settings/index.js` | System settings, shift reconciliation and activity log |
| Reports | `pages/reports/index.js` | Revenue reporting and report helpers |
| Dashboard | `pages/dashboard/index.js` | Overview dashboard |
| Public homepage | `pages/homepage/index.js` | Homepage, full menu, about, membership, promotions and recruitment |

## Loading model

`public/index.html` loads classic scripts in the order documented in `LOAD_ORDER.md`. This is intentional: existing HTML templates use inline handlers such as `onclick="..."` and depend on global functions/state. Do not convert these files to ES modules or reorder the scripts without migrating those handlers and adding browser regression tests.

`frontend/runtime/legacy-runtime.js` contains shared state, constants, data helpers and remaining shared behavior. `frontend/registry.js` initializes the page registry. `frontend/entry.js` runs hash routing and `boot()` after all page functions are available.

## Visual compatibility

The original stylesheet is retained unchanged at `public/assets/css/legacy.css`. The original monolithic JavaScript bundle is retained for rollback/reference at `archive/legacy-app.original.js` (the browser no longer loads it).

## Tests

- `npm run test:backend` — backend integration suite.
- `npm run test:frontend` — VM-based smoke test for all registered screens, customer QR order and table-management modal.
- `npm test` — runs both suites.

The frontend smoke test checks that each screen can be loaded and renders non-empty expected content. It is not a pixel-diff browser test; validate responsive layout in the target browser before production deployment.
