// Both the test server and a designer's preview can be reading the
// generated JS while a release report is refreshed. Never truncate a live file.
const fs = require('node:fs');
const {randomUUID} = require('node:crypto');

module.exports = function writeReport(target, contents) {
  const temp = target + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, contents, {encoding: 'utf8', flag: 'wx'});
    fs.renameSync(temp, target);
  } finally {
    fs.rmSync(temp, {force: true});
  }
};
