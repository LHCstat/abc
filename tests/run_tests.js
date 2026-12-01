'use strict';

const fs = require('fs');
const path = require('path');
const axios = require('axios');

// Simulate Android MusicFree global env
global.env = {
  getUserVariables: () => ({}),
  os: 'android',
  appVersion: '1.0.0',
  lang: 'zh-CN',
};

const aggPlugin = require('../dist/plugin.js');
const qqPlugin = require('../dist/qq.js');
const kugouPlugin = require('../dist/kugou.js');
const neteasePlugin = require('../dist/netease.js');
const { scoreCandidate } = require('../src/core/matcher');

const TEST_SONGS = [
  // 1. 华语流行歌曲 (12)
  { query: '演员 薛之谦', title: '演员', artist: '薛之谦', category: '华语流行' },
  { query: '光年之外 邓紫棋', title: '光年之外', artist: '邓紫棋', category: '华语流行' },
  { query: '起风了 买辣椒也用券', title: '起风了', artist: '买辣椒也用券', category: '华语流行' },
  { query: '体面 于文文', title: '体面', artist: '于文文', category: '华语流行' },
  { query: '成都 赵雷', title: '成都', artist: '赵雷', category: '华语流行' },
  { query: '消愁 毛不易', title: '消愁', artist: '毛不易', category: '华语流行' },
  { query: '年少有为 李荣浩', title: '年少有为', artist: '李荣浩', category: '华语流行' },
  { query: '小幸运 田馥甄', title: '小幸运', artist: '田馥甄', category: '华语流行' },
  { query: '追光者 岑宁儿', title: '追光者', artist: '岑宁儿', category: '华语流行' },
  { query: '后来 刘若英', title: '后来', artist: '刘若英', category: '华语流行' },
  { query: '大鱼 周深', title: '大鱼', artist: '周深', category: '华语流行' },
  { query: '十年 陈奕迅', title: '十年', artist: '陈奕迅', category: '华语流行' },

  // 2. 经典老歌 (10)
  { query: '海阔天空 Beyond', title: '海阔天空', artist: 'Beyond', category: '经典老歌' },
  { query: '千千阙歌 陈慧娴', title: '千千阙歌', artist: '陈慧娴', category: '经典老歌' },
  { query: '红豆 王菲', title: '红豆', artist: '王菲', category: '经典老歌' },
  { query: '月亮代表我的心 邓丽君', title: '月亮代表我的心', artist: '邓丽君', category: '经典老歌' },
  { query: '朋友 周华健', title: '朋友', artist: '周华健', category: '经典老歌' },
  { query: '吻别 张学友', title: '吻别', artist: '张学友', category: '经典老歌' },
  { query: '光辉岁月 Beyond', title: '光辉岁月', artist: 'Beyond', category: '经典老歌' },
  { query: '夜曲 周杰伦', title: '夜曲', artist: '周杰伦', category: '经典老歌' },
  { query: '那些年 胡夏', title: '那些年', artist: '胡夏', category: '经典老歌' },
  { query: '童年 罗大佑', title: '童年', artist: '罗大佑', category: '经典老歌' },

  // 3. 热门新歌 (10)
  { query: '孤勇者 陈奕迅', title: '孤勇者', artist: '陈奕迅', category: '热门新歌' },
  { query: '乌梅子酱 李荣浩', title: '乌梅子酱', artist: '李荣浩', category: '热门新歌' },
  { query: '罗刹海市 刀郎', title: '罗刹海市', artist: '刀郎', category: '热门新歌' },
  { query: '花妖 刀郎', title: '花妖', artist: '刀郎', category: '热门新歌' },
  { query: '悬溺 葛东琪', title: '悬溺', artist: '葛东琪', category: '热门新歌' },
  { query: '想某人 王优秀', title: '想某人', artist: '王优秀', category: '热门新歌' },
  { query: '奢香夫人 凤凰传奇', title: '奢香夫人', artist: '凤凰传奇', category: '热门新歌' },
  { query: '若把你 刘瑾睿', title: '若把你', artist: '刘瑾睿', category: '热门新歌' },
  { query: '兰亭序 周杰伦', title: '兰亭序', artist: '周杰伦', category: '热门新歌' },
  { query: '如愿 王菲', title: '如愿', artist: '王菲', category: '热门新歌' },

  // 4. 小众歌曲 (8)
  { query: '山海 草东没有派对', title: '山海', artist: '草东没有派对', category: '小众歌曲' },
  { query: '大风吹 草东没有派对', title: '大风吹', artist: '草东没有派对', category: '小众歌曲' },
  { query: '杀死那个石家庄人 万能青年旅店', title: '杀死那个石家庄人', artist: '万能青年旅店', category: '小众歌曲' },
  { query: '春风十里 鹿先森乐队', title: '春风十里', artist: '鹿先森乐队', category: '小众歌曲' },
  { query: '米店 张玮玮', title: '米店', artist: '张玮玮', category: '小众歌曲' },
  { query: '莉莉安 宋冬野', title: '莉莉安', artist: '宋冬野', category: '小众歌曲' },
  { query: '理想三旬 陈鸿宇', title: '理想三旬', artist: '陈鸿宇', category: '小众歌曲' },
  { query: '我记得 赵雷', title: '我记得', artist: '赵雷', category: '小众歌曲' },

  // 5. 平台独家/特色收录歌曲 (6)
  { query: '晴天 周杰伦', title: '晴天', artist: '周杰伦', category: '平台独家' },
  { query: '七里香 周杰伦', title: '七里香', artist: '周杰伦', category: '平台独家' },
  { query: '稻香 周杰伦', title: '稻香', artist: '周杰伦', category: '平台独家' },
  { query: '富士山下 陈奕迅', title: '富士山下', artist: '陈奕迅', category: '平台独家' },
  { query: '突然好想你 五月天', title: '突然好想你', artist: '五月天', category: '平台独家' },
  { query: '天后 陈势安', title: '天后', artist: '陈势安', category: '平台独家' },

  // 6. 会员/付费歌曲 (6)
  { query: '告白气球 周杰伦', title: '告白气球', artist: '周杰伦', category: '会员付费' },
  { query: '泡沫 邓紫棋', title: '泡沫', artist: '邓紫棋', category: '会员付费' },
  { query: '慢慢喜欢你 莫文蔚', title: '慢慢喜欢你', artist: '莫文蔚', category: '会员付费' },
  { query: '说散就散 JC', title: '说散就散', artist: 'JC', category: '会员付费' },
  { query: '平凡之路 朴树', title: '平凡之路', artist: '朴树', category: '会员付费' },
  { query: '水星记 郭顶', title: '水星记', artist: '郭顶', category: '会员付费' },
];

