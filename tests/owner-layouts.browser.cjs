const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core'),
  { devices } = require('../layout-rules.js');
const failures = [],
  cases = [];
for (const [os, profiles] of Object.entries(devices))
  for (const [model, [name, ...states]] of Object.entries(profiles))
    states.forEach(([, w, h], pose) => {
      for (const [width, height] of [
        [w, h],
        [h, w],
      ])
        cases.push({ os, model, pose, width, height });
    });
(async () => {
  const b = await pw[process.env.ENGINE || 'chromium'].launch();
  try {
    const queue = [...cases];
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        const p = await b.newPage({ viewport: { width: 1536, height: 960 }, reducedMotion: 'reduce' });
        p.on('pageerror', (e) => failures.push(String(e)));
        while (queue.length) {
          const c = queue.shift();
          await p.goto(
            (process.env.ROOT || 'http://127.0.0.1:4188/') +
              'os7.html?' +
              new URLSearchParams({ ...c, page: 'service', motion: 'reduce' }),
          );
          await p.waitForFunction(
            () => window.Journeys && document.getElementById('mode').innerText.startsWith('A'),
          );
          if (process.env.SHOTS) {
            const dir = process.env.SHOTS;
            require('fs').mkdirSync(dir, { recursive: true });
            for (const key of ['stationMap', 'bill']) {
              await p.evaluate((id) => Journeys.open(id) && true, key);
              await p
                .locator('#screen')
                .screenshot({
                  path: dir + '/' + key + '-' + [c.model, c.pose, c.width, c.height].join('-') + '.png',
                });
              await p.evaluate(() => history.back());
              await p.waitForFunction(() => !HimaRoutes.active());
            }
          }
          const issues = await p.evaluate(async () => {
            const issues = [];
            for (const key of [
              'stationMap',
              'location',
              'charging',
              'bill',
              'billSummary',
              'drive',
              'models',
              'filters',
              'chargeOrders',
              'planCar',
              'purchase',
              'purchaseDetail',
              'purchaseMap',
              'purchaseHistory',
              'prepare',
              'cooler',
              'nearStation',
              'plugs',
              'payments',
              'software',
            ]) {
              const r = Journeys.open(key);
              await new Promise(requestAnimationFrame);
              const el = r.querySelector('.j-flow');
              if (el.scrollWidth > el.clientWidth + 2)
                issues.push([key, 'overflow', el.clientWidth, el.scrollWidth]);
              for (const control of r.querySelectorAll('.cp-results,.cp-place,.cp-map,.j-foot,.cp-list')) {
                if (control.clientHeight < 40) issues.push([key, control.className, control.clientHeight]);
              }
              if (key === 'stationMap') {
                const pins = r.querySelectorAll('.cp-pin');
                for (const pin of pins) {
                  const rect = pin.getBoundingClientRect();
                  if (!pin.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)))
                    issues.push([key, 'hiddenPin', pin.textContent]);
                }
              }
              await new Promise((resolve) => {
                window.addEventListener('popstate', resolve, { once: true });
                history.back();
              });
            }
            return issues;
          });
          if (issues.length) failures.push([c, issues]);
        }
        await p.close();
      }),
    );
    console.log('windows', cases.length, 'problems', failures.length, JSON.stringify(failures));
    if (failures.length) process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
