'use strict';

const netease = require('../providers/netease');
const { createSinglePlugin } = require('../plugins/createSinglePlugin');

module.exports = createSinglePlugin(netease, {
  platform: '网易云音乐',
  version: '1.0.0',
  author: 'MusicFree Multi-Platform',
  srcUrl: 'https://raw.githubusercontent.com/LHCstat/abc/main/dist/netease.js',
  description: '网易云音乐官方公开接口插件，支持搜索、免费音源播放、歌词、榜单、歌手专辑与歌单导入。',
  supportedSearchType: ['music', 'album', 'artist', 'playlist'],
  userVariables: [
    {
      key: 'netease_cookie',
      name: '网易云 Cookie（可选）',
      hint: '填入包含 MUSIC_U 的 Cookie 可授权播放会员歌曲',
    },
  ],
  hints: {
    importPlaylist: ['支持网易云歌单链接（music.163.com/playlist?id=...）或纯数字歌单 ID'],
  },
});
