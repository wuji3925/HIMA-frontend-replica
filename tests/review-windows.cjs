// One list drives both browsers and the release report. Synthetic base/kit canvases
// already have dedicated raw-view, grid and unit tests, so skip duplicate targets.
const {devices, limits} = require('../layout-rules');
const cases = [];
for (const [os, portfolio] of Object.entries(devices)) {
  for (const [model, [, ...poses]] of Object.entries(portfolio)) {
    if (['base','kit'].includes(model)) continue;
    poses.forEach(([,width,height],pose)=>cases.push({os,model,pose,width,height}));
  }
}
// Keep native-aspect presets first. Record rotation separately so it can never
// replace the upright measurements in the recipe handed to design.
for (const c of cases.slice()) {
  if (c.width !== c.height) cases.push({...c, width:c.height, height:c.width, rotated:true});
}
const fold = { os: 'android', model: 'fold7', pose: 0, width: 720, height: 799 };
cases.push(
  { ...fold, fold: 'book' },
  { ...fold, fold: 'table' },
  { ...fold, split: 2 },
  { ...fold, width: 280, height: 480, big: true },
  { os: 'ios', model: 'iphone', pose: 0, width: 844, height: 390, big: true },
  { os: 'harmony', model: 'xt', pose: 0, width: 1107, height: 776, split: 3, big: true },
);
for (const width of [limits.detail.width, limits.contact.max, limits.showroom.width, limits.content.width.at(-1), limits.content.spread])
  for (const d of [-1, 0, 1]) cases.push({ ...fold, width: width + d, edge: width });
// The Android primary rail is outside the content column.
for (const contentEdge of [limits.content.width.at(-1),limits.content.spread])
  for (const d of [-1,0,1]) cases.push({...fold,width:contentEdge+limits.pane.androidRail+d,contentEdge});
module.exports = cases;
