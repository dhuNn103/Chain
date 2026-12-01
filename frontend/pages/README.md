# Feature page boundaries (next migration step)

Extract one feature at a time while preserving existing public function names and DOM selectors:

- `pos`: order entry, payment, table service.
- `kds`: kitchen display and order status.
- `qr-order`: public table QR menu and customer ordering.
- `reservations`: booking, deposits, availability and booking policy.
- `admin`: menu, tables, staff, reports and configuration.

Do not move code into these boundaries until cross-screen dependencies and browser regression tests are mapped. The active implementation is served from `frontend/pages/*` and `frontend/runtime/legacy-runtime.js`; the obsolete public legacy bundle has been removed.
