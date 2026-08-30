import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { accessDenied, resolveProjectAccess } from '../utils/projectAccess.js';

function getOwnedProject(userId, projectId) {
  return db.prepare('SELECT * FROM projects WHERE id = ? AND user_id = ?').get(projectId, userId);
}

function attachAccess(project, access) {
  if (!project) return null;
  return {
    ...project,
    is_owner: Boolean(access?.isOwner),
    my_permission: access?.permission || 'view',
    my_role: access?.role || 'viewer'
  };
}

function enrichProject(project) {
  if (!project) return null;
  const ps = project.active_ps_id
    ? db.prepare('SELECT id, title, ps_number, theme, category FROM problem_statements WHERE id = ?').get(project.active_ps_id)
    : null;
  const chat_count = db.prepare('SELECT COUNT(*) as n FROM chat_sessions WHERE project_id = ?').get(project.id).n;
  const sandbox_count = db.prepare('SELECT COUNT(*) as n FROM sandboxes WHERE project_id = ?').get(project.id).n;
  const plan_count = db.prepare('SELECT COUNT(*) as n FROM saved_plans WHERE project_id = ?').get(project.id).n;
  const chatUpdated = db.prepare('SELECT MAX(updated_at) as t FROM chat_sessions WHERE project_id = ?').get(project.id)?.t;
  const sandboxUpdated = db.prepare('SELECT MAX(updated_at) as t FROM sandboxes WHERE project_id = ?').get(project.id)?.t;
  const last_activity = [project.updated_at, chatUpdated, sandboxUpdated].filter(Boolean).sort().reverse()[0];
  return {
    ...project,
    ps,
    chat_count,
    sandbox_count,
    plan_count,
    last_activity
  };
}

function enrichWithAccess(project, userId) {
  const access = resolveProjectAccess(userId, project.id);
  return attachAccess(enrichProject(project), access);
}

function ownerRow(project) {
  const owner = db.prepare('SELECT id, username, email FROM users WHERE id = ?').get(project.user_id);
  return {
    user_id: project.user_id,
    username: owner?.username || 'Owner',
    email: owner?.email || '',
    permission: 'edit',
    role: 'owner',
    created_at: project.created_at
  };
}

export function getProjects(req, res) {
  try {
    const rows = db.prepare(`
      SELECT p.* FROM projects p
      LEFT JOIN project_members pm ON pm.project_id = p.id AND pm.user_id = ?
      WHERE p.user_id = ? OR pm.user_id = ?
      ORDER BY p.updated_at DESC
    `).all(req.user.id, req.user.id, req.user.id);

    res.json({ projects: rows.map((row) => enrichWithAccess(row, req.user.id)) });
  } catch (err) {
    console.error('getProjects error:', err);
    res.status(500).json({ error: 'Failed to retrieve projects.' });
  }
}

export function createProject(req, res) {
  const { title, description = '', active_ps_id = null, create_initial_chat = true } = req.body;
  const id = randomUUID();

  try {
    let projectTitle = (title || '').trim();
    if (!projectTitle) {
      if (active_ps_id) {
        const ps = db.prepare('SELECT title, ps_number FROM problem_statements WHERE id = ?').get(active_ps_id);
        projectTitle = ps ? `${ps.ps_number || `PS-${active_ps_id}`}: ${ps.title.slice(0, 40)}` : 'Untitled Project';
      } else {
        projectTitle = 'Untitled Project';
      }
    }

    db.prepare(`
      INSERT INTO projects (id, user_id, title, description, status, active_ps_id)
      VALUES (?, ?, ?, ?, 'brainstorming', ?)
    `).run(id, req.user.id, projectTitle, description || '', active_ps_id || null);

    let session = null;
    if (create_initial_chat) {
      const sessionId = randomUUID();
      const sessionTitle = 'Brainstorm';
      db.prepare(`
        INSERT INTO chat_sessions (id, user_id, title, model, web_search_enabled, active_ps_id, project_id)
        VALUES (?, ?, ?, 'anthropic/claude-3.5-sonnet', 0, ?, ?)
      `).run(sessionId, req.user.id, sessionTitle, active_ps_id || null, id);
      session = db.prepare('SELECT * FROM chat_sessions WHERE id = ?').get(sessionId);
    }

    const project = enrichWithAccess(getOwnedProject(req.user.id, id), req.user.id);
    res.status(201).json({ project, session });
  } catch (err) {
    console.error('createProject error:', err);
    res.status(500).json({ error: 'Failed to create project.' });
  }
}

