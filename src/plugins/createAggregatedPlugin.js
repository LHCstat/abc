'use strict';

const { rankCandidates } = require('../core/matcher');
const { MemoryCache } = require('../core/cache');

const fallbackCache = new MemoryCache({ maxEntries: 200, defaultTtlMs: 15 * 60 * 1000 });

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

/**
 * Interleave arrays from multiple providers so top results from each platform
 * appear near the top of aggregated search results.
 */
function interleaveLists(lists) {
  const result = [];
  const maxLen = lists.reduce((m, l) => Math.max(m, l.length), 0);
  for (let i = 0; i < maxLen; i++) {
    for (let p = 0; p < lists.length; p++) {
      if (i < lists[p].length) {
        result.push(lists[p][i]);
      }
    }
  }
  return result;
}

function createAggregatedPlugin(providers, meta) {
  const m = meta || {};
  const providerMap = {};
  for (const p of providers) {
    providerMap[p.name] = p;
  }

  function getProvider(item) {
    if (item && item._provider && providerMap[item._provider]) {
      return providerMap[item._provider];
    }
    return providers[0];
  }

  return {
    platform: m.platform || '多平台聚合音乐',
    version: m.version || '1.0.0',
    author: m.author || 'MusicFree Multi-Platform',
    description:
      m.description ||
      '聚合网易云音乐、酷狗音乐、QQ音乐，支持跨平台搜索、自动音源切换、歌词与歌单导入。',
    srcUrl: m.srcUrl || undefined,
    supportedSearchType: ['music', 'album', 'artist', 'playlist'],
    userVariables: m.userVariables || [
      {
        key: 'netease_cookie',
        name: '网易云 Cookie（可选）',
        hint: '填入包含 MUSIC_U 的 Cookie 可授权播放网易云会员歌曲',
      },
      {
        key: 'qq_cookie',
        name: 'QQ音乐 Cookie（可选）',
        hint: '填入 QQ 音乐网页端 Cookie 可授权播放 QQ 会员歌曲',
      },
    ],
    hints: {
      importPlaylist: [
        '支持网易云音乐歌单链接（music.163.com/playlist?id=...）或纯数字歌单 ID',
        '支持 QQ 音乐歌单链接（y.qq.com/n/ryqq/playlist/...）',
        '支持酷狗音乐歌单链接（kugou.com/.../special/single/...）',
      ],
    },

    async search(query, page, type) {
      const userVars = getUserVars();
      const tasks = providers.map((p) =>
        p.search(query, page, type, userVars).catch(() => ({ isEnd: true, data: [] }))
      );
      const settled = await Promise.all(tasks);
      const lists = settled.map((r) => (r && Array.isArray(r.data) ? r.data : []));
      const isEnd = settled.every((r) => !r || r.isEnd !== false);
      return {
        isEnd,
        data: interleaveLists(lists),
      };
    },

    async getMediaSource(musicItem, quality) {
      const userVars = getUserVars();
      const primary = getProvider(musicItem);

      // 1. Try native provider first
      try {
        const direct = await primary.getMediaSource(musicItem, quality, userVars);
        if (direct && direct.url) {
          return direct;
        }
      } catch (e) {
        // Fall through to cross-platform fallback
      }

      // 2. Check cached cross-platform fallback
      const fbKey = `fb:${musicItem._provider || 'x'}:${musicItem.id}:${quality || 'standard'}`;
      const cachedFb = fallbackCache.get(fbKey);
      if (cachedFb !== undefined) {
        return cachedFb;
      }

      // 3. Search all providers (including primary for alternate free versions) for a matching playable version
      const cleanArtist =
        musicItem.artist && musicItem.artist !== '未知歌手'
          ? String(musicItem.artist).split(/[\/,&、]/)[0].trim()
          : '';
      const searchQuery = cleanArtist ? `${musicItem.title} ${cleanArtist}` : musicItem.title;

      const searchResults = await Promise.all(
        providers.map((p) =>
          p
            .search(searchQuery, 1, 'music', userVars)
            .then((r) => (r && Array.isArray(r.data) ? r.data : []))
            .catch(() => [])
        )
      );

      const allCandidates = [];
      for (const list of searchResults) {
        for (const item of list.slice(0, 15)) {
          if (item._provider === primary.name && String(item.id) === String(musicItem.id)) {
            continue;
          }
          allCandidates.push(item);
        }
      }

      const ranked = rankCandidates(musicItem, allCandidates, 50);

      // Try up to 8 ranked candidates across providers
      for (const cand of ranked.slice(0, 8)) {
        const candProvider = getProvider(cand);
        try {
          const src = await candProvider.getMediaSource(cand, quality, userVars);
          if (src && src.url) {
            fallbackCache.set(fbKey, src, 15 * 60 * 1000);
            return src;
          }
        } catch (e) {
          // try next candidate
        }
      }

      fallbackCache.set(fbKey, null, 60 * 1000);
      return null;
    },

    async getLyric(musicItem) {
      const userVars = getUserVars();
      const primary = getProvider(musicItem);

      if (primary.getLyric) {
        try {
          const lrc = await primary.getLyric(musicItem, userVars);
          if (lrc && lrc.rawLrc) return lrc;
        } catch (e) {
          // fallback below
        }
      }

      const others = providers.filter((p) => p.name !== primary.name && p.getLyric);
      const searchQuery =
        musicItem.artist && musicItem.artist !== '未知歌手'
          ? `${musicItem.title} ${musicItem.artist}`
          : musicItem.title;

      for (const p of others) {
        try {
          const res = await p.search(searchQuery, 1, 'music', userVars);
          const ranked = rankCandidates(musicItem, (res && res.data) || [], 55);
          if (ranked[0]) {
            const lrc = await p.getLyric(ranked[0], userVars);
            if (lrc && lrc.rawLrc) return lrc;
          }
        } catch (e) {
          // try next
        }
      }
      return null;
    },

    async getMusicInfo(musicItem) {
      const userVars = getUserVars();
      const p = getProvider(musicItem);
      if (!p.getMusicInfo) return {};
      return p.getMusicInfo(musicItem, userVars).catch(() => ({}));
    },

    async getAlbumInfo(albumItem, page) {
      const userVars = getUserVars();
      const p = getProvider(albumItem);
      if (!p.getAlbumInfo) return { isEnd: true, musicList: [] };
      return p.getAlbumInfo(albumItem, page, userVars);
    },

    async getArtistWorks(artistItem, page, type) {
      const userVars = getUserVars();
      const p = getProvider(artistItem);
      if (!p.getArtistWorks) return { isEnd: true, data: [] };
      return p.getArtistWorks(artistItem, page, type, userVars);
    },

    async getPlaylistInfo(playlistItem, page) {
      const userVars = getUserVars();
      const p = getProvider(playlistItem);
      if (!p.getPlaylistInfo) return { isEnd: true, musicList: [] };
      return p.getPlaylistInfo(playlistItem, page, userVars);
    },

    async getMusicSheetInfo(playlistItem, page) {
      return this.getPlaylistInfo(playlistItem, page);
    },

    async importPlaylist(urlLike) {
      const userVars = getUserVars();
      for (const p of providers) {
        if (!p.importPlaylist) continue;
        try {
          const list = await p.importPlaylist(urlLike, userVars);
          if (list && list.length > 0) return list;
        } catch (e) {
          // try next provider
        }
      }
      throw new Error('未能识别该歌单链接或歌单为空');
    },

    async importMusicSheet(urlLike) {
      return this.importPlaylist(urlLike);
    },

    async importMusicItem(urlLike) {
      const userVars = getUserVars();
      for (const p of providers) {
        if (!p.importMusicItem) continue;
        try {
          const item = await p.importMusicItem(urlLike, userVars);
          if (item) return item;
        } catch (e) {
          // try next provider
        }
      }
      throw new Error('未能识别该单曲链接');
    },

    async getTopLists() {
      const settled = await Promise.all(
        providers.map((p) => (p.getTopLists ? p.getTopLists().catch(() => []) : Promise.resolve([])))
      );
      const groups = [];
      for (const gList of settled) {
        for (const g of gList) {
          if (g && Array.isArray(g.data) && g.data.length > 0) {
            groups.push(g);
          }
        }
      }
      return groups;
    },

    async getTopListDetail(topListItem, page) {
      const userVars = getUserVars();
      const p = getProvider(topListItem);
      if (!p.getTopListDetail) return { isEnd: true, musicList: [] };
      return p.getTopListDetail(topListItem, page, userVars);
    },
  };
}

module.exports = {
  createAggregatedPlugin,
};
