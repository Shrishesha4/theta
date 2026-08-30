import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');

// 1. Sync public/assets into node_modules/@vivari/core/dist/assets
const publicAssetsDir = path.join(frontendDir, 'public', 'assets');
const coreAssetsDir = path.join(frontendDir, 'node_modules', '@vivari', 'core', 'dist', 'assets');

if (fs.existsSync(publicAssetsDir) && fs.existsSync(coreAssetsDir)) {
  for (const file of fs.readdirSync(publicAssetsDir)) {
    const srcFile = path.join(publicAssetsDir, file);
    const dstFile = path.join(coreAssetsDir, file);
    try {
      fs.copyFileSync(srcFile, dstFile);
    } catch (err) {
      console.warn(`[patch-vivari] Could not copy asset ${file}:`, err.message);
    }
  }
  console.log('[patch-vivari] Synchronized public/assets -> @vivari/core/dist/assets');
}

// 2. Patch @vivari/core/dist/index.js to prevent DataCloneError and port neutering
const coreIndexJs = path.join(frontendDir, 'node_modules', '@vivari', 'core', 'dist', 'index.js');
if (fs.existsSync(coreIndexJs)) {
  let content = fs.readFileSync(coreIndexJs, 'utf8');

  // Replace unprotected message listener in registerServiceWorker
  if (!content.includes('this.swMessageListener')) {
    content = content.replace(
      /navigator\.serviceWorker\.addEventListener\("message",\s*\(event\)\s*=>\s*\{[\s\S]*?\}\);\s*this\.announceKernelHost\(\);\s*navigator\.serviceWorker\.addEventListener\("controllerchange",\s*\(\)\s*=>\s*this\.announceKernelHost\(\)\);/m,
      `this.swMessageListener = (event) => {
\t\t\tif (this.destroyed) return;
\t\t\tconst d = event.data;
\t\t\tif (d?.type === "vv-http") {
\t\t\t\tif (!event.ports || !event.ports[0]) return;
\t\t\t\ttry {
\t\t\t\t\tthis.worker.postMessage({
\t\t\t\t\t\ttype: "vv-http",
\t\t\t\t\t\treq: d.req
\t\t\t\t\t}, [event.ports[0]]);
\t\t\t\t} catch (err) {
\t\t\t\t\t// Port may already be transferred or worker terminated
\t\t\t\t}
\t\t\t\treturn;
\t\t\t}
\t\t\tif (d && d.dir === "out" && (d.type === "vv-ws" || d.type === "vv-sse")) {
\t\t\t\ttry {
\t\t\t\t\tthis.worker.postMessage({
\t\t\t\t\t\ttype: d.type,
\t\t\t\t\t\tmsg: d
\t\t\t\t\t});
\t\t\t\t} catch (err) {}
\t\t\t}
\t\t};
\t\tnavigator.serviceWorker.addEventListener("message", this.swMessageListener);
\t\tthis.announceKernelHost();
\t\tthis.swControllerListener = () => this.announceKernelHost();
\t\tnavigator.serviceWorker.addEventListener("controllerchange", this.swControllerListener);`
    );

    // Update destroy() to remove all listeners
    content = content.replace(
      /destroy\(\)\s*\{[\s\S]*?this\.pending\.clear\(\);\s*\}/m,
      `destroy() {
\t\tthis.destroyed = true;
\t\tif (this.pagehideListener && typeof removeEventListener === "function") {
\t\t\tremoveEventListener("pagehide", this.pagehideListener);
\t\t\tthis.pagehideListener = null;
\t\t}
\t\tif (this.windowMessageListener && typeof removeEventListener === "function") {
\t\t\tremoveEventListener("message", this.windowMessageListener);
\t\t\tthis.windowMessageListener = null;
\t\t}
\t\tif (this.swMessageListener && typeof navigator !== "undefined" && navigator.serviceWorker) {
\t\t\tnavigator.serviceWorker.removeEventListener("message", this.swMessageListener);
\t\t\tthis.swMessageListener = null;
\t\t}
\t\tif (this.swControllerListener && typeof navigator !== "undefined" && navigator.serviceWorker) {
\t\t\tnavigator.serviceWorker.removeEventListener("controllerchange", this.swControllerListener);
\t\t\tthis.swControllerListener = null;
\t\t}
\t\ttry {
\t\t\tthis.worker.terminate();
\t\t} catch (err) {}
\t\tthis.handlers.clear();
\t\tthis.anyHandlers.clear();
\t\tthis.pending.clear();
\t}`
    );

    fs.writeFileSync(coreIndexJs, content, 'utf8');
    console.log('[patch-vivari] Successfully patched @vivari/core/dist/index.js');
  }
}

// 3. Ensure public/vendor has all offline vendor scripts
const publicVendorDir = path.join(frontendDir, 'public', 'vendor');
fs.mkdirSync(publicVendorDir, { recursive: true });

const vendorSources = [
  {
    src: path.join(frontendDir, 'node_modules', 'react', 'umd', 'react.production.min.js'),
    dst: path.join(publicVendorDir, 'react.min.js')
  },
  {
    src: path.join(frontendDir, 'node_modules', 'react-dom', 'umd', 'react-dom.production.min.js'),
    dst: path.join(publicVendorDir, 'react-dom.min.js')
  },
  {
    src: path.join(frontendDir, 'node_modules', '@codesandbox', 'sandpack-client', 'sandpack', 'static', 'js', 'babel.7.21.8.min.js'),
    dst: path.join(publicVendorDir, 'babel.min.js')
  },
  {
    src: path.join(frontendDir, 'node_modules', 'lucide-react', 'dist', 'umd', 'lucide-react.min.js'),
    dst: path.join(publicVendorDir, 'lucide-react.min.js')
  }
];

for (const { src, dst } of vendorSources) {
  if (fs.existsSync(src) && !fs.existsSync(dst)) {
    try {
      fs.copyFileSync(src, dst);
      console.log(`[patch-vivari] Synced vendor library: ${path.basename(dst)}`);
    } catch (err) {
      console.warn(`[patch-vivari] Could not copy ${src}:`, err.message);
    }
  }
}

