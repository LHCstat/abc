"use strict";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// src/core/http.js
var require_http = __commonJS({
  "src/core/http.js"(exports2, module2) {
    "use strict";
    var axios = require("axios");
    var DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
    function sleep(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }
    async function request(config, options) {
      const opts = options || {};
      const retries = typeof opts.retries === "number" ? opts.retries : 1;
      const retryDelayMs = typeof opts.retryDelayMs === "number" ? opts.retryDelayMs : 250;
      const timeout = config.timeout || 8e3;
      const headers = Object.assign(
        {
          "User-Agent": DEFAULT_UA
        },
        config.headers || {}
      );
      const finalConfig = Object.assign({}, config, {
        timeout,
        headers
      });
      let lastErr = null;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const res = await axios(finalConfig);
          return res;
        } catch (err) {
          lastErr = err;
          const status = err && err.response ? err.response.status : 0;
          const isRetryable = !status || status >= 500 || status === 429;
          if (!isRetryable || attempt >= retries) {
            break;
          }
          await sleep(retryDelayMs * (attempt + 1));
        }
      }
      throw lastErr;
    }
    function normalizeUrl(url) {
      if (!url || typeof url !== "string") return "";
      const trimmed = url.trim();
      if (trimmed.startsWith("//")) {
        return "https:" + trimmed;
      }
      return trimmed;
    }
    module2.exports = {
      DEFAULT_UA,
      request,
      normalizeUrl
    };
  }
});

// src/core/cache.js
var require_cache = __commonJS({
  "src/core/cache.js"(exports2, module2) {
    "use strict";
    var MemoryCache = class {
      constructor(options) {
        const opts = options || {};
        this.maxEntries = opts.maxEntries || 300;
        this.defaultTtlMs = opts.defaultTtlMs || 5 * 60 * 1e3;
        this.store = /* @__PURE__ */ new Map();
      }
      get(key) {
        const entry = this.store.get(key);
        if (!entry) return void 0;
        if (entry.expiresAt > 0 && Date.now() > entry.expiresAt) {
          this.store.delete(key);
          return void 0;
        }
        return entry.value;
      }
      set(key, value, ttlMs) {
        if (this.store.size >= this.maxEntries) {
          const oldestKey = this.store.keys().next().value;
          if (oldestKey !== void 0) {
            this.store.delete(oldestKey);
          }
        }
        const ttl = ttlMs === void 0 ? this.defaultTtlMs : ttlMs;
        this.store.set(key, {
          value,
          expiresAt: ttl > 0 ? Date.now() + ttl : 0
        });
      }
      has(key) {
        return this.get(key) !== void 0;
      }
      clear() {
        this.store.clear();
      }
    };
    module2.exports = {
      MemoryCache
    };
  }
});

