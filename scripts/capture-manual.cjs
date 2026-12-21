// Reproducible component captures for the local r07 screenshots (1176 × 2480).
// Only manual illustrations, public product and campaign art enter the web build. Never copy a full frame.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const entries = [
  [2263, 'key-emblem', 608,509,456,588, 'abeb9c7f2be63ef27e95ace0c7b4ba5d169f3d4a9c41256a967d92d2aac791d8'],
  // Public car illustration and the six distinct feature tiles. Omit the
  // greeting, advisor, account and driving record. These are HTML elements.
  [1552, 'report-s9t', 0,1042,1176,1200, '7e244446fd23310dc515c6b229365562ad8946080b928e38f948bd47118a9c3e'],
  ...Array.from({length:6},(_,i) =>
    [1554,'report-feature-'+i,i%2?606:175,559+432*Math.floor(i/2),394,394,
      '05f286f74f00689c5bf2da33998db6956ca8879bf9455f00319ab767693e01c9']),
  // E1751. Stop the cover before the next heading. Product labels stay in HTML.
  [1751, 'deals-prizes', 96,290,984,941, '65e2a5f2c9a261eedf22267b40a019df316b0c59532b67fc583965ed788695bf'],
  [1751, 'deals-mirror', 143,1673,436,360, '65e2a5f2c9a261eedf22267b40a019df316b0c59532b67fc583965ed788695bf'],
  [1751, 'deals-charger', 602,1673,434,360, '65e2a5f2c9a261eedf22267b40a019df316b0c59532b67fc583965ed788695bf'],
  [81, 'weekly-1', 50,1208,394,294, '562d60e8e3386f860ad96cc10a1a90402dd669b296957d3d68daf2e42acdc259'],
  [81, 'weekly-2', 50,1603,394,294, '562d60e8e3386f860ad96cc10a1a90402dd669b296957d3d68daf2e42acdc259'],
  [81, 'weekly-3', 50,1998,394,294, '562d60e8e3386f860ad96cc10a1a90402dd669b296957d3d68daf2e42acdc259'],
  [1675, 'points-guard', 100,1331,238,238, '7eac02a3d425c6b1a213e4e6921635d005fb2d90be28684b0844e18b5e400b8c'],
  [1675, 'points-etc', 100,1959,238,238, '7eac02a3d425c6b1a213e4e6921635d005fb2d90be28684b0844e18b5e400b8c'],
  [430, 'reward-0', 51,315,525,525, '0a1282992cacd5d1351e736287b02ba32a938275e796e4421b16f08eb8a4de65'],
  [430, 'reward-1', 600,315,525,525, '0a1282992cacd5d1351e736287b02ba32a938275e796e4421b16f08eb8a4de65'],
  [430, 'reward-2', 51,1039,525,525, '0a1282992cacd5d1351e736287b02ba32a938275e796e4421b16f08eb8a4de65'],
  [430, 'reward-3', 600,1039,525,525, '0a1282992cacd5d1351e736287b02ba32a938275e796e4421b16f08eb8a4de65'],
  [430, 'reward-4', 51,1763,525,525, '0a1282992cacd5d1351e736287b02ba32a938275e796e4421b16f08eb8a4de65'],
  [430, 'reward-5', 600,1763,525,525, '0a1282992cacd5d1351e736287b02ba32a938275e796e4421b16f08eb8a4de65'],
  [1778, 'product-ads', 338,1778,225,225, 'bd4112d08afd259940ed1f4238d65f2447a6be7f8d0739b3e2ac6ba6046bdb1c'],
  // E571 keeps the entire V8 between the two strips of live controls.
  [571, 'manual-v8', 0,480,1176,508, 'ff76484c7f0899d61fb0dc60fdab2be453d5a1add64b4a100fa5e821fa2afca4'],
  [571, 'center-v8', 606,1345,492,274, 'ff76484c7f0899d61fb0dc60fdab2be453d5a1add64b4a100fa5e821fa2afca4'],
  [1612, 'boot-key', 74,996,1028,560, '06e148ce9be6b94e5e229e40f2df5e0196077d63c35d3be19e0c3160ae3a6629'],
  [1616, 'boot-storage', 74,1105,1028,572, '9ef6d36dc45c4550c61137ef9de09e4123474b9d18726248c94919901792656b'],
  [1620, 'window-keys', 74,1148,1028,570, '77e97d60ebb4f57ad0ce771ac7f7399b7945d05e6cc431ac669191069f0f5d22'],
  [1622, 'window-panel', 74,1608,1028,558, '66d17a77816ed9873439064a17e2e9cf39fa7f2e5eeca06f1bf5e32ce7c1d65a'],
  [1623, 'window-lock', 74,782,1028,557, '3cd9de1ec61b1f1ada324d688f3e9f9cfbce27a76881da312b6c0898d79a8c7c'],
];
if(!process.argv[2])throw Error('Pass the local HIMA-20261215/r07/screens directory.');
(async()=>{
  const browser=await chromium.launch();
  try {
    const p=await browser.newPage({viewport:{width:1176,height:2480}});
    for (const [id,key,x,y,width,height,hash] of entries) {
      if(process.env.ONLY && !new RegExp(process.env.ONLY).test(key))continue;
      const file=path.resolve(process.argv[2],'E'+id+'.png');
      if (createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==hash)
        throw Error('Unexpected source for '+key);
      await p.goto(pathToFileURL(file).href);
      const ok=await p.evaluate(async()=>{
        const img=document.images[0];
        await img.decode();
        const r=img.getBoundingClientRect();
        return !r.x && !r.y && r.width===1176 && r.height===2480;
      });
      if(!ok)throw Error('Capture requires 1:1 source pixels');
      await p.screenshot({path:path.resolve(__dirname,'../assets/journeys/'+key+'.jpg'),
        type:'jpeg',quality:96,clip:{x,y,width,height}});
    }
  } finally {await browser.close();}
})();
