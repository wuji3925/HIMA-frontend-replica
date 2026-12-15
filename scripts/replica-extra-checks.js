const checked=[];const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const url='http://127.0.0.1:4174/replica.html';
const current=()=>page.locator('.rx-route:not([hidden])');
const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
await page.setViewportSize({width:1280,height:1000});
await page.goto(url+'?page=select');
await page.locator('.select-page .header-tools [aria-label=搜索]').click();
await current().getByRole('searchbox').fill('不存在的商品');await current().getByRole('searchbox').press('Enter');
assert((await current().textContent()).includes('暂无相关结果'),'search empty state');
await page.goBack();assert(await page.evaluate(()=>window.HimaReplica.route())==='search','search and results not separate');
await current().getByRole('button',{name:'清空',exact:true}).click();assert((await page.evaluate(()=>window.HimaReplica.snapshot())).searches.length===0,'clear search history');checked.push('separate-search-results-back-empty-history');
await page.goto(url+'?page=select&route=product&item=charger');await page.reload();assert(await page.evaluate(()=>window.HimaReplica.route())==='product','product reload route');assert((await current().textContent()).includes('华为家充桩'),'product reload item');checked.push('product-deep-link-and-reload');
await page.goto(url+'?route=publish');await current().getByRole('button',{name:'保存本地草稿',exact:true}).click();assert((await current().locator('[role=alert]').textContent()).includes('标题'),'draft empty validation');await current().getByRole('textbox',{name:'标题',exact:true}).fill('体验记录');await current().getByRole('textbox',{name:'动态正文',exact:true}).fill('用车体验草稿，仅在本机保存。');await current().getByRole('button',{name:'保存本地草稿',exact:true}).click();await current().getByRole('button',{name:'查看我的发布',exact:true}).click();assert((await current().textContent()).includes('体验记录'),'draft not in my publish');checked.push('draft-validation-and-mine-link');
await page.goto(url+'?route=finance');await current().getByLabel('车辆价格（万元）',{exact:true}).fill('-1');assert((await current().textContent()).includes('请输入大于0'),'negative finance price');await current().getByLabel('车辆价格（万元）',{exact:true}).fill('25');assert((await current().locator('.rx-finance-result').textContent()).includes('75,000'),'finance down payment');checked.push('finance-validation-and-calculation');
// Fresh demo sessions start offline. Select the online fixture before testing the battery and storage cases.
await page.goto(url+'?route=demo-state');
const online=current().getByRole('switch',{name:'车辆在线',exact:true});
if(await online.getAttribute('aria-checked')==='false') await online.click();
await page.goto(url+'?route=sentry');await current().getByRole('switch',{name:'哨兵模式',exact:true}).click();assert((await page.evaluate(()=>window.HimaReplica.snapshot())).car.sentry,'sentry start');
await page.goto(url+'?route=demo-state');await current().getByRole('slider',{name:'车辆电量',exact:true}).focus();await page.keyboard.press('Home');for(let i=0;i<14;i++)await page.keyboard.press('ArrowRight');assert(!(await page.evaluate(()=>window.HimaReplica.snapshot())).car.sentry,'sentry auto stop');
await page.goto(url+'?route=sentry');await current().getByRole('switch',{name:'哨兵模式',exact:true}).click();assert((await page.locator('#toast').textContent()).includes('25%'),'sentry low battery gate');
await page.goto(url+'?route=demo-state');await current().getByRole('slider',{name:'车辆电量',exact:true}).focus();await page.keyboard.press('Home');for(let i=0;i<57;i++)await page.keyboard.press('ArrowRight');await current().getByRole('switch',{name:'已插入储存卡',exact:true}).click();await page.goto(url+'?route=sentry');await current().getByRole('switch',{name:'哨兵模式',exact:true}).click();assert((await page.locator('#toast').textContent()).includes('储存卡'),'storage card gate');checked.push('sentry-start-low-battery-stop-and-storage-gates');
for (const route of ['vehicle','vehicle-status','models','settings','points','help','messages','about','topics','bookings']) {
  await page.goto(url+'?route='+route);
  assert(await current().count()===1 && await current().getAttribute('data-route')===route,'missing route '+route);
  const text=await current().innerText();
  if(route==='messages') assert(/暂无消息|订单状态通知|预约服务通知/.test(text),'missing messages content');
  else if(route==='bookings') assert(/暂无预约|预约详情|预约成功|已取消/.test(text),'missing bookings content');
  else assert(text.length>30,'empty route '+route);
}
checked.push('ten-secondary-route-smoke');
await page.goto(url+'?page=select&route=product&item=charger');await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);await page.screenshot({path:'output/playwright/replica-mobile-product.png'});await current().getByRole('button',{name:'立即购买',exact:true}).click();await page.waitForTimeout(300);await page.screenshot({path:'output/playwright/replica-mobile-spec.png'});
assert(!errors.length,errors.join('\n'));return {checked,browserErrors:errors};
