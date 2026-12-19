const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  assert = require('node:assert/strict');
(async () => {
  const b = await pw[process.env.ENGINE || 'chromium'].launch(),
    p = await b.newPage();
  try {
    p.setDefaultTimeout(6000);
    let base = process.env.ROOT || 'http://127.0.0.1:4188/',
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    for (let file of ['index.html', 'os7.html']) {
      await p.goto(base + file + '?page=service&v=owner15');
      let click = (s) => p.locator(s).first().click();
      await click('[data-main=car]');
      if (file === 'index.html') {
        await click('[data-now]');
        await p.locator('.car-page.car-ready').waitFor();
      }
      await click('.garage-trigger');
      await click('.vehicle-option:nth-child(2)');
      assert.equal(await p.innerText('.range strong'), '--','D19-E621 offline car has no measured range');
      assert.equal(await p.innerText('.range p'), '电量 --');
      assert.equal(await p.textContent('.compact-alert'), '3项');
      assert.match(await p.getAttribute('.car-model>img','src'),/m8-ultra-offline/);
      await click('.garage-trigger');
      assert.match(await p.innerText('.vehicle-option:first-child'), /默认/);
      await click('.vehicle-option:nth-child(2)');
      assert.equal(await p.innerText('.range strong'), '303');
      await click('[data-main=service]');
      await click('.book-service');
      const go = (action) => click('.journey:not([hidden]) [data-go="' + action + '"]');
      const at = (id) => p.locator('[data-journey="' + id + '"]:not([hidden])').waitFor();
      const back = async (id) => {
        await click('.journey:not([hidden]) [data-route-back]');
        if (id) await at(id);
        else await p.waitForFunction(() => !HimaRoutes.active());
      };
      await at('booking');
      await go('kind:1');
      await go('date');
      assert(await p.isDisabled('[data-go="slot:29"]'));
      await go('slot:33');
      await go('day:16');
      assert.equal(await p.locator('[data-go^="slot:"][aria-pressed=true]').count(), 0);
      await go('slot:29');
      await go('continue');
      await at('contact');
      await go('check');
      assert.match(await p.innerText('.j-message'), /姓名/);
      await p.fill('.j-body [type=text]', '示例');
      await p.fill('.j-body [type=tel]', '13000000000');
      await go('check');
      if (file === 'index.html') assert.match(await p.innerText('.j-message'), /未提交/);
      else {
        const dialog = p.locator('.rx-sheet');
        assert.match(await dialog.innerText(), /仅保存本地演示记录/);
        await dialog.getByRole('button', {name:'取消',exact:true}).click();
        await dialog.waitFor({state:'hidden'});
        await at('contact');
      }
      await back('date');
      assert.equal(await p.getAttribute('[data-go="slot:29"]', 'aria-pressed'), 'true');
      await back('booking');
      assert.equal(await p.getAttribute('[data-go="kind:1"]', 'aria-pressed'), 'true');
      await back();
      await click('.maintenance>div');
      await at('parts');
      await back();
      await click('[data-main=car]');
      await click('.garage-trigger');
      await click('.vehicle-option:last-child');
      await click('.door-pill');
      await go('tab:tires');
      assert.equal(await p.locator('.j-tires .warn').count(), 4);
      await go('tab:alerts');
      await back();
      await click('.climate header span');
      await go('tab:seat');
      assert.equal(await p.locator('.j-seats button').count(), 8);
      await back();
      await click('.info-stack section:last-child');
      await at('battery');
      await back();
      await click('[data-main=mine]');
      await click('.shortcuts button:nth-child(2)');
      await go('chargeOrders');
      await go('bill');
      await at('bill');
      assert.match(await p.innerText('[data-journey=bill]'), /25.44/);
      await back('chargeOrders');
      await back('orders');
      await back();
      if (file === 'os7.html') {
        await p.setViewportSize({ width: 390, height: 844 });
        await p.waitForTimeout(320);
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      console.log(file, errors);
      assert.deepEqual(errors, []);
    }
  } finally {
    await b.close();
  }
})();
