import React, { useState, useEffect } from 'react';
import { sandboxApi } from '../../services/api';
import { ThetaLogo } from '../ui/ThetaLogo';
import { Button, Badge, Card } from '../ui';
import { FullscreenAppStandalone } from './FullscreenAppStandalone';
import { Lock, ArrowLeft, RefreshCw } from 'lucide-react';

export function PrivateStandaloneView({ sandboxId, onBackToApp }) {
  const [sandbox, setSandbox] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSandbox();
  }, [sandboxId]);

  const loadSandbox = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await sandboxApi.getOne(sandboxId);
      setSandbox(res.data.sandbox);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to load prototype.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#12100e] text-stone-100 flex flex-col items-center justify-center space-y-3 font-sans">
        <ThetaLogo size="lg" className="animate-pulse" />
        <div className="text-xs text-stone-400 font-mono">Loading Private Sandbox...</div>
      </div>
    );
  }

  if (error || !sandbox) {
    return (
      <div className="min-h-screen bg-[#12100e] text-stone-100 flex flex-col items-center justify-center p-6 space-y-4 font-sans">
        <Card className="max-w-md p-6 text-center space-y-3 bg-stone-900 border border-stone-800 rounded-3xl">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white">Prototype Unavailable</h2>
          <p className="text-xs text-stone-400">{error || 'Could not load private sandbox.'}</p>
          <Button variant="accent" size="sm" onClick={onBackToApp}>
            Return to Theta Studio
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <FullscreenAppStandalone
      code={sandbox.content}
      type={sandbox.type || 'app'}
      title={sandbox.title || 'Private Prototype'}
      badgeText="Private Full View"
      badgeIcon={Lock}
      onBackToApp={onBackToApp}
      onRefresh={loadSandbox}
    />
  );
}
