import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

export function requestInvite(req, res) {
  const { email, note } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const cleanEmail = email.toLowerCase().trim();

  try {
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    const existingRequest = db.prepare('SELECT id FROM invite_requests WHERE email = ?').get(cleanEmail);

    if (!existingUser && !existingRequest) {
      const id = randomUUID();
      db.prepare(`
        INSERT INTO invite_requests (id, email, note, status)
        VALUES (?, ?, ?, 'pending')
      `).run(id, cleanEmail, note ? String(note).slice(0, 500).trim() : '');
    }

    // Uniform generic confirmation to prevent user enumeration
    res.json({
      message: 'Your invite request has been received. If approved, you will receive access credentials.',
      status: 'pending'
    });
  } catch (err) {
    console.error('Request invite error:', err);
    res.status(500).json({ error: 'Failed to submit invite request.' });
  }
}

export function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, username: user.username, role: user.role || 'user' }, JWT_SECRET, {
    expiresIn: '7d'
  });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role || 'user',
      has_custom_api_key: Boolean(user.openrouter_api_key),
      default_model: user.default_model || 'anthropic/claude-3.5-sonnet'
    }
  });
}

export function me(req, res) {
  const user = db.prepare('SELECT id, username, email, role, openrouter_api_key, default_model, prompt_tokens, completion_tokens, total_tokens, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role || 'user',
      has_custom_api_key: Boolean(user.openrouter_api_key),
      custom_api_key_masked: user.openrouter_api_key ? `sk-...${user.openrouter_api_key.slice(-4)}` : null,
      default_model: user.default_model || 'anthropic/claude-3.5-sonnet',
      prompt_tokens: user.prompt_tokens || 0,
      completion_tokens: user.completion_tokens || 0,
      total_tokens: user.total_tokens || 0,
      created_at: user.created_at
    }
  });
}

export function updateSettings(req, res) {
  const { openrouter_api_key, default_model, current_password, new_password } = req.body;
  
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    const updatedKey = openrouter_api_key !== undefined ? openrouter_api_key : user?.openrouter_api_key;
    const updatedModel = default_model || user?.default_model || 'anthropic/claude-3.5-sonnet';

    if (new_password) {
      if (!current_password) {
        return res.status(400).json({ error: 'Current password is required to set a new password.' });
      }
      const valid = bcrypt.compareSync(current_password, user.password_hash);
      if (!valid) {
        return res.status(400).json({ error: 'Incorrect current password.' });
      }
      const newHash = bcrypt.hashSync(new_password, 10);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, req.user.id);
    }

    db.prepare(`
      UPDATE users SET openrouter_api_key = ?, default_model = ? WHERE id = ?
    `).run(updatedKey || null, updatedModel, req.user.id);

    res.json({
      message: 'Profile settings updated successfully.',
      has_custom_api_key: Boolean(updatedKey),
      default_model: updatedModel
    });
  } catch (err) {
    console.error('Settings update error:', err);
    res.status(500).json({ error: 'Failed to update settings.' });
  }
}

export function getModels(req, res) {
  try {
    const models = db.prepare('SELECT id, name, provider, description FROM models WHERE enabled = 1 ORDER BY is_custom ASC, name ASC').all();
    
    const keyRow = db.prepare("SELECT value FROM system_settings WHERE key = 'openrouter_api_key'").get();
    const serverKey = keyRow?.value || process.env.OPENROUTER_API_KEY || '';

    res.json({
      models,
      server_has_default_key: Boolean(serverKey)
    });
  } catch (err) {
    console.error('getModels error:', err);
    res.status(500).json({ error: 'Failed to retrieve models.' });
  }
}
