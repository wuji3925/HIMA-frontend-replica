// Routing smoke test only. A resolved route is not a validated product flow.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium',
  out = process.env.OUT || 'output/playwright/acceptance';
(async () => {
  const b = await pw[engine].launch();
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 920 }, reducedMotion: 'reduce' });
    const errors = [],
      rows = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto((process.env.BASE || 'http://127.0.0.1:4188/os7.html') + '?page=service&motion=reduce');
    const ledger = await p.evaluate(() => HimaBench.ledger);
    for (const r of ledger) {
      const key = r.pageId + '/' + r.stateId;
      // The WebKit session has a rolling History API limit. These operations are separate navigation tasks.
      await p.waitForTimeout(engine === 'webkit' ? 470 : 125);
      await p.fill('#pageQuery', r.pageId);
      await p.locator('#pageTree [data-record="' + key + '"]').click({ timeout: 2400 });
      await p
        .waitForFunction(
          (k) => {
            const s = HimaBench.snapshot().record;
            return s?.pageId + '/' + s?.stateId === k;
          },
          key,
          { timeout: 1000 },
        )
        .catch(() => {});
      const data = await p.evaluate(() => {
        const s = BenchHost.snapshot(),
          active = document.querySelector('#jump [aria-pressed=true]'),
          u = new URL(location.href).searchParams;
        return {
          actual: s.record?.pageId + '/' + s.record?.stateId,
          domain: active?.dataset.page,
          route: s.journey || u.get('page'),
          sample: u.get('sample'),
          state: u.get('stateId') || u.get('channel') || '0',
          navigation: s.nav,
        };
      });
      rows.push({
        key,
        ...data,
        pass:
          data.actual === key &&
          data.domain === r.domain &&
          data.route === r.pageId &&
          data.state === r.stateId &&
          (!data.sample || data.sample === (r.stateId === 'comments' ? 'comments' : r.pageId)),
      });
    }
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(out + '/' + engine + '-routes.json', JSON.stringify({ errors, rows }, null, 2));
    const failed = rows.filter((r) => !r.pass);
    console.log(engine, rows.length, failed.slice(0, 10), errors.slice(0, 5));
    if (failed.length || errors.length) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
