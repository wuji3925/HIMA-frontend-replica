// Measure rendered image boxes. Uses the same active pane rules and the same
// object-fit projection as the guide. No user content or network operations.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const windows = require('./review-windows.cjs');
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/artwork';
const engine = process.env.ENGINE || 'chromium';
const scenes = require('./artwork-scenes.cjs');
async function images(c) {
  const $ = id => document.getElementById(id);
  Object.assign(BenchHost.cfg, {os:c.os, model:c.model, pose:c.pose, basis:'engineering'});
  for (const k of ['width','height','fold','split']) $(k).value = c[k] ?? (k === 'fold' ? 'none' : 1);
  $('bigText').checked = !!c.big;
  BenchHost.refresh();
  await new Promise(done => requestAnimationFrame(done));
  // Some initially hidden images are lazy-loaded when a wider posture is activated.
  const loaded = [...document.images].filter(img => img.offsetWidth && !img.complete);
  await Promise.all(loaded.map(img => {img.loading='eager';return img.decode().catch(()=>{});}));
  const shot = HimaBench.snapshot();
  return {route:shot.record.pageId + '/' + shot.record.stateId, active:HimaArt.handoff().active};
}
(async () => {
  const browser = await pw[engine].launch();
  const errors = [], rows = [], issues = [];
  try {
    const p = await browser.newPage({viewport:{width:1500,height:1000}, reducedMotion:'reduce'});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status() >= 400) errors.push([r.status(),r.url()]);});
    for (const scene of scenes) {
      if (process.env.ONLY && !new RegExp(process.env.ONLY).test(scene)) continue;
      const [page,key,stateId] = scene.split('/');
      const primary = /^\d+$/.test(key);
      const params = new URLSearchParams({page, motion:'reduce',
        ...(primary ? {channel:key} : key==='product' ? {route:key,item:stateId} : {sample:key,stateId:stateId||'default'})});
      await p.goto(root+'os7.html?'+params);
      await p.waitForFunction(()=>window.HimaBench?.snapshot().record);
      if(key==='product')await p.locator('.replica-route[data-item="'+stateId+'"]').waitFor();
      const id = primary ? scene : key==='product' ? 'product/default' : key+'/'+(stateId||'default');
      const slots=[];
      for (const c of windows) {
        const {route,active} = await p.evaluate(images,c);
        assert.equal(route,id);
        slots.push(active);
        for (const {id:art,items} of active) {
          for (const {asset,measurement:m} of items) {
            if (asset && !m) issues.push([scene,c.model,art,asset,'undecoded']);
            if (m?.stretched) issues.push([scene,c.model,art,asset,'stretched',m.slot]);
            if (m && ['art.mini','art.strip','art.product','art.brand','art.quick'].includes(art) &&
                Math.abs(m.slot[0]/m.slot[1]*m.source[1]/m.source[0]-1)>.075)
              issues.push([scene,c.model,art,asset,'unexpected letterbox',m.slot]);
            if (m && ['art.discover','art.product','art.gallery','art.vehicle','art.brand','art.trial','art.quick','art.charge'].includes(art) &&
                m.croppedPercent>2) issues.push([scene,c.model,art,asset,'cropped',m.croppedPercent]);
          }
        }
      }
      rows.push({scene,slots});
    }
  } finally {await browser.close();}
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(out+'/'+engine+'-artwork.json',JSON.stringify({windows,rows,errors,issues}));
  console.log(engine,rows.length,'scenes ×',windows.length,'windows.',issues.length,'issues.',errors.length,'errors',errors.slice(0,3));
  if (issues.length) console.log(issues.slice(0,5));
  if (errors.length || issues.length) process.exitCode = 1;
})();
