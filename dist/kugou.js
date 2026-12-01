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

// src/providers/kugou.js
var require_kugou = __commonJS({
  "src/providers/kugou.js"(exports2, module2) {
    "use strict";
    var CryptoJS = require("crypto-js");
    var { request, normalizeUrl } = require_http();
    var { MemoryCache } = require_cache();
    var cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1e3 });
    var KUGOU_MID = "1234567890abcdef1234567890abcdef";
    function mapSong(s) {
      if (!s || !s.hash) return null;
      const hash = String(s.hash).toLowerCase();
      const privilege = typeof s.privilege === "number" ? s.privilege : 0;
      const payType = typeof s.pay_type === "number" ? s.pay_type : 0;
      let title = s.songname || "";
      let artist = s.singername || "";
      if (!title && s.filename) {
        const parts = String(s.filename).split(" - ");
        if (parts.length >= 2) {
          artist = artist || parts[0].trim();
          title = parts.slice(1).join(" - ").trim();
        } else {
          title = s.filename;
        }
      }
      return {
        id: hash,
        title: title || "\u672A\u77E5\u6B4C\u66F2",
        artist: artist || "\u672A\u77E5\u6B4C\u624B",
        album: s.album_name || "",
        artwork: normalizeUrl(s.img ? String(s.img).replace("{size}", "400") : ""),
        duration: Number(s.duration || 0),
        qualities: {
          low: {},
          standard: {},
          high: s["320hash"] ? {} : void 0,
          super: s.sqhash ? {} : void 0
        },
        _provider: "kugou",
        _hash: hash,
        _hash320: s["320hash"] ? String(s["320hash"]).toLowerCase() : "",
        _sqhash: s.sqhash ? String(s.sqhash).toLowerCase() : "",
        _albumId: String(s.album_id || ""),
        _isFree: privilege === 0 && payType === 0
      };
    }
    function mapAlbum(a) {
      if (!a) return null;
      return {
        id: String(a.albumid),
        title: a.albumname || "\u672A\u77E5\u4E13\u8F91",
        artist: a.singername || "\u672A\u77E5\u6B4C\u624B",
        artwork: normalizeUrl(a.imgurl ? String(a.imgurl).replace("{size}", "400") : ""),
        date: a.publishtime ? String(a.publishtime).slice(0, 10) : "",
        worksNum: a.songcount || 0,
        _provider: "kugou"
      };
    }
    function mapArtist(ar) {
      if (!ar) return null;
      return {
        id: String(ar.singerid),
        name: ar.singername || "\u672A\u77E5\u6B4C\u624B",
        avatar: normalizeUrl(ar.imgurl ? String(ar.imgurl).replace("{size}", "400") : ""),
        worksNum: ar.songcount || 0,
        _provider: "kugou"
      };
    }
    function mapPlaylist(p) {
      if (!p) return null;
      return {
        id: String(p.specialid),
        title: p.specialname || "\u672A\u77E5\u6B4C\u5355",
        artist: p.nickname || "",
        artwork: normalizeUrl(p.imgurl ? String(p.imgurl).replace("{size}", "400") : ""),
        description: p.intro || "",
        worksNum: p.songcount || 0,
        playCount: p.playcount || 0,
        _provider: "kugou"
      };
    }
    async function search(query, page, type) {
      const pageSize = 20;
      const curPage = Math.max(1, page || 1);
      const cacheKey = `kg:search:${type}:${curPage}:${query}`;
      const cached = cache.get(cacheKey);
      if (cached) return cached;
      let out = { isEnd: true, data: [] };
      if (type === "music") {
        const res = await request({
          method: "GET",
          url: "http://msearchcdn.kugou.com/api/v3/search/song",
          params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
        });
        const info = res.data && res.data.data && res.data.data.info || [];
        const total = res.data && res.data.data && res.data.data.total || 0;
        const data = info.map(mapSong).filter(Boolean);
        out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
      } else if (type === "album") {
        const res = await request({
          method: "GET",
          url: "http://mobilecdnbj.kugou.com/api/v3/search/album",
          params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
        });
        const info = res.data && res.data.data && res.data.data.info || [];
        const total = res.data && res.data.data && res.data.data.total || 0;
        const data = info.map(mapAlbum).filter(Boolean);
        out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
      } else if (type === "artist") {
        const res = await request({
          method: "GET",
          url: "http://mobilecdnbj.kugou.com/api/v3/search/singer",
          params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
        });
        const info = res.data && res.data.data && res.data.data.info || [];
        const total = res.data && res.data.data && res.data.data.total || 0;
        const data = info.map(mapArtist).filter(Boolean);
        out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
      } else if (type === "playlist" || type === "sheet") {
        const res = await request({
          method: "GET",
          url: "http://mobilecdnbj.kugou.com/api/v3/search/special",
          params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
        });
        const info = res.data && res.data.data && res.data.data.info || [];
        const total = res.data && res.data.data && res.data.data.total || 0;
        const data = info.map(mapPlaylist).filter(Boolean);
        out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
      }
      cache.set(cacheKey, out, 3 * 60 * 1e3);
      return out;
    }
    async function getMediaSource(musicItem, quality) {
      const q = quality || "standard";
      const baseHash = String(musicItem._hash || musicItem.id || "").toLowerCase();
      if (!baseHash) return null;
      const candidates = [];
      if (q === "super") {
        if (musicItem._sqhash) candidates.push(musicItem._sqhash);
        if (musicItem._hash320) candidates.push(musicItem._hash320);
        candidates.push(baseHash);
      } else if (q === "high") {
        if (musicItem._hash320) candidates.push(musicItem._hash320);
        candidates.push(baseHash);
      } else {
        candidates.push(baseHash);
      }
      for (const hash of candidates) {
        const cacheKey = `kg:src:${hash}`;
        const cached = cache.get(cacheKey);
        if (cached !== void 0) {
          if (cached) return cached;
          continue;
        }
        const key = CryptoJS.MD5(hash + "kgcloudv2").toString();
        const res = await request({
          method: "GET",
          url: "http://trackercdn.kugou.com/i/v2/",
          params: {
            cmd: 25,
            pid: 3,
            behavior: "play",
            hash,
            key,
            appid: 1005,
            mid: KUGOU_MID,
            version: 9108
          }
        });
        const d = res.data;
        if (!d || d.status !== 1 || !Array.isArray(d.url) || !d.url[0]) {
          cache.set(cacheKey, null, 60 * 1e3);
          continue;
        }
        const audioUrl = normalizeUrl(d.url[0]);
        if (audioUrl.includes("/preview/") || audioUrl.includes("preview")) {
          cache.set(cacheKey, null, 60 * 1e3);
          continue;
        }
        if (musicItem.duration > 90 && d.fileSize > 0 && d.fileSize < 5e5) {
          cache.set(cacheKey, null, 60 * 1e3);
          continue;
        }
        const result = {
          url: audioUrl,
          maxAge: 1800,
          quality: q
        };
        cache.set(cacheKey, result, 20 * 60 * 1e3);
        return result;
      }
      return null;
    }
    async function getLyric(musicItem) {
      const hash = String(musicItem._hash || musicItem.id || "").toLowerCase();
      const cacheKey = `kg:lrc:${hash}:${musicItem.title}`;
      const cached = cache.get(cacheKey);
      if (cached) return cached;
      const keyword = musicItem.artist && musicItem.artist !== "\u672A\u77E5\u6B4C\u624B" ? `${musicItem.artist} - ${musicItem.title}` : musicItem.title;
      const searchRes = await request({
        method: "GET",
        url: "https://lyrics.kugou.com/search",
        params: {
          ver: 1,
          man: "yes",
          client: "pc",
          keyword,
          duration: (musicItem.duration || 0) * 1e3,
          hash
        }
      });
      const cand = searchRes.data && searchRes.data.candidates && searchRes.data.candidates[0];
      if (!cand) return null;
      const dlRes = await request({
        method: "GET",
        url: "https://lyrics.kugou.com/download",
        params: {
          ver: 1,
          client: "pc",
          id: cand.id,
          accesskey: cand.accesskey,
          fmt: "lrc",
          charset: "utf8"
        }
      });
      const b64 = dlRes.data && dlRes.data.content;
      if (!b64) return null;
      const rawLrc = CryptoJS.enc.Base64.parse(b64).toString(CryptoJS.enc.Utf8);
      if (!rawLrc) return null;
      const out = { rawLrc };
      cache.set(cacheKey, out, 30 * 60 * 1e3);
      return out;
    }
    async function getMusicInfo(musicItem) {
      const hash = String(musicItem._hash || musicItem.id || "").toLowerCase();
      if (!hash) return {};
      const res = await request({
        method: "GET",
        url: "https://m.kugou.com/app/i/getSongInfo.php",
        params: { cmd: "playInfo", hash },
        headers: { Referer: "https://m.kugou.com/" }
      });
      const d = res.data;
      if (!d) return {};
      const artwork = normalizeUrl((d.album_img || d.imgUrl || "").replace("{size}", "400"));
      return artwork ? { artwork } : {};
    }
    async function getAlbumInfo(albumItem, page) {
      const curPage = Math.max(1, page || 1);
      const res = await request({
        method: "GET",
        url: "http://mobilecdnbj.kugou.com/api/v3/album/song",
        params: { albumid: albumItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 }
      });
      const info = res.data && res.data.data && res.data.data.info || [];
      const total = res.data && res.data.data && res.data.data.total || 0;
      const musicList = info.map(mapSong).filter(Boolean);
      return {
        isEnd: curPage * 30 >= total || musicList.length === 0,
        musicList
      };
    }
    async function getArtistWorks(artistItem, page, type) {
      const curPage = Math.max(1, page || 1);
      if (type === "music") {
        const res = await request({
          method: "GET",
          url: "http://mobilecdnbj.kugou.com/api/v3/singer/song",
          params: { singerid: artistItem.id, page: curPage, pagesize: 30, sorttype: 2, plat: 0, version: 9108 }
        });
        const info = res.data && res.data.data && res.data.data.info || [];
        const total = res.data && res.data.data && res.data.data.total || 0;
        const data = info.map(mapSong).filter(Boolean);
        return { isEnd: curPage * 30 >= total || data.length === 0, data };
      }
      if (type === "album") {
        const res = await request({
          method: "GET",
          url: "http://mobilecdnbj.kugou.com/api/v3/singer/album",
          params: { singerid: artistItem.id, page: curPage, pagesize: 20, plat: 0, version: 9108 }
        });
        const info = res.data && res.data.data && res.data.data.info || [];
        const total = res.data && res.data.data && res.data.data.total || 0;
        const data = info.map(mapAlbum).filter(Boolean);
        return { isEnd: curPage * 20 >= total || data.length === 0, data };
      }
      return { isEnd: true, data: [] };
    }
    async function getPlaylistInfo(playlistItem, page) {
      const curPage = Math.max(1, page || 1);
      const res = await request({
        method: "GET",
        url: "http://mobilecdnbj.kugou.com/api/v3/special/song",
        params: { specialid: playlistItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 }
      });
      const info = res.data && res.data.data && res.data.data.info || [];
      const total = res.data && res.data.data && res.data.data.total || 0;
      const musicList = info.map(mapSong).filter(Boolean);
      return {
        isEnd: curPage * 30 >= total || musicList.length === 0,
        musicList
      };
    }
    function extractSpecialId(urlLike) {
      if (!urlLike || typeof urlLike !== "string") return null;
      const m1 = urlLike.match(/kugou\.com\/.*special\/single\/(\d+)/i);
      if (m1) return m1[1];
      const m2 = urlLike.match(/specialid=(\d+)/i);
      if (m2) return m2[1];
      return null;
    }
    async function importPlaylist(urlLike) {
      const id = extractSpecialId(urlLike);
      if (!id) return null;
      const res = await getPlaylistInfo({ id }, 1);
      return res.musicList;
    }
    async function importMusicItem(urlLike) {
      if (!urlLike || typeof urlLike !== "string") return null;
      const m = urlLike.match(/kugou\.com\/.*hash=([a-f0-9]{32})/i);
      if (!m) return null;
      const hash = m[1].toLowerCase();
      const res = await request({
        method: "GET",
        url: "https://m.kugou.com/app/i/getSongInfo.php",
        params: { cmd: "playInfo", hash },
        headers: { Referer: "https://m.kugou.com/" }
      });
      const d = res.data;
      if (!d || !d.songName) return null;
      return {
        id: hash,
        title: d.songName,
        artist: d.author_name || "\u672A\u77E5\u6B4C\u624B",
        artwork: normalizeUrl((d.album_img || d.imgUrl || "").replace("{size}", "400")),
        duration: Number(d.timeLength || 0),
        _provider: "kugou",
        _hash: hash
      };
    }
    async function getTopLists() {
      const res = await request({
        method: "GET",
        url: "http://mobilecdnbj.kugou.com/api/v3/rank/list",
        params: { plat: 0, version: 9108, withsong: 0 }
      });
      const info = res.data && res.data.data && res.data.data.info || [];
      const data = info.map((r) => ({
        id: String(r.rankid),
        title: r.rankname,
        artwork: normalizeUrl((r.imgurl || "").replace("{size}", "400")),
        description: r.intro || "",
        _provider: "kugou"
      }));
      return [{ title: "\u9177\u72D7\u699C\u5355", data }];
    }
    async function getTopListDetail(topListItem, page) {
      const curPage = Math.max(1, page || 1);
      const res = await request({
        method: "GET",
        url: "http://mobilecdnbj.kugou.com/api/v3/rank/song",
        params: { rankid: topListItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 }
      });
      const info = res.data && res.data.data && res.data.data.info || [];
      const total = res.data && res.data.data && res.data.data.total || 0;
      const musicList = info.map(mapSong).filter(Boolean);
      return {
        isEnd: curPage * 30 >= total || musicList.length === 0,
        musicList
      };
    }
    module2.exports = {
      name: "kugou",
      platformName: "\u9177\u72D7\u97F3\u4E50",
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

// src/entries/kugou.js
var kugou = require_kugou();
var { createSinglePlugin } = require_createSinglePlugin();
module.exports = createSinglePlugin(kugou, {
  platform: "\u9177\u72D7\u97F3\u4E50",
  version: "1.0.0",
  author: "MusicFree Multi-Platform",
  srcUrl: "https://raw.githubusercontent.com/LHCstat/abc/main/dist/kugou.js",
  description: "\u9177\u72D7\u97F3\u4E50\u5B98\u65B9\u516C\u5F00\u63A5\u53E3\u63D2\u4EF6\uFF0C\u652F\u6301\u641C\u7D22\u3001\u591A\u97F3\u8D28\u64AD\u653E\u3001\u6B4C\u8BCD\u3001\u6B4C\u624B\u4E13\u8F91\u4E0E\u6B4C\u5355\u5BFC\u5165\u3002",
  supportedSearchType: ["music", "album", "artist", "playlist"],
  hints: {
    importPlaylist: ["\u652F\u6301\u9177\u72D7\u6B4C\u5355\u94FE\u63A5\uFF08\u5305\u542B special/single/ID \u6216 specialid=ID\uFF09"]
  }
});