// src/providers/netease.js
var require_netease = __commonJS({
  "src/providers/netease.js"(exports2, module2) {
    "use strict";
    var qs = require("qs");
    var { request, normalizeUrl } = require_http();
    var { MemoryCache } = require_cache();
    var cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1e3 });
    var REFERER = "https://music.163.com/";
    function getCookie(userVars) {
      if (userVars && userVars.netease_cookie && String(userVars.netease_cookie).trim()) {
        return String(userVars.netease_cookie).trim();
      }
      return "os=pc; appver=2.9.7";
    }
    function mapSong(s) {
      if (!s) return null;
      const artists = s.ar || s.artists || [];
      const albumObj = s.al || s.album || {};
      const fee = typeof s.fee === "number" ? s.fee : s.privilege ? s.privilege.fee : 0;
      return {
        id: String(s.id),
        title: s.name || "\u672A\u77E5\u6B4C\u66F2",
        artist: artists.map((a) => a.name).filter(Boolean).join(" / ") || "\u672A\u77E5\u6B4C\u624B",
        album: albumObj.name || "",
        artwork: normalizeUrl(albumObj.picUrl || ""),
        duration: Math.floor((s.dt || s.duration || 0) / 1e3),
        qualities: {
          low: {},
          standard: {},
          high: {},
          super: {}
        },
        _provider: "netease",
        _fee: fee,
        _isFree: fee === 0 || fee === 8
      };
    }
    function mapAlbum(a) {
      if (!a) return null;
      const artists = a.artists || (a.artist ? [a.artist] : []);
      return {
        id: String(a.id),
        title: a.name || "\u672A\u77E5\u4E13\u8F91",
        artist: artists.map((x) => x.name).filter(Boolean).join(" / ") || "\u672A\u77E5\u6B4C\u624B",
        artwork: normalizeUrl(a.picUrl || ""),
        description: a.description || "",
        date: a.publishTime ? new Date(a.publishTime).toISOString().slice(0, 10) : "",
        worksNum: a.size || 0,
        _provider: "netease"
      };
    }
    function mapArtist(ar) {
      if (!ar) return null;
      return {
        id: String(ar.id),
        name: ar.name || "\u672A\u77E5\u6B4C\u624B",
        avatar: normalizeUrl(ar.picUrl || ar.img1v1Url || ""),
        worksNum: ar.musicSize || 0,
        _provider: "netease"
      };
    }
    function mapPlaylist(p) {
      if (!p) return null;
      return {
        id: String(p.id),
        title: p.name || "\u672A\u77E5\u6B4C\u5355",
        artist: p.creator ? p.creator.nickname || "" : "",
        artwork: normalizeUrl(p.coverImgUrl || ""),
        description: p.description || "",
        worksNum: p.trackCount || 0,
        playCount: p.playCount || 0,
        _provider: "netease"
      };
    }
    async function search(query, page, type, userVars) {
      const pageSize = 20;
      const offset = (Math.max(1, page || 1) - 1) * pageSize;
      const typeMap = {
        music: 1,
        album: 10,
        artist: 100,
        playlist: 1e3,
        sheet: 1e3
      };
      const neType = typeMap[type];
      if (!neType) return { isEnd: true, data: [] };
      const cacheKey = `ne:search:${type}:${page}:${query}`;
      const cached = cache.get(cacheKey);
      if (cached) return cached;
      const res = await request({
        method: "POST",
        url: "https://music.163.com/api/cloudsearch/pc",
        data: qs.stringify({
          s: query,
          type: neType,
          offset,
          limit: pageSize,
          total: true
        }),
        headers: {
          Referer: REFERER,
          "Content-Type": "application/x-www-form-urlencoded",
          Cookie: getCookie(userVars)
        }
      });
      const result = res.data && res.data.result || {};
      let data = [];
      let total = 0;
      if (type === "music") {
        data = (result.songs || []).map(mapSong).filter(Boolean);
        total = result.songCount || 0;
      } else if (type === "album") {
        data = (result.albums || []).map(mapAlbum).filter(Boolean);
        total = result.albumCount || 0;
      } else if (type === "artist") {
        data = (result.artists || []).map(mapArtist).filter(Boolean);
        total = result.artistCount || 0;
      } else if (type === "playlist" || type === "sheet") {
        data = (result.playlists || []).map(mapPlaylist).filter(Boolean);
        total = result.playlistCount || 0;
      }
      const out = {
        isEnd: offset + data.length >= total || data.length === 0,
        data
      };
      cache.set(cacheKey, out, 3 * 60 * 1e3);
      return out;
    }
    var QUALITY_LEVELS = {
      low: ["standard"],
      standard: ["standard", "higher"],
      high: ["exhigh", "higher", "standard"],
      super: ["lossless", "exhigh", "standard"]
    };
    async function getMediaSource(musicItem, quality, userVars) {
      const q = quality || "standard";
      const levels = QUALITY_LEVELS[q] || ["standard"];
      const cookie = getCookie(userVars);
      for (const level of levels) {
        const cacheKey = `ne:src:${musicItem.id}:${level}:${cookie.slice(0, 16)}`;
        const cached = cache.get(cacheKey);
        if (cached !== void 0) {
          if (cached) return cached;
          continue;
        }
        const res = await request({
          method: "POST",
          url: "https://music.163.com/api/song/enhance/player/url/v1",
          data: qs.stringify({
            ids: JSON.stringify([Number(musicItem.id)]),
            level,
            encodeType: "mp3"
          }),
          headers: {
            Referer: REFERER,
            "Content-Type": "application/x-www-form-urlencoded",
            Cookie: cookie
          }
        });
        const item = res.data && res.data.data && res.data.data[0];
        if (!item || item.code !== 200 || !item.url) {
          cache.set(cacheKey, null, 60 * 1e3);
          continue;
        }
        if (item.freeTrialInfo != null) {
          cache.set(cacheKey, null, 60 * 1e3);
          return null;
        }
        if (musicItem.duration > 90 && item.time > 0 && item.time < musicItem.duration * 1e3 * 0.65) {
          cache.set(cacheKey, null, 60 * 1e3);
          return null;
        }
        const result = {
          url: normalizeUrl(item.url),
          maxAge: 1e3,
          quality: q
        };
        cache.set(cacheKey, result, 15 * 60 * 1e3);
        return result;
      }
      return null;
    }
    async function getLyric(musicItem) {
      const cacheKey = `ne:lrc:${musicItem.id}`;
      const cached = cache.get(cacheKey);
      if (cached) return cached;
      const res = await request({
        method: "GET",
        url: "https://music.163.com/api/song/lyric",
        params: {
          id: musicItem.id,
          lv: 1,
          kv: 1,
          tv: -1
        },
        headers: { Referer: REFERER }
      });
      const rawLrc = res.data && res.data.lrc ? res.data.lrc.lyric : "";
      if (!rawLrc) return null;
      const translation = res.data && res.data.tlyric && res.data.tlyric.lyric ? res.data.tlyric.lyric : void 0;
      const out = translation ? { rawLrc, translation } : { rawLrc };
      cache.set(cacheKey, out, 30 * 60 * 1e3);
      return out;
    }
    async function getMusicInfo(musicItem, userVars) {
      const res = await request({
        method: "POST",
        url: "https://music.163.com/api/v3/song/detail",
        data: qs.stringify({
          c: JSON.stringify([{ id: Number(musicItem.id) }])
        }),
        headers: {
          Referer: REFERER,
          "Content-Type": "application/x-www-form-urlencoded",
          Cookie: getCookie(userVars)
        }
      });
      const song = res.data && res.data.songs && res.data.songs[0];
      return mapSong(song) || {};
    }
    async function getAlbumInfo(albumItem, page, userVars) {
      const res = await request({
        method: "GET",
        url: `https://music.163.com/api/v1/album/${albumItem.id}`,
        headers: { Referer: REFERER, Cookie: getCookie(userVars) }
      });
      const songs = (res.data && res.data.songs ? res.data.songs : []).map(mapSong).filter(Boolean);
      const albumObj = res.data && res.data.album ? mapAlbum(res.data.album) : void 0;
      return {
        isEnd: true,
        musicList: songs,
        albumItem: page === 1 ? albumObj : void 0
      };
    }
    async function getArtistWorks(artistItem, page, type, userVars) {
      if (type === "music") {
        const res = await request({
          method: "GET",
          url: `https://music.163.com/api/artist/${artistItem.id}`,
          headers: { Referer: REFERER, Cookie: getCookie(userVars) }
        });
        const songs = (res.data && res.data.hotSongs ? res.data.hotSongs : []).map(mapSong).filter(Boolean);
        return { isEnd: true, data: songs };
      }
      if (type === "album") {
        const limit = 20;
        const offset = (Math.max(1, page || 1) - 1) * limit;
        const res = await request({
          method: "GET",
          url: `https://music.163.com/api/artist/albums/${artistItem.id}`,
          params: { offset, limit },
          headers: { Referer: REFERER, Cookie: getCookie(userVars) }
        });
        const albums = (res.data && res.data.hotAlbums ? res.data.hotAlbums : []).map(mapAlbum).filter(Boolean);
        return { isEnd: !res.data || !res.data.more, data: albums };
      }
      return { isEnd: true, data: [] };
    }
    async function fetchPlaylistById(playlistId, page, userVars) {
      const pageSize = 50;
      const curPage = Math.max(1, page || 1);
      const res = await request({
        method: "GET",
        url: "https://music.163.com/api/v6/playlist/detail",
        params: { id: playlistId, n: 1e3 },
        headers: { Referer: REFERER, Cookie: getCookie(userVars) }
      });
      const pl = res.data && res.data.playlist;
      if (!pl) return { isEnd: true, musicList: [] };
      const trackIds = (pl.trackIds || []).map((t) => t.id);
      const tracksMap = /* @__PURE__ */ new Map();
      for (const t of pl.tracks || []) {
        tracksMap.set(t.id, mapSong(t));
      }
      const start = (curPage - 1) * pageSize;
      const sliceIds = trackIds.slice(start, start + pageSize);
      const missingIds = sliceIds.filter((id) => !tracksMap.has(id));
      if (missingIds.length > 0) {
        const detailRes = await request({
          method: "POST",
          url: "https://music.163.com/api/v3/song/detail",
          data: qs.stringify({
            c: JSON.stringify(missingIds.map((id) => ({ id })))
          }),
          headers: {
            Referer: REFERER,
            "Content-Type": "application/x-www-form-urlencoded",
            Cookie: getCookie(userVars)
          }
        });
        for (const s of detailRes.data && detailRes.data.songs || []) {
          tracksMap.set(s.id, mapSong(s));
        }
      }
      const musicList = sliceIds.map((id) => tracksMap.get(id)).filter(Boolean);
      return {
        isEnd: start + pageSize >= trackIds.length || sliceIds.length === 0,
        musicList,
        playlistItem: curPage === 1 ? mapPlaylist(pl) : void 0
      };
    }
    async function getPlaylistInfo(playlistItem, page, userVars) {
      return fetchPlaylistById(playlistItem.id, page, userVars);
    }
    function extractPlaylistId(urlLike) {
      if (!urlLike || typeof urlLike !== "string") return null;
      const m1 = urlLike.match(/music\.163\.com\/.*[?&]id=(\d+)/i);
      if (m1) return m1[1];
      const m2 = urlLike.match(/music\.163\.com\/playlist\/(\d+)/i);
      if (m2) return m2[1];
      if (/^\d{5,15}$/.test(urlLike.trim())) return urlLike.trim();
      return null;
    }
    function extractMusicId(urlLike) {
      if (!urlLike || typeof urlLike !== "string") return null;
      const m1 = urlLike.match(/music\.163\.com\/.*song.*[?&]id=(\d+)/i);
      if (m1) return m1[1];
      const m2 = urlLike.match(/music\.163\.com\/song\/(\d+)/i);
      if (m2) return m2[1];
      return null;
    }
    async function importPlaylist(urlLike, userVars) {
      const id = extractPlaylistId(urlLike);
      if (!id) return null;
      const res = await fetchPlaylistById(id, 1, userVars);
      return res.musicList;
    }
    async function importMusicItem(urlLike, userVars) {
      const id = extractMusicId(urlLike);
      if (!id) return null;
      const info = await getMusicInfo({ id }, userVars);
      return info && info.id ? info : null;
    }
    async function getTopLists() {
      const res = await request({
        method: "GET",
        url: "https://music.163.com/api/toplist",
        headers: { Referer: REFERER }
      });
      const list = (res.data && res.data.list ? res.data.list : []).map((t) => ({
        id: String(t.id),
        title: t.name,
        artwork: normalizeUrl(t.coverImgUrl || ""),
        description: t.description || t.updateFrequency || "",
        _provider: "netease"
      }));
      return [{ title: "\u7F51\u6613\u4E91\u699C\u5355", data: list }];
    }
    async function getTopListDetail(topListItem, page, userVars) {
      const res = await fetchPlaylistById(topListItem.id, page || 1, userVars);
      return {
        isEnd: res.isEnd,
        musicList: res.musicList,
        topListItem: res.playlistItem
      };
    }
    module2.exports = {
      name: "netease",
      platformName: "\u7F51\u6613\u4E91\u97F3\u4E50",
      search,
      getMediaSource,
      getLyric,
      getMusicInfo,
      getAlbumInfo,
      getArtistWorks,
      getPlaylistInfo,
      importPlaylist,
      importMusicItem,
      getTopLists,
      getTopListDetail
    };
  }
});

