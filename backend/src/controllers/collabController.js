import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { streamIntoSession } from './chatController.js';
import { streamPrototypeGeneration } from './sandboxController.js';

function upsertProjectMember(projectId, userId, permission) {
  const existing = db.prepare(
    'SELECT * FROM project_members WHERE project_id = ? AND user_id = ?'
  ).get(projectId, userId);

  const nextPermission = existing?.permission === 'edit' || permission === 'edit' ? 'edit' : 'view';

  if (existing) {
    if (existing.permission !== nextPermission) {
      db.prepare('UPDATE project_members SET permission = ? WHERE id = ?').run(nextPermission, existing.id);
    }
    return { ...existing, permission: nextPermission, created: false };
  }

  const id = randomUUID();
  db.prepare(`
    INSERT INTO project_members (id, project_id, user_id, permission)
    VALUES (?, ?, ?, ?)
  `).run(id, projectId, userId, nextPermission);
  return { id, project_id: projectId, user_id: userId, permission: nextPermission, created: true };
}

function requireEditCollab(token) {
  const collab = db.prepare('SELECT * FROM collaborations WHERE share_token = ?').get(token);
  if (!collab) return { error: { status: 404, message: 'Invalid collaboration token.' } };
  if (collab.permission !== 'edit') {
    return { error: { status: 403, message: 'This share link is view-only. Ask the owner for a collaborator invite.' } };
  }
  return { collab };
}

function resolveSharedSandbox(collab, sandboxId) {
  if (!sandboxId) return null;
  const sandbox = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(sandboxId);
  if (!sandbox) return null;
  if (collab.resource_type === 'sandbox' && collab.resource_id === sandbox.id) return sandbox;
  if (collab.resource_type === 'project' && sandbox.project_id === collab.resource_id) return sandbox;
  return null;
}

// In-memory active presence tracker by resource_id
const activePresence = new Map();

