// Execute with playwright-cli run-code. Uses only the browser-local replica.
const failures=[];const checked=[];const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
const url='http://127.0.0.1:4174/replica.html';
const current=()=>page.locator('.rx-route:not([hidden])');
const check=async(name,fn)=>{try{await fn();checked.push(name);}catch(e){failures.push({name,message:e.message});}};
const assert=(ok,message)=>{if(!ok)throw Error(message);};
const read=()=>page.evaluate(()=>window.HimaReplica.snapshot());
await page.setViewportSize({width:1280,height:1000});
await page.goto(url);await page.waitForFunction(()=>Boolean(window.HimaReplica));
await page.evaluate(()=>localStorage.removeItem('hima-replica-v1'));await page.reload();
await check('five-main-tabs-and-images',async()=>{
 for(const key of ['discover','select','service','mine','car']){await page.locator(`.bottom-nav [data-main=${key}]`).click();await page.waitForFunction(k=>document.querySelector(`.main-page[data-page=${k}]`)?.hidden===false,key);}
 await page.waitForTimeout(500);const later=page.getByRole('button',{name:'下次再说',exact:true});if(await later.isVisible())await later.click();
 await page.locator('.bottom-nav [data-main=discover]').click();await page.waitForFunction(()=>[...document.images].every(i=>i.complete));
 const broken=await page.evaluate(()=>[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src));assert(!broken.length,'Broken images '+broken.join(','));
 await page.screenshot({path:'output/playwright/replica-home.png'});
});
await check('article-favorite-comment-and-history',async()=>{
 await page.locator('.discover-page [data-panel="0"] [data-replica-article]').first().click();
 await current().getByRole('button',{name:'收藏',exact:true}).click();
 await current().getByRole('button',{name:'说点什么…',exact:true}).click();
 await page.getByRole('textbox',{name:'评论内容'}).fill('这是一条本地复刻验收评论。');
 await page.getByRole('button',{name:'保存本地评论',exact:true}).click();
 let d=await read();assert(d.favorites.length===1,'favorite missing');assert(Object.values(d.comments).flat().length===1,'comment missing');assert(d.history.length===1,'history missing');
 await page.keyboard.press('Escape');await page.waitForFunction(()=>window.HimaReplica.route()==='discover');
 await page.locator('.bottom-nav [data-main=mine]').click();await page.locator('.stats button').nth(1).click();assert(await current().locator('[data-article]').count()===1,'favorite not linked into mine');
});
await check('shop-search-spec-digital-order-payment',async()=>{
 await page.goto(url+'?page=select');await page.locator('.select-page .header-tools [aria-label="搜索"]').click();
 await current().getByRole('searchbox').fill('ETC');await current().getByRole('searchbox').press('Enter');
 assert(await current().locator('[data-product]').count()===2,'ETC matches');await current().locator('[data-product=etc-m]').click();
 await current().getByRole('button',{name:'立即购买',exact:true}).click();
 assert(await page.getByRole('button',{name:'增加数量',exact:true}).isDisabled(),'digital quantity must remain one');
 await page.getByRole('button',{name:'确定',exact:true}).click();await current().getByRole('button',{name:'提交体验订单',exact:true}).click();
 await current().getByRole('button',{name:'确认体验支付',exact:true}).click();await current().getByRole('button',{name:'查看订单',exact:true}).click();
 const d=await read();assert(d.orders.length===1&&d.orders[0].status==='completed','digital order status');
 await page.waitForTimeout(260);await page.screenshot({path:'output/playwright/replica-order.png'});
});
await check('physical-address-validation-and-shipment-status',async()=>{
 await page.goto(url+'?page=select');await page.locator('.select-page [data-replica-product=charger]').first().click();
 await current().getByRole('button',{name:'立即购买',exact:true}).click();await page.getByRole('button',{name:'增加数量',exact:true}).click();
 await page.getByRole('button',{name:'确定',exact:true}).click();await current().getByRole('button',{name:'提交体验订单',exact:true}).click();
 assert((await read()).orders.length===1,'missing address should block order');
 await current().getByRole('button',{name:'添加收货信息',exact:false}).click();await current().getByRole('button',{name:'保存',exact:true}).click();
 assert((await current().locator('[role=alert]').textContent()).includes('请填写'),'address validation');
 await current().getByRole('textbox',{name:'收货标签',exact:true}).fill('体验收货点');await current().getByRole('textbox',{name:'收货区域',exact:true}).fill('深圳市南山区');await current().getByRole('button',{name:'保存',exact:true}).click();
 await current().getByRole('button',{name:'提交体验订单',exact:true}).click();await current().getByRole('button',{name:'确认体验支付',exact:true}).click();
 const d=await read();assert(d.orders[0].status==='pendingShipment'&&d.orders[0].qty===2&&d.orders[0].total===7600,'physical totals/status');
});
await check('pending-order-cancel-and-status-filters',async()=>{
 await page.goto(url+'?page=select');await page.locator('.select-page [data-replica-product=ads]').first().click();await current().getByRole('button',{name:'立即购买',exact:true}).click();await page.getByRole('button',{name:'确定',exact:true}).click();await current().getByRole('button',{name:'提交体验订单',exact:true}).click();
 await page.goto(url+'?route=orders');await current().getByRole('button',{name:'待付款',exact:true}).click();assert(await current().locator('[data-cancel]').count()===1,'pending filter');await current().getByRole('button',{name:'取消订单',exact:true}).click();await page.getByRole('button',{name:'确定',exact:true}).click();
 assert((await read()).orders[0].status==='cancelled','cancel transition');await current().getByRole('button',{name:'已取消',exact:true}).click();assert(await current().locator('[data-order]').count()>0,'cancel filter empty');
});
await check('drive-booking-validation-create-cancel',async()=>{
 await page.goto(url+'?route=booking-form');await current().getByRole('button',{name:'确认体验预约',exact:true}).click();assert((await current().locator('[role=alert]').textContent()).includes('城市'),'booking missing city');
 await current().getByLabel('城市',{exact:true}).selectOption('深圳');await current().getByLabel('门店',{exact:true}).selectOption('深圳鸿蒙智行体验中心');
 const date=await current().locator('[name=date]').getAttribute('min');await current().getByLabel('预约日期',{exact:true}).fill(date);await current().getByLabel('时间段',{exact:true}).selectOption('14:00–15:00');
 await current().getByRole('checkbox').check();await current().getByRole('button',{name:'确认体验预约',exact:true}).click();await current().getByRole('button',{name:'查看预约',exact:true}).click();assert((await read()).bookings[0].status==='confirmed','booking not created');
 await page.waitForTimeout(260);await page.screenshot({path:'output/playwright/replica-booking.png'});await current().getByRole('button',{name:'取消预约',exact:true}).click();await page.getByRole('button',{name:'确定',exact:true}).click();assert((await read()).bookings[0].status==='cancelled','booking not cancelled');
});
await check('charging-station-gun-session-and-order',async()=>{
 await page.goto(url+'?route=stations');await current().locator('[data-station]').first().click();assert(await current().locator('[data-gun="03"]').isDisabled(),'occupied gun enabled');await current().locator('[data-gun="02"]').click();await current().getByRole('button',{name:'开始体验充电',exact:true}).click();
 await page.waitForFunction(()=>window.HimaReplica.snapshot().activeCharge?.kwh>0);await current().getByRole('button',{name:'结束充电',exact:true}).click();await page.getByRole('button',{name:'确定',exact:true}).click();await current().getByRole('button',{name:'查看充电记录',exact:true}).click();const d=await read();assert(d.charges.length===1&&!d.activeCharge,'charge records');assert(d.charges[0].gun==='02'&&d.charges[0].kwh>0,'charge gun/energy');
});
await check('offline-online-unverified-unauthorized-hvac',async()=>{
 await page.goto(url+'?route=climate');await current().getByRole('button',{name:'升高温度',exact:true}).click();assert(await page.locator('#toast').textContent()==='车辆不在线','offline gate');assert((await read()).car.temp===20.5,'offline changed temp');
 await page.goto(url+'?route=demo-state');await current().getByRole('switch',{name:'车辆在线',exact:true}).click();
 await page.goto(url+'?route=climate');await current().getByRole('button',{name:'升高温度',exact:true}).click();await current().getByRole('switch',{name:'空调开关',exact:true}).click();assert((await read()).car.temp===21&&(await read()).car.hvac,'online climate');
 await page.goto(url+'?route=demo-state');await current().getByRole('switch',{name:'已实名认证',exact:true}).click();await page.goto(url+'?route=climate');await current().getByRole('button',{name:'升高温度',exact:true}).click();assert(await page.locator('#toast').textContent()==='未实名认证车辆无法进行车控','unverified gate');
 await page.goto(url+'?route=demo-state');await current().getByRole('switch',{name:'已实名认证',exact:true}).click();await current().getByRole('switch',{name:'车控已授权',exact:true}).click();await page.goto(url+'?route=climate');await current().getByRole('button',{name:'升高温度',exact:true}).click();assert(await page.locator('#toast').textContent()==='车控未授权','unauthorized gate');
 await page.goto(url+'?route=demo-state');await current().getByRole('switch',{name:'车控已授权',exact:true}).click();await current().getByRole('switch',{name:'电量过低',exact:true}).click();await page.goto(url+'?route=climate');await current().getByRole('switch',{name:'空调开关',exact:true}).click();assert((await page.locator('#toast').textContent()).includes('车辆电量低'),'low battery gate');
 await page.goto(url+'?route=demo-state');await current().getByRole('switch',{name:'电量过低',exact:true}).click();
});
await check('points-preferences-and-refresh-persistence',async()=>{
 await page.goto(url+'?route=points');await current().getByRole('button',{name:'签到领取10积分',exact:true}).click();await current().getByRole('button',{name:'今日已签到',exact:true}).click();assert((await read()).points===10,'duplicate daily credit');
 await current().getByRole('button',{name:'积分明细',exact:false}).click();assert((await current().textContent()).includes('体验签到'),'point detail missing');
 await page.goto(url+'?route=settings');await current().getByRole('switch',{name:'视频自动播放',exact:true}).click();await page.reload();const d=await read();assert(d.preferences.autoplay&&d.points===10&&d.orders.length===3&&d.favorites.length===1,'persistent data lost');
});
await check('login-consent-and-order-gate',async()=>{
 await page.goto(url+'?route=settings');await current().getByRole('button',{name:'退出体验账号',exact:true}).click();await page.getByRole('button',{name:'确定',exact:true}).click();await page.goto(url+'?route=orders');assert(await page.evaluate(()=>window.HimaReplica.route())==='login','order auth gate missing');
 await current().getByRole('button',{name:'体验账号登录',exact:true}).click();assert((await current().locator('[role=alert]').textContent()).includes('同意'),'consent validation');await current().getByRole('checkbox').check();await current().getByRole('button',{name:'体验账号登录',exact:true}).click();assert(await page.evaluate(()=>window.HimaReplica.route())==='orders','login did not resume order');
});
await check('native-browser-back-and-modal-escape',async()=>{
 await page.goto(url+'?page=select');await page.locator('.select-page [data-replica-product=charger]').first().click();await current().getByRole('button',{name:'立即购买',exact:true}).click();await page.keyboard.press('Escape');assert(await page.locator('.rx-sheet-layer').count()===0,'escape did not dismiss spec');assert(await page.evaluate(()=>window.HimaReplica.route())==='product','escape popped product');await page.goBack();assert(await page.evaluate(()=>window.HimaReplica.route())==='select','native back failed');assert(await page.locator('.bottom-nav').evaluate(n=>n.inert)===false,'root remains inert');
});
await check('mobile-360-390-layout-and-route-overflow',async()=>{
 for(const width of [360,390]){await page.setViewportSize({width,height:844});await page.goto(url+'?route=category');await page.waitForFunction(()=>Boolean(window.HimaReplica));const overflow=await page.evaluate(()=>({body:document.documentElement.scrollWidth>innerWidth+1,route:[...document.querySelectorAll('.rx-route:not([hidden]) .rx-scroll')].some(n=>n.scrollWidth>n.clientWidth+1)}));assert(!overflow.body&&!overflow.route,'overflow at '+width+JSON.stringify(overflow));}
 await page.goto(url+'?page=select');await page.locator('.select-page [data-replica-product=charger]').first().click();await page.waitForFunction(()=>[...document.querySelectorAll('.rx-route:not([hidden]) img')].every(i=>i.complete&&i.naturalWidth>0));await page.waitForTimeout(260);await page.screenshot({path:'output/playwright/replica-mobile-product.png'});
 await current().getByRole('button',{name:'立即购买',exact:true}).click();await page.waitForTimeout(260);await page.screenshot({path:'output/playwright/replica-mobile-spec.png'});
});
assert(errors.length===0,'browser errors: '+errors.join('\n'));
if(failures.length)throw Error(JSON.stringify({checked,failures,browserErrors:errors},null,2));
return {checked,failures,browserErrors:errors};
