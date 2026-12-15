// REF_DIR must be an absolute path to local r07 frames named 1400.png, etc.
// Keep the gallery outside the Pages checkout. It includes original account screenshots.
const pw = require(process.env.PLAYWRIGHT_CORE),
  fs = require('fs');
(async () => {
  const b = await pw.chromium.launch();
  try {
    const dir = '../output/逐页核对';
    fs.mkdirSync(dir, { recursive: true });
    process.chdir(dir);
    await Promise.all(
      [
        'index.html',
        'os7.html?os=harmony&model=xt&width=1107&height=776&pose=0',
        'os7.html?os=ios',
        'os7.html?os=android',
      ].map(async (file, i) => {
        const p = await b.newPage({ viewport: { width: 1660, height: 1050 } });
        p.on('pageerror', (e) => console.log('err', e.message));
        await p.emulateMedia({ reducedMotion: 'reduce' });
        await p.goto((process.env.ROOT || 'http://127.0.0.1:4188/') + file);
        await p.waitForTimeout(550);
        await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
        const ids = await p.evaluate(() => Object.keys(Journeys.catalog));
        let html =
          '<meta charset=utf-8><style>body{background:#dfe4eb;font:16px system-ui}section{display:flex;gap:10px;align-items:flex-start;overflow:auto}img{height:min(62vh,530px);border-radius:8px}h2{margin-top:40px;font-size:18px}body{margin:32px}section{padding:16px 0}figure{margin:0}figcaption{margin-bottom:8px}</style><h1>鸿蒙智行 · 页面对照</h1>本地核对用，含原始截图。左侧为真机，右侧为网页。页面首屏按相同高度展示，账号与车辆状态使用示例数据。';
        for (let id of [...ids, 'status', 'tires', 'alerts', 'parts', 'battery', 'air', 'seat']) {
          const n = html.includes(' ' + id + ' ') ? 'M6' : '';
          const [ev, label, over] = await p.evaluate(
            ([id, n]) => {
              if (n && !garage[0].managed) garage.unshift(garage.pop());
              state.carReady = true;
              const parent = {
                parking: 'nearStation',
                filters: 'stationMap',
                sorting: 'stationMap',
                paymentDates: 'payments',
                travelArea: 'travel',
                months: 'reportMonth',
                weeks: 'report',
                models: 'drive',
                nearby: 'drive',
                services: 'settings',
                estimate: 'finance',
                price: 'config',
                choose: 'ads',
              }[id];
              if (parent) Journeys.open(parent);
              else if (
                ['rescue', 'controls', 'adsInfo', 'parkingRemote', 'valet', 'etc', 'sceneConsent'].includes(id)
              )
                switchMain(['rescue', 'etc'].includes(id) ? 'service' : 'car');
              const a = Journeys.open(id),
                el = a.querySelector('.j-flow');
              return [a.dataset.evidence, a.ariaLabel, el.scrollWidth - el.clientWidth];
            },
            [id, n],
          );
          if (over > 1) console.log(file, id, over);
          const key = id + n;
          if (!i) {
            const path = require('node:path');
            const local = {
              arrow: '../../output/device-research/20261102_hima/screenshots/DET-01_01_article.png',
              legacy: '../../hima-web-demo/assets/original/142.jpg',
            }[id];
            const source = local || path.join(process.env.REF_DIR, ev.match(/E(\d+)/)[1] + '.png');
            const ref = 'source-' + path.basename(source);
            fs.copyFileSync(source, ref);
            html +=
              '<h2>' +
              ev +
              ' ' +
              id +
              ' ' +
              n +
              '</h2><section>' +
              [ref, ...[0, 2, 3, 1].map((index) => key + index + '.png')]
                .map(
                  (v, k) =>
                    '<figure><figcaption>' +
                    ['真机', '原版', 'iOS', '安卓', '鸿蒙展开屏'][k] +
                    '</figcaption><a href="' +
                    v +
                    '"><img loading=lazy src="' +
                    v +
                    '"></a></figure>',
                )
                .join('') +
              '</section>';
          } else html += ' ' + id + ' ';
          await p.locator('#screen').screenshot({ path: key + i + '.png', timeout: 4000 });
          await p.evaluate(() => history.go(-history.state.himaDepth));
          await p.waitForFunction(() => !HimaRoutes.active(), null, { timeout: 1500 });
        }
        if (!i) fs.writeFileSync('index.html', html);
        console.log(file, ids.length);
      }),
    );
  } finally {
    await b.close();
  }
})();
