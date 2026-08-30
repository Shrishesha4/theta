import axios from 'axios';
import db from '../config/database.js';
import { IMAGE_CHAT_INSTRUCTION } from './imageService.js';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export const POPULAR_MODELS = [
  { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI', description: 'High capability multimodal & fast reasoning' },
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek V3', provider: 'DeepSeek', description: 'State-of-the-art open weights model, fast & economical' },
  { id: 'deepseek/deepseek-r1', name: 'DeepSeek R1', provider: 'DeepSeek', description: 'Deep reasoning chain-of-thought model' },
  { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B', provider: 'Meta', description: 'Powerful open-source enterprise grade intelligence' },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', description: 'Fast, lightweight reasoning' }
];

const FALLBACK_MODELS = [
  'openai/gpt-4o',
  'deepseek/deepseek-chat',
  'openai/gpt-4o-mini',
  'meta-llama/llama-3.3-70b-instruct'
];

export function buildSystemPrompt(activePs = null, allPsCount = 229, softwareCount = 175) {
  let prompt = `You are "Theta", an elite Autonomous Problem Intelligence, System Architecture & Strategic Solution Engine.
You have access to a verified database of ${allPsCount} Problem Statements (${softwareCount} Software and 54 Hardware) from government ministries, enterprise PSUs, and technology departments.

Your mission:
1. Help engineers and architects understand complex problem requirements and root causes in depth.
2. Formulate winning, highly novel technical solutions, distributed system architectures, and modern tech stacks.
3. Assist in generating complete, high-scoring technical proposals adhering to professional solution blueprints (Problem Understanding, Proposed Architecture, Novelty/USP, Tech Stack, Feasibility/Viability, Impact & Execution Roadmap).
4. Guide team selection: evaluate engineering skillsets and recommend the top 2-3 most viable and high-impact problem statements.
5. Provide real-time competitive analysis, existing solutions comparison, and innovation differentiation.

Guidelines:
- Give concrete, actionable technical details (e.g. exact libraries, frameworks, model architectures, database schemas, APIs, protocols, edge computing pipelines if applicable).
- Format responses with structured Markdown, bold headings, bullet points, clean ASCII/mermaid diagrams, and tables where helpful.
- When formulating prompts or plans, structure them ready to copy-paste into documentation or proposal decks.
${IMAGE_CHAT_INSTRUCTION}`;

  if (activePs) {
    prompt += `\n\n--- ACTIVE PROBLEM STATEMENT CONTEXT ---
PS ID: ${activePs.ps_number || activePs.id}
Title: ${activePs.title}
Category: ${activePs.category}
Theme: ${activePs.theme}
Organization: ${activePs.organization}
Department: ${activePs.department || 'N/A'}
Dataset / References: ${activePs.dataset_link || 'None provided'}
Youtube Link: ${activePs.youtube_link || 'None provided'}
Contact: ${activePs.contact_info || 'N/A'}

Detailed Description:
${activePs.description}
----------------------------------------`;
  }

  return prompt;
}

function estimateTokenCount(text = '') {
  if (!text) return 0;
  return Math.max(1, Math.ceil(text.length / 3.8));
}

function extractDeltaText(parsed) {
  const content = parsed?.choices?.[0]?.delta?.content ?? parsed?.choices?.[0]?.message?.content;
  if (!content) return '';
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((part) => part?.text || part?.content || '').join('');
  }
  return '';
}

function pushCitation(acc, item) {
  if (!item) return;
  const url = item.url || item.link || item.url_citation?.url;
  if (!url) return;
  if (acc.citations.some((c) => c.url === url)) return;
  acc.citations.push({
    title: item.title || item.url_citation?.title || url,
    url,
    snippet: item.content || item.snippet || item.url_citation?.content || ''
  });
}

