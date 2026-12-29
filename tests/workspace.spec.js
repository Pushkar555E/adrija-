import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const profile = JSON.parse(readFileSync('content/profile.json', 'utf8'));
test('mobile workspace and offline navigation', async ({ page, context }) => {
  test.setTimeout(90000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/pages/workspace.html');
  await expect(page.locator('#match')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'reports/workspace-mobile.png' });
  if (profile.first === 'Adrija') {
    await page.locator('.planet').last().click();
    await expect(page.locator('.planet-info')).toContainText('Projects');
    await page.locator('#catalog button').nth(1).click();
    await expect(page.locator('#chain li')).toHaveCount(4);
    await page.click('#query');
    await expect(page.locator('#output table')).toBeVisible({ timeout: 18000 });
  } else {
    await page.getByRole('button', { name: /Terminal/ }).click();
    await page.fill('.os-window input', 'google');
    await page.press('.os-window input', 'Enter');
    await expect(page.locator('.os-window output')).toContainText('Google');
    await page.click('.w-bar button');
    await page.selectOption('#algorithm', { index: 1 });
    await page.click('#next');
    await expect(page.locator('#step')).toContainText('2 /');
  }
  await page.fill('#job', 'JavaScript and Swift');
  await page.click('#analyze');
  await expect(page.locator('#matches')).toContainText('No published evidence');
  await expect(page.locator('#tailored')).toContainText(profile.name);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#tailored')).toBeVisible();
  await page.emulateMedia({ media: 'screen' });
  await page.selectOption('#language', 'hi-IN');
  await page.locator('#topics button').first().click();
  await expect(page.locator('.turn a').first()).toBeVisible();
  await page.getByRole('button', { name: 'Minimal' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'minimal');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 25000 });
  await context.setOffline(true);
  try {
    await page.goto('/pages/recruiter.html', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toHaveText(profile.name);
  } finally {
    await context.setOffline(false);
  }
  expect(errors).toEqual([]);
});
