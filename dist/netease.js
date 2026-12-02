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
var require_netease = __commonJS({
    "src/providers/netease.js": function (exports2, module2) {
        "use strict";
        var qs = require("qs");
        var _a = require_http(), request = _a.request, normalizeUrl = _a.normalizeUrl;
        var MemoryCache = require_cache().MemoryCache;
        var cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1e3 });
        var REFERER = "https://music.163.com/";
        function getCookie(userVars) {
            if (userVars && userVars.netease_cookie && String(userVars.netease_cookie).trim()) {
                return String(userVars.netease_cookie).trim();
            }
            return "os=pc; appver=2.9.7";
        }
        function mapSong(s) {
            if (!s)
                return null;
            var artists = s.ar || s.artists || [];
            var albumObj = s.al || s.album || {};
            var fee = typeof s.fee === "number" ? s.fee : s.privilege ? s.privilege.fee : 0;
            return {
                id: String(s.id),
                title: s.name || "\u672A\u77E5\u6B4C\u66F2",
                artist: artists.map(function (a) { return a.name; }).filter(Boolean).join(" / ") || "\u672A\u77E5\u6B4C\u624B",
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
            if (!a)
                return null;
            var artists = a.artists || (a.artist ? [a.artist] : []);
            return {
                id: String(a.id),
                title: a.name || "\u672A\u77E5\u4E13\u8F91",
                artist: artists.map(function (x) { return x.name; }).filter(Boolean).join(" / ") || "\u672A\u77E5\u6B4C\u624B",
                artwork: normalizeUrl(a.picUrl || ""),
                description: a.description || "",
                date: a.publishTime ? new Date(a.publishTime).toISOString().slice(0, 10) : "",
                worksNum: a.size || 0,
                _provider: "netease"
            };
        }
        function mapArtist(ar) {
            if (!ar)
                return null;
            return {
                id: String(ar.id),
                name: ar.name || "\u672A\u77E5\u6B4C\u624B",
                avatar: normalizeUrl(ar.picUrl || ar.img1v1Url || ""),
                worksNum: ar.musicSize || 0,
                _provider: "netease"
            };
        }
        function mapPlaylist(p) {
            if (!p)
                return null;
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
        function search(query, page, type, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var pageSize, offset, typeMap, neType, cacheKey, cached, res, result, data, total, out;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            pageSize = 20;
                            offset = (Math.max(1, page || 1) - 1) * pageSize;
                            typeMap = {
                                music: 1,
                                album: 10,
                                artist: 100,
                                playlist: 1e3,
                                sheet: 1e3
                            };
                            neType = typeMap[type];
                            if (!neType)
                                return [2, { isEnd: true, data: [] }];
                            cacheKey = "ne:search:".concat(type, ":").concat(page, ":").concat(query);
                            cached = cache.get(cacheKey);
                            if (cached)
                                return [2, cached];
                            return [4, request({
                                    method: "POST",
                                    url: "https://music.163.com/api/cloudsearch/pc",
                                    data: qs.stringify({
                                        s: query,
                                        type: neType,
                                        offset: offset,
                                        limit: pageSize,
                                        total: true
                                    }),
                                    headers: {
                                        Referer: REFERER,
                                        "Content-Type": "application/x-www-form-urlencoded",
                                        Cookie: getCookie(userVars)
                                    }
                                })];
                        case 1:
                            res = _a.sent();
                            result = res.data && res.data.result || {};
                            data = [];
                            total = 0;
                            if (type === "music") {
                                data = (result.songs || []).map(mapSong).filter(Boolean);
                                total = result.songCount || 0;
                            }
                            else if (type === "album") {
                                data = (result.albums || []).map(mapAlbum).filter(Boolean);
                                total = result.albumCount || 0;
                            }
                            else if (type === "artist") {
                                data = (result.artists || []).map(mapArtist).filter(Boolean);
                                total = result.artistCount || 0;
                            }
                            else if (type === "playlist" || type === "sheet") {
                                data = (result.playlists || []).map(mapPlaylist).filter(Boolean);
                                total = result.playlistCount || 0;
                            }
                            out = {
                                isEnd: offset + data.length >= total || data.length === 0,
                                data: data
                            };
                            cache.set(cacheKey, out, 3 * 60 * 1e3);
                            return [2, out];
                    }
                });
            });
        }
        var QUALITY_LEVELS = {
            low: ["standard"],
            standard: ["standard", "higher"],
            high: ["exhigh", "higher", "standard"],
            super: ["lossless", "exhigh", "standard"]
        };
        function getMediaSource(musicItem, quality, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var q, levels, cookie, levels_1, levels_1_1, level, cacheKey, cached, res, item, result, e_1_1;
                var e_1, _a;
                return __generator(this, function (_b) {
                    switch (_b.label) {
                        case 0:
                            q = quality || "standard";
                            levels = QUALITY_LEVELS[q] || ["standard"];
                            cookie = getCookie(userVars);
                            _b.label = 1;
                        case 1:
                            _b.trys.push([1, 6, 7, 8]);
                            levels_1 = __values(levels), levels_1_1 = levels_1.next();
                            _b.label = 2;
                        case 2:
                            if (!!levels_1_1.done) return [3, 5];
                            level = levels_1_1.value;
                            cacheKey = "ne:src:".concat(musicItem.id, ":").concat(level, ":").concat(cookie.slice(0, 16));
                            cached = cache.get(cacheKey);
                            if (cached !== void 0) {
                                if (cached)
                                    return [2, cached];
                                return [3, 4];
                            }
                            return [4, request({
                                    method: "POST",
                                    url: "https://music.163.com/api/song/enhance/player/url/v1",
                                    data: qs.stringify({
                                        ids: JSON.stringify([Number(musicItem.id)]),
                                        level: level,
                                        encodeType: "mp3"
                                    }),
                                    headers: {
                                        Referer: REFERER,
                                        "Content-Type": "application/x-www-form-urlencoded",
                                        Cookie: cookie
                                    }
                                })];
                        case 3:
                            res = _b.sent();
                            item = res.data && res.data.data && res.data.data[0];
                            if (!item || item.code !== 200 || !item.url) {
                                cache.set(cacheKey, null, 60 * 1e3);
                                return [3, 4];
                            }
                            if (item.freeTrialInfo != null) {
                                cache.set(cacheKey, null, 60 * 1e3);
                                return [2, null];
                            }
                            if (musicItem.duration > 90 && item.time > 0 && item.time < musicItem.duration * 1e3 * 0.65) {
                                cache.set(cacheKey, null, 60 * 1e3);
                                return [2, null];
                            }
                            result = {
                                url: normalizeUrl(item.url),
                                maxAge: 1e3,
                                quality: q
                            };
                            cache.set(cacheKey, result, 15 * 60 * 1e3);
                            return [2, result];
                        case 4:
                            levels_1_1 = levels_1.next();
                            return [3, 2];
                        case 5: return [3, 8];
                        case 6:
                            e_1_1 = _b.sent();
                            e_1 = { error: e_1_1 };
                            return [3, 8];
                        case 7:
                            try {
                                if (levels_1_1 && !levels_1_1.done && (_a = levels_1.return)) _a.call(levels_1);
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
                var cacheKey, cached, res, rawLrc, translation, out;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            cacheKey = "ne:lrc:".concat(musicItem.id);
                            cached = cache.get(cacheKey);
                            if (cached)
                                return [2, cached];
                            return [4, request({
                                    method: "GET",
                                    url: "https://music.163.com/api/song/lyric",
                                    params: {
                                        id: musicItem.id,
                                        lv: 1,
                                        kv: 1,
                                        tv: -1
                                    },
                                    headers: { Referer: REFERER }
                                })];
                        case 1:
                            res = _a.sent();
                            rawLrc = res.data && res.data.lrc ? res.data.lrc.lyric : "";
                            if (!rawLrc)
                                return [2, null];
                            translation = res.data && res.data.tlyric && res.data.tlyric.lyric ? res.data.tlyric.lyric : void 0;
                            out = translation ? { rawLrc: rawLrc, translation: translation } : { rawLrc: rawLrc };
                            cache.set(cacheKey, out, 30 * 60 * 1e3);
                            return [2, out];
                    }
                });
            });
        }
        function getMusicInfo(musicItem, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var res, song;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, request({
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
                            })];
                        case 1:
                            res = _a.sent();
                            song = res.data && res.data.songs && res.data.songs[0];
                            return [2, mapSong(song) || {}];
                    }
                });
            });
        }
        function getAlbumInfo(albumItem, page, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var res, songs, albumObj;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, request({
                                method: "GET",
                                url: "https://music.163.com/api/v1/album/".concat(albumItem.id),
                                headers: { Referer: REFERER, Cookie: getCookie(userVars) }
                            })];
                        case 1:
                            res = _a.sent();
                            songs = (res.data && res.data.songs ? res.data.songs : []).map(mapSong).filter(Boolean);
                            albumObj = res.data && res.data.album ? mapAlbum(res.data.album) : void 0;
                            return [2, {
                                    isEnd: true,
                                    musicList: songs,
                                    albumItem: page === 1 ? albumObj : void 0
                                }];
                    }
                });
            });
        }
        function getArtistWorks(artistItem, page, type, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var res, songs, limit, offset, res, albums;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!(type === "music")) return [3, 2];
                            return [4, request({
                                    method: "GET",
                                    url: "https://music.163.com/api/artist/".concat(artistItem.id),
                                    headers: { Referer: REFERER, Cookie: getCookie(userVars) }
                                })];
                        case 1:
                            res = _a.sent();
                            songs = (res.data && res.data.hotSongs ? res.data.hotSongs : []).map(mapSong).filter(Boolean);
                            return [2, { isEnd: true, data: songs }];
                        case 2:
                            if (!(type === "album")) return [3, 4];
                            limit = 20;
                            offset = (Math.max(1, page || 1) - 1) * limit;
                            return [4, request({
                                    method: "GET",
                                    url: "https://music.163.com/api/artist/albums/".concat(artistItem.id),
                                    params: { offset: offset, limit: limit },
                                    headers: { Referer: REFERER, Cookie: getCookie(userVars) }
                                })];
                        case 3:
                            res = _a.sent();
                            albums = (res.data && res.data.hotAlbums ? res.data.hotAlbums : []).map(mapAlbum).filter(Boolean);
                            return [2, { isEnd: !res.data || !res.data.more, data: albums }];
                        case 4: return [2, { isEnd: true, data: [] }];
                    }
                });
            });
        }
        function fetchPlaylistById(playlistId, page, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var pageSize, curPage, res, pl, trackIds, tracksMap, _a, _b, t, start, sliceIds, missingIds, detailRes, _c, _d, s, musicList;
                var e_2, _e, e_3, _f;
                return __generator(this, function (_g) {
                    switch (_g.label) {
                        case 0:
                            pageSize = 50;
                            curPage = Math.max(1, page || 1);
                            return [4, request({
                                    method: "GET",
                                    url: "https://music.163.com/api/v6/playlist/detail",
                                    params: { id: playlistId, n: 1e3 },
                                    headers: { Referer: REFERER, Cookie: getCookie(userVars) }
                                })];
                        case 1:
                            res = _g.sent();
                            pl = res.data && res.data.playlist;
                            if (!pl)
                                return [2, { isEnd: true, musicList: [] }];
                            trackIds = (pl.trackIds || []).map(function (t) { return t.id; });
                            tracksMap = new Map();
                            try {
                                for (_a = __values(pl.tracks || []), _b = _a.next(); !_b.done; _b = _a.next()) {
                                    t = _b.value;
                                    tracksMap.set(t.id, mapSong(t));
                                }
                            }
                            catch (e_2_1) { e_2 = { error: e_2_1 }; }
                            finally {
                                try {
                                    if (_b && !_b.done && (_e = _a.return)) _e.call(_a);
                                }
                                finally { if (e_2) throw e_2.error; }
                            }
                            start = (curPage - 1) * pageSize;
                            sliceIds = trackIds.slice(start, start + pageSize);
                            missingIds = sliceIds.filter(function (id) { return !tracksMap.has(id); });
                            if (!(missingIds.length > 0)) return [3, 3];
                            return [4, request({
                                    method: "POST",
                                    url: "https://music.163.com/api/v3/song/detail",
                                    data: qs.stringify({
                                        c: JSON.stringify(missingIds.map(function (id) { return ({ id: id }); }))
                                    }),
                                    headers: {
                                        Referer: REFERER,
                                        "Content-Type": "application/x-www-form-urlencoded",
                                        Cookie: getCookie(userVars)
                                    }
                                })];
                        case 2:
                            detailRes = _g.sent();
                            try {
                                for (_c = __values(detailRes.data && detailRes.data.songs || []), _d = _c.next(); !_d.done; _d = _c.next()) {
                                    s = _d.value;
                                    tracksMap.set(s.id, mapSong(s));
                                }
                            }
                            catch (e_3_1) { e_3 = { error: e_3_1 }; }
                            finally {
                                try {
                                    if (_d && !_d.done && (_f = _c.return)) _f.call(_c);
                                }
                                finally { if (e_3) throw e_3.error; }
                            }
                            _g.label = 3;
                        case 3:
                            musicList = sliceIds.map(function (id) { return tracksMap.get(id); }).filter(Boolean);
                            return [2, {
                                    isEnd: start + pageSize >= trackIds.length || sliceIds.length === 0,
                                    musicList: musicList,
                                    playlistItem: curPage === 1 ? mapPlaylist(pl) : void 0
                                }];
                    }
                });
            });
        }
        function getPlaylistInfo(playlistItem, page, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                return __generator(this, function (_a) {
                    return [2, fetchPlaylistById(playlistItem.id, page, userVars)];
                });
            });
        }
        function extractPlaylistId(urlLike) {
            if (!urlLike || typeof urlLike !== "string")
                return null;
            var m1 = urlLike.match(/music\.163\.com\/.*[?&]id=(\d+)/i);
            if (m1)
                return m1[1];
            var m2 = urlLike.match(/music\.163\.com\/playlist\/(\d+)/i);
            if (m2)
                return m2[1];
            if (/^\d{5,15}$/.test(urlLike.trim()))
                return urlLike.trim();
            return null;
        }
        function extractMusicId(urlLike) {
            if (!urlLike || typeof urlLike !== "string")
                return null;
            var m1 = urlLike.match(/music\.163\.com\/.*song.*[?&]id=(\d+)/i);
            if (m1)
                return m1[1];
            var m2 = urlLike.match(/music\.163\.com\/song\/(\d+)/i);
            if (m2)
                return m2[1];
            return null;
        }
        function importPlaylist(urlLike, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var id, res;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            id = extractPlaylistId(urlLike);
                            if (!id)
                                return [2, null];
                            return [4, fetchPlaylistById(id, 1, userVars)];
                        case 1:
                            res = _a.sent();
                            return [2, res.musicList];
                    }
                });
            });
        }
        function importMusicItem(urlLike, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var id, info;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            id = extractMusicId(urlLike);
                            if (!id)
                                return [2, null];
                            return [4, getMusicInfo({ id: id }, userVars)];
                        case 1:
                            info = _a.sent();
                            return [2, info && info.id ? info : null];
                    }
                });
            });
        }
        function getTopLists() {
            return __awaiter(this, void 0, void 0, function () {
                var res, list;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, request({
                                method: "GET",
                                url: "https://music.163.com/api/toplist",
                                headers: { Referer: REFERER }
                            })];
                        case 1:
                            res = _a.sent();
                            list = (res.data && res.data.list ? res.data.list : []).map(function (t) { return ({
                                id: String(t.id),
                                title: t.name,
                                artwork: normalizeUrl(t.coverImgUrl || ""),
                                description: t.description || t.updateFrequency || "",
                                _provider: "netease"
                            }); });
                            return [2, [{ title: "\u7F51\u6613\u4E91\u699C\u5355", data: list }]];
                    }
                });
            });
        }
        function getTopListDetail(topListItem, page, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var res;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, fetchPlaylistById(topListItem.id, page || 1, userVars)];
                        case 1:
                            res = _a.sent();
                            return [2, {
                                    isEnd: res.isEnd,
                                    musicList: res.musicList,
                                    topListItem: res.playlistItem
                                }];
                    }
                });
            });
        }
        module2.exports = {
            name: "netease",
            platformName: "\u7F51\u6613\u4E91\u97F3\u4E50",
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
var netease = require_netease();
var createSinglePlugin = require_createSinglePlugin().createSinglePlugin;
module.exports = createSinglePlugin(netease, {
    platform: "\u7F51\u6613\u4E91\u97F3\u4E50",
    version: "1.0.1",
    author: "MusicFree Multi-Platform",
    srcUrl: "https://fastly.jsdelivr.net/gh/LHCstat/abc@main/dist/netease.js",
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
