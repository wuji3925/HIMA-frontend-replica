// Build a local review pack from the real workbench controls. Keep the full
// catalogue in the web app, export only the current page and active rules here.
// Run after capture-postures.cjs. No reference frame, file URL or user draft is read.
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const {inventory,fileBudget,budgetText,sceneKey}=require('../media-rules.js');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const out=path.resolve(process.env.OUT||'output/playwright/fold26');
const all=process.argv.includes('--all');
const resume=process.argv.includes('--resume');
const src=path.join(out,'after'),dest=path.join(out,all?'handoff-all':'handoff');
const root=process.env.ROOT||'http://127.0.0.1:4174/';
const live='https://wuji3925.github.io/HIMA-frontend-replica/';
const {ledger,profiles}=JSON.parse(fs.readFileSync(path.join(src,'cases.json')));
const names=['car-0','service-0','showroom-v8','home-default','guideArticle-default','stationMap-map',
  'contact-draft','purchase-default','discover-0','ota-default','select-0','mine-0',
  'tires-m6','manualVersion-default','destination-default','bank-default','finance-ratio','noticeDetail-comments'];
const scenes=all ? ledger : names.map(k=>ledger.find(r=>r.key===k));
assert(scenes.every(Boolean));
assert.equal(new Set(profiles.map(p=>p.id)).size,profiles.length);
const write=(name,data)=>{
  assert(!/file:|\/Users\/|http:\/\/127\.0\.0\.1|localhost:|QA-/.test(data),'local data '+name);
  fs.writeFileSync(path.join(dest,name),data);
};
const title=r=>[r.title,r.state].filter(Boolean).join(' · ');
const clean=text=>String(text).replace(/\s+/g,' ').replaceAll('|','｜').trim();
const sum=(rows)=>rows.flatMap(g=>g.items.map(it=>{
  const m=it.measurement;
  if(!m)return null;
  assert(!m.stretched,g.id+' stretched');
  return g.id+' '+m.slot.join('×')+'，裁切 '+m.croppedPercent+'%'+
    (m.viewport?'，净露出 '+m.viewport.exposed+'%':'');
})).filter(Boolean);
// Verify in the direction a reviewer reads the annotated image. The full
// export also lists small assets, other carousel slides and off-screen rows.
// A repeated URL may have several crops or different amounts of occlusion.
function verifyHandoff(){
  const read=name=>fs.readFileSync(path.join(dest,name),'utf8');
  const key=src=>src.split(/[?#]/)[0].split('/').at(-1);
  let links=0,frames=0,instances=0;
  const differences=[];
  const verifyLinks=file=>{
    for(const [,href] of read(file).matchAll(/\]\(([^)]+)\)/g)){
      if(href.startsWith('https://') || href.startsWith('#'))continue;
      const location=path.resolve(dest,path.dirname(file),decodeURIComponent(href.split('#')[0]));
      assert(location.startsWith(dest+path.sep) && fs.statSync(location).isFile(),file+' → '+href);
      links++;
    }
  };
  verifyLinks('README.md');
  for(const {key:scene} of scenes){
    const meta=JSON.parse(fs.readFileSync(path.join(src,scene,'checks.json')));
    verifyLinks(scene+'/README.md');
    for(const profile of profiles){
      const tag=scene+'/'+profile.id;
      const d=JSON.parse(read(tag+'.json'));
      assert.equal(d.record.pageId+'-'+d.record.stateId,scene,tag);
      for(const ident of ['os','model','pose'])assert.equal(d.targetDevice[ident],profile[ident],tag);
      assert.equal(d.layout.contentBounds.width,meta[profile.id].content,tag);
      assert.equal(d.layout.gesturePreview.visible,profile.os!=='ios' && d.layout.systemInsets.bottom>0,tag+' gesture marker');
      const md=read(tag+'.md');
      const here=new Map(d.artwork.active.map(g=>[g.id,g.items]));
      assert.equal(d.artwork.scene,sceneKey(d.record),tag);
      assert.deepEqual(d.artwork.inventory,inventory(here),tag);
      assert.deepEqual(d.artwork.fileBudget,fileBudget(here),tag);
      assert(md.includes(budgetText(d.artwork.fileBudget)),tag+' file budget');
      for(const rule of d.rules){
        assert(md.includes(rule.id+' | '+rule.bounds.length+' | '),tag+' '+rule.id);
        instances+=rule.bounds.length;
      }
      assert(md.includes(d.layout.gesturePreview.description),tag+' indicator mismatch');
      verifyLinks(tag+'.md');
      assert(fs.readFileSync(path.join(src,tag+'.jpg')).equals(fs.readFileSync(path.join(dest,tag+'.jpg'))),tag);
      const items=d.artwork.active.flatMap(g=>g.items).filter(i=>i.asset && i.measurement);
      for(const row of meta[profile.id].rows){
        if(!Array.isArray(row[9]))continue;
        const [w,h,crop,,,visible]=row[9];
        const index=items.findIndex(({asset,measurement:m})=>{
          if(key(asset)!==key(row[5]))return false;
          const actual=[...m.slot,m.croppedPercent,m.viewport?.exposed];
          return [w,h,crop,visible].every((x,i)=>Math.abs(x-actual[i])<=.21);
        });
        if(index<0){
          differences.push({tag,asset:row[5],expected:[w,h,crop,visible],found:items
            .filter(i=>key(i.asset)===key(row[5])).map(({measurement:m})=>[...m.slot,m.croppedPercent,m.viewport?.exposed])});
          continue;
        }
        items.splice(index,1);
        frames++;
      }
    }
  }
  if(differences.length){
    fs.writeFileSync(dest+'-differences.json',JSON.stringify(differences,null,2));
    throw Error(differences.length+' image measurements differ, first '+JSON.stringify(differences[0]));
  }
  console.log('PASS',frames,'annotated image frames,',links,'relative links,',instances,'component bounds');
}
(async()=>{
  if(process.argv.includes('--verify'))return verifyHandoff();
  fs.mkdirSync(dest,{recursive:true});
  // The offline viewer is only offered after all files match their screens.
  fs.rmSync(dest+'-verified.json',{force:true});
  const browser=await pw.chromium.launch();
  const log=[], errors=[], queue=scenes.slice();
  let count=0;
  // Checkpoint only complete states. --resume is for the same input build;
  // the detailed verifier below still cross-checks every screenshot and rule.
  const workers=Math.max(1,Math.min(6,Number(process.env.HANDOFF_WORKERS)||1));
  try{
    async function renderScene(r){
      const summaryFile=path.join(dest,r.key,'README.md');
      const startFile=path.join(dest,r.key,'xt0.json');
      if(resume && fs.existsSync(summaryFile) && fs.existsSync(startFile) &&
        profiles.every(c=>['md','json','jpg'].every(ext=>fs.existsSync(path.join(dest,r.key,c.id+'.'+ext))))){
        const prev=JSON.parse(fs.readFileSync(startFile,'utf8'));
        if(prev.record.pageId+'-'+prev.record.stateId===r.key && prev.layout.gesturePreview && prev.artwork.fileBudget){
          count+=profiles.length;
          return prev.record.evidenceId;
        }
      }
      const issues=[];
      fs.mkdirSync(path.join(dest,r.key),{recursive:true});
      const summary=['# '+title(r),'','[返回目录](../README.md)','','','',
        '点「实测」看截图、当前页规则和配图建议，点「标注」在验收台悬停量取组件。下表的图框只摘录前两处，全部图片见每档明细。','',
        '| 平台与窗口 | 尺寸 | 排布 | 图片净框、裁切与当前窗口净露出 | 交付 |',
        '|---|---|---|---|---|'];
      let evidence;
      const checks=JSON.parse(fs.readFileSync(path.join(src,r.key,'checks.json')));
      for(const c of profiles){
        // New context for each pair of downloads. Keep page state, timers
        // and device defaults independent between distinct windows.
        const page=await browser.newPage({locale:'zh-CN',viewport:{width:1536,height:1000},reducedMotion:'reduce'});
        page.on('pageerror',e=>{console.error(e.stack);issues.push(e.message)});
        page.on('response',res=>{if(res.status()>=400)issues.push(res.status()+' '+res.url());});
        const download=async id=>{
          const [file]=await Promise.all([page.waitForEvent('download'),page.click('#'+id)]);
          const content=fs.readFileSync(await file.path(),'utf8');
          await file.delete();
          return content;
        };
        assert(/^[a-z0-9]+$/i.test(c.id));
        const route='os7.html?'+r.route+'&os='+c.os+'&model='+c.model+'&pose='+c.pose+'&motion=reduce';
        let d,md;
        try {
          await page.goto(root+route);
          await page.waitForFunction(()=>window.HimaBench?.snapshot().record && typeof HimaDelivery!=='undefined');
          await page.evaluate(async()=>{
            await document.fonts.ready;
            await Promise.all([...document.querySelectorAll('#screen img')].filter(im=>im.offsetWidth>0)
              .map(im=>{im.loading='eager';return im.decode();}));
            await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
          });
          d=JSON.parse(await download('exportSpec'));
          md=await download('exportMd');
        } finally {await page.close();}
        assert.deepEqual(issues,[]);
        const {record,unit,layout:L}=d;
        evidence??=record.evidenceId;
        assert.equal(record.evidenceId,evidence);
        assert.equal(checks[c.id].content,L.contentBounds.width);
        const tag=r.key+'/'+c.id;
        assert.equal(record.pageId+'-'+record.stateId,r.key,tag);
        assert.deepEqual([d.platform,d.options.model,d.options.pose,L.w,L.h],
          [c.os,c.model,c.pose,c.width,c.height],tag);
        const rules=d.rules.filter(row=>row.active);
        assert(rules.length && md.includes('## 本页组件实测 · '+rules.length+' 条'),tag);
        const header=md.split('## 组件配图')[0].trim();
        const art=d.artwork,active=art.active;
        const catalog=art.catalog.filter(g=>active.some(a=>a.id===g.id));
        const pictures=sum(active);
        const routeLink=live+route+'&inspect=true';
        const appendix=md.split(/\n\n(?=## )/).filter(section=>/^## .* · 已测量\n/.test(section));
        assert.equal(appendix.length,rules.length,tag+' missing measurements');
        for(const rule of rules){
          assert(header.includes(rule.id+' | '+rule.bounds.length+' | '),tag+' missing '+rule.id);
          assert(appendix.some(section=>section.startsWith('## '+rule.id+' · ')),tag);
        }
        const row=title(r)+' · '+c.name+' · '+c.label;
        const intro=[header,'[标注]('+routeLink+') · [JSON](./'+c.id+'.json) · [各窗口](./README.md)',
          '!['+row+'](./'+c.id+'.jpg)','## 本页配图',
          '仅列当前姿态已挂载的组件。净框取绘制区域，裁切率按源图计算。净露出按滚动区域与固定操作区估算。',
          budgetText(art.fileBudget),
          pictures.map(line=>'- '+line).join('\n')||'无固定图框。',
          ...catalog.map(g=>'### '+g.title+' · '+g.id+'\n\n'+g.advice+'，'+g.ratio+'。'+g.spec+'。'+g.strategy+'\n\n'+g.fallback),
          '## 原生待验',Object.entries(d.nativePending).map(([k,v])=>'- '+k+'　'+v).join('\n')];
        fs.copyFileSync(path.join(src,tag+'.jpg'),path.join(dest,tag+'.jpg'),fs.constants.COPYFILE_FICLONE);
        write(tag+'.md',[...intro,...appendix].join('\n\n')+'\n');
        write(tag+'.json',JSON.stringify({preview:d.preview,targetDevice:d.targetDevice,record,unit,
          scope:'当前窗口的已测量规则和配图。全量规则请在验收台导出。',url:routeLink,
          material:d.material,layout:L,component:d.component,decision:d.decision,comparison:d.comparison,
          rules,artwork:{active,catalog,scale:art.scale,scene:art.scene,fileBudget:art.fileBudget,inventory:art.inventory},
          nativePending:d.nativePending,other:d.other},null,2)+'\n');
        summary.push('| '+clean(d.platform+' · '+c.name+' · '+c.label)+' | '+L.w+'×'+L.h+' '+unit+
          ' | '+clean(d.decision)+' | '+(pictures.slice(0,2).join('<br>')||'—')+
          ' | [实测](./'+c.id+'.md) · [JSON](./'+c.id+'.json) · [标注]('+routeLink+') |');
        count++;
      }
      summary[4]=r.entry+'　'+evidence;
      write(r.key+'/README.md',summary.join('\n')+'\n');
      return evidence;
    }
    await Promise.all(Array.from({length:workers}, async()=>{
      while(queue.length){
        const r=queue.shift();
        try {
          const evidence=await renderScene(r);
          log[scenes.indexOf(r)]=('| ['+clean(title(r))+'](./'+r.key+'/README.md) | '+clean(r.entry)+' | '+clean(evidence)+
            ' | [单屏](./'+r.key+'/xt2.md) · [双屏](./'+r.key+'/xt1.md) · [三屏](./'+r.key+'/xt0.md) |');
          console.log(count,r.key);
        } catch(e) {
          errors.push([r.key,e.message]);
          console.error('ERROR',r.key,e.stack);
          if(errors.length>=8)break;
        }
      }
    }));
    assert.deepEqual(errors,[]);
    write('README.md',['# 鸿蒙智行 · 折叠与三端组件实测','',
      scenes.length+' 个页面状态 × '+profiles.length+' 档窗口，共 '+count+' 组。同一应用的 Chromium 网页量测，三端原生待验。','',
      '解压后用浏览器打开本目录的 index.html 选择页面和机型，或在 Markdown 阅读器打开本目录。选页面查看三端窗口，或从最后一列比较 Mate XT 三档。每个文件夹以页面状态命名，同名 JPG、Markdown 和 JSON 对应同一个窗口。','',
      '所有示例均为浅色、工程窗口、减少动态。图片取自网页采集。原始参考只列证据编号，页面开头会注明缺图、缺流程或缺状态。按当前规则导出，未挂载的组件留在[完整验收台]('+live+'os7.html)查询。','',
      '| 页面 | 入口 | 证据 | Mate XT |','|---|---|---|---|',...log,''].join('\n'));
    assert.equal(count,scenes.length*profiles.length);
    console.log('PASS',count,'same-route exports');
    verifyHandoff();
    fs.writeFileSync(dest+'-verified.json',JSON.stringify({keys:scenes.map(r=>r.key),profiles:profiles.map(p=>p.id),count}));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
