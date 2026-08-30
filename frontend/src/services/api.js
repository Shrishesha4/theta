import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token from localStorage to outgoing requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sih_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Auth APIs
export const authApi = {
  requestInvite: (data) => api.post('/auth/request-invite', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateSettings: (data) => api.put('/auth/settings', data),
  getModels: () => api.get('/auth/models'),
};

// Problem Statements APIs
export const psApi = {
  getAll: (params) => api.get('/problem-statements', { params }),
  getById: (id) => api.get(`/problem-statements/${id}`),
  getStats: () => api.get('/problem-statements/stats'),
  getThemes: () => api.get('/problem-statements/themes'),
};

// Chat APIs
export const chatApi = {
  getSessions: (params) => api.get('/chats', { params }),
  createSession: (data) => api.post('/chats', data),
  getSession: (id) => api.get(`/chats/${id}`),
  updateSession: (id, data) => api.patch(`/chats/${id}`, data),
  deleteSession: (id) => api.delete(`/chats/${id}`),
};

// SSE Chat Streaming helper
export async function streamChatMessage({
  sessionId,
  content,
  model,
  webSearch,
  activePsId,
  onChunk,
  onDone,
  onError,
  onStatus
}) {
  const token = localStorage.getItem('sih_auth_token');
  
  try {
    const response = await fetch(`/api/chats/${sessionId}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        content,
        model,
        web_search_enabled: webSearch,
        active_ps_id: activePsId
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          const jsonStr = trimmed.replace('data: ', '');
          try {
            const data = JSON.parse(jsonStr);
            if (data.type === 'chunk') {
              onChunk(data.text);
            } else if (data.type === 'status') {
              if (onStatus) onStatus(data.text);
            } else if (data.type === 'done') {
              onDone(data.fullText, { usage: data.usage, webResults: data.webResults });
            } else if (data.type === 'error') {
              onError(new Error(data.error));
            }
          } catch (e) {
            // ignore
          }
        }
      }
    }
  } catch (err) {
    if (onError) onError(err);
  }
}

// Sandbox & On-The-Fly Prototype APIs
export const sandboxApi = {
  getAll: (params) => api.get('/sandboxes', { params }),
  create: (data) => api.post('/sandboxes', data),
  getById: (id) => api.get(`/sandboxes/${id}`),
  update: (id, data) => api.patch(`/sandboxes/${id}`, data),
  delete: (id) => api.delete(`/sandboxes/${id}`),
};

// Stream AI Prototype code generation
export async function streamGeneratePrototype({
  prompt,
  type = 'app',
  existingCode = '',
  model = 'anthropic/claude-3.5-sonnet',
  sessionIds,
  chatContext,
  onChunk,
  onDone,
  onError
}) {
  const token = localStorage.getItem('sih_auth_token');
  
  try {
    const response = await fetch(`/api/sandboxes/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        prompt,
        type,
        existingCode,
        model,
        session_ids: sessionIds,
        chat_context: chatContext
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Generation failed (${response.status})`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          const jsonStr = trimmed.replace('data: ', '');
          try {
            const data = JSON.parse(jsonStr);
            if (data.type === 'chunk') {
              onChunk(data.text);
            } else if (data.type === 'done') {
              let clean = (data.fullText || '').trim();
              if (clean.startsWith('```')) {
                clean = clean.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '').trim();
              }
              onDone(clean);
            } else if (data.type === 'error') {
              onError(new Error(data.error));
            }
          } catch (e) {}
        }
      }
    }
  } catch (err) {
    if (onError) onError(err);
  }
}

export async function streamSharedGeneratePrototype({
  shareToken,
  sandboxId,
  prompt,
  type = 'app',
  existingCode = '',
  onChunk,
  onDone,
  onError
}) {
  const token = localStorage.getItem('sih_auth_token');
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`/api/collaborate/access/${shareToken}/sandbox/${sandboxId}/generate`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt, type, existingCode })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Generation failed (${response.status})`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          try {
            const data = JSON.parse(trimmed.replace('data: ', ''));
            if (data.type === 'chunk') onChunk(data.text);
            else if (data.type === 'done') {
              let clean = (data.fullText || '').trim();
              if (clean.startsWith('```')) {
                clean = clean.replace(/^```[a-zA-Z0-9_-]*\n?/, '').replace(/```$/, '').trim();
              }
              onDone(clean);
            } else if (data.type === 'error') onError(new Error(data.error));
          } catch (e) { /* ignore incomplete SSE lines */ }
        }
      }
    }
  } catch (err) {
    if (onError) onError(err);
  }
}

