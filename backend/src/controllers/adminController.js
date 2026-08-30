import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import db from '../config/database.js';

// --- Users Management ---
export function getUsers(req, res) {
  try {
    const users = db.prepare(`
      SELECT u.id, u.username, u.email, u.role, u.default_model, u.created_at,
             COALESCE(u.prompt_tokens, 0) as prompt_tokens,
             COALESCE(u.completion_tokens, 0) as completion_tokens,
             COALESCE(u.total_tokens, 0) as total_tokens,
             (CASE WHEN u.openrouter_api_key IS NOT NULL AND u.openrouter_api_key != '' THEN 1 ELSE 0 END) as has_custom_api_key,
             (SELECT COUNT(*) FROM chat_sessions cs WHERE cs.user_id = u.id) as session_count,
             (SELECT COUNT(*) FROM bookmarks b WHERE b.user_id = u.id) as bookmark_count
      FROM users u
      ORDER BY u.created_at DESC
    `).all();

    res.json({ users });
  } catch (err) {
    console.error('Admin getUsers error:', err);
    res.status(500).json({ error: 'Failed to retrieve users.' });
  }
}

export function createUser(req, res) {
  const { username, email, password, role = 'user', openrouter_api_key } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required.' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (existing) {
    return res.status(400).json({ error: 'A user with this email already exists.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);
  const id = randomUUID();

  try {
    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, role, openrouter_api_key, prompt_tokens, completion_tokens, total_tokens)
      VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0)
    `).run(id, username.trim(), email.toLowerCase().trim(), hash, role, openrouter_api_key || null);

    db.prepare("UPDATE invite_requests SET status = 'approved' WHERE email = ?").run(email.toLowerCase().trim());

    res.status(201).json({
      message: 'User created successfully.',
      user: {
        id,
        username: username.trim(),
        email: email.toLowerCase().trim(),
        role,
        has_custom_api_key: Boolean(openrouter_api_key)
      }
    });
  } catch (err) {
    console.error('Admin createUser error:', err);
    res.status(500).json({ error: 'Failed to create user.' });
  }
}

export function updateUser(req, res) {
  const { id } = req.params;
  const { username, email, role, password, openrouter_api_key } = req.body;

  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    let passwordHash = user.password_hash;
    if (password && password.trim()) {
      const salt = bcrypt.genSaltSync(10);
      passwordHash = bcrypt.hashSync(password.trim(), salt);
    }

    const updatedUsername = username !== undefined ? username.trim() : user.username;
    const updatedEmail = email !== undefined ? email.toLowerCase().trim() : user.email;
    const updatedRole = role !== undefined ? role : user.role;
    const updatedKey = openrouter_api_key !== undefined ? (openrouter_api_key ? openrouter_api_key.trim() : null) : user.openrouter_api_key;

    db.prepare(`
      UPDATE users
      SET username = ?, email = ?, role = ?, password_hash = ?, openrouter_api_key = ?
      WHERE id = ?
    `).run(updatedUsername, updatedEmail, updatedRole, passwordHash, updatedKey, id);

    res.json({ message: 'User updated successfully.' });
  } catch (err) {
    console.error('Admin updateUser error:', err);
    res.status(500).json({ error: 'Failed to update user.' });
  }
}

export function deleteUser(req, res) {
  const { id } = req.params;
  if (id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own active administrator account.' });
  }

  try {
    const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    console.error('Admin deleteUser error:', err);
    res.status(500).json({ error: 'Failed to delete user.' });
  }
}

// --- Invite Requests Management ---
export function getInvites(req, res) {
  try {
    const invites = db.prepare('SELECT * FROM invite_requests ORDER BY created_at DESC').all();
    res.json({ invites });
  } catch (err) {
    console.error('Admin getInvites error:', err);
    res.status(500).json({ error: 'Failed to retrieve invite requests.' });
  }
}

export function approveInvite(req, res) {
  const { id } = req.params;
  try {
    const invite = db.prepare('SELECT * FROM invite_requests WHERE id = ?').get(id);
    if (!invite) {
      return res.status(404).json({ error: 'Invite request not found.' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(invite.email);
    if (!existingUser) {
      const username = invite.email.split('@')[0];
      const defaultPassword = 'theta' + Math.floor(1000 + Math.random() * 9000);
      const salt = bcrypt.genSaltSync(10);
      const hash = bcrypt.hashSync(defaultPassword, salt);
      const userId = randomUUID();

      db.prepare(`
        INSERT INTO users (id, username, email, password_hash, role, prompt_tokens, completion_tokens, total_tokens)
        VALUES (?, ?, ?, ?, 'user', 0, 0, 0)
      `).run(userId, username, invite.email, hash);

      db.prepare("UPDATE invite_requests SET status = 'approved' WHERE id = ?").run(id);

      return res.json({
        message: `Invite approved! Account created for ${invite.email} with temporary password: ${defaultPassword}`,
        email: invite.email,
        temp_password: defaultPassword
      });
    } else {
      db.prepare("UPDATE invite_requests SET status = 'approved' WHERE id = ?").run(id);
      return res.json({ message: 'User already exists, invite marked as approved.' });
    }
  } catch (err) {
    console.error('Admin approveInvite error:', err);
    res.status(500).json({ error: 'Failed to approve invite.' });
  }
}

export function deleteInvite(req, res) {
  const { id } = req.params;
  try {
    db.prepare('DELETE FROM invite_requests WHERE id = ?').run(id);
    res.json({ message: 'Invite request removed.' });
  } catch (err) {
    console.error('Admin deleteInvite error:', err);
    res.status(500).json({ error: 'Failed to remove invite request.' });
  }
}

// --- Models Management (Handles IDs with slashes like anthropic/claude-3.5-sonnet) ---
export function getModels(req, res) {
  try {
    const models = db.prepare('SELECT * FROM models ORDER BY is_custom ASC, name ASC').all();
    res.json({ models });
  } catch (err) {
    console.error('Admin getModels error:', err);
    res.status(500).json({ error: 'Failed to retrieve models.' });
  }
}

export function createModel(req, res) {
  const { id, name, provider, description } = req.body;
  if (!id || !name || !provider) {
    return res.status(400).json({ error: 'Model ID, name, and provider are required.' });
  }

  const existing = db.prepare('SELECT id FROM models WHERE id = ?').get(id.trim());
  if (existing) {
    return res.status(400).json({ error: 'A model with this ID already exists.' });
  }

  try {
    db.prepare(`
      INSERT INTO models (id, name, provider, description, enabled, is_custom)
      VALUES (?, ?, ?, ?, 1, 1)
    `).run(id.trim(), name.trim(), provider.trim(), description || '');

    res.status(201).json({ message: 'Custom model added successfully.' });
  } catch (err) {
    console.error('Admin createModel error:', err);
    res.status(500).json({ error: 'Failed to add model.' });
  }
}

export function toggleModel(req, res) {
  const modelId = req.body?.id || req.params?.id || req.params?.[0];
  if (!modelId) {
    return res.status(400).json({ error: 'Model ID is required.' });
  }

  try {
    const model = db.prepare('SELECT enabled FROM models WHERE id = ?').get(modelId);
    if (!model) {
      return res.status(404).json({ error: `Model "${modelId}" not found.` });
    }

    const newStatus = model.enabled ? 0 : 1;
    db.prepare('UPDATE models SET enabled = ? WHERE id = ?').run(newStatus, modelId);

    res.json({ message: `Model ${newStatus ? 'enabled' : 'disabled'} successfully.`, enabled: newStatus, id: modelId });
  } catch (err) {
    console.error('Admin toggleModel error:', err);
    res.status(500).json({ error: 'Failed to toggle model.' });
  }
}

export function deleteModel(req, res) {
  const modelId = req.body?.id || req.params?.id || req.params?.[0];
  if (!modelId) {
    return res.status(400).json({ error: 'Model ID is required.' });
  }

  try {
    const model = db.prepare('SELECT is_custom FROM models WHERE id = ?').get(modelId);
    if (!model) {
      return res.status(404).json({ error: `Model "${modelId}" not found.` });
    }
    if (!model.is_custom) {
      return res.status(400).json({ error: 'System default models cannot be deleted, but they can be disabled.' });
    }

    db.prepare('DELETE FROM models WHERE id = ?').run(modelId);
    res.json({ message: 'Model deleted successfully.' });
  } catch (err) {
    console.error('Admin deleteModel error:', err);
    res.status(500).json({ error: 'Failed to delete model.' });
  }
}

// --- System Settings & API Keys Management ---
export function getSettings(req, res) {
  try {
    const keyRow = db.prepare("SELECT value FROM system_settings WHERE key = 'openrouter_api_key'").get();
    const serverKey = keyRow?.value || process.env.OPENROUTER_API_KEY || '';

    res.json({
      has_server_api_key: Boolean(serverKey),
      server_api_key_masked: serverKey ? `sk-...${serverKey.slice(-4)}` : null
    });
  } catch (err) {
    console.error('Admin getSettings error:', err);
    res.status(500).json({ error: 'Failed to retrieve system settings.' });
  }
}

export function updateSettings(req, res) {
  const { openrouter_api_key } = req.body;
  try {
    if (openrouter_api_key !== undefined) {
      db.prepare(`
        INSERT INTO system_settings (key, value, updated_at)
        VALUES ('openrouter_api_key', ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
      `).run(openrouter_api_key ? openrouter_api_key.trim() : '');
    }

    res.json({ message: 'System settings updated successfully.' });
  } catch (err) {
    console.error('Admin updateSettings error:', err);
    res.status(500).json({ error: 'Failed to update system settings.' });
  }
}

// --- System Analytics Overview with Token Usage ---
export function getAnalytics(req, res) {
  try {
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
    const inviteCount = db.prepare('SELECT COUNT(*) as count FROM invite_requests WHERE status = \'pending\'').get().count;
    const sessionCount = db.prepare('SELECT COUNT(*) as count FROM chat_sessions').get().count;
    const messageCount = db.prepare('SELECT COUNT(*) as count FROM chat_messages').get().count;
    const bookmarkCount = db.prepare('SELECT COUNT(*) as count FROM bookmarks').get().count;
    const enabledModels = db.prepare('SELECT COUNT(*) as count FROM models WHERE enabled = 1').get().count;

    // Token usage totals
    const tokenTotals = db.prepare(`
      SELECT COALESCE(SUM(prompt_tokens), 0) as prompt_tokens,
             COALESCE(SUM(completion_tokens), 0) as completion_tokens,
             COALESCE(SUM(total_tokens), 0) as total_tokens
      FROM users
    `).get();

    // Token usage by model
    const tokensByModel = db.prepare(`
      SELECT model, SUM(total_tokens) as tokens, COUNT(*) as calls
      FROM token_logs
      GROUP BY model
      ORDER BY tokens DESC
      LIMIT 6
    `).all();

    res.json({
      users: userCount,
      pending_invites: inviteCount,
      sessions: sessionCount,
      messages: messageCount,
      bookmarks: bookmarkCount,
      active_models: enabledModels,
      tokens: {
        total: tokenTotals.total_tokens,
        prompt: tokenTotals.prompt_tokens,
        completion: tokenTotals.completion_tokens,
        by_model: tokensByModel
      }
    });
  } catch (err) {
    console.error('Admin getAnalytics error:', err);
    res.status(500).json({ error: 'Failed to retrieve analytics.' });
  }
}
