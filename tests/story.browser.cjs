// D19-E213 -> 214 -> 216 -> 217. Exercise real clicks and the existing same-page route tree.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const out = process.env.OUT || 'output/playwright/story';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY ? {proxy:{server:process.env.TEST_PROXY}} : {});
  const errors=[];
  const p=await b.newPage({viewport:{width:1500,height:990},reducedMotion:'reduce'});
  p.setDefaultTimeout(process.env.TEST_PROXY ? 30000 : 9000);
  p.on('pageerror',e=>errors.push(e.stack||e.message));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  p.on('request',r=>{if(r.method()!=='GET')errors.push(r.method());});
  const at=async (id,state)=>p.waitForFunction(([id,state])=>{
    const r=window.HimaBench?.snapshot()?.record;
    return r?.pageId===id && r?.stateId===state;
  },[id,state]);
  const story=p.locator('.journey[data-journey=storage]:visible');
  const shot=async name=>p.screenshot({path:out+'/'+engine+'-story-'+name+'.png',clip:await p.locator('#windowBox').boundingBox()});
  const check=async (split,reading='discussion')=>{
    await p.waitForFunction(on=>!document.querySelector('#foldGhost') &&
      document.querySelector('.journey[data-journey=storage]:not([hidden])')?.hasAttribute('data-split-reader')===on,split);
    await p.waitForTimeout(205);
    await at('storage',reading);
    const result = await story.evaluate(el=>{
      const get=s=>el.querySelector(s).getBoundingClientRect();
      const c = get('.o-comments'), reply = get('.o-comments .o-reply'), cover = get('.o-cover'),
        header=get('.replica-route-header'), foot=get('.o-footer');
      return {split:c.left>cover.right, visible:reply.bottom>header.bottom && reply.top<foot.top,
        below:c.bottom<=foot.top+1, starts:get('.o-comments h2').top>=header.bottom-1,
        measured:HimaBench.snapshot().component.dual};
    });
    assert.equal(result.measured,split);
    assert.equal(result.split,split);
    if(reading==='discussion') assert.ok(result.visible,JSON.stringify(result));
    if(split) assert.ok(result.below,JSON.stringify(result));
  };
  try {
    await p.goto(root+'os7.html?page=discover&os=harmony&model=xt&pose=2&motion=reduce');
    await at('discover','0');
    assert.equal(await p.locator('.discover-page .channel-tab:visible').count(),3);
    const lead = p.locator('.d19-open:visible').first();
    await lead.click();
    await at('storage','default');
    await check(false,'default');
    await story.locator('.o-footer [data-comments]').click();
    await check(false);
    await story.locator('.o-reply [data-like]').first().click();
    await story.locator('.replica-write').click();
    await story.locator('textarea').fill('这段评论只留作本地草稿');
    await story.locator('.replica-comment-form [type=submit]').click();
    await shot('phone');
    await p.click('#foldToggle'); await check(false); // XT middle panel
    await p.click('#foldToggle'); await check(true);
    await shot('dual');
    await p.click('#rawView');await check(false);
    await p.click('#targetView');await check(true);
    await p.click('#platforms [data-os=ios]');
    await p.selectOption('#device','duo');
    await check(true);
    await shot('ios');
    await p.click('#platforms [data-os=android]');
    await p.selectOption('#device','fold7');
    await check(false);
    assert.equal(await story.locator('.o-reply [data-like]').first().getAttribute('aria-pressed'),'true');
    await story.locator('.replica-write').click();
    assert.equal(await story.locator('textarea').inputValue(),'这段评论只留作本地草稿');
    await story.locator('.replica-comment-form [type=submit]').click();
    const q = new URL(p.url()).searchParams;
    assert.equal(q.get('sample'),'storage');assert.equal(q.get('stateId'),'discussion');
    assert.ok(!decodeURIComponent(p.url()).includes('草稿'));
    await p.reload();await check(false);
    await story.locator('.j-flow').evaluate(el=>{el.scrollTop=0;});
    await at('storage','default');
    await story.locator('[data-route-back]').click(); await at('discover','0');
    await p.fill('#pageQuery','discover');
    await p.click('#pageTree [data-record="discover/3"]');await at('discover','3');
    await p.reload(); await at('discover','3');
    await p.fill('#pageQuery','discover');
    await p.click('#pageTree [data-record="discover/0"]');await at('discover','0');
    assert.equal(await p.locator('.discover-page .channel-tab:visible').count(),3);
    await p.goto(root+'index.html?page=discover');
    await p.locator('.d19-open:visible').first().click();
    await story.locator('.o-footer [data-comments]').click();
    await story.locator('.o-reply').first().waitFor();
    assert.deepEqual(errors,[]);
    console.log(engine,'D19 article, replies, raw+target, fold, draft, reload, legacy link and original PASS');
  } catch(e) {
    console.error(p.url(),await p.evaluate(()=>[window.HimaBench?.snapshot()?.record?.pageId,window.HimaBench?.snapshot()?.record?.stateId]));
    await p.screenshot({path:out+'/'+engine+'-story-failure.png'});
    throw e;
  } finally {await b.close();}
})();
