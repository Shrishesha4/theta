import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { fileURLToPath } from 'url';
import db from '../config/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const DEFAULT_IMAGE_MODEL = 'black-forest-labs/flux.2-flex';
const OPENROUTER_IMAGES_URL = 'https://openrouter.ai/api/v1/images';
const IMAGE_TAG_RE = /\{\{IMAGE:\s*([\s\S]*?)\}\}/gi;
const THETA_SRC_RE = /(["'`])theta-image:([\s\S]*?)\1/gi;
const PLACEHOLDER_SRC_RE = /(["'`])(https?:\/\/(?:via\.placeholder\.com|placehold\.co|picsum\.photos|images\.unsplash\.com)[^"'`]*)\1/gi;

const INTENT_RE = /\b((generate|create|draw|make|design|render|illustrate|produce|show me|need|want|add|include)\b[\s\S]{0,120}\b(image|images|picture|photo|illustration|logo|icon|icons|mockup|screenshot|banner|hero(?:\s+image)?|artwork|poster|thumbnail|visuals?|graphic)\b)|(\b(image|picture|illustration|logo|hero|icon)\b[\s\S]{0,80}\b(of|for|showing|that shows|depicting)\b)/i;

function imagesDir() {
  const dataDir = process.env.DATA_DIR || path.join(__dirname, '../../data');
  const dir = path.join(dataDir, 'generated-images');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getImageGenSettings() {
  const rows = db.prepare(`
    SELECT key, value FROM system_settings
    WHERE key IN ('image_gen_enabled', 'image_gen_model')
  `).all();
  const map = {};
  rows.forEach((r) => { map[r.key] = r.value; });
  const enabledRaw = map.image_gen_enabled;
  return {
    enabled: enabledRaw === undefined ? true : enabledRaw === '1' || enabledRaw === 'true',
    model: map.image_gen_model || DEFAULT_IMAGE_MODEL
  };
}

function resolveApiKey(apiKey) {
  if (apiKey) return apiKey;
  const keyRow = db.prepare("SELECT value FROM system_settings WHERE key = 'openrouter_api_key'").get();
  return keyRow?.value || process.env.OPENROUTER_API_KEY || null;
}

export function wantsImage(text = '') {
  return INTENT_RE.test(text || '');
}

export function extractImagePrompts(text = '') {
  const prompts = [];
  const seen = new Set();
  const add = (raw) => {
    const prompt = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 800);
    if (!prompt || seen.has(prompt.toLowerCase())) return;
    seen.add(prompt.toLowerCase());
    prompts.push(prompt);
  };

  for (const match of String(text).matchAll(IMAGE_TAG_RE)) add(match[1]);
  for (const match of String(text).matchAll(THETA_SRC_RE)) add(match[2]);
  return prompts;
}

function extForMime(mime = 'image/png') {
  if (mime.includes('jpeg') || mime.includes('jpg')) return 'jpg';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('svg')) return 'svg';
  return 'png';
}

export async function generateAndStoreImage({ prompt, apiKey, model }) {
  const settings = getImageGenSettings();
  const finalKey = resolveApiKey(apiKey);
  if (!finalKey) throw new Error('OpenRouter API key not configured.');

  const imageModel = model || settings.model || DEFAULT_IMAGE_MODEL;
  const response = await axios.post(
    OPENROUTER_IMAGES_URL,
    {
      model: imageModel,
      prompt,
      n: 1,
      output_format: 'png'
    },
    {
      headers: {
        Authorization: `Bearer ${finalKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://theta.internal',
        'X-Title': 'Theta Intelligence Engine'
      },
      timeout: 90000
    }
  );

  const item = response.data?.data?.[0];
  let b64 = item?.b64_json;
  if (!b64) throw new Error('Image API returned no image data.');
  if (b64.startsWith('data:')) {
    b64 = b64.split(',')[1] || b64;
  }

  const mime = item.media_type || 'image/png';
  const ext = extForMime(mime);
  const id = randomUUID();
  const filename = `${id}.${ext}`;
  fs.writeFileSync(path.join(imagesDir(), filename), Buffer.from(b64, 'base64'));

  const publicPath = `/api/generated-images/${filename}`;
  const dataUrl = `data:${mime};base64,${b64}`;
  return { id, filename, mime, publicPath, dataUrl };
}

export function resolveStoredImage(filename) {
  const safe = path.basename(filename);
  const filePath = path.join(imagesDir(), safe);
  if (!fs.existsSync(filePath)) return null;
  const ext = path.extname(safe).toLowerCase();
  const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg'
    : ext === '.webp' ? 'image/webp'
    : ext === '.svg' ? 'image/svg+xml'
    : 'image/png';
  return { filePath, mime };
}

async function generateMany(prompts, apiKey) {
  const results = [];
  for (const prompt of prompts.slice(0, 3)) {
    try {
      const image = await generateAndStoreImage({ prompt, apiKey });
      results.push({ prompt, image });
    } catch (err) {
      console.error('Image generation failed:', err.response?.data || err.message);
      results.push({ prompt, error: err.response?.data?.error?.message || err.message });
    }
  }
  return results;
}

export async function injectImagesIntoMarkdown({ text, userMessage, apiKey, writeStatus }) {
  const settings = getImageGenSettings();
  if (!settings.enabled) {
    return text.replace(IMAGE_TAG_RE, '').trim();
  }

  let prompts = extractImagePrompts(text);
  if (prompts.length === 0 && wantsImage(userMessage)) {
    prompts = [userMessage.replace(/\s+/g, ' ').trim().slice(0, 800)];
  }
  if (prompts.length === 0) return text.replace(IMAGE_TAG_RE, '').trim();

  if (writeStatus) writeStatus('Generating image…');
  const results = await generateMany(prompts, apiKey);

  let next = text;
  const extras = [];
  for (const result of results) {
    const escaped = result.prompt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const tagRe = new RegExp(`\\{\\{IMAGE:\\s*${escaped}\\s*\\}\\}`, 'i');
    if (result.image) {
      const md = `![${result.prompt.slice(0, 80)}](${result.image.publicPath})`;
      if (tagRe.test(next)) next = next.replace(tagRe, md);
      else extras.push(md);
    } else {
      extras.push(`*Image generation failed: ${result.error}*`);
    }
  }

  next = next.replace(/\{\{IMAGE:\s*[\s\S]*?\}\}/gi, '').trim();
  if (extras.length) next = `${next}\n\n${extras.join('\n\n')}`;
  return next;
}

export async function injectImagesIntoCode({ code, userPrompt, apiKey, writeStatus }) {
  const settings = getImageGenSettings();
  if (!settings.enabled) {
    return String(code || '').replace(THETA_SRC_RE, '"https://placehold.co/800x500?text=Image"');
  }

  const source = String(code || '');
  let prompts = extractImagePrompts(source);
  const placeholderMatches = [...source.matchAll(PLACEHOLDER_SRC_RE)];

  if (prompts.length === 0 && (wantsImage(userPrompt) || placeholderMatches.length > 0)) {
    if (placeholderMatches.length > 0) {
      prompts = placeholderMatches.slice(0, 3).map((m, i) => {
        const hint = userPrompt ? userPrompt.slice(0, 200) : 'UI illustration';
        return `${hint} — asset ${i + 1}, polished product UI visual, no text`;
      });
    } else if (wantsImage(userPrompt)) {
      prompts = [`Product UI visual for: ${userPrompt.slice(0, 400)}. Clean, modern, no unreadable text.`];
    }
  }

  if (prompts.length === 0) return source;

  if (writeStatus) writeStatus('Generating images for prototype…');
  const results = await generateMany(prompts, apiKey);
  let next = source;
  let cursor = 0;

  next = next.replace(THETA_SRC_RE, (full, quote, inner) => {
    const prompt = String(inner).replace(/\s+/g, ' ').trim();
    const match = results.find((r) => r.prompt === prompt && r.image) || results[cursor++];
    if (match?.image) return `${quote}${match.image.dataUrl}${quote}`;
    return `${quote}https://placehold.co/800x500?text=Image${quote}`;
  });

  cursor = 0;
  next = next.replace(PLACEHOLDER_SRC_RE, (full, quote) => {
    const match = results[cursor++];
    if (match?.image) return `${quote}${match.image.dataUrl}${quote}`;
    return full;
  });

  if (extractImagePrompts(source).length === 0 && placeholderMatches.length === 0 && results[0]?.image) {
    const url = results[0].image.dataUrl;
    next = next.replace(
      /<img([^>]*?)\/?>/i,
      `<img$1 src="${url}" />`
    );
  }

  return next;
}

export const IMAGE_CHAT_INSTRUCTION = `
When the user asks for an image, illustration, logo, icon, mockup, banner, or any visual asset, include one line per image (max 3) in this exact format:
{{IMAGE: a detailed standalone English image prompt}}
Do not invent fake image URLs. Theta will generate the image and replace the tag.`;

export const IMAGE_CODE_INSTRUCTION = `
If the UI needs photos, illustrations, logos, heroes, or icons, set <img> src to exactly:
"theta-image:DETAILED_ENGLISH_PROMPT"
Do not use unsplash, placeholder, or picsum URLs. Theta will generate real images and replace those src values.`;