// src/plugins/createSinglePlugin.js
var require_createSinglePlugin = __commonJS({
  "src/plugins/createSinglePlugin.js"(exports2, module2) {
    "use strict";
    function getUserVars() {
      try {
        if (typeof env !== "undefined" && env && typeof env.getUserVariables === "function") {
          return env.getUserVariables() || {};
        }
      } catch (e) {
      }
      return {};
    }
    function createSinglePlugin2(provider, meta) {
      const m = meta || {};
      return {
        platform: m.platform || provider.platformName,
        version: m.version || "1.0.0",
        author: m.author || "MusicFree Multi-Platform",
        description: m.description || `${provider.platformName}\u5B98\u65B9\u516C\u5F00\u63A5\u53E3\u63D2\u4EF6`,
        srcUrl: m.srcUrl || void 0,
        supportedSearchType: m.supportedSearchType || ["music", "album", "artist", "playlist"],
        userVariables: m.userVariables || void 0,
        hints: m.hints || void 0,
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
          if (!provider.importPlaylist) throw new Error("\u6682\u4E0D\u652F\u6301\u5BFC\u5165\u6B4C\u5355");
          const res = await provider.importPlaylist(urlLike, getUserVars());
          if (!res || res.length === 0) throw new Error("\u672A\u80FD\u89E3\u6790\u8BE5\u6B4C\u5355\u94FE\u63A5\u6216\u6B4C\u5355\u4E3A\u7A7A");
          return res;
        },
        async importMusicSheet(urlLike) {
          return this.importPlaylist(urlLike);
        },
        async importMusicItem(urlLike) {
          if (!provider.importMusicItem) throw new Error("\u6682\u4E0D\u652F\u6301\u5BFC\u5165\u5355\u66F2");
          const res = await provider.importMusicItem(urlLike, getUserVars());
          if (!res) throw new Error("\u672A\u80FD\u89E3\u6790\u8BE5\u5355\u66F2\u94FE\u63A5");
          return res;
        },
        async getTopLists() {
          if (!provider.getTopLists) return [];
          return provider.getTopLists();
        },
        async getTopListDetail(topListItem, page) {
          if (!provider.getTopListDetail) return { isEnd: true, musicList: [] };
          return provider.getTopListDetail(topListItem, page, getUserVars());
        }
      };
    }
    module2.exports = {
      createSinglePlugin: createSinglePlugin2
    };
  }
});

