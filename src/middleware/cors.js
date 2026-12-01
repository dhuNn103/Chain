const config = require('../config');

function handleCors(req, res) {
  const origin = req.headers.origin;
  const allowed = config.CORS_ORIGINS;
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else if (origin) {
    if (req.method === 'OPTIONS') {
      res.writeHead(403);
      res.end();
      return true;
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-token, Accept');
  res.setHeader('Access-Control-Max-Age', '600');
  if (req.method === 'OPTIONS') {
    res.writeHead(origin && !allowed.includes(origin) ? 403 : 204);
    res.end();
    return true;
  }
  return false;
}
module.exports = handleCors;
