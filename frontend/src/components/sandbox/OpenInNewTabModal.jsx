import React, { useState } from 'react';
import { Button, Badge, Card } from '../ui';
import { collabApi, sandboxApi } from '../../services/api';
import { Globe, Lock, ExternalLink, X, Sparkles, Check, Copy, ArrowRight, ShieldCheck } from 'lucide-react';

export function OpenInNewTabModal({ isOpen, onClose, sandboxId, title, code, type = 'app' }) {
  const [loadingPublic, setLoadingPublic] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleOpenPublicView = async () => {
    setLoadingPublic(true);
    setError('');
    try {
      if (!sandboxId) {
        // If sandbox not saved yet, save it first
        const saveRes = await sandboxApi.create({
          title: title || 'New Prototype',
          type,
          content: code
        });
        sandboxId = saveRes.data.sandbox.id;
      }

      // Generate or retrieve public share link
      const res = await collabApi.createShareLink({
        resource_type: 'sandbox',
        resource_id: sandboxId,
        permission: 'view'
      });

      const token = res.data.share_token;
      const publicUrl = `${window.location.origin}/#share=${token}`;
      window.open(publicUrl, '_blank', 'noopener,noreferrer');
      onClose();
    } catch (err) {
      console.error('handleOpenPublicView error:', err);
      setError(err.response?.data?.error || err.message || 'Failed to generate public view link.');
    } finally {
      setLoadingPublic(false);
    }
  };

  const handleOpenPrivateView = async () => {
    try {
      let targetId = sandboxId;
      if (!targetId) {
        const saveRes = await sandboxApi.create({
          title: title || 'New Prototype',
          type,
          content: code
        });
        targetId = saveRes.data.sandbox.id;
      }

      const privateUrl = `${window.location.origin}/#preview=${targetId}`;
      window.open(privateUrl, '_blank', 'noopener,noreferrer');
      onClose();
    } catch (err) {
      console.error('handleOpenPrivateView error:', err);
      setError('Failed to open private view.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl bg-stone-900 border border-stone-800 p-6 shadow-2xl space-y-5 text-stone-100 font-sans">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 rounded-full text-stone-400 hover:text-white hover:bg-stone-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-md">
            <ExternalLink className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Open Prototype in New Tab</h2>
            <p className="text-xs text-stone-400">Select your preferred viewing mode & permissions</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-xs text-rose-300">
            {error}
          </div>
        )}

        {/* Viewing Mode Options Grid */}
        <div className="grid grid-cols-1 gap-3.5">
          {/* Option 1: Public Live View */}
          <div
            onClick={handleOpenPublicView}
            className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 hover:border-emerald-500/60 hover:bg-stone-950 transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white group-hover:text-emerald-400 transition-colors">
                      Public Live View
                    </span>
                    <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-mono py-0">
                      Shareable URL
                    </Badge>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    Opens a standalone live web URL accessible by anyone without signing in. Ideal for proposal reviews & client demos.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-stone-600 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
            </div>
          </div>

          {/* Option 2: Private Full View */}
          <div
            onClick={handleOpenPrivateView}
            className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 hover:border-amber-500/60 hover:bg-stone-950 transition-all cursor-pointer group relative overflow-hidden"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white group-hover:text-amber-400 transition-colors">
                      Private Full View
                    </span>
                    <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-400 border-amber-500/30 font-mono py-0">
                      Only You
                    </Badge>
                  </div>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    Opens the full-bleed sandbox in a dedicated tab tied to your authenticated session.
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-stone-600 group-hover:text-amber-400 group-hover:translate-x-1 transition-all shrink-0 mt-1" />
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between text-[11px] text-stone-500 font-mono pt-1">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-stone-400" /> Sandpack isolated sandbox runtime
          </span>
          <Button variant="ghost" size="xs" onClick={onClose} className="text-stone-400 hover:text-white">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
