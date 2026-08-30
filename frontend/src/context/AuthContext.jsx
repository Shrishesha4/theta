import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [availableModels, setAvailableModels] = useState([]);
  const [serverHasKey, setServerHasKey] = useState(false);

  useEffect(() => {
    checkAuth();
    loadModels();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('sih_auth_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await authApi.getMe();
      setUser(res.data.user);
    } catch (err) {
      console.error('Session validation failed:', err);
      localStorage.removeItem('sih_auth_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const loadModels = async () => {
    try {
      const res = await authApi.getModels();
      setAvailableModels(res.data.models || []);
      setServerHasKey(res.data.server_has_default_key);
    } catch (err) {
      console.error('Failed to load models list:', err);
    }
  };

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    localStorage.setItem('sih_auth_token', res.data.token);
    setUser(res.data.user);
    loadModels();
    return res.data.user;
  };

  const requestInvite = async (email, note = '') => {
    const res = await authApi.requestInvite({ email, note });
    return res.data;
  };

  const demoLogin = async () => {
    return login('demo@sih.gov.in', 'demo123');
  };

  const adminLogin = async () => {
    return login('admin@sih.gov.in', 'admin123');
  };

  const logout = () => {
    localStorage.removeItem('sih_auth_token');
    setUser(null);
  };

  const updateSettings = async (settings) => {
    const res = await authApi.updateSettings(settings);
    setUser(prev => ({
      ...prev,
      has_custom_api_key: res.data.has_custom_api_key,
      default_model: res.data.default_model
    }));
    return res.data;
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{
      user,
      isAdmin,
      loading,
      settingsModalOpen,
      setSettingsModalOpen,
      availableModels,
      serverHasKey,
      login,
      requestInvite,
      demoLogin,
      adminLogin,
      logout,
      updateSettings,
      checkAuth,
      loadModels
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
