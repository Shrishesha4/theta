import { hardenAppJs } from './hardenAppJs';

export function prepareCodeForBrowser(rawCode = '') {
  let code = hardenAppJs(rawCode);

  // 1. Remove export keywords on standard declarations
  // export function Foo -> function Foo
  // export const Foo -> const Foo
  // export let Foo -> let Foo
  // export class Foo -> class Foo
  code = code.replace(/export\s+(const|let|var|function|class)\s+/g, '$1 ');

  // 2. Handle export default function / class
  // export default function App( -> function App(
  // export default function ( -> function App(
  code = code.replace(/export\s+default\s+function\s*(\(|[A-Za-z0-9_$]+)/g, (match, p1) => {
    if (p1 === '(') return 'function App(';
    return `function ${p1}`;
  });
  code = code.replace(/export\s+default\s+class\s*([A-Za-z0-9_$]+)/g, 'class $1');

  // 3. Handle export default expression (e.g. export default App; export default () => ...)
  code = code.replace(/export\s+default\s+/g, 'const __default_export__ = ');

  // 4. Remove named exports like export { Foo, Bar };
  code = code.replace(/export\s*\{[^}]*\}\s*;?/g, '');

  // 5. Transform lucide-react imports into LucideReact proxy destructuring
  code = code.replace(/import\s+(?:\*\s+as\s+([A-Za-z0-9_$]+)|(?:([A-Za-z0-9_$]+)\s*,?\s*)?(?:\{([^}]+)\})?)\s+from\s*['"]lucide-react['"];?/g, (match, allAs, def, named) => {
    let res = '';
    if (allAs) res += `const ${allAs} = LucideReact;\n`;
    if (def) res += `const ${def} = LucideReact;\n`;
    if (named) res += `const { ${named} } = LucideReact;\n`;
    return res;
  });

  // 6. Transform framer-motion imports
  code = code.replace(/import\s+(?:\*\s+as\s+([A-Za-z0-9_$]+)|(?:\{([^}]+)\}))\s+from\s*['"]framer-motion['"];?/g, (match, allAs, named) => {
    const fallback = `(window.FramerMotion || { motion: new Proxy({}, { get: (t, p) => (props) => React.createElement(p, props) }), AnimatePresence: ({ children }) => children })`;
    if (allAs) return `const ${allAs} = ${fallback};\n`;
    if (named) return `const { ${named} } = ${fallback};\n`;
    return '';
  });

  // 7. Strip standard React / DOM imports since they are provided in scope
  code = code.replace(/import\s+React\s*(?:,\s*\{[^}]*\})?\s*from\s*['"]react['"];?/g, '');
  code = code.replace(/import\s*\{[^}]*\}\s*from\s*['"]react['"];?/g, '');
  code = code.replace(/import\s+ReactDOM\s*from\s*['"]react-dom(?:\/client)?['"];?/g, '');
  code = code.replace(/import\s*\{[^}]*\}\s*from\s*['"]react-dom(?:\/client)?['"];?/g, '');

  // 8. Strip CSS imports
  code = code.replace(/import\s+['"][^'"]+\.css['"];?/g, '');

  // 9. Strip generic remaining external package imports
  code = code.replace(/import\s+(?:\{[^}]*\}|[A-Za-z0-9_$,\s*]+)\s+from\s*['"][^'"]+['"];?/g, '');

  return code;
}

export function buildVivariFileTree(rawCode = '', title = 'Theta Prototype') {
  const cleanCode = hardenAppJs(rawCode || `import React from 'react';
export default function App() {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center p-6">
      <h1 className="text-xl font-bold text-amber-400">Vivari Prototype Initialized</h1>
    </div>
  );
}`);

  const processedCode = prepareCodeForBrowser(cleanCode);

  const indexHtml = `<!DOCTYPE html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <script>
      // Filter out standard playground notices from in-browser JIT compilers
      (function() {
        const origWarn = console.warn;
        const origInfo = console.info;
        const isNotice = (msg) => typeof msg === 'string' && (
          msg.includes('The browser build of Tailwind CSS') ||
          msg.includes('in-browser Babel transformer')
        );
        console.warn = function(...args) {
          if (isNotice(args[0])) return;
          origWarn.apply(console, args);
        };
        console.info = function(...args) {
          if (isNotice(args[0])) return;
          origInfo.apply(console, args);
        };
      })();
    </script>
    <!-- Local Same-Origin Vendor Scripts (100% offline & COEP compliant) -->
    <script src="/vendor/tailwind.js"></script>
    <script>
      if (typeof tailwind !== 'undefined') {
        tailwind.config = {
          darkMode: 'class',
          theme: {
            extend: {
              colors: {
                stone: {
                  850: '#201d1a',
                  950: '#0c0a09'
                }
              }
            }
          }
        };
      }
    </script>
    <!-- Local React 18, Babel Standalone & Lucide Icons -->
    <script src="/vendor/react.min.js"></script>
    <script src="/vendor/react-dom.min.js"></script>
    <script>
      // Bridge React aliases for UMD modules expecting lowercase react
      window.react = window.React;
      window.reactDom = window.ReactDOM;
    </script>
    <script src="/vendor/lucide-react.min.js"></script>
    <script src="/vendor/babel.min.js"></script>
    <style>
      html, body, #root {
        min-height: 100%;
        margin: 0;
        padding: 0;
        background-color: #0c0a09;
        color: #f5f5f4;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      /* Baseline styling fallbacks */
      .bg-stone-950 { background-color: #0c0a09; }
      .bg-stone-900 { background-color: #1c1917; }
      .bg-stone-850 { background-color: #201d1a; }
      .bg-stone-800 { background-color: #292524; }
      .text-stone-100 { color: #f5f5f4; }
      .text-stone-400 { color: #a8a29e; }
      .text-amber-400 { color: #fbbf24; }
      .text-emerald-400 { color: #34d399; }
      .text-red-400 { color: #f87171; }
      .border-stone-800 { border-color: #292524; }
      .border-stone-700 { border-color: #44403c; }
    </style>
  </head>
  <body class="bg-stone-950 text-stone-100 antialiased selection:bg-amber-500 selection:text-stone-950">
    <div id="root"></div>
    <script type="text/babel">
      const { useState, useEffect, useMemo, useRef, useCallback, createContext, useContext } = React;

      // Lucide React Icons from window.LucideReact with Proxy fallback
      const LucideReact = new Proxy(window.LucideReact || {}, {
        get: (target, prop) => {
          if (typeof prop !== 'string') return () => null;
          if (target[prop]) return target[prop];
          return function DynamicFallbackIcon(props) {
            return (
              <span className="inline-flex items-center justify-center shrink-0" style={{ width: props?.size || 18, height: props?.size || 18, ...props?.style }}>
                <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props?.className}>
                  <circle cx="12" cy="12" r="10" />
                </svg>
              </span>
            );
          };
        }
      });

      // Utility functions
      function cn(...inputs) {
        return inputs.filter(Boolean).join(' ');
      }

      class ErrorBoundary extends React.Component {
        constructor(props) {
          super(props);
          this.state = { hasError: false, error: null };
        }
        static getDerivedStateFromError(error) {
          return { hasError: true, error };
        }
        render() {
          if (this.state.hasError) {
            return (
              <div style={{ padding: 24, background: '#141210', color: '#fafaf9', minHeight: '100vh', fontFamily: 'monospace' }}>
                <h2 style={{ color: '#f87171', fontSize: 16, marginBottom: 8 }}>Vivari Prototype Runtime Error</h2>
                <pre style={{ color: '#d6d3d1', fontSize: 12, whiteSpace: 'pre-wrap' }}>{String(this.state.error?.message || this.state.error)}</pre>
              </div>
            );
          }
          return this.props.children;
        }
      }

      try {
        ${processedCode}

        let TargetComponent = null;
        if (typeof App !== 'undefined') TargetComponent = App;
        else if (typeof __default_export__ !== 'undefined') TargetComponent = __default_export__;
        else if (typeof Dashboard !== 'undefined') TargetComponent = Dashboard;
        else if (typeof Main !== 'undefined') TargetComponent = Main;
        else if (typeof Component !== 'undefined') TargetComponent = Component;

        if (TargetComponent) {
          const root = ReactDOM.createRoot(document.getElementById('root'));
          root.render(
            <ErrorBoundary>
              <TargetComponent />
            </ErrorBoundary>
          );
        } else {
          document.getElementById('root').innerHTML = '<div style="padding: 24px; color: #fbbf24;">Prototype component initialized in Vivari.</div>';
        }
      } catch (err) {
        document.getElementById('root').innerHTML = '<div style="padding: 24px; color: #f87171; font-family: monospace;"><h3>Compilation Error:</h3><pre>' + (err.message || err) + '</pre></div>';
      }
    </script>
  </body>
</html>`;

  const serverJs = `import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 5173;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:' + PORT);
  let pathname = url.pathname;
  if (pathname === '/' || pathname === '') pathname = '/index.html';

  const filePath = path.join(process.cwd(), pathname.replace(/^\\//, ''));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const mimeTypes = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8',
      '.jsx': 'text/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.svg': 'image/svg+xml'
    };
    res.writeHead(200, {
      'Content-Type': mimeTypes[ext] || 'text/plain',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(fs.readFileSync(filePath));
    return;
  }

  // Fallback to index.html for SPA routing
  const indexPath = path.join(process.cwd(), 'index.html');
  if (fs.existsSync(indexPath)) {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(fs.readFileSync(indexPath));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('File not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('[vivari] Node.js VFS dev server active on port ' + PORT);
});
`;

  return {
    "package.json": {
      file: {
        contents: JSON.stringify({
          name: "theta-vivari-prototype",
          private: true,
          version: "1.0.0",
          type: "module",
          scripts: {
            start: "node server.js",
            dev: "node server.js"
          }
        }, null, 2)
      }
    },
    "server.js": {
      file: {
        contents: serverJs
      }
    },
    "index.html": {
      file: {
        contents: indexHtml
      }
    },
    "src": {
      directory: {
        "App.jsx": {
          file: {
            contents: cleanCode
          }
        }
      }
    }
  };
}
