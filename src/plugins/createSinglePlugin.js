'use strict';

function getUserVars() {
  try {
    if (typeof env !== 'undefined' && env && typeof env.getUserVariables === 'function') {
      return env.getUserVariables() || {};
    }
  } catch (e) {
    // ignore
  }
  return {};
}

function createSinglePlugin(provider, meta) {
  const m = meta || {};
  return {
    platform: m.platform || provider.platformName,
    version: m.version || '1.0.0',
    author: m.author || 'MusicFree Multi-Platform',
    description: m.description || `${provider.platformName}官方公开接口插件`,
    srcUrl: m.srcUrl || undefined,
    supportedSearchType: m.supportedSearchType || ['music', 'album', 'artist', 'playlist'],
    userVariables: m.userVariables || undefined,
    hints: m.hints || undefined,

    async search(query, page, type) {
      return provider.search(query, page, type, getUserVars());
    },

    async getMediaSource(musicItem, quality) {
      return provider.getMediaSource(musicItem, quality, getUserVars());
    },

    async getLyric(musicItem) {
      if (!provider.getLyric) return null;
      return provider.getLyric(musicItem, getUserVars());
    },

    async getMusicInfo(musicItem) {
      if (!provider.getMusicInfo) return {};
      return provider.getMusicInfo(musicItem, getUserVars());
    },

    async getAlbumInfo(albumItem, page) {
      if (!provider.getAlbumInfo) return { isEnd: true, musicList: [] };
      return provider.getAlbumInfo(albumItem, page, getUserVars());
    },

    async getArtistWorks(artistItem, page, type) {
      if (!provider.getArtistWorks) return { isEnd: true, data: [] };
      return provider.getArtistWorks(artistItem, page, type, getUserVars());
    },

    async getPlaylistInfo(playlistItem, page) {
      if (!provider.getPlaylistInfo) return { isEnd: true, musicList: [] };
      return provider.getPlaylistInfo(playlistItem, page, getUserVars());
    },

    async getMusicSheetInfo(playlistItem, page) {
      if (!provider.getPlaylistInfo) return { isEnd: true, musicList: [] };
      return provider.getPlaylistInfo(playlistItem, page, getUserVars());
    },

    async importPlaylist(urlLike) {
      if (!provider.importPlaylist) throw new Error('暂不支持导入歌单');
      const res = await provider.importPlaylist(urlLike, getUserVars());
      if (!res || res.length === 0) throw new Error('未能解析该歌单链接或歌单为空');
      return res;
    },

    async importMusicSheet(urlLike) {
      return this.importPlaylist(urlLike);
    },

    async importMusicItem(urlLike) {
      if (!provider.importMusicItem) throw new Error('暂不支持导入单曲');
      const res = await provider.importMusicItem(urlLike, getUserVars());
      if (!res) throw new Error('未能解析该单曲链接');
      return res;
    },

    async getTopLists() {
      if (!provider.getTopLists) return [];
      return provider.getTopLists();
    },

    async getTopListDetail(topListItem, page) {
      if (!provider.getTopListDetail) return { isEnd: true, musicList: [] };
      return provider.getTopListDetail(topListItem, page, getUserVars());
    },
  };
}

module.exports = {
  createSinglePlugin,
};
