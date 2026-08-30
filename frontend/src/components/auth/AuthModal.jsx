import React, { useState } from 'react';
import { Modal, Input, Button } from '../ui/UIComponents';
import { useAuth } from '../../context/AuthContext';
import { Lock, Mail, User, Key, Sparkles, ShieldCheck } from 'lucide-react';

export function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register, demoLogin, adminLogin } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(username, email, password, apiKey);
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await demoLogin();
    } catch (err) {
      setError('Demo login failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={authModalOpen}
      onClose={() => setAuthModalOpen(false)}
      title={isLogin ? 'Welcome Back to SIH Copilot' : 'Create Your Hackathon Account'}
      subtitle={isLogin ? 'Sign in to access stateful chat sessions, strategy plans, and bookmarks.' : 'Join to explore 229 problem statements with AI assistance.'}
      maxWidth="max-w-md"
    >
      {/* Tab Switcher */}
      <div className="flex bg-stone-950 p-1 rounded-xl border border-stone-800 mb-5">
        <button
          type="button"
          onClick={() => { setIsLogin(true); setError(''); }}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            isLogin ? 'bg-amber-600 text-stone-950 shadow' : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => { setIsLogin(false); setError(''); }}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            !isLogin ? 'bg-amber-600 text-stone-950 shadow' : 'text-stone-400 hover:text-stone-200'
          }`}
        >
          Register
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-rose-950/60 border border-rose-800/60 rounded-xl text-xs text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {!isLogin && (
          <Input
            label="Full Name / Team Leader Handle"
            placeholder="e.g. Rahul Sharma (Team DevCraft)"
            icon={User}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        )}

        <Input
          label="Email Address"
          type="email"
          placeholder="your.email@hackathon.org"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {!isLogin && (
          <Input
            label="OpenRouter API Key (Optional)"
            type="password"
            placeholder="sk-or-v1-..."
            icon={Key}
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        )}

        <div className="pt-2">
          <Button
            type="submit"
            variant="accent"
            loading={loading}
            className="w-full py-2.5 font-bold text-xs"
          >
            {isLogin ? 'Sign In to Workspace' : 'Create Account'}
          </Button>
        </div>
      </form>

      {/* Demo Credentials Box */}
      <div className="mt-5 pt-4 border-t border-stone-800/80">
        <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-950/80 border border-amber-800/60 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-stone-200">Instant Demo Login</div>
              <div className="text-[11px] text-stone-400">Pre-seeded team leader test account</div>
            </div>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={handleDemoLogin}
            disabled={loading}
            className="text-xs font-bold"
          >
            1-Click Demo
          </Button>
        </div>
      </div>
    </Modal>
  );
}
