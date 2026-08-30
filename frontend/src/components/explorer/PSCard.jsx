import React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, Badge, Button } from '../ui';
import { Bot, Bookmark, BookmarkCheck, Building2, ChevronRight } from 'lucide-react';

export function PSCard({ ps, onViewDetails, onLaunchChat, onToggleBookmark }) {
  const isSoftware = ps.category?.toLowerCase() === 'software';

  return (
    <Card hover className="flex flex-col justify-between h-full">
      <div className="space-y-3 p-5 pb-0">
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mono text-xs font-semibold text-stone-900 dark:text-stone-100 bg-stone-100 dark:bg-stone-800 px-2 py-0.5 rounded-md border border-stone-200 dark:border-stone-700">
              {ps.ps_number || `PS-${ps.id}`}
            </span>
            <Badge variant={isSoftware ? 'software' : 'hardware'}>
              {ps.category}
            </Badge>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(ps);
            }}
            className="h-7 w-7 text-stone-400 hover:text-stone-900 dark:hover:text-stone-100"
            title={ps.is_bookmarked ? "Remove Bookmark" : "Bookmark Statement"}
          >
            {ps.is_bookmarked ? (
              <BookmarkCheck className="w-4 h-4 text-stone-900 dark:text-stone-100" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* Theme badge */}
        <div>
          <Badge variant="secondary" className="text-[11px] font-medium">
            {ps.theme}
          </Badge>
        </div>

        {/* Title */}
        <h3
          onClick={() => onViewDetails(ps)}
          className="text-sm font-bold text-stone-900 dark:text-stone-100 line-clamp-2 hover:text-stone-600 dark:hover:text-stone-300 cursor-pointer transition-colors leading-snug"
        >
          {ps.title}
        </h3>

        {/* Organization */}
        {ps.organization && (
          <div className="flex items-start gap-1.5 text-xs text-stone-600 dark:text-stone-400 line-clamp-1">
            <Building2 className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500 shrink-0 mt-0.5" />
            <span className="truncate">{ps.organization}</span>
          </div>
        )}

        {/* Description snippet */}
        <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-3 leading-relaxed">
          {ps.description.replace(/^Background:\s*/i, '').replace(/^Description:\s*/i, '')}
        </p>
      </div>

      {/* Card Actions */}
      <CardFooter className="pt-3.5 mt-3.5 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => onViewDetails(ps)}
        >
          Details <ChevronRight className="w-3 h-3" />
        </Button>

        <Button
          variant="default"
          size="xs"
          onClick={() => onLaunchChat(ps)}
          className="gap-1.5 font-semibold"
        >
          <Bot className="w-3.5 h-3.5" /> Plan with AI
        </Button>
      </CardFooter>
    </Card>
  );
}