// src/entries/netease.js
var netease = require_netease();
var { createSinglePlugin } = require_createSinglePlugin();
module.exports = createSinglePlugin(netease, {
  platform: "\u7F51\u6613\u4E91\u97F3\u4E50",
  version: "1.0.0",
  author: "MusicFree Multi-Platform",
  srcUrl: "https://raw.githubusercontent.com/LHCstat/abc/main/dist/netease.js",
  description: "\u7F51\u6613\u4E91\u97F3\u4E50\u5B98\u65B9\u516C\u5F00\u63A5\u53E3\u63D2\u4EF6\uFF0C\u652F\u6301\u641C\u7D22\u3001\u514D\u8D39\u97F3\u6E90\u64AD\u653E\u3001\u6B4C\u8BCD\u3001\u699C\u5355\u3001\u6B4C\u624B\u4E13\u8F91\u4E0E\u6B4C\u5355\u5BFC\u5165\u3002",
  supportedSearchType: ["music", "album", "artist", "playlist"],
  userVariables: [
    {
      key: "netease_cookie",
      name: "\u7F51\u6613\u4E91 Cookie\uFF08\u53EF\u9009\uFF09",
      hint: "\u586B\u5165\u5305\u542B MUSIC_U \u7684 Cookie \u53EF\u6388\u6743\u64AD\u653E\u4F1A\u5458\u6B4C\u66F2"
    }
  ],
  hints: {
    importPlaylist: ["\u652F\u6301\u7F51\u6613\u4E91\u6B4C\u5355\u94FE\u63A5\uFF08music.163.com/playlist?id=...\uFF09\u6216\u7EAF\u6570\u5B57\u6B4C\u5355 ID"]
  }
});
