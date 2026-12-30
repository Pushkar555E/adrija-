import { readFileSync as read, writeFileSync as write, readdirSync, copyFileSync } from 'node:fs';
import profile from '../content/profile.json' with { type: 'json' };
import count from '../content/count.json' with { type: 'json' };
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
let index = 0;
const all = () =>
  readdirSync('dist', { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => (f.parentPath + '/' + f.name).replaceAll('\\', '/').replace(/^dist\//, ''));
for (const file of all().filter((f) => f.endsWith('.html'))) {
  const source = read('dist/' + file, 'utf8');
  const css = [...source.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"/g)]
    .map(([, href]) => '<link rel="preload" as="style" crossorigin href="' + href + '">').join('');
  const html = source
    .replace(/<script>([\s\S]*?)<\/script>/g, (_, code) => {
      // mode.js restores both preferences before first paint.
      if (code.includes("localStorage.getItem('adrija-theme')") && code.includes('dataset.theme') && !code.includes('addEventListener')) return '';
      const src = '/assets/setup-' + index++ + '.js';
      write('dist' + src, code);
      return `<script src="${src}"></script>`;
    })
    .replace(/<link[^>]+rel="manifest"[^>]*>/g, '')
    .replace(
      '<head>',
      '<head><link rel="manifest" href="/site.webmanifest">' + css + '<script src="/mode.js"></script>',
    )
    .replace(/\d+ (Google Skills badges|badges collected)/g, count + ' $1')
    .replaceAll('Open to internships', esc(profile.availability));
  write('dist/' + file, html);
}
copyFileSync('dist/pages/404.html', 'dist/404.html');
const paths = all()
  .filter((f) => !f.endsWith('.map') && !f.endsWith('.txt') && !f.includes('404.html'))
  .map((f) => '/' + f);
const template = read('scripts/offline.js', 'utf8');
write(
  'dist/sw.js',
  'const CACHE="portfolio-' + Date.now() + '";const FILES=' + JSON.stringify(paths) + ';\n' + template,
);
