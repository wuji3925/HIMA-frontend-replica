const pw = require(process.env.PLAYWRIGHT_CORE),
  assert = require('node:assert/strict');
(async () => {
  const b = await pw[process.env.ENGINE || 'chromium'].launch();
  try {
    const p = await b.newPage({ viewport: { width: 1550, height: 1000 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(String(e)));
    p.setDefaultTimeout(4500);
    await p.goto(
      (process.env.ROOT || 'http://127.0.0.1:4188/') + 'os7.html?page=service&os=harmony&model=xt&inspect=false',
    );
    const click = (s) => p.locator(s).first().click(),
      go = (a) => click('.journey:not([hidden]) [data-go="' + a + '"]');
    const at = (id) => p.locator('[data-journey="' + id + '"]:not([hidden])').waitFor();
    const reset = async () => {
      await p.evaluate(() => history.go(-history.state.himaDepth));
      await p.waitForFunction(() => !HimaRoutes.active());
    };
    const service = (n) => click('.service-grid button:has-text("' + n + '")');
    await service('预约试驾');
    await p.fill('[type=tel]', '13000000000');
    await go('models');
    await at('models');
    assert(await p.locator('[data-journey=drive]').isVisible());
    await go('seriesR:2');
    await go('model:1');
    await at('drive');
    assert.equal(await p.inputValue('[type=tel]'), '13000000000');
    await go('nearby');
    await go('pick:1');
    await at('drive');
    await reset();
    await service('智选购车');
    await go('show:1');
    await go('show:2');
    await go('edition');
    await go('config');
    await go('color:1');
    await go('configTab:1');
    await go('wheel:1');
    await go('price');
    assert.match(await p.innerText('[data-journey=price]'), /419,800/);
    await reset();
    await click('.charging-actions button:nth-child(2)');
    await go('station');
    await go('tariff');
    await at('tariff');
    await reset();
    await click('.book-service');
    await go('date');
    await click('#inspect');
    await p.locator('[data-go="slot:33"]').hover();
    await p.waitForFunction(() => document.getElementById('observed').textContent.includes('1418'));
    assert.match(await p.innerText('#selector'), /journey.schedule/);
    console.log('PASS', await p.innerText('#observed'), await p.innerText('#selector'));
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
