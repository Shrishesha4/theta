/** Guard `.join(` on non-arrays in generated Sandpack App.js. */
export function hardenAppJs(code) {
  if (!code || typeof code !== 'string') return code;
  return code.replace(/([A-Za-z0-9_$?[\]\.]+)\.join\s*\(/g, (match, expr) => {
    if (expr.includes('Array.isArray')) return match;
    return `(Array.isArray(${expr}) ? ${expr} : []).join(`;
  });
}
