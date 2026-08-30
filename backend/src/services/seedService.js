import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import db from '../config/database.js';
import { POPULAR_MODELS } from './openRouterService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function seedDatabase() {
  // 1. Check if problem statements are already seeded
  const countRow = db.prepare('SELECT COUNT(*) as count FROM problem_statements').get();
  if (countRow.count === 0) {
    const jsonPath = path.join(__dirname, '../../data/sih_data.json');
    if (fs.existsSync(jsonPath)) {
      const data = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      
      const insertStmt = db.prepare(`
        INSERT OR IGNORE INTO problem_statements (
          id, ps_number, title, organization, department, category, theme, description, youtube_link, dataset_link, contact_info
        ) VALUES (
          @id, @ps_number, @title, @organization, @department, @category, @theme, @description, @youtube_link, @dataset_link, @contact_info
        )
      `);

      const insertMany = db.transaction((items) => {
        for (const item of items) {
          insertStmt.run({
            id: String(item.ps_id || item.raw_id),
            ps_number: item.ps_number || `SIH${item.ps_id}`,
            title: item.title || '',
            organization: item.organization || '',
            department: item.department || '',
            category: item.category || 'Software',
            theme: item.theme || 'Miscellaneous',
            description: item.description || '',
            youtube_link: item.youtube_link || '',
            dataset_link: item.dataset_link || '',
            contact_info: item.contact_info || ''
          });
        }
      });

      insertMany(data);
      console.log(`Seeded ${data.length} SIH 2026 Problem Statements.`);
    }
  }

  // 2. Pre-seed default Admin User safely (only if not existing)
  const adminSih = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@sih.gov.in');
  if (!adminSih) {
    const adminSalt = bcrypt.genSaltSync(10);
    const adminHash = bcrypt.hashSync('admin123', adminSalt);
    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, role, default_model)
      VALUES ('admin-sih-id', 'SystemAdmin', 'admin@sih.gov.in', ?, 'admin', 'anthropic/claude-3.5-sonnet')
    `).run(adminHash);
    console.log('Seeded initial SystemAdmin user.');
  }

  // 3. Pre-seed default Demo User safely (only if not existing)
  const demoUser = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@sih.gov.in');
  if (!demoUser) {
    const demoSalt = bcrypt.genSaltSync(10);
    const demoHash = bcrypt.hashSync('demo123', demoSalt);
    db.prepare(`
      INSERT INTO users (id, username, email, password_hash, role, default_model)
      VALUES ('demo-user-id', 'HackathonLeader', 'demo@sih.gov.in', ?, 'user', 'anthropic/claude-3.5-sonnet')
    `).run(demoHash);
    console.log('Seeded initial Demo user.');
  }

  // 4. Pre-seed Models table
  const modelCount = db.prepare('SELECT COUNT(*) as count FROM models').get().count;
  if (modelCount === 0) {
    const insertModel = db.prepare(`
      INSERT OR IGNORE INTO models (id, name, provider, description, enabled, is_custom)
      VALUES (?, ?, ?, ?, 1, 0)
    `);

    for (const m of POPULAR_MODELS) {
      insertModel.run(m.id, m.name, m.provider, m.description);
    }
    console.log(`Seeded ${POPULAR_MODELS.length} initial AI models.`);
  }

  // 5. Pre-seed System Settings
  if (process.env.OPENROUTER_API_KEY) {
    const existingKey = db.prepare('SELECT value FROM system_settings WHERE key = ?').get('openrouter_api_key');
    if (!existingKey) {
      db.prepare(`
        INSERT OR IGNORE INTO system_settings (key, value) VALUES ('openrouter_api_key', ?)
      `).run(process.env.OPENROUTER_API_KEY);
    }
  }
}
