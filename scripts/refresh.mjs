import { readFile, writeFile } from 'node:fs/promises';
import data from '../content/profile.json' with { type: 'json' };
const get = async (url) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(18000),
    headers: { 'User-Agent': 'portfolio-public-sync' },
  });
  if (!response.ok) throw Error('Source unavailable: ' + response.status);
  return response;
};
async function save(name, value) {
  const file = 'js/' + name + '.json';
  const previous = JSON.parse(await readFile(file, 'utf8'));
  if (JSON.stringify(previous.repos || previous) !== JSON.stringify(value.repos || value))
    await writeFile(file, JSON.stringify(value, null, 2) + '\n');
}
const jobs = [
  async () => {
    const html = await (await get(data.profile)).text();
    const matches = html.matchAll(
      /class="badge-image"[^>]*?\/badges\/(\d+)"[\s\S]*?ql-title-medium l-mts['"]>\s*([^<]+)<\/span>[\s\S]*?Earned ([^<]+)/g,
    );
    const badges = Array.from(matches, ([, id, title, date]) => ({
      id,
      title: title.trim().replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"'),
      date: date.trim(),
    }));
    const previous = JSON.parse(await readFile('js/credentials.json', 'utf8'));
    if (
      !badges.length ||
      badges.length < previous.length ||
      new Set(badges.map((b) => b.id)).size !== badges.length
    )
      throw Error('Check Google Skills format before replacing badges.');
    await save('credentials', badges);
    console.info('Google Skills', badges.length);
  },
  async () => {
    const repos = [];
    for (let page = 1; page <= 20; page++) {
      const result = await (
        await get(
          `https://api.github.com/users/${data.user}/repos?per_page=100&sort=pushed&page=${page}`,
        )
      ).json();
      for (const { name, language, stargazers_count, html_url, pushed_at } of result)
        repos.push({ name, language, stargazers_count, html_url, pushed_at });
      if (result.length < 100) break;
    }
    if (!repos.length) throw Error('No public repositories');
    await save('repositories', { date: new Date().toISOString().slice(0, 10), repos });
    console.info('GitHub', repos.length);
  },
];
for (const job of jobs)
  try {
    await job();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
