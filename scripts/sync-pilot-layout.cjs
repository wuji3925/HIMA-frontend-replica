// Keep CSS usable in the standalone replica without loading the workbench scripts.
const {
  limits: { cards, content, stationMap: m, showroom: s, contact: f, detail: d },
} = require('../layout-rules.js');
const fs = require('node:fs'),
  path = require('node:path');
const [min, ratio, max] = m.list;
const rules = {
  shelf: '@container shelf (min-width:'+(cards.shelf*2+cards.shelfGap)+'px) and (min-height:'+cards.shelfHeight+'px) {',
  spread: '@container (min-width:' + content.spread + 'px) {',
  spacious: '@container (min-width:' + content.width.at(-1) + 'px) {',
  articleLead: '@container (min-width:' + content.width[1] + 'px) {',
  detail: '@container (min-width:' + d.width + 'px) {',
  inlineLookup: '@container (min-width:' + d.width + 'px) and (height < ' + d.inlineLookupHeight + 'px) {',
  single: '@container (width < ' + d.width + 'px) {',
  overlay: '@container (width < ' + m.width + 'px) and (height > ' + m.overlayMinHeight + 'px) {',
  detailMax: 'max-width: ' + d.max + 'px;',
  detailGap: 'gap: ' + d.gap + 'px;',
  singleTrial: '@container trial (width < ' + s.width + 'px) {',
  trial: '@container trial (min-width:' + s.width + 'px) {',
  dual: '@container (min-width:' + s.width + 'px) {',
  scroll: '@container (min-width:' + s.width + 'px) and (height < ' + s.stickyHeight + 'px) {',
  compact: '@container (width < ' + s.width + 'px) and (min-aspect-ratio: ' + s.ratio.join('/') + ') {',
  map: '@container (min-width:' + m.width + 'px) {',
  mapPanel: '@container (min-width:' + m.width + 'px) and (height > ' + m.short + 'px) {',
  mapReserve: '--station-width:clamp(' + min + 'px,' + ratio * 100 + 'cqw,' + max + 'px);',
  columns: 'grid-template-columns: clamp(' + min + 'px, ' + ratio * 100 + '%, ' + max + 'px) minmax(0, 1fr);',
  half: 'height: ' + m.drawer[0] + '%;',
  expanded: 'height: ' + m.drawer[1] + '%;',
  short: '@container (height <= ' + m.short + 'px) and (width < ' + m.width + 'px) {',
  tall: '@container (width < ' + m.width + 'px) and (height > ' + m.short + 'px) {',
  tight: '@container (height <= ' + m.tight + 'px) {',
  narrowTight: '@container (height <= ' + m.tight + 'px) and (width < ' + m.width + 'px) {',
  wideShort: '@container (height <= ' + m.wideShort + 'px) and (width >= ' + m.width + 'px) {',
  tools: '@container (height <= ' + m.short + 'px) {',
  form: 'max-width: ' + f.max + 'px;',
  queryOffset: 'margin-left: clamp(0px,50% - ' + (f.max / 2 + 30) + 'px,50%);',
  financeResult: 'max-width: ' + (f.max - 2 * 24) + 'px;',
};
const seen = new Set();
for (const file of ['journeys.css', 'original.css', 'capture.css', 'fold-layout.css']) {
  const filename = path.join(__dirname, '..', file);
  const css = fs.readFileSync(filename, 'utf8');
  const next = css.replace(/(\/\* @pilot (\w+) \*\/\n[ \t]*).+/g, (_, prefix, key) => {
    if (!Object.hasOwn(rules, key)) throw Error(key);
    seen.add(key);
    return prefix + rules[key];
  });
  if (next !== css) {
    if (process.argv.includes('--check')) throw Error('Run node scripts/sync-pilot-layout.cjs to update ' + file);
    fs.writeFileSync(filename, next);
  }
}
if (seen.size !== Object.keys(rules).length) throw Error('Missing pilot CSS binding');
