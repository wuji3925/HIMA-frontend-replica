// Check the five support icons on both leaves as they turn from row to column.
// Underlying settled DOM alone cannot catch a label covering a moving icon.
const assert=require('node:assert/strict');
const cases=require('./review-windows.cjs');
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.env.ENGINE||'chromium';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
async function checkWindows({cases,large}){
  await document.fonts.ready;
  const $=id=>document.getElementById(id);
  const issues=[];
  for(const c of cases) {
    Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
    for(const k of ['width','height','fold','split'])$(k).value=c[k]??(k==='fold'?'none':1);
    $('bigText').checked=large || !!c.big;
    BenchHost.refresh();
    await new Promise(requestAnimationFrame);
    const layout=BenchHost.layout(), mine=document.querySelector('.mine-content');
    const home=mine.closest('.plain-scroll');
    home.scrollTop=0;
    const sections=[...mine.querySelectorAll('.settings-list')], icons=mine.querySelector('.shortcuts');
    const width=group=>getComputedStyle(group).gridTemplateColumns.split(' ').length;
    const fail=(msg,...numbers)=>issues.push([c.model,c.width,c.height,msg,...numbers]);
    const rect=e=>e.getBoundingClientRect();
    const topCount=new Set(sections.map(el=>Math.round(rect(el).top))).size;
    if(sections.length!==3||sections.some(list=>list.childElementCount!==5))fail('missing group');
    if(width(icons)!==layout.accountQuickColumns)fail('shortcut count',width(icons),layout.accountQuickColumns);
    if(topCount!==4-layout.accountGroups)fail('group count',topCount,layout.accountGroups);
    if(layout.accountGroups===2 && width(sections[2])!==5)fail('wrong utility count');
    if(home.scrollWidth>home.clientWidth+1)fail('wide',home.clientWidth,home.scrollWidth);
    if(layout.accountGroups!==1 && layout.dashboardRoom>=480 && !c.edge && !c.contentEdge) {
      if(mine.offsetHeight>layout.dashboardRoom+1)fail('leading cards too tall',mine.offsetHeight,layout.dashboardRoom);
      const button=sections[2].lastElementChild, b=rect(button);
      const point=document.elementFromPoint(b.x+b.width*.5,b.bottom-3);
      if(!button.contains(point))fail('about obscured',point?.className?.toString().slice(0,25));
    }
    for(const el of mine.querySelectorAll('button')){
      if(el.clientWidth+1<el.scrollWidth || el.clientHeight+1<el.scrollHeight)
        fail('overflow '+el.textContent.trim(),el.scrollHeight,el.clientHeight);
    }
    for(const el of icons.children) {
      const text=rect(el.querySelector('small')), icon=rect(el.querySelector('i'));
      if(icon.width<4 || text.right>icon.left+1)fail('shortcut',el.textContent,text.right,icon.left);
    }
    const utils=sections[2];
    const clock=sections[0].querySelector('circle[fill=white]');
    if(clock && getComputedStyle(clock).fill===getComputedStyle(clock).stroke)fail('clock');
    utils.lastElementChild.scrollIntoView({behavior:'instant',block:'center'});
    const p=rect(utils.lastElementChild);
    if(!utils.lastElementChild.contains(document.elementFromPoint(p.x+p.width*.5,p.y+p.height*.5)))fail('unreachable');
  }
  return issues;
}
function inspect(){
  const read=frame=>{
    const mine=frame.querySelector('.mine-content');
    const issues=[];
    const box=e=>{
      let x=0,y=0;
      for(let o=e;o&&o.id!=='frame';o=o.offsetParent){x+=o.offsetLeft;y+=o.offsetTop;}
      return [x,y,e.offsetWidth,e.offsetHeight];
    };
    const cards=[...mine.querySelectorAll('.profile,.shortcuts button,.settings-list')].map(box);
    for(const [i,[x,y,w,h]] of cards.entries()){
      for(const [u,v,r,s] of cards.slice(i+1)){
        if(Math.min(u+r,x+w)-Math.max(u,x)>1 && Math.min(v+s,y+h)-Math.max(v,y)>1)
          issues.push(['collision',i,[x,y,w,h],[u,v,r,s]]);
      }
    }
    // A slanted leaf shears the viewport rectangles, including empty
    // triangular corners in both icon and label bounds. Invert just that
    // outer projection; retain the actual per-icon and per-label motion.
    const support=mine.querySelector('.settings-list:last-child');
    const face=frame.closest('#windowBox').parentElement;
    const css=face.style.transform;
    const m=css.startsWith('matrix(')?new DOMMatrixReadOnly(css):new DOMMatrixReadOnly();
    const rect=el=>{
      const r=el.getBoundingClientRect();
      const left=r.left/m.a, right=r.right/m.a;
      const top=(r.top-Math.min(m.b*left,m.b*right))/m.d;
      const bottom=(r.bottom-Math.max(m.b*left,m.b*right))/m.d;
      return {left,right,top,bottom,width:right-left,height:bottom-top};
    };
    const hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1.5 &&
      Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1.5;
    const icons=[...support.querySelectorAll('button>svg:first-child')].map(rect);
    const labels=[...support.querySelectorAll('span')].filter(el=>+getComputedStyle(el).opacity>.08);
    for(const [i,a] of icons.entries()){
      if(!a.width || !a.height)issues.push(['empty icon',i]);
      if(icons.slice(i+1).some(b=>hit(a,b)))issues.push(['adjacent icons',i]);
      for(const el of labels){
        const range=document.createRange();range.selectNodeContents(el);
        if(hit(a,rect(range)))issues.push(['label covers icon',i,el.textContent]);
      }
    }
    return {issues,cards};
  };
  return document.getElementById('foldGhost') ? [...window.mineShadow.querySelectorAll('#frame')].map(read) :
    [read(document.getElementById('frame'))];
}
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  try{
    const page=await b.newPage({viewport:{width:1536,height:1000},locale:'zh-CN',reducedMotion:'no-preference'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      const original=Element.prototype.attachShadow;
      Element.prototype.attachShadow=function(...args){
        const s=original.apply(this,args);
        if(this.id==='foldGhost')window.mineShadow=s;
        return s;
      };
    });
    const sweep=process.env.HINGE_SWEEP==='1';
    for(const large of [false,true]){
      const query='page=mine&os=harmony&model=xt&pose=1&bigText='+large+'&theme='+(large?'dark':'light');
      await page.goto(root+'os7.html?motion=reduce&'+query);
      await page.waitForFunction(()=>window.HimaBench?.snapshot().record?.pageId==='mine');
      const issues=await page.evaluate(checkWindows,{cases,large});
      assert.equal(issues.length,0,JSON.stringify(issues.slice(0,8)));
      await page.goto(root+'os7.html?motion=full&'+query);
      await page.waitForFunction(()=>window.HimaFold && window.HimaBench?.snapshot().record?.pageId==='mine');
      const rect=await page.locator('#foldSlider').boundingBox();
      const move=t=>page.mouse.move(Math.round(rect.x+9+(rect.width-18)*t),rect.y+rect.height/2);
      const check=async()=>{
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
        return page.evaluate(inspect);
      };
      await page.evaluate(()=>document.fonts.ready);
      const [initial]=await check();
      await move(.5);await page.mouse.down();
      await page.waitForFunction(()=>document.querySelector('#foldGhost:not([data-loading])') && !document.getElementById('foldHold'));
      const trail=new Map(), values=new Set();
      const forward=sweep?Array.from({length:101},(_,i)=>(100+i)/200):
        [.50,.51,.58,.65,.68,.7,.71,.72,.73,.74,.75,.76,.77,.78,.79,.8,.81,.82,.83,.86,.90,.97,1];
      for(const f of [...forward,.90,.82,.80,.76,.73,.72,.68,.51,.50,1]){
        await move(f);
        const [a,b]=await check();
        assert.deepEqual(a.issues,[],'left '+f+' '+JSON.stringify(a.issues));
        assert.deepEqual(b.issues,[],'right '+f+' '+JSON.stringify(b.issues));
        assert.deepEqual(a.cards,b.cards);
        if(trail.has(f))assert.deepEqual(a,trail.get(f),'reversal '+f);
        trail.set(f,a);
        values.add(await page.locator('#foldSlider').inputValue());
      }
      await page.mouse.up();
      await page.waitForFunction(()=>!document.getElementById('foldGhost') && BenchHost.cfg.pose===0);
      const [end]=await check();
      assert.deepEqual(trail.get(.5),initial);
      assert.deepEqual(trail.get(1),end);
      if(sweep)assert(values.size>=98);
      await page.locator('.mine-content .shortcuts button').last().click();
      await page.waitForFunction(()=>HimaBench.snapshot().record?.pageId==='orders');
      console.log(engine,'mine',large?'large/dark':'default',cases.length,'windows',values.size,'slider positions and order entry');
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
