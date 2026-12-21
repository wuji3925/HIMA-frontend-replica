// The same state must survive a fold, a platform switch and a local modal.
// The D19 avatar sample reuses the existing thumbnail. Never export user input.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium';
const out=process.env.OUT||'output/playwright/profile';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  fs.mkdirSync(out,{recursive:true});
  try{
    const p=await b.newPage({viewport:{width:1500,height:1000},locale:'zh-CN',hasTouch:true});
    p.setDefaultTimeout(process.env.TEST_PROXY?40000:6500);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    const el=s=>p.locator('.journey:not([hidden]) '+s).first();
    const save=async s=>p.screenshot({path:out+'/'+engine+'-profile-'+s+'.jpg',clip:await p.locator('#windowBox').boundingBox(),quality:90});
    const next=async id=>{
      await p.waitForFunction(name=>window.HimaBench?.snapshot()?.record?.pageId===name &&
        document.querySelector('.journey:not([hidden])')?.dataset.journey===name &&
        !document.querySelector('#foldGhost,#frame.reflowing'),id);
      await p.waitForTimeout(325);
    };
    async function fold(i,id){
      await p.click('#foldStops [data-pose="'+i+'"]');
      await p.waitForFunction(v=>BenchHost.cfg.pose===v,i);await next(id);
    }
    const hit=async s=>{
      const details=await el(s).evaluate(node=>{
        const r=node.getBoundingClientRect();
        const target=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        return [node.contains(target),target?.tagName,target?.className,r.toJSON()];
      });
      assert.ok(details[0],s+' '+JSON.stringify(details));
    };
    for (const args of ['os=harmony&model=purax&pose=1','os=harmony&model=xt&pose=1','os=android&model=fold7&pose=0&fold=table','os=ios&model=iphone&width=852&height=393']){
      await p.goto(root+'os7.html?'+args+'&page=mine&sample=editSignature&ime=true&bigText=true&theme=dark');
      await next('editSignature');
      const field=el('.cp-edit-signature input');
      await field.fill('只在预览里测试');
      await p.waitForTimeout(80);
      await save(args.split('model=')[1].split('&')[0]);
      assert.ok(await p.locator('#keyboard').isVisible());
      await hit('.cp-edit-signature input');
      const sc=await el('.j-flow').boundingBox(),kb=await p.locator('#keyboard').boundingBox();
      assert.ok(sc.y+sc.height<=kb.y+1,JSON.stringify({args,sc,kb}));
      await el('[data-go=applySignature]').scrollIntoViewIfNeeded();
      await hit('[data-go=applySignature]');
      console.log(engine,args,'keyboard OK');
    }
    await p.goto(root+'os7.html?os=harmony&model=xt&pose=2&page=mine&sample=profile');
    await next('profile');
    const saved=await el('.cp-signature span').textContent();
    await el('.cp-signature').click();await next('editSignature');
    await el('input').fill('三屏切换草稿');
    await fold(1,'editSignature');await fold(0,'editSignature');
    assert.equal(await el('input').inputValue(),'三屏切换草稿');
    for(const os of ['ios','android','harmony']){
      await p.click('#studio [data-os='+os+']');await next('editSignature');
      assert.equal(await el('input').inputValue(),'三屏切换草稿');
      assert.ok(!decodeURIComponent(p.url()).includes('草稿'));
    }
    await el('[data-go=back]').click();await next('profile');
    assert.equal(await el('.cp-signature span').textContent(),saved);
    await el('.cp-signature').click();await next('editSignature');
    await el('input').fill('只在预览里测试');
    assert.equal(await el('.cp-edit-signature small').textContent(),'7/16');
    await el('[data-go=applySignature]').click();await next('profile');
    assert.equal(await el('.cp-signature span').textContent(),'只在预览里测试');
    await p.selectOption('#device','xt');await next('profile');await fold(1,'profile');
    await el('.cp-photo').click();await next('avatarView');
    await fold(2,'avatarView');
    assert.equal(await el('.j-flow').evaluate(e=>e.offsetTop),0);
    await el('.cp-avatar-full').click();await next('profile');
    assert.equal(await el('.cp-signature span').textContent(),'只在预览里测试');
    await p.goto(root+'os7.html?os=ios&model=duo&pose=1&page=mine&sample=avatarView');
    await next('avatarView');
    for (const i of [0,1]){
      await fold(i,'avatarView');
      await hit('[data-route-back]');
      await save('duo-'+i);
    }
    await el('[data-route-back]').click();await next('profile');
    await p.goto(root+'os7.html?os=harmony&model=xt&pose=2&page=discover&sample=announcements');
    await next('announcements');
    for(const i of [1,0,2]){
      await fold(i,'announcements');
      const a=await el('.o-reader').evaluate(el=>{
        const imgs=[...el.querySelectorAll('.o-cover img,.o-news>img')];
        return [getComputedStyle(el).display,el.closest('.journey').classList.contains('o-overlay'),
          imgs.map(i=>[i.width,i.height,i.naturalWidth,i.naturalHeight]),
          HimaArt.handoff().active.map(a=>a.id)];
      });
      assert.equal(a[0]==='grid',i!==2);
      assert.equal(a[1],i===2);
      assert.equal(a[2].length,4);
      for(const [w,h,iw,ih] of a[2])assert.ok(Math.abs(w/h-iw/ih)<.025,JSON.stringify(a));
      assert.ok(a[3].includes('art.bulletins'),JSON.stringify(a));
      await save('announcements-'+i);
    }
    await el('[data-go=noticeDetail]').click();await next('noticeDetail');
    await el('[data-route-back]').click();await next('announcements');
    assert.deepEqual(errors,[]);
    console.log(engine,'profile, signature, avatar, announcements and return PASS');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
