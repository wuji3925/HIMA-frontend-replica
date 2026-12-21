// R07, 3.0.4.260. Reproduce only the three embedded illustrations, at
// native pixel dimensions. Do not publish the device screens or their chrome.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
if(!process.argv[2])throw Error('Expected local r07/screens directory');
const inputs=[
 [1745,'4591e49ef7314ff1c24826d07d3a2683d0d6770f4cfda18ca9abd0b5ba90f912',
   [[573,'ota-waypoints'],[1326,'ota-parking']]],
 [2477,'6c48a0bd01b76ed56f70afe9ca308a527961158239519757043aedb8cf70c869',
   [[290,'charging-coverage']]],
];
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:1176,height:2480},deviceScaleFactor:1});
  for(const [id,digest,panels] of inputs){
    const file=path.resolve(process.argv[2],'E'+id+'.png');
    assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),digest);
    await p.goto(pathToFileURL(file).href);
    assert.deepEqual(await p.evaluate(async()=>{
      const img=document.images[0];
      await img.decode();
      const r=img.getBoundingClientRect();
      return [r.x,r.y,r.width,r.height];
    }),[0,0,1176,2480]);
    for(const [y,name] of panels){
      const clip={x:50,y,width:1076,height:514};
      await p.screenshot({path:path.resolve(__dirname,'../assets/journeys/'+name+'.jpg'),clip,quality:97});
      console.log('E'+id,name,clip);
    }
  }
 }finally{await browser.close()}
})();
