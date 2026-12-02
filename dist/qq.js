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
                var q, songmid, mediaMid, _a, cookie, uin, fnGen, filenames, filenames_1, filenames_1_1, filename, cacheKey, cached, headers, res, data, info, sip, result, e_1_1;
                var e_1, _b;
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
                            e_1_1 = _c.sent();
                            e_1 = { error: e_1_1 };
                            return [3, 8];
                        case 7:
                            try {
                                if (filenames_1_1 && !filenames_1_1.done && (_b = filenames_1.return)) _b.call(filenames_1);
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
var qq = require_qq();
var createSinglePlugin = require_createSinglePlugin().createSinglePlugin;
module.exports = createSinglePlugin(qq, {
    platform: "QQ\u97F3\u4E50",
    version: "1.0.1",
    author: "MusicFree Multi-Platform",
    srcUrl: "https://fastly.jsdelivr.net/gh/LHCstat/abc@main/dist/qq.js",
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
