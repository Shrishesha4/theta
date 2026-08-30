import db from '../config/database.js';

export function getProblemStatements(req, res) {
  try {
    const { category, theme, search, limit = 250, offset = 0, sort = 'id_asc' } = req.query;

    let query = 'SELECT * FROM problem_statements WHERE 1=1';
    const params = [];

    if (category && category.toLowerCase() !== 'all') {
      query += ' AND LOWER(category) = LOWER(?)';
      params.push(category);
    }

    if (theme && theme.toLowerCase() !== 'all') {
      query += ' AND LOWER(theme) = LOWER(?)';
      params.push(theme);
    }

    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      query += ' AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(id) LIKE ? OR LOWER(ps_number) LIKE ? OR LOWER(organization) LIKE ?)';
      params.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    // Sort order
    if (sort === 'id_desc') {
      query += ' ORDER BY CAST(id AS INTEGER) DESC';
    } else {
      query += ' ORDER BY CAST(id AS INTEGER) ASC';
    }

    query += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const statements = db.prepare(query).all(...params);

    // Get total count for filters
    let countQuery = 'SELECT COUNT(*) as total FROM problem_statements WHERE 1=1';
    const countParams = [];
    if (category && category.toLowerCase() !== 'all') {
      countQuery += ' AND LOWER(category) = LOWER(?)';
      countParams.push(category);
    }
    if (theme && theme.toLowerCase() !== 'all') {
      countQuery += ' AND LOWER(theme) = LOWER(?)';
      countParams.push(theme);
    }
    if (search && search.trim()) {
      const searchTerm = `%${search.trim().toLowerCase()}%`;
      countQuery += ' AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(id) LIKE ? OR LOWER(ps_number) LIKE ? OR LOWER(organization) LIKE ?)';
      countParams.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const total = db.prepare(countQuery).get(...countParams).total;

    // Check user bookmarks if user is authenticated
    let bookmarkedIds = new Set();
    if (req.user) {
      const bookmarks = db.prepare('SELECT ps_id FROM bookmarks WHERE user_id = ?').all(req.user.id);
      bookmarkedIds = new Set(bookmarks.map(b => b.ps_id));
    }

    const enriched = statements.map(s => ({
      ...s,
      is_bookmarked: bookmarkedIds.has(s.id)
    }));

    res.json({
      total,
      count: enriched.length,
      limit: Number(limit),
      offset: Number(offset),
      problem_statements: enriched
    });
  } catch (err) {
    console.error('Error fetching problem statements:', err);
    res.status(500).json({ error: 'Failed to retrieve problem statements.' });
  }
}

export function getProblemStatementById(req, res) {
  const { id } = req.params;
  try {
    const ps = db.prepare('SELECT * FROM problem_statements WHERE id = ? OR ps_number = ?').get(id, id);
    if (!ps) {
      return res.status(404).json({ error: 'Problem statement not found.' });
    }

    let is_bookmarked = false;
    if (req.user) {
      const bookmark = db.prepare('SELECT id FROM bookmarks WHERE user_id = ? AND ps_id = ?').get(req.user.id, ps.id);
      is_bookmarked = Boolean(bookmark);
    }

    res.json({ ...ps, is_bookmarked });
  } catch (err) {
    console.error('Error fetching problem statement:', err);
    res.status(500).json({ error: 'Failed to retrieve problem statement.' });
  }
}

export function getStats(req, res) {
  try {
    const totalCount = db.prepare('SELECT COUNT(*) as count FROM problem_statements').get().count;
    const softwareCount = db.prepare("SELECT COUNT(*) as count FROM problem_statements WHERE LOWER(category) = 'software'").get().count;
    const hardwareCount = db.prepare("SELECT COUNT(*) as count FROM problem_statements WHERE LOWER(category) = 'hardware'").get().count;
    
    const themes = db.prepare(`
      SELECT theme, category, COUNT(*) as count 
      FROM problem_statements 
      GROUP BY theme, category 
      ORDER BY count DESC
    `).all();

    const organizations = db.prepare(`
      SELECT organization, COUNT(*) as count
      FROM problem_statements
      WHERE organization IS NOT NULL AND organization != ''
      GROUP BY organization
      ORDER BY count DESC
    `).all();

    res.json({
      total: totalCount,
      software: softwareCount,
      hardware: hardwareCount,
      themes,
      organizations
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Failed to retrieve stats.' });
  }
}

export function getThemes(req, res) {
  try {
    const themes = db.prepare(`
      SELECT theme, COUNT(*) as total_count,
             SUM(CASE WHEN LOWER(category) = 'software' THEN 1 ELSE 0 END) as software_count,
             SUM(CASE WHEN LOWER(category) = 'hardware' THEN 1 ELSE 0 END) as hardware_count
      FROM problem_statements
      GROUP BY theme
      ORDER BY total_count DESC
    `).all();

    res.json({ themes });
  } catch (err) {
    console.error('Error fetching themes:', err);
    res.status(500).json({ error: 'Failed to retrieve themes.' });
  }
}
