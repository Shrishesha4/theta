import { randomUUID } from 'crypto';
import db from '../config/database.js';
import { callOpenRouterStream } from '../services/openRouterService.js';
import { injectImagesIntoMarkdown } from '../services/imageService.js';
import { accessDenied, getSessionAccess, projectOwnerBillingUser, resolveProjectAccess } from '../utils/projectAccess.js';

export function getSessions(req, res) {
  try {
    const { project_id, unlinked } = req.query;

    if (project_id) {
      const access = resolveProjectAccess(req.user.id, project_id);
      const denied = accessDenied(access);
      if (denied) return res.status(denied.status).json({ error: denied.message });

      const sessions = db.prepare(`
        SELECT cs.*, ps.title as active_ps_title, ps.ps_number as active_ps_number,
               (SELECT COUNT(*) FROM chat_messages cm WHERE cm.session_id = cs.id) as message_count,
               (SELECT content FROM chat_messages cm WHERE cm.session_id = cs.id ORDER BY created_at DESC LIMIT 1) as last_message
        FROM chat_sessions cs
        LEFT JOIN problem_statements ps ON cs.active_ps_id = ps.id
        WHERE cs.project_id = ?
        ORDER BY cs.updated_at DESC
      `).all(project_id);
      return res.json({ sessions });
    }

    let query = `
      SELECT cs.*, ps.title as active_ps_title, ps.ps_number as active_ps_number,
             (SELECT COUNT(*) FROM chat_messages cm WHERE cm.session_id = cs.id) as message_count,
             (SELECT content FROM chat_messages cm WHERE cm.session_id = cs.id ORDER BY created_at DESC LIMIT 1) as last_message
      FROM chat_sessions cs
      LEFT JOIN problem_statements ps ON cs.active_ps_id = ps.id
      WHERE cs.user_id = ?
    `;
    const params = [req.user.id];

    if (unlinked === 'true' || unlinked === '1') {
      query += ' AND cs.project_id IS NULL';
    }

    query += ' ORDER BY cs.updated_at DESC';
    const sessions = db.prepare(query).all(...params);

    res.json({ sessions });
  } catch (err) {
    console.error('Error fetching sessions:', err);
    res.status(500).json({ error: 'Failed to retrieve chat sessions.' });
  }
}

