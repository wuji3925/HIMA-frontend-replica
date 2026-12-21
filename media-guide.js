// No persistence or upload. The local file is never added to the workbench report.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const {art, sizeText, project, shared, current, summary} = HimaArt;
  const sizes=window.HimaArtSizes;
  const names = {harmony:'HarmonyOS 7', ios:'iOS', android:'Android'};
  const dialog = $('mediaGuide');
  let source = $('artSource').querySelector('img');
  const node = (tag, text) => {const el=document.createElement(tag);el.textContent=text;return el;};
  let selected, fit, local, sourceName, active, measureFrame, proof, example, report;
  const subjectFields = [...$('subjectFields').querySelectorAll('input')];
  let selecting = false, stroke, auditFrames=[];
  const initial = new URL(location.href).searchParams;
  // The generated groups are the same ones printed in ARTWORK.md.
  const selector=$('artSet');
  const firstOption=selector.firstElementChild;
  for(const [key,label] of Object.entries(sizes?.titles || {}))
    selector.insertBefore(new Option(label,key),firstOption);
  const initialSet = initial.get('artSet');
  let restore = initial.has('art') ? initial : null;
  const matchesEntry=()=>restore && 'art.'+restore.get('art')===selected.id;
  function refresh() {
    if (measureFrame) return;
    measureFrame = requestAnimationFrame(()=>{
      measureFrame = 0;
      const rules = current();
      const count = [...rules.keys()].filter(id=>art.find(a=>a.id===id)?.count).length;
      const {uniqueFiles}=HimaArt.fileBudget(rules);
      $('mediaCount').textContent = uniqueFiles ? '本页 '+count+' 类配图 · 去重 '+uniqueFiles+' 份' :
        (count ? '本页 '+count+' 类配图' : '本页无固定配图')+' · 共 '+art.length+' 类';
    });
  }
  // The catalogue is ordered by journey. Keep each media family together
  // even when a filter finds entries on several different pages.
  $('mediaHeading').nextElementSibling.textContent='HIMA 交付建议 · '+art.length+' 类组件 · 各端共用母图';
  const families=[...new Set(art.map(r=>r.group))];
  const rank = r => active.has(r.id) ? (r.count ? 0 : 1) : 2+families.indexOf(r.group);
  function list() {
    const nav = $('artList'), query = $('artSearch').value.toLowerCase().trim();
    const items = art.filter(a=>[a.title,a.group,a.id,a.ratio,a.strategy, /横幅|海报/.test(a.group)?'banner kv':'']
      .join(' ').toLowerCase().includes(query)).sort((a,b)=>rank(a)-rank(b));
    nav.replaceChildren();
    let prev = '';
    for (const item of items) {
      const section = active.has(item.id) ? '当前页面 · 按组件去重' : item.group;
      if (section !== prev) nav.append(node('h4',section));
      prev = section;
      const b=node('button','');
      b.dataset.art = item.id;
      b.setAttribute('aria-pressed',String(selected?.id===item.id));
      const used=report.inventory.find(entry=>entry.id===item.id);
      const quantity=used?.uniqueFiles ? used.uniqueFiles+' 份' : item.count ? '1 张/项' : '0 张';
      b.title=used?.uniqueFiles ? '本页 '+used.slots+' 处引用 · '+quantity+'图片 · '+item.advice : item.advice;
      b.append(node('span',item.title),node('small',quantity));
      b.onclick = () => show(item);
      nav.append(b);
    }
    if (!items.length) nav.append(node('p','没有匹配的组件'));
  }
  function clearLocal() {
    if (local) URL.revokeObjectURL(local);
    local = null;
    $('artFile').value = '';
    $('artLocalInfo').textContent = '本地图片仅在当前页面预览';
  }
  function show(rule,element=null) {
    clearLocal();
    selected=rule;
    for (const b of $('artList').querySelectorAll('button'))
      b.setAttribute('aria-pressed',String(selected.id===b.dataset.art));
    $('artTitle').textContent = rule.title;
    $('artCount').textContent = rule.advice;
    $('artStrategy').textContent = rule.strategy;
    $('artFallback').textContent = '回退建议　' + rule.fallback + (rule.second||'');
    $('artEvidence').textContent = '对照依据　' + rule.evidence;
    $('artDetail').scrollTop=0;
    const meta = $('artMeta');
    meta.replaceChildren();
    for (const [label,text] of [['构图比例',rule.ratio],['建议母图',sizeText(rule)],['常规处理',
      {cover:'焦点裁切',contain:'完整显示',free:'随图等比',none:'组件绘制'}[rule.fit]]]) {
      const block=node('div','');
      block.append(node('small',label),node('b',text));meta.append(block);
    }
    const here = active.get(rule.id) || [];
    const matches = here.filter(u=>u.asset);
    const currentView = $('artCurrent');
    currentView.replaceChildren();
    currentView.hidden=!matches.length;
    if (matches.length) {
      const label = node('b','当前页面实测');
      const selector = node('select','');
      selector.setAttribute('aria-label','切换当前页面素材');
      matches.forEach((m,i)=>{
        const option = new Option((i+1)+'　'+m.asset.split('/').at(-1),String(i));
        selector.add(option);
      });
      selector.hidden = matches.length<2;
      const inventory=report.inventory.find(i=>i.id===rule.id);
      const budget=node('small','本页 '+inventory.slots+' 处引用，去重后 '+inventory.uniqueFiles+
        ' 份图片。跨系统与折叠形态共用，无需另出机型稿。');
      budget.className='art-inventory';
      currentView.append(label,selector,node('small',''),budget);
      const banner = document.querySelector('#screen .banner-carousel');
      const picked=HimaArt.imageFor(element,rule);
      const chosen = matchesEntry() && restore.has('artItem') ? +restore.get('artItem') :
        picked ? matches.findIndex(m=>m.element===picked) : -1;
      const index = matches[chosen] ? chosen :
        rule.id === 'art.discover' && matches[+banner?.dataset.slide] ? +banner.dataset.slide : 0;
      selector.value = index;
      selector.onchange = () => {
        clearLocal();
        choose(matches[+selector.value],true);
      };
      example = matches[index];
    } else example = null;
    const clients=$('artClients');clients.replaceChildren();
    for (const [os,label] of Object.entries(rule.api)) {
      const row=node('div','');
      const name=node('b',names[os]);
      row.append(name,node('span',label));
      if (rule.sources[os]) {
        const a=node('a','官方文档 ↗');
        a.href=rule.sources[os];a.target='_blank';a.rel='noopener';
        row.append(a);
      }
      clients.append(row);
    }
    choose(example);
  }
  function choose(item,retainSet=false) {
    example = item;
    if (example) {
      const m=example.measurement;
      $('artCurrent').querySelector('small').textContent = (m?m.source.join(' × ')+' px → ':'') +
        summary(m) + '　槽位单位 ' + BenchHost.layout().unit;
    }
    reset(retainSet);
  }
  // A guide built before the latest measurements can still open. Name the
  // representative frame when the selected asset or occurrence was unobserved.
  function measurement(id=selected.id) {
    if(id===selected.id && example) {
      const group=active.get(id);
      const n=group.slice(0,group.indexOf(example)+1).filter(el=>el.asset===example.asset).length;
      const exact=HimaArt.framesFor(sizes,report.scene,id,example.asset,n);
      if(exact) return {...exact,exact:true};
    }
    const reference=sizes?.rules[id];
    return reference?{...reference,exact:false}:null;
  }
  function reset(retainSet=false) {
    clearLocal();
    $('alignX').value=$('alignY').value=50;
    fit=selected.fit==='cover'?'cover':'contain';
    const url=example?.asset||selected.sample;
    $('artTest').hidden=!selected.count || !url;
    const measured=measurement();
    configureBundle(selected);
    for(const option of $('artSet').options) {
      option.disabled=['bundle','all'].includes(option.value) ? !measured?.matrix : !['stress','reuse'].includes(option.value) &&
        !sizes?.groups[option.value]?.some(k=>measured?.samples[k]);
    }
    const enabled=[...$('artSet').options].filter(o=>!o.disabled);
    const requested=retainSet===true ? $('artSet').value : initialSet;
    const defaultSet=enabled.find(o=>o.value===requested);
    $('artSet').value=defaultSet?.value || (measured?(enabled.some(o=>o.value==='cross')?'cross':'all'):'stress');
    $('artAudit').open=false;
    proof=null;
    $('artScale').value='2';
    if (selected.count && url) load(url);
    else {
      sourceName=null;
      restore=null;
      source.onload=source.onerror=null;
      loadState('none');
      syncTrial();
      source.removeAttribute('src');
      $('artPreviews').replaceChildren();
    }
  }
  function loadState(state) {
    const busy=state==='loading', failed=state==='error';
    const pending=$('artPending');
    pending.hidden=!(busy||failed);
    pending.dataset.kind=state;
    pending.querySelector('span').textContent=failed?'示例图加载失败。可重试或使用本地图片。':busy?'正在读取新图片…':'';
    $('artReload').hidden=!failed;
    $('artTest').setAttribute('aria-busy',String(busy));
    $('artTest').toggleAttribute('data-failed',failed);
    $('artExportMarkdown').disabled=$('artExportJSON').disabled=busy;
    $('artShare').hidden=state!=='ready'||!!local;
    $('artManualLink').hidden=true;
    $('artManualLink').value='';
  }
  function load(url) {
    setDrawing(false);
    subjectFields.forEach((field,i)=>field.value=i<2?20:60);
    proof=null;
    $('artOptimize').setAttribute('aria-pressed','false');
    $('artAuditList').replaceChildren();
    $('artPreviews').replaceChildren();
    loadState('loading');
    sourceName=url;
    clearTimeout(linkTimer);
    // A new element per load avoids reporting the old naturalWidth while a
    // slower replacement is downloading. A cancelled request cannot render.
    source.onload=source.onerror=null;
    const image=new Image();
    image.alt=source.alt; image.draggable=false;
    source.replaceWith(image);
    source=image;
    image.onload = () => {
      if (source!==image || !image.naturalWidth || !dialog.open) return;
      image.onload=null;
      const params=matchesEntry()&&!local ? restore : null;
      restore=null;
      if (params) readTrial(params);
      loadState('ready');
      buildComparison();
      if (params?.get('artOpt')==='1' && selecting && $('artSet').value==='bundle')
        $('artOptimize').setAttribute('aria-pressed','true');
      resizeSource();
      render();
    };
    image.onerror=()=>{
      if (image!==source || !dialog.open) return;
      if (local) {
        clearLocal();
        $('artLocalInfo').textContent='本地图片无法解码，已切回项目示例。';
        load(example?.asset||selected.sample);
      } else {
        $('artPreviews').replaceChildren();
        loadState('error');
      }
    };
    image.src=url;
    // A cached file can be ready before the load event. Otherwise reserve
    // this rule's real slots, never a stale image or the previous crop result.
    if (image.complete && image.naturalWidth) image.onload?.();
    else if (image.onload) buildComparison(true);
  }
  $('artReload').onclick=()=>load(example?.asset||selected.sample);
  // Placement scope is independent of the file being tested. All previews use
  // exactly the same source and the same protected rectangle, including imports.
  const bundleRoot=$('artBundle').querySelector('.art-targets');
  const destinations=art.filter(r=>sizes?.rules[r.id]?.matrix?.some(Boolean));
  const choices=Array.from({length:3},(_,n)=>{
    const label=node('label','');
    const field=node('select','');
    field.setAttribute('aria-label','复用位置 '+(n+1));
    for(const r of destinations) field.add(new Option(r.title,r.id));
    field.onchange=()=>{configureBundle();buildComparison();render();};
    label.append(field);bundleRoot.append(label);
    return field;
  });
  function configureBundle(from) {
    if(from) {
      const defaults=[...new Set([from.id,'art.event','art.product','art.discover'].filter(id=>sizes?.rules[id]))];
      choices.forEach((field,index)=>field.value=defaults[index]);
    }
    for (const field of choices) for (const option of field.options)
      option.disabled=choices.some(other=>other!==field && other.value===option.value);
    $('artOptimize').setAttribute('aria-pressed','false');
  }
  function measuredFrames(id) {
    const out=[];
    const rule=art.find(r=>r.id===id);
    measurement(id).matrix.forEach((slot,index)=>{
      if (!slot) return;
      const c=sizes.cases[index];
      for(let axis=0;axis<slot.length;axis+=2) {
        if(!slot[axis])continue;
        const engine=slot.length===2?'双引擎':axis?'WebKit':'Chromium';
        const key='W'+(index+1)+' '+c.label+' '+c.width+' × '+c.height+c.unit+' '+engine;
        out.push({...c,index,component:id,title:rule.title,engine,key,slot:slot.slice(axis,axis+2)});
      }
    });
    return out;
  }
  const renderChoice = item => item.fit==='contain' ? '完整显示' :
    '铺满 · '+item.align.map(v=>Math.round(v*100)+'%').join(' / ');
  function compareBundle(w,h,pos,subject) {
    const raw = auditFrames.map(x=>({...project(w,h,...x.slot,fit,pos),component:x.component}));
    const reuse=HimaArt.reuse(raw,subject,+$('artScale').value,pos);
    const button=$('artOptimize');
    const optimize=!!reuse && button.getAttribute('aria-pressed')==='true';
    const actions=reuse?.placements.filter(item=>item.decision!=='keep').length||0;
    button.hidden=!actions && !optimize;
    button.textContent=optimize?'还原统一裁切':'仅调整有冲突的组件';
    const text = $('artReuse').querySelector('p');
    const frames = auditFrames.map((test,i)=>{
      const advice=reuse?.placements.find(p=>p.id===test.component);
      const align=optimize?advice.align:pos;
      const frame=optimize?project(w,h,...test.slot,advice.fit,align):raw[i];
      return {...frame,component:test.component,target:test.title+' · '+test.key,engine:test.engine,
        windowIndex:test.index,alignment:align,fits:subject?HimaArt.plan([frame],subject)?.fits:null};
    });
    text.textContent = !reuse ? '框选标题、车身或商品，检查同一张图能否用于这三处。' :
      (optimize || !actions ? '1 张母图可覆盖这三处' : actions+' 处需调整，可保留 1 张母图')+
      ' · 按 '+$('artScale').value+'× 取原图至少 '+reuse.minPixels.join(' × ')+' px'+
      (reuse.minPixels[0]>w+1 || reuse.minPixels[1]>h+1?'，请用高清原图。':'。');
    const rows=[];
    const cards=[...$('artPreviews').querySelectorAll('figure')];
    for (const [index,field] of choices.entries()) {
      const subset=frames.filter(f=>f.component===field.value);
      const representative = subset.reduce((a,b)=>
        (b.croppedPercent>a.croppedPercent || b.croppedPercent===a.croppedPercent && b.draw[0]>a.draw[0])?b:a);
      const card=cards[index], image=card.querySelector('img');
      const [sw,sh]=representative.slot;
      const unit=sizes.cases[representative.windowIndex].unit;
      card.dataset.size=representative.slot.join(',');
      card.title=representative.target;
      image.style.cssText='width:min(100%,'+(sw/sh*100)+'cqh);aspect-ratio:'+sw+' / '+sh;
      image.style.objectFit=representative.fit;
      image.style.objectPosition=representative.alignment.map(n=>n*100+'%').join(' ');
      const windows=new Set(subset.map(f=>f.windowIndex)).size;
      const risk=new Set(subset.filter(f=>f.fits===false).map(f=>f.windowIndex)).size;
      card.dataset.loss=String(risk>0);
      card.querySelector('figcaption').textContent=sw+' × '+sh+' '+unit;
      card.querySelector('small').textContent=subject ?
        risk ? risk+' / '+windows+' 窗口裁到主体' : windows+' 窗口主体完整' :
        windows+' 窗口 · 最多裁去 '+representative.croppedPercent+'%';
      const hint=reuse?.placements[index];
      card.lastElementChild.textContent=hint ? (!optimize && risk?'建议':'')+renderChoice(hint) :
        (fit==='contain'?'完整显示':'铺满裁切');
      for (const f of subset) rows.push(f);
    }
    const bad=rows.filter(f=>f.fits===false).length;
    const summary=$('artAudit').querySelector('summary');
    $('artAudit').dataset.warning=String(bad>0);
    summary.textContent='三个组件 · '+rows.length+' 组实测画框 · '+(subject ?
        bad?bad+' 组裁到主体':'主体均保留':'展开查看各窗口');
    if ($('artAudit').open) {
      const content=rows.sort((a,b)=>Number(a.fits)-Number(b.fits)).map(f=>{
        const row=node('div','');
        row.dataset.state=f.fits===false?'risk':'ok';
        const left=node('div',art.find(a=>a.id===f.component).title);
        const c=sizes.cases[f.windowIndex];
        left.append(node('small','W'+(f.windowIndex+1)+' '+c.label+' '+c.width+' × '+c.height+c.unit));
        const mid=node('div',f.slot.join(' × ')+c.unit+' · '+f.engine);
        mid.append(node('small',renderChoice({fit:f.fit,align:f.alignment})));
        row.append(left,mid,node('b',!subject?'待框选':f.fits?'主体完整':'主体被裁'));
        return row;
      });
      $('artAuditList').replaceChildren(...content);
    }
    return {frames,reuse:reuse?{...reuse,applied:optimize}:null};
  }
  $('artAudit').ontoggle=()=>{if ($('artAudit').open && $('artSet').value==='bundle')render();};
  $('artOptimize').onclick=e=>{
    const button=e.currentTarget;
    button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
    render();
  };
  function buildComparison(waiting=false) {
    const set=$('artSet').value,sample=measurement();
    const all=set==='all' && sample?.matrix, reuse=set==='reuse', bundle=set==='bundle';
    const stress=set==='stress'||!sample;
    $('artBundle').hidden=$('artReuse').hidden=!bundle;
    $('artAudit').hidden=!(all||bundle);
    $('artOptimize').setAttribute('aria-pressed','false');
    auditFrames=all?measuredFrames(selected.id):bundle?choices.flatMap(field=>measuredFrames(field.value)):[];
    const shape=selected.pixels;
    const base=shape?.[1]?shape[0]/shape[1]:source.naturalWidth/source.naturalHeight;
    const ratio=o=>o.slot[0]/o.slot[1];
    const byRatio=[...auditFrames].sort((a,b)=>ratio(a)-ratio(b));
    const used=new Set();
    const nextFrom=items=>{
      const item=items.find(c=>!used.has(c.index)) || items[0];
      if(item)used.add(item.index);
      return item;
    };
    const options=bundle ? choices.map(choice=>{
      const item=auditFrames.find(f=>f.component===choice.value);
      return {...item,label:item.title};
    }) : all ? [
      nextFrom([...auditFrames].sort((a,b)=>b.slot[0]*b.slot[1]-a.slot[0]*a.slot[1])),
      nextFrom(byRatio), nextFrom([...byRatio].reverse()),
    ].filter(Boolean) : reuse ? [
      {label:'横幅 · 16∶9',slot:[480,270],unit:''},
      {label:'活动 · 4∶3',slot:[320,240],unit:''},
      {label:'商品 · 1∶1',slot:[240,240],unit:''},
    ] : stress ? [
      ['推荐槽位',base],
      [base>1.1?'方卡压测':'横卡压测',base>1.1?1:1.6],
      ['通栏压测',base>=2.15?1.33:21/9],
    ].map(([label,ar])=>({label,slot:[360,Math.round(360/ar)],unit:''})) :
      sizes.groups[set].map(key=>({...sizes.viewports[key],key,...sample.samples[key]}));
    const root=$('artPreviews');
    root.replaceChildren();
    for(const o of options) {
      const cell=node('figure',''), view=node('div','');
      cell.dataset.target=o.key||o.label;
      cell.append(view,node('figcaption',o.label));
      if(waiting && stress && !Number.isFinite(base)) {
        cell.querySelector('figcaption').textContent='等待母图尺寸';
      } else if(!o.slot) {
        view.append(node('small','此窗口未展示'));
        cell.append(node('small','无需额外图片'));
      } else {
        const [w,h]=o.slot;
        const img=node(waiting?'span':'img','');
        if (!waiting) { img.src=sourceName;img.alt=o.label; }
        img.style.cssText='width:min(100%,'+(w/h*100)+'cqh);aspect-ratio:'+w+' / '+h;
        view.append(img);
        cell.dataset.size=o.slot.join(',');
        cell.append(node('small',w+' × '+h+' '+o.unit),node('small',''));
        if(o.width)cell.title='窗口 '+o.width+' × '+o.height+' '+o.unit+
          (o.webkit?'，WebKit 图片框 '+o.webkit.join(' × '):'');
      }
      root.append(cell);
    }
    const references=bundle?choices.map(c=>[c.value,measurement(c.value)]):[[selected.id,sample]];
    const assigned=!reuse&&!stress?references.filter(([id])=>id===selected.id)[0]?.[1]:null;
    const note=$('artSampleNote');
    note.dataset.scope=assigned?.exact?'current':assigned?'reference':'example';
    const label=assigned?.exact?'同页同态 · '+assigned.scene+' · '+assigned.asset.split('/').at(-1)+' 第 '+assigned.number+' 处。':
      assigned?(example?'缺少同位置实测，':'')+'参考位置 · '+assigned.scene+' · '+assigned.asset.split('/').at(-1)+'。':'';
    if (waiting) {
      note.textContent='图框按目标组件的比例预留。图片就绪后，可查看裁切与共同可见区。';
      return;
    }
    note.textContent=label+(bundle ?
      '按 '+sizes.windows+' 组窗口试排。每列展示裁切最多的画框。'+references.filter(([id])=>id!==selected.id)
        .map(([id,r])=>art.find(a=>a.id===id).title+'取 '+r.scene).join('，')+'。' :
      all ? '展示三个代表画框。按两套浏览器实测尺寸计算，包含下方所有显示本图的窗口。' :
      reuse ? '同一主题跨组件试排，三个比例为设计示例。铺满前框选整车、标题和关键信息，检查可共用范围。' :
      stress ? '固定宽度的容器压测，用于判断强制改比例时的裁切。' :
      '下方使用 Chromium 网页实测框。全窗口检查另列 WebKit 差异。自动高度以源图为准。');
  }
  $('artSet').onchange=()=>{$('artAudit').open=false;$('artAuditList').replaceChildren();buildComparison();render();};
  function resizeSource() {
    if(!source.naturalWidth)return;
    const ratio=source.naturalWidth/source.naturalHeight;
    $('artSource').style.aspectRatio=String(ratio);
    $('artSource').style.width=Math.min(selecting ? 382 : 172,(selecting ? 248 : 108)*ratio)+'px';
  }
  function setDrawing(value) {
    stroke=null; selecting=value;
    $('artOptimize').setAttribute('aria-pressed','false');
    $('drawSubject').setAttribute('aria-pressed',String(value));
    $('drawSubject').textContent=value?'取消框选':'框选主体';
    $('artSource').title=value?'拖动框选必须保留的内容':'点选主图可移动对齐点';
    $('artProof').dataset.selecting=String(value);
    $('subjectEditor').hidden=$('subjectMark').hidden=!value;
    resizeSource();
  }
  function readSubject(w,h) {
    if(!selecting)return null;
    const box=subjectFields.map((f,i)=>Math.max(i<2?0:1,Math.min(i<2?99:100,+f.value || 0)));
    for(let i=0;i<2;i++)box[i+2]=Math.min(box[i+2],100-box[i]);
    const [x,y,width,height]=box.map(n=>n+'%');
    Object.assign($('subjectMark').style,{left:x,top:y,width,height});
    return box.map((n,i)=>n*(i%2?h:w)/100);
  }
  function planFor(frames,w,h) {
    const plan=HimaArt.plan(frames,readSubject(w,h),+$('artScale').value);
    if(!plan)return null;
    $('artResolution').textContent='这组至少 '+plan.minPixels.join(' × ')+' px'+(plan.needsLargerSource?'，建议取高清原图':'');
    if(!plan.subject)return plan;
    const labels = {
      keep:'主体在这组窗口中均完整，保留一张母图。',
      align:'当前裁切会挡住主体。将水平、垂直对齐调整为 '+plan.alignment?.join('%、')+'%，可共用一张图。',
      contain:'统一裁切无法完整保留主体。先等比显示，或调整容器及文字位置。'+
        ($('artSet').value==='bundle'?'可只对冲突的组件单独设置。':selected.second?'必须铺满时再评估第二张构图。':''),
    };
    plan.guidance=labels[plan.solution];
    $('artDecision').textContent=plan.guidance;
    $('subjectEditor').dataset.warning=String(!plan.fits);
    $('artSolve').hidden=plan.fits;
    const label=$('artSet').value==='bundle'?'仅调整冲突项':plan.solution==='align'?'应用对齐点':'切换完整显示';
    if ($('artSolve').textContent!==label)$('artSolve').textContent=label;
    return plan;
  }
  function audit(w,h,pos,subject) {
    const grouped=new Map(), projections=[];
    for(const test of auditFrames) {
      const frame=project(w,h,...test.slot,fit,pos);
      const fits=subject?HimaArt.plan([frame],subject)?.fits:null;
      const projection={...frame,target:test.key,windowIndex:test.index,engine:test.engine,fits};
      projections.push(projection);
      if (!grouped.has(test.index)) grouped.set(test.index,[]);
      grouped.get(test.index).push(projection);
    }
    const rows=sizes.cases.map((c,i)=>{
      const variants=grouped.get(i)||[];
      const fail=variants.some(v=>v.fits===false);
      const row=node('div','');
      row.dataset.state=!variants.length?'absent':fail?'risk':'ok';
      const device=node('div','W'+(i+1)+'　'+c.label);
      device.append(node('small',c.width+' × '+c.height+' '+c.unit));
      const values=node('div','');
      for (const v of variants) {
        values.append(node('small',v.engine+' · '+v.slot.join(' × ')+c.unit+' · '+
          (v.croppedPercent?'裁去 '+v.croppedPercent+'%':'完整显示')));
      }
      row.append(device,values,node('b',!variants.length?'未展示':!subject?'待框选':fail?'主体被裁':'主体完整'));
      return {row,fail};
    });
    const bad=rows.filter(v=>v.fail).length;
    const visible=grouped.size;
    $('artAudit').dataset.warning=String(bad>0);
    $('artAudit').querySelector('summary').textContent=sizes.windows+' 组窗口 · '+visible+' 组显示本图 · '+
        (subject?(bad?bad+' 组裁掉主体，展开查看':'主体均保留，展开查看'):'框选主体可检查风险');
    $('artAuditList').replaceChildren(...rows.sort((a,b)=>Number(b.fail)-Number(a.fail)).map(v=>v.row));
    return projections;
  }
  function render() {
    const w=source.naturalWidth,h=source.naturalHeight;
    if (!w || !h || !source.complete || !dialog.open) return;
    const automatic=$('artSet').value==='bundle' && selecting && $('artOptimize').getAttribute('aria-pressed')==='true';
    $('artFit').setAttribute('aria-pressed',!automatic && fit==='contain');
    $('artCrop').setAttribute('aria-pressed',!automatic && fit==='cover');
    const pos=[$('alignX'),$('alignY')].map(el=>{
      el.nextElementSibling.textContent=el.value+'%';
      return +el.value/100;
    });
    const aligned=pos.map(n=>n*100+'%').join(' ');
    const bundle=$('artSet').value==='bundle'?compareBundle(w,h,pos,readSubject(w,h)):null;
    const frames = bundle ? [] : [...$('artPreviews').querySelectorAll('figure[data-size]')].map(slot=>{
      const [sw,sh]=slot.dataset.size.split(',').map(Number);
      const result=project(w,h,sw,sh,fit,pos);
      const image=slot.querySelector('img');
      image.style.objectFit=fit;image.style.objectPosition=aligned;
      slot.lastElementChild.textContent=result.croppedPercent?'裁去 '+result.croppedPercent+'%':'完整显示';
      slot.dataset.loss=String(result.croppedPercent>.1);
      return {...result,target:slot.dataset.target};
    });
    const measured=bundle?bundle.frames:auditFrames.length?audit(w,h,pos,readSubject(w,h)):frames;
    const union=shared(measured);
    if (!union) return;
    const [x,y,rw,rh]=union.rect;
    const style=$('artSource').querySelector('i').style;
    Object.assign(style,{left:100*x/w+'%',top:100*y/h+'%',width:100*rw/w+'%',height:100*rh/h+'%'});
    Object.assign($('artSource').querySelector('b').style,{left:100*pos[0]+'%',top:100*pos[1]+'%'});
    $('artSafety').textContent='共同可见 '+union.percent+'%　·　'+w+' × '+h+' px';
    $('artRect').textContent='左 '+Math.round(x)+'，上 '+Math.round(y)+'，宽 '+Math.round(rw)+'，高 '+Math.round(rh)+' px';
    $('artManualLink').hidden=true;
    $('artManualLink').value='';
    if (!local && $('artLocalInfo').textContent!=='本地图片无法解码，已切回项目示例。')
      $('artLocalInfo').textContent='本地图片仅在当前页面预览';
    clearTimeout(linkTimer);
    if (!local) linkTimer=setTimeout(syncTrial,160);
    const set=$('artSet').value;
    const placements=['stress','reuse'].includes(set) ? [] :
      (set==='bundle'?choices.map(c=>c.value):[selected.id]).map(id=>{
        const r=measurement(id);
        return {id,mode:r.exact?'current':'reference',scene:r.scene,asset:r.asset,occurrence:r.number||1,
          matrixIndex:r.ref??null};
      });
    proof={rule:selected.id,placements,reuse:bundle?.reuse,source:local?'本地试图 · 不含原图或文件名':'项目示例',fit,alignment:pos,frames:measured,
      plan:planFor(measured,w,h),shared:union,set:$('artSet').value,scope:$('artSampleNote').textContent+' 关键内容应落入共同可见区域。'};
  }
  // Share only public catalog IDs, the current example index and crop geometry.
  // Arbitrary source URLs and file contents cannot enter the trial via a link.
  const trialKeys=['art','artSet','artItem','artUse','artFit','artScale','artPoint','artBox','artOpt'];
  function readTrial(p) {
    if (['cover','contain'].includes(p.get('artFit'))) fit=p.get('artFit');
    if (['1','2','3'].includes(p.get('artScale'))) $('artScale').value=p.get('artScale');
    const numbers=(key,n)=>{
      const raw=p.get(key)?.split(',');
      return raw?.length===n && raw.every(s=>/^\d{1,3}$/.test(s) && +s<=100) ? raw.map(Number) : null;
    };
    const point=numbers('artPoint',2), box=numbers('artBox',4);
    if (point) [$('alignX').value,$('alignY').value]=point;
    if (box && box[2] && box[3] && box[0]+box[2]<=100 && box[1]+box[3]<=100) {
      subjectFields.forEach((field,i)=>field.value=box[i]);
      setDrawing(true);
    }
    const ids=p.get('artUse')?.split(',').map(s=>'art.'+s);
    if ($('artSet').value==='bundle' && ids?.length===3 && new Set(ids).size===3 &&
        ids.every(id=>destinations.some(a=>a.id===id))) {
      choices.forEach((choice,i)=>choice.value=ids[i]);
      configureBundle();
    }
  }
  function trialURL(url) {
    const p=url.searchParams;
    trialKeys.forEach(key=>p.delete(key));
    if (!dialog.open || !selected) return url;
    p.set('art',selected.id.slice(4));
    if (!proof || local) return url;
    p.set('artSet',proof.set);
    const item=$('artCurrent').querySelector('select');
    if (item?.options.length>1) p.set('artItem',item.value);
    if (proof.set==='bundle') p.set('artUse',choices.map(c=>c.value.slice(4)).join(','));
    p.set('artFit',fit);
    p.set('artScale',$('artScale').value);
    p.set('artPoint',[$('alignX').value,$('alignY').value].join(','));
    if (proof.plan?.subject) {
      const w=source.naturalWidth,h=source.naturalHeight;
      p.set('artBox',proof.plan.subject.map((n,i)=>Math.round(n*100/(i%2?h:w))).join(','));
    }
    if (proof.reuse?.applied) p.set('artOpt','1');
    return url;
  }
  let linkTimer;
  function syncTrial() {
    clearTimeout(linkTimer);
    const url=trialURL(new URL(location.href));
    if (url.href!==location.href) history.replaceState(history.state,'',url);
  }
  $('artShare').onclick=async()=>{
    if (!proof || local) return;
    syncTrial();
    const link=trialURL(BenchHost.shareURL()).href;
    try {
      await navigator.clipboard.writeText(link);
      $('artLocalInfo').textContent='已复制试排链接，包含示例图选择与裁切参数。';
    } catch {
      const field=$('artManualLink');
      field.value=link;
      field.hidden=false;
      field.select();
      $('artLocalInfo').textContent='请手动复制下方链接。';
    }
  };
  function open(id,element) {
    active=current();
    report=HimaArt.handoff();
    $('artSearch').value='';
    list();
    dialog.showModal();
    show(art.find(r=>r.id===id) || art.find(r=>active.has(r.id) && r.count) || art.find(r=>active.has(r.id)) || art[0],element);
    $('artList').scrollTop=0;
    const button=$('artList').querySelector('[aria-pressed=true]');
    if (button) {
      $('artList').scrollTop=Math.max(0,button.offsetTop-$('artList').offsetTop-42);
      $('artList').scrollLeft=Math.max(0,button.offsetLeft-$('artList').offsetLeft-10);
    }
  }
  function exportGuide(md) {
    const body = md ? ['# HIMA 配图指南', ...HimaArt.markdown(report), ...(proof ? [
      '## 当前裁切压测 · '+proof.rule, proof.scope,'对齐点 '+proof.alignment.map(n=>Math.round(n*100)+'%').join(' / '),
      ...proof.placements.map(r=>'- '+r.id+' · '+(r.mode==='current'?'同页同态':'参考位置')+' · '+r.scene+' · '+r.asset+' 第 '+r.occurrence+' 处'),
      ...(proof.reuse ? [
        '同一活动可用 1 张母图。以下分组件设置'+(proof.reuse.applied?'已应用':'为建议')+'，建议原图至少 '+proof.reuse.minPixels.join(' × ')+' px。',
        ...proof.reuse.placements.map(item=>'- '+art.find(a=>a.id===item.id).title+'　'+renderChoice(item)+'，'+item.slots+' 组画框。')
      ]:[]),
      ...proof.frames.map(m=>'- '+m.target+'　'+summary(m)+(m.fits==null?'':m.fits?'　主体完整':'　主体被裁')),
      ...(proof.plan ? ['按 '+proof.plan.multiplier+'× 估算，本组完整母图至少 '+proof.plan.minPixels.join(' × ')+' px',
        ...(proof.plan.subject ? ['主体 [x, y, w, h] '+proof.plan.subject.join(', ')+' px。'+proof.plan.guidance] : [])] : []),
      '共同可见 '+proof.shared.percent+'%　[x, y, w, h] '+proof.shared.rect.join(', ')+' px'
    ]:[])].join('\n\n') : {...report,trial:proof};
    HimaBench.download('HIMA-artwork-'+selected.id.split('.')[1]+(md?'.md':'.json'),body);
  }
  dialog.addEventListener('keydown', e=>e.stopPropagation());
  $('mediaOpen').onclick=()=>open();
  $('materialForSelection').onclick=e=>open(e.currentTarget.dataset.art,BenchHost.selectedElement());
  $('artSearch').oninput=list;
  $('artClose').onclick=()=>dialog.close();
  function changeFit(value) {
    $('artOptimize').setAttribute('aria-pressed','false');
    fit=value;
    render();
  }
  $('artFit').onclick=()=>changeFit('contain');
  $('artCrop').onclick=()=>changeFit('cover');
  $('alignX').oninput=$('alignY').oninput=render;
  $('artScale').onchange=render;
  $('drawSubject').onclick=()=>{
    setDrawing(!selecting);render();
    if(selecting)$('artProof').scrollIntoView({block:'nearest',behavior:'instant'});
  };
  $('artSolve').onclick=()=>{
    const plan=proof?.plan;
    if (!plan)return;
    if (proof.set==='bundle') return $('artOptimize').click();
    if (plan.solution==='align') [$('alignX').value,$('alignY').value]=plan.alignment;
    else fit='contain';
    render();
  };
  for (const f of subjectFields) {
    f.oninput=render;
    f.onchange=()=>{
      const a=readSubject(100,100);
      if(a)a.forEach((v,i)=>subjectFields[i].value=Math.round(v));
    };
  }
  function point(e){
    const rect=$('artSource').getBoundingClientRect();
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]
      .map(q=>Math.min(100,Math.max(0,Math.round(q*100))));
  }
  function resizeSelection(e) {
    if (!selecting || stroke?.id!==e.pointerId)return;
    const [x,y]=point(e),a=stroke.origin;
    const rect=[Math.min(x,a[0]),Math.min(y,a[1]),Math.abs(x-a[0]),Math.abs(y-a[1])];
    if(!(rect[2]&&rect[3]))return;
    rect.forEach((n,i)=>subjectFields[i].value=n);
    render();
  }
  $('artSource').onpointerdown=e=>{
    if(!selecting || e.button || !e.isPrimary)return;
    stroke={id:e.pointerId,origin:point(e),previous:subjectFields.map(f=>f.value)};
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  $('artSource').onpointermove=resizeSelection;
  $('artSource').onpointerup=e=>{
    if(stroke?.id===e.pointerId){resizeSelection(e);stroke=null;}
  };
  $('artSource').onpointercancel=e=>{
    if(stroke?.id!==e.pointerId)return;
    stroke.previous.forEach((n,i)=>subjectFields[i].value=n);
    stroke=null;render();
  };
  $('artSource').onclick=e=>{
    if(selecting)return;
    const rect=e.currentTarget.getBoundingClientRect();
    $('alignX').value=Math.round(100*(e.clientX-rect.left)/rect.width);
    $('alignY').value=Math.round(100*(e.clientY-rect.top)/rect.height);
    render();
  };
  $('artReset').onclick=reset;
  $('tryFile').onclick=()=>$('artFile').click();
  $('artFile').onchange=e=>{
    const file=e.target.files[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
      $('artLocalInfo').textContent='请选择 JPEG、PNG 或 WebP。';return;
    }
    clearLocal();
    restore=null;
    local=URL.createObjectURL(file);
    $('artLocalInfo').textContent='本地试图中 · 文件只在此页内解码';
    load(local);
  };
  $('artExportMarkdown').onclick=()=>exportGuide(true);
  $('artExportJSON').onclick=()=>exportGuide(false);
  dialog.addEventListener('close',()=>{
    sourceName=null;
    source.onerror = source.onload = null;
    source.removeAttribute('src');
    $('artPreviews').replaceChildren();
    clearLocal();
    restore=report=proof=null;
    syncTrial();
  });
  window.HimaArtGuide={refresh,open};
  refresh();
  const entry = new URL(location.href).searchParams.get('art');
  if (entry && art.some(r=>r.id==='art.'+entry)) {
    window.addEventListener('load',()=>requestAnimationFrame(()=>{if (!dialog.open) open('art.'+entry);}),{once:true});

  }
})();
