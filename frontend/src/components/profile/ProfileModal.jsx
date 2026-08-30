import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { authApi } from '../../services/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Badge,
  Card,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from '../ui';
import {
  User,
  Mail,
  Key,
  Shield,
  Zap,
  Lock,
  Sun,
  Moon,
  Laptop,
  Check,
  Eye,
  EyeOff,
  Clock,
  Sparkles,
  LogOut,
  X
} from 'lucide-react';

export function ProfileModal({ open, onClose }) {
  const { user, setUser, logout } = useAuth();
  const { themeMode, setThemeMode } = useTheme();

  const [activeTab, setActiveTab] = useState('account');
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Form states
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (open) {
      loadProfile();
      setSavedSuccess('');
      setErrorMessage('');
    }
  }, [open]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await authApi.getMe();
      setProfileData(res.data.user);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveApiKey = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSavedSuccess('');
    setErrorMessage('');

    try {
      const res = await authApi.updateSettings({
        openrouter_api_key: apiKey.trim()
      });
      setSavedSuccess(res.data.message || 'API Key saved successfully.');
      setApiKey('');
      loadProfile();
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Failed to update API Key.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    if (e) e.preventDefault();
    if (newPassword !== confirmPassword) {
      setErrorMessage('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMessage('New password must be at least 6 characters.');
      return;
    }

    setSaving(true);
    setSavedSuccess('');
    setErrorMessage('');

    try {
      const res = await authApi.updateSettings({
        current_password: currentPassword,
        new_password: newPassword
      });
      setSavedSuccess('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMessage(err.response?.data?.error || 'Failed to change password.');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  const initials = (user?.username || user?.email || 'U').slice(0, 2).toUpperCase();

  return (
    <Dialog open={open} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="max-w-2xl w-full p-0 overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl shadow-2xl">
        {/* Header with User Banner */}
        <div className="p-6 pb-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/60">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 font-black text-xl flex items-center justify-center shadow-sm">
                {initials}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                    {user?.username || 'Member Account'}
                  </h2>
                  <Badge variant={user?.role === 'admin' ? 'primary' : 'secondary'} className="text-[10px] uppercase font-mono">
                    {user?.role === 'admin' ? 'Administrator' : 'Member'}
                  </Badge>
                </div>
                <div className="text-xs text-stone-500 font-mono flex items-center gap-1.5">
                  <Mail className="w-3 h-3 text-stone-400" />
                  <span>{user?.email}</span>
                </div>
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Navigation Tabs */}
          <div className="mt-5">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full grid grid-cols-3 bg-stone-200/70 dark:bg-stone-800/80">
                <TabsTrigger value="account">Account & Stats</TabsTrigger>
                <TabsTrigger value="apikeys">AI & API Keys</TabsTrigger>
                <TabsTrigger value="security">Security</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto font-sans text-xs">
          {savedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{savedSuccess}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-800 dark:text-rose-300">
              {errorMessage}
            </div>
          )}

          {/* TAB 1: Account & Telemetry */}
          {activeTab === 'account' && (
            <div className="space-y-4">
              {/* Token Consumption Card */}
              <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-stone-500" /> Token & Intelligence Telemetry
                  </span>
                  <span className="text-[10px] text-stone-400 font-mono">Live Sync</span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-1">
                  <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1 text-center">
                    <div className="text-[10px] font-mono text-stone-400 uppercase">Total Tokens</div>
                    <div className="text-sm md:text-base font-bold font-mono text-stone-900 dark:text-stone-100">
                      {profileData?.total_tokens?.toLocaleString() || 0}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1 text-center">
                    <div className="text-[10px] font-mono text-stone-400 uppercase">Prompt</div>
                    <div className="text-sm md:text-base font-bold font-mono text-stone-900 dark:text-stone-100">
                      {profileData?.prompt_tokens?.toLocaleString() || 0}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1 text-center">
                    <div className="text-[10px] font-mono text-stone-400 uppercase">Completion</div>
                    <div className="text-sm md:text-base font-bold font-mono text-stone-900 dark:text-stone-100">
                      {profileData?.completion_tokens?.toLocaleString() || 0}
                    </div>
                  </div>
                </div>
              </div>

              {/* Theme Preference */}
              <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-stone-900 dark:text-stone-100">Appearance & Theme</div>
                  <div className="text-[11px] text-stone-500">Select your preferred color scheme</div>
                </div>

                <div className="flex items-center gap-1.5 bg-stone-200/70 dark:bg-stone-800 p-1 rounded-xl">
                  <Button
                    variant={themeMode === 'light' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setThemeMode('light')}
                    className="h-7 px-2.5 text-xs gap-1"
                  >
                    <Sun className="w-3 h-3" /> Light
                  </Button>
                  <Button
                    variant={themeMode === 'dark' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setThemeMode('dark')}
                    className="h-7 px-2.5 text-xs gap-1"
                  >
                    <Moon className="w-3 h-3" /> Dark
                  </Button>
                  <Button
                    variant={themeMode === 'system' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setThemeMode('system')}
                    className="h-7 px-2.5 text-xs gap-1"
                  >
                    <Laptop className="w-3 h-3" /> System
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI & OpenRouter Key */}
          {activeTab === 'apikeys' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-3">
                <div className="space-y-1">
                  <div className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                    <Key className="w-4 h-4 text-stone-500" /> OpenRouter API Key
                  </div>
                  <p className="text-[11px] text-stone-500 leading-relaxed">
                    Provide your personal OpenRouter API key to bypass server rate limits and access custom frontier models.
                  </p>
                </div>

                <div className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs font-mono">
                  <span className="text-stone-500">Current Key Status:</span>
                  {profileData?.has_custom_api_key ? (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Configured ({profileData.custom_api_key_masked})
                    </span>
                  ) : (
                    <span className="text-stone-400">Using Platform Default</span>
                  )}
                </div>

                <form onSubmit={handleSaveApiKey} className="space-y-3 pt-1">
                  <div className="relative">
                    <input
                      type={showApiKey ? "text" : "password"}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="sk-or-v1-..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs font-mono text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      variant="default"
                      size="sm"
                      disabled={!apiKey.trim() || saving}
                      loading={saving}
                    >
                      Save API Key
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: Security & Passwords */}
          {activeTab === 'security' && (
            <div className="space-y-4">
              <form onSubmit={handleChangePassword} className="p-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/50 space-y-3">
                <div className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-stone-500" /> Change Account Password
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                      New Password (min 6 characters)
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    variant="default"
                    size="sm"
                    disabled={!currentPassword || !newPassword || saving}
                    loading={saving}
                  >
                    Update Password
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/40 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onClose();
              logout();
            }}
            className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
