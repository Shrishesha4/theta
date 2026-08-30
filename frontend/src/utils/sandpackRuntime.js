export function sandpackIndexHtml(title = 'Theta Prototype') {
  return `<!DOCTYPE html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Permissions-Policy" content="unload=*" />
    <title>${title}</title>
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
  </head>
  <body class="bg-stone-950 text-stone-100 antialiased selection:bg-amber-500 selection:text-stone-950">
    <div id="root"></div>
  </body>
</html>`;
}

export function patchSandpackIframes(root) {
  const scope = root && root.querySelectorAll ? root : document;
  scope.querySelectorAll('iframe').forEach((iframe) => {
    const current = iframe.getAttribute('allow') || '';
    if (!/\bunload\b/.test(current)) {
      iframe.setAttribute('allow', current ? `${current}; unload *` : 'unload *');
    }
  });
}