export function createShareLink(req, res) {
  const { resource_type, resource_id, permission = 'edit' } = req.body;

  if (!resource_type || !resource_id) {
    return res.status(400).json({ error: 'resource_type and resource_id are required.' });
  }

  // Verify ownership or admin
  let ownerCheck = null;
  if (resource_type === 'session') {
    ownerCheck = db.prepare('SELECT id, user_id, title FROM chat_sessions WHERE id = ?').get(resource_id);
  } else if (resource_type === 'sandbox') {
    ownerCheck = db.prepare('SELECT id, user_id, title FROM sandboxes WHERE id = ?').get(resource_id);
  } else if (resource_type === 'project') {
    ownerCheck = db.prepare('SELECT id, user_id, title FROM projects WHERE id = ?').get(resource_id);
  }

  if (!ownerCheck) {
    return res.status(404).json({ error: 'Target resource not found.' });
  }

  if (ownerCheck.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the resource owner or admin can create collaboration links.' });
  }

  try {
    // Check if token already exists for this permission
    let collab = db.prepare(`
      SELECT * FROM collaborations
      WHERE resource_type = ? AND resource_id = ? AND permission = ?
    `).get(resource_type, resource_id, permission);

    if (!collab) {
      const id = randomUUID();
      const share_token = randomUUID().replace(/-/g, '').slice(0, 16);

      db.prepare(`
        INSERT INTO collaborations (id, resource_type, resource_id, owner_id, share_token, permission)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, resource_type, resource_id, req.user.id, share_token, permission);

      collab = db.prepare('SELECT * FROM collaborations WHERE id = ?').get(id);
    }

    res.json({
      share_token: collab.share_token,
      permission: collab.permission,
      resource_type: collab.resource_type,
      resource_id: collab.resource_id,
      title: ownerCheck.title
    });
  } catch (err) {
    console.error('createShareLink error:', err);
    res.status(500).json({ error: 'Failed to generate collaboration link.' });
  }
}

export function getSharedResource(req, res) {
  const { token } = req.params;

  try {
    const collab = db.prepare('SELECT * FROM collaborations WHERE share_token = ?').get(token);
    if (!collab) {
      // Also check direct sandbox share_token
      const directSandbox = db.prepare('SELECT * FROM sandboxes WHERE share_token = ?').get(token);
      if (directSandbox) {
        return res.json({
          resource_type: 'sandbox',
          permission: 'edit',
          resource: directSandbox,
          owner: { username: 'Theta Member' }
        });
      }
      return res.status(404).json({ error: 'Invalid or expired collaboration link.' });
    }

    const owner = db.prepare('SELECT username, email FROM users WHERE id = ?').get(collab.owner_id);

    let resourceData = null;
    let extraData = {};

    if (collab.resource_type === 'session') {
      resourceData = db.prepare('SELECT * FROM chat_sessions WHERE id = ?').get(collab.resource_id);
      if (resourceData) {
        extraData.messages = db.prepare('SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC').all(collab.resource_id);
        if (resourceData.active_ps_id) {
          extraData.active_ps = db.prepare('SELECT * FROM problem_statements WHERE id = ?').get(resourceData.active_ps_id);
        }
      }
    } else if (collab.resource_type === 'sandbox') {
      resourceData = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(collab.resource_id);
    } else if (collab.resource_type === 'project') {
      resourceData = db.prepare('SELECT * FROM projects WHERE id = ?').get(collab.resource_id);
      if (resourceData) {
        if (resourceData.active_ps_id) {
          extraData.ps = db.prepare('SELECT id, title, ps_number, theme, category FROM problem_statements WHERE id = ?').get(resourceData.active_ps_id);
        }
        extraData.sessions = db.prepare(`
          SELECT id, title, model, active_ps_id, updated_at, created_at
          FROM chat_sessions WHERE project_id = ?
          ORDER BY updated_at DESC
        `).all(resourceData.id);
        extraData.messages_by_session = {};
        for (const session of extraData.sessions) {
          extraData.messages_by_session[session.id] = db.prepare(`
            SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC
          `).all(session.id);
        }
        extraData.sandboxes = db.prepare(`
          SELECT id, title, type, content, meta, updated_at, created_at
          FROM sandboxes WHERE project_id = ?
          ORDER BY updated_at DESC
        `).all(resourceData.id);
      }
    }

    if (!resourceData) {
      return res.status(404).json({ error: 'Target shared resource has been deleted.' });
    }

    if (collab.resource_type === 'project' && req.user && req.user.id !== resourceData.user_id) {
      try {
        upsertProjectMember(resourceData.id, req.user.id, collab.permission);
      } catch (e) {
        console.error('Auto upsert member on access error:', e);
      }
    }

    res.json({
      resource_type: collab.resource_type,
      permission: collab.permission,
      resource: resourceData,
      owner: owner || { username: 'Theta Team Member' },
      ...extraData
    });
  } catch (err) {
    console.error('getSharedResource error:', err);
    res.status(500).json({ error: 'Failed to access shared collaboration resource.' });
  }
}

export function joinSharedResource(req, res) {
  const { token } = req.params;

  if (!req.user) {
    return res.json({ joined: false, reason: 'anonymous' });
  }

  try {
    const collab = db.prepare('SELECT * FROM collaborations WHERE share_token = ?').get(token);
    if (!collab) {
      return res.status(404).json({ error: 'Invalid or expired collaboration link.' });
    }
    if (collab.resource_type !== 'project') {
      return res.json({ joined: false, reason: 'not_a_project', resource_type: collab.resource_type });
    }
    if (collab.permission !== 'edit' && collab.permission !== 'view') {
      return res.json({ joined: false, reason: 'unsupported_permission' });
    }

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(collab.resource_id);
    if (!project) {
      return res.status(404).json({ error: 'Target shared resource has been deleted.' });
    }

    if (project.user_id === req.user.id) {
      return res.json({
        joined: false,
        reason: 'owner',
        project_id: project.id,
        permission: 'edit',
        is_owner: true
      });
    }

    const member = upsertProjectMember(project.id, req.user.id, collab.permission);
    res.json({
      joined: true,
      created: member.created,
      project_id: project.id,
      permission: member.permission,
      is_owner: false
    });
  } catch (err) {
    console.error('joinSharedResource error:', err);
    res.status(500).json({ error: 'Failed to join project.' });
  }
}

export function syncUpdate(req, res) {
  const { token } = req.params;
  const { content, title, meta } = req.body;

  try {
    const collab = db.prepare('SELECT * FROM collaborations WHERE share_token = ?').get(token);
    if (!collab && token) {
      // Check direct sandbox share_token
      const directSandbox = db.prepare('SELECT * FROM sandboxes WHERE share_token = ?').get(token);
      if (directSandbox) {
        db.prepare(`
          UPDATE sandboxes
          SET content = COALESCE(?, content),
              title = COALESCE(?, title),
              meta = COALESCE(?, meta),
              updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(content, title, meta ? JSON.stringify(meta) : null, directSandbox.id);

        const updated = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(directSandbox.id);
        return res.json({ message: 'Sandbox synced successfully.', resource: updated });
      }
    }

    if (!collab) {
      return res.status(404).json({ error: 'Invalid collaboration token.' });
    }

    if (collab.permission !== 'edit') {
      return res.status(403).json({ error: 'You have read-only (viewer) permission for this shared resource.' });
    }

    if (collab.resource_type === 'sandbox') {
      db.prepare(`
        UPDATE sandboxes
        SET content = COALESCE(?, content),
            title = COALESCE(?, title),
            meta = COALESCE(?, meta),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(content, title, meta ? JSON.stringify(meta) : null, collab.resource_id);

      const updated = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(collab.resource_id);
      return res.json({ message: 'Sandbox synced successfully.', resource: updated });
    } else if (collab.resource_type === 'session') {
      if (title) {
        db.prepare('UPDATE chat_sessions SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(title, collab.resource_id);
      }
      return res.json({ message: 'Session updated.' });
    }

    res.status(400).json({ error: 'Unsupported resource type.' });
  } catch (err) {
    console.error('syncUpdate error:', err);
    res.status(500).json({ error: 'Failed to synchronize collaboration update.' });
  }
}

export async function sendSharedChat(req, res) {
  const { token } = req.params;
  const { content, session_id, author_name, model, web_search_enabled } = req.body;

  if (!content || !String(content).trim()) {
    return res.status(400).json({ error: 'Message content is required.' });
  }

  try {
    const collab = db.prepare('SELECT * FROM collaborations WHERE share_token = ?').get(token);
    if (!collab) {
      return res.status(404).json({ error: 'Invalid collaboration token.' });
    }
    if (collab.permission !== 'edit') {
      return res.status(403).json({ error: 'This share link is view-only. Ask the owner for a collaborator invite.' });
    }

    let session = null;
    if (collab.resource_type === 'session') {
      session = db.prepare('SELECT * FROM chat_sessions WHERE id = ?').get(collab.resource_id);
    } else if (collab.resource_type === 'project') {
      if (!session_id) {
        return res.status(400).json({ error: 'session_id is required to chat in a shared project.' });
      }
      session = db.prepare('SELECT * FROM chat_sessions WHERE id = ? AND project_id = ?').get(session_id, collab.resource_id);
    } else {
      return res.status(400).json({ error: 'This share link does not include brainstorm chat.' });
    }

    if (!session) {
      return res.status(404).json({ error: 'Chat session not found in this shared workspace.' });
    }

    const owner = db.prepare('SELECT id, username, openrouter_api_key FROM users WHERE id = ?').get(collab.owner_id);
    if (!owner) {
      return res.status(404).json({ error: 'Project owner account is no longer available.' });
    }

    const rawName = (req.user?.username || author_name || '').trim().slice(0, 40);
    const authorName = rawName || 'Collaborator';
    const authorUserId = req.user?.id || null;

    await streamIntoSession({
      session,
      billingUserId: owner.id,
      apiKey: owner.openrouter_api_key,
      content: String(content).trim(),
      authorName,
      authorUserId,
      model,
      web_search_enabled,
      active_ps_id: session.active_ps_id,
      res
    });
  } catch (err) {
    console.error('sendSharedChat error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message || 'Failed to send shared chat message.' });
    }
  }
}

export async function generateSharedSandbox(req, res) {
  const { token, sandboxId } = req.params;
  const { prompt, existingCode, type, model } = req.body;
  const gate = requireEditCollab(token);
  if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });

  const sandbox = resolveSharedSandbox(gate.collab, sandboxId);
  if (!sandbox) {
    return res.status(404).json({ error: 'Prototype not found in this shared workspace.' });
  }

  const owner = db.prepare('SELECT id, openrouter_api_key FROM users WHERE id = ?').get(gate.collab.owner_id);
  if (!owner) {
    return res.status(404).json({ error: 'Project owner account is no longer available.' });
  }

  try {
    await streamPrototypeGeneration({
      apiKey: owner.openrouter_api_key,
      billingUserId: owner.id,
      prompt,
      type: type || sandbox.type || 'app',
      existingCode: existingCode !== undefined ? existingCode : sandbox.content,
      model: model || 'openai/gpt-4o',
      persistSandboxId: sandbox.id,
      res
    });
  } catch (err) {
    console.error('generateSharedSandbox error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message || 'Failed to generate prototype.' });
    }
  }
}

export function updateSharedSandbox(req, res) {
  const { token, sandboxId } = req.params;
  const { content, title, meta } = req.body;
  const gate = requireEditCollab(token);
  if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });

  const sandbox = resolveSharedSandbox(gate.collab, sandboxId);
  if (!sandbox) {
    return res.status(404).json({ error: 'Prototype not found in this shared workspace.' });
  }

  try {
    const nextTitle = title !== undefined ? title : sandbox.title;
    const nextContent = content !== undefined ? content : sandbox.content;
    const nextMeta = meta !== undefined ? (typeof meta === 'string' ? meta : JSON.stringify(meta)) : sandbox.meta;
    db.prepare(`
      UPDATE sandboxes
      SET title = ?, content = ?, meta = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nextTitle, nextContent, nextMeta, sandbox.id);
    const updated = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(sandbox.id);
    res.json({ sandbox: updated });
  } catch (err) {
    console.error('updateSharedSandbox error:', err);
    res.status(500).json({ error: 'Failed to update prototype.' });
  }
}

export function deleteSharedSandbox(req, res) {
  const { token, sandboxId } = req.params;
  const gate = requireEditCollab(token);
  if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });

  const sandbox = resolveSharedSandbox(gate.collab, sandboxId);
  if (!sandbox) {
    return res.status(404).json({ error: 'Prototype not found in this shared workspace.' });
  }

  try {
    db.prepare('DELETE FROM sandboxes WHERE id = ?').run(sandbox.id);
    res.json({ message: 'Prototype deleted.', id: sandbox.id });
  } catch (err) {
    console.error('deleteSharedSandbox error:', err);
    res.status(500).json({ error: 'Failed to delete prototype.' });
  }
}
