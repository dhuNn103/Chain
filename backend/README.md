# Backend

Active backend implementation is kept in `../server.js` and `../src/` to preserve import paths and runtime behavior.

- `src/routes`: API routing
- `src/services`: domain/application services
- `src/middleware`: HTTP middleware
- `src/db`: JSON persistence and backup
- `src/config.js`, `src/logger.js`, `src/metrics.js`: infrastructure support

The `routes/`, `services/`, `middleware/`, and `infrastructure/` directories here are target boundaries only; do not duplicate active code into them. Move modules only with import-compatibility and API tests.
