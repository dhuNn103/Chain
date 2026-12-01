const net = require('net');
const config = require('../config');

/**
 * Resolve a client address consistently across HTTP routes and SSE.
 * Forwarded headers are untrusted unless the deployment explicitly enables
 * TRUST_PROXY. Accept only a syntactically valid address from the first hop.
 */
function getClientIp(req) {
  if (config.TRUST_PROXY) {
    const forwarded = req && req.headers && req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.length <= 512) {
      const candidate = forwarded.split(',')[0].trim();
      if (candidate && net.isIP(candidate)) return candidate;
    }
  }
  return (req && req.socket && req.socket.remoteAddress) || '127.0.0.1';
}

module.exports = getClientIp;
