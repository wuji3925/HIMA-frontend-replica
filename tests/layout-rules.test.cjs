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
assert.equal(layout(600, 520, { safe: true }).mode, 3);
assert.equal(layout(711, 798).feed, 4);
assert.equal(layout(1107, 776, { split: 2 }).mode, 2);
assert.equal(layout(1107, 776, { fold: 'book' }).paneW, 545);
assert.equal(layout(840, 600, { detail: true }).rail, 0);
assert.equal(layout(840, 600).rail, 80);
assert.deepEqual(layout(1200, 900, { os: 'android' }).platform, ['Large', 'Expanded']);
assert.deepEqual(layout(711, 798).platform, ['md', '近方形']);
let count = 0;
for (const [os, models] of Object.entries(devices))
  for (const [model, [, ...poses]] of Object.entries(models)) {
    for (const [, w, h] of poses)
      for (const [width, height] of [
        [w, h],
        [h, w],
      ])
        for (const safe of [false, true]) {
          const r = layout(width, height, { safe, os, model });
          assert.equal(r.content + r.rail + r.left + r.right, width);
          assert.equal(r.top + r.H + r.bottom, height);
          assert(Math.abs(r.column * r.columns + 2 * r.margin + (r.columns - 1) * r.gap - r.content) < 0.001);
          assert(r.feed >= 1 && r.feed <= 5 && r.products >= 1 && r.products <= 4);
          assert(r.feed === 1 || (r.content - 2 * r.margin - (r.feed - 1) * r.gap) / r.feed >= 160);
          count++;
        }
  }
console.log('PASS', count, 'device / orientation / insets combinations plus breakpoints and fold cases');
