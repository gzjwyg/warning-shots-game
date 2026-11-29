import { build } from 'vite';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const frontend = path.join(root, 'frontend');
const output = await build({
  configFile: false,
  root: frontend,
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    write: false,
    minify: 'esbuild',
    target: 'es2022',
    cssCodeSplit: false,
    lib: { entry: path.join(frontend, 'src/main.tsx'), name: 'WarningShots', formats: ['iife'] },
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  esbuild: { jsx: 'automatic', legalComments: 'inline' },
});
const bundle = (Array.isArray(output) ? output[0] : output).output;
const js = bundle.find((o) => o.type === 'chunk' && o.isEntry);
const css = bundle.find((o) => o.type === 'asset' && o.fileName.endsWith('.css'));
if (!js || !css || bundle.length !== 2) throw new Error('Expected a self-contained script and stylesheet');
const shell = await readFile(path.join(frontend, 'index.html'), 'utf8');
// Preserve each bundled runtime's copyright and full redistribution notice offline.
const notices = await Promise.all(
  ['react', 'react-dom', 'scheduler'].map(
    async (name) =>
      name + '\n' + (await readFile(path.join(root, 'node_modules', name, 'LICENSE'), 'utf8')),
  ),
);
const html = shell
  .replace(
    '</head>',
    () => '<!--\n' + notices.join('\n') + '\n-->\n<style>' + css.source + '</style></head>',
  )
  .replace(
    '<script type="module" src="/src/main.tsx"></script>',
    () => '<script>' + js.code.replace(/<\/script/gi, '<\\/script') + '</script>',
  );
const directory = path.join(root, 'dist');
await mkdir(directory, { recursive: true });
await writeFile(path.join(directory, 'index.html'), html);
console.log('Offline game: dist/index.html (' + Buffer.byteLength(html) + ' bytes)');
