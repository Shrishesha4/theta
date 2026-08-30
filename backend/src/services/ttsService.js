import axios from 'axios';
import db from '../config/database.js';

export const KOKORO_MODEL = 'hexgrad/kokoro-82m';
const OPENROUTER_TTS_URL = 'https://openrouter.ai/api/v1/audio/speech';

const KOKORO_VOICES = new Set([
  'af_heart', 'af_alloy', 'af_aoede', 'af_bella', 'af_jessica', 'af_kore',
  'af_nicole', 'af_nova', 'af_river', 'af_sarah', 'af_sky',
  'am_adam', 'am_echo', 'am_eric', 'am_fenrir', 'am_liam', 'am_michael',
  'am_onyx', 'am_puck', 'am_santa',
  'bf_alice', 'bf_emma', 'bf_isabella', 'bf_lily',
  'bm_daniel', 'bm_fable', 'bm_george', 'bm_lewis'
]);

const LEGACY_VOICE_MAP = {
  alloy: 'af_alloy',
  nova: 'af_nova',
  echo: 'am_echo',
  fable: 'bm_fable',
  onyx: 'am_onyx',
  shimmer: 'af_bella'
};

export function resolveKokoroVoice(voice) {
  const requested = (voice || '').trim();
  if (KOKORO_VOICES.has(requested)) return requested;
  if (LEGACY_VOICE_MAP[requested]) return LEGACY_VOICE_MAP[requested];
  return 'af_heart';
}

export function cleanTextForSpeech(markdownText = '') {
  if (!markdownText) return '';

  let text = markdownText
    .replace(/```[\s\S]*?```/g, ' [Code omitted] ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#+\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/^[\s*-]+\s+/gm, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (text.length > 4000) {
    text = text.slice(0, 3990) + '...';
  }

  return text;
}

function resolveApiKey(apiKey) {
  if (apiKey) return apiKey;
  const keyRow = db.prepare("SELECT value FROM system_settings WHERE key = 'openrouter_api_key'").get();
  return keyRow?.value || process.env.OPENROUTER_API_KEY || null;
}

export async function generateSpeechAudio({
  text,
  model = KOKORO_MODEL,
  voice = 'af_heart',
  speed = 1.0,
  apiKey = null
}) {
  const cleanedText = cleanTextForSpeech(text);
  if (!cleanedText) {
    throw new Error('No readable text provided for speech synthesis.');
  }

  const finalKey = resolveApiKey(apiKey);
  if (!finalKey) {
    throw new Error('OpenRouter API key not configured. Add one in the Admin Portal or user settings.');
  }

  const ttsModel = (!model || model === 'browser-native' || model.startsWith('openai/tts'))
    ? KOKORO_MODEL
    : model;
  const targetVoice = resolveKokoroVoice(voice);
  const targetSpeed = Math.min(2.0, Math.max(0.25, parseFloat(speed) || 1.0));

  try {
    const response = await axios.post(
      OPENROUTER_TTS_URL,
      {
        model: ttsModel,
        input: cleanedText,
        voice: targetVoice,
        response_format: 'mp3',
        speed: targetSpeed
      },
      {
        headers: {
          Authorization: `Bearer ${finalKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://theta.internal',
          'X-Title': 'Theta Intelligence Engine'
        },
        responseType: 'arraybuffer',
        timeout: 45000,
        validateStatus: () => true
      }
    );

    if (response.status >= 200 && response.status < 300) {
      return Buffer.from(response.data);
    }

    let errorDetails = `HTTP ${response.status}`;
    try {
      const parsed = JSON.parse(Buffer.from(response.data).toString('utf-8'));
      errorDetails = parsed?.error?.message || parsed?.error || parsed?.message || errorDetails;
      if (typeof errorDetails === 'object') errorDetails = JSON.stringify(errorDetails);
    } catch {
      errorDetails = Buffer.from(response.data).toString('utf-8').slice(0, 400) || errorDetails;
    }
    throw new Error(errorDetails);
  } catch (err) {
    console.error('TTS Generation Error:', err.message);
    throw new Error(`TTS synthesis failed: ${err.message}`);
  }
}
