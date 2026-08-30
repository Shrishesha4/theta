import React, { useState, useEffect } from 'react';
import { adminApi, ttsApi, imageGenApi } from '../../services/api';
import { ttsPlayer } from '../../services/ttsClient';
import {
  Card,
  Button,
  Input,
  Textarea,
  Badge,
  Switch,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  Tabs,
  TabsList,
  TabsTrigger,
  Separator
} from '../ui';
import { ThetaLogo } from '../ui/ThetaLogo';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldAlert,
  Users,
  Key,
  Cpu,
  BarChart3,
  MailCheck,
  Plus,
  Trash2,
  Edit2,
  Check,
  AlertCircle,
  Lock,
  Mail,
  User,
  Zap,
  Activity,
  Volume2,
  VolumeX,
  Play,
  Square,
  Radio,
  Sparkles,
  Sliders,
  Image
} from 'lucide-react';

function formatTokens(num) {
  if (!num || isNaN(num)) return '0';
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
  if (num >= 1_000) return (num / 1_000).toFixed(1) + 'k';
  return String(num);
}

export function AdminPortal() {
  const { user, loadModels } = useAuth();
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'invites' | 'keys' | 'models' | 'tts' | 'analytics'
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  // TTS Voice State
  const [ttsSettings, setTtsSettings] = useState({
    enabled: true,
    model: 'hexgrad/kokoro-82m',
    voice: 'af_heart',
    speed: 1.0,
    auto_play: false
  });
  const [savingTts, setSavingTts] = useState(false);
  const [testText, setTestText] = useState('Hello! I am Theta, your autonomous AI solution engine. Text-to-speech voice generation is live and active.');
  const [playingTestAudio, setPlayingTestAudio] = useState(false);

  const [imageSettings, setImageSettings] = useState({
    enabled: true,
    model: 'black-forest-labs/flux.2-flex'
  });
  const [savingImage, setSavingImage] = useState(false);

  // Users State
  const [users, setUsers] = useState([]);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userFormData, setUserFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'user',
    openrouter_api_key: ''
  });

  // Invites State
  const [invites, setInvites] = useState([]);

  // Models State
  const [models, setModels] = useState([]);
  const [modelModalOpen, setModelModalOpen] = useState(false);
  const [newModelData, setNewModelData] = useState({
    id: '',
    name: '',
    provider: '',
    description: ''
  });

  // Settings / API Keys State
  const [serverSettings, setServerSettings] = useState({
    has_server_api_key: false,
    server_api_key_masked: '',
    server_api_key_raw: ''
  });
  const [keyInput, setKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);

  // Analytics State
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    loadTabData();
  }, [activeTab]);

  const loadTabData = async () => {
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      if (activeTab === 'users') {
        const res = await adminApi.getUsers();
        setUsers(res.data.users || []);
      } else if (activeTab === 'invites') {
        const res = await adminApi.getInvites();
        setInvites(res.data.invites || []);
      } else if (activeTab === 'models') {
        const res = await adminApi.getModels();
        setModels(res.data.models || []);
      } else if (activeTab === 'keys') {
        const res = await adminApi.getSettings();
        setServerSettings(res.data);
        setKeyInput(res.data.server_api_key_raw || '');
      } else if (activeTab === 'analytics') {
        const res = await adminApi.getAnalytics();
        setAnalytics(res.data);
      } else if (activeTab === 'tts') {
        const res = await ttsApi.getSettings();
        if (res.data) {
          setTtsSettings({
            enabled: Boolean(res.data.enabled),
            model: res.data.model || 'hexgrad/kokoro-82m',
            voice: res.data.voice || 'af_heart',
            speed: parseFloat(res.data.speed) || 1.0,
            auto_play: Boolean(res.data.auto_play)
          });
        }
      } else if (activeTab === 'images') {
        const res = await imageGenApi.getSettings();
        if (res.data) {
          setImageSettings({
            enabled: res.data.enabled !== false,
            model: res.data.model || 'black-forest-labs/flux.2-flex'
          });
        }
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message || 'Failed to load data' });
    } finally {
      setLoading(false);
    }
  };

  // --- User Handlers ---
  const handleOpenCreateUser = () => {
    setEditingUser(null);
    setUserFormData({ username: '', email: '', password: '', role: 'user', openrouter_api_key: '' });
    setUserModalOpen(true);
  };

  const handleOpenEditUser = (u) => {
    setEditingUser(u);
    setUserFormData({
      username: u.username,
      email: u.email,
      password: '',
      role: u.role,
      openrouter_api_key: ''
    });
    setUserModalOpen(true);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingUser) {
        await adminApi.updateUser(editingUser.id, userFormData);
        setMsg({ type: 'success', text: `User "${userFormData.username}" updated successfully.` });
      } else {
        await adminApi.createUser(userFormData);
        setMsg({ type: 'success', text: `User "${userFormData.username}" created successfully.` });
      }
      setUserModalOpen(false);
      loadTabData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Delete user "${u.username}" (${u.email})?`)) return;
    try {
      await adminApi.deleteUser(u.id);
      setMsg({ type: 'success', text: `User "${u.username}" deleted.` });
      loadTabData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    }
  };

  // --- Invite Handlers ---
  const handleApproveInvite = async (inv) => {
    try {
      const res = await adminApi.approveInvite(inv.id);
      setMsg({ type: 'success', text: res.data.message });
      loadTabData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    }
  };

  const handleDeleteInvite = async (inv) => {
    try {
      await adminApi.deleteInvite(inv.id);
      setMsg({ type: 'success', text: `Invite request for ${inv.email} removed.` });
      loadTabData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    }
  };

  // --- Model Handlers ---
  const handleToggleModel = async (m) => {
    try {
      await adminApi.toggleModel(m.id);
      setModels(prev => prev.map(item => item.id === m.id ? { ...item, enabled: item.enabled ? 0 : 1 } : item));
      loadModels();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    }
  };

  const handleSaveModel = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await adminApi.createModel(newModelData);
      setMsg({ type: 'success', text: `Model "${newModelData.name}" added successfully.` });
      setModelModalOpen(false);
      setNewModelData({ id: '', name: '', provider: '', description: '' });
      loadTabData();
      loadModels();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteModel = async (m) => {
    if (!window.confirm(`Delete custom model "${m.name}"?`)) return;
    try {
      await adminApi.deleteModel(m.id);
      setMsg({ type: 'success', text: `Model "${m.name}" removed.` });
      loadTabData();
      loadModels();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    }
  };

  // --- TTS Handlers ---
  const handleSaveTtsConfig = async (e) => {
    if (e) e.preventDefault();
    setSavingTts(true);
    try {
      const res = await ttsApi.updateSettings(ttsSettings);
      ttsPlayer.settings = { ...ttsSettings };
      setMsg({ type: 'success', text: res.data?.message || 'Text-to-Speech (TTS) settings saved successfully.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setSavingTts(false);
    }
  };

  const handleToggleTestPlay = () => {
    if (playingTestAudio) {
      ttsPlayer.stop();
    } else {
      ttsPlayer.speak(testText, 'admin-test', ttsSettings);
    }
  };

  const handleSaveImageConfig = async (e) => {
    if (e) e.preventDefault();
    setSavingImage(true);
    try {
      const res = await imageGenApi.updateSettings(imageSettings);
      setMsg({ type: 'success', text: res.data?.message || 'Image generation settings saved.' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setSavingImage(false);
    }
  };

  // --- Key Handlers ---
  const handleSaveKey = async (e) => {
    e.preventDefault();
    setSavingKey(true);
    try {
      await adminApi.updateSettings({ openrouter_api_key: keyInput.trim() });
      setMsg({ type: 'success', text: 'Global server AI API key updated successfully.' });
      loadTabData();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.error || err.message });
    } finally {
      setSavingKey(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <Card className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="accent" className="text-xs font-bold py-0.5 px-2.5">
            <ThetaLogo size="xs" /> Theta Administration & Access Control
          </Badge>
          <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">Admin Control Center</h1>
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Track token usage, review pending invites, manage models, configure server keys, and set up TTS voice synthesis.
          </p>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val)}>
          <TabsList>
            <TabsTrigger value="users" className="gap-1.5">
              <Users className="w-3.5 h-3.5" /> Users
            </TabsTrigger>
            <TabsTrigger value="invites" className="gap-1.5">
              <MailCheck className="w-3.5 h-3.5" /> Invites
            </TabsTrigger>
            <TabsTrigger value="keys" className="gap-1.5">
              <Key className="w-3.5 h-3.5" /> API Keys
            </TabsTrigger>
            <TabsTrigger value="models" className="gap-1.5">
              <Cpu className="w-3.5 h-3.5" /> Models
            </TabsTrigger>
            <TabsTrigger value="tts" className="gap-1.5">
              <Volume2 className="w-3.5 h-3.5" /> Voice & TTS
            </TabsTrigger>
            <TabsTrigger value="images" className="gap-1.5">
              <Image className="w-3.5 h-3.5" /> Images
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" /> Analytics
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Card>

      {/* Alert Notification */}
      {msg.text && (
        <div className={`p-3.5 rounded-xl border text-xs flex items-center justify-between animate-fade-in ${
          msg.type === 'error' ? 'bg-rose-100 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800/60 text-rose-900 dark:text-rose-300' : 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-300'
        }`}>
          <div className="flex items-center gap-2">
            {msg.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            <span>{msg.text}</span>
          </div>
          <button onClick={() => setMsg({ type: '', text: '' })} className="text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 font-bold">×</button>
        </div>
      )}

      {/* TAB 1: USERS */}
      {activeTab === 'users' && (
        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Registered Accounts & Token Metrics</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">Total verified accounts: {users.length}</p>
            </div>
            <Button
              variant="accent"
              size="sm"
              onClick={handleOpenCreateUser}
              className="gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create User
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Token Usage</TableHead>
                <TableHead>Activity</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold">
                      {u.username[0]?.toUpperCase()}
                    </div>
                    <span>{u.username}</span>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Badge variant={u.role === 'admin' ? 'warning' : 'default'}>
                      {u.role === 'admin' ? 'Administrator' : 'Member'}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono">
                    <div className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-500" />
                      <span>{formatTokens(u.total_tokens)}</span>
                    </div>
                    <div className="text-[10px] text-stone-500 dark:text-stone-400">
                      {formatTokens(u.prompt_tokens)} in • {formatTokens(u.completion_tokens)} out
                    </div>
                  </TableCell>
                  <TableCell>
                    {u.session_count} chats • {u.bookmark_count} bookmarks
                  </TableCell>
                  <TableCell className="text-stone-500 text-[11px]">
                    {new Date(u.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right space-x-1.5">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleOpenEditUser(u)}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    {u.id !== user.id && (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleDeleteUser(u)}
                        className="text-rose-600 dark:text-rose-400 hover:text-rose-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* TAB 2: INVITE REQUESTS */}
      {activeTab === 'invites' && (
        <Card className="space-y-4 p-6">
          <div>
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Access Invite Requests</h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">Review users who requested access on the login portal.</p>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Requested Email</TableHead>
                <TableHead>Purpose / Note</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invites.length > 0 ? (
                invites.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-bold text-stone-900 dark:text-stone-100">{inv.email}</TableCell>
                    <TableCell className="max-w-xs truncate">{inv.note || 'No note provided'}</TableCell>
                    <TableCell>
                      <Badge variant={inv.status === 'approved' ? 'success' : 'warning'}>
                        {inv.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-stone-500 text-[11px]">
                      {new Date(inv.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      {inv.status !== 'approved' && (
                        <Button
                          variant="accent"
                          size="xs"
                          onClick={() => handleApproveInvite(inv)}
                        >
                          <Check className="w-3.5 h-3.5" /> Approve & Create Account
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleDeleteInvite(inv)}
                        className="text-rose-600 dark:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="p-8 text-center text-stone-500 text-xs">
                    No pending invite requests.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* TAB 3: API KEYS */}
      {activeTab === 'keys' && (
        <Card className="max-w-2xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Key className="w-4 h-4 text-amber-500" /> Global AI Engine Master API Key
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
              This master API key powers AI reasoning and streaming for platform members.
            </p>
          </div>

          <form onSubmit={handleSaveKey} className="space-y-4">
            <Input
              label="Master AI API Key"
              type="password"
              placeholder="sk-..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
            />

            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>Status: {serverSettings.has_server_api_key ? '🟢 Key Configured' : '🔴 Key Missing'}</span>
            </div>

            <Button
              type="submit"
              variant="accent"
              loading={savingKey}
              className="w-full py-2.5 font-bold text-xs"
            >
              Save Master API Key
            </Button>
          </form>
        </Card>
      )}

      {/* TAB 4: MODELS */}
      {activeTab === 'models' && (
        <Card className="space-y-4 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-amber-500" /> AI LLM Models Management
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">Enable, disable, or register new AI engines.</p>
            </div>
            <Button
              variant="accent"
              size="sm"
              onClick={() => setModelModalOpen(true)}
              className="gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Model
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {models.map((m) => (
              <Card key={m.id} className="p-4 flex flex-col justify-between bg-stone-50 dark:bg-stone-950/80">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-stone-900 dark:text-stone-100">{m.name}</div>
                      <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400">{m.id}</div>
                    </div>
                    <Badge variant={m.enabled ? 'success' : 'default'}>
                      {m.enabled ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                  <div className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2">{m.description || 'AI model engine'}</div>
                  <div className="text-[11px] text-stone-500 font-semibold">Provider: {m.provider}</div>
                </div>

                <div className="pt-3 mt-3 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between">
                  <Switch
                    label="Enabled in Copilot"
                    checked={Boolean(m.enabled)}
                    onCheckedChange={() => handleToggleModel(m)}
                  />
                  {m.is_custom === 1 && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => handleDeleteModel(m)}
                      className="text-rose-600 dark:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </Card>
      )}

      {/* TAB: VOICE & TEXT-TO-SPEECH (TTS) */}
      {activeTab === 'tts' && (
        <div className="space-y-6">
          {/* Master TTS Header Card */}
          <Card className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                    <Volume2 className="w-5 h-5 text-amber-500" />
                    AI Text-to-Speech (TTS) Voice Engine
                  </h3>
                  <Badge variant={ttsSettings.enabled ? 'success' : 'default'} className="text-[10px]">
                    {ttsSettings.enabled ? 'Engine Active' : 'Engine Disabled'}
                  </Badge>
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  Speech is synthesized through OpenRouter using Kokoro 82M. Uses the same OpenRouter API key as chat.
                </p>
              </div>

              <Button
                variant="accent"
                size="sm"
                onClick={handleSaveTtsConfig}
                loading={savingTts}
                className="font-bold text-xs shrink-0 gap-1.5 shadow-md shadow-amber-500/20"
              >
                <Check className="w-3.5 h-3.5" /> Save Configuration
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-stone-200 dark:border-stone-800">
              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-stone-900 dark:text-stone-100">Global TTS Voice Feature</div>
                  <div className="text-xs text-stone-500">Enable speaker audio button on all AI responses</div>
                </div>
                <Switch
                  checked={Boolean(ttsSettings.enabled)}
                  onCheckedChange={(val) => setTtsSettings(prev => ({ ...prev, enabled: val }))}
                />
              </div>

              <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-stone-900 dark:text-stone-100">Auto-Play AI Responses</div>
                  <div className="text-xs text-stone-500">Automatically speak new incoming messages</div>
                </div>
                <Switch
                  checked={Boolean(ttsSettings.auto_play)}
                  onCheckedChange={(val) => setTtsSettings(prev => ({ ...prev, auto_play: val }))}
                />
              </div>
            </div>
          </Card>

          {/* Model & Voice Configuration Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Column 1 & 2: Models & Personas */}
            <div className="lg:col-span-2 space-y-6">
              {/* TTS Model Engines */}
              <Card className="p-6 space-y-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-amber-500" />
                    Speech Synthesis Model
                  </h4>
                  <p className="text-xs text-stone-500">Select the neural voice generation engine</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'hexgrad/kokoro-82m',
                      name: 'Kokoro 82M',
                      badge: 'OpenRouter',
                      desc: 'hexgrad/kokoro-82m — lightweight multilingual neural TTS via OpenRouter.'
                    },
                    {
                      id: 'browser-native',
                      name: 'WebSpeech API',
                      badge: 'Free / Client-Side',
                      desc: 'Zero-latency browser engine without API quota.'
                    }
                  ].map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setTtsSettings(prev => ({ ...prev, model: m.id }))}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 flex flex-col justify-between ${
                        ttsSettings.model === m.id
                          ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/15 shadow-sm'
                          : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 hover:border-stone-300 dark:hover:border-stone-700'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-stone-900 dark:text-stone-100">{m.name}</span>
                          {ttsSettings.model === m.id && (
                            <Check className="w-3.5 h-3.5 text-amber-500" />
                          )}
                        </div>
                        <Badge variant="outline" className="text-[9px] mt-1 py-0 px-1.5 font-mono">
                          {m.badge}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-stone-500 leading-tight">{m.desc}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Voice Personas */}
              <Card className="p-6 space-y-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
                    <Radio className="w-4 h-4 text-amber-500" />
                    Default Voice Persona
                  </h4>
                  <p className="text-xs text-stone-500">Pick the voice profile for AI speech generation</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'af_heart', name: 'Heart', tag: 'American · Female', desc: 'Default Kokoro voice' },
                    { id: 'af_alloy', name: 'Alloy', tag: 'American · Female', desc: 'Neutral and balanced' },
                    { id: 'af_bella', name: 'Bella', tag: 'American · Female', desc: 'Warm and expressive' },
                    { id: 'af_nova', name: 'Nova', tag: 'American · Female', desc: 'Bright and energetic' },
                    { id: 'am_echo', name: 'Echo', tag: 'American · Male', desc: 'Natural and smooth' },
                    { id: 'am_onyx', name: 'Onyx', tag: 'American · Male', desc: 'Deep and confident' },
                    { id: 'bm_fable', name: 'Fable', tag: 'British · Male', desc: 'Crisp UK articulation' },
                    { id: 'bf_emma', name: 'Emma', tag: 'British · Female', desc: 'Clear British tone' },
                    { id: 'am_michael', name: 'Michael', tag: 'American · Male', desc: 'Low-register executive' }
                  ].map((v) => (
                    <div
                      key={v.id}
                      onClick={() => setTtsSettings(prev => ({ ...prev, voice: v.id }))}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                        ttsSettings.voice === v.id
                          ? 'border-amber-500 bg-amber-500/10 dark:bg-amber-500/15 shadow-sm'
                          : 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 hover:border-stone-300 dark:hover:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-stone-900 dark:text-stone-100 capitalize">{v.name}</span>
                        {ttsSettings.voice === v.id ? (
                          <Check className="w-3 h-3 text-amber-500" />
                        ) : (
                          <Volume2 className="w-3 h-3 text-stone-400 opacity-40" />
                        )}
                      </div>
                      <div className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">{v.tag}</div>
                      <div className="text-[10px] text-stone-500 leading-tight">{v.desc}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Column 3: Speed Controls & Interactive Test Studio */}
            <div className="space-y-6">
              {/* Speed Slider */}
              <Card className="p-6 space-y-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-500" />
                    Speech Speed Rate
                  </h4>
                  <p className="text-xs text-stone-500">Pace of voice synthesis</p>
                </div>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-stone-500">0.75x</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400 text-sm">{ttsSettings.speed}x</span>
                    <span className="text-stone-500">1.50x</span>
                  </div>

                  <input
                    type="range"
                    min="0.75"
                    max="1.5"
                    step="0.05"
                    value={ttsSettings.speed}
                    onChange={(e) => setTtsSettings(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
                    className="w-full h-2 bg-stone-200 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                </div>
              </Card>

              {/* Live Test Playground */}
              <Card className="p-6 space-y-4 bg-gradient-to-b from-stone-50 to-white dark:from-stone-900/80 dark:to-stone-950/80 border-amber-500/30">
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    Live Voice Playground
                  </h4>
                  <p className="text-xs text-stone-500">Test voice output with current model settings</p>
                </div>

                <div className="space-y-3">
                  <Textarea
                    rows={3}
                    placeholder="Enter sample sentence to speak..."
                    value={testText}
                    onChange={(e) => setTestText(e.target.value)}
                    className="text-xs font-sans"
                  />

                  <Button
                    variant={playingTestAudio ? 'default' : 'accent'}
                    size="sm"
                    onClick={handleToggleTestPlay}
                    className={`w-full font-bold text-xs py-2.5 gap-2 transition-all ${
                      playingTestAudio ? 'bg-rose-500 hover:bg-rose-600 text-white' : ''
                    }`}
                  >
                    {playingTestAudio ? (
                      <>
                        <Square className="w-3.5 h-3.5 fill-current" /> Stop Audio Playback
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" /> Test Voice Synthesis
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'images' && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                    <Image className="w-5 h-5 text-amber-500" />
                    Image generation
                  </h3>
                  <Badge variant={imageSettings.enabled ? 'success' : 'default'} className="text-[10px]">
                    {imageSettings.enabled ? 'Auto-insert on' : 'Disabled'}
                  </Badge>
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-400">
                  When a chat or prototype asks for an image, Theta generates it with OpenRouter and inserts it automatically.
                </p>
              </div>
              <Button variant="accent" size="sm" onClick={handleSaveImageConfig} loading={savingImage}>
                <Check className="w-3.5 h-3.5" /> Save
              </Button>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/60 border border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <div>
                <div className="font-bold text-sm">Automatic image insert</div>
                <div className="text-xs text-stone-500">Detect image requests in Copilot chat and Sandbox Studio</div>
              </div>
              <Switch
                checked={Boolean(imageSettings.enabled)}
                onCheckedChange={(val) => setImageSettings((prev) => ({ ...prev, enabled: val }))}
              />
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="space-y-1">
              <h4 className="font-bold text-sm">OpenRouter image model</h4>
              <p className="text-xs text-stone-500">Used for chat replies and prototype assets</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'black-forest-labs/flux.2-flex', name: 'FLUX.2 Flex', badge: 'Default' },
                { id: 'google/gemini-2.5-flash-image', name: 'Gemini Flash Image', badge: 'Google' },
                { id: 'bytedance-seed/seedream-4.5', name: 'Seedream 4.5', badge: 'ByteDance' },
                { id: 'openai/gpt-5-image-mini', name: 'GPT Image Mini', badge: 'OpenAI' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setImageSettings((prev) => ({ ...prev, model: m.id }))}
                  className={`text-left p-4 rounded-2xl border transition-all ${
                    imageSettings.model === m.id
                      ? 'border-amber-500 bg-amber-500/10'
                      : 'border-stone-200 dark:border-stone-800 hover:border-stone-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">{m.name}</span>
                    <Badge variant="outline" className="text-[9px]">{m.badge}</Badge>
                  </div>
                  <div className="text-[11px] font-mono text-stone-500 mt-1 break-all">{m.id}</div>
                </button>
              ))}
            </div>
            <Input
              label="Custom model slug"
              value={imageSettings.model}
              onChange={(e) => setImageSettings((prev) => ({ ...prev, model: e.target.value }))}
              placeholder="provider/model-id"
            />
          </Card>
        </div>
      )}

      {/* TAB 5: ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 space-y-2">
              <div className="text-xs font-semibold text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500" /> Total Tokens Consumed
              </div>
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                {formatTokens(analytics.tokens?.total)}
              </div>
              <div className="text-[11px] text-stone-500">
                {formatTokens(analytics.tokens?.prompt)} prompt • {formatTokens(analytics.tokens?.completion)} output
              </div>
            </Card>

            <Card className="p-5 space-y-2">
              <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">Total Users</div>
              <div className="text-2xl font-bold text-stone-900 dark:text-stone-100">{analytics.users}</div>
              <div className="text-[11px] text-stone-500">{analytics.pending_invites} pending invites</div>
            </Card>

            <Card className="p-5 space-y-2">
              <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">Chat Threads</div>
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">{analytics.sessions}</div>
              <div className="text-[11px] text-stone-500">{analytics.messages} total messages</div>
            </Card>

            <Card className="p-5 space-y-2">
              <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">Active AI Engines</div>
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{analytics.active_models}</div>
              <div className="text-[11px] text-stone-500">{analytics.bookmarks} bookmarked statements</div>
            </Card>
          </div>

          {analytics.tokens?.by_model && analytics.tokens.by_model.length > 0 && (
            <Card className="p-5 space-y-3">
              <div className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-500" /> Token Usage by Model
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Model Engine</TableHead>
                    <TableHead>API Invocations</TableHead>
                    <TableHead className="text-right">Tokens Consumed</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analytics.tokens.by_model.map((row) => (
                    <TableRow key={row.model}>
                      <TableCell className="font-mono font-bold text-stone-900 dark:text-stone-100">{row.model}</TableCell>
                      <TableCell>{row.calls} calls</TableCell>
                      <TableCell className="text-right font-mono font-bold text-amber-700 dark:text-amber-400">
                        {formatTokens(row.tokens)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      )}

      {/* User Create / Edit Dialog */}
      <Dialog open={userModalOpen} onOpenChange={setUserModalOpen}>
        <DialogContent maxWidth="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingUser ? `Edit Account: ${editingUser.username}` : 'Create Account'}</DialogTitle>
            <DialogDescription>{editingUser ? 'Update role, email, or reset password' : 'Add a user or administrator to Theta'}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveUser} className="p-6 space-y-3.5">
            <Input
              label="Full Name / Member Name"
              placeholder="e.g. Alex Vance"
              icon={User}
              value={userFormData.username}
              onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
              required
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="alex@gmail.com"
              icon={Mail}
              value={userFormData.email}
              onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
              required
            />

            <Input
              label={editingUser ? "New Password (leave blank to keep current)" : "Password"}
              type="password"
              placeholder="••••••••"
              icon={Lock}
              value={userFormData.password}
              onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
              required={!editingUser}
            />

            <div>
              <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">Account Role</label>
              <select
                value={userFormData.role}
                onChange={(e) => setUserFormData({ ...userFormData, role: e.target.value })}
                className="w-full bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-amber-500"
              >
                <option value="user">Member (Standard Access)</option>
                <option value="admin">Administrator (Full Admin Access)</option>
              </select>
            </div>

            <div className="pt-3">
              <Button
                type="submit"
                variant="accent"
                loading={loading}
                className="w-full py-2.5 font-bold text-xs"
              >
                {editingUser ? 'Save Changes' : 'Create User Account'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Custom Model Dialog */}
      <Dialog open={modelModalOpen} onOpenChange={setModelModalOpen}>
        <DialogContent maxWidth="max-w-md">
          <DialogHeader>
            <DialogTitle>Add AI Model</DialogTitle>
            <DialogDescription>Register any LLM engine identifier</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveModel} className="p-6 space-y-3.5">
            <Input
              label="Model ID (Exact)"
              placeholder="e.g. meta-llama/llama-3.1-405b-instruct"
              value={newModelData.id}
              onChange={(e) => setNewModelData({ ...newModelData, id: e.target.value })}
              required
            />

            <Input
              label="Display Name"
              placeholder="e.g. Llama 3.1 405B"
              value={newModelData.name}
              onChange={(e) => setNewModelData({ ...newModelData, name: e.target.value })}
              required
            />

            <Input
              label="Provider Name"
              placeholder="e.g. Meta, Mistral, Anthropic"
              value={newModelData.provider}
              onChange={(e) => setNewModelData({ ...newModelData, provider: e.target.value })}
              required
            />

            <Textarea
              label="Description"
              rows={2}
              placeholder="e.g. Flagship open weights model for complex system design"
              value={newModelData.description}
              onChange={(e) => setNewModelData({ ...newModelData, description: e.target.value })}
            />

            <div className="pt-3">
              <Button
                type="submit"
                variant="accent"
                loading={loading}
                className="w-full py-2.5 font-bold text-xs"
              >
                Register AI Model
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
