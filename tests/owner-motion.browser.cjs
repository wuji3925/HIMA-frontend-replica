const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  assert = require('node:assert/strict');
(async () => {
  const b = await pw[process.env.ENGINE || 'chromium'].launch();
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, reducedMotion: 'no-preference' });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(5500);
    await p.goto(
      (process.env.ROOT || 'http://127.0.0.1:4188/') + 'os7.html?os=harmony&model=pura70&page=service&motion=full',
    );
    await p.evaluate(() => {
      window.transitions = [];
      document.addEventListener('animationstart', (e) => window.transitions.push(e.animationName));
    });
    await p.click('.charging-actions button:nth-child(2)');
    const go = (k) => p.click('.journey:not([hidden]) [data-go="' + k + '"]:visible');
    const drag = async (selector, dx, dy) => {
      const { x, y, width, height } = await p.locator(selector).boundingBox();
      await p.mouse.move(x + width * 0.5, y + height * 0.5);
      await p.mouse.down();
      await p.mouse.move(x + width * 0.5 + dx, y + height * 0.5 + dy, { steps: 12 });
      await p.mouse.up();
    };
    await go('zoom:1');
    await drag('.cp-map', -22, 18);
    const shift = await p.locator('.cp-map').evaluate((e) => e.style.getPropertyValue('--cp-x'));
    assert.notEqual(shift, '0px');
    await drag('.cp-grab', 0, -135);
    await p.waitForSelector('.cp-drawer[data-expanded=true]');
    await go('sorting');
    await go('sortBy:1');
    await p.waitForSelector('.j-leaving', { state: 'detached' });
    assert.equal(await p.locator('.cp-map').evaluate((e) => e.style.getPropertyValue('--cp-x')), shift);
    await go('destination');
    await p.fill('.cp-input', '万科城');
    await go('station');
    await go('tab:plugs');
    await go('tariff');
    await p.keyboard.press('Escape');
    await p.waitForSelector('[data-journey=plugs]:not([hidden])');
    await p.waitForSelector('.j-leaving', { state: 'detached' });
    const transitions = await p.evaluate(() => [...new Set(window.transitions)]);
    for (const name of ['cp-forward', 'cp-sheet', 'cp-back', 'cp-tab'])
      assert(transitions.includes(name), transitions);
    assert.deepEqual(errors, []);
    console.log('PASS', transitions, shift);
  } finally {
    await b.close();
  }
})();