function collectWebSearchDelta(parsed, acc) {
  if (!acc.argBufByKey) acc.argBufByKey = {};
  if (!acc.queries) acc.queries = [];
  const choice = parsed?.choices?.[0] || {};
  const delta = choice.delta || {};
  const message = choice.message || {};

  const annotationLists = [
    delta.annotations,
    message.annotations,
    parsed.annotations,
    parsed.citations
  ];
  for (const list of annotationLists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      pushCitation(acc, item.type === 'url_citation' ? { ...item, ...(item.url_citation || {}) } : item);
    }
  }

  if (Array.isArray(parsed.plugins_result)) {
    for (const item of parsed.plugins_result) pushCitation(acc, item);
  } else if (parsed.plugins_result) {
    const results = parsed.plugins_result.results || parsed.plugins_result.organic || [];
    if (Array.isArray(results)) {
      for (const item of results) pushCitation(acc, item);
    }
  }

  const toolCalls = delta.tool_calls || message.tool_calls || [];
  for (const tc of toolCalls) {
    const key = tc.id != null ? String(tc.id) : String(tc.index ?? 0);
    if (typeof acc.argBufByKey[key] !== 'string') acc.argBufByKey[key] = '';
    const args = tc.function?.arguments ?? tc.arguments ?? '';
    if (typeof args === 'string') acc.argBufByKey[key] += args;
    else if (args && typeof args === 'object') {
      const q = args.query || args.q;
      if (q && !acc.queries.includes(q)) acc.queries.push(q);
    }
  }

  const searches = parsed.usage?.server_tool_use?.web_search_requests;
  if (typeof searches === 'number' && searches > acc.searchRequests) {
    acc.searchRequests = searches;
  }
}

function extractQueriesFromArgBuffer(buf) {
  if (!buf || !String(buf).trim()) return [];
  const found = [];
  try {
    const parsed = JSON.parse(buf);
    const q = parsed.query || parsed.q;
    if (q) found.push(String(q));
    return found;
  } catch {
    /* concatenated or partial JSON */
  }
  for (const match of String(buf).matchAll(/"query"\s*:\s*"((?:\\.|[^"\\])*)"/g)) {
    try {
      found.push(JSON.parse(`"${match[1]}"`));
    } catch {
      found.push(match[1]);
    }
  }
  return found;
}

function finalizeWebSearchResults(acc) {
  const queries = [...(acc.queries || [])];
  for (const buf of Object.values(acc.argBufByKey || {})) {
    for (const q of extractQueriesFromArgBuffer(buf)) {
      if (q && !queries.includes(q)) queries.push(q);
    }
  }

  if (!acc.citations.length && !acc.searchRequests && !queries.length) {
    return null;
  }

  return {
    query: queries[0] || null,
    queries,
    search_requests: acc.searchRequests || Math.max(queries.length, acc.citations.length ? 1 : 0),
    citations: acc.citations
  };
}

