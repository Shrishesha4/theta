import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../ui/cn';
import { MermaidDiagram } from '../ui/MermaidDiagram';
import { Copy, Check, Terminal } from 'lucide-react';

export function MarkdownRenderer({
  content = '',
  isStreaming = false,
  className
}) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleCopyCode = (codeText, idx) => {
    navigator.clipboard.writeText(codeText);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className={cn("text-sm leading-relaxed prose-custom overflow-x-auto text-stone-900 dark:text-stone-100", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-lg md:text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-4 mb-2">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base md:text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 mt-3.5 mb-1.5 border-b border-stone-200 dark:border-stone-800 pb-1">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm md:text-base font-semibold text-stone-900 dark:text-stone-100 mt-3 mb-1">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-xs md:text-sm font-semibold text-stone-800 dark:text-stone-200 mt-2 mb-1">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="mb-2.5 leading-relaxed text-stone-800 dark:text-stone-200">
              {children}
            </p>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-stone-950 dark:text-stone-50">
              {children}
            </strong>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside ml-4 mb-3 space-y-1 text-stone-800 dark:text-stone-200">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside ml-4 mb-3 space-y-1 text-stone-800 dark:text-stone-200">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed pl-0.5">
              {children}
            </li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-stone-300 dark:border-stone-700 pl-3 my-2.5 italic text-stone-600 dark:text-stone-400">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-3 rounded-xl border border-stone-200 dark:border-stone-800">
              <table className="min-w-full divide-y divide-stone-200 dark:divide-stone-800 text-xs">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="px-3 py-2 bg-stone-100 dark:bg-stone-900 text-left font-semibold text-stone-900 dark:text-stone-100">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 border-t border-stone-200 dark:border-stone-800/80 text-stone-700 dark:text-stone-300">
              {children}
            </td>
          ),
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt || ''}
              className="my-3 max-w-full rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm"
            />
          ),
          hr: () => (
            <hr className="my-4 border-stone-200 dark:border-stone-800" />
          ),
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const codeString = String(children).replace(/\n$/, '');
            const lang = (match ? match[1] : '').toLowerCase();

            if (!inline) {
              if (lang === 'mermaid' || (!lang && (
                codeString.startsWith('graph ') ||
                codeString.startsWith('flowchart ') ||
                codeString.startsWith('sequenceDiagram') ||
                codeString.startsWith('classDiagram') ||
                codeString.startsWith('erDiagram') ||
                codeString.startsWith('gantt') ||
                codeString.startsWith('pie') ||
                codeString.startsWith('mindmap')
              ))) {
                return <MermaidDiagram code={codeString} />;
              }

              return (
                <div className="relative my-3 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-900 dark:bg-[#14110f] shadow-2xs">
                  <div className="flex items-center justify-between px-3.5 py-1.5 bg-stone-950/80 border-b border-stone-800/80 text-[11px] text-stone-400 font-mono">
                    <div className="flex items-center gap-1.5">
                      <Terminal className="w-3 h-3 text-stone-500" />
                      <span>{lang || 'code'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(codeString, codeString)}
                      className="h-5 px-2 rounded hover:bg-stone-800 text-stone-400 hover:text-stone-200 text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {copiedIndex === codeString ? (
                        <>
                          <Check className="w-2.5 h-2.5 text-emerald-400" />
                          <span className="text-emerald-400 font-mono">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3.5 overflow-x-auto text-xs font-mono text-stone-200 leading-relaxed">
                    <code className={className} {...props}>
                      {children}
                    </code>
                  </pre>
                </div>
              );
            }

            return (
              <code
                className="px-1.5 py-0.5 rounded bg-muted text-foreground font-mono text-xs border border-border"
                {...props}
              >
                {children}
              </code>
            );
          }
        }}
      >
        {content}
      </ReactMarkdown>

      {/* Glowing streaming cursor caret */}
      {isStreaming && (
        <span className="inline-flex items-center ml-1 align-baseline">
          <span className="w-2 h-4 rounded-xs bg-stone-900 dark:bg-stone-100 animate-pulse shadow-xs" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-1 animate-ping" />
        </span>
      )}
    </div>
  );
}
