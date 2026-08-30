import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import db from '../config/database.js';

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  try {
    const row = db.prepare("SELECT value FROM system_settings WHERE key = 'jwt_secret'").get();
    if (row && row.value) {
      return row.value;
    }
    const generatedSecret = crypto.randomBytes(32).toString('hex');
    db.prepare("INSERT INTO system_settings (key, value) VALUES ('jwt_secret', ?)").run(generatedSecret);
    return generatedSecret;
  } catch (err) {
    return 'theta-secure-key-' + (process.env.JWT_SECRET || '2026-auth-prod');
  }
}

const JWT_SECRET = getJwtSecret();

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    // Fetch fresh user from DB on every request to verify role, existence & revocation
    const user = db.prepare('SELECT id, username, email, role, default_model, openrouter_api_key FROM users WHERE id = ?').get(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User account no longer exists.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
  }
  next();
}

export function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = db.prepare('SELECT id, username, email, role FROM users WHERE id = ?').get(decoded.id);
      if (user) {
        req.user = user;
      }
    } catch (e) {
      // ignore optional auth errors
    }
  }
  next();
}

export { JWT_SECRET };
