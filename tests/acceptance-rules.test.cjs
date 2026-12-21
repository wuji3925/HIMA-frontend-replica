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
for(const [os,gap] of [['harmony',8],['android',12],['ios',12]]) {
  const flow=x=>test(x,800,{os,model:'base'});
  const edge=t.cards.articleEdge;
  const at=t.cards.article*2+gap;
  triad(os+' minimum pair',at+2*edge,x=>flow(x).feed,1,2);
  triad(os+' local inset',at+2*edge,x=>flow(x).feedInset,16,edge,edge);
  triad(os+' restore margins',at+32,x=>flow(x).feedInset,15,16);
  for(let cols=3;cols<=t.cards.articleMax;cols++){
    const [m,g]=os==='harmony'?(cols===3?[16,8]:cols===4?[24,12]:[32,16]):[16,12];
    triad(os+' feed '+cols,t.cards.article*cols+g*(cols-1)+2*m,x=>flow(x).feed,cols-1,cols);
  }
}
for (const page of ['storage','noticeDetail']) {
  triad(page+' reader width',t.detail.width,n=>component(page,n,680).dual,false,true);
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
for (const delta of [-1,0,1]) {
  assert.equal(primary(t.content.width[2]+t.pane.androidRail+delta).carSettingsColumns, delta<0?1:2);
  assert.equal(primary(t.content.spread+t.pane.androidRail+delta).carSettingsColumns, delta<0?2:1);
  assert.equal(test(712,t.content.height[0]+delta).carSettingsColumns, delta<0?1:2);
}
for (const [width,height,pose,edge] of [[951,669,0,t.ios.innerTitleEdge],[466,678,1,t.ios.outerTitleEdge],[669,951,0,0]]) {
  assert.equal(test(width,height,{os:'ios',model:'duo',pose}).titleEdge,edge);
}
const xtShop=test(1107,776,{os:'harmony',model:'xt',pose:0,detail:false,safe:true});
const xtTile=(xtShop.rackWidth-3*xtShop.gap)/4;
assert.ok(xtTile>=t.cards.products);
assert.equal(xtShop.rackInset*2+xtShop.rackWidth,xtShop.content);
assert.ok(2*(xtTile+t.shop.namePrice)+t.shop.rowGap+t.shop.groupHeader+xtShop.titleHeight+56+t.shop.clearance <= xtShop.H);
triad('date slots',t.detail.width,x=>component('date',x,720).slotColumns,2,4);
triad('account groups after rail',t.content.width[2]+t.pane.androidRail,x=>primary(x).accountGroups,1,2);
triad('third account group after rail',t.content.width[3]+t.pane.androidRail,x=>primary(x).accountGroups,2,3);
triad('third account group no rail',t.content.width[3],x=>primary(x,776,{os:'harmony',model:'xt'}).accountGroups,2,3);
triad('account group height',t.content.height[0],x=>test(1100,x).accountGroups,1,3);
triad('account shortcuts',t.content.width[0],x=>primary(x).accountQuickColumns,1,2);
triad('large account shortcuts',t.content.width[1],x=>primary(x,760,{bigText:true}).accountQuickColumns,1,2);
triad('account split shortcuts',t.content.width[2]+t.pane.androidRail,x=>primary(x).accountQuickColumns,2,1);
triad('account inline shortcuts',t.content.width[3]+t.pane.androidRail,x=>primary(x).accountQuickColumns,1,2);
triad('service after Android rail',t.content.width.at(-1)+t.pane.androidRail,x=>primary(x).serviceColumns,2,3);
// Vary the room, keeping the XT's title, top/bottom insets and tab bar.
const dashboard=room=>primary(712,room+180,{os:'harmony',model:'xt',pose:1});
const {padStart,padMax,padStep,fillMax}=t.dashboard;
triad('dashboard free height',padStart,h=>dashboard(h).pairPad,0,0,1/padStep);
triad('dashboard breathing room cap',padStart+padStep*padMax,h=>dashboard(h).pairPad,(padStep*padMax-1)/padStep,padMax);
triad('dashboard fill limit',fillMax,h=>dashboard(h).pairHeight,fillMax-1,fillMax);
triad('service height',t.content.height[0],x=>test(1100,x).serviceColumns,1,3);
triad('spread after Android rail',t.content.spread+t.pane.androidRail,x=>primary(x).spread,false,true);
triad('spread height',t.content.height[0],x=>test(1100,x).spread,false,true);
for (const page of ['stationMap','location']) {
  triad(page+' underlay',t.stationMap.overlayMinHeight,x=>component(page,392,x).overlay,false,false,true);
  triad(page+' underlay width',t.stationMap.width,w=>component(page,w,776).overlay,true,false,false);
}
for(const page of ['showroom','legacy','s9t'])
  triad(page+' rights column',t.content.spread,w=>component(page,w,780).columns,2,3);
triad('floating station list',t.stationMap.short,x=>component('stationMap',712,x).floatingList,false,false,true);
triad('missing rights does not create a blank panel',t.content.spread,w=>
  component('showroom',w,780,{querySelector:()=>null}).columns,2,2);
triad('guide lookup width',t.detail.width,w=>component('guideArticle',w,574).inlineLookup,false,true);
triad('guide lookup height',t.detail.inlineLookupHeight,h=>component('guideArticle',950,h).inlineLookup,true,false);
const pairedPages = [
  ['notifications',1,2,3],['chargeAlerts',1,2,3],['feedbackForm',1,2,2],['serviceSoftware',1,1,3],
  ['air',1,2,2],['battery',1,2,2],['parts',1,2,2],['status',1,2,2],['booking',1,2,2],['seat',1,2,2],['m8Detail',1,2,2],['s9t',1,2,2],
  ['intro',1,2,2],['center',1,2,2],['manualOTA',1,2,2],['trunk',1,2,2],['window',1,2,2],
  ['help',2,5,5],['moreGoods',2,3,3],['pointsGoods',2,3,3],['offers',1,2,2],['vehicles',1,2,3],['feedback',2,3,4],
  ['stores',1,2,3],['mall',1,2,3],['appointments',1,2,2],['chargeOrders',1,2,2],['rateOnly',1,2,2],
  ['tires',3,3,3],['purchase',1,2,3],
  ...['chargeGuide','home','install','ads','event','topic','popular','pointsDetail','gallery',
      'prepare','sentry','examVideo','manual','points','key','wear','used','exam','announcements','ota','guideArticle',
      'profile','favorites','myPosts','plugs','software'].map(id=>[id,1,2,2]),
];
assert.deepEqual(pairedPages.map(row=>row[0]).sort(),Object.keys(require('../layout-rules').surfaces).sort(),
  'Every named content arrangement must be covered on both sides of the breakpoint');
for(const [name,below,above,max] of pairedPages) {
  triad(name+' pairs',t.detail.width,w=>component(name,w,786).columns,below,above);
  triad(name+' grid',t.content.width.at(-1),w=>component(name,w,786).columns,above,max);
}
for (const available of [0,1,2,3]) {
  const route={querySelectorAll:()=>({length:available})};
  for(const w of [350,679,680,681,839,840,841,1107])
    assert.equal(component('stores',w,750,route).columns,Math.max(1,Math.min(available,w<680?1:w<840?2:3)));
}
for(const page of ['models','nearby'])
  triad(page+' measured host',t.showroom.width,w=>component(page,320,600,null,{content:w}).docked,false,true);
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
