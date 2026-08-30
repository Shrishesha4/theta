import React, { useState, useEffect } from 'react';
import { collabApi } from '../../services/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Badge,
  Input,
  Separator
} from '../ui';
import { Share2, Copy, Check, Users, Shield, Globe, Lock, Link as LinkIcon } from 'lucide-react';

export function ShareModal({ isOpen, onClose, resourceType = 'sandbox', resourceId, resourceTitle }) {
  const [permission, setPermission] = useState('edit'); // 'view' | 'edit'
  const [shareData, setShareData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && resourceId) {
      generateLink(permission);
    }
  }, [isOpen, resourceId, permission]);

  const generateLink = async (perm) => {
    setLoading(true);
    setError('');
    try {
      const res = await collabApi.createShareLink({
        resource_type: resourceType,
        resource_id: resourceId,
        permission: perm
      });
      setShareData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to generate share link');
    } finally {
      setLoading(false);
    }
  };

  const getFullShareUrl = () => {
    if (!shareData?.share_token) return '';
    const origin = window.location.origin;
    return `${origin}/#share=${shareData.share_token}`;
  };

  const handleCopyLink = () => {
    const url = getFullShareUrl();
    if (!url) return;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent maxWidth="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Badge variant="accent" className="text-[10px] py-0 px-2">
              <Share2 className="w-2.5 h-2.5" /> Live Collaboration
            </Badge>
          </div>
          <DialogTitle>Share & Invite Collaborators</DialogTitle>
          <DialogDescription>
            Generate a secure invite link to collaborate or preview "{resourceTitle || 'this resource'}".
            {resourceType === 'project' ? ' Collaborators can continue every brainstorm chat and open all prototypes in this project.' : ''}
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-5">
          {/* Permission Selector */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-800 dark:text-stone-200">
              Access Permission Level
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPermission('edit')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  permission === 'edit'
                    ? 'bg-amber-50 dark:bg-amber-950/80 border-amber-500 text-amber-950 dark:text-amber-100 shadow-xs'
                    : 'bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <Users className="w-3.5 h-3.5 text-amber-500" />
                  <span>Collaborator</span>
                </div>
                <div className="text-[10px] text-stone-500 dark:text-stone-400 mt-1">
                  Can edit code, chat, and test prototypes live
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPermission('view')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  permission === 'view'
                    ? 'bg-amber-50 dark:bg-amber-950/80 border-amber-500 text-amber-950 dark:text-amber-100 shadow-xs'
                    : 'bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:border-stone-300 dark:hover:border-stone-700'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <Globe className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Viewer</span>
                </div>
                <div className="text-[10px] text-stone-500 dark:text-stone-400 mt-1">
                  Read-only interactive preview & presentation
                </div>
              </button>
            </div>
          </div>

          <Separator />

          {/* Share Link Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-800 dark:text-stone-200">
              Invite / Preview URL
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Input
                  readOnly
                  value={getFullShareUrl()}
                  placeholder="Generating link..."
                  className="font-mono text-[11px] pr-8 select-all"
                  icon={LinkIcon}
                />
              </div>

              <Button
                variant={copied ? 'secondary' : 'accent'}
                size="sm"
                onClick={handleCopyLink}
                className="gap-1.5 shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Copy Link
                  </>
                )}
              </Button>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              Anyone with this link can {permission === 'edit' ? 'open and work with' : 'view'} {resourceType === 'project' ? 'the full project (chats and prototypes)' : 'this prototype'}.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-rose-100 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800/60 rounded-xl text-xs text-rose-900 dark:text-rose-300">
              {error}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
