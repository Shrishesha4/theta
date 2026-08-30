import db from '../config/database.js';
import { getImageGenSettings, DEFAULT_IMAGE_MODEL, resolveStoredImage } from '../services/imageService.js';
import fs from 'fs';

export function getImageSettings(req, res) {
  try {
    const settings = getImageGenSettings();
    res.json({
      enabled: settings.enabled,
      model: settings.model || DEFAULT_IMAGE_MODEL
    });
  } catch (err) {
    console.error('getImageSettings error:', err);
    res.status(500).json({ error: 'Failed to retrieve image generation settings.' });
  }
}

export function updateImageSettings(req, res) {
  const { enabled, model } = req.body;
  try {
    const upsertStmt = db.prepare(`
      INSERT INTO system_settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `);

    const tx = db.transaction(() => {
      if (enabled !== undefined) upsertStmt.run('image_gen_enabled', enabled ? '1' : '0');
      if (model !== undefined) upsertStmt.run('image_gen_model', String(model).trim() || DEFAULT_IMAGE_MODEL);
    });
    tx();

    res.json({
      message: 'Image generation settings saved.',
      settings: {
        enabled: enabled !== undefined ? Boolean(enabled) : getImageGenSettings().enabled,
        model: (model && String(model).trim()) || DEFAULT_IMAGE_MODEL
      }
    });
  } catch (err) {
    console.error('updateImageSettings error:', err);
    res.status(500).json({ error: 'Failed to update image generation settings.' });
  }
}

export function serveGeneratedImage(req, res) {
  const stored = resolveStoredImage(req.params.filename);
  if (!stored) {
    return res.status(404).json({ error: 'Image not found.' });
  }
  res.setHeader('Content-Type', stored.mime);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  fs.createReadStream(stored.filePath).pipe(res);
}
