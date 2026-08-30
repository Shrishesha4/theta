import db from '../config/database.js';
import { generateSpeechAudio, cleanTextForSpeech } from '../services/ttsService.js';

export function getTtsSettings(req, res) {
  try {
    const rows = db.prepare(`
      SELECT key, value FROM system_settings 
      WHERE key IN ('tts_enabled', 'tts_model', 'tts_voice', 'tts_speed', 'tts_auto_play')
    `).all();

    const settingsMap = {};
    rows.forEach(r => { settingsMap[r.key] = r.value; });

    let model = settingsMap['tts_model'] || 'hexgrad/kokoro-82m';
    if (model.startsWith('openai/tts') || model === 'tts-1' || model === 'tts-1-hd') {
      model = 'hexgrad/kokoro-82m';
    }

    let voice = settingsMap['tts_voice'] || 'af_heart';
    const legacyVoices = { alloy: 'af_alloy', nova: 'af_nova', echo: 'am_echo', fable: 'bm_fable', onyx: 'am_onyx', shimmer: 'af_bella' };
    if (legacyVoices[voice]) voice = legacyVoices[voice];

    res.json({
      enabled: settingsMap['tts_enabled'] === '1' || settingsMap['tts_enabled'] === 'true',
      model,
      voice,
      speed: parseFloat(settingsMap['tts_speed']) || 1.0,
      auto_play: settingsMap['tts_auto_play'] === '1' || settingsMap['tts_auto_play'] === 'true'
    });
  } catch (err) {
    console.error('getTtsSettings error:', err);
    res.status(500).json({ error: 'Failed to retrieve TTS settings.' });
  }
}

export function updateTtsSettings(req, res) {
  const { enabled, model, voice, speed, auto_play } = req.body;

  try {
    const upsertStmt = db.prepare(`
      INSERT INTO system_settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `);

    const updateTx = db.transaction(() => {
      if (enabled !== undefined) upsertStmt.run('tts_enabled', enabled ? '1' : '0');
      if (model !== undefined) upsertStmt.run('tts_model', String(model));
      if (voice !== undefined) upsertStmt.run('tts_voice', String(voice));
      if (speed !== undefined) upsertStmt.run('tts_speed', String(speed));
      if (auto_play !== undefined) upsertStmt.run('tts_auto_play', auto_play ? '1' : '0');
    });

    updateTx();

    res.json({
      message: 'TTS voice configuration updated successfully.',
      settings: {
        enabled: Boolean(enabled),
        model: model || 'hexgrad/kokoro-82m',
        voice: voice || 'af_heart',
        speed: parseFloat(speed) || 1.0,
        auto_play: Boolean(auto_play)
      }
    });
  } catch (err) {
    console.error('updateTtsSettings error:', err);
    res.status(500).json({ error: 'Failed to update TTS settings.' });
  }
}

export async function generateTtsAudio(req, res) {
  const { text, model, voice, speed } = req.body;
  const user = req.user;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text is required for speech synthesis.' });
  }

  try {
    // Check if user has their own API key, otherwise fallback to system key
    const customKey = user?.openrouter_api_key || null;

    // Get current configured settings
    const settingsRows = db.prepare(`
      SELECT key, value FROM system_settings 
      WHERE key IN ('tts_enabled', 'tts_model', 'tts_voice', 'tts_speed')
    `).all();

    const config = {};
    settingsRows.forEach(r => { config[r.key] = r.value; });

    const selectedModel = model || config['tts_model'] || 'hexgrad/kokoro-82m';
    const selectedVoice = voice || config['tts_voice'] || 'af_heart';
    const selectedSpeed = speed !== undefined ? speed : (parseFloat(config['tts_speed']) || 1.0);

    const audioBuffer = await generateSpeechAudio({
      text,
      model: selectedModel,
      voice: selectedVoice,
      speed: selectedSpeed,
      apiKey: customKey
    });

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audioBuffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(audioBuffer);
  } catch (err) {
    console.error('generateTtsAudio error:', err);
    res.status(500).json({ error: err.message || 'TTS generation failed.' });
  }
}
