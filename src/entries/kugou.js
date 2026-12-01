'use strict';

const kugou = require('../providers/kugou');
const { createSinglePlugin } = require('../plugins/createSinglePlugin');

module.exports = createSinglePlugin(kugou, {
  platform: '酷狗音乐',
  version: '1.0.0',
  author: 'MusicFree Multi-Platform',
  srcUrl: 'https://raw.githubusercontent.com/LHCstat/abc/main/dist/kugou.js',
  description: '酷狗音乐官方公开接口插件，支持搜索、多音质播放、歌词、歌手专辑与歌单导入。',
  supportedSearchType: ['music', 'album', 'artist', 'playlist'],
  hints: {
    importPlaylist: ['支持酷狗歌单链接（包含 special/single/ID 或 specialid=ID）'],
  },
});