export function createSession(req, res) {
  const { title, model = 'anthropic/claude-3.5-sonnet', web_search_enabled = false, active_ps_id, project_id } = req.body;
  const id = randomUUID();

  try {
    let inheritedPsId = active_ps_id;
    if (project_id) {
      const access = resolveProjectAccess(req.user.id, project_id);
      const denied = accessDenied(access, { minPermission: 'edit' });
      if (denied) return res.status(denied.status).json({ error: denied.message });
      if (!inheritedPsId) inheritedPsId = access.project.active_ps_id;
      db.prepare('UPDATE projects SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(project_id);
    }

    let sessionTitle = title;
    if (!sessionTitle) {
      if (inheritedPsId) {
        const ps = db.prepare('SELECT title, ps_number FROM problem_statements WHERE id = ?').get(inheritedPsId);
        sessionTitle = ps ? `${ps.ps_number || `PS-${inheritedPsId}`}: ${ps.title.slice(0, 30)}...` : 'New Intelligence Session';
      } else {
        sessionTitle = 'New Intelligence Session';
      }
    }

    db.prepare(`
      INSERT INTO chat_sessions (id, user_id, title, model, web_search_enabled, active_ps_id, project_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, sessionTitle, model, web_search_enabled ? 1 : 0, inheritedPsId || null, project_id || null);

    const session = db.prepare(`
      SELECT cs.*, ps.title as active_ps_title, ps.ps_number as active_ps_number
      FROM chat_sessions cs
      LEFT JOIN problem_statements ps ON cs.active_ps_id = ps.id
      WHERE cs.id = ?
    `).get(id);

    res.status(201).json({ session });
  } catch (err) {
    console.error('Error creating chat session:', err);
    res.status(500).json({ error: 'Failed to create chat session.' });
  }
}

export function getSession(req, res) {
  const { id } = req.params;
  try {
    const gate = getSessionAccess(req.user.id, id);
    if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });

    const session = db.prepare(`
      SELECT cs.*, ps.title as active_ps_title, ps.ps_number as active_ps_number, ps.category as active_ps_category, ps.theme as active_ps_theme, ps.organization as active_ps_org
      FROM chat_sessions cs
      LEFT JOIN problem_statements ps ON cs.active_ps_id = ps.id
      WHERE cs.id = ?
    `).get(id);

    const messages = db.prepare(`
      SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC
    `).all(id);

    res.json({ session, messages });
  } catch (err) {
    console.error('Error fetching session:', err);
    res.status(500).json({ error: 'Failed to retrieve session.' });
  }
}

export function updateSession(req, res) {
  const { id } = req.params;
  const { title, model, web_search_enabled, active_ps_id } = req.body;

  try {
    const gate = getSessionAccess(req.user.id, id);
    if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });
    if (gate.permission !== 'edit') {
      return res.status(403).json({ error: 'You have view-only access to this project.' });
    }
    const session = gate.session;

    const newTitle = title !== undefined ? title : session.title;
    const newModel = model !== undefined ? model : session.model;
    const newWebSearch = web_search_enabled !== undefined ? (web_search_enabled ? 1 : 0) : session.web_search_enabled;
    const newPsId = active_ps_id !== undefined ? (active_ps_id || null) : session.active_ps_id;

    db.prepare(`
      UPDATE chat_sessions
      SET title = ?, model = ?, web_search_enabled = ?, active_ps_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(newTitle, newModel, newWebSearch, newPsId, id);

    const updated = db.prepare(`
      SELECT cs.*, ps.title as active_ps_title, ps.ps_number as active_ps_number
      FROM chat_sessions cs
      LEFT JOIN problem_statements ps ON cs.active_ps_id = ps.id
      WHERE cs.id = ?
    `).get(id);

    res.json({ session: updated });
  } catch (err) {
    console.error('Error updating session:', err);
    res.status(500).json({ error: 'Failed to update session.' });
  }
}

export function deleteSession(req, res) {
  const { id } = req.params;
  try {
    const gate = getSessionAccess(req.user.id, id);
    if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });
    if (gate.permission !== 'edit') {
      return res.status(403).json({ error: 'You have view-only access to this project.' });
    }
    const result = db.prepare('DELETE FROM chat_sessions WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    res.json({ message: 'Session deleted successfully.' });
  } catch (err) {
    console.error('Error deleting session:', err);
    res.status(500).json({ error: 'Failed to delete session.' });
  }
}

export async function streamIntoSession({
  session,
  billingUserId,
  apiKey,
  content,
  authorName,
  authorUserId,
  model,
  web_search_enabled,
  active_ps_id,
  res
}) {
  const id = session.id;
  const finalModel = model || session.model;
  const finalWebSearch = web_search_enabled !== undefined ? Boolean(web_search_enabled) : Boolean(session.web_search_enabled);
  const finalPsId = active_ps_id !== undefined ? active_ps_id : session.active_ps_id;

  let activePs = null;
  if (finalPsId) {
    activePs = db.prepare('SELECT * FROM problem_statements WHERE id = ?').get(finalPsId);
  }

  const userMsgId = randomUUID();
  db.prepare(`
    INSERT INTO chat_messages (id, session_id, role, content, context_ps_id, author_name, author_user_id)
    VALUES (?, ?, 'user', ?, ?, ?, ?)
  `).run(userMsgId, id, content.trim(), finalPsId || null, authorName || null, authorUserId || null);

  if (session.title === 'New Intelligence Session' || session.title === 'New SIH Strategy Chat') {
    const generatedTitle = content.trim().slice(0, 45) + (content.length > 45 ? '...' : '');
    db.prepare('UPDATE chat_sessions SET title = ? WHERE id = ?').run(generatedTitle, id);
  }

  const history = db.prepare(`
    SELECT role, content FROM chat_messages
    WHERE session_id = ?
    ORDER BY created_at ASC
  `).all(id);

  const assistantMsgId = randomUUID();

  await callOpenRouterStream({
    apiKey,
    model: finalModel,
    messages: history,
    webSearch: finalWebSearch,
    activePs,
    res,
    onComplete: async ({ fullText, webResults, usage, writeStatus }) => {
      let contentOut = fullText;
      try {
        contentOut = await injectImagesIntoMarkdown({
          text: fullText,
          userMessage: content,
          apiKey,
          writeStatus
        });
      } catch (imgErr) {
        console.error('Chat image inject error:', imgErr.message);
      }

      db.prepare(`
        INSERT INTO chat_messages (id, session_id, role, content, tokens, web_search_results, context_ps_id)
        VALUES (?, ?, 'assistant', ?, ?, ?, ?)
      `).run(assistantMsgId, id, contentOut, usage.total_tokens, webResults ? JSON.stringify(webResults) : null, finalPsId || null);

      db.prepare(`
        UPDATE users
        SET prompt_tokens = prompt_tokens + ?,
            completion_tokens = completion_tokens + ?,
            total_tokens = total_tokens + ?
        WHERE id = ?
      `).run(usage.prompt_tokens, usage.completion_tokens, usage.total_tokens, billingUserId);

      const logId = randomUUID();
      db.prepare(`
        INSERT INTO token_logs (id, user_id, session_id, model, prompt_tokens, completion_tokens, total_tokens)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(logId, billingUserId, id, finalModel, usage.prompt_tokens, usage.completion_tokens, usage.total_tokens);

      db.prepare(`
        UPDATE chat_sessions
        SET model = ?, web_search_enabled = ?, active_ps_id = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(finalModel, finalWebSearch ? 1 : 0, finalPsId || null, id);

      return { fullText: contentOut };
    }
  });
}

export async function sendMessage(req, res) {
  const { id } = req.params;
  const { content, model, web_search_enabled, active_ps_id } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Message content is required.' });
  }

  try {
    const gate = getSessionAccess(req.user.id, id);
    if (gate.error) return res.status(gate.error.status).json({ error: gate.error.message });
    if (gate.permission !== 'edit') {
      return res.status(403).json({ error: 'You have view-only access to this project.' });
    }
    const session = gate.session;

    const owner = session.project_id
      ? projectOwnerBillingUser(db.prepare('SELECT user_id FROM projects WHERE id = ?').get(session.project_id))
      : db.prepare('SELECT id, username, openrouter_api_key FROM users WHERE id = ?').get(req.user.id);
    const billingUser = owner || db.prepare('SELECT id, username, openrouter_api_key FROM users WHERE id = ?').get(req.user.id);

    await streamIntoSession({
      session,
      billingUserId: billingUser.id,
      apiKey: billingUser.openrouter_api_key,
      content,
      authorName: req.user.username || 'You',
      authorUserId: req.user.id,
      model,
      web_search_enabled,
      active_ps_id,
      res
    });
  } catch (err) {
    console.error('Error in sendMessage stream:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    }
  }
}
