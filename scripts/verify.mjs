import { readdir, readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import data from '../content/profile.json' with { type: 'json' };
const files = (await readdir('dist', { recursive: true })).filter((f) => f.endsWith('.html'));
assert(files.length >= 14);
const origin = 'https://' + data.host + '.vercel.app';
for (const file of files) {
  const body = await readFile('dist/' + file, 'utf8');
  if (/^google-site-verification:/.test(body.trim())) continue;
  assert(/<title>[^<]+<\/title>/.test(body), file);
  for (const match of body.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = new URL(match[1], origin + '/' + file.replaceAll('\\', '/'));
    if (url.origin === origin) await stat('dist' + decodeURIComponent(url.pathname));
  }
  for (const m of body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
    JSON.parse(m[1]);
}
const home = await readFile('dist/index.html', 'utf8');
assert(!home.includes('class="boot"'), 'Keep the homepage visible during startup');
assert(home.includes('rel="preload" as="style"'), 'Preload the homepage stylesheet');
assert.equal((home.match(/<script src=/g) || []).length, 1, 'Only preferences should block parsing');
const form = await readFile('dist/pages/contact.html', 'utf8');
assert(form.includes('https://formspree.io/f/' + (data.first === 'Pushkar' ? 'xeaknrdw' : 'moewrkbo')));
assert(new Set(data.projects.map((a) => a[1])).size === data.projects.length);
for (const [, url] of data.projects) await stat('dist' + url);
console.log(files.length, 'HTML files checked');
