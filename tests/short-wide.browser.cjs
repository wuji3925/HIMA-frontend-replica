// The geometry of the scrollport alone is insufficient. The image can be
// inside its own box, yet covered by a fixed action or by a whole other pane.
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const { limits, resolve } = require('../layout-rules');
const assert = require('node:assert/strict');
const engine = process.env.ENGINE || 'chromium';
const root = process.env.ROOT || 'http://127.0.0.1:4174/';
const low = c => resolve({...c, basis:'engineering', safe:true, detail:true}).low;
const short = require('./review-windows.cjs').filter(c=>(c.rotated || c.model==='purax' && c.pose===1) && low(c));
const windows = [...short];
const xt = short.find(c=>c.model==='xt');
for (const width of [limits.content.width[1], limits.showroom.width, limits.detail.width])
  for (const d of [-1,0,1]) windows.push({...xt,width:width+d,edge:width});
const room = resolve({...xt,basis:'engineering',safe:true,detail:true}).H;
for (const d of [-1,0,1]) windows.push({...xt,height:xt.height+limits.content.height[0]-room+d,edge:'H'});
const checks=[
  ['car','tires','.j-tires img','.j-tires + p'],
  ['car','tires','.j-tires img','.j-tires + p','m6'],
  ['car','air','.j-cabin img','.j-cabin strong'],
  ['car','air','.j-cabin img','.j-cabin strong','m6'],
  ['car','battery','.j-power img','.j-power button'],
  ['car','battery','.j-power img','.j-power button','m6'],
  ['service','booking','.j-vehicle img','.j-vehicle>div'],
  ['service','booking','.j-vehicle img','.j-vehicle>div','m6-electric'],
  ['mine','points','.cp-credit img','.cp-credit b'],
  ['discover','event','.j-body>.j-banner'],
  ['service','travel','.j-pair .j-banner','.j-body>.j-grid'],
  ['service','travel','.j-pair .j-banner','.j-body>.j-grid','charter'],
  ['service','stationDC','.j-empty img','.j-empty'],
  ['car','report','.j-empty img','.j-empty'],
  ['mine','serviceOrders','.j-empty img','.j-link'],
  ['discover','film','.j-body>.j-banner','.j-body p'],
  ['discover','storage','.o-cover img'],
  ['discover','noticeDetail','.o-cover img'],
  ['discover','arrow','.o-cover img'],
  ['discover','ota','.o-cover img'],
  ['service','guideArticle','.o-cover img'],
  ['service','config','.o-preview img','.o-tabs .chosen'],
  ['service','config','.o-preview img','.o-tabs .chosen','rims'],
];
async function inspect({windows,selector,caption,id,state}){
  const fail=[],tick=()=>new Promise(requestAnimationFrame), route=document.querySelector('.journey:not([hidden])');
  const $=s=>route.querySelector(s);
  await document.fonts.ready;
  await Promise.all([...route.querySelectorAll('img')].map(img=>img.decode()));
  for(const c of windows){
    Object.assign(BenchHost.cfg,{os:c.os,model:c.model,pose:c.pose,basis:'engineering'});
    BenchHost.selectProfile(true,c);
    await tick(); await tick();
    const L=BenchHost.layout(),snap=HimaBench.snapshot();
    const problem=(tag,...v)=>fail.push([id,state,c.model+c.pose,c.width,c.height,tag,...v]);
    if(L.w!==c.width||L.h!==c.height||snap.record.pageId!==id||snap.record.stateId!==state)
      problem('wrong scene',L.w,L.h,snap.record.pageId,snap.record.stateId);
    const image=$(selector), m=HimaArt.measureImage(image);
    const flow=$('.j-flow'),r=flow.getBoundingClientRect(), scale=r.width/flow.offsetWidth;
    const head=$('.replica-route-header').getBoundingClientRect();
    const bottom=Math.min(r.bottom,...[...route.querySelectorAll('.o-footer,.j-foot,.o-cost')].map(el=>el.getBoundingClientRect().top));
    const H=HimaLayout.limits.content.height[0],W=HimaLayout.limits.detail.width;
    const visible=s=>{
      const e=$(s),a=e.getBoundingClientRect();
      if(!a.width||!a.height||a.top<head.bottom-scale||a.bottom>bottom+scale)
        problem(s,'not visible',Math.round((a.top-head.bottom)/scale),Math.round((bottom-a.bottom)/scale));
    };
    // The Duo cover moves the back button into the system control strip.
    // Check the flow against content bounds, the entire route against the
    // application window, and the back button against the actual frame.
    const frame=document.querySelector('#windowBox').getBoundingClientRect();
    const back=$('[data-route-back]').getBoundingClientRect();
    if(flow.scrollWidth>flow.clientWidth+1||route.scrollWidth>route.clientWidth+L.axisWidth+1||
       back.left<frame.left-1 || back.right>frame.right+1)problem('x overflow',flow.scrollWidth,route.scrollWidth);
    if(m.croppedPercent>.15 || m.stretched || !m.slot[0] || m.viewport.underAction>.1)
      problem('crop or under action',m.croppedPercent,m.viewport);
    if(L.low!== (L.H<H))problem('wrong height class',L.H,L.low);
    if(!L.low)continue;
    if(m.viewport.exposed<99.5)problem('only part of image',m.viewport.exposed);
    if(caption)visible(caption);
    if(id==='config' && state==='rims' && flow.clientWidth>=HimaLayout.limits.showroom.width){
      visible('.o-tiles img');
      const slot=$('.o-tiles img').getBoundingClientRect();
      if(Math.abs(slot.width-slot.height)>1)problem('non-square wheel');
    }
    if(['storage','noticeDetail','arrow'].includes(id)){
      const lead=flow.clientWidth>=HimaLayout.limits.content.width[1];
      const side=getComputedStyle($('.o-reader')).display==='grid';
      if(snap.component.lead!==side||side!==lead||snap.component.dual)problem('article annotation');
      if(lead)visible('.o-paper h1');
    }
    if(id==='travel') {
      const tabs=$('.j-body>.j-grid').getBoundingClientRect(),art=image.getBoundingClientRect();
      if(snap.component.dual!== (flow.clientWidth>=W) ||
        (snap.component.dual ? tabs.bottom>art.top+scale : tabs.right>art.left+scale)) problem('travel arrangement');
    }
    if(id==='stationDC' && getComputedStyle($('.j-empty')).flexDirection!=='row')problem('empty state');
  }
  return fail;
}
(async()=>{
  const browser=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const p=await browser.newPage({viewport:{width:1580,height:1100},locale:'zh-CN'});
  p.setDefaultTimeout(process.env.TEST_PROXY?45000:12000);
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  let count=0;
  try{
    for(const [page,id,selector,caption,state='default'] of checks){
      if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(id))continue;
      const query=new URLSearchParams({page,sample:id,stateId:state,model:'xt',os:'harmony',pose:2,motion:'reduce'});
      await p.goto(root+'os7.html?'+query);
      await p.waitForFunction(id=>window.HimaBench?.snapshot()?.record.pageId===id,id);
      const fail=await p.evaluate(inspect,{windows,selector,caption,id,state});
      if(fail.length)console.log(id,state,fail.length,JSON.stringify(fail.slice(0,6)));
      issues.push(...fail);
      count+=windows.length;
    }
    console.log(engine,count,'landscapes, compact covers and boundary cases,',issues.length,'issues');
    assert(count>0);
    assert(!issues.length,JSON.stringify(issues.slice(0,4)));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
