import { preview } from 'vite';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import fs from 'node:fs';
const server = await preview({
  preview: { host: '127.0.0.1', port: 4187, open: false, strictPort: true },
});
const chrome = await launch({
  chromePath: process.env.CHROME_PATH || (process.env.USE_CHROME ? undefined : chromium.executablePath()),
  chromeFlags: ['--headless', '--no-first-run'],
});
try {
  fs.mkdirSync('reports', { recursive: true });
  const { lhr, report } = await lighthouse('http://127.0.0.1:4187/', {
    port: chrome.port,
    output: 'html',
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
  });
  fs.writeFileSync('reports/lighthouse.html', report);
  fs.writeFileSync(
    'reports/lighthouse-summary.txt',
    JSON.stringify(
      Object.fromEntries(
        Object.entries(lhr.audits)
          .filter(([, audit]) => audit.score < 1 && audit.score !== null)
          .map(([k, audit]) => [k, audit.displayValue || audit.title]),
      ),
    ),
  );
  for (const [name, category] of Object.entries(lhr.categories)) {
    console.log(name, category.score);
    if (process.env.GITHUB_STEP_SUMMARY)
      fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '- '+name+' '+Math.round(category.score*100)+'/100\n');
  }
  if (lhr.categories.performance.score < 0.8 || lhr.categories.accessibility.score < 0.9)
    process.exitCode = 1;
} finally {
  await chrome.kill();
  await server.close();
}
