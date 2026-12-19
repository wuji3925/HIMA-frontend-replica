// Click real entry points. Use ROOT=https://.../ or serve the checkout locally.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  assert = require('node:assert/strict');
const root = process.env.ROOT || 'http://127.0.0.1:4188/';
const car = {
  数字车钥匙: 'key',
  遥控泊车: 'parkingRemote',
  泊车代驾辅助: 'valet',
  哨兵模式: 'sentry',
  智慧场景: 'sceneConsent',
  一键备车: 'prepare',
  冷暖箱: 'cooler',
  车辆状态: 'status',
  行车报告: 'report',
  充电统计: 'stats',
  车辆软件版本: 'version',
};
const service = {
  扫码充电: 'scan',
  最优站点: 'stationMap',
  我的充电: 'charging',
  ETC服务: 'etc',
  预约服务: 'booking',
  道路救援: 'rescue',
  车险: 'insurance',
  预约试驾: 'drive',
  体验中心: 'stores',
  智选购车: 'showroom',
  金融试算器: 'finance',
  我的家充桩: 'home',
  置换服务: 'swap',
  尊出行: 'travelConsent',
  软件: 'serviceSoftware',
  车主指南: 'manual',
};
async function check(browser, file) {
  const page = await browser.newPage({ viewport: { width: 1550, height: 1040 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(3200);
  const errors = [],
    log = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let current = '';
  try {
    await page.goto(root + file);
    const click = async (s) => {
      current = s;
      await page.locator(s).first().click();
    };
    const active = '.journey:not([hidden])';
    const go = (a) => click(active + ' [data-go="' + a + '"]');
    const back = async () => {
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !HimaRoutes.active());
    };
    const opened = async (id) => {
      await page.locator(active).waitFor();
      const actual = await page.locator(active).getAttribute('data-journey');
      assert.equal(actual, id, current);
      log.push(id);
    };
    const visit = async (s, id) => {
      // Each visit writes two history entries. Space separate user actions on WebKit.
      if (process.env.ENGINE === 'webkit') await page.waitForTimeout(225);
      await click(s);
      await opened(id);
      await back();
    };
    const buttons = async (selector, map) => {
      const names = await page
        .locator(selector + ':visible')
        .evaluateAll((bs) => bs.map((b) => b.querySelector('span').firstChild.textContent));
      for (const name of names) {
        assert(map[name], name);
        await visit(selector + ':has-text("' + name + '")', map[name]);
      }
    };
    await click('[data-main=car]');
    if (file.startsWith('index')) {
      await click('[data-now]');
      await page.locator('.car-ready').waitFor();
    }
    await visit('.car-page [aria-label=消息]', 'messages');
    await buttons('.car-page .settings-item', car);
    for (const [s, id] of [
      ['.door-pill', 'status'],
      ['.range', 'battery'],
      ['.charge-pill', 'stationMap'],
      ['.climate header span', 'air'],
      ['.info-stack section:first-child', 'location'],
      ['.info-stack section:last-child', 'battery'],
      ['.car-caption', 'adsInfo'],
      ['.car-more img:first-child', 'showroom'],
      ['.car-more img:last-child', 'stationMap'],
      ['.car-more .invite-card', 'invite'],
    ])
      await visit(s, id);
    for (const el of await page.locator('.control-rail button:not([hidden]),.climate button').all()) {
      await el.click();
      assert.match(await page.locator('#toast').innerText(), /不在线/);
    }
    const lock = page.locator('.control-rail button').first();
    await lock.scrollIntoViewIfNeeded();
    await lock.hover();
    await page.mouse.down();
    await page.waitForSelector('[data-journey=controls]');
    await page.mouse.up();
    await opened('controls');
    await back();
    await click('.garage-trigger');
    await click('.vehicle-option:last-child');
    await buttons('.car-page .settings-item', car);
    await click('[data-main=service]');
    await visit('.service-page [aria-label=消息]', 'messages');
    await visit('.charging-card>img', 'guideArticle');
    await buttons('.service-grid button', service);
    await buttons('.charging-actions button', service);
    await visit('.service-content .section-title:has(+ .maintenance) .more', 'parts');
    await visit('.service-content .section-title:has(+ .store) .more', 'stores');
    await visit('.maintenance>div:first-child', 'parts');
    await visit('.book-service', 'booking');
    await visit('.store strong', 'stores');
    await click('.charging-actions button:nth-child(2)');
    await go('filters');
    await go('tag:积分充电');
    await go('applyTags');
    await opened('stationMap');
    await go('nearStation');
    await go('parking');
    await opened('parking');
    await go('back');
    await opened('nearStation');
    await click(active + ' [data-route-back]');
    await opened('stationMap');
    assert.equal(await page.locator('[data-go="quickFilter:积分充电"]').getAttribute('aria-pressed'), 'true');
    await go('station');
    await go('tab:plugs');
    await go('tariff');
    await opened('tariff');
    await page.evaluate(() => history.go(-history.state.himaDepth));
    await page.waitForFunction(() => !HimaRoutes.active());
    await click('.charging-actions button:last-child');
    await go('chargeOrders');
    await go('bill');
    await opened('bill');
    await go('invoices');
    await go('invoiceHistory');
    await opened('invoiceHistory');
    assert.deepEqual(errors, []);
    console.log(file, log.length, 'PASS', new Set(log).size);
  } catch (e) {
    console.error(file, current, log.length, e.message.slice(0, 750), errors);
    process.exitCode = 1;
  } finally {
    await page.close();
  }
}
(async () => {
  const b = await pw[process.env.ENGINE || 'chromium'].launch();
  try {
    await Promise.all(
      [
        'index.html',
        'os7.html?os=harmony&model=xt',
        'os7.html?os=ios&model=iphone',
        'os7.html?os=android&model=phone',
      ].map((f) => check(b, f)),
    );
  } finally {
    await b.close();
  }
})();
