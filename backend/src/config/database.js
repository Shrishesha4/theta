import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = process.env.DATA_DIR || path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'database.sqlite');
const db = new Database(dbPath);

// Enable WAL mode and foreign keys
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  // 1. Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      openrouter_api_key TEXT,
      default_model TEXT DEFAULT 'anthropic/claude-3.5-sonnet',
      prompt_tokens INTEGER DEFAULT 0,
      completion_tokens INTEGER DEFAULT 0,
      total_tokens INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  try { db.exec(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'`); } catch (e) {}
  try { db.exec(`ALTER TABLE users ADD COLUMN prompt_tokens INTEGER DEFAULT 0`); } catch (e) {}
  try { db.exec(`ALTER TABLE users ADD COLUMN completion_tokens INTEGER DEFAULT 0`); } catch (e) {}
  try { db.exec(`ALTER TABLE users ADD COLUMN total_tokens INTEGER DEFAULT 0`); } catch (e) {}

  // 2. Token Usage Logs table
  db.exec(`
    CREATE TABLE IF NOT EXISTS token_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      session_id TEXT,
      model TEXT NOT NULL,
      prompt_tokens INTEGER DEFAULT 0,
      completion_tokens INTEGER DEFAULT 0,
      total_tokens INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_token_logs_user ON token_logs(user_id);
  `);

  // 3. Invite Requests table
  db.exec(`
    CREATE TABLE IF NOT EXISTS invite_requests (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      note TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 4. Models table
  db.exec(`
    CREATE TABLE IF NOT EXISTS models (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      provider TEXT NOT NULL,
      description TEXT,
      enabled INTEGER DEFAULT 1,
      is_custom INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 5. System Settings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 6. Problem Statements table
  db.exec(`
    CREATE TABLE IF NOT EXISTS problem_statements (
      id TEXT PRIMARY KEY,
      ps_number TEXT NOT NULL,
      title TEXT NOT NULL,
      organization TEXT,
      department TEXT,
      category TEXT NOT NULL,
      theme TEXT NOT NULL,
      description TEXT NOT NULL,
      youtube_link TEXT,
      dataset_link TEXT,
      contact_info TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS idx_ps_category ON problem_statements(category);
    CREATE INDEX IF NOT EXISTS idx_ps_theme ON problem_statements(theme);
  `);

  // 6b. Projects table (dashboard workspace containers)
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'brainstorming',
      active_ps_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(active_ps_id) REFERENCES problem_statements(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
    CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
  `);

  // 7. Chat Sessions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      model TEXT NOT NULL DEFAULT 'anthropic/claude-3.5-sonnet',
      web_search_enabled INTEGER DEFAULT 0,
      active_ps_id TEXT,
      share_token TEXT UNIQUE,
      is_public INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(active_ps_id) REFERENCES problem_statements(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user ON chat_sessions(user_id);
  `);

  try { db.exec(`ALTER TABLE chat_sessions ADD COLUMN share_token TEXT UNIQUE`); } catch (e) {}
  try { db.exec(`ALTER TABLE chat_sessions ADD COLUMN is_public INTEGER DEFAULT 0`); } catch (e) {}
  try { db.exec(`ALTER TABLE chat_sessions ADD COLUMN project_id TEXT`); } catch (e) {}
  try { db.exec(`CREATE INDEX IF NOT EXISTS idx_sessions_project ON chat_sessions(project_id)`); } catch (e) {}

  // 8. Chat Messages table
  db.exec(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      tokens INTEGER DEFAULT 0,
      web_search_results TEXT,
      context_ps_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_session ON chat_messages(session_id);
  `);

  try { db.exec(`ALTER TABLE chat_messages ADD COLUMN author_name TEXT`); } catch (e) {}
  try { db.exec(`ALTER TABLE chat_messages ADD COLUMN author_user_id TEXT`); } catch (e) {}
  try {
    db.exec(`
      UPDATE chat_messages
      SET
        author_name = (
          SELECT u.username FROM chat_sessions cs
          JOIN users u ON u.id = cs.user_id
          WHERE cs.id = chat_messages.session_id
        ),
        author_user_id = (
          SELECT cs.user_id FROM chat_sessions cs WHERE cs.id = chat_messages.session_id
        )
      WHERE role = 'user' AND (author_name IS NULL OR author_name = '')
    `);
  } catch (e) {}

  // 9. Bookmarks table
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookmarks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      ps_id TEXT NOT NULL,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, ps_id),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(ps_id) REFERENCES problem_statements(id) ON DELETE CASCADE
    );
  `);

  // 10. Saved Plans table
  db.exec(`
    CREATE TABLE IF NOT EXISTS saved_plans (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      ps_id TEXT,
      title TEXT NOT NULL,
      plan_type TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(ps_id) REFERENCES problem_statements(id) ON DELETE SET NULL
    );
  `);

  try { db.exec(`ALTER TABLE saved_plans ADD COLUMN project_id TEXT`); } catch (e) {}
  try { db.exec(`CREATE INDEX IF NOT EXISTS idx_plans_project ON saved_plans(project_id)`); } catch (e) {}

  // 11. Sandboxes & On-The-Fly Prototypes table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sandboxes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'app', -- 'app' | 'slides' | 'doc' | 'flowchart'
      content TEXT NOT NULL,
      meta TEXT,
      is_public INTEGER DEFAULT 0,
      share_token TEXT UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sandboxes_user ON sandboxes(user_id);
    CREATE INDEX IF NOT EXISTS idx_sandboxes_type ON sandboxes(type);
    CREATE INDEX IF NOT EXISTS idx_sandboxes_token ON sandboxes(share_token);
  `);

  try { db.exec(`ALTER TABLE sandboxes ADD COLUMN project_id TEXT`); } catch (e) {}
  try { db.exec(`CREATE INDEX IF NOT EXISTS idx_sandboxes_project ON sandboxes(project_id)`); } catch (e) {}

  // 12. Collaborations & Share Invites table
  db.exec(`
    CREATE TABLE IF NOT EXISTS collaborations (
      id TEXT PRIMARY KEY,
      resource_type TEXT NOT NULL, -- 'session' | 'sandbox'
      resource_id TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      share_token TEXT UNIQUE NOT NULL,
      permission TEXT NOT NULL DEFAULT 'edit', -- 'view' | 'edit'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_collab_token ON collaborations(share_token);
    CREATE INDEX IF NOT EXISTS idx_collab_resource ON collaborations(resource_type, resource_id);
  `);

  // 13. Project members (people who joined via invite links)
  db.exec(`
    CREATE TABLE IF NOT EXISTS project_members (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      permission TEXT NOT NULL DEFAULT 'view',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(project_id, user_id),
      FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_project_members_project ON project_members(project_id);
    CREATE INDEX IF NOT EXISTS idx_project_members_user ON project_members(user_id);
  `);

  console.log('Database initialized successfully at:', dbPath);
}

export default db;
