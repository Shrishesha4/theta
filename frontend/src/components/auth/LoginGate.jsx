import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { ThetaLogo } from '../ui/ThetaLogo';
import {
  Button,
  Input,
  Textarea,
  Badge,
  Card,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent
} from '../ui';
import {
  Lock,
  Mail,
  Sparkles,
  Sun,
  Moon,
  Laptop,
  CheckCircle2,
  Send
} from 'lucide-react';

export function LoginGate() {
  const { login, requestInvite } = useAuth();
  const { themeMode, setThemeMode } = useTheme();

  const [mode, setMode] = useState('login'); // 'login' | 'invite'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteNote, setInviteNote] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Interactive Particle Canvas Background
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particleCount = Math.min(Math.floor((width * height) / 14000), 75);
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2 + 1,
        alpha: Math.random() * 0.5 + 0.2
      });
    }

    let mouse = { x: null, y: null };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        p1.x += p1.vx;
        p1.y += p1.vy;

        if (p1.x < 0 || p1.x > width) p1.vx *= -1;
        if (p1.y < 0 || p1.y > height) p1.vy *= -1;

        ctx.beginPath();
        ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 158, 11, ${p1.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(217, 119, 6, ${0.18 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }

        if (mouse.x && mouse.y) {
          const mdx = p1.x - mouse.x;
          const mdy = p1.y - mouse.y;
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mdist < 150) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(251, 191, 36, ${0.25 * (1 - mdist / 150)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestInvite = async (e) => {
    e.preventDefault();
    setError('');
    setInviteSuccess('');
    setLoading(true);
    try {
      const res = await requestInvite(inviteEmail, inviteNote);
      setInviteSuccess(res.message);
      setInviteEmail('');
      setInviteNote('');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to submit invite request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#120f0e] text-stone-100 flex flex-col justify-between relative overflow-hidden select-none">
      {/* Animated Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none opacity-60" />

      {/* Warm Ambient Radial Glows */}
      <div className="absolute left-1/3 top-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-amber-600/15 to-orange-600/10 rounded-full blur-3xl pointer-events-none animate-pulse-subtle" />
      <div className="absolute right-1/4 bottom-1/4 w-[400px] h-[400px] bg-gradient-to-bl from-amber-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <header className="px-6 py-5 flex items-center justify-between z-20 border-b border-stone-800/60 bg-stone-950/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <ThetaLogo size="md" />
          <div className="font-black text-lg tracking-wider text-stone-100 uppercase">
            Theta
          </div>
        </div>

        {/* Theme Mode Toggle with Bits UI Buttons */}
        <div className="flex items-center gap-1.5 bg-stone-900/80 p-1 rounded-xl border border-stone-800 text-xs">
          <Button
            variant={themeMode === 'system' ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setThemeMode('system')}
            className="h-7 w-7 rounded-lg"
            title="System Mode"
          >
            <Laptop className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant={themeMode === 'dark' ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setThemeMode('dark')}
            className="h-7 w-7 rounded-lg"
            title="Dark Warm Mode"
          >
            <Moon className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant={themeMode === 'light' ? 'default' : 'ghost'}
            size="icon"
            onClick={() => setThemeMode('light')}
            className="h-7 w-7 rounded-lg"
            title="Light Warm Mode"
          >
            <Sun className="w-3.5 h-3.5" />
          </Button>
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 flex items-center justify-center p-4 z-10 my-6">
        <Card className="w-full max-w-md bg-stone-900/85 border-stone-800/90 rounded-3xl shadow-2xl p-7 md:p-9 backdrop-blur-2xl space-y-6">
          {/* Logo & Headline */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <ThetaLogo size="lg" />
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl font-black tracking-tight text-stone-100 uppercase">
                Theta
              </h1>
              <p className="text-xs text-stone-400 leading-relaxed max-w-xs mx-auto">
                Autonomous intelligence engineered for complex problem solving and strategic execution.
              </p>
            </div>

            {/* Invite-Only Badge */}
            <Badge variant="accent" className="text-[11px] py-1 px-3">
              <Sparkles className="w-3 h-3" /> Private Access • Invite Only
            </Badge>
          </div>

          {/* Mode Switcher with ReUI Tabs */}
          <Tabs value={mode} onValueChange={(val) => { setMode(val); setError(''); setInviteSuccess(''); }}>
            <TabsList className="w-full grid grid-cols-2 bg-stone-950 border-stone-700 text-stone-300">
              <TabsTrigger
                value="login"
                className="text-stone-400 hover:text-stone-100 data-[state=active]:bg-stone-100 data-[state=active]:text-stone-950"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger
                value="invite"
                className="text-stone-400 hover:text-stone-100 data-[state=active]:bg-stone-100 data-[state=active]:text-stone-950"
              >
                Request Invite
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-rose-950/70 border border-rose-800/80 rounded-xl text-xs text-rose-300 animate-fade-in">
              {error}
            </div>
          )}

          {/* Success Message */}
          {inviteSuccess && (
            <div className="p-3.5 bg-emerald-950/70 border border-emerald-800/80 rounded-xl text-xs text-emerald-300 flex items-start gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{inviteSuccess}</span>
            </div>
          )}

          {/* SIGN IN FORM */}
          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="name@gmail.com"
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

              <Button
                type="submit"
                variant="accent"
                loading={loading}
                className="w-full py-3 text-xs font-black uppercase tracking-wider bg-stone-100 text-stone-950 hover:bg-white hover:text-stone-950"
              >
                Enter Theta
              </Button>
            </form>
          ) : (
            /* REQUEST INVITE FORM */
            <form onSubmit={handleRequestInvite} className="space-y-4">
              <Input
                label="Your Gmail / Email Address"
                type="email"
                placeholder="you@gmail.com"
                icon={Mail}
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />

              <Textarea
                label="Reason / Purpose (Optional)"
                rows={2}
                placeholder="e.g. Solution architect exploring complex problem datasets..."
                value={inviteNote}
                onChange={(e) => setInviteNote(e.target.value)}
              />

              <Button
                type="submit"
                variant="accent"
                loading={loading}
                className="w-full py-3 text-xs font-black uppercase tracking-wider gap-2 bg-stone-100 text-stone-950 hover:bg-white hover:text-stone-950"
              >
                <Send className="w-3.5 h-3.5" /> Request Access Invite
              </Button>
            </form>
          )}
        </Card>
      </main>

      {/* Footer */}
      <footer className="px-6 py-4 border-t border-stone-800/60 bg-stone-950/40 text-center text-xs text-stone-500 z-10 flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-medium">
          <ThetaLogo size="xs" /> Theta
        </span>
        <span className="text-[11px] text-stone-500">Autonomous Problem Intelligence</span>
      </footer>
    </div>
  );
}
