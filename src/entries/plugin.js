'use strict';

const netease = require('../providers/netease');
const kugou = require('../providers/kugou');
const qq = require('../providers/qq');
const { createAggregatedPlugin } = require('../plugins/createAggregatedPlugin');

module.exports = createAggregatedPlugin([netease, kugou, qq], {
  platform: '多平台聚合音乐',
  version: '1.0.0',
  author: 'MusicFree Multi-Platform',
  srcUrl: 'https://raw.githubusercontent.com/LHCstat/abc/main/dist/plugin.js',
  description:
    '聚合网易云音乐、酷狗音乐、QQ音乐，支持跨平台搜索、自动音源切换、歌词、音质选择与歌单导入。',
});