export function callOpenRouterStream({
  apiKey,
  model = 'openai/gpt-4o',
  messages = [],
  webSearch = false,
  activePs = null,
  systemPrompt: customSystemPrompt = null,
  res,
  onComplete
}) {
  return new Promise(async (resolve, reject) => {
    let finalApiKey = apiKey;
    if (!finalApiKey) {
      const keyRow = db.prepare("SELECT value FROM system_settings WHERE key = 'openrouter_api_key'").get();
      finalApiKey = keyRow?.value || process.env.OPENROUTER_API_KEY;
    }

    if (!finalApiKey) {
      const err = new Error('API Key not configured. Please add an API key in the Admin Portal.');
      return reject(err);
    }

    let systemPrompt = customSystemPrompt || buildSystemPrompt(activePs);
    if (webSearch && !customSystemPrompt) {
      systemPrompt += `\n\nLive web search is enabled. Issue as many distinct web searches as the question requires (typically 2–6 for architecture, competitive analysis, tech stack, or papers). Each call should use a different query covering a separate angle (official docs, existing products, APIs/datasets, recent research). Do not stop after a single search when more evidence would improve the answer. Cite sources.`;
    }
    const formattedMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({ role: m.role, content: m.content }))
    ];

    const promptText = formattedMessages.map(m => m.content).join(' ');
    const promptTokens = estimateTokenCount(promptText);

    // List of candidate models to try in order
    let targetModel = model;
    if (targetModel.includes('claude') || targetModel.includes('gemini')) {
      targetModel = 'openai/gpt-4o';
    }

    const modelsToTry = [targetModel, ...FALLBACK_MODELS.filter(m => m !== targetModel)];

    let lastError = null;

    for (const currentModel of modelsToTry) {
      try {
        const payload = {
          model: currentModel,
          messages: formattedMessages,
          stream: true
        };

        if (webSearch) {
          payload.tools = [{
            type: 'openrouter:web_search',
            parameters: {
              engine: 'auto',
              max_results: 8,
              max_uses: 8,
              max_total_results: 40,
              search_context_size: 'medium'
            }
          }];
          payload.max_tool_calls = 8;
        }

        const response = await axios({
          method: 'post',
          url: OPENROUTER_API_URL,
          headers: {
            'Authorization': `Bearer ${finalApiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://theta.internal',
            'X-Title': 'Theta Intelligence Engine'
          },
          data: payload,
          responseType: 'stream'
        });

        let fullText = '';
        const webAcc = { citations: [], argBufByKey: {}, queries: [], searchRequests: 0 };
        let finished = false;

        const finishStream = async (text) => {
          if (finished) return;
          finished = true;
          const completionTokens = estimateTokenCount(text);
          const totalTokens = promptTokens + completionTokens;

          const webResults = finalizeWebSearchResults(webAcc);
          const resultData = {
            fullText: text,
            webResults,
            usage: {
              prompt_tokens: promptTokens,
              completion_tokens: completionTokens,
              total_tokens: totalTokens
            },
            writeStatus: (statusText) => {
              if (!res.writableEnded) {
                res.write(`data: ${JSON.stringify({ type: 'status', text: statusText })}\n\n`);
              }
            }
          };

          let outText = text;
          if (onComplete) {
            try {
              const maybe = await onComplete(resultData);
              if (maybe && typeof maybe.fullText === 'string') {
                outText = maybe.fullText;
                if (outText.length > text.length && !res.writableEnded) {
                  res.write(`data: ${JSON.stringify({ type: 'chunk', text: outText.slice(text.length) })}\n\n`);
                }
              }
            } catch (e) {
              console.error('onComplete callback error:', e);
            }
          }

          if (!res.writableEnded) {
            res.write(`data: ${JSON.stringify({
              type: 'done',
              fullText: outText,
              webResults,
              usage: resultData.usage
            })}\n\n`);
            res.end();
          }

          resolve({ ...resultData, fullText: outText });
        };

        response.data.on('data', (chunk) => {
          const lines = chunk.toString().split('\n');
          for (const line of lines) {
            const trimmed = line.trim();
            if (trimmed.startsWith('data: ')) {
              const jsonStr = trimmed.replace('data: ', '');
              if (jsonStr === '[DONE]') {
                finishStream(fullText);
                return;
              }

              try {
                const parsed = JSON.parse(jsonStr);
                collectWebSearchDelta(parsed, webAcc);
                const delta = extractDeltaText(parsed);
                if (delta) {
                  fullText += delta;
                  if (!res.writableEnded) {
                    res.write(`data: ${JSON.stringify({ type: 'chunk', text: delta })}\n\n`);
                  }
                }
              } catch (e) {
                // Ignore parse errors on partial stream chunks
              }
            }
          }
        });

        response.data.on('end', () => {
          finishStream(fullText);
        });

        response.data.on('error', (err) => {
          console.error('Stream read error:', err);
          if (!finished) {
            finished = true;
            if (!res.writableEnded) {
              res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
              res.end();
            }
            reject(err);
          }
        });

        // Successful request initiated, break loop
        return;
      } catch (err) {
        lastError = err;
        const statusCode = err.response ? err.response.status : null;
        console.warn(`Model ${currentModel} failed (${statusCode}):`, err.message, '- attempting fallback...');
        if (statusCode !== 404 && statusCode !== 400) {
          // If it's an auth error (401), stop immediately
          break;
        }
      }
    }

    // If all models failed
    const errorMsg = lastError?.response?.data?.error?.message || lastError?.message || 'AI request failed.';
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: errorMsg })}\n\n`);
      res.end();
    }
    reject(new Error(errorMsg));
  });
}
