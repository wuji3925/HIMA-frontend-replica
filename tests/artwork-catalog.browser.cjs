// Follow the generated Markdown table links, including the placement chosen
// when the same component holds several files and a product has its own route.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
const {art}=require('../media-rules.js');
const engine=process.env.ENGINE||'chromium';
const out=process.env.OUT||'output/playwright/artwork-links';
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const base='https://wuji3925.github.io/HIMA-frontend-replica/';
const tables=[...fs.readFileSync('ARTWORK.md','utf8').matchAll(/^\| \[([^\]]+)\]\((https:\/\/[^)]+)\) \|/gm)];
const links=new Map();
for(const [,label,href] of tables){
  const url=new URL(href);
  if(!url.searchParams.has('art'))continue;
  const id='art.'+url.searchParams.get('art'),rule=art.find(r=>r.id===id);
  assert.equal(rule.title,label);
  assert.equal(url.origin+url.pathname,base+'os7.html');
  links.set(url.search,{id,label,asset:rule.sample.slice(2)});
}
assert.equal(new Set([...links.values()].map(r=>r.id)).size,art.filter(r=>r.sample).length);
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const b=await pw[engine].launch(process.env.TEST_PROXY?{proxy:{server:process.env.TEST_PROXY}}:{});
  const p=await b.newPage({viewport:{width:1480,height:980},locale:'zh-CN',reducedMotion:'reduce'});
  p.setDefaultTimeout(process.env.TEST_PROXY?32000:8500);
  const errors=[],seen=new Set(),issues=[];
  p.on('pageerror',e=>errors.push([p.url(),e.message]));
  p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()]);});
  let total=0;
  try{
    for(const [query,{id,label,asset}] of links){
      if(process.env.ONLY && !new RegExp(process.env.ONLY).test(id))continue;
      if(process.env.EVERY!=='1' && seen.has(id))continue;
      const params=new URLSearchParams(query);
      try{
        await p.goto(root+'os7.html'+query);
        await p.waitForFunction(()=>document.getElementById('mediaGuide')?.open &&
          document.querySelector('#artSource img')?.naturalWidth>0 &&
          document.getElementById('artTest')?.getAttribute('aria-busy')==='false');
        const measured=await p.evaluate(id=>{
          const rule=HimaArtSizes.rules[id], scene=HimaArt.currentScene();
          const links=HimaArt.handoff().active.find(a=>a.id===id)?.items.filter(i=>i.asset)||[];
          const $=q=>document.querySelector(q);
          const n=$('#artCurrent select')?.value;
          const sample=links[n];
          return {page:scene,expected:rule.scene.replace(/\/default$/,''),title:$('#artTitle').textContent,set:$('#artSet').value,
            image:$('#artSource img').getAttribute('src'),n,asset:sample?.asset,measured:!!sample?.measurement,
            matrix:sample?.matrixIndex,slots:links.length,model:BenchHost.cfg.model,pose:String(BenchHost.cfg.pose)};
        },id);
        assert.equal(measured.page,measured.expected,'wrong background page');
        assert.equal(measured.title,label);
        assert.equal(measured.set,params.get('artSet'),'group');
        assert.equal(measured.model,params.get('model'),'model');
        assert.equal(measured.pose,params.get('pose'),'pose');
        assert.equal(measured.n,params.get('artItem'),'asset index');
        assert.equal(measured.asset,asset,'measured asset');
        assert(measured.image.endsWith(asset),'wrong illustration');
        assert.ok(measured.measured && Number.isInteger(measured.matrix),JSON.stringify(measured));
        if(!seen.has(id)&&process.env.SHOTS==='1')
          await p.screenshot({path:out+'/'+engine+'-'+id+'.jpg',quality:88});
      }catch(e){
        console.log('FAIL',id,query,e.message.slice(0,250));
        issues.push({id,query,error:e.message});
        if(issues.length>=6)break;
      }
      seen.add(id);
      total++;
      if(total%100===0)console.log(engine,total,'links',issues.length,'issues');
    }
    console.log(engine,total,'links',seen.size,'illustrations',issues.length,'wrong targets',errors.length,'errors');
    fs.writeFileSync(out+'/'+engine+'-art-links.json',JSON.stringify({total,rules:[...seen],errors,issues}));
    assert.deepEqual(issues,[]);
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
