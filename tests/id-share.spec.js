import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';

const profile = JSON.parse(readFileSync('content/profile.json','utf8'));
const site = 'https://' + profile.host + '.vercel.app/';
const name = profile.name.replaceAll(' ', '-') + '-ID.png';
function checkQR(bytes) {
  const { width, height, data } = PNG.sync.read(bytes);
  expect(jsQR(new Uint8ClampedArray(data), width, height)?.data).toBe(site);
}
test.use({permissions:['clipboard-read','clipboard-write'], isMobile:true, hasTouch:true,viewport:{width:320,height:760}});

test('mobile download, QR and copy links', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator,'share',{value:undefined}));
  await page.goto('/pages/lab.html');
  await page.locator('.credential').first().waitFor();
  const actions = page.locator('.id-actions');
  await actions.scrollIntoViewIfNeeded();
  await expect(actions.locator(':scope > *')).toHaveCount(3);
  for (const control of await actions.locator(':scope > *').all()) {
    const box = await control.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(320);
  }
  await page.locator('.id-tools').screenshot({path:'reports/share-mobile.png'});
  const pending = page.waitForEvent('download');
  await actions.locator('a').tap();
  const download = await pending;
  expect(download.suggestedFilename()).toBe(name);
  checkQR(readFileSync(await download.path()));
  await page.locator('#show-qr').tap();
  const dialog = page.locator('.id-dialog');
  await expect(dialog).toBeVisible();
  await dialog.screenshot({path:'reports/qr-mobile.png'});
  checkQR(await dialog.locator('img').screenshot());
  await dialog.locator('#copy-site').tap();
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(site);
  await dialog.locator('form button').tap();
  await page.locator('#share-id').tap();
  await dialog.locator('#copy-card').tap();
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(site + name);
});

test('native file sharing', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperties(navigator,{
      canShare:{value:({files})=>window.readyToShare=files[0].size>0},
      share:{value:({files})=>window.shared=files[0].name}
    });
  });
  await page.goto('/pages/lab.html');
  await page.waitForFunction(()=>window.readyToShare);
  await page.locator('#share-id').tap();
  expect(await page.evaluate(()=>window.shared)).toBe(name);
});
