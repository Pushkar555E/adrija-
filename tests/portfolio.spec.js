import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
test('main routes, mobile layout and keyboard search', async ({ page }) => {
  test.setTimeout(120000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const url of [
      '/',
      '/pages/recruiter.html',
      '/pages/workspace.html',
      '/pages/lab.html',
      '/pages/contact.html',
    ]) {
      expect((await page.goto(url, { waitUntil: 'domcontentloaded' })).ok()).toBeTruthy();
      await expect(page.locator('.find-trigger')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        url + ' width ' + width,
      ).toBeLessThanOrEqual(1);
    }
  }
  await page.keyboard.press('Control+k');
  await page.locator('.finder input').fill('recruiter');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/recruiter.html/);
  expect(errors).toEqual([]);
});
test('no critical accessibility failures', async ({ page }) => {
  test.setTimeout(90000);
  mkdirSync('reports', { recursive: true });
  for (const path of ['index', 'pages/workspace', 'pages/recruiter', 'pages/lab', 'pages/contact']) {
    await page.goto('/' + path + '.html');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForSelector('.find-trigger');
    const { violations } = await new AxeBuilder({ page }).analyze();
    writeFileSync('reports/' + path.split('/').pop() + '.json', JSON.stringify(violations));
    expect.soft(violations.filter((v) => v.impact === 'critical').map((v) => v.id)).toEqual([]);
  }
});
test('form retry and success without sending mail', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  let requests = 0;
  await page.route('https://formspree.io/**', (r) =>
    r.fulfill({
      status: ++requests === 1 ? 422 : 200,
      json: { ok: requests === 2 },
      headers: { 'Access-Control-Allow-Origin': '*' },
    }),
  );
  await page.goto('/pages/contact.html');
  for (const [id, value] of Object.entries({
    name: 'QA',
    email: 'test@example.com',
    subject: 'Test',
    msg: 'Local test',
  }))
    await page.fill('#cf-' + id, value);
  await page.click('#contact-submit');
  await expect(page.locator('#formSuccess')).toContainText('confirm delivery');
  await expect(page.locator('#cf-msg')).toHaveValue('Local test');
  await page.click('#contact-submit');
  await expect(page.locator('#formSuccess.sent')).toBeVisible();
  expect(requests).toEqual(2);
});
