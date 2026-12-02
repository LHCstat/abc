"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = function (cb, mod) { return function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
}; };
var require_http = __commonJS({
    "src/core/http.js": function (exports2, module2) {
        "use strict";
        var axios = require("axios");
        var DEFAULT_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
        function sleep(ms) {
            return new Promise(function (resolve) { return setTimeout(resolve, ms); });
        }
        function request(config, options) {
            return __awaiter(this, void 0, void 0, function () {
                var opts, retries, retryDelayMs, timeout, headers, finalConfig, lastErr, attempt, res, err_1, status, isRetryable;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            opts = options || {};
                            retries = typeof opts.retries === "number" ? opts.retries : 1;
                            retryDelayMs = typeof opts.retryDelayMs === "number" ? opts.retryDelayMs : 250;
                            timeout = config.timeout || 8e3;
                            headers = Object.assign({
                                "User-Agent": DEFAULT_UA
                            }, config.headers || {});
                            finalConfig = Object.assign({}, config, {
                                timeout: timeout,
                                headers: headers
                            });
                            lastErr = null;
                            attempt = 0;
                            _a.label = 1;
                        case 1:
                            if (!(attempt <= retries)) return [3, 7];
                            _a.label = 2;
                        case 2:
                            _a.trys.push([2, 4, , 6]);
                            return [4, axios(finalConfig)];
                        case 3:
                            res = _a.sent();
                            return [2, res];
                        case 4:
                            err_1 = _a.sent();
                            lastErr = err_1;
                            status = err_1 && err_1.response ? err_1.response.status : 0;
                            isRetryable = !status || status >= 500 || status === 429;
                            if (!isRetryable || attempt >= retries) {
                                return [3, 7];
                            }
                            return [4, sleep(retryDelayMs * (attempt + 1))];
                        case 5:
                            _a.sent();
                            return [3, 6];
                        case 6:
                            attempt++;
                            return [3, 1];
                        case 7: throw lastErr;
                    }
                });
            });
        }
        function normalizeUrl(url) {
            if (!url || typeof url !== "string")
                return "";
            var trimmed = url.trim();
            if (trimmed.startsWith("//")) {
                return "https:" + trimmed;
            }
            return trimmed;
        }
        module2.exports = {
            DEFAULT_UA: DEFAULT_UA,
            request: request,
            normalizeUrl: normalizeUrl
        };
    }
});
var require_cache = __commonJS({
    "src/core/cache.js": function (exports2, module2) {
        "use strict";
        var MemoryCache = (function () {
            function MemoryCache(options) {
                var opts = options || {};
                this.maxEntries = opts.maxEntries || 300;
                this.defaultTtlMs = opts.defaultTtlMs || 5 * 60 * 1e3;
                this.store = new Map();
            }
            MemoryCache.prototype.get = function (key) {
                var entry = this.store.get(key);
                if (!entry)
                    return void 0;
                if (entry.expiresAt > 0 && Date.now() > entry.expiresAt) {
                    this.store.delete(key);
                    return void 0;
                }
                return entry.value;
            };
            MemoryCache.prototype.set = function (key, value, ttlMs) {
                if (this.store.size >= this.maxEntries) {
                    var oldestKey = this.store.keys().next().value;
                    if (oldestKey !== void 0) {
                        this.store.delete(oldestKey);
                    }
                }
                var ttl = ttlMs === void 0 ? this.defaultTtlMs : ttlMs;
                this.store.set(key, {
                    value: value,
                    expiresAt: ttl > 0 ? Date.now() + ttl : 0
                });
            };
            MemoryCache.prototype.has = function (key) {
                return this.get(key) !== void 0;
            };
            MemoryCache.prototype.clear = function () {
                this.store.clear();
            };
            return MemoryCache;
        }());
        module2.exports = {
            MemoryCache: MemoryCache
        };
    }
});
var require_kugou = __commonJS({
    "src/providers/kugou.js": function (exports2, module2) {
        "use strict";
        var CryptoJS = require("crypto-js");
        var _a = require_http(), request = _a.request, normalizeUrl = _a.normalizeUrl;
        var MemoryCache = require_cache().MemoryCache;
        var cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1e3 });
        var KUGOU_MID = "1234567890abcdef1234567890abcdef";
        function mapSong(s) {
            if (!s || !s.hash)
                return null;
            var hash = String(s.hash).toLowerCase();
            var privilege = typeof s.privilege === "number" ? s.privilege : 0;
            var payType = typeof s.pay_type === "number" ? s.pay_type : 0;
            var title = s.songname || "";
            var artist = s.singername || "";
            if (!title && s.filename) {
                var parts = String(s.filename).split(" - ");
                if (parts.length >= 2) {
                    artist = artist || parts[0].trim();
                    title = parts.slice(1).join(" - ").trim();
                }
                else {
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
            if (!a)
                return null;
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
            if (!ar)
                return null;
            return {
                id: String(ar.singerid),
                name: ar.singername || "\u672A\u77E5\u6B4C\u624B",
                avatar: normalizeUrl(ar.imgurl ? String(ar.imgurl).replace("{size}", "400") : ""),
                worksNum: ar.songcount || 0,
                _provider: "kugou"
            };
        }
        function mapPlaylist(p) {
            if (!p)
                return null;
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
        function search(query, page, type) {
            return __awaiter(this, void 0, void 0, function () {
                var pageSize, curPage, cacheKey, cached, out, res, info, total, data, res, info, total, data, res, info, total, data, res, info, total, data;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            pageSize = 20;
                            curPage = Math.max(1, page || 1);
                            cacheKey = "kg:search:".concat(type, ":").concat(curPage, ":").concat(query);
                            cached = cache.get(cacheKey);
                            if (cached)
                                return [2, cached];
                            out = { isEnd: true, data: [] };
                            if (!(type === "music")) return [3, 2];
                            return [4, request({
                                    method: "GET",
                                    url: "http://msearchcdn.kugou.com/api/v3/search/song",
                                    params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
                                })];
                        case 1:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            data = info.map(mapSong).filter(Boolean);
                            out = { isEnd: curPage * pageSize >= total || data.length === 0, data: data };
                            return [3, 8];
                        case 2:
                            if (!(type === "album")) return [3, 4];
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/search/album",
                                    params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
                                })];
                        case 3:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            data = info.map(mapAlbum).filter(Boolean);
                            out = { isEnd: curPage * pageSize >= total || data.length === 0, data: data };
                            return [3, 8];
                        case 4:
                            if (!(type === "artist")) return [3, 6];
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/search/singer",
                                    params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
                                })];
                        case 5:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            data = info.map(mapArtist).filter(Boolean);
                            out = { isEnd: curPage * pageSize >= total || data.length === 0, data: data };
                            return [3, 8];
                        case 6:
                            if (!(type === "playlist" || type === "sheet")) return [3, 8];
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/search/special",
                                    params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 }
                                })];
                        case 7:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            data = info.map(mapPlaylist).filter(Boolean);
                            out = { isEnd: curPage * pageSize >= total || data.length === 0, data: data };
                            _a.label = 8;
                        case 8:
                            cache.set(cacheKey, out, 3 * 60 * 1e3);
                            return [2, out];
                    }
                });
            });
        }
        function getMediaSource(musicItem, quality) {
            return __awaiter(this, void 0, void 0, function () {
                var q, baseHash, candidates, candidates_1, candidates_1_1, hash, cacheKey, cached, key, res, d, audioUrl, result, e_1_1;
                var e_1, _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            q = quality || "standard";
                            baseHash = String(musicItem._hash || musicItem.id || "").toLowerCase();
                            if (!baseHash)
                                return [2, null];
                            candidates = [];
                            if (q === "super") {
                                if (musicItem._sqhash)
                                    candidates.push(musicItem._sqhash);
                                if (musicItem._hash320)
                                    candidates.push(musicItem._hash320);
                                candidates.push(baseHash);
                            }
                            else if (q === "high") {
                                if (musicItem._hash320)
                                    candidates.push(musicItem._hash320);
                                candidates.push(baseHash);
                            }
                            else {
                                candidates.push(baseHash);
                            }
                            _b.label = 1;
                        case 1:
                            _b.trys.push([1, 6, 7, 8]);
                            candidates_1 = __values(candidates), candidates_1_1 = candidates_1.next();
                            _b.label = 2;
                        case 2:
                            if (!!candidates_1_1.done) return [3, 5];
                            hash = candidates_1_1.value;
                            cacheKey = "kg:src:".concat(hash);
                            cached = cache.get(cacheKey);
                            if (cached !== void 0) {
                                if (cached)
                                    return [2, cached];
                                return [3, 4];
                            }
                            key = CryptoJS.MD5(hash + "kgcloudv2").toString();
                            return [4, request({
                                    method: "GET",
                                    url: "http://trackercdn.kugou.com/i/v2/",
                                    params: {
                                        cmd: 25,
                                        pid: 3,
                                        behavior: "play",
                                        hash: hash,
                                        key: key,
                                        appid: 1005,
                                        mid: KUGOU_MID,
                                        version: 9108
                                    }
                                })];
                        case 3:
                            res = _b.sent();
                            d = res.data;
                            if (!d || d.status !== 1 || !Array.isArray(d.url) || !d.url[0]) {
                                cache.set(cacheKey, null, 60 * 1e3);
                                return [3, 4];
                            }
                            audioUrl = normalizeUrl(d.url[0]);
                            if (audioUrl.includes("/preview/") || audioUrl.includes("preview")) {
                                cache.set(cacheKey, null, 60 * 1e3);
                                return [3, 4];
                            }
                            if (musicItem.duration > 90 && d.fileSize > 0 && d.fileSize < 5e5) {
                                cache.set(cacheKey, null, 60 * 1e3);
                                return [3, 4];
                            }
                            result = {
                                url: audioUrl,
                                maxAge: 1800,
                                quality: q
                            };
                            cache.set(cacheKey, result, 20 * 60 * 1e3);
                            return [2, result];
                        case 4:
                            candidates_1_1 = candidates_1.next();
                            return [3, 2];
                        case 5: return [3, 8];
                        case 6:
                            e_1_1 = _b.sent();
                            e_1 = { error: e_1_1 };
                            return [3, 8];
                        case 7:
                            try {
                                if (candidates_1_1 && !candidates_1_1.done && (_a = candidates_1.return)) _a.call(candidates_1);
                            }
                            finally { if (e_1) throw e_1.error; }
                            return [7];
                        case 8: return [2, null];
                    }
                });
            });
        }
        function getLyric(musicItem) {
            return __awaiter(this, void 0, void 0, function () {
                var hash, cacheKey, cached, keyword, searchRes, cand, dlRes, b64, rawLrc, out;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            hash = String(musicItem._hash || musicItem.id || "").toLowerCase();
                            cacheKey = "kg:lrc:".concat(hash, ":").concat(musicItem.title);
                            cached = cache.get(cacheKey);
                            if (cached)
                                return [2, cached];
                            keyword = musicItem.artist && musicItem.artist !== "\u672A\u77E5\u6B4C\u624B" ? "".concat(musicItem.artist, " - ").concat(musicItem.title) : musicItem.title;
                            return [4, request({
                                    method: "GET",
                                    url: "https://lyrics.kugou.com/search",
                                    params: {
                                        ver: 1,
                                        man: "yes",
                                        client: "pc",
                                        keyword: keyword,
                                        duration: (musicItem.duration || 0) * 1e3,
                                        hash: hash
                                    }
                                })];
                        case 1:
                            searchRes = _a.sent();
                            cand = searchRes.data && searchRes.data.candidates && searchRes.data.candidates[0];
                            if (!cand)
                                return [2, null];
                            return [4, request({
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
                                })];
                        case 2:
                            dlRes = _a.sent();
                            b64 = dlRes.data && dlRes.data.content;
                            if (!b64)
                                return [2, null];
                            rawLrc = CryptoJS.enc.Base64.parse(b64).toString(CryptoJS.enc.Utf8);
                            if (!rawLrc)
                                return [2, null];
                            out = { rawLrc: rawLrc };
                            cache.set(cacheKey, out, 30 * 60 * 1e3);
                            return [2, out];
                    }
                });
            });
        }
        function getMusicInfo(musicItem) {
            return __awaiter(this, void 0, void 0, function () {
                var hash, res, d, artwork;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            hash = String(musicItem._hash || musicItem.id || "").toLowerCase();
                            if (!hash)
                                return [2, {}];
                            return [4, request({
                                    method: "GET",
                                    url: "https://m.kugou.com/app/i/getSongInfo.php",
                                    params: { cmd: "playInfo", hash: hash },
                                    headers: { Referer: "https://m.kugou.com/" }
                                })];
                        case 1:
                            res = _a.sent();
                            d = res.data;
                            if (!d)
                                return [2, {}];
                            artwork = normalizeUrl((d.album_img || d.imgUrl || "").replace("{size}", "400"));
                            return [2, artwork ? { artwork: artwork } : {}];
                    }
                });
            });
        }
        function getAlbumInfo(albumItem, page) {
            return __awaiter(this, void 0, void 0, function () {
                var curPage, res, info, total, musicList;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            curPage = Math.max(1, page || 1);
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/album/song",
                                    params: { albumid: albumItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 }
                                })];
                        case 1:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            musicList = info.map(mapSong).filter(Boolean);
                            return [2, {
                                    isEnd: curPage * 30 >= total || musicList.length === 0,
                                    musicList: musicList
                                }];
                    }
                });
            });
        }
        function getArtistWorks(artistItem, page, type) {
            return __awaiter(this, void 0, void 0, function () {
                var curPage, res, info, total, data, res, info, total, data;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            curPage = Math.max(1, page || 1);
                            if (!(type === "music")) return [3, 2];
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/singer/song",
                                    params: { singerid: artistItem.id, page: curPage, pagesize: 30, sorttype: 2, plat: 0, version: 9108 }
                                })];
                        case 1:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            data = info.map(mapSong).filter(Boolean);
                            return [2, { isEnd: curPage * 30 >= total || data.length === 0, data: data }];
                        case 2:
                            if (!(type === "album")) return [3, 4];
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/singer/album",
                                    params: { singerid: artistItem.id, page: curPage, pagesize: 20, plat: 0, version: 9108 }
                                })];
                        case 3:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            data = info.map(mapAlbum).filter(Boolean);
                            return [2, { isEnd: curPage * 20 >= total || data.length === 0, data: data }];
                        case 4: return [2, { isEnd: true, data: [] }];
                    }
                });
            });
        }
        function getPlaylistInfo(playlistItem, page) {
            return __awaiter(this, void 0, void 0, function () {
                var curPage, res, info, total, musicList;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            curPage = Math.max(1, page || 1);
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/special/song",
                                    params: { specialid: playlistItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 }
                                })];
                        case 1:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            musicList = info.map(mapSong).filter(Boolean);
                            return [2, {
                                    isEnd: curPage * 30 >= total || musicList.length === 0,
                                    musicList: musicList
                                }];
                    }
                });
            });
        }
        function extractSpecialId(urlLike) {
            if (!urlLike || typeof urlLike !== "string")
                return null;
            var m1 = urlLike.match(/kugou\.com\/.*special\/single\/(\d+)/i);
            if (m1)
                return m1[1];
            var m2 = urlLike.match(/specialid=(\d+)/i);
            if (m2)
                return m2[1];
            return null;
        }
        function importPlaylist(urlLike) {
            return __awaiter(this, void 0, void 0, function () {
                var id, res;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            id = extractSpecialId(urlLike);
                            if (!id)
                                return [2, null];
                            return [4, getPlaylistInfo({ id: id }, 1)];
                        case 1:
                            res = _a.sent();
                            return [2, res.musicList];
                    }
                });
            });
        }
        function importMusicItem(urlLike) {
            return __awaiter(this, void 0, void 0, function () {
                var m, hash, res, d;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!urlLike || typeof urlLike !== "string")
                                return [2, null];
                            m = urlLike.match(/kugou\.com\/.*hash=([a-f0-9]{32})/i);
                            if (!m)
                                return [2, null];
                            hash = m[1].toLowerCase();
                            return [4, request({
                                    method: "GET",
                                    url: "https://m.kugou.com/app/i/getSongInfo.php",
                                    params: { cmd: "playInfo", hash: hash },
                                    headers: { Referer: "https://m.kugou.com/" }
                                })];
                        case 1:
                            res = _a.sent();
                            d = res.data;
                            if (!d || !d.songName)
                                return [2, null];
                            return [2, {
                                    id: hash,
                                    title: d.songName,
                                    artist: d.author_name || "\u672A\u77E5\u6B4C\u624B",
                                    artwork: normalizeUrl((d.album_img || d.imgUrl || "").replace("{size}", "400")),
                                    duration: Number(d.timeLength || 0),
                                    _provider: "kugou",
                                    _hash: hash
                                }];
                    }
                });
            });
        }
        function getTopLists() {
            return __awaiter(this, void 0, void 0, function () {
                var res, info, data;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, request({
                                method: "GET",
                                url: "http://mobilecdnbj.kugou.com/api/v3/rank/list",
                                params: { plat: 0, version: 9108, withsong: 0 }
                            })];
                        case 1:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            data = info.map(function (r) { return ({
                                id: String(r.rankid),
                                title: r.rankname,
                                artwork: normalizeUrl((r.imgurl || "").replace("{size}", "400")),
                                description: r.intro || "",
                                _provider: "kugou"
                            }); });
                            return [2, [{ title: "\u9177\u72D7\u699C\u5355", data: data }]];
                    }
                });
            });
        }
        function getTopListDetail(topListItem, page) {
            return __awaiter(this, void 0, void 0, function () {
                var curPage, res, info, total, musicList;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            curPage = Math.max(1, page || 1);
                            return [4, request({
                                    method: "GET",
                                    url: "http://mobilecdnbj.kugou.com/api/v3/rank/song",
                                    params: { rankid: topListItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 }
                                })];
                        case 1:
                            res = _a.sent();
                            info = res.data && res.data.data && res.data.data.info || [];
                            total = res.data && res.data.data && res.data.data.total || 0;
                            musicList = info.map(mapSong).filter(Boolean);
                            return [2, {
                                    isEnd: curPage * 30 >= total || musicList.length === 0,
                                    musicList: musicList
                                }];
                    }
                });
            });
        }
        module2.exports = {
            name: "kugou",
            platformName: "\u9177\u72D7\u97F3\u4E50",
            search: search,
            getMediaSource: getMediaSource,
            getLyric: getLyric,
            getMusicInfo: getMusicInfo,
            getAlbumInfo: getAlbumInfo,
            getArtistWorks: getArtistWorks,
            getPlaylistInfo: getPlaylistInfo,
            importPlaylist: importPlaylist,
            importMusicItem: importMusicItem,
            getTopLists: getTopLists,
            getTopListDetail: getTopListDetail
        };
    }
});
var require_createSinglePlugin = __commonJS({
    "src/plugins/createSinglePlugin.js": function (exports2, module2) {
        "use strict";
        function getUserVars() {
            try {
                if (typeof env !== "undefined" && env && typeof env.getUserVariables === "function") {
                    return env.getUserVariables() || {};
                }
            }
            catch (e) {
            }
            return {};
        }
        function createSinglePlugin2(provider, meta) {
            var m = meta || {};
            return {
                platform: m.platform || provider.platformName,
                version: m.version || "1.0.0",
                author: m.author || "MusicFree Multi-Platform",
                description: m.description || "".concat(provider.platformName, "\u5B98\u65B9\u516C\u5F00\u63A5\u53E3\u63D2\u4EF6"),
                srcUrl: m.srcUrl || void 0,
                supportedSearchType: m.supportedSearchType || ["music", "album", "artist", "playlist"],
                userVariables: m.userVariables || void 0,
                hints: m.hints || void 0,
                search: function (query, page, type) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            return [2, provider.search(query, page, type, getUserVars())];
                        });
                    });
                },
                getMediaSource: function (musicItem, quality) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            return [2, provider.getMediaSource(musicItem, quality, getUserVars())];
                        });
                    });
                },
                getLyric: function (musicItem) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getLyric)
                                return [2, null];
                            return [2, provider.getLyric(musicItem, getUserVars())];
                        });
                    });
                },
                getMusicInfo: function (musicItem) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getMusicInfo)
                                return [2, {}];
                            return [2, provider.getMusicInfo(musicItem, getUserVars())];
                        });
                    });
                },
                getAlbumInfo: function (albumItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getAlbumInfo)
                                return [2, { isEnd: true, musicList: [] }];
                            return [2, provider.getAlbumInfo(albumItem, page, getUserVars())];
                        });
                    });
                },
                getArtistWorks: function (artistItem, page, type) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getArtistWorks)
                                return [2, { isEnd: true, data: [] }];
                            return [2, provider.getArtistWorks(artistItem, page, type, getUserVars())];
                        });
                    });
                },
                getPlaylistInfo: function (playlistItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getPlaylistInfo)
                                return [2, { isEnd: true, musicList: [] }];
                            return [2, provider.getPlaylistInfo(playlistItem, page, getUserVars())];
                        });
                    });
                },
                getMusicSheetInfo: function (playlistItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getPlaylistInfo)
                                return [2, { isEnd: true, musicList: [] }];
                            return [2, provider.getPlaylistInfo(playlistItem, page, getUserVars())];
                        });
                    });
                },
                importPlaylist: function (urlLike) {
                    return __awaiter(this, void 0, void 0, function () {
                        var res;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (!provider.importPlaylist)
                                        throw new Error("\u6682\u4E0D\u652F\u6301\u5BFC\u5165\u6B4C\u5355");
                                    return [4, provider.importPlaylist(urlLike, getUserVars())];
                                case 1:
                                    res = _a.sent();
                                    if (!res || res.length === 0)
                                        throw new Error("\u672A\u80FD\u89E3\u6790\u8BE5\u6B4C\u5355\u94FE\u63A5\u6216\u6B4C\u5355\u4E3A\u7A7A");
                                    return [2, res];
                            }
                        });
                    });
                },
                importMusicSheet: function (urlLike) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            return [2, this.importPlaylist(urlLike)];
                        });
                    });
                },
                importMusicItem: function (urlLike) {
                    return __awaiter(this, void 0, void 0, function () {
                        var res;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    if (!provider.importMusicItem)
                                        throw new Error("\u6682\u4E0D\u652F\u6301\u5BFC\u5165\u5355\u66F2");
                                    return [4, provider.importMusicItem(urlLike, getUserVars())];
                                case 1:
                                    res = _a.sent();
                                    if (!res)
                                        throw new Error("\u672A\u80FD\u89E3\u6790\u8BE5\u5355\u66F2\u94FE\u63A5");
                                    return [2, res];
                            }
                        });
                    });
                },
                getTopLists: function () {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getTopLists)
                                return [2, []];
                            return [2, provider.getTopLists()];
                        });
                    });
                },
                getTopListDetail: function (topListItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            if (!provider.getTopListDetail)
                                return [2, { isEnd: true, musicList: [] }];
                            return [2, provider.getTopListDetail(topListItem, page, getUserVars())];
                        });
                    });
                }
            };
        }
        module2.exports = {
            createSinglePlugin: createSinglePlugin2
        };
    }
});
var kugou = require_kugou();
var createSinglePlugin = require_createSinglePlugin().createSinglePlugin;
module.exports = createSinglePlugin(kugou, {
    platform: "\u9177\u72D7\u97F3\u4E50",
    version: "1.0.1",
    author: "MusicFree Multi-Platform",
    srcUrl: "https://fastly.jsdelivr.net/gh/LHCstat/abc@main/dist/kugou.js",
    description: "\u9177\u72D7\u97F3\u4E50\u5B98\u65B9\u516C\u5F00\u63A5\u53E3\u63D2\u4EF6\uFF0C\u652F\u6301\u641C\u7D22\u3001\u591A\u97F3\u8D28\u64AD\u653E\u3001\u6B4C\u8BCD\u3001\u6B4C\u624B\u4E13\u8F91\u4E0E\u6B4C\u5355\u5BFC\u5165\u3002",
    supportedSearchType: ["music", "album", "artist", "playlist"],
    hints: {
        importPlaylist: ["\u652F\u6301\u9177\u72D7\u6B4C\u5355\u94FE\u63A5\uFF08\u5305\u542B special/single/ID \u6216 specialid=ID\uFF09"]
    }
});
