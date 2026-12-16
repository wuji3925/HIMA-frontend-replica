// Verify the same live business state through the actual workbench controls, including Pages subpaths.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium',
  root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/business';
(async () => {
  const browser = await pw[engine].launch(
    process.env.TEST_PROXY ? { proxy: { server: process.env.TEST_PROXY } } : {},
  );
  try {
    const p = await browser.newPage({ viewport: { width: 1480, height: 1000 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 6500);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    p.on('request', (r) => {
      if (r.method() !== 'GET') errors.push(r.method());
    });
    const active = p.locator('.rx-route:not([hidden])');
    const button = (name) => active.getByRole('button', { name, exact: true }).click();
    const modal = (name) => p.locator('.rx-sheet').getByRole('button', { name, exact: true }).click();
    const at = (id) =>
      p.waitForFunction(
        (id) => window.HimaReplica?.route() === id && window.HimaBench?.snapshot().record?.pageId === id,
        id,
      );
    const task = async (id, actual = id) => {
      await p.click('[data-task="' + id + '"]');
      await at(actual);
    };
    const platform = async (os, model) => {
      const before = await p.evaluate(() => [HimaReplica.route(), HimaReplica.depth(), HimaBench.snapshot().sheet]);
      await p.click('[data-os="' + os + '"]');
      if (model) await p.selectOption('#device', model);
      assert.deepEqual(
        await p.evaluate(() => [HimaReplica.route(), HimaReplica.depth(), HimaBench.snapshot().sheet]),
        before,
      );
      assert.equal(await p.evaluate(() => BenchHost.cfg.os), os);
    };
    const download = async (ext, kind='sheet') => {
      const [d] = await Promise.all([
        p.waitForEvent('download'),
        p.click(ext === 'md' ? '#exportMd' : '#exportSpec'),
      ]);
      const file = out + '/' + engine + '-' + kind + '.' + ext;
      await d.saveAs(file);
      return fs.readFileSync(file, 'utf8');
    };
    await p.goto(root + 'os7.html?page=car&motion=reduce');
    await p.click('#businessMode');
    await at('car');
    await task('search');
    await active.getByRole('searchbox').fill('ETC');
    await platform('ios', 'iphone');
    assert.equal(await active.getByRole('searchbox').inputValue(), 'ETC');
    await active.getByRole('searchbox').press('Enter');
    await active.locator('[data-product=etc-m]').click();
    await at('product');
    await button('立即购买');
    await p.locator('.rx-sheet').waitFor();
    await platform('android', 'fold7');
    await p.locator('details:has(#fold) summary').click();
    await p.selectOption('#fold', 'book');
    assert.equal(await p.evaluate(() => BenchHost.layout().activePane.width), 352);
    await p.click('#inspect');
    await p.locator('.rx-quantity').click();
    await p.waitForFunction(() => document.querySelector('#selector').textContent.includes('business.quantity'));
    await platform('harmony', 'xt');
    const spec = JSON.parse(await download('json'));
    assert.equal(spec.selected.ruleId, 'business.quantity');
    assert.equal(spec.platform, 'harmony');
    assert.equal(spec.mode, 'business');
    assert(spec.rules.some((r) => r.active && r.id === 'business.sheet'));
    assert.match(await download('md'), /business.quantity/);
    await p.click('#inspect');
    await modal('确定');
    await button('提交体验订单');
    await platform('ios', 'duo');
    await button('确认体验支付');
    await button('查看订单');
    assert.equal(await p.evaluate(() => HimaReplica.snapshot().orders[0].status), 'completed');
    console.log('checkout, sheet inspection, exports passed');
    await task('booking-form');
    await active.locator('[name=city]').selectOption('深圳');
    await active.locator('[name=store]').selectOption({ index: 1 });
    const date = active.locator('[name=date]');
    await date.fill(await date.getAttribute('min'));
    await active.locator('[name=time]').selectOption('14:00–15:00');
    await active.getByRole('checkbox').check();
    await platform('android', 'fold7');
    await p.selectOption('#fold', 'book');
    await p.click('#bigText');
    await p.click('#rawView');
    await p.click('#targetView');
    await p.click('#lockState');
    assert.equal(await active.locator('[name=store]').inputValue(), '深圳鸿蒙智行体验中心');
    assert(await active.getByRole('checkbox').isChecked());
    await button('确认体验预约');
    await button('查看预约');
    await button('取消预约');
    await platform('harmony', 'pura70');
    await modal('确定');
    assert.equal(await p.evaluate(() => HimaReplica.snapshot().bookings[0].status), 'cancelled');
    console.log('booking, compare and cancellation passed');
    await task('stations');
    await active.locator('[data-do="sort:1"]').click();
    await active.locator('[data-station]').first().click();
    await at('station');
    await active.locator('[data-gun="02"]').click();
    await platform('ios', 'iphone');
    await p.click('#broad');
    await p.click('#slim');
    assert.equal(await active.locator('[data-gun].selected').getAttribute('data-gun'), '02');
    await button('开始体验充电');
    await at('charging');
    const token = await p.evaluate(() => HimaReplica.snapshot().activeCharge.id);
    await platform('android', 'fold7');
    await p.waitForFunction(() => HimaReplica.snapshot().activeCharge?.kwh > 0);
    assert.equal(await p.evaluate(() => HimaReplica.snapshot().activeCharge.id), token);
    await button('结束充电');
    await modal('确定');
    await button('查看充电记录');
    assert.equal(await p.evaluate(() => HimaReplica.snapshot().charges[0].gun), '02');
    console.log('station selection and charging passed');
    await task('article');
    await button('说点什么…');
    const comment = p.getByRole('textbox', { name: '评论内容' });
    await comment.fill('qa-draft-22');
    await p.check('#ime');
    await platform('harmony', 'xt');
    assert.equal(await comment.inputValue(), 'qa-draft-22');
    assert(!p.url().includes('qa-draft-22'));
    assert(!(await download('json','comment')).includes('qa-draft-22'));
    await p.click('#flowBack');
    await p.locator('#keyboard').waitFor({ state: 'hidden' });
    assert(await comment.isVisible());
    await modal('保存本地评论');
    await p.click('#flowBack');
    await at('discover');
    await p.click('#jump [data-page=select]');
    await p.locator('.select-page [data-replica-product=charger]').first().click();
    await button('立即购买');
    await modal('增加数量');
    await platform('ios', 'iphone');
    assert.equal(await p.locator('.rx-stepper output').textContent(), '2');
    await p.keyboard.press('Escape');
    await at('product');
    await active.locator('.rx-back').click();
    await at('select');
    assert.equal(await p.evaluate(() => BenchHost.cfg.os), 'ios');
    assert.deepEqual(errors, []);
    console.log('PASS', engine, root, 'draft, keyboard, quantity and back stack');
  } finally {
    await browser.close();
  }
})();
