import { test, expect } from '@playwright/test';

for (const width of [320, 390, 768, 1280]) {
  test('Interactive alert threshold at ' + width, async ({ browser, baseURL }) => {
    const mobile = width < 900;
    const page = await browser.newPage({
      baseURL, viewport: { width, height: 820 }, isMobile: mobile, hasTouch: mobile,
      reducedMotion: width === 320 ? 'reduce' : 'no-preference',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const activate = selector => mobile ? page.tap(selector) : page.click(selector);
    await page.goto('/pages/lab.html');
    await page.evaluate(() => document.fonts.ready);
    await activate('a[href="#threshold"]');
    const demo = page.locator('.experiment');
    expect(await demo.locator('[id]').evaluateAll(nodes => nodes.every(node =>
      document.querySelectorAll('#' + CSS.escape(node.id)).length === 1))).toBe(true);
    await expect(demo).toBeInViewport();
    await expect(demo.locator('input').first()).toBeVisible();
    await demo.screenshot({path:'reports/demo-' + width + '.png', animations:'disabled'});
    expect(await demo.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    expect(await demo.locator('button,input').evaluateAll(nodes =>
      nodes.every(node => node.getBoundingClientRect().height >= 44))).toBeTruthy();
    const metrics = page.locator('#accuracy');
    await expect(metrics).toContainText('Precision 73% · Recall 67%');
    await activate('#sensitive');
    await expect(metrics).toContainText('Recall 100%');
    await activate('#strict');
    await expect(metrics).toContainText('0 false alerts');
    await page.press('#score', 'End');
    await expect(metrics).toContainText('undefined without alerts');
    await page.press('#score', 'Home');
    await expect(page.locator('.event-line .sent')).toHaveCount(24);
    await activate('#restore');
    await expect(page.locator('#alerts')).toHaveText('11');
    expect(errors).toEqual([]);
    await page.close();
  });
}
