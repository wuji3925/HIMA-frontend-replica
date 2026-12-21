const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const {art, project, shared, sizeText, summary, markdown} = require('../media-rules.js');
const {devices, hinges, quickSizes} = require('../layout-rules.js');

test('every illustrated component has a reuse unit, fallback, local sample and client mappings',()=>{
  assert.equal(art.length,new Set(art.map(r=>r.id)).size);
  assert.ok(art.length>=22);
  assert.deepEqual(art.filter(r=>r.second).map(r=>r.id),['art.campaign','art.showroom']);
  for (const a of art) {
    assert.match(a.id,/^art\.[a-z-]+$/);
    assert.equal(a.count,a.fit==='none'?0:1);
    assert(a.strategy && a.fallback && a.unit && a.evidence && a.selector);
    assert(sizeText(a));
    if (a.pixels) {
      assert.ok(a.sample);
      assert.ok(fs.statSync(path.join(__dirname,'..',a.sample)).size>0,a.sample);
      for (const k of ['harmony','ios','android']) {
        assert.ok(a.api[k]);
        assert.match(a.sources[k],/^https:\/\/developer\.(huawei|apple|android)\.com\//);
      }
    }
  }
  const doc = markdown({basis:'项目建议',scale:'试验',active:[],catalog:art}).join('\n');
  for (const a of art) assert.ok(doc.includes(a.id) && doc.includes(a.advice));
});
test('contain, cover and asymmetric object-position report source pixels, not page coordinates',()=>{
  const fit=project(1920,1080,360,360,'contain');
  assert.deepEqual(fit.draw,[360,202.5]);
  assert.deepEqual(fit.sourceRect,[0,0,1920,1080]);
  const crop=project(1920,1080,360,360,'cover');
  assert.deepEqual(crop.sourceRect,[420,0,1080,1080]);
  assert.equal(crop.croppedPercent,43.8);
  assert.equal(crop.density,3);
  assert.deepEqual(project(1920,1080,360,360,'cover',[1,0]).sourceRect,[840,0,1080,1080]);
  assert.deepEqual(project(1920,1080,360,360,'cover',[0,1]).sourceRect,[0,0,1080,1080]);
  const landscape=project(1920,1080,480,180,'cover',[0,1]);
  assert.deepEqual(landscape.sourceRect,[0,360,1920,720]);
  assert.deepEqual(shared([crop,fit,landscape]),{rect:[420,360,1080,720],percent:37.5});
  assert.match(summary(crop),/43.8%/);
});
test('malformed or hidden images and distortion are not described as approved',()=>{
  assert.equal(project(0,15,80,80,'contain'),null);
  assert.equal(project(NaN,15,80,80,'contain'),null);
  assert.equal(shared([null]),null);
  assert.equal(project(32,54,300,300,'scale-down').density,1);
  assert.equal(project(12,23,300,200,'fill').stretched,true);
  assert.match(summary(project(12,23,300,200,'fill')),/失真/);
  assert.deepEqual(shared([project(80,80,60,60,'contain')]),{rect:[0,0,80,80],percent:100});
});
test('fold stops use real presets and do not add a fictional middle posture',()=>{
  const profiles=Object.assign({},...Object.values(devices));
  for(const [id,hinge] of Object.entries(hinges)) {
    assert.ok(profiles[id] && hinge.poses.length>=2);
    assert.ok(hinge.poses.every(p=>profiles[id][p+1]));
    assert.equal(new Set(hinge.poses).size,hinge.poses.length);
    if(hinge.portrait!=null) assert.ok(profiles[id][hinge.portrait+1]);
    assert.equal(hinge.axis, id==='purax'?'x':'y');
  }
  assert.deepEqual(hinges.xt.poses,[2,1,0]);
  assert.deepEqual(hinges.tri.poses,[1,0]);
  for (const [os,[narrow,wide]] of Object.entries(quickSizes)) {
    assert.ok(devices[os][narrow] && devices[os][wide] && hinges[wide]);
  }
});

test('one source and one alignment can preserve a selected subject, or request complete display',()=>{
  const {plan,inventory}=require('../media-rules.js');
  const w=1920,h=1080;
  const views=pos=>[project(w,h,360,360,'cover',pos),project(w,h,360,154,'cover',pos)];
  const left=[48,220,620,590];
  const one=plan(views(),left);
  assert.equal(one.solution,'align');
  assert.ok(one.alignment[0]<10);
  assert.equal(one.alignment[1],50);
  assert.equal(plan(views(one.alignment.map(p=>p/100)),left).solution,'keep');
  assert.equal(plan(views(),[0,0,1750,1040]).solution,'contain');
  assert.equal(plan([project(w,h,360,360,'contain')],[0,0,w,h]).solution,'keep');
  assert.deepEqual(plan(views(),null,3).minPixels,[1920,1080]);
  assert.equal(plan(views(),[2000,0,20,20]),null);
  assert.equal(plan([null]),null);
  const {fileBudget,budgetText}=require('../media-rules.js');
  const files=fileBudget(new Map([
    ['art.discover',[{asset:'a'},{asset:'a'},{asset:'b'}]],
    ['art.event',[{asset:'a'},{asset:'c'}]],
    ['art.chrome',[{asset:null}]],
  ]));
  assert.deepEqual(files,{references:5,uniqueFiles:3});
  assert.match(budgetText(files),/5 处图片引用，跨组件去重 3 份/);
  const result=inventory(new Map([['art.discover',[{asset:'a'},{asset:'a'},{asset:'b'}]]]));
  assert.equal(result[0].slots,3);
  assert.equal(result[0].uniqueFiles,2);
  assert.equal(result[0].extraPerPlatform,0);
});

test('reuse one source across real proportions and only fall back where needed',()=>{
  const {reuse,plan}=require('../media-rules.js');
  const slot=(component,w,h)=>({...project(1600,900,w,h,'cover'),component});
  const views=[slot('discover',480,270),slot('discover',640,360),slot('event',360,270),slot('square',300,300)];
  const subject=[55,20,1030,790];
  const result=reuse(views,subject,3);
  assert.equal(result.masters,1);
  assert.equal(result.extraPerPlatform,0);
  assert.deepEqual(result.placements.map(p=>p.decision),['keep','align','contain']);
  assert.deepEqual(result.minPixels,[1920,1080]);
  for(const row of result.placements) {
    const frames=views.filter(v=>v.component===row.id).map(v=>project(...v.source,...v.slot,row.fit,row.align));
    assert.equal(plan(frames,subject).fits,true);
  }
  assert.equal(reuse([],subject),null);
  assert.equal(reuse(views,null),null);
});
