import { test, expect } from '@playwright/test';

test('mobile homepage shows content immediately and restores preferences', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem('adrija-theme', 'dark');
    localStorage.setItem('motion', 'minimal');
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'minimal');
  await expect(page.locator('.startup-mark')).toBeHidden();
  await expect(page.locator('h1')).toBeInViewport();
  await page.evaluate(() => document.fonts.ready);
  const fonts = await page.evaluate(() => performance.getEntriesByType('resource')
    .filter(entry => entry.name.endsWith('.woff2')).map(entry => entry.name));
  expect(fonts).toHaveLength(1);
  await page.screenshot({path:'reports/startup.png'});
  const previews = page.locator('img[data-preview]');
  await expect(previews).toHaveCount(2);
  await expect(previews.last()).toHaveAttribute('src', /^data:/);
  for (const preview of await previews.all()) {
    await preview.scrollIntoViewIfNeeded();
    await expect(preview).toHaveAttribute('src', /^\/project-images\//);
    await preview.evaluate(image => image.decode());
  }
});