export function getProject(req, res) {
  const { id } = req.params;
  try {
    const access = resolveProjectAccess(req.user.id, id);
    const denied = accessDenied(access);
    if (denied) return res.status(denied.status).json({ error: denied.message });

    const chats = db.prepare(`
      SELECT cs.*, ps.title as active_ps_title, ps.ps_number as active_ps_number,
             (SELECT COUNT(*) FROM chat_messages cm WHERE cm.session_id = cs.id) as message_count
      FROM chat_sessions cs
      LEFT JOIN problem_statements ps ON cs.active_ps_id = ps.id
      WHERE cs.project_id = ?
      ORDER BY cs.updated_at DESC
    `).all(id);

    const sandboxes = db.prepare(`
      SELECT * FROM sandboxes WHERE project_id = ? ORDER BY updated_at DESC
    `).all(id);

    const plans = db.prepare(`
      SELECT * FROM saved_plans WHERE project_id = ? ORDER BY created_at DESC
    `).all(id);

    res.json({
      project: attachAccess(enrichProject(access.project), access),
      chats,
      sandboxes,
      plans
    });
  } catch (err) {
    console.error('getProject error:', err);
    res.status(500).json({ error: 'Failed to retrieve project.' });
  }
}

export function updateProject(req, res) {
  const { id } = req.params;
  const { title, description, status, active_ps_id } = req.body;

  try {
    const access = resolveProjectAccess(req.user.id, id);
    const denied = accessDenied(access, { minPermission: 'edit' });
    if (denied) return res.status(denied.status).json({ error: denied.message });
    const project = access.project;

    const allowedStatus = new Set(['brainstorming', 'prototyping', 'complete']);
    const nextTitle = title !== undefined ? String(title).trim() || project.title : project.title;
    const nextDescription = description !== undefined ? description : project.description;
    const nextStatus = status !== undefined && allowedStatus.has(status) ? status : project.status;
    const nextPsId = active_ps_id !== undefined ? (active_ps_id || null) : project.active_ps_id;

    db.prepare(`
      UPDATE projects
      SET title = ?, description = ?, status = ?, active_ps_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(nextTitle, nextDescription, nextStatus, nextPsId, id);

    res.json({ project: enrichWithAccess(db.prepare('SELECT * FROM projects WHERE id = ?').get(id), req.user.id) });
  } catch (err) {
    console.error('updateProject error:', err);
    res.status(500).json({ error: 'Failed to update project.' });
  }
}

export function deleteProject(req, res) {
  const { id } = req.params;
  try {
    const access = resolveProjectAccess(req.user.id, id);
    const denied = accessDenied(access, { ownerOnly: true });
    if (denied) return res.status(denied.status).json({ error: denied.message });

    const tx = db.transaction(() => {
      db.prepare('DELETE FROM chat_sessions WHERE project_id = ?').run(id);
      db.prepare('DELETE FROM sandboxes WHERE project_id = ?').run(id);
      db.prepare('DELETE FROM saved_plans WHERE project_id = ?').run(id);
      db.prepare('DELETE FROM project_members WHERE project_id = ?').run(id);
      db.prepare('DELETE FROM projects WHERE id = ? AND user_id = ?').run(id, req.user.id);
    });
    tx();

    res.json({ message: 'Project deleted successfully.' });
  } catch (err) {
    console.error('deleteProject error:', err);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
}

export function getProjectMembers(req, res) {
  const { id } = req.params;
  try {
    const access = resolveProjectAccess(req.user.id, id);
    const denied = accessDenied(access);
    if (denied) return res.status(denied.status).json({ error: denied.message });

    const members = db.prepare(`
      SELECT pm.user_id, pm.permission, pm.created_at, u.username, u.email
      FROM project_members pm
      JOIN users u ON u.id = pm.user_id
      WHERE pm.project_id = ?
      ORDER BY pm.created_at ASC
    `).all(id).map((row) => ({
      ...row,
      role: row.permission === 'edit' ? 'collaborator' : 'viewer'
    }));

    res.json({
      owner: ownerRow(access.project),
      members,
      is_owner: access.isOwner,
      my_permission: access.permission
    });
  } catch (err) {
    console.error('getProjectMembers error:', err);
    res.status(500).json({ error: 'Failed to load members.' });
  }
}

export function updateProjectMember(req, res) {
  const { id, userId } = req.params;
  const { permission } = req.body || {};

  try {
    const access = resolveProjectAccess(req.user.id, id);
    const denied = accessDenied(access, { ownerOnly: true });
    if (denied) return res.status(denied.status).json({ error: denied.message });

    if (userId === access.project.user_id) {
      return res.status(400).json({ error: 'The project owner cannot be demoted.' });
    }

    if (permission !== 'edit' && permission !== 'view') {
      return res.status(400).json({ error: 'permission must be edit or view.' });
    }

    const member = db.prepare(
      'SELECT * FROM project_members WHERE project_id = ? AND user_id = ?'
    ).get(id, userId);
    if (!member) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    db.prepare('UPDATE project_members SET permission = ? WHERE project_id = ? AND user_id = ?')
      .run(permission, id, userId);

    const updated = db.prepare(`
      SELECT pm.user_id, pm.permission, pm.created_at, u.username, u.email
      FROM project_members pm
      JOIN users u ON u.id = pm.user_id
      WHERE pm.project_id = ? AND pm.user_id = ?
    `).get(id, userId);

    res.json({
      member: {
        ...updated,
        role: updated.permission === 'edit' ? 'collaborator' : 'viewer'
      }
    });
  } catch (err) {
    console.error('updateProjectMember error:', err);
    res.status(500).json({ error: 'Failed to update member access.' });
  }
}

export function removeProjectMember(req, res) {
  const { id, userId } = req.params;
  try {
    const access = resolveProjectAccess(req.user.id, id);
    const denied = accessDenied(access, { ownerOnly: true });
    if (denied) return res.status(denied.status).json({ error: denied.message });

    if (userId === access.project.user_id) {
      return res.status(400).json({ error: 'The project owner cannot be removed.' });
    }

    const result = db.prepare(
      'DELETE FROM project_members WHERE project_id = ? AND user_id = ?'
    ).run(id, userId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    res.json({ message: 'Member removed.', user_id: userId });
  } catch (err) {
    console.error('removeProjectMember error:', err);
    res.status(500).json({ error: 'Failed to remove member.' });
  }
}

function buildPrototypePrompt({ project, ps, transcripts, focusPrompt, type }) {
  const typeLabel = {
    app: 'interactive React 18 prototype UI',
    slides: 'jury-ready slide deck JSON',
    doc: 'technical proposal in Markdown',
    flowchart: 'Mermaid system architecture diagram'
  }[type] || 'interactive React prototype';

  const parts = [
    `You are building a ${typeLabel} for a hackathon project titled "${project.title}".`,
    project.description ? `Project notes: ${project.description}` : null,
    ps ? `Linked problem statement ${ps.ps_number || ps.id}: ${ps.title}\nOrganization: ${ps.organization || 'n/a'}\nTheme: ${ps.theme || 'n/a'}\n\n${(ps.description || '').slice(0, 2500)}` : null,
    transcripts ? `Brainstorm conversation (use this as the source of truth for the idea):\n${transcripts}` : null,
    focusPrompt ? `User focus for this prototype: ${focusPrompt}` : null,
    `Produce a complete, polished ${typeLabel} that implements the idea discussed. Prefer a working demo over placeholders.`
  ].filter(Boolean);

  return parts.join('\n\n');
}

export function proceedToPrototype(req, res) {
  const { id } = req.params;
  const { session_ids, type = 'app', focus_prompt = '', title } = req.body || {};

  try {
    const access = resolveProjectAccess(req.user.id, id);
    const denied = accessDenied(access, { minPermission: 'edit' });
    if (denied) return res.status(denied.status).json({ error: denied.message });
    const project = access.project;

    const sandboxType = ['app', 'slides', 'doc', 'flowchart'].includes(type) ? type : 'app';

    let sessions;
    if (Array.isArray(session_ids) && session_ids.length > 0) {
      const placeholders = session_ids.map(() => '?').join(',');
      sessions = db.prepare(`
        SELECT * FROM chat_sessions
        WHERE project_id = ? AND id IN (${placeholders})
      `).all(id, ...session_ids);
    } else {
      sessions = db.prepare(`
        SELECT * FROM chat_sessions WHERE project_id = ?
        ORDER BY updated_at DESC
      `).all(id);
    }

    const transcriptChunks = [];
    for (const session of sessions) {
      const messages = db.prepare(`
        SELECT role, content FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC
      `).all(session.id);
      if (messages.length === 0) continue;
      const body = messages
        .map((m) => `${m.role === 'user' ? 'User' : 'Copilot'}: ${m.content}`)
        .join('\n');
      transcriptChunks.push(`--- Session: ${session.title} ---\n${body}`);
    }

    const transcripts = transcriptChunks.join('\n\n').slice(0, 14000);
    const ps = project.active_ps_id
      ? db.prepare('SELECT * FROM problem_statements WHERE id = ?').get(project.active_ps_id)
      : null;

    const prompt = buildPrototypePrompt({
      project,
      ps,
      transcripts,
      focusPrompt: (focus_prompt || '').trim(),
      type: sandboxType
    });

    const sandboxId = randomUUID();
    const share_token = randomUUID().replace(/-/g, '').slice(0, 16);
    const sandboxTitle = title || `${project.title} — ${sandboxType} prototype`;
    const placeholder = sandboxType === 'app'
      ? `import React from 'react';\n\nexport default function App() {\n  return (\n    <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center p-8">\n      <div className="text-center space-y-2">\n        <div className="text-xs uppercase tracking-widest text-amber-400">Generating</div>\n        <h1 className="text-2xl font-bold">Building your prototype…</h1>\n        <p className="text-stone-400 text-sm">Theta is compiling the brainstorm into a live React canvas.</p>\n      </div>\n    </div>\n  );\n}`
      : sandboxType === 'slides'
        ? JSON.stringify({ title: project.title, author: 'Theta', slides: [{ title: 'Generating…', subtitle: '', bullets: ['Prototype in progress'], notes: '' }] }, null, 2)
        : sandboxType === 'doc'
          ? `# ${project.title}\n\nGenerating prototype from brainstorm…`
          : `graph TD\n    A[Brainstorm] --> B[Prototype]`;

    db.prepare(`
      INSERT INTO sandboxes (id, user_id, title, type, content, meta, is_public, share_token, project_id)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)
    `).run(
      sandboxId,
      project.user_id,
      sandboxTitle,
      sandboxType,
      placeholder,
      JSON.stringify({ source: 'proceed-to-prototype', session_ids: sessions.map((s) => s.id) }),
      share_token,
      id
    );

    db.prepare(`
      UPDATE projects SET status = 'prototyping', updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(id);

    const sandbox = db.prepare('SELECT * FROM sandboxes WHERE id = ?').get(sandboxId);
    res.status(201).json({
      project: enrichWithAccess(db.prepare('SELECT * FROM projects WHERE id = ?').get(id), req.user.id),
      sandbox,
      prompt
    });
  } catch (err) {
    console.error('proceedToPrototype error:', err);
    res.status(500).json({ error: 'Failed to proceed to prototype.' });
  }
}
