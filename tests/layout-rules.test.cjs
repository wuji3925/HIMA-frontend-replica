const assert = require('node:assert/strict');
const { resolve, devices } = require('../layout-rules.js');
const layout = (width, height = 840, extra = {}) =>
  resolve({ width, height, os: 'harmony', split: 1, fold: 'none', safe: false, ...extra });
for (const [w, h, mode] of [
  [319, 700, 0],
  [320, 700, 1],
  [419, 700, 1],
  [420, 700, 2],
  [599, 400, 2],
  [600, 479, 3],
  [600, 480, 4],
  [839, 600, 4],
  [840, 479, 3],
  [840, 480, 5],
]) {
  assert.equal(layout(w, h).mode, mode);
}
for (const width of [599,600,601]) for (const height of [319,320,321]) {
  const pane = layout(width,height);
  assert.equal(pane.shortPane, width < 600 && height < 320);
  if (pane.shortPane) assert.equal(pane.products,1);
}
assert.equal(layout(600, 520, { safe: true }).mode, 3);
assert.equal(layout(711, 798).feed, 3);
assert.equal(layout(1107, 776, { split: 2 }).mode, 2);
assert.equal(layout(1107, 776, { fold: 'book' }).paneW, 545);
assert.equal(layout(840, 600, { detail: true }).rail, 0);
assert.equal(layout(840, 600).rail, 0);
assert.equal(layout(840, 600, { os: 'android' }).rail, 80);
assert.equal(layout(1107, 776, { model: 'xt' }).navWidth, 328);
for (const [width, cols, margin, gap] of [
  [372, 4, 16, 8],
  [600, 8, 24, 12],
  [839, 8, 24, 12],
  [840, 12, 32, 16],
  [1107, 12, 32, 16],
]) {
  const r = layout(width);
  assert.deepEqual([r.columns, r.margin, r.gap], [cols, margin, gap]);
}
for (const [model, pose, w, h, x, y] of [
  ['xt', 0, 1107, 776, 1108, 776],
  ['x5', 0, 711, 798, 712, 798],
  ['x5', 1, 345, 801, 346, 802],
  ['purax', 0, 440, 707, 440, 706],
  ['xmax', 0, 939, 664, 940, 665],
  ['xmax', 2, 459, 672, 460, 672],
]) {
  assert.deepEqual(layout(w, h, { model, pose }).device.logical, [w, h]);
  assert.deepEqual(layout(y, x, { model, pose, basis: 'design' }).device.logical, [y, x]);
}
for (const [model, pose, width, height, axis] of [
  ['duo', 0, 951, 669, 'right'],
  ['duo', 0, 669, 951, 'none'],
  ['duo', 1, 466, 678, 'right'],
  ['duo', 1, 678, 466, 'right'],
  ['pro', 0, 956, 440, 'none'],
  ['iphone', 0, 852, 393, 'none'],
  ['se', 0, 667, 375, 'none'],
]) {
  const r = layout(width, height, { os: 'ios', model, pose, safe: true });
  assert.equal(r.rail, 0);
  assert.equal(r.axis, axis);
  assert.deepEqual(
    r.device.pixels.map((n) => n / r.device.scale),
    [width, height],
  );
}
assert.equal(layout(951, 669, { os: 'ios', model: 'duo', split: 2 }).axis, 'left');
assert.deepEqual(layout(1200, 900, { os: 'android' }).platform, ['Large', 'Expanded']);
assert.deepEqual(layout(711, 798).platform, ['md', 'md']);
assert.deepEqual(layout(360, 792, { model: 'kit', safe: true }).device.logical, [360, 792]);
assert.deepEqual(layout(740, 834, { model: 'kit', pose: 1, safe: true }).device.logical, [740, 834]);
assert.deepEqual(layout(402, 874, { os: 'ios', model: 'p18', safe: true }).tabSize, [346, 62]);
assert.deepEqual(layout(678, 466, { os: 'ios', model: 'duo', pose: 1, safe: true }).tabSize, [48, 260]);
for (const [model, pose, w, h, px, py] of [
  ['tri', 0, 1080, 792, 2160, 1584], ['tri', 1, 360, 840, 1080, 2520],
  ['fold7', 0, 720, 799, 1968, 2184], ['fold7', 1, 360, 840, 1080, 2520],
]) {
  const opts = { os: 'android', model, pose };
  const r = layout(w, h, opts);
  assert.deepEqual(r.device.pixels, [px, py]);
  assert.deepEqual(layout(h, w, opts).device.pixels, [py, px]);
  assert.match(r.device.panelSource, /samsung\.com/);
  assert.equal(r.device.sizeKind, '项目示例');
  assert.equal(r.presetSource, '工程示例');
  assert.deepEqual(r.platform, layout(w, h, { os: 'android' }).platform);
}
let count = 0;
for (const [os, models] of Object.entries(devices))
  for (const [model, [, ...poses]] of Object.entries(models)) {
    for (const [pose, [, w, h]] of poses.entries())
      for (const [width, height] of [
        [w, h],
        [h, w],
      ])
        for (const safe of [false, true]) {
          const r = layout(width, height, { safe, os, model, pose });
          assert.equal(r.content + r.rail + r.left + r.right, width);
          assert.equal(r.top + r.H + r.bottom, height);
          assert(Math.abs(r.column * r.columns + 2 * r.margin + (r.columns - 1) * r.gap - r.content) < 0.001);
          assert(r.feed >= 1 && r.feed <= 5 && r.products >= 1 && r.products <= 4);
          assert(r.feedInset<=r.margin&&r.feedInset>=8);
          if(r.feedInset<r.margin)assert.equal(r.feed,2);
          assert(r.feed === 1 || (r.content - 2 * r.feedInset - (r.feed - 1) * r.gap) / r.feed >= 160);
          count++;
        }
  }
console.log('PASS', count, 'device / orientation / insets combinations plus breakpoints and fold cases');
