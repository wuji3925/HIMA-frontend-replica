// Screen solid surfaces for invisible controls. Photograph the two trial
// overlays separately. This is a regression heuristic, not an accessibility
// conformance test. Other image overlays still need visual review.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs'), assert=require('node:assert/strict');
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const out=process.env.OUT||'output/playwright/postures';
const engine=process.env.ENGINE||'chromium';
const cases=[['android','tri',0],['android','fold7',1],['harmony','xt',0],['harmony','purax',1],['ios','duo',0],['ios','iphone',0]];
function read([os,model,pose]) {
  const cfg=BenchHost.cfg;
  Object.assign(cfg,{os,model,pose,basis:'engineering'});
  BenchHost.selectProfile();
  const screen=document.querySelector('#screen');
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const parse=c=>{
    ctx.clearRect(0,0,1,1);ctx.fillStyle=c;ctx.fillRect(0,0,1,1);
    return [...ctx.getImageData(0,0,1,1).data];
  };
  const lum=([r,g,b])=>[r,g,b].map(v=>v/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
  const issues=[], frame=screen.closest('#frame'), active=screen.querySelector('.journey:not([hidden])');
  let picture=null;
  for (const control of screen.querySelectorAll('.axis-status,.journey:not([hidden]) .replica-route-bar > :is(button,strong),.journey:not([hidden]) .status-bar,.journey:not([hidden]) .j-foot button')) {
    const front=getComputedStyle(control);
    if(!control.offsetWidth || front.visibility==='hidden' || control.closest('[inert],[hidden]')) continue;
    // Vertical system controls can be children of a route, yet sit outside
    // its bounds. Composite those controls against the side inset itself.
    const side=frame.dataset.axis!=='none' && control.matches('.axis-status,[data-route-back]');
    // Trial forms place the time and the signal icons over two different
    // siblings. The ancestor background is not what is actually visible.
    // Sample the composited pixels in those two places below.
    if(control.matches('.status-bar') && active?.matches('[data-journey=drive]:has(.trial-art)')) {
      const clock=control.querySelector('.status-time');
      const icons=getComputedStyle(control,'::after');
      const r=control.getBoundingClientRect(),t=clock.getBoundingClientRect();
      const z=r.width/control.offsetWidth;
      const left=Math.floor(r.left),top=Math.floor(r.top);
      picture={clip:{x:left,y:top,width:Math.ceil(r.right)-left,height:Math.ceil(r.bottom)-top},
        clock:[t.left-left,t.top-top,t.width,t.height,parse(getComputedStyle(clock).color)],
        signal:[r.right-left-(parseFloat(front.paddingRight)+parseFloat(icons.width))*z,
          r.top-top+(r.height-parseFloat(icons.height)*z)/2,parseFloat(icons.width)*z,
          parseFloat(icons.height)*z,parse(icons.backgroundColor)]};
      continue;
    }
    let node=control,sum=0,bg=[0,0,0],alpha=1;
    while (node && sum<.999 && node!==screen) {
      const css=getComputedStyle(node);
      if(css.backgroundImage!=='none'||css.mixBlendMode!=='normal'||css.filter!=='none')break;
      alpha*=+css.opacity;
      const c=parse(css.backgroundColor);
      const factor=(1-sum)*c[3]/255;
      bg=bg.map((v,i)=>v+c[i]*factor);sum+=factor;
      node=side && node===control ? frame : node.parentElement;
    }
    if(sum<.999||alpha<.5)continue;
    // The time can be white over a dark poster while network indicators
    // are black over the adjacent form. Inspect both painted foregrounds.
    const name=control.getAttribute('aria-label')||control.className||control.tagName;
    const inks=[[name,front.color]];
    if(control.matches('.status-bar')) {
      const clock=control.querySelector('.status-time');
      if(clock?.offsetWidth) inks.push(['clock',getComputedStyle(clock).color]);
      const icons=getComputedStyle(control,'::after');
      if(icons.content!=='none' && icons.display!=='none') inks.push(['signal',icons.color]);
    }
    for(const [part,color] of inks) {
      const fg=parse(color);
      const a=lum(fg),b=lum(bg);
      const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      if(fg[3]>150&&ratio<2.5&&(!control.matches('strong')||control.textContent.trim()))
        issues.push([active?.dataset.journey||'root',model,part,
          Math.round(10*ratio)/10,fg.slice(0,3),bg.map(Math.round)]);
    }
  }
  return {issues,picture};
}
async function sample({png,regions}) {
  const im=new Image();im.src='data:image/png;base64,'+png;await im.decode();
  const canvas=document.createElement('canvas');
  canvas.width=im.width;canvas.height=im.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(im,0,0);
  const lum=([r,g,b])=>[r,g,b].map(v=>v/255).map(v=>v<.04045?v/12.92:((v+.055)/1.055)**2.4)
    .reduce((s,c,i)=>s+c*[.2126,.7152,.0722][i],0);
  const out=[];
  for(const [key,[x,y,w,h,fg]] of Object.entries(regions)) {
    if(!(w>2&&h>2&&fg[3]>150)) throw Error('Cannot read '+key);
    const pixels=ctx.getImageData(Math.round(x),Math.round(y),Math.floor(w),Math.floor(h)).data;
    // The median is robust to a narrow text stroke and edge antialiasing.
    const channels=[[],[],[]];
    for(let i=0;i<pixels.length;i+=4)for(let j=0;j<3;j++)channels[j].push(pixels[i+j]);
    const bg=channels.map(v=>v.sort((a,b)=>a-b)[Math.floor(v.length/2)]);
    const a=lum(fg),b=lum(bg);
    out.push([key,(Math.max(a,b)+.05)/(Math.min(a,b)+.05),fg.slice(0,3),bg]);
  }
  return out;
}
(async()=>{
  const browser=await pw[engine].launch(), errors=[],checks=[],composites=[];
  try {
    const p=await browser.newPage();
    await p.goto(root+'os7.html?motion=reduce');
    const states=await p.evaluate(()=>HimaBench.ledger.map(r=>[r.pageId,r.stateId,r.domain]));
    await p.close();
    const todo=states.filter(([k])=>!process.env.ONLY||new RegExp(process.env.ONLY).test(k));
    let n=0;
    await Promise.all(Array.from({length:Number(process.env.WORKERS)||2},async()=>{
      const tab=await browser.newPage({viewport:{width:1540,height:1024},reducedMotion:'reduce'});
      tab.on('pageerror',e=>errors.push(e.message));
      while(todo.length){
        const [sampleId,stateId,page]=todo.shift();
        const params=new URLSearchParams({page,motion:'reduce',...(sampleId===page?{channel:stateId}:{sample:stateId==='comments'?'comments':sampleId,stateId})});
        await tab.goto(root+'os7.html?'+params);
        await tab.waitForFunction(([id,state])=>{
          const r=window.HimaBench?.snapshot()?.record;
          return r?.pageId===id && r?.stateId===state;
        },[sampleId,stateId]);
        for(const theme of ['light','dark']){
          if(theme==='dark')await tab.evaluate(()=>document.querySelector('[data-setting=theme] [data-value=dark]').click());
          for (const c of cases) {
            const result=await tab.evaluate(read,c);
            for (const issue of result.issues) checks.push([theme,stateId,...issue]);
            if(result.picture) {
              const {clip,...regions}=result.picture;
              const png=(await tab.screenshot({clip})).toString('base64');
              for(const signal of await tab.evaluate(sample,{png,regions})) {
                const entry=[theme,stateId,sampleId,c[1],...signal];
                composites.push(entry);
                // A tighter project target for the known, fixed poster set.
                if(signal[1]<(signal[0]==='clock'?4.5:3)) checks.push(entry);
              }
            }
            n++;
          }
        }
      }
      await tab.close();
    }));
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(out+'/'+engine+'-headers.json',JSON.stringify({n,checks,errors,composites},null,2));
    console.log(engine,n,'states × windows × themes;',checks.length,'flags',errors.slice(0,2));
    assert.equal(n,states.filter(([id])=>!process.env.ONLY||new RegExp(process.env.ONLY).test(id)).length*2*cases.length);
    assert.deepEqual(errors,[]);
    if(checks.length && process.env.STRICT)process.exitCode=1;
  }finally {await browser.close();}
})();
