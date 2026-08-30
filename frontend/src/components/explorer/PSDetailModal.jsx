import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Badge,
  Button,
  Separator
} from '../ui';
import { Bot, Bookmark, BookmarkCheck, ExternalLink, Building2, Layers, Youtube, Database, Mail } from 'lucide-react';

export function PSDetailModal({ ps, isOpen, onClose, onLaunchChat, onToggleBookmark }) {
  if (!ps) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent maxWidth="max-w-4xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-stone-900 dark:text-stone-100 text-xs">
              {ps.ps_number || `PS-${ps.id}`}
            </span>
          </div>
          <DialogTitle>{ps.title}</DialogTitle>
          <DialogDescription>
            {ps.organization ? `Ministry / Organization: ${ps.organization}` : 'Problem Statement Requirements & Dossier'}
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Badges & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-stone-50 dark:bg-stone-950/60 rounded-2xl border border-stone-200 dark:border-stone-800">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={ps.category?.toLowerCase() === 'software' ? 'software' : 'hardware'}>
                {ps.category}
              </Badge>
              <Badge variant="secondary">
                {ps.theme}
              </Badge>
              {ps.organization && (
                <span className="inline-flex items-center gap-1 text-xs text-stone-700 dark:text-stone-300 bg-stone-200/70 dark:bg-stone-800/80 px-2.5 py-0.5 rounded-full border border-stone-300 dark:border-stone-700">
                  <Building2 className="w-3.5 h-3.5 text-stone-400" /> {ps.organization}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant={ps.is_bookmarked ? "secondary" : "outline"}
                size="sm"
                onClick={() => onToggleBookmark(ps)}
              >
                {ps.is_bookmarked ? (
                  <span className="inline-flex items-center gap-1.5 text-stone-900 dark:text-stone-100">
                    <BookmarkCheck className="w-3.5 h-3.5" /> Bookmarked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5" /> Bookmark
                  </span>
                )}
              </Button>

              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  onClose();
                  onLaunchChat(ps);
                }}
                className="gap-1.5 font-semibold"
              >
                <Bot className="w-3.5 h-3.5" /> Launch Copilot
              </Button>
            </div>
          </div>

          {/* Department Info */}
          {ps.department && ps.department !== ps.organization && (
            <div className="text-xs text-stone-600 dark:text-stone-400 bg-stone-50 dark:bg-stone-900/60 p-3 rounded-xl border border-stone-200 dark:border-stone-800">
              <span className="font-semibold text-stone-800 dark:text-stone-300">Department / Ministry:</span> {ps.department}
            </div>
          )}

          {/* Full Problem Description */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-stone-800 dark:text-stone-200 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-500" /> Full Problem Statement & Requirements
            </h4>
            <div className="bg-stone-50 dark:bg-stone-950 p-5 rounded-2xl border border-stone-200 dark:border-stone-800 text-sm leading-relaxed text-stone-800 dark:text-stone-300 whitespace-pre-line font-normal max-h-[340px] overflow-y-auto">
              {ps.description}
            </div>
          </div>

          <Separator />

          {/* External Resources & Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {ps.dataset_link && (
              <div className="p-3 bg-stone-50 dark:bg-stone-950/50 rounded-xl border border-stone-200 dark:border-stone-800 flex items-start gap-2.5">
                <Database className="w-4 h-4 text-amber-500 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-stone-800 dark:text-stone-200">Dataset / Reference Link</div>
                  <div className="text-stone-600 dark:text-stone-400 break-all mt-0.5">{ps.dataset_link}</div>
                </div>
              </div>
            )}

            {ps.youtube_link && (
              <div className="p-3 bg-stone-50 dark:bg-stone-950/50 rounded-xl border border-stone-200 dark:border-stone-800 flex items-start gap-2.5">
                <Youtube className="w-4 h-4 text-rose-500 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-stone-800 dark:text-stone-200">Video Demonstration</div>
                  <a
                    href={ps.youtube_link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1 break-all mt-0.5"
                  >
                    Watch Video <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            )}

            {ps.contact_info && (
              <div className="p-3 bg-stone-50 dark:bg-stone-950/50 rounded-xl border border-stone-200 dark:border-stone-800 flex items-start gap-2.5 col-span-full">
                <Mail className="w-4 h-4 text-emerald-500 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-stone-800 dark:text-stone-200">Nodal / Ministry Contact Info</div>
                  <div className="text-stone-700 dark:text-stone-300 mt-0.5">{ps.contact_info}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
