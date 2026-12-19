const assert = require('node:assert/strict');
const { limits: t, resolve, classify, component } = require('../layout-rules');
const { execFileSync } = require('node:child_process');
execFileSync(process.execPath, [require.resolve('../scripts/sync-pilot-layout.cjs'), '--check']);
let count = 0;
const triad = (key, n, read, before, at, after = at) => {
  for (const [i, expected] of [before, at, after].entries()) {
    assert.deepEqual(read(n + i - 1), expected, key + ' @ ' + (n + i - 1));
    count++;
  }
};
const test = (width, height = 800, options = {}) =>
  resolve({ os: 'android', model: 'fold7', width, height, detail: true, ...options });
for (const page of ['storage','noticeDetail']) {
  triad(page+' reader width',t.content.width[3],n=>component(page,n,680).dual,false,true);
  triad(page+' reader height',t.content.height[0],n=>component(page,900,n).dual,false,true);
}
for(let cols=2;cols<=t.cards.shelfMax+1;cols++) {
  const at=cols*t.cards.shelf+(cols-1)*t.cards.shelfGap;
  triad('catalog columns',at,w=>component('shopCatalog',w,600).columns,cols-1,Math.min(t.cards.shelfMax,cols));
}
triad('catalog height',t.cards.shelfHeight,h=>component('shopCatalog',800,h).showcase,false,true);
const android = ['Compact', 'Medium', 'Expanded', 'Large', 'Extra Large'];
for (const [axis, values] of Object.entries(t.android))
  values.forEach((n, i) =>
    triad(
      axis,
      n,
      (x) => (axis === 'width' ? classify('android', x, 720)[0] : classify('android', 720, x)[1]),
      android[i],
      android[i + 1],
    ),
  );
const harmony = ['xs', 'sm', 'md', 'lg', 'xl'];
t.harmony.width.forEach((n, i) =>
  triad('harmony', n, (x) => classify('harmony', x, 800)[0], harmony[i], harmony[i + 1]),
);
t.harmony.ratio.forEach((n, i) =>
  triad('ratio', 1000 * n, (x) => classify('harmony', 1000, x)[1], harmony[i + 1], harmony[i + 2]),
);
t.content.width.forEach((n, i) => triad('content', n, (x) => test(x).mode, [0, 1, 2, 4][i], [1, 2, 4, 5][i]));
triad('short', t.content.height[0], (x) => test(900, x).mode, 3, 5);
for (const type of ['book', 'table'])
  triad(type, t.pane.minimum * 2 + t.pane.hinge, (x) => test(x, x, { fold: type })[type], false, true);
const primary = (width,height=799,extra={}) => test(width,height,{safe:true,detail:false,...extra});
triad('navigation width',t.android.width[0], x=>primary(x).rail, 0,t.pane.androidRail);
triad('navigation height',t.android.height[0], x=>primary(720,x).rail, 0,t.pane.androidRail);
triad('content after rail',t.content.width[2]+t.pane.androidRail,x=>primary(x).pairContent,false,true);
triad('single narrow pane',t.content.width[2]*2+t.pane.hinge,x=>primary(x,799,{fold:'book'}).rail,0,t.pane.androidRail);
assert.equal(primary(720,799,{fold:'book'}).rail,0);
assert.equal(primary(720,799,{fold:'table'}).rail,0);
assert.equal(primary(720).content,640);
assert.equal(primary(720).products,4);
triad('date slots',t.detail.width,x=>component('date',x,720).slotColumns,2,4);
triad('account groups',t.content.width[3],x=>primary(x).accountGroups,1,2);
const half = test(720, 799, { fold: 'book', safe: true });
assert.deepEqual(
  [
    half.platform[0],
    half.paneClass[0],
    half.activePane.width,
    half.contentBounds.width,
    half.foldFeatures[0].x,
    half.activePane.dualValidated,
  ],
  ['Medium', 'Compact', 352, 352, 352, false],
);
assert.equal(test(1440, 799, { split: 2, fold: 'book' }).appWindow.width, 720);
const ios = (w, h) => test(w, h, { os: 'ios', model: 'duo', pose: 1, safe: true });
triad('vertical width', t.ios.sideWidth, (x) => ios(x, 670).axis, 'none', 'right');
triad('vertical height', t.ios.sideHeight, (x) => ios(680, x).axis, 'none', 'right');
triad('small side bar', t.ios.compactHeight, (x) => ios(680, x).smallAxis, true, false);
triad(
  'landscape',
  t.ios.landscapeWidth,
  (x) => test(x, 300, { os: 'ios', model: 'iphone', safe: true }).left,
  0,
  48,
);
for (const id of ['showroom', 'stationMap']) triad(id, t[id].width, (x) => component(id, x, 810).dual, false, true);
triad('poster pin', t.showroom.stickyHeight, (x) => component('showroom', 740, x).sticky, false, true);
triad(
  'poster compact',
  t.showroom.ratio[0] * 8,
  (x) => component('showroom', x, t.showroom.ratio[1] * 8).compact,
  false,
  true,
);
for (const k of ['short', 'tight', 'wideShort'])
  triad(k, t.stationMap[k], (x) => component('stationMap', k === 'wideShort' ? 840 : 372, x)[k], true, true, false);
const [min, ratio, max] = t.stationMap.list;
for (const n of [min, max])
  triad(
    'list clamp',
    Math.round(n / ratio),
    (x) => Math.round(component('stationMap', x, 810).listWidth * 10),
    Math.round(Math.max(n - ratio, min) * 10),
    n * 10,
    Math.round(Math.min(n + ratio, max) * 10),
  );
triad(
  'detail',
  t.detail.width,
  (n) =>
    component('air', n, 720, { classList: { contains: () => false }, querySelector: (s) => s.includes('.j-pair') })
      .dual,
  false,
  true,
);
assert.equal(component('contact', 300, 440).dual, false);
assert(!component('discover', 392, 810));
console.log('PASS', count, 'threshold checks plus Fold7, split and CSS synchronization');
