// Run from hima-web-demo. Reference frames and the contact sheet stay outside Pages.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const root = process.env.ROOT || 'http://127.0.0.1:4188/';
const dir = process.env.SHOTS;
const cases = [
  ['arrow', 'DET-01', '动态箭头寻车'],
  ['announcements', 1721, '官方公告'],
  ['noticeDetail', 1723, '积分公告'],
  ['comments', 1726, '公告评论'],
  ['post', 1759, 'R7 帖子'],
  ['empty', 1760, '帖子空评论'],
  ['guideArticle', 2476, '充电服务'],
  ['ota', 1744, 'OTA 说明'],
  ['showroom', 1900, '享界 V8'],
  ['M7', 1968, '问界 M7'],
  ['M8', 1970, '问界 M8'],
  ['legacy', 142, '历史版 M9'],
  ['m8Detail', 58, 'M8 产品详情'],
  ['edition', 1973, 'M8 版本'],
  ['series', 1908, '车型配置表'],
  ['compare', 1912, 'RX 参数'],
  ['config', 1986, '外观'],
  ['wheel', 1993, '轮毂'],
  ['price', 1997, '价格明细'],
];
(async () => {
  const browser = await pw[process.env.ENGINE || 'chromium'].launch();
  try {
    const errors = [];
    const p = await browser.newPage({ viewport: { width: 1610, height: 1040 }, reducedMotion: 'reduce' });
    p.on('pageerror', (e) => errors.push(e.stack));
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.setDefaultTimeout(6200);
    const route = p.locator('.journey:not([hidden])');
    const go = (a) =>
      route
        .locator('[data-go="' + a + '"]:visible')
        .first()
        .click();
    const reset = async () => {
      await p.evaluate(() => history.go(-history.state.himaDepth));
      await p.waitForFunction(() => !HimaRoutes.active());
    };
    const ready = async () => {
      await route.waitFor();
      await route.evaluate((n) => Promise.all([...n.querySelectorAll('img')].map((i) => i.decode())));
    };
    const main = async (file) => {
      await p.goto(root + file);
      await p.waitForFunction(() => !!window.Journeys);
      await p.waitForTimeout(180);
    };
    await main('index.html');
    await p.locator('.feed-card').first().click();
    await ready();
    assert.equal(await route.getAttribute('data-journey'), 'arrow');
    assert.match(await route.innerText(), /在大型停车场/);
    await route.locator('.replica-write').click();
    await route.locator('textarea').fill('草稿');
    await route.locator('button[type=submit]').click();
    await route.locator('.replica-write').click();
    assert.equal(await route.locator('textarea').inputValue(), '草稿');
    await p.keyboard.press('Escape');
    await reset();
    await p.getByRole('button', { name: '官方公告' }).first().click();
    await go('noticeDetail');
    await ready();
    await route.locator('[data-comments]').click();
    await p.waitForFunction(
      () => !document.querySelector('[data-journey=noticeDetail]').classList.contains('o-overlay'),
    );
    assert.equal(await route.locator('.o-reply').count(), 5);
    await route.locator('.o-reply button').first().click();
    assert.equal((await route.locator('.o-reply button').first().innerText()).trim(), '1');
    await route.locator('[data-route-back]').click();
    await p.waitForSelector('[data-journey=announcements]:visible');
    await reset();
    await p.locator('.quick-action').first().click();
    await ready();
    await go('show:1');
    await go('show:2');
    await ready();
    await go('m8Detail');
    await go('edition');
    await go('config');
    await go('color:1');
    await go('configTab:1');
    await go('wheel:1');
    await go('price');
    assert.match(await route.innerText(), /419,800/);
    await reset();
    for (const key of ['arrow', 'comments', 'post', 'showroom', 'legacy']) {
      await main('index.html?sample=' + key);
      await ready();
      assert.equal(await route.getAttribute('data-journey'), key === 'comments' ? 'noticeDetail' : key);
      if (key === 'comments')
        await p.waitForFunction(() => document.querySelector('.journey .j-flow').scrollTop > 500);
    }
    for (const os of ['harmony&model=xt&width=1107&height=776', 'ios&model=iphone', 'android&model=phone']) {
      await main('os7.html?inspect=false&os=' + os + '&sample=showroom');
      await ready();
      const hero = await route.locator('.o-hero').boundingBox(),
        screen = await p.locator('#screen').boundingBox();
      assert.ok(Math.abs(hero.y - screen.y) < 3 && hero.width > screen.width * 0.22);
      await go('show:1');
      await go('show:2');
      await go('edition');
      await go('config');
      await ready();
      await p.locator('#inspect').check();
      await route.locator('[data-go="color:1"]').hover();
      await p.waitForFunction(() => document.getElementById('selector').textContent.includes('journey.custom'));
      await p.locator('#inspect').uncheck();
      await reset();
    }
    if (dir) {
      fs.mkdirSync(dir, { recursive: true });
      const frames = process.env.FRAMES;
      let html =
        '<meta charset="utf-8"><title>鸿蒙智行 · 真机与复刻版</title><style>body{max-width:960px;margin:36px auto;font:16px system-ui;background:#e8ebf1;color:#17191c}article{display:flex;gap:16px}figure{margin:0;flex:1}img{width:100%}figcaption{padding:12px 0}h2{margin-top:60px}a{color:#245ab4}</style><h1>真机与网页逐页对照</h1>左侧为项目真机截图，右侧为网页实拍。截图按等宽显示。时间、字形、浏览器圆角和展示数据可能有差异。<br>R7 媒体沿用原图遮挡状态。权益、价格为历史截图样例。';
      await main('index.html');
      for (const [key, ref, title] of cases) {
        const page =
          {
            comments: 'noticeDetail',
            empty: 'post',
            M7: 'showroom',
            M8: 'showroom',
            wheel: 'config',
            price: 'config',
          }[key] || key;
        await p.evaluate((id) => Journeys.open(id) && true, page);
        await ready();
        if (key === 'comments') await route.locator('[data-comments]').click();
        if (key === 'empty') await route.locator('.j-flow').evaluate((el) => (el.scrollTop = el.scrollHeight));
        if (['M7', 'M8'].includes(key)) await go('show:1');
        if (key === 'M8') await go('show:2');
        if (['wheel', 'price'].includes(key)) {
          await go('color:1');
          await go('configTab:1');
        }
        if (key === 'price') {
          await go('wheel:1');
          await go('price');
        }
        await ready();
        await p.waitForTimeout(140);
        await p.locator('#screen').screenshot({ path: dir + '/' + key + '.png' });
        if (frames) {
          const path =
            ref === 'DET-01'
              ? '../output/device-research/20261102_hima/screenshots/DET-01_01_article.png'
              : ref === 142
                ? 'assets/original/142.jpg'
                : frames + '/' + ref + '.png';
          const file = 'source-' + ref + '.' + path.split('.').pop();
          fs.copyFileSync(path, dir + '/' + file);
          html +=
            '<h2 id="' +
            key +
            '">' +
            title +
            '</h2><article><figure><figcaption>真机 · ' +
            ref +
            '</figcaption><img loading=lazy src="' +
            file +
            '"></figure><figure><figcaption>网页 · 复刻版</figcaption><img loading=lazy src="' +
            key +
            '.png"></figure></article>';
        }
        await reset();
      }
      if (frames) fs.writeFileSync(dir + '/index.html', html);
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS',
      root,
      process.env.ENGINE || 'chromium',
      dir ? cases.length + ' screenshot pairs' : 'clicks and deep links',
    );
  } finally {
    await browser.close();
  }
})();