// Live Collaboration & Invite Link APIs
export const collabApi = {
  createShareLink: (data) => api.post('/collaborate/share', data),
  getSharedResource: (token) => api.get(`/collaborate/access/${token}`),
  joinShare: (token) => api.post(`/collaborate/access/${token}/join`),
  syncUpdate: (token, data) => api.post(`/collaborate/sync/${token}`, data),
  updateSandbox: (token, sandboxId, data) => api.patch(`/collaborate/access/${token}/sandbox/${sandboxId}`, data),
  deleteSandbox: (token, sandboxId) => api.delete(`/collaborate/access/${token}/sandbox/${sandboxId}`),
};

export async function streamSharedChatMessage({
  shareToken,
  sessionId,
  content,
  authorName,
  onChunk,
  onDone,
  onError,
  onStatus
}) {
  const token = localStorage.getItem('sih_auth_token');
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(`/api/collaborate/access/${shareToken}/chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        content,
        session_id: sessionId,
        author_name: authorName
      })
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('data: ')) {
          const jsonStr = trimmed.replace('data: ', '');
          try {
            const data = JSON.parse(jsonStr);
            if (data.type === 'chunk') {
              onChunk(data.text);
            } else if (data.type === 'status') {
              if (onStatus) onStatus(data.text);
            } else if (data.type === 'done') {
              onDone(data.fullText, { usage: data.usage, webResults: data.webResults });
            } else if (data.type === 'error') {
              onError(new Error(data.error));
            }
          } catch (e) {
            // ignore parse errors for incomplete SSE lines
          }
        }
      }
    }
  } catch (err) {
    if (onError) onError(err);
  }
}

// Plans and Bookmarks APIs
export const planApi = {
  toggleBookmark: (ps_id, notes) => api.post('/plans/bookmarks/toggle', { ps_id, notes }),
  getBookmarks: () => api.get('/plans/bookmarks'),
  savePlan: (data) => api.post('/plans', data),
  getPlans: (params) => api.get('/plans', { params }),
  deletePlan: (id) => api.delete(`/plans/${id}`),
};

// Dashboard projects
export const projectApi = {
  getAll: () => api.get('/projects'),
  create: (data) => api.post('/projects', data),
  getById: (id) => api.get(`/projects/${id}`),
  update: (id, data) => api.patch(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  proceedToPrototype: (id, data) => api.post(`/projects/${id}/proceed-to-prototype`, data),
  getMembers: (id) => api.get(`/projects/${id}/members`),
  updateMember: (id, userId, data) => api.patch(`/projects/${id}/members/${userId}`, data),
  removeMember: (id, userId) => api.delete(`/projects/${id}/members/${userId}`),
};

// Admin Management APIs
export const adminApi = {
  getUsers: () => api.get('/admin/users'),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getInvites: () => api.get('/admin/invites'),
  approveInvite: (id) => api.post(`/admin/invites/${id}/approve`),
  deleteInvite: (id) => api.delete(`/admin/invites/${id}`),
  getModels: () => api.get('/admin/models'),
  createModel: (data) => api.post('/admin/models', data),
  toggleModel: (id) => api.patch('/admin/models/toggle', { id }),
  deleteModel: (id) => api.delete('/admin/models/delete', { data: { id } }),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
  getAnalytics: () => api.get('/admin/analytics'),
};

// Text-to-Speech (TTS) Voice APIs
export const ttsApi = {
  getSettings: () => api.get('/tts/settings'),
  updateSettings: (data) => api.post('/admin/tts/settings', data),
  generateAudio: (data) => api.post('/tts/generate', data, { responseType: 'blob' }),
};

export const imageGenApi = {
  getSettings: () => api.get('/image-gen/settings'),
  updateSettings: (data) => api.post('/admin/image-gen/settings', data),
};

export default api;
