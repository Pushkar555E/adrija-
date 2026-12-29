import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
const origin = 'http://127.0.0.1:4368';
const allowed = ['profile', 'career'];
createServer(async (req, res) => {
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  );
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.host !== '127.0.0.1:4368') return res.writeHead(403).end();
  if (req.url === '/' || req.url === '/edit.js') {
    res.setHeader(
      'Content-Type',
      req.url === '/' ? 'text/html; charset=utf-8' : 'application/javascript',
    );
    return res.end(readFileSync(req.url === '/' ? 'scripts/editor.html' : 'scripts/edit.js'));
  }
  const key = req.url.slice(1);
  if (!allowed.includes(key)) return res.writeHead(404).end();
  const path = 'content/' + key + '.json';
  res.setHeader('Content-Type', 'application/json');
  if (req.method === 'GET') return res.end(readFileSync(path));
  if (
    req.method !== 'POST' ||
    req.headers.origin !== origin ||
    req.headers['content-type'] !== 'application/json'
  )
    return res.writeHead(403).end();
  try {
    let input = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      input += chunk;
      if (input.length > 100000) throw Error();
    }
    const changes = JSON.parse(input);
    const current = JSON.parse(readFileSync(path));
    if (key === 'career') {
      if (
        !Array.isArray(changes.entries) ||
        !changes.entries.every(
          (e) =>
            ['category', 'title', 'date', 'description', 'url'].every((k) => typeof e[k] === 'string') &&
            e.title.trim() &&
            (!e.url || e.url.startsWith('https://')),
        )
      )
        throw Error();
      current.entries = changes.entries;
    } else {
      for (const k of ['bio', 'goal', 'availability', 'skills', 'degree', 'role']) {
        if (!changes[k]?.trim()) throw Error();
        current[k] = changes[k].trim();
      }
      for (const [name] of current.projects) {
        if (!changes.descriptions[name]?.trim()) throw Error();
        current.descriptions[name] = changes.descriptions[name];
      }
    }
    writeFileSync(path, JSON.stringify(current, null, 2) + '\n');
    res.end('{}');
  } catch {
    res.writeHead(400).end('{}');
  }
}).listen(4368, '127.0.0.1', () => console.log('Edit local portfolio content at ' + origin));
