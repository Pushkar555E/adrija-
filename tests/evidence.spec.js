import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

const profile = JSON.parse(readFileSync('content/profile.json','utf8'));
for (const width of [320,390,768,1280]) {
  test('Skills explorer at ' + width, async ({browser, baseURL}) => {
    const mobile = width < 900;
    const page = await browser.newPage({
      baseURL, isMobile:mobile, hasTouch:mobile, viewport:{width,height:820},
      permissions:['clipboard-read','clipboard-write'],
      reducedMotion:width === 320 ? 'reduce' : 'no-preference',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const activate = button => mobile ? button.tap() : button.click();
    await page.goto('/pages/skills.html');
    await page.evaluate(() => document.fonts.ready);
    const panel = page.locator('#evidence');
    const options = panel.locator('#proof-options button');
    await expect(options).toHaveCount(4);
    await panel.screenshot({path:'reports/skills-'+width+'.png',animations:'disabled'});
    const destinations = new Set();
    for (const button of await options.all()) {
      await activate(button);
      await expect(button).toHaveAttribute('aria-pressed','true');
      for (const link of await panel.locator('.proof-path a').all()) {
        const href = await link.getAttribute('href');
        expect(href.startsWith(profile.profile + '/badges/')).toBe(true);
        destinations.add(href);
      }
      expect(await panel.evaluate(el => el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      expect(await panel.locator('button,a').evaluateAll(nodes =>
        nodes.every(node=>node.getBoundingClientRect().height >= 44))).toBe(true);
    }
    expect(destinations.size).toBe(11);
    const current = await panel.locator('h3').innerText();
    await activate(panel.locator('#proof-copy'));
    await expect(panel.locator('#proof-copy')).toHaveText('Copied ✓');
    const url = await page.evaluate(()=>navigator.clipboard.readText());
    await page.goto(url);
    await expect(panel.locator('h3')).toHaveText(current);
    await expect(panel).toBeInViewport();
    expect(errors).toEqual([]);
    await page.close();
  });
}

test('mobile manual copy and destination link', async ({browser, baseURL}) => {
  const page = await browser.newPage({
    baseURL, isMobile:true, hasTouch:true, viewport:{width:320,height:640},
  });
  await page.addInitScript(() => Object.defineProperty(navigator,'clipboard',{value:undefined}));
  await page.goto('/pages/skills.html?skill=unknown#evidence');
  await page.tap('#proof-copy');
  await expect(page.locator('#proof-url')).toHaveValue(new URL('/pages/skills.html?skill=ai#evidence',baseURL).href);
  await page.tap('.proof-detail a');
  await expect(page).toHaveURL(new URL('/pages/lab.html#threshold',baseURL).href);
  await expect(page.locator('#threshold')).toBeVisible();
  await page.close();
});
