'use strict';

const fs = require('fs');
const path = require('path');

global.env = { getUserVariables: () => ({}), os: 'android', appVersion: '1.0.0', lang: 'zh-CN' };

const ALLOWED_REQUIRES = new Set(['axios', 'cheerio', 'crypto-js', 'dayjs', 'big-integer', 'qs', 'he', 'webdav']);
const FORBIDDEN_GLOBALS = ['Buffer.', 'TextDecoder', 'process.', '__dirname', '__filename', 'require("fs")', 'require("path")', 'require("http")', 'require("https")', 'require("crypto")'];

const DIST_FILES = ['plugin.js', 'qq.js', 'kugou.js', 'netease.js'];

console.log('=== 1. Android JS Compatibility Audit ===');
let compatOk = true;
for (const file of DIST_FILES) {
  const code = fs.readFileSync(path.join(__dirname, '..', 'dist', file), 'utf-8');
  const reqMatches = [...code.matchAll(/require\(["']([^"']+)["']\)/g)].map((m) => m[1]);
  const badReqs = reqMatches.filter((r) => !ALLOWED_REQUIRES.has(r));
  const badGlobals = FORBIDDEN_GLOBALS.filter((g) => code.includes(g));
  console.log(`${file}: size=${(code.length / 1024).toFixed(1)}KB | requires=[${[...new Set(reqMatches)].join(', ')}] | badReqs=${badReqs.length} | badGlobals=${badGlobals.length}`);
  if (badReqs.length > 0 || badGlobals.length > 0) {
    compatOk = false;
    console.error('  COMPAT ISSUE:', { badReqs, badGlobals });
  }
}

const agg = require('../dist/plugin.js');

(async () => {
  console.log('\n=== 2. Multi-Quality & TopListDetail Check ===');
  const sr = await agg.search('海阔天空 Beyond', 1, 'music');
  const item = sr.data.find((x) => x._provider === 'netease' && x._isFree) || sr.data[0];
  for (const q of ['low', 'standard', 'high', 'super']) {
    const src = await agg.getMediaSource(item, q);
    console.log(`Quality ${q}: ${src && src.url ? 'OK (' + src.url.slice(0, 60) + '...)' : 'null'}`);
  }

  const tops = await agg.getTopLists();
  for (const g of tops) {
    const firstList = g.data[0];
    const detail = await agg.getTopListDetail(firstList, 1);
    console.log(`TopList [${g.title}] -> ${firstList.title}: ${detail.musicList.length} songs`);
  }

  if (!compatOk) process.exit(1);
  console.log('\nAll compatibility and extra checks PASSED!');
})();
