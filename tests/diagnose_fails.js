'use strict';

const path = require('path');
global.env = { getUserVariables: () => ({}), os: 'android', appVersion: '1.0.0', lang: 'zh-CN' };

const qq = require('../dist/qq.js');
const kugou = require('../dist/kugou.js');
const netease = require('../dist/netease.js');
const { rankCandidates } = require('../src/core/matcher');

const FAILS = [
  { query: '光年之外 邓紫棋', title: '光年之外', artist: '邓紫棋' },
  { query: '成都 赵雷', title: '成都', artist: '赵雷' },
  { query: '光辉岁月 Beyond', title: '光辉岁月', artist: 'Beyond' },
  { query: '夜曲 周杰伦', title: '夜曲', artist: '周杰伦' },
  { query: '乌梅子酱 李荣浩', title: '乌梅子酱', artist: '李荣浩' },
  { query: '罗刹海市 刀郎', title: '罗刹海市', artist: '刀郎' },
  { query: '花妖 刀郎', title: '花妖', artist: '刀郎' },
  { query: '悬溺 葛东琪', title: '悬溺', artist: '葛东琪' },
  { query: '奢香夫人 凤凰传奇', title: '奢香夫人', artist: '凤凰传奇' },
  { query: '山海 草东没有派对', title: '山海', artist: '草东没有派对' },
  { query: '泡沫 邓紫棋', title: '泡沫', artist: '邓紫棋' },
];

(async () => {
  for (const f of FAILS) {
    console.log(`\n=== ${f.query} ===`);
    for (const [name, p] of [['netease', netease], ['kugou', kugou], ['qq', qq]]) {
      const sr = await p.search(f.query, 1, 'music').catch(() => ({ data: [] }));
      const ranked = rankCandidates({ title: f.title, artist: f.artist }, sr.data || [], 50);
      const freeCount = ranked.filter(x => x._isFree).length;
      console.log(`  ${name}: total=${sr.data.length}, matched=${ranked.length}, free=${freeCount}`);
      for (const c of ranked.filter(x => x._isFree).slice(0, 2)) {
        const src = await p.getMediaSource(c, 'standard').catch(() => null);
        console.log(`    FREE cand: ${c.title} - ${c.artist} (${c.duration}s) -> url=${src ? 'YES' : 'NO'}`);
      }
    }
  }
})();
