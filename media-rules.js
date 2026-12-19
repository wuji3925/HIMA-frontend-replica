// HIMA editorial choices. Count authored compositions per unique subject, not
// file resolutions, CDN transformations, localized strings or OS asset variants.
(() => {
  'use strict';
  const sources = {
    harmony: 'https://developer.huawei.com/consumer/cn/doc/HarmonyOS-references/ts-basic-components-image/',
    ios: 'https://developer.apple.com/documentation/swiftui/fitting-images-into-available-space',
    android: 'https://developer.android.com/develop/ui/compose/graphics/images/customize',
  };
  const api = {
    contain: { harmony:'Image.objectFit(ImageFit.Contain)', ios:'Image.resizable().scaledToFit()', android:'Image · ContentScale.Fit' },
    cover: { harmony:'Image.objectFit(ImageFit.Cover)', ios:'Image.resizable().scaledToFill().clipped()', android:'Image · ContentScale.Crop' },
    free: { harmony:'Image 按原始宽高比布局', ios:'Image.resizable().scaledToFit()', android:'Image · aspectRatio + ContentScale.Fit' },
    none: { harmony:'ArkUI 布局与语义控件', ios:'SwiftUI 原生控件', android:'Compose 原生控件' },
  };
  const d19 = './assets/d19/', journey = './assets/journeys/', original = './assets/original/';
  const art = [];
  function add(id, title, group, selector, sample, ratio, pixels, fit, unit, strategy, fallback, evidence, extra = '') {
    const count = fit === 'none' ? 0 : 1;
    art.push({id:'art.'+id,title,group,selector,sample,ratio,pixels,fit,unit,count,
      advice:count ? '1 张 / '+unit : '0 张运营图',strategy,fallback,evidence,second:extra || null,
      api:api[fit], sources:fit === 'none' ? {} : sources});
  }
  add('discover','发现轮播','横幅','.banner-carousel',d19+'storage.webp','16:9',[1920,1080],'contain','活动',
    '同一张图按 16∶9 等比展示。窄屏满内容栏，展开后左图右入口。轮播张数跟活动数走。',
    '缺宽图时保留比例，使用同色底。新稿把按钮、文案、分页点放到图外的真实控件层。','D19-E220、D19-E968');
  add('charge','服务 · 充电横幅','横幅','.charging-card', './assets/device-20261102/service-banner.png',
    '16:9',[1920,1080],'contain','活动','和发现使用相同比例。扫码、附近站点、我的充电各自保留热区。',
    '短横窗限高并等比缩小，不能把图上的字当作唯一入口。','D19-E45');
  add('shopping','精选活动头图','横幅','.shop-banner','./assets/device-20261102/select-banner.png',
    '4:3',[1600,1200],'contain','活动','原版以商品为主。宽屏可在首行复用活动主图，旁边放车型入口。',
    '没有活动图时收起整组，直接从商品开始。','D19-E192 的首屏为商品，头图为项目扩展');
  add('campaign','车型频道长海报','海报','.device-campaign-hero,.collection-content,.device-campaign', './research/20261102/assets/campaign-hero.png',
    '3:4',[1440,1920],'contain','车型活动','竖向视觉保持完整。宽屏让文案和入口占第二栏，统一背景延展上下留白。',
    '没有横稿就缩短视觉宽度，导航和价格不压图。','频道缺当前态直采，布局为项目建议',
    '只有必须横向铺满且安全区无法保留时，追加 1 张 16∶9 横稿。');
  add('showroom','智选购车主视觉','海报','.o-hero,.o-car,.o-sky,.o-base,.o-ctas',original+'car-1900.webp',
    '3:4',[1440,1920],'contain','车型与独立画面','海报按内容区分栏，天幕和底色可延展。车型页签、CTA 与车身分层，不裁车轮和车头。',
    '沿用竖版，不够宽就把权益放在下方。截图复刻有天幕、车身、地面三个切片，交付以一幅构图计。','E1900、E1968、E1970',
    '仅在必须做通栏风景且车身安全区装不下时补 1 张横稿。');
  add('trial','预约试驾海报','海报','[data-journey=drive] .j-pair>div:first-child',journey+'drive-r7.webp',
    '1:1',[1600,1600],'contain','车型与年款','上方留出系统区，表单叠在渐变下沿。展开时图文并排，优先保住车型、门店与电话输入。',
    '没配该年款海报就显示名称和已核实的车型缩略图，不借用其他车型。','D19-E17、D19-E21、D19-E870、D19-E875');
  add('poster','家充与专题海报','海报','[data-journey=home] .j-banner,[data-journey=install] .j-banner,[data-journey=ads] .j-banner',journey+'charger.webp',
    '原比例竖图',[1440,2016],'free','专题','按插画高度自适应，步骤、付费说明和操作区可独立换行。',
    '短屏滚动查看。优惠、价格和权益优先用可放大文字。','E1806、E1807');
  add('brand','广场 · 品牌卡','入口','.brand-cards button,.brand-cards',d19+'wenjie.webp',
    '3:4',[720,960],'contain','品牌或攻略入口','六个不同入口各一幅。窄屏三列两行，宽屏六列一行。不要按系统重新出图。',
    '保证可读的品牌名，缺图显示独立文字入口。','D19-E221');
  add('exclusive','精选 · 车型专属入口','入口','.product-rail button,.product-rail','./assets/device-20261102/exclusive-r7.png',
    '1:1',[720,720],'contain','独立车型','每种车型入口一幅。窄屏保留商品优先顺序，宽屏复用同一批入口与活动并列。',
    '可用同视角整车素材时不必为按钮重做车图。缺图用车系名称。','历史素材，宽屏为适配建议');
  add('quick','发现 · 快捷入口','入口','.quick-action,.quick-rail',original+'quick0.webp',
    '1:1',[360,360],'contain','入口','同一方图服务横滑和三列两行。名称独立放在图下。',
    '图标优先矢量，图缺失时仍保留名称和热区。','D19-E220');
  add('mini','爱车 · 了解新车','入口','.car-more>img:first-child',d19+'new-car.webp',
    '近 1:1',[900,900],'contain','入口','左侧大卡跨两行，右侧两张小卡按同一行间距对齐。',
    '生产素材文字分层，车辆完整置于可视区域。','D19-E623');
  add('strip','爱车 · 充电与邀请','入口','.car-more>img:last-child,.car-more .invite-card',d19+'charge.webp',
    '约 2.3:1',[920,400],'contain','入口','两个不同主题各一张。标题放左上，插画向右，沿用同一个横卡模板。',
    '内容过长改为文字入口，避免把大卡拉宽。','D19-E623');
  add('vehicle','爱车 · 整车场景','车辆','.car-model,.rx-car-hero',d19+'m8-max.webp',
    '约 2.2:1',[2200,1000],'contain','车型、视角与车色组合','车身保持完整，地平线与背景渐变连接。里程、电量、告警、开关单独渲染，状态变化不增加整图。',
    '缺资源显示占位与加载提示。车色改变要有对应授权素材或可用的渲染模型。','D19-E1、D19-E340、D19-E621。M8 Ultra 离线样本仅有背景');
  add('benefits','购车权益与配置说明','车辆','.o-details>img,.o-product+img',original+'v8-benefits.webp',
    '原比例长图',[1440,0],'free','独立图文','优先把权益与配置拆成可换行文字。保留原始长图时按所在阅读栏等比缩放，图文宽度不跟随物理屏宽。',
    '缺权益物料时仅展示已核实内容。改成原生规格表时可少出一张图。','E1900–E1903，切片用于复刻');
  add('variant','选车与年款缩略图','车辆','.hs-trial,.j-car,.vehicle-option,.o-series button',journey+'trial1.webp',
    '2:1',[840,420],'contain','独立车型外观','相同外观和角度直接复用透明车图，年款用文字区分。选中边框由组件绘制。',
    '可复用整车透明母图时新增 0 张，无图显示车型文字。','D19-E18–D19-E20、D19-E872–D19-E874');
  add('cockpit','座舱、轮胎与控制','车辆','.j-tires,.j-seats .j-banner,[data-journey=air] .j-banner',journey+'cabin.webp',
    '随车型原图',[1800,0],'contain','车型与视角','保留锚点坐标，按图像实际绘制区定位温度、座椅和轮胎状态。',
    '无底图改成有名称的位置列表，不能把数值烘在图片里。','E1464、E1539');
  add('store','服务 · 门店实景','卡片','.store,.o-details [data-go=stores]',d19+'store.webp',
    '2:1',[1800,900],'cover','门店外景','用实景焦点维护门头和入口。门店名称、距离、地址和导航放在图片下方。',
    '焦点越界则退回完整显示。不同门店不可共用一张伪装实景。','D19-E8');
  add('gallery','商品详情图集','卡片','.replica-gallery,.gallery-frame,.rx-gallery',d19+'mate-x8-open.webp',
    '1:1 画框',[1440,1440],'contain','独立视角','相同视角复用列表主图，新增 0 张。不同视角或独立使用场景才增加原图。大屏图集与购买信息分栏。',
    '完整显示商品，图注与分页点单独排版。切换屏幕保留图序。','D19-E193、D19-E199、D19-E201、D19-E203、D19-E205、D19-E919、D19-E931、D19-E935');
  add('product','商品卡与规格图','卡片','.product,.products,.replica-spec-heading,.rx-sheet-product,.cp-item,.j-product',d19+'wallbox.webp',
    '1:1',[1440,1440],'contain','SKU 与独立视角','列表缩略图由高清主图派生。画面等比，价格和适配范围由组件排版。',
    '只有确实展示其他视角才增加原图。缺图不借用相似商品。','D19-E192、D19-E198、D19-E909、D19-E918、D19-E926');
  add('event','活动列表封面','卡片','.activity,.j-event,.rx-activity,.o-guides button,[data-journey=event] .j-banner',d19+'activity-z7.webp',
    '4:3',[1200,900],'contain','活动','预留 4∶3 封面框，右侧标题与报名按钮独立布局。小卡可复用无字活动背景。',
    '含字素材改完整显示，活动名称不得重复烘焙。','D19-E221');
  add('feed','社区图文与封面','内容','.d19-open,.feed-card,.post-gallery,.o-cover,.plaza-image,.rx-post', './assets/reference/feed-m8.jpg',
    '原比例',[1440,0],'free','独立内容图片','瀑布流尊重原比例。列表可以按焦点派生缩略图，详情允许查看完整图。',
    '极长图先预览，再进入原图。不因列数改变重复出图。','D19-E1046');
  add('avatar','头像','内容','.d19-by img,.o-reply>img,.o-author img,.o-thread img,.profile-top img,.avatar,.rx-avatar','./assets/reference/profile-avatar.jpg',
    '1:1',[240,240],'cover','用户头像','按焦点居中放入圆形容器，列表和个人页共用同一来源。由用户提供，运营新增 0 张。',
    '未设置头像时共用默认头像，不能借用其他用户照片。','个人页样本 E5');
  add('reader','文章正文与长图','内容','.o-paper .o-copy img,.o-reader,.replica-article-body,.rx-article-body',d19+'storage-setting.webp',
    '原比例',[1440,0],'free','正文图片','图片随阅读列等比缩放。图注和正文保留阅读顺序，长图按需加载。',
    '不要拉伸到整屏宽，不用长图代替可访问正文。','D19-E214 至 E218、E1721、DET-01');
  add('map','充电地图与定位','系统','.cp-map,.cp-stage,.cp-tools,.cp-pin,.cp-drawer,.cp-list',null,
    '实时绘制',null,'none','地图','正式产品由地图组件生成瓦片、标记与视野。按列表、折痕和底栏调整可视边距。',
    '地图不可用时使用站点列表。当前网页为离线示例。','E602、E220');
  add('chrome','导航、图标与表单','系统','.product-menu,.replica-spec,.hs-aito,.hs-store-head,.sku-variants,.product-terms,.hs-alert,.app-header,.bottom-nav,.icon-button,.search-field,.j-row,.j-foot,.j-sheet,.hs-head,.hs-grip,.service-grid,.charging-actions,.settings-item,.control-rail,.rx-form',null,
    '矢量和实时控件',null,'none','控件','优先系统图标与文字，独有符号交付一份矢量源。阴影、玻璃、选中态和深浅色不出截图。',
    '材质不可用或对比不足时回退实体色。操作结果始终由状态与文字表达。','三端组件建议');
  add('other','其他内容图片','内容','img',null,'原比例',null,'free','独立内容',
    '按当前内容图原比例展示，复用已有母图。未归类图片需设计确认。',
    '不得将通用估计作为已签收的出图规格。','待逐图归类');

  const round = n => Math.round(n * 10)/10;
  const sizeText = rule => {
    if (!rule.pixels) return '无需固定像素稿';
    const [w,h] = rule.pixels;
    return h ? w + ' × ' + h + ' px' : '按原比例 · 建议宽 ' + w + ' px';
  };
  // All coordinates below are in the ORIGINAL source. position corresponds to
  // CSS object-position (aligned point in source and destination), not a crop origin.
  function project(width, height, slotWidth, slotHeight, fit, position = [.5,.5]) {
    if (![width,height,slotWidth,slotHeight].every(n => Number.isFinite(n) && n > 0)) return null;
    const limit = (n, max) => Math.max(0, Math.min(n,max));
    const rw = slotWidth/width, rh = slotHeight/height;
    const stretched = fit === 'fill' && Math.abs(rw/rh-1) > .02;
    const scale = fit === 'cover' ? Math.max(rw,rh) : fit === 'none' ? 1 :
      fit === 'scale-down' ? Math.min(1,rw,rh) : Math.min(rw,rh);
    const dw = fit === 'fill' ? slotWidth : width*scale;
    const dh = fit === 'fill' ? slotHeight : height*scale;
    const w = width*Math.min(1,slotWidth/dw), h = height*Math.min(1,slotHeight/dh);
    const x = Math.max(0,width-w)*limit(position[0],1);
    const y = Math.max(0,height-h)*limit(position[1],1);
    return {
      slot:[round(slotWidth), round(slotHeight)], source:[width,height],
      draw:[round(dw),round(dh)], fit, stretched,
      sourceRect:[x,y,w,h].map(round),
      croppedPercent:round(100*(1-w*h/(width*height))),
      density:round(Math.min(width/dw,height/dh)),
    };
  }
  // Intersection of the source rectangles is the exact shared safe region
  // under the specified aspect ratios and alignment. No fixed percentage.
  function shared(projections) {
    const frames = projections.filter(Boolean);
    if (!frames.length || frames.some(f=>f.source[0]!==frames[0].source[0] || f.source[1]!==frames[0].source[1])) return null;
    const rects = frames.map(x => x.sourceRect);
    const left = Math.max(...rects.map(x => x[0])), top = Math.max(...rects.map(x => x[1]));
    const right = Math.min(...rects.map(x => x[0]+x[2])), bottom = Math.min(...rects.map(x => x[1]+x[3]));
    const w = Math.max(0,right-left), h = Math.max(0,bottom-top);
    return {rect:[left,top,w,h].map(round), percent: round(w*h/frames[0].source[0]/frames[0].source[1]*100)};
  }
  const matchers = art.filter(a=>a.id!=='art.other');
  const forElement = el => {
    // Prefer a matched cell to the enclosing sheet. E.g. a year thumbnail
    // inside a sheet is a vehicle asset; the sheet's own chrome has no artwork.
    const direct = matchers.find(a=>el.matches(a.selector));
    if (direct) return direct;
    const parent = el.closest(matchers.map(a=>a.selector).join(','));
    if (parent) return matchers.find(a=>parent.matches(a.selector));
    return el.matches('img') ? art.at(-1) : null;
  };
  function measureImage(img) {
    const css = getComputedStyle(img);
    const pos = css.objectPosition.split(' ').map(t => t.endsWith('%') ? parseFloat(t)/100 : .5);
    const w = img.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const h = img.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    return project(img.naturalWidth,img.naturalHeight,w,h,css.objectFit,pos);
  }
  function describe(el) {
    const rule = forElement(el);
    if (!rule) return null;
    const target = el.closest(rule.selector) || el;
    const img = !rule.count ? null : el.matches('img') ? el :
      target.matches('.banner-carousel') ? target.querySelectorAll('img')[+target.dataset.slide || 0] : target.querySelector('img');
    return {id:rule.id,title:rule.title,count:rule.count,advice:rule.advice,ratio:rule.ratio,
      spec:sizeText(rule),strategy:rule.strategy,fallback:rule.fallback,second:rule.second,
      measurement:img && img.offsetWidth ? measureImage(img) : null};
  }
  function current() {
    const scope = [...document.querySelectorAll('#screen :is(.rx-sheet-layer,.rx-route,.replica-route,.replica-spec-overlay):not([hidden],.j-leaving)')]
      .filter(el => el.offsetWidth && !el.closest('[hidden],[inert]')).at(-1) ||
      document.querySelector('#screen .main-page:not([hidden]) .tab-panel:not([inert])') ||
      document.querySelector('#screen .main-page:not([hidden])');
    const list = new Map();
    if (!scope) return list;
    for (const el of scope.querySelectorAll('img,.cp-map,.j-tires,.j-foot,.service-grid,.hs-head,.replica-spec,.product-menu')) {
      if (!el.offsetWidth || el.closest('[hidden],[inert]') || getComputedStyle(el).visibility === 'hidden') continue;
      const rule = forElement(el);
      if (!rule) continue;
      const img = el.matches('img');
      // Only repository artwork can be exported. Never serialize form data,
      // user photos, object URLs, identifiers or external query parameters.
      const src = img ? el.getAttribute('src')?.match(/^(?:\.\/)?((?:assets\/(?:[\w-]+\/)*[\w.-]+\.(?:webp|png|jpe?g|svg)|research\/20261102\/assets\/campaign-hero\.png))(?:\?|$)/i)?.[1] : null;
      if (!list.has(rule.id)) list.set(rule.id, []);
      list.get(rule.id).push({asset:rule.count ? src || null : null,measurement:rule.count && img ? measureImage(el) : null});
    }
    return list;
  }
  // Source-space fit check. A single object-position must satisfy all frame
  // inequalities on each axis. Derived bytes/densities are separate from the number of compositions.
  function plan(frames, subject = null, multiplier = 2) {
    if (!frames.length || !Number.isFinite(multiplier) || multiplier <= 0) return null;
    const safe = shared(frames);
    if (!safe || frames.some(f=>!f || f.stretched)) return null;
    const src = frames[0].source;
    const minPixels = src.map((_,axis)=>Math.ceil(multiplier * Math.max(...frames.map(f=>f.draw[axis]))));
    const result={multiplier,minPixels,needsLargerSource:minPixels.some((v,i)=>v>src[i]+1),subject:null};
    if (!subject) return result;
    if (!Array.isArray(subject) || subject.length !== 4 || subject.some(v=>!Number.isFinite(v) || v<0) ||
        [0,1].some(i=>subject[i+2]<=0 || subject[i]+subject[i+2]>src[i]+.01)) return null;
    const ranges=[0,1].map(i=>{
      let min=0,max=1;
      for (const f of frames) {
        const span=f.sourceRect[i+2], spanLoss=src[i]-span;
        if (spanLoss<=.001) continue;
        min=Math.max(min,(subject[i]+subject[i+2]-span)/spanLoss);
        max=Math.min(max,subject[i]/spanLoss);
      }
      return [Math.ceil(min*100-1e-6),Math.floor(max*100+1e-6)];
    });
    const fits=[0,1].every(i=>safe.rect[i]<=subject[i]+.1 &&
      safe.rect[i]+safe.rect[i+2]+.1>=subject[i]+subject[i+2]);
    const alignment = ranges.some(([lo,hi])=>lo>hi) ? null :
      ranges.map(([lo,hi])=>Math.max(lo,Math.min(hi,50)));
    return {...result,subject:subject.map(round),fits,alignment,solution:fits ? 'keep' : alignment ? 'align' : 'contain'};
  }
  // Try to keep the same crop per placement on all platforms before allowing
  // letterboxing. Never introduce a second composition just for another OS.
  function reuse(frames,subject,multiplier=2,position=[.5,.5]) {
    if (!frames.length || !subject || !shared(frames)) return null;
    const placements = [];
    for (const id of new Set(frames.map(frame=>frame.component))) {
      const items=frames.filter(f=>f.component===id);
      const candidate=plan(items,subject,multiplier);
      if (!candidate) return null;
      let align=position;
      let fit=items[0].fit;
      if (candidate.solution==='align') align=candidate.alignment.map(n=>n/100);
      else if (candidate.solution==='contain') {fit='contain';align=[.5,.5];}
      const check=()=>items.map(f=>project(...f.source,...f.slot,fit,align));
      // Replay the recommendation to catch integer alignment/rounding at a boundary.
      if (!plan(check(),subject,multiplier)?.fits) {fit='contain';align=[.5,.5];}
      const final=check();
      placements.push({id,fit,align,
        decision:fit!==items[0].fit?'contain':candidate.solution,
        slots:items.length,sourceArea:shared(final),minPixels:plan(final,subject,multiplier).minPixels,
        risks:items.filter(f=>!plan([f],subject,multiplier)?.fits).length});
    }
    return {masters:1,extraPerPlatform:0,placements,
      minPixels:[0,1].map(i=>Math.max(...placements.map(p=>p.minPixels[i])))};
  }
  function inventory(here) {
    return [...here].map(([id,items])=>{
      const rule=art.find(a=>a.id===id);
      const names=new Set(items.map(i=>i.asset).filter(Boolean));
      return {id,unit:rule.unit,count:rule.count,slots:items.length,uniqueFiles:names.size,extraPerPlatform:0};
    });
  }
  function handoff() {
    const here = current();
    return {
      basis:'HIMA 项目建议。按独立主题和构图计算，CDN 缩略图、资源倍率和系统版本不重复计数。',
      scale:'样张来自真机图局部或旧样本。槽位用当前端逻辑单位，裁掉面积与源矩形按图片自身像素计算，仅覆盖 img 内容框，圆角与叠层另验。',
      windows:typeof window !== 'undefined' && window.HimaArtSizes ? window.HimaArtSizes : null,
      inventory:inventory(here),
      active:[...here].map(([id,items])=>({id,items})),
      catalog:art.map(({selector,sample,...rule})=>({...rule,spec:sizeText(rule)})),
    };
  }
  function summary(r) {
    if (!r) return '图像解码后测量';
    return r.slot.join(' × ') + ' · ' + r.fit + ' · ' +
      (r.stretched ? '比例失真，需整改' : r.croppedPercent ? '裁去 ' + r.croppedPercent + '%' : '完整显示') +
      ' · ' + r.density + '×';
  }
  function markdown(report) {
    if (!report) return [];
    return [
      '## 组件配图 · ' + report.catalog.length + ' 类',
      report.basis,report.scale,
      '### 配图预算',
      '同一内容按实际引用路径去重。复刻切片、不同视角、用户内容分别核实，文件数不等于需要新设计的构图数。',
      ...(report.inventory||[]).map(r=>'- '+r.id+'　'+(r.count?r.uniqueFiles+' 份图片 / '+r.slots+' 处引用，每个'+r.unit+' '+r.count+' 张':'组件绘制')+'，三端共用，额外机型稿 0 张'),
      '### 当前页实测',
      ...report.active.flatMap(({id,items})=>items.map((m,i)=>'- ' + id + ' / ' + (i+1) + '　' +
        (m.asset ? m.asset + '　' : '') + (m.measurement ? m.measurement.source.join(' × ') + ' px → ' + summary(m.measurement) : '非位图或尚未测量'))),
      ...(report.windows ? [
        '### 跨端实测图片框',
        report.windows.method,
        ...Object.entries(report.windows.viewports).map(([id,v])=>'- '+id+'　'+v.label+'　'+v.width+' × '+v.height+' '+v.unit),
        ...Object.entries(report.windows.rules).flatMap(([id,r])=>[
          '#### '+id+' · '+r.scene+'　'+r.asset,
          Object.entries(report.windows.viewports).map(([k,v])=>{
            const sample=r.samples[k];
            return k+' '+(sample? sample.slot.join(' × ')+v.unit+(sample.webkit?'（WebKit '+sample.webkit.join(' × ')+v.unit+'）':''):'未展示');
          }).join(' / '),
        ]),
      ]:[]),
      '### 素材交付建议',
      ...report.catalog.flatMap(rule=>[
        '#### ' + rule.id + ' · ' + rule.title + '　' + rule.advice,
        rule.ratio + ' · ' + rule.spec + '。' + rule.strategy,
        '核对 ' + rule.evidence + '。' + rule.fallback + (rule.second || ''),
        ...Object.entries(rule.api).map(([os,label])=>'- ' + os + '　' + (rule.sources[os] ? '['+label+']('+rule.sources[os]+')' : label)),
      ]),
    ];
  }
  const model = {art,project,shared,plan,reuse,inventory,describe,summary,sizeText,measureImage,forElement,current,handoff,markdown,sources,api};
  if (typeof module !== 'undefined') module.exports = model;
  else window.HimaArt = model;
})();
