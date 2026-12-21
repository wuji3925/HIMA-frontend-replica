// Shared release checklist. Include the actual app state used to measure each placement.
const curated = [
  'discover/0','discover/1','discover/2','discover/3','select/0','select/1','select/2','select/3','car/0','service/0','mine/0',
  'car/air','car/air/m6','car/air/more','car/tires','car/tires/m6','car/seat','car/seat/m6','car/location','service/showroom/v8','service/showroom/m7','service/showroom/m8',
  'service/showroom/m9','service/legacy','service/edition','service/series','service/compare','service/config/rims',
  'service/drive/default','service/drive/r7','service/drive/trial-m6','service/drive/new-m7',
  'service/models/r7','service/models/new-m7','service/models/trial-m6',
  'select/shopCatalog/default','select/shopCatalog/software','select/shopCatalog/energy','select/product/gun10','select/product/music-year',
  'select/product/charger','select/product/tent','select/product/mate-x8','select/product/charging-gun',
  'service/stationMap/map','service/home','select/ads','discover/arrow','discover/event',
  'car/key','car/wear','car/cooler','mine/vehicles','mine/points','mine/pointsGoods','mine/pointsDetail',
  'mine/s9t','service/install','service/manual','service/moreGoods','service/m8Detail','service/charging',
  'select/ads/annual','service/config','discover/topic',
  'car/report','car/battery','car/battery/m6','car/sentry','car/prepare','mine/serviceOrders','select/offers',
  'service/booking','service/booking/m6','service/booking/m6-electric',
  'service/trunk','service/window','service/sitePhoto','service/parkingSteps','service/chargeGuide','service/travel',
  'service/intro','service/center','service/manualOTA','service/used','discover/conversation','discover/gallery',
  'discover/film','discover/popular','mine/profile','mine/favorites','mine/myPosts','mine/exam','mine/examVideo',
  'discover/storage','discover/storage/discussion','discover/noticeDetail','discover/noticeDetail/comments',
];

// Preserve stable representative images, but also measure every other state.
// Product-detail routes represent distinct SKUs outside the page ledger.
module.exports = ledger => {
  const {sceneKey}=require('../media-rules.js');
  const normalize=route=>route.replace(/\/default$/,'');
  const seen = new Set(curated.map(normalize));
  const result = [...curated];
  for (const {domain,pageId,stateId} of ledger) {
    const route=sceneKey({domain,pageId,stateId});
    if (seen.has(route))continue;
    result.push(route);seen.add(route);
  }
  return result;
};

// Both the measurement run and the generated design handoff must enter
// the same screen, including tap-through states and product variants.
module.exports.query=scene=>{
  const [page,key,stateId]=scene.split('/');
  return new URLSearchParams({page,motion:'reduce',
    ...(/^\d+$/.test(key)?{channel:key}:key==='product'?{route:key,item:stateId}:
      {sample:stateId==='comments'?'comments':key,stateId:stateId||'default'})});
};
