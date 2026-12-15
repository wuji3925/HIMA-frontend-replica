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
      await click('.vehicle-option:last-child');
      assert.equal(await p.innerText('.range strong'), '420');
      await click('.garage-trigger');
      assert.match(await p.innerText('.vehicle-option:first-child'), /默认/);
      await click('.vehicle-option:last-child');
      assert.equal(await p.innerText('.range strong'), '303');
      await click('[data-main=service]');
      await click('.book-service');
      await click('.booking button');
      await click('.booking-close');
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
