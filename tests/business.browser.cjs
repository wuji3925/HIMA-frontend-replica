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
    p.on('pageerror', (e) => {
      console.error(e.message, e.stack);
      errors.push(e.message);
    });
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.status(), r.url()]);
    });
    p.on('request', (r) => {
      if (r.method() !== 'GET') errors.push(r.method());
    });
    const active = p.locator('.rx-route:not([hidden])');
    const captured = p.locator('.replica-route:not([hidden])');
    const go = (action) =>
      captured
        .locator('[data-go="' + action + '"]')
        .first()
        .click();
    const tab = (page) => p.click('#jump [data-page=' + page + ']');
    const toggle = async () => {
      await p.click('#rawView');
      assert.equal(await p.evaluate(() => HimaBench.snapshot().rendered), '原版复刻');
      assert.equal(await p.evaluate(() => document.querySelector('#screen').clientWidth), 392);
      await p.click('#targetView');
    };
    const button = (name) => active.getByRole('button', { name, exact: true }).click();
    const modal = (name) => p.locator('.rx-sheet').getByRole('button', { name, exact: true }).click();
    const at = (id) => p.waitForFunction((id) => window.HimaBench?.snapshot().record?.pageId === id, id);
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
    const download = async (ext, kind = 'sheet') => {
      const [d] = await Promise.all([
        p.waitForEvent('download'),
        p.click(ext === 'md' ? '#exportMd' : '#exportSpec'),
      ]);
      const file = out + '/' + engine + '-' + kind + '.' + ext;
      await d.saveAs(file);
      return fs.readFileSync(file, 'utf8');
    };
    await p.goto(root + 'os7.html?page=car&motion=reduce');
    assert.equal(await p.locator('#businessMode,#pagesMode').count(), 0);
    await at('car');
    await p.click('.climate header span');
    await at('air');
    await captured.locator('.j-row[data-go=offline]').first().click();
    await modal('确定');
    await active.locator('[data-state=online]').click();
    await active.locator('.rx-back').click();
    await at('air');
    await captured.locator('[data-temp="21"]').click();
    await captured.locator('.j-row[data-go=offline]').first().click();
    await platform('ios', 'iphone');
    await toggle();
    await modal('确定');
    assert.equal(await captured.locator('[data-temp].on').innerText(), '21.0');
    await captured.locator('[data-route-back]').click();
    await at('car');
    assert.equal(await p.locator('.temperature strong').textContent(), '21.0');
    await p.click('[data-main=service]');
    await at('service');
    await p.click('.book-service');
    await at('booking');
    await go('kind:1');
    await go('date');
    await go('day:16');
    await go('slot:29');
    await go('continue');
    await at('contact');
    await captured.locator('[type=text]').fill('QA');
    await captured.locator('[type=tel]').fill('13000000000');
    await captured.locator('textarea').fill('test-service-private');
    await p.click('#rawView');
    await captured.locator('textarea').fill('test-service-changed');
    await platform('android', 'fold7');
    await p.click('#targetView');
    assert.equal(await captured.locator('textarea').inputValue(), 'test-service-changed');
    assert(!(await download('json', 'contact')).includes('test-service-changed'));
    await go('check');
    await modal('确定');
    await at('booking');
    await toggle();
    assert.match(await active.innerText(), /机电/);
    assert.match(await active.innerText(), /14:30/);
    await active.locator('.rx-back').click();
    await at('contact');
    assert.equal(await captured.locator('textarea').inputValue(), 'test-service-changed');
    await tab('mine');
    await at('mine');
    await p.locator('.mine-page').getByText('我的订单', { exact: true }).first().click();
    await at('orders');
    await go('repairOrders');
    await captured.locator('[data-records] button').first().click();
    await at('booking');
    await button('取消预约');
    await modal('确定');
    await active.locator('.rx-back').click();
    await at('repairOrders');
    assert.match(await captured.locator('[data-records]').innerText(), /已取消/);
    console.log('car controls, service appointment and record read-back passed');
    await tab('car');
    await at('car');
    await task('search');
    await captured.getByRole('searchbox').fill('ETC');
    await platform('ios', 'iphone');
    assert.equal(await captured.getByRole('searchbox').inputValue(), 'ETC');
    await captured.getByRole('searchbox').press('Enter');
    await captured.locator('.replica-product-result').first().click();
    await at('product');
    await captured.locator('.replica-purchase button').click();
    await p.locator('.replica-spec').waitFor();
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
    assert(spec.rules.some((r) => r.active && r.id === 'shop.spec'));
    assert.match(await download('md'), /business.quantity/);
    await p.click('#inspect');
    await p.click('.replica-buy-confirm');
    await button('提交体验订单');
    await platform('ios', 'duo');
    await button('确认体验支付');
    await button('查看订单');
    assert.equal(await p.evaluate(() => HimaReplica.snapshot().orders[0].status), 'completed');
    console.log('checkout, sheet inspection, exports passed');
    await task('booking-form', 'drive');
    await captured.locator('[type=tel]').fill('13000000000');
    await platform('android', 'fold7');
    await p.selectOption('#fold', 'book');
    await p.click('#bigText');
    await toggle();
    assert.equal(await captured.locator('[type=tel]').inputValue(), '13000000000');
    await go('check');
    await modal('确定');
    await button('取消预约');
    await platform('harmony', 'pura70');
    await modal('确定');
    assert.equal(await p.evaluate(() => HimaReplica.snapshot().bookings[0].status), 'cancelled');
    console.log('drive, compare and cancellation passed');
    await tab('service');
    await at('service');
    await p.locator('.charging-actions').getByText('最优站点').click();
    await at('stationMap');
    await go('locate:1');
    await go('station');
    await at('station');
    await go('tab:plugs');
    await at('plugs');
    await go('scan');
    await at('scan');
    await go('stop');
    await p.locator('[data-gun="1194002"]').click();
    await platform('ios', 'iphone');
    await p.click('#broad');
    await p.click('#slim');
    await toggle();
    assert.equal(await p.locator('[data-gun].selected').getAttribute('data-gun'), '1194002');
    await modal('开始模拟充电');
    await at('charging');
    const token = await p.evaluate(() => HimaReplica.snapshot().activeCharge.id);
    await platform('android', 'fold7');
    await p.waitForFunction(() => HimaReplica.snapshot().activeCharge?.kwh > 0);
    assert.equal(await p.evaluate(() => HimaReplica.snapshot().activeCharge.id), token);
    await button('结束充电');
    await modal('确定');
    await button('查看充电记录');
    await at('chargeOrders');
    await captured.locator('[data-records] button').first().click();
    assert.match(await active.innerText(), /1194002/);
    assert.match(await active.innerText(), /万科城/);
    console.log('station selection, charging and bill passed');
    await task('article', 'arrow');
    await captured.locator('.replica-write').click();
    const comment = captured.locator('textarea');
    await comment.fill('qa-draft-23');
    await p.check('#ime');
    await platform('harmony', 'xt');
    await toggle();
    assert.equal(await comment.inputValue(), 'qa-draft-23');
    assert(!p.url().includes('qa-draft-23'));
    assert(!(await download('json', 'comment')).includes('qa-draft-23'));
    await p.click('#flowBack');
    await p.locator('#keyboard').waitFor({ state: 'hidden' });
    assert(await comment.isVisible());
    await captured.locator('[data-send]').click();
    assert.equal(await captured.locator('[data-local-comment] p').first().innerText(), 'qa-draft-23');
    await p.click('#flowBack');
    await at('discover');
    await tab('select');
    await at('select');
    await p.locator('.select-page [data-product-id=charger]').first().click();
    await captured.locator('.replica-purchase button').click();
    await p.locator('.rx-stepper [aria-label=增加数量]').click();
    await platform('ios', 'iphone');
    await toggle();
    assert.equal(await p.locator('.rx-stepper output').textContent(), '2');
    await p.keyboard.press('Escape');
    await at('product');
    await captured.locator('[data-route-back]').click();
    await at('select');
    assert.equal(await p.evaluate(() => BenchHost.cfg.os), 'ios');
    // The direct links from older shared sessions must open the same captured pages.
    await p.goto(root + 'os7.html?mode=business&page=car&route=climate&compare=original&motion=reduce');
    await at('air');
    assert.equal(await p.locator('.rx-route').count(), 0);
    await captured.locator('[data-temp="21.5"]').click();
    await p.click('#targetView');
    assert.equal(await captured.locator('[data-temp].on').innerText(), '21.5');
    await p.click('#flowBack');
    await at('car');
    await p.click('.garage-trigger');
    await p.locator('.vehicle-option').last().click();
    await toggle();
    assert.match(await p.locator('.garage-trigger').innerText(), /M6/);
    await p.locator('.car-page .settings-item').filter({ hasText: '一键备车' }).first().click();
    await at('prepare');
    await go('planCar');
    await captured.locator('[type=time]').fill('09:30');
    await captured.locator('[aria-label=计划名称]').fill('本地计划');
    await captured.locator('label.j-row:not(.plan-weekday) input').first().check();
    await toggle();
    await go('validatePlan');
    await modal('确定');
    await at('prepare');
    assert.match(await captured.locator('[data-records]').innerText(), /09:30/);
    await captured.locator('[data-records] button').click();
    await modal('确定');
    assert.equal(await captured.locator('[data-records]').count(), 0);
    await p.goto(root + 'os7.html?sample=showroom&stateId=m8&motion=reduce');
    await at('showroom');
    await captured.locator('[data-go=edition]').first().click();
    await at('edition');
    await go('config');
    await at('config');
    await go('color:1');
    await toggle();
    await captured.locator('.o-cost [data-go=stop]').click();
    await modal('确定');
    await at('purchase');
    await captured.locator('[data-records] button').click();
    await at('config');
    assert.equal(await captured.evaluate((el) => el.journeyState.color), 1);
    console.log('legacy route, per-car plan, saved configuration passed');
    assert.deepEqual(errors, []);
    console.log('PASS', engine, root, 'draft, keyboard, quantity and back stack');
  } finally {
    await browser.close();
  }
})();
