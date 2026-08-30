import React, { createContext, useContext, useState, useEffect } from 'react';
import { chatApi, psApi, streamChatMessage } from '../services/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export function ChatProvider({ children }) {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  
  // Active Chat Controls
  const [selectedModel, setSelectedModel] = useState('anthropic/claude-3.5-sonnet');
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [activePs, setActivePs] = useState(null);
  const [scopedProjectId, setScopedProjectId] = useState(null);

  // Load sessions when user or project scope changes
  useEffect(() => {
    if (user && scopedProjectId) {
      loadSessions(scopedProjectId);
    } else {
      setSessions([]);
      setActiveSessionId(null);
      setActiveSession(null);
      setMessages([]);
      setActivePs(null);
    }
  }, [user, scopedProjectId]);

  // Load messages when active session changes
  useEffect(() => {
    if (activeSessionId && user) {
      loadSessionDetails(activeSessionId);
    }
  }, [activeSessionId, user]);

  const loadSessions = async (projectId = scopedProjectId) => {
    if (!projectId) {
      setSessions([]);
      setLoadingSessions(false);
      return;
    }
    setLoadingSessions(true);
    try {
      const res = await chatApi.getSessions({ project_id: projectId });
      const loadedSessions = res.data.sessions || [];
      setSessions(loadedSessions);

      setActiveSessionId((current) => {
        if (current && loadedSessions.some((s) => s.id === current)) return current;
        return loadedSessions.length > 0 ? loadedSessions[0].id : null;
      });
    } catch (err) {
      console.error('Failed to load chat sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  const loadSessionDetails = async (id) => {
    setLoadingMessages(true);
    try {
      const res = await chatApi.getSession(id);
      setActiveSession(res.data.session);
      setMessages(res.data.messages || []);
      setSelectedModel(res.data.session.model || 'anthropic/claude-3.5-sonnet');
      setWebSearchEnabled(Boolean(res.data.session.web_search_enabled));

      if (res.data.session.active_ps_id) {
        // Load active PS details
        const psRes = await psApi.getById(res.data.session.active_ps_id);
        setActivePs(psRes.data);
      } else {
        setActivePs(null);
      }
    } catch (err) {
      console.error('Failed to load session messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const createNewSession = async (options = {}) => {
    try {
      const { activePsId, title, initialMessage, projectId } = options;
      const resolvedProjectId = projectId !== undefined ? projectId : scopedProjectId;
      const res = await chatApi.createSession({
        title: title || (activePsId ? undefined : 'New SIH Strategy Chat'),
        model: selectedModel,
        web_search_enabled: webSearchEnabled,
        active_ps_id: activePsId || null,
        project_id: resolvedProjectId || null
      });

      const newSession = res.data.session;
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      setActiveSession(newSession);
      setMessages([]);

      if (activePsId) {
        const psRes = await psApi.getById(activePsId);
        setActivePs(psRes.data);
      } else {
        setActivePs(null);
      }

      if (initialMessage) {
        await sendMessage(initialMessage, { sessionId: newSession.id, psId: activePsId });
      }

      return newSession;
    } catch (err) {
      console.error('Failed to create new session:', err);
      throw err;
    }
  };

  const updateSessionSettings = async (updates) => {
    if (!activeSessionId) return;
    try {
      const res = await chatApi.updateSession(activeSessionId, updates);
      setActiveSession(res.data.session);
      setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, ...res.data.session } : s));
      if (updates.model) setSelectedModel(updates.model);
      if (updates.web_search_enabled !== undefined) setWebSearchEnabled(Boolean(updates.web_search_enabled));
    } catch (err) {
      console.error('Failed to update session settings:', err);
    }
  };

  const attachProblemStatement = async (ps) => {
    setActivePs(ps);
    if (activeSessionId) {
      await updateSessionSettings({ active_ps_id: ps ? ps.id : null });
    }
  };

  const deleteSession = async (id) => {
    try {
      await chatApi.deleteSession(id);
      const remaining = sessions.filter(s => s.id !== id);
      setSessions(remaining);
      if (activeSessionId === id) {
        if (remaining.length > 0) {
          setActiveSessionId(remaining[0].id);
        } else {
          setActiveSessionId(null);
          setActiveSession(null);
          setMessages([]);
          setActivePs(null);
        }
      }
    } catch (err) {
      console.error('Failed to delete session:', err);
    }
  };

  const sendMessage = async (content, overrides = {}) => {
    const targetSessionId = overrides.sessionId || activeSessionId;
    if (!targetSessionId || !content.trim()) return;

    const targetPsId = overrides.psId !== undefined ? overrides.psId : (activePs ? activePs.id : null);
    const targetModel = overrides.model || selectedModel;
    const targetWebSearch = overrides.webSearch !== undefined ? overrides.webSearch : webSearchEnabled;

    // Optimistic user message
    const tempUserMsg = {
      id: 'temp-' + Date.now(),
      session_id: targetSessionId,
      role: 'user',
      content: content.trim(),
      context_ps_id: targetPsId,
      author_name: user?.username,
      author_user_id: user?.id,
      created_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, tempUserMsg]);
    setIsStreaming(true);
    setStreamingText('');

    let accumulatedText = '';

    await streamChatMessage({
      sessionId: targetSessionId,
      content,
      model: targetModel,
      webSearch: targetWebSearch,
      activePsId: targetPsId,
      onChunk: (chunk) => {
        accumulatedText += chunk;
        setStreamingText(accumulatedText);
      },
      onStatus: (statusText) => {
        setStreamingText((prev) => prev || statusText);
      },
      onDone: (fullText, extra = {}) => {
        const assistantMsg = {
          id: 'ai-' + Date.now(),
          session_id: targetSessionId,
          role: 'assistant',
          content: fullText || accumulatedText,
          web_search_results: extra.webResults ? JSON.stringify(extra.webResults) : null,
          context_ps_id: targetPsId,
          created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, assistantMsg]);
        setIsStreaming(false);
        setStreamingText('');
        loadSessions(); // refresh session titles and last message
      },
      onError: (err) => {
        console.error('Stream error:', err);
        const errorMsg = {
          id: 'err-' + Date.now(),
          session_id: targetSessionId,
          role: 'assistant',
          content: `⚠️ **Error generating response:** ${err.message}\n\n*Please ensure your OpenRouter API Key is valid in Settings or choose a different model.*`,
          created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorMsg]);
        setIsStreaming(false);
        setStreamingText('');
      }
    });
  };

  return (
    <ChatContext.Provider value={{
      sessions,
      activeSessionId,
      activeSession,
      messages,
      loadingSessions,
      loadingMessages,
      isStreaming,
      streamingText,
      selectedModel,
      setSelectedModel,
      webSearchEnabled,
      setWebSearchEnabled,
      activePs,
      setActivePs,
      scopedProjectId,
      setScopedProjectId,
      setActiveSessionId,
      createNewSession,
      deleteSession,
      sendMessage,
      updateSessionSettings,
      attachProblemStatement,
      loadSessions
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  return useContext(ChatContext);
}
