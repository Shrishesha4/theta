import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button, Badge } from '../ui';
import { Copy, Check, Download, FileText, Printer } from 'lucide-react';

export function DocPreview({ code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theta_document_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full w-full bg-stone-900/20 relative overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-stone-200/80 dark:border-stone-800/80 bg-white/70 dark:bg-stone-950/60 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2">
          <Badge variant="accent" className="text-xs font-bold gap-1">
            <FileText className="w-3.5 h-3.5" /> Technical Document
          </Badge>
          <span className="text-xs text-stone-500 font-mono">Markdown & Math Enabled</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="xs"
            onClick={handleCopy}
            className="gap-1.5 text-xs"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Markdown
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="xs"
            onClick={handleDownload}
            className="gap-1.5 text-xs"
          >
            <Download className="w-3.5 h-3.5" /> Export .MD
          </Button>
        </div>
      </div>

      {/* Rendered Document View */}
      <div className="flex-1 overflow-y-auto p-6 md:p-10 flex justify-center bg-stone-950/10">
        <div className="w-full max-w-4xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl shadow-xl p-8 md:p-12 text-stone-900 dark:text-stone-100 prose-custom leading-relaxed animate-fade-in">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table({ children }) {
                return (
                  <div className="my-6 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-800">
                    <table className="w-full text-left text-xs text-stone-700 dark:text-stone-300">
                      {children}
                    </table>
                  </div>
                );
              },
              th({ children }) {
                return (
                  <th className="bg-stone-100 dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 p-3 font-semibold uppercase tracking-wider text-[11px] text-stone-600 dark:text-stone-400">
                    {children}
                  </th>
                );
              },
              td({ children }) {
                return (
                  <td className="p-3 border-b border-stone-100 dark:border-stone-800/60 align-middle">
                    {children}
                  </td>
                );
              },
              code({ node, inline, className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || '');
                return !inline ? (
                  <div className="relative my-4 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-950">
                    <div className="flex items-center justify-between px-3.5 py-1.5 bg-stone-900 border-b border-stone-800 text-[11px] text-stone-400 font-mono">
                      <span>{match ? match[1] : 'snippet'}</span>
                    </div>
                    <div className="p-4 text-xs font-mono text-stone-200 overflow-x-auto">
                      {children}
                    </div>
                  </div>
                ) : (
                  <code className="bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 px-1.5 py-0.5 rounded text-xs font-mono" {...props}>
                    {children}
                  </code>
                );
              }
            }}
          >
            {code}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