async function verifyAudioUrl(url, headers, expectedDuration) {
  if (!url) return { ok: false, reason: 'empty_url' };
  try {
    const reqHeaders = Object.assign(
      { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      headers || {}
    );
    let res;
    try {
      res = await axios.head(url, { headers: reqHeaders, timeout: 8000, maxRedirects: 5 });
    } catch (e) {
      res = await axios.get(url, {
        headers: Object.assign({}, reqHeaders, { Range: 'bytes=0-1023' }),
        timeout: 8000,
        maxRedirects: 5,
        responseType: 'arraybuffer',
      });
    }
    const status = res.status;
    const ct = String(res.headers['content-type'] || '');
    let len = Number(res.headers['content-length'] || 0);
    if (res.headers['content-range']) {
      const m = String(res.headers['content-range']).match(/\/(\d+)/);
      if (m) len = Number(m[1]);
    }
    const isAudioType =
      ct.includes('audio') ||
      ct.includes('octet-stream') ||
      ct.includes('mp4') ||
      ct.includes('mpeg') ||
      ct.includes('flac') ||
      ct === '';
    // Check if full track vs preview: >90s song should be >= 650KB
    const isFull = expectedDuration > 90 ? len >= 650000 : len >= 100000;
    return {
      ok: (status === 200 || status === 206) && isAudioType && isFull,
      status,
      contentType: ct,
      contentLength: len,
      isFull,
      reason: !isAudioType ? 'bad_content_type' : !isFull ? 'too_small_preview' : 'ok',
    };
  } catch (err) {
    return { ok: false, reason: err.message };
  }
}

async function run() {
  console.log(`Starting 52-song verification test suite...`);
  const results = [];
  const platformStats = {
    qq: { searchOk: 0, searchTotal: 0, playOk: 0, playTotal: 0, lrcOk: 0, lrcTotal: 0 },
    kugou: { searchOk: 0, searchTotal: 0, playOk: 0, playTotal: 0, lrcOk: 0, lrcTotal: 0 },
    netease: { searchOk: 0, searchTotal: 0, playOk: 0, playTotal: 0, lrcOk: 0, lrcTotal: 0 },
  };

  for (let i = 0; i < TEST_SONGS.length; i++) {
    const song = TEST_SONGS[i];
    const t0 = Date.now();
    const record = {
      index: i + 1,
      query: song.query,
      category: song.category,
      searchOk: false,
      matchedAccurate: false,
      playOk: false,
      playProvider: null,
      playSize: 0,
      playReason: '',
      lyricOk: false,
      latencyMs: 0,
    };

    try {
      const sr = await aggPlugin.search(song.query, 1, 'music');
      const list = (sr && sr.data) || [];
      record.searchOk = list.length > 0;

      if (list.length > 0) {
        const bestMatch = list
          .map((item) => ({ item, score: scoreCandidate({ title: song.title, artist: song.artist }, item) }))
          .sort((a, b) => b.score - a.score)[0];

        record.matchedAccurate = bestMatch.score >= 50;
        const targetItem = bestMatch.item;

        // Test aggregated playback (with cross-platform fallback)
        const src = await aggPlugin.getMediaSource(targetItem, 'standard');
        if (src && src.url) {
          const check = await verifyAudioUrl(src.url, src.headers, targetItem.duration || 180);
          record.playOk = check.ok;
          record.playSize = check.contentLength || 0;
          record.playReason = check.reason;
          record.playProvider = src.url.includes('kugou') ? 'kugou' : src.url.includes('126.net') ? 'netease' : src.url.includes('qqmusic') ? 'qq' : 'other';
        } else {
          record.playReason = 'no_playable_source';
        }

        // Test lyric
        const lrc = await aggPlugin.getLyric(targetItem).catch(() => null);
        record.lyricOk = Boolean(lrc && lrc.rawLrc && /\[\d{2}:\d{2}/.test(lrc.rawLrc));
      }
    } catch (e) {
      record.playReason = 'error: ' + e.message;
    }

    record.latencyMs = Date.now() - t0;
    results.push(record);

    // Sample per-platform health on every 3rd song to keep test fast & thorough
    if (i % 3 === 0) {
      for (const [pname, pmod] of [
        ['qq', qqPlugin],
        ['kugou', kugouPlugin],
        ['netease', neteasePlugin],
      ]) {
        platformStats[pname].searchTotal++;
        try {
          const ps = await pmod.search(song.query, 1, 'music');
          if (ps && ps.data && ps.data.length > 0) {
            platformStats[pname].searchOk++;
            const first = ps.data[0];
            platformStats[pname].playTotal++;
            const psrc = await pmod.getMediaSource(first, 'standard').catch(() => null);
            if (psrc && psrc.url) {
              const pcheck = await verifyAudioUrl(psrc.url, psrc.headers, first.duration || 180);
              if (pcheck.ok) platformStats[pname].playOk++;
            }
            platformStats[pname].lrcTotal++;
            const plrc = await pmod.getLyric(first).catch(() => null);
            if (plrc && plrc.rawLrc) platformStats[pname].lrcOk++;
          }
        } catch (e) {
          // ignore
        }
      }
    }

    const mark = record.playOk ? 'PASS' : 'FAIL';
    console.log(
      `[${String(i + 1).padStart(2, '0')}/${TEST_SONGS.length}] ${mark} | ${song.category} | ${song.query} | src=${record.playProvider || '-'} | size=${Math.round(record.playSize / 1024)}KB | lrc=${record.lyricOk} | ${record.latencyMs}ms | ${record.playReason}`
    );
  }

  // Test playlists & top lists
  console.log('\n=== Testing Playlist Import & TopLists ===');
  const extras = {};
  try {
    const nePl = await aggPlugin.importPlaylist('https://music.163.com/playlist?id=3778678');
    extras.neteaseImportCount = nePl.length;
  } catch (e) { extras.neteaseImportErr = e.message; }
  try {
    const qqPl = await aggPlugin.importPlaylist('https://y.qq.com/n/ryqq/playlist/7725086801');
    extras.qqImportCount = qqPl.length;
  } catch (e) { extras.qqImportErr = e.message; }
  try {
    const kgPl = await aggPlugin.importPlaylist('https://www.kugou.com/yy/special/single/5993026.html');
    extras.kugouImportCount = kgPl.length;
  } catch (e) { extras.kugouImportErr = e.message; }
  try {
    const tops = await aggPlugin.getTopLists();
    extras.topGroups = tops.map((g) => `${g.title}(${g.data.length})`);
  } catch (e) { extras.topErr = e.message; }
  console.log('Extras:', JSON.stringify(extras));

  const total = results.length;
  const summary = {
    total,
    searchSuccessRate: ((results.filter((r) => r.searchOk).length / total) * 100).toFixed(1) + '%',
    matchAccuracyRate: ((results.filter((r) => r.matchedAccurate).length / total) * 100).toFixed(1) + '%',
    fullPlaySuccessRate: ((results.filter((r) => r.playOk).length / total) * 100).toFixed(1) + '%',
    lyricSuccessRate: ((results.filter((r) => r.lyricOk).length / total) * 100).toFixed(1) + '%',
    avgLatencyMs: Math.round(results.reduce((s, r) => s + r.latencyMs, 0) / total),
    platformStats,
    extras,
  };
  console.log('\n=== SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));

  fs.writeFileSync(
    path.join(__dirname, 'test_results.json'),
    JSON.stringify({ summary, results }, null, 2),
    'utf-8'
  );
}

run().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
