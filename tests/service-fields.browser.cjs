// E604 and finance controls. Commit only local choices and preserve the same route.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/fields';
const prefix = '.journey:not([hidden]) ';
(async () => {
  const b = await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const p = await b.newPage({viewport:{width:1560,height:1024},locale:'zh-CN',reducedMotion:'reduce'});
  fs.mkdirSync(out,{recursive:true});
  p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 6200);
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.on('request', r => { if (r.method() !== 'GET') errors.push(r.method()); });
  const get = s => p.locator(prefix + s).first();
  const visible = async id => {
    await p.waitForFunction(id => document.querySelector('.journey:not([hidden])')?.dataset.journey === id,id);
    await p.waitForSelector('.j-leaving',{state:'detached'});
  };
  const start = async (id,q='os=harmony&model=purax&pose=1') => {
    await p.goto(root+'os7.html?motion=reduce&page=service&sample='+id+'&'+q);
    await visible(id);
  };
  const go = async (action,id) => {
    await get('[data-go="'+action+'"]').click();
    await visible(id);
  };
  const pose = async n => {
    await p.click('#poses [data-pose="'+n+'"]');
    await p.waitForFunction(n=>BenchHost.cfg.pose===n&&!document.querySelector('#foldGhost'),n);
  };
  const toggle = async id => p.evaluate(id=>document.getElementById(id).click(),id);
  const snap = async name => p.locator('#frame').screenshot({path:out+'/'+engine+'-'+name+'.png'});
  const pin = async (selector,id,source) => {
    const target = get(selector);
    await target.hover();
    await target.click();
    await p.waitForFunction(()=>document.querySelector('#pin').textContent==='解锁');
    const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#exportSpec')]);
    const report=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
    await dl.delete();
    assert.equal(report.selected.ruleId,id);
    const gesture=report.layout.gesturePreview;
    assert(gesture.visible);
    assert.match(gesture.policy,/原生端/);
    assert.deepEqual(gesture.box,[108,4]);
    assert.equal(await p.locator('#gesturePreview').textContent(),gesture.description);
    assert.match(gesture.description,id==='journey.finance'?/浅色/:/深色/);
    assert.match(report.component.condition,source);
    if(id==='journey.finance') {
      assert.equal(report.component.componentBounds.width,560);
      assert.equal(report.component.item.height,54);
    } else {
      assert.equal(report.component.field.width,560);
    }
    const rule=report.rules.find(r=>r.id===id);
    assert.match(JSON.stringify(rule),source);
    assert(rule.bounds.length);
    await snap(id);
  };
  try {
    await start('destination','os=harmony&model=xt&pose=2');
    const search=get('.cp-input');
    await toggle('ime');
    await search.fill('万科城');
    for(const n of [1,0,2]) {
      await pose(n);
      assert.equal(await search.inputValue(),'万科城');
      assert.equal(await get('.replica-route-bar strong').isVisible(),false);
      assert.equal(await p.locator('.cp-input').count(),1);
      const keyboard=await p.locator('#keyboard').boundingBox();
      assert.equal(await p.locator('#gesturePreview').textContent(),'键盘遮挡区');
      const result=await get('.cp-station').boundingBox(), field=await search.boundingBox();
      assert(field.y+field.height < result.y);
      assert(result.y+result.height < keyboard.y+1);
      assert(!decodeURIComponent(p.url()).includes('万科城'));
      await snap('search'+n);
    }
    await toggle('ime');
    for(const selector of ['#rawView','#targetView','#platforms [data-os=ios]','#platforms [data-os=android]']) {
      await p.click(selector);
      assert.equal(await search.inputValue(),'万科城');
      assert.match(await get('.cp-results').innerText(),/万科城/);
    }
    await search.fill('不存在的站点');
    await go('clearStations','destination');
    assert.equal(await search.inputValue(),'');
    await search.fill('万科城');
    await go('station','station');
    await p.keyboard.press('Escape');
    await visible('destination');
    assert.equal(await search.inputValue(),'万科城');
    await start('destination','os=harmony&model=xt&pose=1&inspect=true');
    await pin('.cp-input','journey.query',/E604/);
    console.log(engine,'one-line search with IME, fold, reference, OS switch, return and E604 annotation PASS');

    for(const device of ['os=harmony&model=purax&pose=1','os=harmony&model=xt&pose=1',
      'os=ios&model=duo&pose=0','os=android&model=tri&pose=0']) {
      await start('finance',device);
      await toggle('bigText');
      const fields=get('.j-flow');
      const checkLayout=async()=>{
        const [form,footer]=await Promise.all([fields.boundingBox(),get('.hs-total').boundingBox()]);
        assert(form.height>68&&form.y+form.height<=footer.y+1,device+' form bounds');
        assert(await get('.hs-total button').evaluate(b=>b.scrollWidth<=b.clientWidth+1));
      };
      await checkLayout();
      await go('bank','bank');
      const sheet=get('.j-flow');
      const head=await get('.j-heading').boundingBox();
      assert.equal(await p.locator(prefix+'.hs-finance-options [aria-pressed=true]').count(),1);
      await sheet.evaluate(el=>el.scrollTop=el.scrollHeight);
      const end=await get('[data-go="option:6"]').boundingBox();
      const fixed=await get('.j-heading').boundingBox();
      assert(Math.abs(head.y-fixed.y)<1 && end.y>=fixed.y+fixed.height-1);
      await snap('bank-last-'+new URLSearchParams(device).get('model'));
      await go('option:6','finance');
      assert.match(await get('[data-go=bank]').innerText(),/浦发银行/);
      assert.doesNotMatch(await get('.hs-total').innerText(),/¥/);
      await go('bank','bank');
      assert.equal(await get('[data-go="option:6"]').getAttribute('aria-pressed'),'true');
      const chosen=await get('[data-go="option:6"]').boundingBox();
      const list=await get('.j-flow').boundingBox();
      assert(chosen.y+chosen.height<=list.y+list.height+1,'selected bank is visible on reopen');
      if(device.includes('model=xt')){
        await pose(0);
        await pose(2);
        assert.equal(await get('[data-go="option:6"]').getAttribute('aria-pressed'),'true');
        await pose(1);
      }
      await get('.j-heading button').click();
      await visible('finance');
      assert.match(await get('[data-go=bank]').innerText(),/浦发银行/);
      await go('bank','bank');
      await go('option:0','finance');
      await go('loanTerm','loanTerm');
      await go('option:1','finance');
      assert.match(await get('.hs-total').innerText(),/未采集/);
      await go('loanTerm','loanTerm');
      await go('option:0','finance');
      await go('repayment','repayment');
      await go('option:1','finance');
      await checkLayout();
      assert.match(await get('.hs-total').innerText(),/17,754/);
      await go('estimate','estimate');
      console.log(engine,device,'last bank, pinned heading, dismiss, 24/12 terms, ratio and details PASS');
    }
    await start('bank','os=android&model=tri&pose=0&inspect=true');
    await pin('.hs-finance-options .j-row','journey.finance',/E461/);
    assert.deepEqual(errors,[]);
  } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
