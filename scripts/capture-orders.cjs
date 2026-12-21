// Offline exports of published product, guide and street artwork only. HIMA-20261219 r03 / r04 verified at original size.
// Pass the local package folder. Never publish the input frames.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createHash } = require('node:crypto');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const checksums = {
  "152": "50b03d9bbb5dfe355edd0c5faa0f4393e7fb2af75b720db77dfee7688c450a56",
  "102": "bd42ea99ef819c804ba6bf5cc2a2724f0401c48c70966065fbb562ade73ed6c8",
  "103": "3b93079bfa00e89e57acf9f140950a2c1a4d99a0c83f3ce390e66442c7841de9",
  "163": "f2ff5fa4d71d4a8f974738584ecd578818f0674791f59282f3907d7273a4ff94",
  "164": "cb96664ee5d032ea817b9d4153b2db720af7917e80fe54cd5194bc935b083c79",
  "165": "8a8592a8f2cbe84aaa18da02d2f60b2b4149188caecad154f1f44a4eddfa0619",
  "177": "64b346d2c4a36a0d36368e1d54645eb01267162bb145478b0cf2b3b43ad1d6ef",
  "784": "83a07998c7b33165b97521619a7ff3840eda98a2d5050c4efbc581e1e5770c08",
  "788": "808d1747d7e3bcb6c32fb27cb0d218ec9f1450c2c8a8a0c68caba90548270a01",
  "789": "bb4eb64be7b6b0699fcdda3af64fc44d59772e838f13153bbcc3e570ef8026b3",
  "790": "f753bb1e7b0ced5a52b3397850178eaa6826cad7a6b0e0b2d4e03c1ab2303851",
  "791": "22cd5c5ddd842e1666d74965a0de92c053ba359d83eeeb3bce1f037cdeca4561",
  "792": "5406ee0a1aca7a2d83db5c1126a7fcd849f67e15198992a7b1b1617528032bfa",
  "794": "d516bba67648021d594ad027b54949a11513ea083207e32ac279f2d252a00787",
  "795": "c328e800d2366cb0e461f52bb9bb7718f70c105f65e1db858e1c80ce924c7a72"
};
const vehicles = [
  [784,'v8max',530], [784,'v8ultra',1183], [784,'newm8',1796],
  [788,'h5',331], [788,'rx',984], [788,'h5max',1637], [788,'m6ice',2290],
  [789,'m6',648],
  [790,'h5green',946], [790,'r7',1599], [790,'s9tblue',2252],
  [791,'z7t',585], [791,'s9t',1238],
  [792,'z7tultra',921], [792,'m9',1534], [792,'z7tmax',2147], [177,'v9',2103],
  [794,'m8',551], [794,'s9',1204],
];
const rects = [
  // Same public street scene used by profile and My posts. Exclude UI
  // around the actual photo, including the old right-hand card margin.
  [152,'street-photo',50,1617,807,605],
  // The second Mate 80 listing shares the same photograph with the first.
  [163,'nova15u',88,489,225,225], [163,'blanket',88,1210,225,225], [163,'nova15p',88,1931,225,225],
  [164,'rope',88,623,225,225], [164,'mate80',88,1344,225,225], [165,'scent',88,1748,225,225],
  // D19-E102 and D19-E103 overlap only a partial fourth cover. Do not invent it.
  ...[1208,1603,1998].map((y,i)=>[102,'guide-'+(i+1),50,y,394,294]),
  ...[444,839,1234,1629,2024].map((y,i)=>[103,'guide-'+(i+5),50,y,394,294]),
  ...vehicles.map(([id,key,y])=>[id,key,126,y,312,156]),
  [795,'trunk',50,1239,406,406], [795,'mate',482,1239,406,406],
];
if (!process.argv[2]) throw Error('Missing HIMA-20261219 folder');
const base=path.resolve(process.argv[2]);
const files=['r03','r04'].flatMap(build=>{
  const folder=path.join(base,build,'screenshots');
  return fs.readdirSync(folder,{recursive:true}).map(f=>path.join(folder,f));
});
(async()=>{
  const browser=await chromium.launch();
  try {
    const p=await browser.newPage({viewport:{width:1176,height:2480}});
    let last;
    for(const [id,key,x,y,width,height] of rects){
      if(process.env.ONLY && !new RegExp(process.env.ONLY).test(key))continue;
      if(id!==last) {
        const file=files.find(f=>f.endsWith('_E'+id+'.png'));
        if (createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==checksums[id])
          throw Error('Unexpected source for '+key);
        await p.goto(pathToFileURL(file).href);
        const ok=await p.evaluate(async()=>{
          const img=document.images[0];
          await img.decode();
          const r=img.getBoundingClientRect();
          return !r.x && !r.y && r.width===1176 && r.height===2480;
        });
        if(!ok)throw Error('Capture requires 1:1 source pixels');
        last=id;
      }
      await p.screenshot({path:path.resolve(__dirname,'../assets/journeys/'+(key.startsWith('guide-')||id===152?'':'order-')+key+'.jpg'),
        type:'jpeg',quality:96,clip:{x,y,width,height}});
    }
  } finally {await browser.close();}
})();
