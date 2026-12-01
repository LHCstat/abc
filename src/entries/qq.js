'use strict';

const qq = require('../providers/qq');
const { createSinglePlugin } = require('../plugins/createSinglePlugin');

module.exports = createSinglePlugin(qq, {
  platform: 'QQ音乐',
  version: '1.0.0',
  author: 'MusicFree Multi-Platform',
  srcUrl: 'https://raw.githubusercontent.com/LHCstat/abc/main/dist/qq.js',
  description: 'QQ音乐官方公开接口插件，支持搜索、免费音源播放、歌词、专辑与歌单导入。',
  supportedSearchType: ['music', 'album', 'playlist'],
  userVariables: [
    {
      key: 'qq_cookie',
      name: 'QQ音乐 Cookie（可选）',
      hint: '填入 QQ 音乐网页端 Cookie（含 uin 与 qqmusic_key）可授权播放会员歌曲',
    },
  ],
  hints: {
    importPlaylist: ['支持 QQ 音乐歌单链接（如 https://y.qq.com/n/ryqq/playlist/7725086801）'],
  },
});
