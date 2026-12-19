/* APK 3.0.2.320 resources + archived screenshot evidence. The state machine below
   is a local reconstruction, not decrypted business source. No remote endpoints. */
(() => {
  'use strict';
  const bench = window.HimaBusiness;
  if (document.body.classList.contains('os7-preview') && !bench) return;
  const previewGarage = new URLSearchParams(location.search).get('scenario') === 'garage';
  const KEY = previewGarage ? 'hima-garage-example-v1' : 'hima-replica-v1';
  const stack = [];
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const media=name=>`./assets/device-20261102/${name}.png`;
  const products=[
    {id:'etc-rx',title:'隐藏式内置ETC RX/R7/V800/G9/V9专享',price:499,image:'product-etc1',thumb:media('etc-rx-thumb'),gallery:[media('etc-rx-thumb')],category:'软件服务',skus:['一次性购买'],fit:'RX、R7、V800、G9、V9',digital:true},
    {id:'etc-m',title:'隐藏式内置ETC M9/M8/M7/M6专享',price:499,image:'product-etc2',thumb:media('etc-m-thumb'),gallery:[media('etc-m-hero')],category:'软件服务',skus:['一次性购买'],fit:'M9、M8、M7、M6',digital:true},
    {id:'charger',title:'华为家充桩 7kW',price:3800,image:'product-charger',thumb:media('charger-thumb'),gallery:[media('charger-hero'),media('charger-gallery')],category:'充电补能',skus:['0米挂装包＋上门安装＋4年流量'],fit:'全系车型'},
    {id:'ads',title:'ADS 高阶功能包',price:720,image:'product-ads',thumb:asset('product-ads'),gallery:[asset('product-ads')],category:'软件服务',skus:['功能包'],fit:'以车辆功能支持范围为准',digital:true},
    {id:'mirror',title:'流媒体后视镜 适配R7',price:2299,thumb:media('mirror-thumb'),gallery:[media('mirror-thumb')],category:'新车必备',skus:['R7适配款'],fit:'R7'},
    {id:'gun',title:'充放电一体枪 适配全系',price:1280,thumb:media('charging-gun-thumb'),gallery:[media('charging-gun-thumb')],category:'充电补能',skus:['全系适配款'],fit:'全系车型'},
    {id:'seat',title:'鸿蒙智行儿童安全座椅',price:2899,thumb:media('seat-thumb'),gallery:[media('seat-thumb')],category:'儿童呵护',skus:['默认款'],fit:'以商品适配范围为准'},
    {id:'cooler',title:'便携移动冰箱',price:908,thumb:media('cooler-thumb'),gallery:[media('cooler-thumb')],category:'户外出行',skus:['默认款'],fit:'全系车型'},
  ];
  for (const featured of [...featuredProducts,...shelfProducts]) {
    const id=featured.id==='charging-gun'?'gun':featured.id;
    const existing=products.find(p=>p.id===id);
    if(existing) {
      existing.thumb=featured.thumb;
      if(featured.gallery) { existing.gallery=featured.gallery; existing.skus=[featured.sku]; }
    } else products.push({...featured,id,fit:featured.fit||'以当前规格为准',price:Number(featured.price),skus:[featured.sku]});
  }
  if (bench) {
    products.push({...products.find(x=>x.id==='ads'),id:'ads-year',price:4999,skus:['按年']});
    const extra=HimaMedia.byId('sunshade');
    if(extra) products.push({...extra,price:Number(extra.price),category:'车内舒适',skus:[extra.sku],digital:false});
  }
  const articles=feedData.map(([photo,title,author,count],i)=>({id:'post-'+i,title,author,count:Number(count),photo:asset(photo),copy:title.replace(/…$/,'。')}));
  const models=['问界M9','问界M8','问界M7','问界M6','智界R7','智界RX','享界S9','享界V9','尊界S800','尚界H5'];
  const stations=[{id:'ban',name:'华为坂田超充站',address:'深圳市龙岗区坂田街道',distance:'0.8km',rate:1.26,power:'180kW'},{id:'long',name:'龙岗智慧充电站',address:'深圳市龙岗区龙城街道',distance:'3.2km',rate:1.18,power:'120kW'},{id:'bay',name:'深圳湾公共充电站',address:'深圳市南山区深圳湾',distance:'8.6km',rate:1.38,power:'240kW'}];
  const defaults={logged:true,nickname:'智行体验官',searches:[],likes:[],favorites:[],follows:[],comments:{},history:[],drafts:[],orders:[],bookings:[],events:[],points:0,pointLog:[],signedDate:'',address:null,preferences:{notifications:true,autoplay:false},car:{model:'问界M8',online:false,verified:true,authorized:true,locked:true,window:'closed',hvac:false,temp:20.5,battery:57,lowBattery:false,poweredOn:false,petMode:false,storageCard:true,sentry:false},charges:[],activeCharge:null,brandOrder:['全部','V800','G9','RX','S800','H5','M6','M8','M9']};
  let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch{}
  const data={...defaults,...saved,car:{...defaults.car,...saved.car},preferences:{...defaults.preferences,...saved.preferences}};
  ['searches','likes','favorites','follows','history','drafts','orders','bookings','events','pointLog','charges','brandOrder'].forEach(key=>{if(!Array.isArray(data[key]))data[key]=defaults[key];});
  data.garage = {hasVehicle:true, preferred:'Vehicle', selectedCode:'', ...saved.garage};
  data.garage.orderCount = [0,1,2].includes(saved.garage?.orderCount)
    ? saved.garage.orderCount : (previewGarage ? 2 : 0);
  if(!data.comments||typeof data.comments!=='object')data.comments={};
  const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(data));}catch{showToast('浏览器存储不可用，本次操作仅保留在当前页面');}syncRoot();};
  const id=prefix=>`${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`;
  const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2});
  const today=()=>new Date().toLocaleDateString('sv-SE');
  const now=()=>new Date().toLocaleString('zh-CN',{hour12:false});
  const product=id=>products.find(p=>p.id===id);
  const article=id=>articles.find(p=>p.id===id);
  const button=(text,action,secondary=false)=>`<button class="rx-button${secondary?' secondary':''}" data-do="${action}">${esc(text)}</button>`;
  const row=(label,action,value='')=>`<button class="rx-row" data-do="${action}"><span>${esc(label)}</span><small>${esc(value)}</small>${svg('chevron')}</button>`;
  const empty=(text,sub='')=>`<div class="rx-empty">${svg('book')}<p>${esc(text)}</p><p class="rx-muted">${esc(sub)}</p></div>`;
  const tag=(text,active=false,action='')=>`<button class="${active?'active':''}" ${action?`data-do="${action}"`:''}>${esc(text)}</button>`;
  const card=(content,cls='')=>`<section class="rx-card ${cls}">${content}</section>`;
  const field=(label,name,placeholder='',type='text',value='')=>`<label class="rx-field">${esc(label)}<input name="${name}" type="${type}" placeholder="${esc(placeholder)}" value="${esc(value)}" ${type==='date'?`min="${today()}"`:''}></label>`;
  const select=(label,name,values,chosen='')=>`<label class="rx-field">${esc(label)}<select name="${name}" aria-label="${esc(label)}"><option value="">请选择${esc(label)}</option>${values.map(v=>`<option${v===chosen?' selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  const productCard=p=>`<button class="rx-product" data-product="${p.id}"><img src="${p.thumb}" alt="${esc(p.title)}"><strong>${esc(p.title)}</strong><span class="rx-price"><small>¥</small>${money(p.price)}</span></button>`;
  const orderState={pendingPayment:'待付款',pendingShipment:'等待发货',awaitingReceipt:'待收货',completed:'已完成',cancelled:'已取消'};
  let sheet=null, chargeTimer=null;
  const baseURL=new URL(location.href),initialRoute=baseURL.searchParams.get('route'),initialItem=baseURL.searchParams.get('item'),initialQuery=baseURL.searchParams.get('q')||'';if(bench)baseURL.searchParams.delete('mode');baseURL.searchParams.delete('route');baseURL.searchParams.delete('item');baseURL.searchParams.delete('q');
  history.replaceState({...history.state,rxDepth:0},'',baseURL);

  function updateGuide(){
    document.querySelector('#pageTitle').textContent=stack.at(-1)?.title||`${names[state.main]}${channels[state.main]?' · '+channels[state.main][state.channel[state.main]]:''}`;
    document.querySelector('#pageStep').textContent=stack.length?`第 ${stack.length} 层页面`:'一级页面';
  }
  function activate(){
    stack.forEach((entry,i)=>{entry.node.hidden=i!==stack.length-1;entry.node.inert=i!==stack.length-1||Boolean(sheet);});
    const underlying=bench && screen.querySelector('.replica-route:not([hidden])');
    if(underlying) underlying.inert=!!(stack.length||sheet||screen.querySelector('.replica-spec-overlay'));
    if (bench) screen.classList.toggle('has-route',!!(stack.length||underlying));
    host.inert=nav.inert=!!(underlying||stack.length||sheet||layer);
    updateGuide();
  }
  function closeSheet(){if(!sheet)return;sheet.remove();sheet=null;activate();stack.at(-1)?.node.querySelector('h1')?.focus({preventScroll:true});}
  function popTo(depth){if(!stack.length && !sheet)return;closeSheet();while(stack.length>depth){const e=stack.pop();e.cleanup?.();e.node.remove();}activate();if(!stack.length){syncRoot();window.HimaIntegration?.resume();}else stack.at(-1).resume?.();}
  const back=()=>{if(sheet){closeSheet();return;}if(stack.length)history.back();};
  window.addEventListener('popstate',e=>popTo(e.state?.rxDepth||0));
  function mount(key,title,body,{footer='',tabs='',flush=false,replace=false}={}){
    closeSheet();if(layer)closeLayer();
    if(replace&&stack.length){const prev=stack.pop();prev.cleanup?.();prev.node.remove();}
    const node=document.createElement('section');node.className='rx-route';node.dataset.route=key;node.setAttribute('role','region');node.setAttribute('aria-label',title);
    node.innerHTML=`<header class="rx-head">${status()}<div class="rx-bar"><button class="rx-back" aria-label="返回" data-back>${svg('back')}</button><h1 tabindex="-1">${esc(title)}</h1></div></header>${tabs?`<nav class="rx-tabs" aria-label="${esc(title)}分类">${tabs}</nav>`:''}<div class="rx-scroll${flush?' flush':''}">${body}</div>${footer?`<footer class="rx-footer">${footer}</footer>`:''}`;
    const entry={key,title,node};stack.push(entry);screen.append(node);activate();
    const url=new URL(location.href);url.searchParams.set('route',key);url.searchParams.set('page',state.main);url.searchParams.delete('item');url.searchParams.delete('q');
    history[replace?'replaceState':'pushState']({himaDepth:history.state?.himaDepth||0,rxDepth:stack.length},'',url);
    node.querySelector('[data-back]').onclick=back;
    node.addEventListener('click',e=>{const b=e.target.closest('[data-product]');if(b)openProduct(b.dataset.product);});
    node.querySelector('h1').focus({preventScroll:true});return node;
  }
  function on(node,action,fn){node.querySelectorAll(`[data-do="${action}"]`).forEach(b=>b.onclick=fn);}
  function rememberItem(value){const u=new URL(location.href);u.searchParams.set('item',value);history.replaceState(history.state,'',u);}
  function modal(title,body,bind){
    closeSheet();sheet=document.createElement('div');sheet.className='rx-sheet-layer';sheet.innerHTML=`<section class="rx-sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><button class="rx-close" aria-label="关闭">×</button>${title?`<h2>${esc(title)}</h2>`:''}${body}</section>`;
    screen.append(sheet);sheet.querySelector('.rx-close').onclick=closeSheet;sheet.onclick=e=>{if(e.target===sheet)closeSheet();};activate();bind?.(sheet);sheet.querySelector('button').focus({preventScroll:true});
  }
  function confirm(title,message,accept){modal(title,`<p class="rx-copy">${esc(message)}</p><div style="display:flex;gap:12px;margin-top:25px">${button('取消','no',true)}${button('确定','yes')}</div>`,n=>{on(n,'no',closeSheet);on(n,'yes',()=>{closeSheet();accept();});});}
  function needLogin(next){if(data.logged)return false;openLogin(next);return true;}
  function openLogin(next){
    const n=mount('login','登录 / 注册',`<div class="rx-success"><div class="rx-avatar" style="margin:auto;width:76px;height:76px;font-size:30px">H</div><h2 style="margin-top:22px">欢迎来到鸿蒙智行</h2><p>开启你的智行生活</p></div>${card(`<form class="rx-form" id="rx-login">${field('昵称','nickname','请输入体验昵称','text',data.nickname)}<label class="rx-consent"><input name="consent" type="checkbox">我已阅读并同意用户协议与隐私声明</label><p class="rx-form-error" role="alert"></p><button class="rx-button" type="submit">体验账号登录</button><p class="rx-muted">这是本地体验账号，不进行真实认证，无需手机号或验证码。</p></form>`)}`);
    n.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),err=n.querySelector('[role=alert]');if(!f.get('nickname')?.trim()){err.textContent='请输入昵称';return;}if(!f.get('consent')){err.textContent='请先阅读并同意用户协议与隐私声明';return;}data.logged=true;data.nickname=String(f.get('nickname')).trim().slice(0,24);persist();if(next)next();else success('登录成功','已进入本地体验账号',()=>{popTo(0);history.replaceState({rxDepth:0},'',baseURL);});};
  }
  function success(title,copy,action,label='完成'){
    const n=mount('result',title,`<div class="rx-success"><div class="rx-success-mark">✓</div><h2>${esc(title)}</h2><p>${esc(copy)}</p></div>`,{footer:button(label,'done')});on(n,'done',action||back);return n;
  }
  function openSearch(kind='shop',query=''){
    const n=mount('search',kind==='shop'?'搜索精选':'搜索',`<div class="rx-search-content"></div>`);
    n.querySelector('h1').outerHTML=`<form class="rx-query"><input type="search" aria-label="${kind==='shop'?'搜索精选商品':'搜索内容'}" placeholder="${kind==='shop'?'搜索商品':'搜索感兴趣的内容'}" value="${esc(query)}" autocomplete="off"><button type="submit">搜索</button></form>`;
    const area=n.querySelector('.rx-search-content');
    function render(){
      area.innerHTML=`${data.searches.length?card(`<h2>历史搜索 <button class="rx-small-link" data-do="clear" style="float:right">清空</button></h2><div class="rx-tags">${data.searches.map(w=>tag(w)).join('')}</div>`):''}${card(`<h2>大家正在搜</h2><div class="rx-tags">${(kind==='shop'?['ETC','充电桩','儿童安全座椅','后视镜','ADS','冰箱']:['问界M8','用车体验','华为家充桩','爱车随手拍','智界R7']).map(w=>tag(w)).join('')}</div>`)}`;on(area,'clear',()=>{data.searches=[];persist();render();});area.querySelectorAll('.rx-tags button').forEach(b=>b.onclick=()=>search(b.textContent));
    }
    function search(q){q=String(q).trim().slice(0,60);if(!q)return;data.searches=[q,...data.searches.filter(w=>w!==q)].slice(0,12);persist();n.querySelector('input').blur();openResults(kind,q);}
    n.querySelector('form').onsubmit=e=>{e.preventDefault();search(n.querySelector('input').value);};render();stack.at(-1).resume=render;if(query)search(query);else n.querySelector('input').focus({preventScroll:true});
  }
  function openResults(kind,q){
    const matches=(kind==='shop'?products:articles).filter(p=>(p.title+' '+(p.category||'')).toLowerCase().includes(q.toLowerCase()));
    const n=mount('search-results',kind==='shop'?'精选搜索结果':'内容搜索结果',`<p class="rx-muted" style="margin-bottom:15px">${matches.length} 条搜索结果</p>${matches.length?kind==='shop'?`<div class="rx-grid">${matches.map(productCard).join('')}</div>`:matches.map(articleListCard).join(''):empty('暂无相关结果','试试更换关键词')}`);
    n.querySelector('h1').outerHTML=`<form class="rx-query"><input type="search" aria-label="${kind==='shop'?'搜索精选商品':'搜索内容'}" value="${esc(q)}" autocomplete="off"><button type="submit">搜索</button></form>`;
    n.querySelector('form').onsubmit=e=>{e.preventDefault();const text=n.querySelector('input').value.trim().slice(0,60);if(text){data.searches=[text,...data.searches.filter(w=>w!==text)].slice(0,12);persist();openResults(kind,text);}};
    n.querySelectorAll('[data-article]').forEach(b=>b.onclick=()=>openArticle(b.dataset.article));
    const u=new URL(location.href);u.searchParams.set('q',q);u.searchParams.set('kind',kind);history.replaceState(history.state,'',u);
  }
  function openCategory(category='新车必备'){
    const cats=['新车必备','今日上新','软件服务','充电补能','车内舒适','数码智能','户外出行','影音娱乐','生活周边','儿童呵护','M7专属','M8专属'];
    const n=mount('category','全部分类',`<div class="rx-category-layout"><nav class="rx-category-nav">${cats.map(c=>`<button data-cat="${c}" class="${c===category?'active':''}">${c}</button>`).join('')}</nav><div class="rx-category-products"></div></div>`,{flush:true});
    const searchButton=document.createElement('button');searchButton.className='icon-button';searchButton.setAttribute('aria-label','搜索精选商品');searchButton.innerHTML=svg('search');searchButton.onclick=()=>openSearch();n.querySelector('.rx-bar').append(searchButton);
    function render(c){n.querySelectorAll('[data-cat]').forEach(b=>b.classList.toggle('active',b.dataset.cat===c));let items=c==='新车必备'||c==='今日上新'||c.includes('专属')?products:products.filter(p=>p.category===c);n.querySelector('.rx-category-products').innerHTML=`<h2>${esc(c)}</h2>${items.length?items.map(p=>`<button class="rx-category-product" data-product="${p.id}"><img src="${p.thumb}" alt="${esc(p.title)}"><span><strong>${esc(p.title)}</strong><small>¥${money(p.price)}</small></span></button>`).join(''):empty('暂无商品','可切换其他分类')}`;}
    n.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{render(b.dataset.cat);n.querySelector('.rx-category-products').scrollTop=0;});render(category);
  }
  function openProduct(pid){
    const p=product(pid);if(!p)return;
    const n=mount('product','商品详情',`<div class="rx-gallery">${p.gallery.map((src,i)=>`<img src="${src}" alt="${esc(p.title)} 图片 ${i+1}">`).join('')}</div><div style="padding:16px">${card(`<div class="rx-price" style="font-size:29px">¥${money(p.price)}</div><h2 class="rx-product-title">${esc(p.title)}</h2><div class="rx-benefits"><span>官方精选</span><span>品质保障</span></div>${row('已选','spec',p.skus[0])}${row('适配车型','fit',p.fit)}${row('服务','service',p.digital?'电子服务':'配送与安装')}`)}${card(`<h2>商品介绍</h2><img class="rx-description" src="${p.gallery[0]}" alt="商品介绍"><p class="rx-copy" style="margin-top:14px">${p.digital?'购买前请确认当前车辆支持范围。':'购买前请确认商品规格、适配车型与服务范围。'}</p>`)}</div>`,{flush:true,footer:`<button class="rx-icon-caption" data-do="support">${svg('help')}客服</button>${button('立即购买','spec')}`});
    rememberItem(pid);on(n,'spec',()=>openSpec(p));on(n,'fit',()=>modal('适配车型',`<p class="rx-copy">${esc(p.fit)}</p>`));on(n,'service',()=>modal('服务说明',`<p class="rx-copy">${p.digital?'请在购买完成后按提示激活，并确认与车辆的绑定关系。':'商品支持配送。安装类商品需要确认安装环境后预约服务。'}</p>`));on(n,'support',openHelp);
  }
  function openSpec(p){let qty=1,sku=p.skus[0];modal('选择规格',`<div class="rx-sheet-product"><img src="${p.thumb}" alt="${esc(p.title)}"><div><strong class="rx-price">¥${money(p.price)}</strong><p>${esc(p.title)}</p></div></div><p class="rx-muted" style="margin-bottom:12px">规格</p><div class="rx-tags">${p.skus.map((s,i)=>tag(s,i===0)).join('')}</div><div class="rx-quantity"><span>数量</span><div class="rx-stepper"><button aria-label="减少数量" data-do="minus">−</button><output>1</output><button aria-label="增加数量" data-do="plus">＋</button></div></div><p class="rx-muted" style="margin-bottom:18px">${p.digital?'当前演示车辆：'+esc(data.car.model):'请选择适合爱车的规格'}</p>${button('确定','checkout')}`,n=>{n.querySelectorAll('.rx-tags button').forEach(b=>b.onclick=()=>{sku=b.textContent;n.querySelectorAll('.rx-tags button').forEach(x=>x.classList.toggle('active',x===b));});function amount(delta){qty=Math.max(1,Math.min(p.digital?1:10,qty+delta));n.querySelector('output').textContent=qty;n.querySelector('[data-do=minus]').disabled=qty===1;n.querySelector('[data-do=plus]').disabled=qty===(p.digital?1:10);}on(n,'minus',()=>amount(-1));on(n,'plus',()=>amount(1));on(n,'checkout',()=>{closeSheet();if(!needLogin(()=>checkout(p,sku,qty)))checkout(p,sku,qty);});amount(0);});}
  function checkout(p,sku,qty,model=data.car.model){
    data.checkout={product:p.id,sku,qty,model};persist();
    const n=mount('checkout','确认订单',`${!p.digital?card(row(data.address?'收货信息':'添加收货信息','address',data.address?.label||'请选择收货方式')):card(`<h2>关联车辆</h2><p class="rx-copy">${esc(model)} · 演示车辆</p>`)}${card(`<div class="rx-order-product"><img src="${p.thumb}" alt="${esc(p.title)}"><div><strong>${esc(p.title)}</strong><p>${esc(sku)} × ${qty}</p></div><span>¥${money(p.price)}</span></div>${row('配送方式','delivery',p.digital?'电子服务':'普通配送')}${row('积分抵扣','points',data.points+' 积分')}`)}${card(`<div class="rx-row"><span>商品金额</span><b>¥${money(p.price*qty)}</b></div><div class="rx-row"><span>运费</span><span class="rx-value">免运费</span></div><label class="rx-field" style="margin-top:15px">订单备注<input name="note" placeholder="选填，可填写购买备注" maxlength="100"></label>`)}<p class="rx-muted">本地订单体验，不会向商家提交订单或扣费。</p>`,{footer:`<span style="font-size:14px">合计 <b class="rx-price">¥${money(p.price*qty)}</b></span>${button('提交体验订单','submit')}`});
    on(n,'address',()=>openAddress(()=>{
      if(!bench)return checkout(p,sku,qty);
      n.querySelector('[data-do=address] span').textContent='收货信息';
      n.querySelector('[data-do=address] small').textContent=data.address.label;
      back();
    }));on(n,'delivery',()=>modal('配送方式',`<p class="rx-copy">${p.digital?'服务将在演示支付完成后展示开通状态。':'普通配送 · 免运费'}</p>`));on(n,'points',()=>modal('积分抵扣',`<p class="rx-copy">当前积分：${data.points}</p><p class="rx-muted">抵扣比例与商品可抵范围尚未从业务代码确认，本轮不计算抵扣金额。</p>`));
    let submitted;
    on(n,'submit',()=>{if(submitted)return openOrder(submitted);if(!p.digital&&!data.address){showToast('请先添加收货信息');return;}const o={id:id('local-order'),product:p.id,sku,qty,total:p.price*qty,status:'pendingPayment',created:now(),note:n.querySelector('[name=note]').value.trim()};submitted=o.id;data.orders.unshift(o);persist();openPayment(o.id);});
  }
  function openAddress(done){
    const n=mount('address','收货信息',card(`<form class="rx-form">${field('收货标签','label','例如：家庭收货点','text',data.address?.label||'')}${field('收货区域','region','例如：深圳市南山区','text',data.address?.region||'')}<p class="rx-muted">体验版只保存标签与区域，不需要真实姓名、电话或详细住址。</p><p class="rx-form-error" role="alert"></p><button class="rx-button" type="submit">保存</button></form>`));n.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(!String(f.get('label')).trim()||!String(f.get('region')).trim()){n.querySelector('[role=alert]').textContent='请填写收货标签与区域';return;}data.address={label:String(f.get('label')).trim().slice(0,30),region:String(f.get('region')).trim().slice(0,60)};persist();if(done)done();else showToast('收货信息已保存');};
  }
  function openPayment(oid){
    if(needLogin(()=>openPayment(oid)))return;
    queueMicrotask(()=>{if(stack.at(-1)?.key==='payment')rememberItem(oid);});
    const o=data.orders.find(x=>x.id===oid);if(!o)return;const p=product(o.product);
    const n=mount('payment','收银台',`${card(`<div class="rx-success" style="padding:20px"><p>应付金额</p><h2 class="rx-money">¥${money(o.total)}</h2><p>${esc(p.title)}</p></div>`)}${card(`<label class="rx-row"><span>体验支付</span><input type="radio" checked aria-label="体验支付"></label><p class="rx-muted">仅更新本机订单状态，不涉及资金。</p>`)}`,{footer:button(o.status==='pendingPayment'?'确认体验支付':'查看订单','pay')});
    on(n,'pay',()=>{if(o.status!=='pendingPayment'){openOrder(oid);return;}o.status=p.digital?'completed':'pendingShipment';o.paid=now();persist();success('支付成功',p.digital?'演示服务已开通':'订单已进入等待发货',()=>openOrder(oid),'查看订单');});
  }
  function openOrders(type='精选订单',filter='全部'){
    if(needLogin(()=>openOrders(type,filter)))return;
    const types=['精选订单','充电订单','购车订单','服务订单','维保订单','停车订单','牌证订单'];
    const n=mount('orders','我的订单',`<div class="rx-tags" style="margin-bottom:17px">${types.map(t=>tag(t,t===type,'type:'+t)).join('')}</div><div class="rx-order-list"></div>`,{tabs:['全部','待付款','等待发货','待收货','已完成','已取消'].map(t=>`<button data-filter="${t}" class="${filter===t?'active':''}">${t}</button>`).join('')});
    types.forEach(t=>on(n,'type:'+t,()=>{type=t;render();}));
    n.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;n.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('active',x===b));render();});
    function render(){n.querySelectorAll('[data-do^="type:"]').forEach(b=>b.classList.toggle('active',b.dataset.do==='type:'+type));let list=[];
      if(type==='精选订单')list=data.orders.filter(o=>filter==='全部'||orderState[o.status]===filter);
      const target=n.querySelector('.rx-order-list');
      n.querySelector('.rx-tabs').hidden = type === '购车订单';
      if(type==='购车订单'){
        const purchaseOrders = homeOrders();
        target.innerHTML = purchaseOrders.length ? purchaseOrders.map(order => card(`<h2>${order.config}</h2><p class="rx-copy">订单号 ${order.orderCode}</p><p class="rx-muted">本地示例订单</p>`)).join('') : empty('暂无购车订单');
        return;
      }
      if(type==='充电订单'){target.innerHTML=data.charges.length?data.charges.map(c=>card(`<div class="rx-order-heading"><b>${esc(c.name)}</b><span>已完成</span></div><p class="rx-copy">${c.kwh}kWh · ¥${money(c.total)}</p><p class="rx-muted">${esc(c.ended)}</p>`)).join(''):empty('暂无充电订单');return;}
      if(type==='维保订单'||type==='服务订单'){const bs=data.bookings.filter(b=>type==='维保订单'?b.kind==='维保预约':b.kind!=='维保预约');target.innerHTML=bs.length?bs.map(b=>card(`<div class="rx-order-heading"><b>${esc(b.kind)}</b><span>${b.status==='cancelled'?'已取消':'预约成功'}</span></div><p class="rx-copy">${esc(b.model)} · ${esc(b.date)} ${esc(b.time)}</p>${row('查看预约','booking:'+b.id)}`)).join(''):empty('暂无相关订单');bs.forEach(b=>on(target,'booking:'+b.id,()=>openBooking(b.id)));return;}
      target.innerHTML=list.length?list.map(o=>{const p=product(o.product);return card(`<div class="rx-order-heading"><b>鸿蒙智行精选</b><span>${orderState[o.status]}</span></div><button class="rx-order-product" data-order="${o.id}"><img src="${p.thumb}" alt="${esc(p.title)}"><div><strong>${esc(p.title)}</strong><p>${esc(o.sku)} × ${o.qty}</p></div></button><div class="rx-order-total">实付金额 ¥${money(o.total)}</div><div class="rx-order-actions">${o.status==='pendingPayment'?`<button data-cancel="${o.id}">取消订单</button><button class="primary" data-pay="${o.id}">去付款</button>`:`<button data-order="${o.id}">查看详情</button>`}</div>`);}).join(''):empty('暂无相关订单','精选购物后，订单会出现在这里');
      target.querySelectorAll('[data-order]').forEach(b=>b.onclick=()=>openOrder(b.dataset.order));target.querySelectorAll('[data-pay]').forEach(b=>b.onclick=()=>openPayment(b.dataset.pay));target.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>cancelOrder(b.dataset.cancel,render));}
    render();stack.at(-1).resume=render;
  }
  function cancelOrder(oid,done){confirm('取消订单','确定取消这笔尚未支付的体验订单吗？',()=>{const o=data.orders.find(x=>x.id===oid);if(o?.status==='pendingPayment'){o.status='cancelled';persist();done?.();showToast('订单已取消');}});}
  function openOrder(oid){
    if(needLogin(()=>openOrder(oid)))return;
    queueMicrotask(()=>{if(stack.at(-1)?.key==='order')rememberItem(oid);});
    const o=data.orders.find(x=>x.id===oid);if(!o)return;const p=product(o.product);
    const n=mount('order','订单详情',`${card(`<span class="rx-status-label">${orderState[o.status]}</span><h2 style="margin-top:18px">${o.status==='pendingPayment'?'订单已创建，等待付款':o.status==='cancelled'?'订单已取消':o.status==='completed'?'服务已开通':'支付成功，等待发货'}</h2><p class="rx-muted">${o.status==='pendingPayment'?'您可以继续付款或取消本地订单。':'当前为本地演示订单状态。'}</p>`)}${card(`<button class="rx-order-product" data-product="${p.id}"><img src="${p.thumb}" alt="${esc(p.title)}"><div><strong>${esc(p.title)}</strong><p>${esc(o.sku)} × ${o.qty}</p></div><b>¥${money(o.total)}</b></button>`)}${card(`<div class="rx-row"><span>订单编号</span><small>${esc(o.id)}</small></div><div class="rx-row"><span>创建时间</span><small>${esc(o.created)}</small></div><div class="rx-row"><span>支付方式</span><small>本地体验支付</small></div>${o.note?`<p class="rx-copy">备注：${esc(o.note)}</p>`:''}${row('联系客服','help')}`)}`,{footer:o.status==='pendingPayment'?`${button('取消订单','cancel',true)}${button('去付款','pay')}`:button('返回订单列表','orders')});on(n,'cancel',()=>cancelOrder(oid,()=>openOrder(oid)));on(n,'pay',()=>openPayment(oid));on(n,'orders',()=>openOrders());on(n,'help',openHelp);
  }
  function articleListCard(a){return `<button class="rx-card rx-list-article" data-article="${a.id}"><img src="${a.photo}" alt="${esc(a.title)}"><span><strong>${esc(a.title)}</strong><small>${esc(a.author)}</small></span></button>`;}
  function openArticle(aid){
    queueMicrotask(()=>{if(stack.at(-1)?.key==='article')rememberItem(aid);});
    const a=article(aid);if(!a)return;data.history=[aid,...data.history.filter(x=>x!==aid)].slice(0,40);persist();
    const n=mount('article','内容详情',`<img class="rx-article-cover" src="${a.photo}" alt="${esc(a.title)}"><div class="rx-article-body"><h2>${esc(a.title)}</h2><div class="rx-author"><div class="rx-avatar">${esc(a.author[0])}</div><span>${esc(a.author)}</span><button data-do="follow">${data.follows.includes(a.author)?'已关注':'关注'}</button></div><p>${esc(a.copy)}</p><p class="rx-muted"># 爱车随手拍　# 智行生活</p><img class="rx-description" src="${a.photo}" alt="车主分享图片"><h3 class="rx-section" id="rx-comments">全部评论</h3><div class="rx-comments"></div></div>`,{flush:true,footer:`<div class="rx-article-actions"><button data-do="comment">说点什么…</button><button data-do="like" aria-label="点赞" aria-pressed="${data.likes.includes(aid)}">${svg('thumb')}<span>${a.count+(data.likes.includes(aid)?1:0)}</span></button><button data-do="save" aria-label="收藏" aria-pressed="${data.favorites.includes(aid)}">${svg('star')}</button><button data-do="comments" aria-label="查看评论">${svg('comment')}<span>${(data.comments[aid]||[]).length}</span></button></div>`});n.classList.add('rx-article');
    function renderComments(){const cs=data.comments[aid]||[];n.querySelector('.rx-comments').innerHTML=cs.length?cs.map(c=>`<div class="rx-comment"><b>${esc(c.author)}</b><p>${esc(c.text)}</p><small class="rx-muted">${esc(c.created)} · 本地评论</small></div>`).join(''):'<p class="rx-muted">暂无评论，来说说你的想法吧</p>';n.querySelector('[data-do=comments] span').textContent=cs.length;}
    function toggle(key,value){if(data[key].includes(value))data[key]=data[key].filter(x=>x!==value);else data[key].push(value);persist();}
    on(n,'follow',()=>{if(needLogin(()=>openArticle(aid)))return;toggle('follows',a.author);n.querySelector('[data-do=follow]').textContent=data.follows.includes(a.author)?'已关注':'关注';});
    on(n,'like',()=>{if(needLogin(()=>openArticle(aid)))return;toggle('likes',aid);const b=n.querySelector('[data-do=like]');b.setAttribute('aria-pressed',String(data.likes.includes(aid)));b.querySelector('span').textContent=a.count+(data.likes.includes(aid)?1:0);});on(n,'save',()=>{if(needLogin(()=>openArticle(aid)))return;toggle('favorites',aid);n.querySelector('[data-do=save]').setAttribute('aria-pressed',String(data.favorites.includes(aid)));showToast(data.favorites.includes(aid)?'已收藏':'已取消收藏');});
    on(n,'comments',()=>n.querySelector('#rx-comments').scrollIntoView({behavior:reducedMotion?'instant':'smooth'}));
    on(n,'comment',()=>{if(needLogin(()=>openArticle(aid)))return;modal('写评论',`<form class="rx-form"><label class="rx-field"><textarea name="comment" aria-label="评论内容" placeholder="分享你的想法…" maxlength="300"></textarea></label><p class="rx-form-error" role="alert"></p><button type="submit" class="rx-button">保存本地评论</button></form>`,m=>{m.querySelector('form').onsubmit=e=>{e.preventDefault();const text=m.querySelector('textarea').value.trim();if(!text){m.querySelector('[role=alert]').textContent='请输入评论内容';return;}data.comments[aid]=[...(data.comments[aid]||[]),{text,author:data.nickname,created:now()}];persist();closeSheet();renderComments();n.querySelector('#rx-comments').scrollIntoView({behavior:'smooth'});};});});renderComments();
  }
  function openPersonalList(kind){
    if(needLogin(()=>openPersonalList(kind)))return;
    const ids=kind==='收藏'?data.favorites:kind==='浏览记录'?data.history:[];
    let content=ids.length?ids.map(article).filter(Boolean).map(articleListCard).join(''):empty(kind==='发布'?'暂无已发布内容':`暂无${kind}`);
    if(kind==='发布')content=data.drafts.length?data.drafts.map(d=>card(`<span class="rx-status-label">本地草稿</span><h2 style="margin-top:14px">${esc(d.title)}</h2><p class="rx-copy">${esc(d.copy)}</p><p class="rx-muted">${esc(d.created)}</p>`)).join(''):empty('暂无发布内容','点击右上角发布，保存一篇本地草稿');
    if(kind==='关注')content=data.follows.length?data.follows.map(name=>card(`<div class="rx-author"><div class="rx-avatar">${esc(name[0])}</div><span>${esc(name)}</span><span class="rx-status-label">已关注</span></div>`)).join(''):empty('暂无关注');
    const n=mount('personal',kind,content);n.querySelectorAll('[data-article]').forEach(b=>b.onclick=()=>openArticle(b.dataset.article));
  }
  function openPublish(){if(needLogin(openPublish))return;const n=mount('publish','发布动态',card(`<form class="rx-form">${field('标题','title','记录今天的智行时刻')}<label class="rx-field">正文<textarea name="copy" aria-label="动态正文" maxlength="3000" placeholder="分享你的用车体验…"></textarea></label><div class="rx-tags">${tag('# 爱车随手拍',true)}${tag('# 智行生活')}</div><p class="rx-form-error" role="alert"></p><button type="submit" class="rx-button">保存本地草稿</button><p class="rx-muted">不会发布到真实社区。</p></form>`));n.querySelectorAll('.rx-tags button').forEach(b=>b.onclick=()=>b.classList.toggle('active'));n.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),title=String(f.get('title')).trim(),copy=String(f.get('copy')).trim();if(!title||!copy){n.querySelector('[role=alert]').textContent='请填写标题和正文';return;}data.drafts.unshift({id:id('draft'),title:title.slice(0,80),copy,created:now()});persist();success('草稿已保存','可在「我的 → 发布」中继续查看',()=>openPersonalList('发布'),'查看我的发布');};}
  function openMessages(){const items=[...data.orders.map(o=>({title:'订单状态通知',copy:`${product(o.product).title} · ${orderState[o.status]}`,action:()=>openOrder(o.id)})),...data.bookings.map(b=>({title:'预约服务通知',copy:`${b.kind} · ${b.status==='cancelled'?'已取消':'预约成功'}`,action:()=>openBooking(b.id)}))];const n=mount('messages','消息',items.length?items.map((m,i)=>card(`<button class="rx-row" data-message="${i}"><span><b>${m.title}</b><small style="display:block;margin-top:9px;color:#9299a0;font-size:12px">${esc(m.copy)}</small></span>${svg('chevron')}</button>`)).join(''):empty('暂无消息','订单与预约状态变化后可在此查看'));n.querySelectorAll('[data-message]').forEach(b=>b.onclick=items[Number(b.dataset.message)].action);}
  function openBookingForm(kind='预约试驾', chosenModel=data.car.model){
    if(needLogin(()=>openBookingForm(kind,chosenModel)))return;
    const n=mount('booking-form',kind,`${card(`<h2>${kind==='预约试驾'?'开启智行体验':'为爱车预约服务'}</h2><p class="rx-copy">选择车辆、门店和合适的时间</p>`)}${card(`<form class="rx-form">${select('车型','model',models,chosenModel)}${select('城市','city',['深圳','北京','上海','广州','杭州','成都'])}${select('门店','store',[])}${field('预约日期','date','','date')}${select('时间段','time',['09:00–10:00','10:00–11:00','14:00–15:00','15:00–16:00','16:00–17:00'])}${kind==='维保预约'?select('服务项目','service',['常规保养','车辆检查','故障检修','其他需求']):''}<label class="rx-consent"><input type="checkbox" name="agree">已确认车型、门店和预约时间</label><p class="rx-form-error" role="alert"></p><button class="rx-button" type="submit">确认体验预约</button><p class="rx-muted">本地预约记录，不会向门店发送请求。</p></form>`)}`);
    n.querySelector('[name=city]').onchange=e=>{const city=e.target.value;n.querySelector('[name=store]').innerHTML='<option value="">请选择门店</option>'+(city?[`${city}鸿蒙智行体验中心`,`${city}华为旗舰店`].map(s=>`<option>${s}</option>`).join(''):'');};
    n.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),err=n.querySelector('[role=alert]');for(const [key,label] of [['model','车型'],['city','城市'],['store','门店'],['date','预约日期'],['time','时间段']])if(!f.get(key)){err.textContent='请选择'+label;return;}if(String(f.get('date'))<today()){err.textContent='预约日期不能早于今天';return;}if(kind==='维保预约'&&!f.get('service')){err.textContent='请选择服务项目';return;}if(!f.get('agree')){err.textContent='请确认预约信息';return;}const b={id:id('booking'),kind,model:String(f.get('model')),city:String(f.get('city')),store:String(f.get('store')),date:String(f.get('date')),time:String(f.get('time')),service:String(f.get('service')||''),status:'confirmed',created:now()};data.bookings.unshift(b);persist();success('预约成功',`${b.model} · ${b.date} ${b.time}`,()=>openBooking(b.id),'查看预约');};
  }
  function openBooking(bid,replace=false){const b=data.bookings.find(x=>x.id===bid);if(!b)return;const n=mount('booking','预约详情',`${card(`<span class="rx-status-label">${b.status==='cancelled'?'已取消':'预约成功'}</span><h2 style="margin-top:20px">${esc(b.kind)}</h2>${[['车型',b.model],['门店',b.store],['预约日期',b.date],['时间段',b.time],...(b.service?[['服务项目',b.service]]:[])].map(([k,v])=>`<div class="rx-row"><span>${k}</span><small>${esc(v)}</small></div>`).join('')}`)}<p class="rx-muted">仅本地预约演示，无真实门店排期。</p>`,{footer:b.status==='confirmed'?button('取消预约','cancel',true):button('重新预约','again'),replace});on(n,'cancel',()=>confirm('取消预约','确定取消本次体验预约吗？',()=>{b.status='cancelled';persist();openBooking(bid,true);showToast('已取消本次预约');}));on(n,'again',()=>bench?bench.launch(b.kind==='维保预约'?'maintain':'booking-form'):openBookingForm(b.kind));}
  function openBookings(){const n=mount('bookings','我的预约',data.bookings.length?data.bookings.map(b=>card(`<div class="rx-order-heading"><b>${esc(b.kind)}</b><span>${b.status==='cancelled'?'已取消':'预约成功'}</span></div><p class="rx-copy">${esc(b.model)} · ${esc(b.date)} ${esc(b.time)}</p>${row(b.store,'booking:'+b.id)}`)).join(''):empty('暂无预约'),{footer:button('预约试驾','new')});data.bookings.forEach(b=>on(n,'booking:'+b.id,()=>openBooking(b.id)));on(n,'new',()=>openBookingForm());}
  function openStores(){const n=mount('stores','服务门店',`${card(`<img src="${media('store')}" alt="服务门店" class="rx-event-cover"><h2>华为旗舰店 · 深圳华为坂田G区</h2><p class="rx-copy">广东省深圳市龙岗区坂田街道</p><p class="rx-muted">体验门店 · 营业时间 09:00–20:00</p>${row('门店位置','map')}${row('预约试驾','drive')}${row('预约维保','maintain')}`)}${card(`<h2>鸿蒙智行授权体验中心</h2><p class="rx-copy">深圳市南山区</p>${row('预约到店','visit')}`)}`);on(n,'map',()=>openLocation('华为旗舰店 · 深圳华为坂田G区'));on(n,'drive',()=>openBookingForm());on(n,'maintain',()=>openBookingForm('维保预约'));on(n,'visit',()=>openBookingForm('到店预约'));}
  function openLocation(title='车辆位置'){mount('location',title,`${map()}${card(`<h2 style="margin-top:6px">${esc(title)}</h2><p class="rx-copy">深圳市龙岗区坂田街道</p><p class="rx-muted">地图为本地示意，不读取车辆或设备定位。</p>`)}`);}
  const map=()=>'<div class="rx-map" role="img" aria-label="站点位置示意地图"><i class="rx-map-pin"><span>ϟ</span></i></div>';
  function openStations(){const n=mount('stations','充电站点',`${map()}<div class="rx-tags" style="margin:17px 0">${['距离最近','价格优先','大功率'].map((t,i)=>tag(t,i===0,'sort:'+i)).join('')}</div><div class="rx-stations"></div>`);function render(sort=0){const list=[...stations].sort((a,b)=>sort===1?a.rate-b.rate:sort===2?parseInt(b.power)-parseInt(a.power):parseFloat(a.distance)-parseFloat(b.distance));n.querySelector('.rx-stations').innerHTML=list.map(s=>card(`<button data-station="${s.id}" style="text-align:left;width:100%"><div class="rx-order-heading"><b>${s.name}</b><span>${s.distance}</span></div><div class="rx-station-tags"><span>公共站</span><span>快充 ${s.power}</span><span>有空闲枪</span></div><p class="rx-price">¥${s.rate.toFixed(2)}<small>/度</small></p><p class="rx-muted" style="margin-top:9px">${s.address}</p></button>`)).join('');n.querySelectorAll('[data-station]').forEach(b=>b.onclick=()=>openStation(b.dataset.station));}for(let i=0;i<3;i++)on(n,'sort:'+i,()=>{n.querySelectorAll('[data-do^="sort:"]').forEach(b=>b.classList.toggle('active',b.dataset.do==='sort:'+i));render(i);});render();}
  function openStation(sid){const s=stations.find(x=>x.id===sid);if(!s)return;let gun='01';const n=mount('station','电站详情',`${map()}<h2 class="rx-station-title">${s.name}</h2><p class="rx-muted">${s.address} · ${s.distance}</p><div class="rx-station-tags"><span>24小时开放</span><span>公共快充</span><span>${s.power}</span></div>${card(`<div class="rx-row"><span>充电价格</span><b class="rx-price">¥${s.rate.toFixed(2)}/度</b></div><p class="rx-muted">演示价格，用于预览费用计算。</p>${row('停车与服务说明','parking')}`)}${card(`<h2>选择充电枪</h2><div class="rx-guns">${['01','02','03','04','05','06','07','08'].map((g,i)=>`<button data-gun="${g}" ${i===2||i===5?'disabled':''} class="${i===0?'selected':''}">${g}<small>${i===2||i===5?'使用中':'空闲'}</small></button>`).join('')}</div>`)}`,{footer:button(data.activeCharge?'查看正在充电':'开始体验充电','start')});n.querySelectorAll('[data-gun]').forEach(b=>b.onclick=()=>{gun=b.dataset.gun;n.querySelectorAll('[data-gun]').forEach(x=>x.classList.toggle('selected',x===b));});on(n,'parking',()=>modal('停车与服务说明','<p class="rx-copy">体验站点用于演示选枪与充电流程。真实收费、停车减免和可用电枪以电站实时信息为准。</p>'));on(n,'start',()=>{if(needLogin(()=>openStation(sid)))return;if(!data.activeCharge){data.activeCharge={id:id('charge'),station:sid,name:s.name,gun,kwh:0,rate:s.rate,started:now()};persist();}openCharging();});}
  function openCharging(){if(!data.activeCharge){openStations();return;}const c=data.activeCharge;const n=mount('charging','正在充电',`${card(`<h2>${esc(c.name)}</h2><p class="rx-muted">${c.gun}号枪 · 本地充电体验</p><div class="rx-charge-ring"><div><strong data-energy>${c.kwh.toFixed(2)}</strong><small>已充电量 kWh</small></div></div><div class="rx-car-badges"><div><strong>${c.power||62.0}</strong><small>功率 kW</small></div><div><strong data-fee>${(c.kwh*c.rate).toFixed(2)}</strong><small>预估费用 ¥</small></div></div>`)}<p class="rx-muted">电量与费用由本地计时演示生成，不对应真实电桩。</p>`,{footer:button('结束充电','stop')});clearInterval(chargeTimer);chargeTimer=setInterval(()=>{if(data.activeCharge?.id!==c.id)return;c.kwh=Math.round((c.kwh+(c.power?c.power/1800:0.04))*10000)/10000;n.querySelector('[data-energy]').textContent=c.kwh.toFixed(2);n.querySelector('[data-fee]').textContent=(c.kwh*c.rate).toFixed(2);try{localStorage.setItem(KEY,JSON.stringify(data));}catch{}},2000);stack.at(-1).cleanup=()=>clearInterval(chargeTimer);on(n,'stop',()=>confirm('结束充电','确定结束本次体验充电吗？',()=>{clearInterval(chargeTimer);data.charges.unshift({...c,kwh:Number(c.kwh.toFixed(2)),total:Number((c.kwh*c.rate).toFixed(2)),ended:now()});data.activeCharge=null;persist();success('充电已结束',`已充 ${c.kwh.toFixed(2)}kWh，费用 ¥${(c.kwh*c.rate).toFixed(2)}`,()=>bench?HimaBench.navigate('chargeOrders'):openOrders('充电订单'),'查看充电记录');}));}
  function controlError(){if(!data.logged)return '请先登录';if(!data.car.verified)return '未实名认证车辆无法进行车控';if(!data.car.authorized)return '车控未授权';if(!data.car.online)return '车辆不在线';return '';}
  function runControl(action,update){const error=controlError();if(error){showToast(error);return;}confirm(action,`确定${action}吗？仅改变本地演示车辆状态。`,()=>{update();persist();showToast(action+'成功');syncRoot();});}
  function climateValue() {
    return window.HimaRecoveredRules.temperatureLabel(Math.round(data.car.temp * 10), data.car);
  }
  function openClimate(){const range=window.HimaRecoveredRules.temperatureRange(data.car);const n=mount('climate','空调',`${!data.car.online?'<div class="rx-control-note">车辆不在线</div>':''}${card(`<div class="rx-row"><span>空调</span><button role="switch" aria-label="空调开关" class="rx-switch" aria-checked="${data.car.hvac}" data-do="power"></button></div><div class="rx-temp-row"><button aria-label="降低温度" data-do="minus">−</button><div class="rx-degree"><span data-temp></span><small data-unit style="font-size:21px"></small></div><button aria-label="升高温度" data-do="plus">＋</button></div><p class="rx-muted" style="text-align:center;margin-bottom:25px">车内温度 23.3°C</p><div class="rx-tags">${['快速制冷','快速制热','智能模式'].map(t=>tag(t,false,'mode:'+t)).join('')}</div>`)}${card(`<h2>座舱舒适</h2>${row('座椅通风','seat','关闭')}${row('方向盘加热','wheel','关闭')}`)}`);function error(){const e=controlError();if(e)return e;if(data.car.lowBattery)return '车辆电量低，不支持远程空调开启';if(data.car.poweredOn)return '车辆已上电启动，不支持远程空调控制';if(data.car.petMode)return '宠物模式开启，不支持远程空调控制';return '';}
    function renderTemperature() {
      const label = climateValue();
      n.querySelector('[data-temp]').textContent = label;
      n.querySelector('[data-unit]').textContent = /[0-9]/.test(label) ? '°C' : '';
      n.querySelector('[data-do=minus]').disabled = data.car.temp * 10 <= range.min;
      n.querySelector('[data-do=plus]').disabled = data.car.temp * 10 >= range.max;
    }
    function setTemperature(raw) {
      data.car.temp = Math.min(range.max, Math.max(range.min, raw)) / 10;
      persist();
      renderTemperature();
    }
    function stepTemperature(direction) {
      const message = error();
      if (message) return showToast(message);
      setTemperature(Math.round(data.car.temp * 10) + direction * range.step);
    }
    renderTemperature();
    on(n,'minus',()=>stepTemperature(-1));
    on(n,'plus',()=>stepTemperature(1));
    on(n,'power',()=>{const e=error();if(e){showToast(e);return;}data.car.hvac=!data.car.hvac;persist();n.querySelector('[data-do=power]').setAttribute('aria-checked',String(data.car.hvac));showToast(data.car.hvac?'空调已开启':'空调已关闭');});['快速制冷','快速制热','智能模式'].forEach((m,i)=>on(n,'mode:'+m,()=>{const e=error();if(e){showToast(e);return;}data.car.hvac=true;setTemperature([range.min,range.max,220][i]);n.querySelector('[data-do=power]').setAttribute('aria-checked','true');n.querySelectorAll('[data-do^="mode:"]').forEach(b=>b.classList.toggle('active',b.dataset.do==='mode:'+m));}));on(n,'seat',()=>featureSwitch('座椅通风'));on(n,'wheel',()=>featureSwitch('方向盘加热'));
  }
  function openVehicle(){const n=mount('vehicle','我的车辆',`${card(`${data.car.model==='问界M8'?`<img class="rx-car-hero" src="${media('car-model')}" alt="问界M8">`:`<div class="rx-model-placeholder" style="width:100%;height:160px">${navIcon('car')}</div>`}<h2 style="margin-top:13px">${esc(data.car.model)} · 体验车辆</h2><div class="rx-car-badges"><div><strong>${data.car.battery}%</strong><small>剩余电量</small></div><div><strong>303</strong><small>续航 km</small></div><div><strong>${data.car.online?'在线':'离线'}</strong><small>车辆连接</small></div></div>${row('切换车型','models',data.car.model)}${row('车辆状态','status')}${row('数字车钥匙','key')}${row('车辆授权','auth')}${row('空调','climate')}`)}`);on(n,'models',openModels);on(n,'status',openVehicleStatus);on(n,'key',()=>openFeature('数字车钥匙'));on(n,'auth',()=>openFeature('车辆授权'));on(n,'climate',openClimate);}
  function openModels(){const n=mount('models','选择车辆',models.map((m,i)=>card(`<button class="rx-list-car" data-model="${m}">${i<3?`<img src="${asset(['product-m9','product-m8','product-m7'][i])}" alt="${m} 参考图">`:`<div class="rx-model-placeholder">${navIcon('car')}</div>`}<div><strong>${m}</strong><p>本地车型选择</p></div><i class="rx-check ${data.car.model===m?'on':''}">${data.car.model===m?'✓':''}</i></button>`)).join(''));n.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{data.car.model=b.dataset.model;persist();n.querySelectorAll('[data-model]').forEach(x=>{const active=x===b;x.querySelector('.rx-check').classList.toggle('on',active);x.querySelector('.rx-check').textContent=active?'✓':'';});showToast('已切换为'+data.car.model);});}
  function openVehicleStatus(){const c=data.car;mount('vehicle-status','车辆状态',`${card(`<h2>${esc(c.model)}</h2>${[['车辆连接',c.online?'在线':'离线'],['车辆认证',c.verified?'已实名认证':'未实名认证'],['控制权限',c.authorized?'已授权':'未授权'],['车锁',c.locked?'已关闭':'已开启'],['车窗',c.window==='closed'?'已关闭':'已开启'],['剩余电量',c.battery+'%'],['空调',c.hvac?'已开启':'已关闭'],['哨兵模式',c.sentry?'已开启':'未开启']].map(([k,v])=>`<div class="rx-row"><span>${k}</span><small>${v}</small></div>`).join('')}`)}`);}
  function openDemo(){const c=data.car;const n=mount('demo-state','演示状态',`${card(`<h2>本地车辆条件</h2><p class="rx-muted">这些开关用于体验成功与失败分支，不改变真实车辆或账户。</p>${[['online','车辆在线'],['verified','已实名认证'],['authorized','车控已授权'],['lowBattery','电量过低'],['poweredOn','车辆已上电启动'],['petMode','宠物模式开启'],['storageCard','已插入储存卡']].map(([k,label])=>`<div class="rx-row"><span>${label}</span><button class="rx-switch" role="switch" aria-label="${label}" aria-checked="${c[k]}" data-state="${k}"></button></div>`).join('')}<label class="rx-field" style="margin-top:15px">车辆电量 <input aria-label="车辆电量" name="battery" type="range" min="0" max="100" value="${c.battery}"><output>${c.battery}%</output></label>`)}${card(`<h2>爱车首页数据</h2><div class="rx-row"><span>账户有车辆</span><button class="rx-switch" role="switch" aria-label="账户有车辆" data-demo-vehicle></button></div><label class="rx-row">示例购车订单<select aria-label="示例购车订单" data-demo-order-count><option value="0">无订单</option><option value="1">1 笔</option><option value="2">2 笔</option></select></label><p class="rx-muted">当前首页 · <strong data-demo-mode></strong></p>`)}${card(`<h2>账户与数据</h2>${row('登录状态','login',data.logged?'体验账号已登录':'未登录')}${row('清空本地体验数据','reset')}`)}`);bindGarageSettings(n);n.querySelectorAll('[data-state]').forEach(b=>b.onclick=()=>{c[b.dataset.state]=!c[b.dataset.state];b.setAttribute('aria-checked',String(c[b.dataset.state]));persist();});n.querySelector('[name=battery]').oninput=e=>{c.battery=Number(e.target.value);if(c.battery<15)c.sentry=false;n.querySelector('output').textContent=c.battery+'%';persist();};on(n,'login',()=>{data.logged=!data.logged;persist();n.querySelector('[data-do=login] small').textContent=data.logged?'体验账号已登录':'未登录';});on(n,'reset',()=>confirm('清空体验数据','只清空本复刻版本的订单、预约、收藏与偏好。',()=>{localStorage.removeItem(KEY);if(bench)location.reload();else location.href='replica.html';}));}
  function featureSwitch(title){const key='feature:'+title;const active=Boolean(data.preferences[key]);const n=mount('feature',title,card(`<div class="rx-row"><span>${esc(title)}</span><button role="switch" aria-label="${esc(title)}" class="rx-switch" aria-checked="${active}" data-do="toggle"></button></div><p class="rx-muted">本地功能状态预览，具体支持范围取决于车型。</p>`));on(n,'toggle',()=>{const e=controlError();if(e){showToast(e);return;}data.preferences[key]=!data.preferences[key];persist();n.querySelector('[role=switch]').setAttribute('aria-checked',String(data.preferences[key]));});}
  function openFeature(title){
    if(title==='空调'){openClimate();return;}if(title==='车辆状态'){openVehicleStatus();return;}if(title==='哨兵模式'){const n=mount('sentry',title,card(`<div class="rx-row"><span>哨兵模式</span><button role="switch" aria-label="哨兵模式" class="rx-switch" aria-checked="${data.car.sentry}" data-do="toggle"></button></div><p class="rx-copy" style="margin-top:18px">开启前需保证车辆电量高于25%，且插入储存卡。请开启App通知权限，以接收通知信息。哨兵模式会消耗少量电量，电量低于15%将自动退出。</p><p class="rx-muted" style="margin-top:13px">以上说明来自该 APK 文案，未验证全车型适用性。</p>`));on(n,'toggle',()=>{const e=controlError();if(e){showToast(e);return;}if(!data.car.sentry&&(data.car.battery<=25||!data.car.storageCard)){showToast(data.car.battery<=25?'开启前请保证车辆电量高于25%':'请先插入储存卡');return;}data.car.sentry=!data.car.sentry;persist();n.querySelector('[role=switch]').setAttribute('aria-checked',String(data.car.sentry));});return;}
    const text={'数字车钥匙':'将手机作为车钥匙，体验近车解锁与离车落锁。','车辆授权':'管理车辆使用权限。当前页面仅维护本地授权状态。','遥控泊车':'请在安全区域、视线范围内使用，注意周边人员和障碍物。','泊车代驾辅助':'使用前请确认车辆支持范围和环境条件。','一键备车':'出发前为座舱准备舒适温度。','智慧场景':'设置车辆场景与日常偏好。','冷暖箱':'按需设置车载冷暖箱工作状态。','车屏互联':'通过互联功能连接手机与车机。','我的家充桩':'连接家充桩后可查看设备与充电记录。','ETC服务':'内置ETC购买后需要激活，并绑定支持的车辆。'}[title]||'选择车辆并查看功能支持范围。';
    const n=mount('feature',title,`${card(`<h2>${esc(title)}</h2><p class="rx-copy">${esc(text)}</p>${row('当前车辆','vehicle',data.car.model)}`)}${title==='我的家充桩'?card(row('了解华为家充桩','charger')):card(`<p class="rx-muted">${controlError()||'已满足本地体验条件'}</p>`)}`,{footer:button(['数字车钥匙','我的家充桩'].includes(title)?'添加 / 开通':title==='车辆授权'?'管理本地授权':'进入功能体验','enable')});on(n,'vehicle',openVehicle);on(n,'charger',()=>openProduct('charger'));on(n,'enable',()=>{if(title==='我的家充桩'){openProduct('charger');return;}if(title==='车辆授权'){data.car.authorized=!data.car.authorized;persist();showToast(data.car.authorized?'车控已授权':'车控未授权');return;}if(title==='ETC服务'){openCategory('软件服务');return;}if(['遥控泊车','泊车代驾辅助'].includes(title)){modal('功能体验','<p class="rx-copy">已进入泊车功能展示。此网页没有连接车辆，不执行行驶或泊车动作。</p>');return;}featureSwitch(title);});
  }
  function openPoints(){if(needLogin(openPoints))return;const n=mount('points','我的积分',`<div class="rx-points"><span>可用积分</span><strong>${data.points}</strong><span>记录每一份智行收获</span></div>${card(`${row('积分明细','details')}${row('积分规则','rules')}${row('积分购物','shop')}`)}${card(`<h2>每日体验签到</h2><p class="rx-muted">本地签到每自然日可增加一次演示积分；数值为复刻版设定。</p><div style="margin-top:17px">${button(data.signedDate===today()?'今日已签到':'签到领取10积分','sign',data.signedDate===today())}</div>`)}`);on(n,'sign',()=>{if(data.signedDate===today()){showToast('今日已签到');return;}data.signedDate=today();data.points+=10;data.pointLog.unshift({text:'体验签到',amount:10,date:now()});persist();n.querySelector('.rx-points strong').textContent=data.points;n.querySelector('[data-do=sign]').textContent='今日已签到';showToast('签到成功，获得10演示积分');});on(n,'details',()=>mount('point-details','积分明细',data.pointLog.length?data.pointLog.map(p=>card(`<div class="rx-row"><span>${esc(p.text)}<small style="display:block;margin-top:8px;color:#9aa0a6">${esc(p.date)}</small></span><b style="color:#0a59f7">+${p.amount}</b></div>`)).join(''):empty('暂无积分记录')));on(n,'rules',()=>modal('积分说明','<p class="rx-copy">本地积分用于体验余额与明细联动。真实积分获取、有效期与抵扣规则依赖平台配置，本轮未恢复。</p>'));on(n,'shop',()=>openCategory());}
  function openSettings(){const n=mount('settings','设置',`${card(`${row('账号与安全','account')}${row('隐私管理','privacy')}${row('收货信息','address')}`)}${card(`<div class="rx-row"><span>消息通知</span><button role="switch" aria-label="消息通知" class="rx-switch" aria-checked="${data.preferences.notifications}" data-pref="notifications"></button></div><div class="rx-row"><span>视频自动播放</span><button role="switch" aria-label="视频自动播放" class="rx-switch" aria-checked="${data.preferences.autoplay}" data-pref="autoplay"></button></div>${row('清除浏览记录','clear')}${row('关于我们','about')}`)}${button(data.logged?'退出体验账号':'登录体验账号','logout',true)}`);n.querySelectorAll('[data-pref]').forEach(b=>b.onclick=()=>{data.preferences[b.dataset.pref]=!data.preferences[b.dataset.pref];b.setAttribute('aria-checked',String(data.preferences[b.dataset.pref]));persist();});on(n,'account',()=>mount('account','账号与安全',card(`<h2>${data.logged?esc(data.nickname):'尚未登录'}</h2><p class="rx-copy">${data.logged?'本地体验账号':'登录后体验收藏、订单和预约。'}</p><p class="rx-muted">不采集手机号或身份信息，不进行真实认证。</p>`)));on(n,'privacy',()=>mount('privacy','隐私管理',card('<h2>本地数据</h2><p class="rx-copy">演示数据仅保存在当前浏览器，不调用鸿蒙智行服务接口。可以在演示状态中清空本地数据。</p>')));on(n,'address',()=>openAddress());on(n,'about',openAbout);on(n,'clear',()=>confirm('清除浏览记录','确定清空本地浏览记录吗？',()=>{data.history=[];persist();showToast('浏览记录已清除');}));on(n,'logout',()=>{if(!data.logged){openLogin();return;}confirm('退出体验账号','退出后可继续浏览内容，收藏、订单与预约入口需要重新登录。',()=>{data.logged=false;persist();openSettings();});});}
  function openAbout(){mount('about','关于我们',card('<div class="rx-success"><h2>鸿蒙智行</h2><p>原版前端交互复刻</p><p>参考 APK 3.0.2.320</p></div><p class="rx-muted">本地交互研究版本。部分截图与商品素材来自既有 3.0.3.300 采样；页面状态与业务闭环由前端模拟。</p>'));}
  function openHelp(){const n=mount('help','帮助中心',`${card(`<h2>常见问题</h2><div class="rx-qa">${[['车辆不在线怎么办？','检查车辆连接状态。当前演示可在左侧「体验状态」切换在线、实名认证和授权条件，查看不同反馈。'],['如何查看我的订单？','在「我的 → 我的订单」选择订单类型与状态。体验订单会与确认订单、支付和取消操作联动。'],['怎样预约试驾或保养？','选择车型、城市、门店、日期和时间段，确认后生成本地预约。'],['购买的内置ETC如何使用？','购买完成后需先激活再上车使用，并确认当前车辆在商品支持范围内。'],['积分在哪里查看？','进入「我的 → 我的积分」查看可用余额与明细。']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`)}${card(row('意见反馈','feedback'))}`);on(n,'feedback',openFeedback);}
  function openFeedback(){const n=mount('feedback','意见反馈',card(`<form class="rx-form">${select('问题类型','kind',['功能建议','页面体验','使用问题','其他'])}<label class="rx-field">问题描述<textarea name="copy" aria-label="问题描述" placeholder="请描述遇到的问题或建议" maxlength="1000"></textarea></label><p class="rx-form-error" role="alert"></p><button class="rx-button" type="submit">保存本地反馈</button></form>`));n.querySelector('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(!f.get('kind')||!String(f.get('copy')).trim()){n.querySelector('[role=alert]').textContent='请选择问题类型并填写问题描述';return;}data.feedback=[...(data.feedback||[]),{kind:String(f.get('kind')),copy:String(f.get('copy')).trim(),created:now()}];persist();success('反馈已保存','已保存在本地体验空间，未发送至客服。');};}
  function openFinance(){const n=mount('finance','金融试算器',`${card(`${select('车型','model',models,data.car.model)}${field('车辆价格（万元）','price','','number','25')}<label class="rx-field" style="margin-top:16px">首付比例 <input aria-label="首付比例" name="down" type="range" min="20" max="80" step="10" value="30"><output>30%</output></label><label class="rx-field" style="margin-top:16px">贷款期限<select name="term"><option value="12">12期</option><option value="24">24期</option><option value="36" selected>36期</option><option value="60">60期</option></select></label>`)}${card('<h2>试算结果</h2><div class="rx-finance-result"></div><p class="rx-muted">仅演示按本金均摊的月供；未包含利息、手续费或真实金融方案。</p>')}`);function calc(){const price=Number(n.querySelector('[name=price]').value);const percent=Number(n.querySelector('[name=down]').value);const term=Number(n.querySelector('[name=term]').value);n.querySelector('output').textContent=percent+'%';const out=n.querySelector('.rx-finance-result');if(!Number.isFinite(price)||price<=0){out.innerHTML='<p class="rx-form-error">请输入大于0的车辆价格</p>';return;}const total=price*10000,down=total*percent/100;out.innerHTML=`<div class="rx-finance-row"><span>首付金额</span><b>¥${money(down)}</b></div><div class="rx-finance-row"><span>贷款金额</span><b>¥${money(total-down)}</b></div><div class="rx-finance-row"><span>每期本金</span><b>¥${money((total-down)/term)}</b></div>`;}n.querySelectorAll('input,select').forEach(i=>i.oninput=calc);calc();}
  function openEvent(title='分享鸿蒙智行用车体验',image=asset('activity-0')){const joined=data.events.includes(title);const n=mount('event','活动详情',`${card(`<img class="rx-event-cover" src="${image}" alt="${esc(title)}"><h2>${esc(title)}</h2><p class="rx-copy">记录爱车日常，分享旅途中的精彩时刻。</p><p class="rx-muted" style="margin-top:18px">活动内容来自历史截图，用于报名状态预览。</p>`)}${card('<h2>参与方式</h2><p class="rx-copy">报名后可进入发布页面，保存一篇用车体验草稿。</p>')}`,{footer:button(joined?'已报名 · 去记录':'立即报名','join')});on(n,'join',()=>{if(needLogin(()=>openEvent(title,image)))return;if(!data.events.includes(title)){data.events.push(title);persist();n.querySelector('[data-do=join]').textContent='已报名 · 去记录';showToast('本地报名成功');}else openPublish();});}
  function openTopics(){const n=mount('topics','热门话题',`<div class="rx-topic-list">${['爱车随手拍','金秋出行游记','小艺真香时刻','华为家充桩','我的提车日记','智行生活'].map(t=>`<button data-topic="${t}"># ${t}<small class="rx-muted" style="display:block;margin-top:10px">分享每一程的发现</small></button>`).join('')}</div>`);n.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>openEvent('# '+b.dataset.topic));}
  function openSort(){let selected=null;modal('车型排序',`<p class="rx-muted">先选择车型，再选择目标位置；顺序保存在本机。</p><div class="rx-brand-sort">${data.brandOrder.map((v,i)=>`<button data-index="${i}">${esc(v)}</button>`).join('')}</div>${button('恢复默认顺序','reset',true)}`,n=>{const grid=n.querySelector('.rx-brand-sort');function bind(){grid.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.index);if(selected===null){selected=i;b.classList.add('selected');return;}const [v]=data.brandOrder.splice(selected,1);data.brandOrder.splice(i,0,v);selected=null;persist();grid.innerHTML=data.brandOrder.map((v,j)=>`<button data-index="${j}">${esc(v)}</button>`).join('');bind();syncBrands();});}on(n,'reset',()=>{data.brandOrder=[...defaults.brandOrder];persist();grid.innerHTML=data.brandOrder.map((v,i)=>`<button data-index="${i}">${esc(v)}</button>`).join('');selected=null;bind();syncBrands();});bind();});}
  function syncBrands(){host.querySelectorAll('.brand-options').forEach(row=>[...row.children].forEach((b,i)=>{if(data.brandOrder[i])b.textContent=data.brandOrder[i];}));}
  function syncControlIndicator(carPage) {
    const rail = carPage.querySelector('.control-rail');
    const indicator = carPage.querySelector('.control-indicator');
    if (indicator.dataset.bound) return;
    indicator.dataset.bound = 'true';
    indicator.setAttribute('aria-hidden', 'true');
    const bars = Array.from({ length: 3 }, () => document.createElement('span'));
    indicator.replaceChildren(...bars);
    const update = () => {
      const states = window.HimaRecoveredRules.railIndicators(
        rail.children.length, false, rail.scrollLeft, rail.clientWidth
      );
      states.forEach(({visible, selected}, index) => {
        bars[index].hidden = !visible;
        bars[index].classList.toggle('selected', selected);
      });
    };
    rail.addEventListener('scroll', update, {passive: true});
    new ResizeObserver(update).observe(rail);
    update();
  }
  // The records below are local fixtures for the order-builder demonstration.
  const purchaseExamples = [
    { orderCode: 'DEMO-001', config: '问界 M8', orderDate: '2026-11-01', image: media('car-model') },
    { orderCode: 'DEMO-002', config: '尊界 S800', orderDate: '2026-11-10', image: asset('collection-car') },
  ];

  function homeOrders() {
    return window.HimaRecoveredRules.orderedGarageOrders(
      purchaseExamples.slice(0, data.garage.orderCount), data.garage.selectedCode
    );
  }

  function homeMode() {
    return window.HimaRecoveredRules.vehicleTab({
      logged: data.logged,
      hasRealNameVehicle: data.garage.hasVehicle && data.car.verified,
      orderCount: data.garage.orderCount,
      cached: data.garage.preferred,
    });
  }

  function garageVehicleImage() {
    if (data.car.model === '问界M8') return `<img src="${media('car-model')}" alt="">`;
    return `<span class="rx-garage-no-image">${navIcon('car')}</span>`;
  }

  let garageListUsedThisVisit = false;
  function openGarageList() {
    const pageType = homeMode();
    if (pageType === 'Select') return;
    garageListUsedThisVisit = true;
    const orders = homeOrders();
    const grouped = data.garage.hasVehicle && orders.length > 0;
    const vehicleRow = `<button class="rx-garage-row" data-garage-vehicle
        aria-pressed="${pageType === 'Vehicle'}">
        ${garageVehicleImage()}<span><strong>${esc(data.car.model)}</strong>
        <small>暂无车牌号</small><small>${data.car.verified ? '演示车辆' : '未实名认证'}</small></span></button>`;
    const orderRows = orders.map((order, index) =>
      `<button class="rx-garage-row" data-garage-code="${order.orderCode}"
        aria-pressed="${pageType === 'Order' && index === 0}">
        <img src="${order.image}" alt=""><span><strong>${order.config}</strong>
        <small>订单号 ${order.orderCode}</small></span></button>`
    ).join('');
    const content = `${grouped ? '<h2>已交付</h2>' : ''}${data.garage.hasVehicle ? vehicleRow : ''}
      ${grouped ? '<h2>交付中</h2>' : ''}${orderRows}`;
    const n = mount('garage-list', '车辆与购车订单', content);
    n.setAttribute('role','dialog');
    n.setAttribute('aria-modal','true');
    const returnFocus = () => host.querySelector('.car-page [data-garage-title]')?.focus({preventScroll:true});
    stack.at(-1).cleanup = () => requestAnimationFrame(returnFocus);
    n.onclick = event => { if (event.target === n) back(); };
    n.querySelector('[data-garage-vehicle]')?.addEventListener('click', () => {
      if (!data.car.verified) return showToast('未实名认证车辆无法进行车控');
      data.garage.preferred = 'Vehicle';
      persist();
      back();
    });
    n.querySelectorAll('[data-garage-code]').forEach(button => button.onclick = () => {
      data.garage.selectedCode = button.dataset.garageCode;
      data.garage.preferred = 'Order';
      persist();
      back();
    });
  }

  function syncGarageHome(page) {
    const mode = homeMode();
    const changed = page.dataset.garageMode !== mode;
    page.dataset.garageMode = mode;
    const scroller = page.querySelector('.plain-scroll');
    const content = scroller.querySelector('.scroll-content');
    content.querySelector('.car-content').hidden = mode !== 'Vehicle';
    if (changed) scroller.scrollTop = 0;
    const title = page.querySelector('.title-bar h1');
    const titleText = { Vehicle: data.car.model, Order: '购车订单', Select: '智选' }[mode];
    if(bench && !page.primaryHeading)page.primaryHeading=title.firstElementChild;
    if(bench && mode==='Vehicle' && page.primaryHeading){
      if(title.firstElementChild!==page.primaryHeading)title.replaceChildren(page.primaryHeading);
    }else if (mode === 'Select') {
      title.textContent = titleText;
    } else {
      if (!title.querySelector('[data-garage-title]')) {
        title.innerHTML = '<button data-garage-title aria-label="切换车辆与购车订单" aria-haspopup="dialog"><span></span><small>▼</small></button>';
      }
      title.querySelector('span').textContent = titleText;
    }
    let orderPage = content.querySelector('.rx-home-order');
    let selectPage = content.querySelector('.rx-home-select');
    if (mode === 'Select') {
      orderPage?.remove();
      if (!selectPage) {
        selectPage = document.createElement('section');
        selectPage.className = 'rx-garage-content rx-home-select';
        selectPage.innerHTML = `<div class="rx-smart-title"><img src="${media('car-model')}" alt="问界 M8">
          <div><button data-do="garage-drive">立即预约</button><button data-do="garage-buy">立即订购</button></div></div>
          <article><img src="${media('car-model')}" alt=""><h3>问界 M8</h3></article>
          <p class="rx-muted">本地选车示意 · 订购入口体验购车咨询</p>`;
        content.append(selectPage);
      }
      return;
    }
    selectPage?.remove();
    if (mode === 'Order') {
      const order = homeOrders()[0];
      if (!orderPage) {
        orderPage = document.createElement('section');
        orderPage.className = 'rx-garage-content rx-home-order';
        content.append(orderPage);
      }
      if (orderPage.dataset.code !== order.orderCode) {
        orderPage.dataset.code = order.orderCode;
        orderPage.innerHTML = `<h2>交付中</h2><article><img src="${order.image}" alt="${order.config}">
          <h3>${order.config}</h3><p>订单号 ${order.orderCode}</p></article>
          <p class="rx-muted">本地示例订单</p>`;
      }
    }
    if (orderPage) orderPage.hidden = mode !== 'Order';
  }

  function bindGarageSettings(n) {
    const vehicle = n.querySelector('[data-demo-vehicle]');
    const count = n.querySelector('[data-demo-order-count]');
    function reflect() {
      vehicle.setAttribute('aria-checked', String(data.garage.hasVehicle));
      count.value = data.garage.orderCount;
      n.querySelector('[data-demo-mode]').textContent = {Vehicle:'车辆',Order:'购车订单',Select:'选车'}[homeMode()];
    }
    vehicle.onclick = () => { data.garage.hasVehicle = !data.garage.hasVehicle; persist(); reflect(); };
    count.onchange = () => {
      data.garage.orderCount = Number(count.value);
      if (!homeOrders().some(order => order.orderCode === data.garage.selectedCode)) data.garage.selectedCode = '';
      persist(); reflect();
    };
    n.addEventListener('click', reflect);
    reflect();
  }

  function syncRoot(){
    if(bench) {
      window.HimaIntegration?.syncHome();
      return;
    }
    const profile=host.querySelector('.profile-top strong');if(profile)profile.textContent=data.logged?data.nickname:'登录 / 注册';
    host.querySelectorAll('.profile .stats button').forEach((b,i)=>{b.querySelector('strong').textContent=[data.drafts.length,data.favorites.length,data.follows.length,0][i];});
    host.querySelectorAll('.settings-item').forEach(b=>{if(b.querySelector('span')?.childNodes[0]?.textContent==='我的积分'){const em=b.querySelector('em');if(em)em.textContent=data.points;}});
    const car=host.querySelector('.car-page');if(car){syncControlIndicator(car);syncGarageHome(car);const caption=car.querySelector('.car-caption');if(caption)caption.innerHTML=`${data.car.online?'车辆在线':'车辆不在线'} · 演示车辆 <small>♧ NFC</small><br>ADS 高阶功能包（未生效） ${svg('info')}`;const temp=car.querySelector('.temperature strong');if(temp)temp.textContent=climateValue();const range=car.querySelector('.range p');if(range)range.textContent='电量 '+data.car.battery+'%';car.classList.toggle('rx-no-car-art',data.car.model!=='问界M8');if(!car.querySelector('.rx-neutral-car')){const neutral=document.createElement('div');neutral.className='rx-neutral-car';neutral.innerHTML=navIcon('car')+'<small>当前车型展示资源暂未提供</small>';car.querySelector('.car-model').append(neutral);}}
    host.querySelectorAll('.product').forEach(el=>{const p=products.find(p=>p.id===(el.dataset.productId==='charging-gun'?'gun':el.dataset.productId)||p.image&&el.querySelector('img')?.getAttribute('src')===asset(p.image));if(p){el.dataset.replicaProduct=p.id;el.tabIndex=0;el.setAttribute('role','link');}});
    host.querySelectorAll('.feed-card').forEach(el=>{const a=articles.find(a=>a.photo===el.querySelector('img')?.getAttribute('src'));if(a){el.dataset.replicaArticle=a.id;el.tabIndex=0;el.setAttribute('role','link');}});
    syncBrands();
  }
  const actions={
    '我的车辆':openVehicle,'我的订单':openOrders,'我的积分':openPoints,'浏览记录':()=>openPersonalList('浏览记录'),'预约试驾':()=>openBookingForm(),'维保服务':()=>openBookingForm('维保预约'),'我的活动':()=>{const n=mount('my-events','我的活动',data.events.length?data.events.map(t=>card(row(t,'event:'+t))).join(''):empty('暂无参与活动'));data.events.forEach(t=>on(n,'event:'+t,()=>openEvent(t)));},
    '设置':openSettings,'帮助中心':openHelp,'意见反馈':openFeedback,'关于我们':openAbout,'金融试算器':openFinance,'体验中心':openStores,'最优站点':openStations,'我的充电':()=>data.activeCharge?openCharging():openOrders('充电订单'),'扫码充电':()=>modal('扫码充电',`<p class="rx-copy">在真实App中可扫描充电桩二维码。体验版可直接选择站点与电枪。</p><div style="margin-top:22px">${button('选择体验站点','station')}</div>`,n=>on(n,'station',()=>{closeSheet();openStations();})),
    '道路救援':()=>modal('道路救援','<p class="rx-copy">确认人员安全后，联系官方道路救援服务。此复刻页面不发起救援请求或拨打电话。</p>'),
    '服务热线':()=>modal('服务热线','<p class="rx-copy">此处用于预览客服与联系入口，不拨打真实电话。可在帮助中心查看常见问题。</p>'+button('帮助中心','help'),n=>on(n,'help',()=>{closeSheet();openHelp();})),
    '车主指南':openHelp,'车主权益':()=>mount('rights','车主权益',card('<h2>专属车主服务</h2><p class="rx-copy">维保服务、充电补能与用车支持。</p><p class="rx-muted">权益依赖车型、购车时间与平台配置，本轮未恢复具体资格与金额规则。</p>')),
    '新手考试':()=>{let picked=false;const n=mount('quiz','新手考试',card(`<h2>安全用车知识</h2><p class="rx-copy">使用远程车控前，应先确认什么？</p><div class="rx-form" style="margin:20px 0">${['车辆与周边环境安全','只关注电量数值','无需观察环境'].map((t,i)=>`<button class="rx-row" data-answer="${i}">${t}</button>`).join('')}</div><p class="rx-form-error" role="status"></p>`));n.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(picked)return;picked=true;n.querySelector('[role=status]').textContent=b.dataset.answer==='0'?'回答正确，请始终关注车辆与环境安全。':'请先确认车辆与周边环境安全。';});},
    '邀请好友':()=>modal('邀请好友','<p class="rx-copy">本地邀请卡预览</p><p class="rx-muted" style="margin-top:15px">与好友分享每一程的发现。此复刻版未生成真实邀请链接。</p>'),
    '智选购车':openModels,'置换服务':()=>openBookingForm('置换咨询'),'软件':()=>openCategory('软件服务'),
  };
  function handleRoot(event){
    if(stack.length||sheet||bench && (layer || HimaBench.snapshot().locked))return;
    const el=event.target,buttonEl=el.closest('button');
    let fn=null;
    if(buttonEl?.closest('.bottom-nav')){if(buttonEl.dataset.main!==state.main)garageListUsedThisVisit=false;queueMicrotask(()=>{syncRoot();updateGuide();const u=new URL(location.href);u.searchParams.set('page',state.main);u.searchParams.delete('route');history.replaceState({rxDepth:0},'',u);});return;}
    const label=buttonEl?.getAttribute('aria-label')||buttonEl?.innerText?.trim()||'';
    if(buttonEl?.matches('[data-download]'))return;
    if(buttonEl?.matches('[data-category]'))fn=()=>state.main==='select'?openCategory():el.closest('.service-content')?(buttonEl.closest('.section-title')?.querySelector('span')?.textContent==='服务门店'?openStores():openBookingForm('维保预约')):openTopics();
    else if(buttonEl?.matches('.search-field')||label==='搜索')fn=()=>openSearch(state.main==='select'?'shop':'content');
    else if(label==='消息')fn=openMessages;
    else if(label==='发布'||buttonEl?.matches('[data-topics]'))fn=openPublish;
    else if(label==='扫一扫')fn=actions['扫码充电'];
    else if(label==='个人二维码')fn=()=>modal('个人二维码','<div class="rx-success"><div class="rx-avatar" style="margin:0 auto 20px">H</div><h2>'+esc(data.nickname)+'</h2><p>本地个人名片预览</p></div>');
    else if(buttonEl?.matches('[data-sort]')||buttonEl?.closest('.filter-tools')&&label!=='切换布局'&&!buttonEl?.matches('[data-layout]'))fn=openSort;
    else if(buttonEl?.closest('.quick-rail')){const text=buttonEl.querySelector('span')?.textContent?.trim()||label;fn=actions[text]||(()=>text.includes('定购')?openBookingForm('购车咨询'):text.includes('活动')?openTopics():text.includes('升级')?mount('ota','软件更新',card('<h2>当前版本</h2><p class="rx-copy">车辆软件更新需要车辆在线，并以车辆支持的升级任务为准。</p><p class="rx-muted">本地复刻不下载或执行真实车辆升级。</p>')):openHelp());}
    else if(buttonEl?.closest('.stats'))fn=()=>openPersonalList(['发布','收藏','关注','粉丝'][[...buttonEl.parentElement.children].indexOf(buttonEl)]);
    else if(buttonEl?.closest('.shortcuts'))fn=actions[buttonEl.querySelector('strong')?.textContent];
    else if(buttonEl?.matches('.settings-item')){const name=buttonEl.querySelector('span')?.childNodes[0]?.textContent.trim();fn=actions[name]||(()=>openFeature(name));}
    else if(buttonEl?.closest('.service-grid')||buttonEl?.closest('.charging-actions'))fn=actions[buttonEl.querySelector('span')?.textContent.trim()];
    else if(buttonEl?.closest('.control-rail')){const name=buttonEl.getAttribute('aria-label');fn=()=>runControl(name,()=>{if(name==='车锁'){data.car.locked=!data.car.locked;showToast(data.car.locked?'车锁已关':'车锁已开');}else if(name==='车窗'){data.car.window=data.car.window==='closed'?'open':'closed';}else data.car['control:'+name]=!data.car['control:'+name];});}
    else if(buttonEl?.closest('.climate'))fn=openClimate;
    else if(buttonEl?.matches('.charge-pill'))fn=openStations;
    else if(buttonEl?.closest('.collection-actions')||buttonEl?.closest('.collection-intro'))fn=()=>openBookingForm(label.includes('试驾')?'预约试驾':'购车咨询');
    else if(buttonEl?.closest('.product-rail'))fn=()=>openCategory(buttonEl.getAttribute('aria-label')||'新车必备');
    else if(buttonEl?.closest('.brand-cards'))fn=()=>openEvent(buttonEl.innerText.trim(),buttonEl.querySelector('img')?.src);
    else if(buttonEl?.closest('.topic-list'))fn=()=>openEvent(buttonEl.childNodes[0]?.textContent.trim()||'热门话题');
    else if(el.closest('.activity')){const c=el.closest('.activity');fn=()=>openEvent(c.querySelector('p').textContent,c.querySelector('img').src);}
    else if(el.closest('.product')){const c=el.closest('.product');fn=()=>openProduct(c.dataset.replicaProduct||'charger');}
    else if(el.closest('.feed-card')&&!buttonEl?.matches('.like'))fn=()=>openArticle(el.closest('.feed-card').dataset.replicaArticle||'post-0');
    else if(el.closest('.post')&&!buttonEl?.matches('.like,.save,.follow'))fn=()=>openArticle('post-0');
    else if(el.closest('.maintenance'))fn=()=>openBookingForm('维保预约');
    else if(el.closest('.store'))fn=openStores;
    else if(el.closest('.profile-top'))fn=()=>data.logged?openPersonalList('发布'):openLogin();
    else if(el.closest('.info-stack'))fn=()=>el.closest('section')?.querySelector('header')?.textContent.includes('位置')?openLocation():openVehicleStatus();
    else if(buttonEl?.matches('[data-garage-title]'))fn=openGarageList;
    else if(buttonEl?.matches('[data-do=garage-buy]'))fn=()=>openBookingForm('购车咨询','问界M8');
    else if(buttonEl?.matches('[data-do=garage-drive]'))fn=()=>openBookingForm('预约试驾','问界M8');
    else if(el.closest('.banner-carousel,.shop-banner'))fn=()=>openEvent('鸿蒙智行 · 开新日',el.closest('.banner-carousel,.shop-banner').querySelector('img')?.src);
    if(bench && buttonEl?.closest('.service-grid') && buttonEl.querySelector('span')?.textContent==='预约服务')fn=()=>openBookingForm('维保预约');
    if(fn){event.preventDefault();event.stopImmediatePropagation();fn();}
  }
  if(!bench) screen.addEventListener('click',handleRoot,true);
  screen.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.matches('[data-replica-product],[data-replica-article]'))event.target.click();});
  document.addEventListener('keydown',event=>{
    if(!stack.length&&!sheet)return;
    if(bench && (HimaBench.snapshot().locked || (event.key==='Tab' && event.target.closest('.ui')) || (event.key==='Escape' && BenchHost.cfg.ime)))return;
    if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();back();return;}
    if(event.key==='Tab'){const root=sheet||stack.at(-1)?.node;const items=[...root.querySelectorAll('button,input,select,textarea,summary,[tabindex="0"]')].filter(x=>!x.disabled&&x.getClientRects().length);if(!items.length)return;if(event.shiftKey&&document.activeElement===items[0]){event.preventDefault();items.at(-1).focus();}else if(!event.shiftKey&&document.activeElement===items.at(-1)){event.preventDefault();items[0].focus();}}
  },true);
  const journeys = {
    shopping: () => { switchMain('select'); openSearch('shop'); },
    car: () => { switchMain('car'); syncRoot(); },
    drive: () => openBookingForm(),
    charge: openStations,
    orders: openOrders,
  };
  document.querySelectorAll('[data-journey]').forEach(button => {
    button.onclick = () => {
      const open = journeys[button.dataset.journey];
      if (adaptiveViewport && stack.length) {
        popTo(0);
        const url = new URL(location.href);
        for (const key of ['route','item','q']) url.searchParams.delete(key);
        history.replaceState({rxDepth:0}, '', url);
      }
      if (adaptiveViewport) closeSheet();
      open();
    };
  });
  if (!bench) {
  const demoButton=document.createElement('button');demoButton.innerHTML='体验状态 <span>在线 / 离线与失败条件</span> ↗';demoButton.onclick=openDemo;document.querySelector('.rx-journeys').append(demoButton);
  }
  const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'&&[...r.addedNodes].some(n=>n.nodeType===1&&n.matches?.('.main-page'))))syncRoot();});observer.observe(host,{childList:true});
  const routes={stores:openStores,maintain:()=>openBookingForm('维保预约'),search:()=>openSearch(state.main==='select'?'shop':'content'),'search-results':()=>openResults(baseURL.searchParams.get('kind')||'shop',initialQuery),category:openCategory,product:()=>openProduct(initialItem||'charger'),article:()=>openArticle(initialItem||'post-0'),order:()=>initialItem?openOrder(initialItem):openOrders(),payment:()=>initialItem?openPayment(initialItem):openOrders(),checkout:()=>data.checkout&&product(data.checkout.product)?checkout(product(data.checkout.product),data.checkout.sku,data.checkout.qty,data.checkout.model):openCategory(),orders:openOrders,points:openPoints,settings:openSettings,vehicle:openVehicle,'garage-list':openGarageList,'vehicle-status':openVehicleStatus,models:openModels,climate:openClimate,sentry:()=>openFeature('哨兵模式'),'demo-state':openDemo,stations:openStations,station:()=>openStation(initialItem||'ban'),bookings:openBookings,'booking-form':openBookingForm,messages:openMessages,help:openHelp,feedback:openFeedback,about:openAbout,publish:openPublish,topics:openTopics,finance:openFinance,charging:openCharging};
  window.HimaReplica={go:key=>routes[key]?.(),snapshot:()=>JSON.parse(JSON.stringify(data)),product:openProduct,article:openArticle,back,route:()=>stack.at(-1)?.key||state.main};
  if (bench) {
    let resetting=false;
    // Keep browser history and the stack aligned when starting a different task.
    window.HimaReplica.reset = (next) => {
      if (resetting) return;
      if (layer) closeLayer();
      closeSheet();
      if (!stack.length) return next();
      resetting=true;
      window.addEventListener('popstate',()=>{resetting=false;next();},{once:true});
      history.go(-stack.length);
    };
    window.HimaReplica.launch = (key) => {

      if(key==='garage-list' && homeMode()==='Select') return openDemo();
      if(key==='article') return openArticle('post-0');
      if(key==='product') return openProduct('charger');
      if(key==='station') return openStation('ban');
      if(Object.hasOwn(routes,key)) routes[key]();
    };
    window.HimaReplica.depth=()=>stack.length;
    window.HimaReplica.restoreEntry=()=>{
      if(!initialRoute)return;
      if(!HimaRoutes.active() && (Object.hasOwn(bench.entries,initialRoute) || ['search','product'].includes(initialRoute))){
        if(initialRoute==='product' && initialItem && HimaMedia.byId(initialItem))return HimaRoutes.product(HimaMedia.byId(initialItem));
        return bench.launch(initialRoute);
      }
      if(Object.hasOwn(routes,initialRoute))routes[initialRoute]();
    };
    window.HimaReplica.actions=installWorkbenchActions({
      data,persist,id,now,esc,button,row,card,mount,modal,on,confirm,closeSheet,success,needLogin,
      openBooking,openOrder,openOrders,openCharging,openAddress,openLogin,openPersonalList,openPoints,openPublish,controlError,
      product,checkout,handleRoot,openDemo,openGarageList,homeMode,syncGarageHome
    });
  }
  const baseGuide=window.updateGuide;
  window.updateGuide=()=>{if(stack.length){updateGuide();return;}baseGuide();};
  const baseDownload=window.showDownload;
  window.showDownload=()=>{if(!garageListUsedThisVisit&&!stack.length&&!sheet&&data.car.model==='问界M8'&&homeMode()==='Vehicle')baseDownload();};
  syncRoot();
  if(!bench && Object.hasOwn(routes,initialRoute))routes[initialRoute]();
})();
