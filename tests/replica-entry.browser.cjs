// ROOT must include the project path and a trailing slash, including on GitHub Pages.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const engine = process.env.ENGINE || 'chromium';
(async () => {
  const browser = await pw[engine].launch(
    process.env.TEST_PROXY ? { proxy: { server: process.env.TEST_PROXY } } : {},
  );
  try {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const errors = [];
    context.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });
    context.on('page', (p) => p.on('pageerror', (e) => errors.push(e.message)));
    const page = await context.newPage();
    await page.goto(root + 'os7.html?page=discover&channel=2');
    const link = page.locator('#replicaLink');
    for (const width of [320, 390, 800, 801, 1024, 1051, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const bar = page.locator('.studio-bar');
      assert(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth), 'header overflow ' + width);
      assert(await bar.evaluate((el) => el.querySelector('#copyLink').offsetTop === el.querySelector('#exportSpec').offsetTop), 'wrapped export ' + width);
      for (const a of await bar.getByRole('link', { includeHidden: true }).all()) {
        assert(await a.isVisible(), 'hidden link ' + width);
        assert(await a.evaluate((el) => el.offsetHeight <= 46), 'wrapped link ' + width);
      }
      if (process.env.SHOTS) await bar.screenshot({ path: 'output/playwright/entry-' + engine + width + '.png' });
    }
    for (const [width, domain] of [[1440, 'discover'], [390, 'service']]) {
      await page.setViewportSize({ width, height: 900 });
      if (domain === 'service') await page.goto(root + 'os7.html?sample=manual&os=harmony&model=xt');
      const [demo] = await Promise.all([context.waitForEvent('page'), link.click()]);
      await demo.waitForFunction(() => !!window.HimaReplica);
      assert.equal(await demo.evaluate(() => HimaReplica.route()), domain);
      const u = new URL(demo.url());
      assert.equal(u.pathname, new URL('replica.html', root).pathname);
      assert(!u.searchParams.has('sample') && !u.searchParams.has('model'));
      if (domain === 'discover') {
        assert.equal(u.searchParams.get('channel'), '2');
        await demo.locator('[data-journey=shopping]').click();
        await demo.getByRole('searchbox').waitFor();
      }
      await demo.close();
    }
    await page.goto(root + 'replica.html?page=car&scenario=garage&route=garage-list');
    const order = page.locator('[data-garage-code]').first();
    await order.click();
    await page.waitForFunction(() => HimaReplica.route() === 'car');
    await page.goto(root + 'replica.html?page=select&route=product&item=charger');
    await page.getByRole('button', { name: '立即购买', exact: true }).click();
    await page.locator('.rx-sheet-product').waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS', engine, root, 'header, two entry points, garage, product');
  } finally {
    await browser.close();
  }
})();
