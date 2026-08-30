import { randomUUID } from 'crypto';
import db from '../config/database.js';

export function toggleBookmark(req, res) {
  const { ps_id, notes } = req.body;
  if (!ps_id) {
    return res.status(400).json({ error: 'Problem statement ID is required.' });
  }

  try {
    const existing = db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND ps_id = ?').get(req.user.id, ps_id);
    if (existing) {
      db.prepare('DELETE FROM bookmarks WHERE id = ?').run(existing.id);
      return res.json({ bookmarked: false, message: 'Bookmark removed.' });
    } else {
      const id = randomUUID();
      db.prepare('INSERT INTO bookmarks (id, user_id, ps_id, notes) VALUES (?, ?, ?, ?)').run(id, req.user.id, ps_id, notes || '');
      return res.json({ bookmarked: true, message: 'Bookmarked successfully.' });
    }
  } catch (err) {
    console.error('Error toggling bookmark:', err);
    res.status(500).json({ error: 'Failed to toggle bookmark.' });
  }
}

export function getBookmarks(req, res) {
  try {
    const bookmarks = db.prepare(`
      SELECT b.id as bookmark_id, b.notes, b.created_at as bookmarked_at,
             ps.*
      FROM bookmarks b
      JOIN problem_statements ps ON b.ps_id = ps.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `).all(req.user.id);

    res.json({ bookmarks });
  } catch (err) {
    console.error('Error fetching bookmarks:', err);
    res.status(500).json({ error: 'Failed to retrieve bookmarks.' });
  }
}

export function savePlan(req, res) {
  const { ps_id, title, plan_type = 'proposal', content, project_id } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }

  const id = randomUUID();
  try {
    if (project_id) {
      const project = db.prepare('SELECT id FROM projects WHERE id = ? AND user_id = ?').get(project_id, req.user.id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found.' });
      }
    }

    db.prepare(`
      INSERT INTO saved_plans (id, user_id, ps_id, title, plan_type, content, project_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, ps_id || null, title, plan_type, content, project_id || null);

    const plan = db.prepare(`
      SELECT sp.*, ps.title as ps_title, ps.ps_number
      FROM saved_plans sp
      LEFT JOIN problem_statements ps ON sp.ps_id = ps.id
      WHERE sp.id = ?
    `).get(id);

    res.status(201).json({ plan });
  } catch (err) {
    console.error('Error saving plan:', err);
    res.status(500).json({ error: 'Failed to save plan.' });
  }
}

export function getPlans(req, res) {
  try {
    const { project_id, unlinked } = req.query;
    let query = `
      SELECT sp.*, ps.title as ps_title, ps.ps_number
      FROM saved_plans sp
      LEFT JOIN problem_statements ps ON sp.ps_id = ps.id
      WHERE sp.user_id = ?
    `;
    const params = [req.user.id];
    if (project_id) {
      query += ' AND sp.project_id = ?';
      params.push(project_id);
    } else if (unlinked === 'true' || unlinked === '1') {
      query += ' AND sp.project_id IS NULL';
    }
    query += ' ORDER BY sp.created_at DESC';
    const plans = db.prepare(query).all(...params);

    res.json({ plans });
  } catch (err) {
    console.error('Error fetching plans:', err);
    res.status(500).json({ error: 'Failed to retrieve plans.' });
  }
}

export function deletePlan(req, res) {
  const { id } = req.params;
  try {
    const result = db.prepare('DELETE FROM saved_plans WHERE id = ? AND user_id = ?').run(id, req.user.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Plan not found.' });
    }
    res.json({ message: 'Plan deleted successfully.' });
  } catch (err) {
    console.error('Error deleting plan:', err);
    res.status(500).json({ error: 'Failed to delete plan.' });
  }
}
