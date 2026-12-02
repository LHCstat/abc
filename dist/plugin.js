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
                var q, baseHash, candidates, candidates_1, candidates_1_1, hash, cacheKey, cached, key, res, d, audioUrl, result, e_4_1;
                var e_4, _a;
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
                            e_4_1 = _b.sent();
                            e_4 = { error: e_4_1 };
                            return [3, 8];
                        case 7:
                            try {
                                if (candidates_1_1 && !candidates_1_1.done && (_a = candidates_1.return)) _a.call(candidates_1);
                            }
                            finally { if (e_4) throw e_4.error; }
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
var require_qq = __commonJS({
    "src/providers/qq.js": function (exports2, module2) {
        "use strict";
        var _a = require_http(), request = _a.request, normalizeUrl = _a.normalizeUrl;
        var MemoryCache = require_cache().MemoryCache;
        var cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1e3 });
        var REFERER = "https://y.qq.com/";
        function getQQAuth(userVars) {
            var cookie = userVars && userVars.qq_cookie ? String(userVars.qq_cookie).trim() : "";
            var uin = "0";
            if (cookie) {
                var m = cookie.match(/(?:^|;\s*)uin=o?(\d+)/i);
                if (m)
                    uin = m[1];
            }
            return { cookie: cookie, uin: uin };
        }
        function mapSong(s) {
            if (!s)
                return null;
            var songmid = s.songmid || s.mid;
            if (!songmid)
                return null;
            var albummid = s.albummid || (s.album ? s.album.mid : "");
            var mediaMid = s.strMediaMid || s.media_mid || (s.file ? s.file.media_mid : "") || songmid;
            var payplay = s.pay ? typeof s.pay.payplay === "number" ? s.pay.payplay : s.pay.pay_play : 0;
            return {
                id: String(songmid),
                title: s.songname || s.name || "\u672A\u77E5\u6B4C\u66F2",
                artist: (s.singer || []).map(function (a) { return a.name; }).filter(Boolean).join(" / ") || "\u672A\u77E5\u6B4C\u624B",
                album: s.albumname || (s.album ? s.album.name : "") || "",
                artwork: albummid ? "https://y.gtimg.cn/music/photo_new/T002R300x300M000".concat(albummid, ".jpg") : "",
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
            if (!a || !a.albumMID)
                return null;
            return {
                id: String(a.albumMID),
                title: a.albumName || "\u672A\u77E5\u4E13\u8F91",
                artist: a.singerName || "\u672A\u77E5\u6B4C\u624B",
                artwork: normalizeUrl(a.albumPic || "https://y.gtimg.cn/music/photo_new/T002R300x300M000".concat(a.albumMID, ".jpg")),
                date: a.publicTime || "",
                worksNum: a.song_count || 0,
                _provider: "qq"
            };
        }
        function mapPlaylist(p) {
            if (!p)
                return null;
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
        function search(query, page, type) {
            return __awaiter(this, void 0, void 0, function () {
                var curPage, pageSize, cacheKey, cached, out, res, songObj, list, total, data, res, albumObj, list, total, data, res, list, total, data;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            curPage = Math.max(1, page || 1);
                            pageSize = 20;
                            cacheKey = "qq:search:".concat(type, ":").concat(curPage, ":").concat(query);
                            cached = cache.get(cacheKey);
                            if (cached)
                                return [2, cached];
                            out = { isEnd: true, data: [] };
                            if (!(type === "music")) return [3, 2];
                            return [4, request({
                                    method: "GET",
                                    url: "https://c.y.qq.com/soso/fcgi-bin/client_search_cp",
                                    params: { p: curPage, n: pageSize, w: query, format: "json", cr: 1, g_tk: 5381 },
                                    headers: { Referer: REFERER }
                                })];
                        case 1:
                            res = _a.sent();
                            songObj = res.data && res.data.data && res.data.data.song || {};
                            list = songObj.list || [];
                            total = songObj.totalnum || 0;
                            data = list.map(mapSong).filter(Boolean);
                            out = { isEnd: curPage * pageSize >= total || data.length === 0, data: data };
                            return [3, 6];
                        case 2:
                            if (!(type === "album")) return [3, 4];
                            return [4, request({
                                    method: "GET",
                                    url: "https://c.y.qq.com/soso/fcgi-bin/client_search_cp",
                                    params: { p: curPage, n: pageSize, w: query, t: 8, format: "json", g_tk: 5381 },
                                    headers: { Referer: REFERER }
                                })];
                        case 3:
                            res = _a.sent();
                            albumObj = res.data && res.data.data && res.data.data.album || {};
                            list = albumObj.list || [];
                            total = albumObj.totalnum || 0;
                            data = list.map(mapAlbum).filter(Boolean);
                            out = { isEnd: curPage * pageSize >= total || data.length === 0, data: data };
                            return [3, 6];
                        case 4:
                            if (!(type === "playlist" || type === "sheet")) return [3, 6];
                            return [4, request({
                                    method: "GET",
                                    url: "https://c.y.qq.com/soso/fcgi-bin/client_music_search_songlist",
                                    params: {
                                        remoteplace: "txt.yqq.playlist",
                                        page_no: curPage - 1,
                                        num_per_page: pageSize,
                                        query: query,
                                        format: "json"
                                    },
                                    headers: { Referer: REFERER }
                                })];
                        case 5:
                            res = _a.sent();
                            list = res.data && res.data.data && res.data.data.list || [];
                            total = res.data && res.data.data && res.data.data.sum || 0;
                            data = list.map(mapPlaylist).filter(Boolean);
                            out = { isEnd: curPage * pageSize >= total || data.length === 0, data: data };
                            _a.label = 6;
                        case 6:
                            cache.set(cacheKey, out, 3 * 60 * 1e3);
                            return [2, out];
                    }
                });
            });
        }
        var QUALITY_FILENAMES = {
            super: function (mid) { return ["F000".concat(mid, ".flac"), "M800".concat(mid, ".mp3"), "M500".concat(mid, ".mp3"), "C400".concat(mid, ".m4a")]; },
            high: function (mid) { return ["M800".concat(mid, ".mp3"), "M500".concat(mid, ".mp3"), "C400".concat(mid, ".m4a")]; },
            standard: function (mid) { return ["M500".concat(mid, ".mp3"), "C400".concat(mid, ".m4a")]; },
            low: function (mid) { return ["C400".concat(mid, ".m4a"), "M500".concat(mid, ".mp3")]; }
        };
        function getMediaSource(musicItem, quality, userVars) {
            return __awaiter(this, void 0, void 0, function () {
                var q, songmid, mediaMid, _a, cookie, uin, fnGen, filenames, filenames_1, filenames_1_1, filename, cacheKey, cached, headers, res, data, info, sip, result, e_5_1;
                var e_5, _b;
                return __generator(this, function (_c) {
                    switch (_c.label) {
                        case 0:
                            q = quality || "standard";
                            songmid = musicItem._songmid || musicItem.id;
                            mediaMid = musicItem._mediaMid || songmid;
                            _a = getQQAuth(userVars), cookie = _a.cookie, uin = _a.uin;
                            fnGen = QUALITY_FILENAMES[q] || QUALITY_FILENAMES.standard;
                            filenames = fnGen(mediaMid);
                            _c.label = 1;
                        case 1:
                            _c.trys.push([1, 6, 7, 8]);
                            filenames_1 = __values(filenames), filenames_1_1 = filenames_1.next();
                            _c.label = 2;
                        case 2:
                            if (!!filenames_1_1.done) return [3, 5];
                            filename = filenames_1_1.value;
                            cacheKey = "qq:src:".concat(songmid, ":").concat(filename, ":").concat(uin);
                            cached = cache.get(cacheKey);
                            if (cached !== void 0) {
                                if (cached)
                                    return [2, cached];
                                return [3, 4];
                            }
                            headers = {
                                Referer: REFERER,
                                "Content-Type": "application/json"
                            };
                            if (cookie)
                                headers.Cookie = cookie;
                            return [4, request({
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
                                                uin: uin,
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
                                    headers: headers
                                })];
                        case 3:
                            res = _c.sent();
                            data = res.data && res.data.req_0 && res.data.req_0.data;
                            info = data && data.midurlinfo && data.midurlinfo[0];
                            sip = data && data.sip && (data.sip[0] || data.sip[1]) || "https://ws.stream.qqmusic.qq.com/";
                            if (!info || !info.purl) {
                                cache.set(cacheKey, null, 60 * 1e3);
                                return [3, 4];
                            }
                            result = {
                                url: normalizeUrl(sip + info.purl),
                                headers: { Referer: REFERER },
                                maxAge: 1800,
                                quality: q
                            };
                            cache.set(cacheKey, result, 20 * 60 * 1e3);
                            return [2, result];
                        case 4:
                            filenames_1_1 = filenames_1.next();
                            return [3, 2];
                        case 5: return [3, 8];
                        case 6:
                            e_5_1 = _c.sent();
                            e_5 = { error: e_5_1 };
                            return [3, 8];
                        case 7:
                            try {
                                if (filenames_1_1 && !filenames_1_1.done && (_b = filenames_1.return)) _b.call(filenames_1);
                            }
                            finally { if (e_5) throw e_5.error; }
                            return [7];
                        case 8: return [2, null];
                    }
                });
            });
        }
        function getLyric(musicItem) {
            return __awaiter(this, void 0, void 0, function () {
                var songmid, cacheKey, cached, res, rawLrc, translation, out;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            songmid = musicItem._songmid || musicItem.id;
                            cacheKey = "qq:lrc:".concat(songmid);
                            cached = cache.get(cacheKey);
                            if (cached)
                                return [2, cached];
                            return [4, request({
                                    method: "GET",
                                    url: "https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg",
                                    params: {
                                        songmid: songmid,
                                        format: "json",
                                        nobase64: 1,
                                        g_tk: 5381
                                    },
                                    headers: { Referer: REFERER }
                                })];
                        case 1:
                            res = _a.sent();
                            rawLrc = res.data && res.data.lyric ? res.data.lyric : "";
                            if (!rawLrc)
                                return [2, null];
                            translation = res.data && res.data.trans ? res.data.trans : void 0;
                            out = translation ? { rawLrc: rawLrc, translation: translation } : { rawLrc: rawLrc };
                            cache.set(cacheKey, out, 30 * 60 * 1e3);
                            return [2, out];
                    }
                });
            });
        }
        function getAlbumInfo(albumItem, page) {
            return __awaiter(this, void 0, void 0, function () {
                var res, list, musicList;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, request({
                                method: "GET",
                                url: "https://c.y.qq.com/v8/fcg-bin/fcg_v8_album_info_cp.fcg",
                                params: { albummid: albumItem.id, format: "json", g_tk: 5381 },
                                headers: { Referer: REFERER }
                            })];
                        case 1:
                            res = _a.sent();
                            list = res.data && res.data.data && res.data.data.list || [];
                            musicList = list.map(mapSong).filter(Boolean);
                            return [2, {
                                    isEnd: true,
                                    musicList: musicList,
                                    albumItem: page === 1 && res.data && res.data.data ? {
                                        description: res.data.data.desc || "",
                                        date: res.data.data.aDate || ""
                                    } : void 0
                                }];
                    }
                });
            });
        }
        function getPlaylistInfo(playlistItem, page) {
            return __awaiter(this, void 0, void 0, function () {
                var res, cd, musicList;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0: return [4, request({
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
                            })];
                        case 1:
                            res = _a.sent();
                            cd = res.data && res.data.cdlist && res.data.cdlist[0];
                            if (!cd)
                                return [2, { isEnd: true, musicList: [] }];
                            musicList = (cd.songlist || []).map(mapSong).filter(Boolean);
                            return [2, {
                                    isEnd: true,
                                    musicList: musicList,
                                    playlistItem: page === 1 ? {
                                        title: cd.dissname,
                                        artwork: normalizeUrl(cd.logo || ""),
                                        description: cd.desc || ""
                                    } : void 0
                                }];
                    }
                });
            });
        }
        function extractDisstid(urlLike) {
            if (!urlLike || typeof urlLike !== "string")
                return null;
            var m1 = urlLike.match(/y\.qq\.com\/.*playlist\/(\d+)/i);
            if (m1)
                return m1[1];
            var m2 = urlLike.match(/[?&]id=(\d+)/i);
            if (m2 && urlLike.includes("qq.com"))
                return m2[1];
            return null;
        }
        function importPlaylist(urlLike) {
            return __awaiter(this, void 0, void 0, function () {
                var id, res;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            id = extractDisstid(urlLike);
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
                var m, songmid, res;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            if (!urlLike || typeof urlLike !== "string")
                                return [2, null];
                            m = urlLike.match(/y\.qq\.com\/.*songDetail\/([a-zA-Z0-9]+)/i);
                            if (!m)
                                return [2, null];
                            songmid = m[1];
                            return [4, search(songmid, 1, "music")];
                        case 1:
                            res = _a.sent();
                            return [2, res.data && res.data[0] ? res.data[0] : null];
                    }
                });
            });
        }
        function getTopLists() {
            return __awaiter(this, void 0, void 0, function () {
                var lists;
                return __generator(this, function (_a) {
                    lists = [
                        { id: "26", title: "QQ\u70ED\u6B4C\u699C", artwork: "https://y.gtimg.cn/music/photo_new/T003R300x300M000001H9q2Q2vQ4oR.jpg", _provider: "qq" },
                        { id: "27", title: "QQ\u65B0\u6B4C\u699C", artwork: "https://y.gtimg.cn/music/photo_new/T003R300x300M000003s6S6e42Z3R9.jpg", _provider: "qq" },
                        { id: "4", title: "QQ\u6D41\u884C\u6307\u6570\u699C", artwork: "https://y.gtimg.cn/music/photo_new/T003R300x300M0000043B3g01m33gE.jpg", _provider: "qq" }
                    ];
                    return [2, [{ title: "QQ\u97F3\u4E50\u699C\u5355", data: lists }]];
                });
            });
        }
        function getTopListDetail(topListItem, page) {
            return __awaiter(this, void 0, void 0, function () {
                var curPage, res, songList, musicList;
                return __generator(this, function (_a) {
                    switch (_a.label) {
                        case 0:
                            curPage = Math.max(1, page || 1);
                            return [4, request({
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
                                })];
                        case 1:
                            res = _a.sent();
                            songList = res.data && res.data.detail && res.data.detail.data && res.data.detail.data.songInfoList || [];
                            musicList = songList.map(mapSong).filter(Boolean);
                            return [2, {
                                    isEnd: musicList.length < 30,
                                    musicList: musicList
                                }];
                    }
                });
            });
        }
        module2.exports = {
            name: "qq",
            platformName: "QQ\u97F3\u4E50",
            search: search,
            getMediaSource: getMediaSource,
            getLyric: getLyric,
            getAlbumInfo: getAlbumInfo,
            getPlaylistInfo: getPlaylistInfo,
            importPlaylist: importPlaylist,
            importMusicItem: importMusicItem,
            getTopLists: getTopLists,
            getTopListDetail: getTopListDetail
        };
    }
});
var require_matcher = __commonJS({
    "src/core/matcher.js": function (exports2, module2) {
        "use strict";
        function normalizeText(str) {
            if (!str || typeof str !== "string")
                return "";
            return str.toLowerCase().replace(/[\(（\[【][^\)）\]】]*(live|伴奏|dj|remix|纯音乐|合唱|片段|铃声|版|feat\.?[^\)）\]】]*)[\)）\]】]/gi, "").replace(/\s+/g, "").replace(/[^\u4e00-\u9fa5a-z0-9]/gi, "");
        }
        function hasVersionTag(str, tagRegex) {
            return Boolean(str && tagRegex.test(str));
        }
        var ACCOMPANIMENT_RE = /(伴奏|消音|instrumental|karaoke|off\s*vocal|铃声)/i;
        var LIVE_RE = /(\blive\b|现场|演唱会)/i;
        var REMIX_RE = /(\bdj\b|\bremix\b|电音版|热播版)/i;
        function scoreCandidate(target, candidate) {
            if (!target || !candidate)
                return 0;
            var tTitle = normalizeText(target.title);
            var cTitle = normalizeText(candidate.title);
            if (!tTitle || !cTitle)
                return 0;
            var score = 0;
            if (tTitle === cTitle) {
                score += 55;
            }
            else if (cTitle.includes(tTitle) || tTitle.includes(cTitle)) {
                var ratio = Math.min(tTitle.length, cTitle.length) / Math.max(tTitle.length, cTitle.length);
                score += Math.round(40 * ratio);
            }
            else {
                return 0;
            }
            var tArtist = normalizeText(target.artist);
            var cArtist = normalizeText(candidate.artist);
            if (tArtist && cArtist) {
                if (tArtist === cArtist) {
                    score += 30;
                }
                else if (cArtist.includes(tArtist) || tArtist.includes(cArtist)) {
                    score += 22;
                }
                else {
                    var tParts = String(target.artist || "").toLowerCase().split(/[\/,&、]/).map(function (s) { return normalizeText(s); }).filter(Boolean);
                    var cParts_1 = String(candidate.artist || "").toLowerCase().split(/[\/,&、]/).map(function (s) { return normalizeText(s); }).filter(Boolean);
                    var overlap = tParts.some(function (tp) { return cParts_1.some(function (cp) { return cp === tp || cp.includes(tp) || tp.includes(cp); }); });
                    if (overlap) {
                        score += 18;
                    }
                    else {
                        score -= 20;
                    }
                }
            }
            if (target.duration > 0 && candidate.duration > 0) {
                var diff = Math.abs(target.duration - candidate.duration);
                if (target.duration >= 90 && candidate.duration < 60) {
                    return 0;
                }
                if (diff <= 3)
                    score += 15;
                else if (diff <= 10)
                    score += 10;
                else if (diff <= 20)
                    score += 2;
                else
                    score -= 25;
            }
            else if (candidate.duration > 0 && candidate.duration < 60) {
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
            var threshold = typeof minScore === "number" ? minScore : 50;
            return (candidates || []).map(function (item) { return ({
                item: item,
                score: scoreCandidate(target, item)
            }); }).filter(function (x) { return x.score >= threshold; }).sort(function (a, b) {
                var aFree = a.item._isFree ? 1 : 0;
                var bFree = b.item._isFree ? 1 : 0;
                if (aFree !== bFree)
                    return bFree - aFree;
                return b.score - a.score;
            }).map(function (x) { return x.item; });
        }
        module2.exports = {
            normalizeText: normalizeText,
            scoreCandidate: scoreCandidate,
            rankCandidates: rankCandidates
        };
    }
});
var require_createAggregatedPlugin = __commonJS({
    "src/plugins/createAggregatedPlugin.js": function (exports2, module2) {
        "use strict";
        var rankCandidates = require_matcher().rankCandidates;
        var MemoryCache = require_cache().MemoryCache;
        var fallbackCache = new MemoryCache({ maxEntries: 200, defaultTtlMs: 15 * 60 * 1e3 });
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
        function interleaveLists(lists) {
            var result = [];
            var maxLen = lists.reduce(function (m, l) { return Math.max(m, l.length); }, 0);
            for (var i = 0; i < maxLen; i++) {
                for (var p = 0; p < lists.length; p++) {
                    if (i < lists[p].length) {
                        result.push(lists[p][i]);
                    }
                }
            }
            return result;
        }
        function createAggregatedPlugin2(providers, meta) {
            var e_6, _a;
            var m = meta || {};
            var providerMap = {};
            try {
                for (var providers_1 = __values(providers), providers_1_1 = providers_1.next(); !providers_1_1.done; providers_1_1 = providers_1.next()) {
                    var p = providers_1_1.value;
                    providerMap[p.name] = p;
                }
            }
            catch (e_6_1) { e_6 = { error: e_6_1 }; }
            finally {
                try {
                    if (providers_1_1 && !providers_1_1.done && (_a = providers_1.return)) _a.call(providers_1);
                }
                finally { if (e_6) throw e_6.error; }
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
                search: function (query, page, type) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, tasks, settled, lists, isEnd;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0:
                                    userVars = getUserVars();
                                    tasks = providers.map(function (p) { return p.search(query, page, type, userVars).catch(function () { return ({ isEnd: true, data: [] }); }); });
                                    return [4, Promise.all(tasks)];
                                case 1:
                                    settled = _a.sent();
                                    lists = settled.map(function (r) { return r && Array.isArray(r.data) ? r.data : []; });
                                    isEnd = settled.every(function (r) { return !r || r.isEnd !== false; });
                                    return [2, {
                                            isEnd: isEnd,
                                            data: interleaveLists(lists)
                                        }];
                            }
                        });
                    });
                },
                getMediaSource: function (musicItem, quality) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, primary, direct, e_7, fbKey, cachedFb, cleanArtist, searchQuery, searchResults, allCandidates, searchResults_1, searchResults_1_1, list, _a, _b, item, ranked, _c, _d, cand, candProvider, src, e_8, e_9_1;
                        var e_10, _e, e_11, _f, e_9, _g;
                        return __generator(this, function (_h) {
                            switch (_h.label) {
                                case 0:
                                    userVars = getUserVars();
                                    primary = getProvider(musicItem);
                                    _h.label = 1;
                                case 1:
                                    _h.trys.push([1, 3, , 4]);
                                    return [4, primary.getMediaSource(musicItem, quality, userVars)];
                                case 2:
                                    direct = _h.sent();
                                    if (direct && direct.url) {
                                        return [2, direct];
                                    }
                                    return [3, 4];
                                case 3:
                                    e_7 = _h.sent();
                                    return [3, 4];
                                case 4:
                                    fbKey = "fb:".concat(musicItem._provider || "x", ":").concat(musicItem.id, ":").concat(quality || "standard");
                                    cachedFb = fallbackCache.get(fbKey);
                                    if (cachedFb !== void 0) {
                                        return [2, cachedFb];
                                    }
                                    cleanArtist = musicItem.artist && musicItem.artist !== "\u672A\u77E5\u6B4C\u624B" ? String(musicItem.artist).split(/[\/,&、]/)[0].trim() : "";
                                    searchQuery = cleanArtist ? "".concat(musicItem.title, " ").concat(cleanArtist) : musicItem.title;
                                    return [4, Promise.all(providers.map(function (p) { return p.search(searchQuery, 1, "music", userVars).then(function (r) { return r && Array.isArray(r.data) ? r.data : []; }).catch(function () { return []; }); }))];
                                case 5:
                                    searchResults = _h.sent();
                                    allCandidates = [];
                                    try {
                                        for (searchResults_1 = __values(searchResults), searchResults_1_1 = searchResults_1.next(); !searchResults_1_1.done; searchResults_1_1 = searchResults_1.next()) {
                                            list = searchResults_1_1.value;
                                            try {
                                                for (_a = (e_11 = void 0, __values(list.slice(0, 15))), _b = _a.next(); !_b.done; _b = _a.next()) {
                                                    item = _b.value;
                                                    if (item._provider === primary.name && String(item.id) === String(musicItem.id)) {
                                                        continue;
                                                    }
                                                    allCandidates.push(item);
                                                }
                                            }
                                            catch (e_11_1) { e_11 = { error: e_11_1 }; }
                                            finally {
                                                try {
                                                    if (_b && !_b.done && (_f = _a.return)) _f.call(_a);
                                                }
                                                finally { if (e_11) throw e_11.error; }
                                            }
                                        }
                                    }
                                    catch (e_10_1) { e_10 = { error: e_10_1 }; }
                                    finally {
                                        try {
                                            if (searchResults_1_1 && !searchResults_1_1.done && (_e = searchResults_1.return)) _e.call(searchResults_1);
                                        }
                                        finally { if (e_10) throw e_10.error; }
                                    }
                                    ranked = rankCandidates(musicItem, allCandidates, 50);
                                    _h.label = 6;
                                case 6:
                                    _h.trys.push([6, 13, 14, 15]);
                                    _c = __values(ranked.slice(0, 8)), _d = _c.next();
                                    _h.label = 7;
                                case 7:
                                    if (!!_d.done) return [3, 12];
                                    cand = _d.value;
                                    candProvider = getProvider(cand);
                                    _h.label = 8;
                                case 8:
                                    _h.trys.push([8, 10, , 11]);
                                    return [4, candProvider.getMediaSource(cand, quality, userVars)];
                                case 9:
                                    src = _h.sent();
                                    if (src && src.url) {
                                        fallbackCache.set(fbKey, src, 15 * 60 * 1e3);
                                        return [2, src];
                                    }
                                    return [3, 11];
                                case 10:
                                    e_8 = _h.sent();
                                    return [3, 11];
                                case 11:
                                    _d = _c.next();
                                    return [3, 7];
                                case 12: return [3, 15];
                                case 13:
                                    e_9_1 = _h.sent();
                                    e_9 = { error: e_9_1 };
                                    return [3, 15];
                                case 14:
                                    try {
                                        if (_d && !_d.done && (_g = _c.return)) _g.call(_c);
                                    }
                                    finally { if (e_9) throw e_9.error; }
                                    return [7];
                                case 15:
                                    fallbackCache.set(fbKey, null, 60 * 1e3);
                                    return [2, null];
                            }
                        });
                    });
                },
                getLyric: function (musicItem) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, primary, lrc, e_12, others, searchQuery, others_1, others_1_1, p, res, ranked, lrc, e_13, e_14_1;
                        var e_14, _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    userVars = getUserVars();
                                    primary = getProvider(musicItem);
                                    if (!primary.getLyric) return [3, 4];
                                    _b.label = 1;
                                case 1:
                                    _b.trys.push([1, 3, , 4]);
                                    return [4, primary.getLyric(musicItem, userVars)];
                                case 2:
                                    lrc = _b.sent();
                                    if (lrc && lrc.rawLrc)
                                        return [2, lrc];
                                    return [3, 4];
                                case 3:
                                    e_12 = _b.sent();
                                    return [3, 4];
                                case 4:
                                    others = providers.filter(function (p) { return p.name !== primary.name && p.getLyric; });
                                    searchQuery = musicItem.artist && musicItem.artist !== "\u672A\u77E5\u6B4C\u624B" ? "".concat(musicItem.title, " ").concat(musicItem.artist) : musicItem.title;
                                    _b.label = 5;
                                case 5:
                                    _b.trys.push([5, 14, 15, 16]);
                                    others_1 = __values(others), others_1_1 = others_1.next();
                                    _b.label = 6;
                                case 6:
                                    if (!!others_1_1.done) return [3, 13];
                                    p = others_1_1.value;
                                    _b.label = 7;
                                case 7:
                                    _b.trys.push([7, 11, , 12]);
                                    return [4, p.search(searchQuery, 1, "music", userVars)];
                                case 8:
                                    res = _b.sent();
                                    ranked = rankCandidates(musicItem, res && res.data || [], 55);
                                    if (!ranked[0]) return [3, 10];
                                    return [4, p.getLyric(ranked[0], userVars)];
                                case 9:
                                    lrc = _b.sent();
                                    if (lrc && lrc.rawLrc)
                                        return [2, lrc];
                                    _b.label = 10;
                                case 10: return [3, 12];
                                case 11:
                                    e_13 = _b.sent();
                                    return [3, 12];
                                case 12:
                                    others_1_1 = others_1.next();
                                    return [3, 6];
                                case 13: return [3, 16];
                                case 14:
                                    e_14_1 = _b.sent();
                                    e_14 = { error: e_14_1 };
                                    return [3, 16];
                                case 15:
                                    try {
                                        if (others_1_1 && !others_1_1.done && (_a = others_1.return)) _a.call(others_1);
                                    }
                                    finally { if (e_14) throw e_14.error; }
                                    return [7];
                                case 16: return [2, null];
                            }
                        });
                    });
                },
                getMusicInfo: function (musicItem) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, p;
                        return __generator(this, function (_a) {
                            userVars = getUserVars();
                            p = getProvider(musicItem);
                            if (!p.getMusicInfo)
                                return [2, {}];
                            return [2, p.getMusicInfo(musicItem, userVars).catch(function () { return ({}); })];
                        });
                    });
                },
                getAlbumInfo: function (albumItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, p;
                        return __generator(this, function (_a) {
                            userVars = getUserVars();
                            p = getProvider(albumItem);
                            if (!p.getAlbumInfo)
                                return [2, { isEnd: true, musicList: [] }];
                            return [2, p.getAlbumInfo(albumItem, page, userVars)];
                        });
                    });
                },
                getArtistWorks: function (artistItem, page, type) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, p;
                        return __generator(this, function (_a) {
                            userVars = getUserVars();
                            p = getProvider(artistItem);
                            if (!p.getArtistWorks)
                                return [2, { isEnd: true, data: [] }];
                            return [2, p.getArtistWorks(artistItem, page, type, userVars)];
                        });
                    });
                },
                getPlaylistInfo: function (playlistItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, p;
                        return __generator(this, function (_a) {
                            userVars = getUserVars();
                            p = getProvider(playlistItem);
                            if (!p.getPlaylistInfo)
                                return [2, { isEnd: true, musicList: [] }];
                            return [2, p.getPlaylistInfo(playlistItem, page, userVars)];
                        });
                    });
                },
                getMusicSheetInfo: function (playlistItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        return __generator(this, function (_a) {
                            return [2, this.getPlaylistInfo(playlistItem, page)];
                        });
                    });
                },
                importPlaylist: function (urlLike) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, providers_2, providers_2_1, p, list, e_15, e_16_1;
                        var e_16, _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    userVars = getUserVars();
                                    _b.label = 1;
                                case 1:
                                    _b.trys.push([1, 8, 9, 10]);
                                    providers_2 = __values(providers), providers_2_1 = providers_2.next();
                                    _b.label = 2;
                                case 2:
                                    if (!!providers_2_1.done) return [3, 7];
                                    p = providers_2_1.value;
                                    if (!p.importPlaylist)
                                        return [3, 6];
                                    _b.label = 3;
                                case 3:
                                    _b.trys.push([3, 5, , 6]);
                                    return [4, p.importPlaylist(urlLike, userVars)];
                                case 4:
                                    list = _b.sent();
                                    if (list && list.length > 0)
                                        return [2, list];
                                    return [3, 6];
                                case 5:
                                    e_15 = _b.sent();
                                    return [3, 6];
                                case 6:
                                    providers_2_1 = providers_2.next();
                                    return [3, 2];
                                case 7: return [3, 10];
                                case 8:
                                    e_16_1 = _b.sent();
                                    e_16 = { error: e_16_1 };
                                    return [3, 10];
                                case 9:
                                    try {
                                        if (providers_2_1 && !providers_2_1.done && (_a = providers_2.return)) _a.call(providers_2);
                                    }
                                    finally { if (e_16) throw e_16.error; }
                                    return [7];
                                case 10: throw new Error("\u672A\u80FD\u8BC6\u522B\u8BE5\u6B4C\u5355\u94FE\u63A5\u6216\u6B4C\u5355\u4E3A\u7A7A");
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
                        var userVars, providers_3, providers_3_1, p, item, e_17, e_18_1;
                        var e_18, _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    userVars = getUserVars();
                                    _b.label = 1;
                                case 1:
                                    _b.trys.push([1, 8, 9, 10]);
                                    providers_3 = __values(providers), providers_3_1 = providers_3.next();
                                    _b.label = 2;
                                case 2:
                                    if (!!providers_3_1.done) return [3, 7];
                                    p = providers_3_1.value;
                                    if (!p.importMusicItem)
                                        return [3, 6];
                                    _b.label = 3;
                                case 3:
                                    _b.trys.push([3, 5, , 6]);
                                    return [4, p.importMusicItem(urlLike, userVars)];
                                case 4:
                                    item = _b.sent();
                                    if (item)
                                        return [2, item];
                                    return [3, 6];
                                case 5:
                                    e_17 = _b.sent();
                                    return [3, 6];
                                case 6:
                                    providers_3_1 = providers_3.next();
                                    return [3, 2];
                                case 7: return [3, 10];
                                case 8:
                                    e_18_1 = _b.sent();
                                    e_18 = { error: e_18_1 };
                                    return [3, 10];
                                case 9:
                                    try {
                                        if (providers_3_1 && !providers_3_1.done && (_a = providers_3.return)) _a.call(providers_3);
                                    }
                                    finally { if (e_18) throw e_18.error; }
                                    return [7];
                                case 10: throw new Error("\u672A\u80FD\u8BC6\u522B\u8BE5\u5355\u66F2\u94FE\u63A5");
                            }
                        });
                    });
                },
                getTopLists: function () {
                    return __awaiter(this, void 0, void 0, function () {
                        var settled, groups, settled_1, settled_1_1, gList, gList_1, gList_1_1, g;
                        var e_19, _a, e_20, _b;
                        return __generator(this, function (_c) {
                            switch (_c.label) {
                                case 0: return [4, Promise.all(providers.map(function (p) { return p.getTopLists ? p.getTopLists().catch(function () { return []; }) : Promise.resolve([]); }))];
                                case 1:
                                    settled = _c.sent();
                                    groups = [];
                                    try {
                                        for (settled_1 = __values(settled), settled_1_1 = settled_1.next(); !settled_1_1.done; settled_1_1 = settled_1.next()) {
                                            gList = settled_1_1.value;
                                            try {
                                                for (gList_1 = (e_20 = void 0, __values(gList)), gList_1_1 = gList_1.next(); !gList_1_1.done; gList_1_1 = gList_1.next()) {
                                                    g = gList_1_1.value;
                                                    if (g && Array.isArray(g.data) && g.data.length > 0) {
                                                        groups.push(g);
                                                    }
                                                }
                                            }
                                            catch (e_20_1) { e_20 = { error: e_20_1 }; }
                                            finally {
                                                try {
                                                    if (gList_1_1 && !gList_1_1.done && (_b = gList_1.return)) _b.call(gList_1);
                                                }
                                                finally { if (e_20) throw e_20.error; }
                                            }
                                        }
                                    }
                                    catch (e_19_1) { e_19 = { error: e_19_1 }; }
                                    finally {
                                        try {
                                            if (settled_1_1 && !settled_1_1.done && (_a = settled_1.return)) _a.call(settled_1);
                                        }
                                        finally { if (e_19) throw e_19.error; }
                                    }
                                    return [2, groups];
                            }
                        });
                    });
                },
                getTopListDetail: function (topListItem, page) {
                    return __awaiter(this, void 0, void 0, function () {
                        var userVars, p;
                        return __generator(this, function (_a) {
                            userVars = getUserVars();
                            p = getProvider(topListItem);
                            if (!p.getTopListDetail)
                                return [2, { isEnd: true, musicList: [] }];
                            return [2, p.getTopListDetail(topListItem, page, userVars)];
                        });
                    });
                }
            };
        }
        module2.exports = {
            createAggregatedPlugin: createAggregatedPlugin2
        };
    }
});
var netease = require_netease();
var kugou = require_kugou();
var qq = require_qq();
var createAggregatedPlugin = require_createAggregatedPlugin().createAggregatedPlugin;
module.exports = createAggregatedPlugin([netease, kugou, qq], {
    platform: "\u591A\u5E73\u53F0\u805A\u5408\u97F3\u4E50",
    version: "1.0.1",
    author: "MusicFree Multi-Platform",
    srcUrl: "https://fastly.jsdelivr.net/gh/LHCstat/abc@main/dist/plugin.js",
    description: "\u805A\u5408\u7F51\u6613\u4E91\u97F3\u4E50\u3001\u9177\u72D7\u97F3\u4E50\u3001QQ\u97F3\u4E50\uFF0C\u652F\u6301\u8DE8\u5E73\u53F0\u641C\u7D22\u3001\u81EA\u52A8\u97F3\u6E90\u5207\u6362\u3001\u6B4C\u8BCD\u3001\u97F3\u8D28\u9009\u62E9\u4E0E\u6B4C\u5355\u5BFC\u5165\u3002"
});
