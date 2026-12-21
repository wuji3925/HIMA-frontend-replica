// Store logical rectangles for each measured placement, never a form,
// local upload or user data. Re-run both engines before updating this summary.
const writeReport = require('./write-report.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {art, sizeText, sources, placementKey,sceneKey,framesFor} = require('../media-rules.js');
const {devices,systems} = require('../layout-rules.js');
const dir=process.env.OUT || 'output/playwright/artwork';
const read=engine=>JSON.parse(fs.readFileSync(dir+'/'+engine+'-artwork.json','utf8'));
const a=read('chromium'),b=read('webkit');
assert.deepEqual(a.windows,require('../tests/review-windows.cjs'));
assert.deepEqual(a.windows,b.windows);
assert.deepEqual(a.rows.map(r=>r.scene),b.rows.map(r=>r.scene));
const ledger=JSON.parse(fs.readFileSync(dir+'/chromium-ledger.json','utf8'));
const checklist=require('../tests/artwork-scenes.cjs');
const requiredScenes=checklist(ledger);
assert.equal(ledger.length+requiredScenes.filter(name=>name.startsWith('select/product/')).length, requiredScenes.length,
  'An artwork task links to an unlisted page or state');
assert.deepEqual(a.rows.map(r=>r.scene),requiredScenes,'Do not publish a partial run');
for(const results of [a,b]) {
  assert.deepEqual(results.issues,[]);
  assert.deepEqual(results.errors,[]);
  for (const row of results.rows) assert.equal(row.slots.length,results.windows.length);
}
const canonical=c=>!c.rotated && !c.big && !c.edge && !c.contentEdge && !c.fold && !c.split &&
  devices[c.os][c.model][c.pose+1][1]===c.width && devices[c.os][c.model][c.pose+1][2]===c.height;
const preset=c=>c.model+(c.pose?':'+c.pose:'');
const targets=a.windows.filter(canonical);
const viewports = {};
for (const c of targets) {
  const device=devices[c.os][c.model];
  const {os,model,pose,width,height}=c;
  viewports[preset(c)]={os,model,pose,label:device[0]+' · '+device[pose+1][0],unit:systems[os].unit,width,height};
}
const groups = {
  cross:['pura70','fold7','duo'],
  harmony:['xt:2','xt:1','xt'],
  xmax:['xmax:2','xmax:1','xmax'],
  covers:['purax:1','purax','view'],
  book:['pura70','x5:1','x5'],
  android:['fold7:1','fold7','tri'],
  trifold:['tri:1','tri'],
  phones:['phone','phone:1'],
  ios:['iphone','duo:1','duo'],
  compact:['se','iphone','pro'],
  large:['p18','m18'],
};
const titles={cross:'三端代表窗口',harmony:'鸿蒙 · Mate XT 单屏 / 双屏 / 三屏',
  xmax:'鸿蒙 · Pura X Max 外屏 / 内屏竖向 / 内屏横向',
  covers:'鸿蒙 · 方形外屏 / 阔屏 / 阔直板',book:'鸿蒙 · 直板 / Mate X5 外屏 / 内屏',
  android:'Android · Fold7 外屏 / 内屏 / 三折',trifold:'Android · TriFold 外屏 / 内屏',
  phones:'Android · 标准直板 / 宽屏',ios:'iOS · 直板 / Duo 外屏 / 内屏',
  compact:'iOS · SE / 15 Pro / 17 Pro Max',large:'iOS · 18 Pro / 18 Pro Max'};
assert.deepEqual(new Set(Object.values(groups).flat()), new Set(Object.keys(viewports)));
const cases=a.windows.map(c=>{
  const [name,...poses]=devices[c.os][c.model];
  const [pose,w,h]=poses[c.pose];
  const unit=systems[c.os].unit;
  const mode=c.rotated ? pose+' 换向' : c.contentEdge ? '内容宽边界' : c.edge ? '断点测试' : c.fold==='book' ? '仅左区' : c.fold==='table' ? '仅上区' :
    c.split ? c.split+' 等分' : c.width===w && c.height===h ? pose : c.height===w ? '横屏' : '手动窗口';
  return {...c,unit,preset:canonical(c)?preset(c):null,label:name+' · '+mode+(c.big?' · 大字':'')};
});
const rules={};
for (const rule of art.filter(r=>r.sample)) {
  const asset = rule.sample.replace('./','');
  let best = null;
  for (const [index,{scene,slots}] of a.rows.entries()) {
    const samples={},matrix=[];
    for(const [i,sections] of slots.entries()) {
      const c=a.windows[i];
      const pick = groups=>groups.find(x=>x.id===rule.id)?.items.find(it=>it.asset===asset && it.measurement)?.measurement;
      const m=pick(sections), alternate=pick(b.rows[index].slots[i]);
      // The first pair is Chromium. Include a second pair when WebKit differs.
      const coords=m?.slot||[0,0], alt=alternate?.slot||[0,0];
      matrix.push(!m && !alternate ? null : coords.join()===alt.join()?coords:[...coords,...alt]);
      if(!m || !alternate || !canonical(c)) continue;
      const key=preset(c);
      if(!viewports[key])continue;
      samples[key]={slot:m.slot};
      if (m.slot.join()!==alternate.slot.join())samples[key].webkit=alternate.slot;
    }
    if (!best || Object.keys(samples).length>Object.keys(best.samples).length) best={scene,asset,samples,matrix};
  }
  assert.ok(Object.keys(best.samples).length>0,'No rendered reference for '+rule.id+' '+asset);
  rules[rule.id]=best;
}
// One matrix may describe hundreds of placements. Do not pool by asset
// alone: the same charger uses different slots in recommendations and categories.
const bindings={},matrices=[],seen=new Map();
const matrixIndex=m=>{
  const hash=JSON.stringify(m);
  if(!seen.has(hash))seen.set(hash,matrices.push(m)-1);
  return seen.get(hash);
};
const rowsAt=groups=>{
  const found=new Map();
  for(const {id,items} of groups){
    const counts=new Map();
    for(const {asset,measurement} of items){
      if(!asset)continue;
      assert.match(asset,/^(assets|research)\/[\w./-]+$/);
      const nth=(counts.get(asset)||0)+1;
      counts.set(asset,nth);
      if(measurement) found.set(placementKey(id,asset,nth),measurement.slot);
    }
  }
  return found;
};
const norm=scene=>scene.replace(/\/default$/,'');
assert.deepEqual(new Set(a.rows.filter(row=>!row.scene.startsWith('select/product/')).map(r=>norm(r.scene))),
  new Set(ledger.map(row=>sceneKey(row))),'page/state not covered');
let placements=0;
for(const [i,row] of a.rows.entries()){
  const scene=norm(row.scene), entries=new Map();
  assert(!Object.hasOwn(bindings,scene),'duplicate scene '+scene);
  for(const [j,slots] of row.slots.entries()) {
    const left=rowsAt(slots),right=rowsAt(b.rows[i].slots[j]);
    for(const key of new Set([...left.keys(),...right.keys()])){
      const x=left.get(key)||[0,0], y=right.get(key)||[0,0];
      if(!entries.has(key))entries.set(key,Array(cases.length).fill(null));
      entries.get(key)[j]=x.join()===y.join()?x:[...x,...y];
    }
  }
  bindings[scene]=Object.fromEntries([...entries].map(([k,m])=>[k,matrixIndex(m)]));
  placements+=entries.size;
}
const result={viewports,groups,titles,cases,rules,bindings,matrices,placements,scenes:a.rows.length,windows:a.windows.length,
  method:'按同一画面实测 img 内容框，扣除边线与内距，保留一位小数。紫框标注组件外框。表中以 Chromium 为例。WebKit 值不同时单列。两者均为网页，未包含设备像素倍率。未出现的组件记为未展示。'};
for(const [id,rule] of Object.entries(rules)){
  const exact=framesFor(result,norm(rule.scene),id,rule.asset);
  assert.deepEqual(exact?.samples,rule.samples,id+' preset round trip');
  assert.deepEqual(exact.matrix,rule.matrix,id+' every window');
}
writeReport('artwork-sizes.js','// Generated by scripts/record-artwork.cjs. Reference layouts in logical units.\nwindow.HimaArtSizes = '+JSON.stringify(result)+';\n');
console.log(Object.keys(rules).length,'components measured in',targets.length,'postures');

const base='https://wuji3925.github.io/HIMA-frontend-replica/os7.html?';
// A table entry opens the exact illustration measured in both engines.
// A set with no mounted sample can still be checked in the all-windows list.
const link=(raw,set='all')=>{
  const id=raw.startsWith('art.')?raw:'art.'+raw;
  const {scene,asset,samples}=rules[id];
  const preferred=groups[set]||['xt','xt:1','xt:2'];
  const first=preferred.find(key=>samples[key]);
  const c=viewports[first||Object.keys(samples)[0]];
  const i=a.windows.findIndex(w=>canonical(w) && preset(w)===preset(c));
  const index=report=>report.rows.find(row=>row.scene===scene).slots[i].find(g=>g.id===id).items
    .filter(it=>it.asset).findIndex(it=>it.asset===asset && it.measurement);
  const item=index(a);
  assert(item>=0 && item===index(b),id+' / '+scene+' / '+set);
  const params=checklist.query(scene);
  for(const key of ['os','model','pose'])params.set(key,c[key]);
  params.set('art',id.slice(4));params.set('artItem',item);
  params.set('artSet',first||!groups[set]?set:'all');
  return base+params;
};
const slotText=cell=>cell ? cell.slot.join('×')+(cell.webkit?' / '+cell.webkit.join('×'):''):'—';
const cell=s=>String(s).replaceAll('|','&#124;').replace(/\s+/g,' ').trim();
const row=(...cols)=>'| '+cols.map(cell).join(' | ')+' |';
const fitText={free:'按原比例',contain:'完整显示',cover:'焦点裁切',none:'组件绘制'};
const contents=[
  '# HIMA 三端配图清单',
  '',
  '[一图多用试排]('+link('discover','bundle')+') · [全窗口裁切核对]('+link('discover')+') · [折叠适配与验收说明](./FOLD_ADAPTATION.md) · [改前改后实图](./FOLD_REVIEW.md)',
  '',
  '按独立内容与构图计数。每套业务素材在鸿蒙、iOS、Android 和各折叠姿态间共用，**按机型新增 0 张**。同一活动放 3 个位置，先交 1 张不带文字的母图和 1 份焦点数据。三个不同活动的轮播通常是 3 张。商品的 3 个独立视角要 3 张，列表缩略图和结算小图从现有图片派生。',
  '',
  '比例、像素、通栏上限和降级方式为 HIMA 项目建议。像素指母图宽高，逻辑单位指布局尺寸。示例截图切片只用于对照。正式交付应使用原始设计文件。运营无需按平台或屏幕分别制作同一幅图。',
  '',
  '[打开已框选的轮播、活动卡和方卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?page=discover&os=harmony&model=xt&pose=0&art=discover&artSet=bundle&artItem=0&artUse=discover,event,product&artFit=cover&artBox=4,10,92,88&artOpt=1)。项目示例可复制试排链接，链接保留图序与裁切参数。本地图片在浏览器内处理，仅能导出数值。',
  '',
  '## 同一张图在不同位置的实测',
  '',
  '点击表中的配图名，直接打开对应页面、状态、样图和窗口组。组内从有实测图框的姿态开始。若整组都没有挂载该图，则打开全窗口表。配图入口统计整页去重文件数，目录按组件单独计数。例 [车辆管理品牌标志]('+link('marque','harmony')+')，每个品牌各 1 份，当页共 5 份。', '',
  '先在页面中开启标注，点图片并打开配图指南。网页按页面、状态、组件、文件和同图出现次序定位，共记录 '+placements+' 处图片引用。相同的尺寸表共用一个编号。切换当前图片时随之切换实测表。未找到相同位置时会说明参考图来自哪里。下方总表仅列每类代表位置。',
  '',
  '例如打开 [精选子频道里的 ADS 图卡](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=0&page=select&channel=2&art=product&artItem=3&artSet=harmony) 或 [购车订单里的车辆侧视图](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=1&page=mine&sample=purchase&art=order-car&artSet=harmony)。 JSON 的 active 记录所在表号，windows.matrices 按 windows.cases 顺序取值。空值表示未展示，四个数分别是 Chromium、WebKit 的宽高，0 × 0 代表该引擎没有显示。',
  '',
  '## 怎么读裁切和可见范围',
  '',
  '锁定有图组件后，先读实测宽高、所在分栏、行内格宽与间距。页面栅格、跨栏区域、实际图片绘制框属于不同层级。例如 [双屏公告](https://wuji3925.github.io/HIMA-frontend-replica/os7.html?os=harmony&model=xt&pose=1&page=discover&sample=announcements&inspect=true) 的列表栏宽约 367.1 vp，扣两侧各 16 vp，图与文字按 113.9 / 207.2 vp 分配，中间留 14 vp。',
  '',
  '标注中的实测 slot 为图片内容框，扣除边线与内距，borderBox 为外框。两者均保留一位小数。锁定同一组件后拖动翻转，可同时核对两端尺寸。读数按稳定窗口测量，不随三维投影缩放。',
  '',
  '示例见[服务横幅与门店图](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/index.html#key=service-0&mode=fold&model=xt&marks=1&sizes=1)。充电横幅从单屏到三屏依次为 318 × 178.8、326 × 183.3 和 337 × 189.5 vp，一张 16∶9 母图即可。首屏门店图未裁源图，70.8% 在滚动区内，其中 36.6 个百分点与页签相交，净露出 34.2%。建议滚动检查完整图，不能据此要求另做一张横稿。',
  '',
  '社区预览图按每张独立照片一张制作。初次排版先读宽高元数据占位，资源替换要一起更新比例。图片解码后复核卡高和行跨度。展开停在双屏时也要单验，避免卡片交叠。',
  '',
  '图框裁切 croppedPercent 按原图面积计算。当前窗口可见比例 viewport.exposed 按绘制后图像计算，先与滚动区及裁剪容器求交，再扣除与一级页签或详情固定操作栏相交的矩形。viewport.inScrollport 记录滚动区内比例，underNavigation 和 underAction 分别记录与页签、操作栏的相交比例。occlusion 为相交区在图片外框内的百分比 [左, 上, 宽, 高]。半透明页签也按外接矩形计算，仅估算可安全放字的区域。滚动中出现“图框未裁切 · 当前窗口内 62%”表示可继续滚动查看余下部分。圆角、透明度、文字遮盖、浮动页签和截图旧控件的遮罩需看画面复核。',
  '',
  '标注与导出的 sampleMask 只说明复刻样图如何处理截图边角、旧按钮或渐隐过渡。不要把它当作正式素材中的遮挡区，也不要把遮罩面积加到裁切率中。活动横幅按 1176 × 625 原图完整放入。若以约 1.88∶1 制作 1880 × 1000 母图，左上角不要烘焙返回键。OTA 和充电指南封面只保留正文需要的文字，分享键由界面绘制。',
  '',
  '智选购车按同主题一张主海报制作。权益长图、门店宣传和每则购车指南分别交付。指南沿用 520 × 220 的 26∶11 比例，可交 1040 × 440，门店图约 2∶1。双屏将权益放在海报旁，三屏再分出门店与指南。操作区始终跟随海报，不叠压车身，不要求额外两套横稿。',
  '',
  '一张图出现在多个页面时按实际组件定位。样图找不到同状态测量值时，面板明示引用的参考位置。JSON 的 proof.placements 随所选源图和位置更新。图框与原图均不能用另一张相似图片的尺寸代替。',
  '',
  '## 暗色、矮窗与原图缺口',
  '',
  '整车、胎压和充电示意分别按独立车型与视角交一张透明图，浅深色不增加张数。卡片底色由界面绘制，状态和热区用数据定位。实拍车图和俯视车图视角不同，各需一张。明暗样图的边缘处理见[逐窗对照](./FOLD_REVIEW.md#展开后深色卡片还有白色图框吗)。',
  '',
  '供给方先核实源图。E1908 中享界 G9 的前轮在截图下沿已经缺失，即使网页图框的裁切率为零也要补齐原图。选中车系图可在标注和导出 sourceLimit 查看限制。sampleMask 属于截图复刻处理，交付透明图后移除。',
  '',
  '低矮窗优先保证按钮、题头和必要状态可见。选配车图保留整车，轮毂图与参数同一行。文章的 4∶3 封面按余高限宽，入口缩略图从同一张派生。已有操作随内容换栏，不把页签、分享键或价格写入图片。可按[机型和页面检索](https://wuji3925.github.io/HIMA-frontend-replica/docs/fold/contact/ledger.html#config-rims&scope=triple&grid=1)并带标注打开。',
  '',
  '## 每类组件需要几张',
  '',
  '点击组件名称进入指南。切换到「一图多用」，把同一张图代入三个实测位置。点「框选主体」后框住车身、标题和权益，优先调整对齐点。无法保留主体时只给冲突项留边，逐一检查叠加控件、圆角、深色和大字。需要强制铺满的车型海报，只有保不住主体时才考虑多 1 张横稿。',
  '',
  row('配图位置','默认张数','建议比例','起稿尺寸','画面处理'),
  '|---|---|---|---|---|',
  ...art.map(r=>row(r.sample?'['+r.title+']('+link(r.id)+')':r.title,r.advice,r.ratio,sizeText(r),fitText[r.fit])),
  '',
  '## 用实际窗口核对母图',
  '',
  '本轮用 Chromium 和 WebKit 分别检查 '+a.rows.length+' 个页面场景，每个场景 '+a.windows.length+' 组窗口，含 '+targets.length+' 个常规姿态和 '+a.windows.filter(c=>c.rotated).length+' 个换向窗口。下表列 '+Object.keys(rules).length+' 类有样图的代表框，尺寸来自网页渲染的 img 元素。表内用各姿态的原始窗口尺寸，换向、半折和断点试验单列在「全窗口检查」。每格按 Chromium / WebKit 排列，一致时合并。破折号表示这个窗口未展示该素材。横向滚动区只测图框本身。',
  '',
  '原比例长图的高度由原图决定。槽位尺寸用于核对布局。画框保持原始比例时建议从最大绘制宽度乘以目标倍率倒推所需像素，并按实际网络条件派生缩略图。把 2× 调成 3× 会提高资源分辨率，不会增加设计构图数量。',
];
const measured=art.filter(r=>rules[r.id]);
for(const [key,title] of Object.entries(titles).slice(1)) {
  const cols=groups[key];
  contents.push('','### '+title,'',
    row('位置',...cols.map(k=>viewports[k].label+' '+viewports[k].width+'×'+viewports[k].height+' '+viewports[k].unit)),
    '|---|'+'---:|'.repeat(cols.length),
    ...measured.map(rule=>row('['+rule.title+']('+link(rule.id,key)+')',...cols.map(k=>slotText(rules[rule.id].samples[k])))));
}
contents.push('','## 复用条件与例外','',row('规则','复用方式','回退与限制','对照依据'),'|---|---|---|---|',
  ...art.map(rule=>row(rule.id+' · '+rule.title,rule.strategy,rule.fallback+(rule.second||''),rule.evidence)),
  '','## 原生实现建议','',
  '三端的缩放和裁切能力分别见 [ArkUI Image]('+sources.harmony+')、[SwiftUI Image]('+sources.ios+')、[Compose Image]('+sources.android+')。焦点与保护区由业务描述，各端按图片实际绘制矩形换算坐标。使用原比例内容时先确定宽度，再推算高度。',
  '',row('目标','HarmonyOS','iOS','Android'),'|---|---|---|---|',
  ...Object.entries(fitText).map(([fit,title])=>{const api=art.find(r=>r.fit===fit).api;
    return row(title,...['harmony','ios','android'].map(k=>api[k]));}),
  '',
  '升级说明和充电指南分别使用两幅、一幅独立示意图。样本 E1745 和 E2477 的三幅插图均为 1076 × 514。保留完整路线与标记，图注、查询按钮和操作单独放置。这个数值是截屏中的图区实测值。交付时按最大显示宽度和目标倍率核对清晰度，避免放大截图补像素。',
  '',
  '同一母图记录素材 ID、原始宽高、内容版本、保护矩形、焦点、文案层和授权范围。消息、操作按钮、分页指示、价格和车辆状态由原生组件绘制。活动素材可以通过服务端生成不同宽度，不要只把大图压成低清后再放大。地图瓦片、操作图标与数据状态单独走平台资源路径。',
  '',
  '本表由 [配图规则](./media-rules.js)、[测量结果](./artwork-sizes.js) 和 [生成脚本](./scripts/record-artwork.cjs) 生成。运行方法见 [研发验收说明](./FOLD_ADAPTATION.md#复验命令)。原生真机仍需复核解码、色彩、对比度与焦点位置。','');
writeReport('ARTWORK.md',contents.join('\n'));
