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

// src/providers/qq.js
var require_qq = __commonJS({
  "src/providers/qq.js"(exports2, module2) {
    "use strict";
    var { request, normalizeUrl } = require_http();
    var { MemoryCache } = require_cache();
    var cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1e3 });
    var REFERER = "https://y.qq.com/";
    function getQQAuth(userVars) {
      const cookie = userVars && userVars.qq_cookie ? String(userVars.qq_cookie).trim() : "";
      let uin = "0";
      if (cookie) {
        const m = cookie.match(/(?:^|;\s*)uin=o?(\d+)/i);
        if (m) uin = m[1];
      }
      return { cookie, uin };
    }
    function mapSong(s) {
      if (!s) return null;
      const songmid = s.songmid || s.mid;
      if (!songmid) return null;
      const albummid = s.albummid || (s.album ? s.album.mid : "");
      const mediaMid = s.strMediaMid || s.media_mid || (s.file ? s.file.media_mid : "") || songmid;
      const payplay = s.pay ? typeof s.pay.payplay === "number" ? s.pay.payplay : s.pay.pay_play : 0;
      return {
        id: String(songmid),
        title: s.songname || s.name || "\u672A\u77E5\u6B4C\u66F2",
        artist: (s.singer || []).map((a) => a.name).filter(Boolean).join(" / ") || "\u672A\u77E5\u6B4C\u624B",
        album: s.albumname || (s.album ? s.album.name : "") || "",
        artwork: albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${albummid}.jpg` : "",
        duration: Number(s.interval || 0),
        qualities: {
          low: {},
          standard: {},
          high: {},
          super: {}
        },
        _provider: "qq",
        _songmid: String(songmid),
        _mediaMid: String(mediaMid),
        _albummid: String(albummid || ""),
        _isFree: payplay === 0
      };
    }
    function mapAlbum(a) {
      if (!a || !a.albumMID) return null;
      return {
        id: String(a.albumMID),
        title: a.albumName || "\u672A\u77E5\u4E13\u8F91",
        artist: a.singerName || "\u672A\u77E5\u6B4C\u624B",
        artwork: normalizeUrl(a.albumPic || `https://y.gtimg.cn/music/photo_new/T002R300x300M000${a.albumMID}.jpg`),
        date: a.publicTime || "",
        worksNum: a.song_count || 0,
        _provider: "qq"
      };
    }
    function mapPlaylist(p) {
      if (!p) return null;
      return {
        id: String(p.dissid || p.tid),
        title: p.dissname || p.title || "\u672A\u77E5\u6B4C\u5355",
        artist: p.creator ? p.creator.name || "" : "",
        artwork: normalizeUrl(p.imgurl || p.logo || ""),
        description: p.introduction || "",
        worksNum: p.song_count || p.songnum || 0,
        playCount: p.listennum || 0,
        _provider: "qq"
      };
    }
    async function search(query, page, type) {
      const curPage = Math.max(1, page || 1);
      const pageSize = 20;
      const cacheKey = `qq:search:${type}:${curPage}:${query}`;
      const cached = cache.get(cacheKey);
      if (cached) return cached;
      let out = { isEnd: true, data: [] };
      if (type === "music") {
        const res = await request({
          method: "GET",
          url: "https://c.y.qq.com/soso/fcgi-bin/client_search_cp",
          params: { p: curPage, n: pageSize, w: query, format: "json", cr: 1, g_tk: 5381 },
          headers: { Referer: REFERER }
        });
        const songObj = res.data && res.data.data && res.data.data.song || {};
        const list = songObj.list || [];
        const total = songObj.totalnum || 0;
        const data = list.map(mapSong).filter(Boolean);
        out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
      } else if (type === "album") {
        const res = await request({
          method: "GET",
          url: "https://c.y.qq.com/soso/fcgi-bin/client_search_cp",
          params: { p: curPage, n: pageSize, w: query, t: 8, format: "json", g_tk: 5381 },
          headers: { Referer: REFERER }
        });
        const albumObj = res.data && res.data.data && res.data.data.album || {};
        const list = albumObj.list || [];
        const total = albumObj.totalnum || 0;
        const data = list.map(mapAlbum).filter(Boolean);
        out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
      } else if (type === "playlist" || type === "sheet") {
        const res = await request({
          method: "GET",
          url: "https://c.y.qq.com/soso/fcgi-bin/client_music_search_songlist",
          params: {
            remoteplace: "txt.yqq.playlist",
            page_no: curPage - 1,
            num_per_page: pageSize,
            query,
            format: "json"
          },
          headers: { Referer: REFERER }
        });
        const list = res.data && res.data.data && res.data.data.list || [];
        const total = res.data && res.data.data && res.data.data.sum || 0;
        const data = list.map(mapPlaylist).filter(Boolean);
        out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
      }
      cache.set(cacheKey, out, 3 * 60 * 1e3);
      return out;
    }
    var QUALITY_FILENAMES = {
      super: (mid) => [`F000${mid}.flac`, `M800${mid}.mp3`, `M500${mid}.mp3`, `C400${mid}.m4a`],
      high: (mid) => [`M800${mid}.mp3`, `M500${mid}.mp3`, `C400${mid}.m4a`],
      standard: (mid) => [`M500${mid}.mp3`, `C400${mid}.m4a`],
      low: (mid) => [`C400${mid}.m4a`, `M500${mid}.mp3`]
    };
    async function getMediaSource(musicItem, quality, userVars) {
      const q = quality || "standard";
      const songmid = musicItem._songmid || musicItem.id;
      const mediaMid = musicItem._mediaMid || songmid;
      const { cookie, uin } = getQQAuth(userVars);
      const fnGen = QUALITY_FILENAMES[q] || QUALITY_FILENAMES.standard;
      const filenames = fnGen(mediaMid);
      for (const filename of filenames) {
        const cacheKey = `qq:src:${songmid}:${filename}:${uin}`;
        const cached = cache.get(cacheKey);
        if (cached !== void 0) {
          if (cached) return cached;
          continue;
        }
        const headers = {
          Referer: REFERER,
          "Content-Type": "application/json"
        };
        if (cookie) headers.Cookie = cookie;
        const res = await request({
          method: "POST",
          url: "https://u.y.qq.com/cgi-bin/musicu.fcg",
          data: {
            req_0: {
              module: "vkey.GetVkeyServer",
              method: "CgiGetVkey",
              param: {
                filename: [filename],
                guid: "10000",
                songmid: [songmid],
                songtype: [0],
                uin,
                loginflag: 1,
                platform: "20"
              }
            },
            comm: {
              uin: Number(uin) || 0,
              format: "json",
              ct: 24,
              cv: 0
            }
          },
          headers
        });
        const data = res.data && res.data.req_0 && res.data.req_0.data;
        const info = data && data.midurlinfo && data.midurlinfo[0];
        const sip = data && data.sip && (data.sip[0] || data.sip[1]) || "https://ws.stream.qqmusic.qq.com/";
        if (!info || !info.purl) {
          cache.set(cacheKey, null, 60 * 1e3);
          continue;
        }
        const result = {
          url: normalizeUrl(sip + info.purl),
          headers: { Referer: REFERER },
          maxAge: 1800,
          quality: q
        };
        cache.set(cacheKey, result, 20 * 60 * 1e3);
        return result;
      }
      return null;
    }
    async function getLyric(musicItem) {
      const songmid = musicItem._songmid || musicItem.id;
      const cacheKey = `qq:lrc:${songmid}`;
      const cached = cache.get(cacheKey);
      if (cached) return cached;
      const res = await request({
        method: "GET",
        url: "https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg",
        params: {
          songmid,
          format: "json",
          nobase64: 1,
          g_tk: 5381
        },
        headers: { Referer: REFERER }
      });
      const rawLrc = res.data && res.data.lyric ? res.data.lyric : "";
      if (!rawLrc) return null;
      const translation = res.data && res.data.trans ? res.data.trans : void 0;
      const out = translation ? { rawLrc, translation } : { rawLrc };
      cache.set(cacheKey, out, 30 * 60 * 1e3);
      return out;
    }
    async function getAlbumInfo(albumItem, page) {
      const res = await request({
        method: "GET",
        url: "https://c.y.qq.com/v8/fcg-bin/fcg_v8_album_info_cp.fcg",
        params: { albummid: albumItem.id, format: "json", g_tk: 5381 },
        headers: { Referer: REFERER }
      });
      const list = res.data && res.data.data && res.data.data.list || [];
      const musicList = list.map(mapSong).filter(Boolean);
      return {
        isEnd: true,
        musicList,
        albumItem: page === 1 && res.data && res.data.data ? {
          description: res.data.data.desc || "",
          date: res.data.data.aDate || ""
        } : void 0
      };
    }
    async function getPlaylistInfo(playlistItem, page) {
      const res = await request({
        method: "GET",
        url: "https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg",
        params: {
          type: 1,
          json: 1,
          utf8: 1,
          onlysong: 0,
          new_format: 1,
          disstid: playlistItem.id,
          format: "json",
          g_tk: 5381
        },
        headers: { Referer: REFERER }
      });
      const cd = res.data && res.data.cdlist && res.data.cdlist[0];
      if (!cd) return { isEnd: true, musicList: [] };
      const musicList = (cd.songlist || []).map(mapSong).filter(Boolean);
      return {
        isEnd: true,
        musicList,
        playlistItem: page === 1 ? {
          title: cd.dissname,
          artwork: normalizeUrl(cd.logo || ""),
          description: cd.desc || ""
        } : void 0
      };
    }
    function extractDisstid(urlLike) {
      if (!urlLike || typeof urlLike !== "string") return null;
      const m1 = urlLike.match(/y\.qq\.com\/.*playlist\/(\d+)/i);
      if (m1) return m1[1];
      const m2 = urlLike.match(/[?&]id=(\d+)/i);
      if (m2 && urlLike.includes("qq.com")) return m2[1];
      return null;
    }
    async function importPlaylist(urlLike) {
      const id = extractDisstid(urlLike);
      if (!id) return null;
      const res = await getPlaylistInfo({ id }, 1);
      return res.musicList;
    }
    async function importMusicItem(urlLike) {
      if (!urlLike || typeof urlLike !== "string") return null;
      const m = urlLike.match(/y\.qq\.com\/.*songDetail\/([a-zA-Z0-9]+)/i);
      if (!m) return null;
      const songmid = m[1];
      const res = await search(songmid, 1, "music");
      return res.data && res.data[0] ? res.data[0] : null;
    }
    async function getTopLists() {
      const lists = [
        { id: "26", title: "QQ\u70ED\u6B4C\u699C", artwork: "https://y.gtimg.cn/music/photo_new/T003R300x300M000001H9q2Q2vQ4oR.jpg", _provider: "qq" },
        { id: "27", title: "QQ\u65B0\u6B4C\u699C", artwork: "https://y.gtimg.cn/music/photo_new/T003R300x300M000003s6S6e42Z3R9.jpg", _provider: "qq" },
        { id: "4", title: "QQ\u6D41\u884C\u6307\u6570\u699C", artwork: "https://y.gtimg.cn/music/photo_new/T003R300x300M0000043B3g01m33gE.jpg", _provider: "qq" }
      ];
      return [{ title: "QQ\u97F3\u4E50\u699C\u5355", data: lists }];
    }
    async function getTopListDetail(topListItem, page) {
      const curPage = Math.max(1, page || 1);
      const res = await request({
        method: "POST",
        url: "https://u.y.qq.com/cgi-bin/musicu.fcg",
        data: {
          detail: {
            module: "musicToplist.ToplistInfoServer",
            method: "GetDetail",
            param: {
              topId: Number(topListItem.id),
              offset: (curPage - 1) * 30,
              num: 30
            }
          },
          comm: { ct: 24, cv: 0 }
        },
        headers: { Referer: REFERER, "Content-Type": "application/json" }
      });
      const songList = res.data && res.data.detail && res.data.detail.data && res.data.detail.data.songInfoList || [];
      const musicList = songList.map(mapSong).filter(Boolean);
      return {
        isEnd: musicList.length < 30,
        musicList
      };
    }
    module2.exports = {
      name: "qq",
      platformName: "QQ\u97F3\u4E50",
      search,
      getMediaSource,
      getLyric,
      getAlbumInfo,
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

// src/entries/qq.js
var qq = require_qq();
var { createSinglePlugin } = require_createSinglePlugin();
module.exports = createSinglePlugin(qq, {
  platform: "QQ\u97F3\u4E50",
  version: "1.0.0",
  author: "MusicFree Multi-Platform",
  srcUrl: "https://raw.githubusercontent.com/LHCstat/abc/main/dist/qq.js",
  description: "QQ\u97F3\u4E50\u5B98\u65B9\u516C\u5F00\u63A5\u53E3\u63D2\u4EF6\uFF0C\u652F\u6301\u641C\u7D22\u3001\u514D\u8D39\u97F3\u6E90\u64AD\u653E\u3001\u6B4C\u8BCD\u3001\u4E13\u8F91\u4E0E\u6B4C\u5355\u5BFC\u5165\u3002",
  supportedSearchType: ["music", "album", "playlist"],
  userVariables: [
    {
      key: "qq_cookie",
      name: "QQ\u97F3\u4E50 Cookie\uFF08\u53EF\u9009\uFF09",
      hint: "\u586B\u5165 QQ \u97F3\u4E50\u7F51\u9875\u7AEF Cookie\uFF08\u542B uin \u4E0E qqmusic_key\uFF09\u53EF\u6388\u6743\u64AD\u653E\u4F1A\u5458\u6B4C\u66F2"
    }
  ],
  hints: {
    importPlaylist: ["\u652F\u6301 QQ \u97F3\u4E50\u6B4C\u5355\u94FE\u63A5\uFF08\u5982 https://y.qq.com/n/ryqq/playlist/7725086801\uFF09"]
  }
});
