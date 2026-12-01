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

// src/core/matcher.js
var require_matcher = __commonJS({
  "src/core/matcher.js"(exports2, module2) {
    "use strict";
    function normalizeText(str) {
      if (!str || typeof str !== "string") return "";
      return str.toLowerCase().replace(/[\(（\[【][^\)）\]】]*(live|伴奏|dj|remix|纯音乐|合唱|片段|铃声|版|feat\.?[^\)）\]】]*)[\)）\]】]/gi, "").replace(/\s+/g, "").replace(/[^\u4e00-\u9fa5a-z0-9]/gi, "");
    }
    function hasVersionTag(str, tagRegex) {
      return Boolean(str && tagRegex.test(str));
    }
    var ACCOMPANIMENT_RE = /(伴奏|消音|instrumental|karaoke|off\s*vocal|铃声)/i;
    var LIVE_RE = /(\blive\b|现场|演唱会)/i;
    var REMIX_RE = /(\bdj\b|\bremix\b|电音版|热播版)/i;
    function scoreCandidate(target, candidate) {
      if (!target || !candidate) return 0;
      const tTitle = normalizeText(target.title);
      const cTitle = normalizeText(candidate.title);
      if (!tTitle || !cTitle) return 0;
      let score = 0;
      if (tTitle === cTitle) {
        score += 55;
      } else if (cTitle.includes(tTitle) || tTitle.includes(cTitle)) {
        const ratio = Math.min(tTitle.length, cTitle.length) / Math.max(tTitle.length, cTitle.length);
        score += Math.round(40 * ratio);
      } else {
        return 0;
      }
      const tArtist = normalizeText(target.artist);
      const cArtist = normalizeText(candidate.artist);
      if (tArtist && cArtist) {
        if (tArtist === cArtist) {
          score += 30;
        } else if (cArtist.includes(tArtist) || tArtist.includes(cArtist)) {
          score += 22;
        } else {
          const tParts = String(target.artist || "").toLowerCase().split(/[\/,&、]/).map((s) => normalizeText(s)).filter(Boolean);
          const cParts = String(candidate.artist || "").toLowerCase().split(/[\/,&、]/).map((s) => normalizeText(s)).filter(Boolean);
          const overlap = tParts.some((tp) => cParts.some((cp) => cp === tp || cp.includes(tp) || tp.includes(cp)));
          if (overlap) {
            score += 18;
          } else {
            score -= 20;
          }
        }
      }
      if (target.duration > 0 && candidate.duration > 0) {
        const diff = Math.abs(target.duration - candidate.duration);
        if (target.duration >= 90 && candidate.duration < 60) {
          return 0;
        }
        if (diff <= 3) score += 15;
        else if (diff <= 10) score += 10;
        else if (diff <= 20) score += 2;
        else score -= 25;
      } else if (candidate.duration > 0 && candidate.duration < 60) {
        score -= 30;
      }
      if (hasVersionTag(candidate.title, ACCOMPANIMENT_RE) && !hasVersionTag(target.title, ACCOMPANIMENT_RE)) {
        score -= 45;
      }
      if (hasVersionTag(candidate.title, LIVE_RE) && !hasVersionTag(target.title, LIVE_RE)) {
        score -= 15;
      }
      if (hasVersionTag(candidate.title, REMIX_RE) && !hasVersionTag(target.title, REMIX_RE)) {
        score -= 25;
      }
      return Math.max(0, Math.min(100, score));
    }
    function rankCandidates(target, candidates, minScore) {
      const threshold = typeof minScore === "number" ? minScore : 50;
      return (candidates || []).map((item) => ({
        item,
        score: scoreCandidate(target, item)
      })).filter((x) => x.score >= threshold).sort((a, b) => {
        const aFree = a.item._isFree ? 1 : 0;
        const bFree = b.item._isFree ? 1 : 0;
        if (aFree !== bFree) return bFree - aFree;
        return b.score - a.score;
      }).map((x) => x.item);
    }
    module2.exports = {
      normalizeText,
      scoreCandidate,
      rankCandidates
    };
  }
});

