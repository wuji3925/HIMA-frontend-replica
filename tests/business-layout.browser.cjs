const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const base = (process.env.ROOT || 'http://127.0.0.1:4174/') + 'os7.html?mode=business';
const failures = [];
(async () => {
  const b = await pw[process.env.ENGINE || 'chromium'].launch();
  try {
    const p = await b.newPage({ viewport: { width: 1480, height: 1020 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(5000);
    p.on('pageerror', (e) => failures.push(e.message));
    await p.goto(base);
    const rows = await p.evaluate(() => HimaBusiness.ledger);
    let count = 0;
    for (const r of rows) {
      const id = r.pageId;
      // Exercise the supplementary templates in isolation, including legacy record states.
      await p.goto(base + '&page=' + r.domain + '&scenario=garage');
      if (id !== r.domain) await p.evaluate(id => HimaReplica.launch(id), id);
      const results = await p.evaluate(async (id) => {
        const errors = [];
        const check = (w, h, os) => {
          const $ = (s) => document.querySelector(s);
          Object.assign(BenchHost.cfg, {
            os,
            model: os === 'ios' ? 'iphone' : os === 'android' ? 'fold7' : 'xt',
            pose: 0,
          });
          $('#width').value = w;
          $('#height').value = h;
          $('#bigText').checked = w === 280 || w === 440;
          $('#ime').checked = w === 440;
          BenchHost.refresh();
          const n = $('.rx-route:not([hidden])');
          const r = n || $('.main-page:not([hidden])');
          if (HimaReplica.route() !== (id === 'maintain' ? 'booking-form' : id))
            errors.push('missing ' + HimaReplica.route());
          const all = r.querySelectorAll(
            '.rx-card,.rx-scroll,.rx-field,.rx-order-product,.rx-row,.rx-footer,.rx-bar,.rx-category-products,.rx-grid,.rx-quantity,.rx-guns,.rx-sheet,.rx-form,.rx-category-layout,.rx-order-actions',
          );
          const over = [...all]
            .filter((e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1)
            .map((e) => e.className + ':' + (e.scrollWidth - e.clientWidth));
          if (over.length) errors.push([w, 'overflow', over]);
          const miss = [...r.querySelectorAll('button,input,textarea,select')]
            .filter((x) => x.offsetWidth && BenchHost.registry().find(x)?.id === 'shell.other')
            .map((x) => x.className + ' ' + x.textContent.trim().slice(0, 12));
          if (miss.length && w === 352) errors.push([w, 'missing', miss]);
          if (n) {
            const rc = n.getBoundingClientRect(),
              s = n.querySelector('.rx-scroll');
            if (s.clientHeight < 60) errors.push([w, 'height', s.clientHeight]);
            for (const el of n.querySelectorAll('.rx-back,.rx-footer button')) {
              const box = el.getBoundingClientRect();
              if (
                box.width &&
                (!el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)) ||
                  box.bottom > rc.bottom + 1 ||
                  box.right > rc.right + 1)
              )
                errors.push([w, 'obstructed', el.className]);
            }
          }
        };
        const edges = [
          HimaLayout.limits.showroom.width,
          HimaLayout.limits.detail.width,
          HimaLayout.limits.contact.max,
        ].flatMap((edge) => [-1, 0, 1].map((n) => [edge + n, 760, 'android']));
        const cases = [
          [280, 480, 'android'],
          [326, 326, 'harmony'],
          [352, 799, 'android'],
          [393, 852, 'ios'],
          [440, 707, 'harmony'],
          ...edges,
          [844, 390, 'ios'],
          [1107, 776, 'harmony'],
        ];
        for (const c of cases) check(...c);
        return { errors, count: cases.length };
      }, id);
      count += results.count;
      if (results.errors.length) failures.push({ id, errors: results.errors });
    }
    require('node:assert/strict').deepEqual(failures, []);
    console.log('checked', count);
  } finally {
    await b.close();
  }
})();