// src/plugins/createAggregatedPlugin.js
var require_createAggregatedPlugin = __commonJS({
  "src/plugins/createAggregatedPlugin.js"(exports2, module2) {
    "use strict";
    var { rankCandidates } = require_matcher();
    var { MemoryCache } = require_cache();
    var fallbackCache = new MemoryCache({ maxEntries: 200, defaultTtlMs: 15 * 60 * 1e3 });
    function getUserVars() {
      try {
        if (typeof env !== "undefined" && env && typeof env.getUserVariables === "function") {
          return env.getUserVariables() || {};
        }
      } catch (e) {
      }
      return {};
    }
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
    function createAggregatedPlugin2(providers, meta) {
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
        platform: m.platform || "\u591A\u5E73\u53F0\u805A\u5408\u97F3\u4E50",
        version: m.version || "1.0.0",
        author: m.author || "MusicFree Multi-Platform",
        description: m.description || "\u805A\u5408\u7F51\u6613\u4E91\u97F3\u4E50\u3001\u9177\u72D7\u97F3\u4E50\u3001QQ\u97F3\u4E50\uFF0C\u652F\u6301\u8DE8\u5E73\u53F0\u641C\u7D22\u3001\u81EA\u52A8\u97F3\u6E90\u5207\u6362\u3001\u6B4C\u8BCD\u4E0E\u6B4C\u5355\u5BFC\u5165\u3002",
        srcUrl: m.srcUrl || void 0,
        supportedSearchType: ["music", "album", "artist", "playlist"],
        userVariables: m.userVariables || [
          {
            key: "netease_cookie",
            name: "\u7F51\u6613\u4E91 Cookie\uFF08\u53EF\u9009\uFF09",
            hint: "\u586B\u5165\u5305\u542B MUSIC_U \u7684 Cookie \u53EF\u6388\u6743\u64AD\u653E\u7F51\u6613\u4E91\u4F1A\u5458\u6B4C\u66F2"
          },
          {
            key: "qq_cookie",
            name: "QQ\u97F3\u4E50 Cookie\uFF08\u53EF\u9009\uFF09",
            hint: "\u586B\u5165 QQ \u97F3\u4E50\u7F51\u9875\u7AEF Cookie \u53EF\u6388\u6743\u64AD\u653E QQ \u4F1A\u5458\u6B4C\u66F2"
          }
        ],
        hints: {
          importPlaylist: [
            "\u652F\u6301\u7F51\u6613\u4E91\u97F3\u4E50\u6B4C\u5355\u94FE\u63A5\uFF08music.163.com/playlist?id=...\uFF09\u6216\u7EAF\u6570\u5B57\u6B4C\u5355 ID",
            "\u652F\u6301 QQ \u97F3\u4E50\u6B4C\u5355\u94FE\u63A5\uFF08y.qq.com/n/ryqq/playlist/...\uFF09",
            "\u652F\u6301\u9177\u72D7\u97F3\u4E50\u6B4C\u5355\u94FE\u63A5\uFF08kugou.com/.../special/single/...\uFF09"
          ]
        },
        async search(query, page, type) {
          const userVars = getUserVars();
          const tasks = providers.map(
            (p) => p.search(query, page, type, userVars).catch(() => ({ isEnd: true, data: [] }))
          );
          const settled = await Promise.all(tasks);
          const lists = settled.map((r) => r && Array.isArray(r.data) ? r.data : []);
          const isEnd = settled.every((r) => !r || r.isEnd !== false);
          return {
            isEnd,
            data: interleaveLists(lists)
          };
        },
        async getMediaSource(musicItem, quality) {
          const userVars = getUserVars();
          const primary = getProvider(musicItem);
          try {
            const direct = await primary.getMediaSource(musicItem, quality, userVars);
            if (direct && direct.url) {
              return direct;
            }
          } catch (e) {
          }
          const fbKey = `fb:${musicItem._provider || "x"}:${musicItem.id}:${quality || "standard"}`;
          const cachedFb = fallbackCache.get(fbKey);
          if (cachedFb !== void 0) {
            return cachedFb;
          }
          const cleanArtist = musicItem.artist && musicItem.artist !== "\u672A\u77E5\u6B4C\u624B" ? String(musicItem.artist).split(/[\/,&、]/)[0].trim() : "";
          const searchQuery = cleanArtist ? `${musicItem.title} ${cleanArtist}` : musicItem.title;
          const searchResults = await Promise.all(
            providers.map(
              (p) => p.search(searchQuery, 1, "music", userVars).then((r) => r && Array.isArray(r.data) ? r.data : []).catch(() => [])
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
          for (const cand of ranked.slice(0, 8)) {
            const candProvider = getProvider(cand);
            try {
              const src = await candProvider.getMediaSource(cand, quality, userVars);
              if (src && src.url) {
                fallbackCache.set(fbKey, src, 15 * 60 * 1e3);
                return src;
              }
            } catch (e) {
            }
          }
          fallbackCache.set(fbKey, null, 60 * 1e3);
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
            }
          }
          const others = providers.filter((p) => p.name !== primary.name && p.getLyric);
          const searchQuery = musicItem.artist && musicItem.artist !== "\u672A\u77E5\u6B4C\u624B" ? `${musicItem.title} ${musicItem.artist}` : musicItem.title;
          for (const p of others) {
            try {
              const res = await p.search(searchQuery, 1, "music", userVars);
              const ranked = rankCandidates(musicItem, res && res.data || [], 55);
              if (ranked[0]) {
                const lrc = await p.getLyric(ranked[0], userVars);
                if (lrc && lrc.rawLrc) return lrc;
              }
            } catch (e) {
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
            }
          }
          throw new Error("\u672A\u80FD\u8BC6\u522B\u8BE5\u6B4C\u5355\u94FE\u63A5\u6216\u6B4C\u5355\u4E3A\u7A7A");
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
            }
          }
          throw new Error("\u672A\u80FD\u8BC6\u522B\u8BE5\u5355\u66F2\u94FE\u63A5");
        },
        async getTopLists() {
          const settled = await Promise.all(
            providers.map((p) => p.getTopLists ? p.getTopLists().catch(() => []) : Promise.resolve([]))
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
        }
      };
    }
    module2.exports = {
      createAggregatedPlugin: createAggregatedPlugin2
    };
  }
});

// src/entries/plugin.js
var netease = require_netease();
var kugou = require_kugou();
var qq = require_qq();
var { createAggregatedPlugin } = require_createAggregatedPlugin();
module.exports = createAggregatedPlugin([netease, kugou, qq], {
  platform: "\u591A\u5E73\u53F0\u805A\u5408\u97F3\u4E50",
  version: "1.0.0",
  author: "MusicFree Multi-Platform",
  srcUrl: "https://raw.githubusercontent.com/LHCstat/abc/main/dist/plugin.js",
  description: "\u805A\u5408\u7F51\u6613\u4E91\u97F3\u4E50\u3001\u9177\u72D7\u97F3\u4E50\u3001QQ\u97F3\u4E50\uFF0C\u652F\u6301\u8DE8\u5E73\u53F0\u641C\u7D22\u3001\u81EA\u52A8\u97F3\u6E90\u5207\u6362\u3001\u6B4C\u8BCD\u3001\u97F3\u8D28\u9009\u62E9\u4E0E\u6B4C\u5355\u5BFC\u5165\u3002"
});
