'use strict';

const { request, normalizeUrl } = require('../core/http');
const { MemoryCache } = require('../core/cache');

const cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1000 });
const REFERER = 'https://y.qq.com/';

function getQQAuth(userVars) {
  const cookie = userVars && userVars.qq_cookie ? String(userVars.qq_cookie).trim() : '';
  let uin = '0';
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
  const albummid = s.albummid || (s.album ? s.album.mid : '');
  const mediaMid = s.strMediaMid || s.media_mid || (s.file ? s.file.media_mid : '') || songmid;
  const payplay = s.pay ? (typeof s.pay.payplay === 'number' ? s.pay.payplay : s.pay.pay_play) : 0;

  return {
    id: String(songmid),
    title: s.songname || s.name || '未知歌曲',
    artist: (s.singer || []).map((a) => a.name).filter(Boolean).join(' / ') || '未知歌手',
    album: s.albumname || (s.album ? s.album.name : '') || '',
    artwork: albummid ? `https://y.gtimg.cn/music/photo_new/T002R300x300M000${albummid}.jpg` : '',
    duration: Number(s.interval || 0),
    qualities: {
      low: {},
      standard: {},
      high: {},
      super: {},
    },
    _provider: 'qq',
    _songmid: String(songmid),
    _mediaMid: String(mediaMid),
    _albummid: String(albummid || ''),
    _isFree: payplay === 0,
  };
}

function mapAlbum(a) {
  if (!a || !a.albumMID) return null;
  return {
    id: String(a.albumMID),
    title: a.albumName || '未知专辑',
    artist: a.singerName || '未知歌手',
    artwork: normalizeUrl(a.albumPic || `https://y.gtimg.cn/music/photo_new/T002R300x300M000${a.albumMID}.jpg`),
    date: a.publicTime || '',
    worksNum: a.song_count || 0,
    _provider: 'qq',
  };
}

function mapPlaylist(p) {
  if (!p) return null;
  return {
    id: String(p.dissid || p.tid),
    title: p.dissname || p.title || '未知歌单',
    artist: p.creator ? p.creator.name || '' : '',
    artwork: normalizeUrl(p.imgurl || p.logo || ''),
    description: p.introduction || '',
    worksNum: p.song_count || p.songnum || 0,
    playCount: p.listennum || 0,
    _provider: 'qq',
  };
}

async function search(query, page, type) {
  const curPage = Math.max(1, page || 1);
  const pageSize = 20;
  const cacheKey = `qq:search:${type}:${curPage}:${query}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  let out = { isEnd: true, data: [] };

  if (type === 'music') {
    const res = await request({
      method: 'GET',
      url: 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp',
      params: { p: curPage, n: pageSize, w: query, format: 'json', cr: 1, g_tk: 5381 },
      headers: { Referer: REFERER },
    });
    const songObj = (res.data && res.data.data && res.data.data.song) || {};
    const list = songObj.list || [];
    const total = songObj.totalnum || 0;
    const data = list.map(mapSong).filter(Boolean);
    out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
  } else if (type === 'album') {
    const res = await request({
      method: 'GET',
      url: 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp',
      params: { p: curPage, n: pageSize, w: query, t: 8, format: 'json', g_tk: 5381 },
      headers: { Referer: REFERER },
    });
    const albumObj = (res.data && res.data.data && res.data.data.album) || {};
    const list = albumObj.list || [];
    const total = albumObj.totalnum || 0;
    const data = list.map(mapAlbum).filter(Boolean);
    out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
  } else if (type === 'playlist' || type === 'sheet') {
    const res = await request({
      method: 'GET',
      url: 'https://c.y.qq.com/soso/fcgi-bin/client_music_search_songlist',
      params: {
        remoteplace: 'txt.yqq.playlist',
        page_no: curPage - 1,
        num_per_page: pageSize,
        query,
        format: 'json',
      },
      headers: { Referer: REFERER },
    });
    const list = (res.data && res.data.data && res.data.data.list) || [];
    const total = (res.data && res.data.data && res.data.data.sum) || 0;
    const data = list.map(mapPlaylist).filter(Boolean);
    out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
  }

  cache.set(cacheKey, out, 3 * 60 * 1000);
  return out;
}

const QUALITY_FILENAMES = {
  super: (mid) => [`F000${mid}.flac`, `M800${mid}.mp3`, `M500${mid}.mp3`, `C400${mid}.m4a`],
  high: (mid) => [`M800${mid}.mp3`, `M500${mid}.mp3`, `C400${mid}.m4a`],
  standard: (mid) => [`M500${mid}.mp3`, `C400${mid}.m4a`],
  low: (mid) => [`C400${mid}.m4a`, `M500${mid}.mp3`],
};

async function getMediaSource(musicItem, quality, userVars) {
  const q = quality || 'standard';
  const songmid = musicItem._songmid || musicItem.id;
  const mediaMid = musicItem._mediaMid || songmid;
  const { cookie, uin } = getQQAuth(userVars);

  const fnGen = QUALITY_FILENAMES[q] || QUALITY_FILENAMES.standard;
  const filenames = fnGen(mediaMid);

  for (const filename of filenames) {
    const cacheKey = `qq:src:${songmid}:${filename}:${uin}`;
    const cached = cache.get(cacheKey);
    if (cached !== undefined) {
      if (cached) return cached;
      continue;
    }

    const headers = {
      Referer: REFERER,
      'Content-Type': 'application/json',
    };
    if (cookie) headers.Cookie = cookie;

    const res = await request({
      method: 'POST',
      url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
      data: {
        req_0: {
          module: 'vkey.GetVkeyServer',
          method: 'CgiGetVkey',
          param: {
            filename: [filename],
            guid: '10000',
            songmid: [songmid],
            songtype: [0],
            uin,
            loginflag: 1,
            platform: '20',
          },
        },
        comm: {
          uin: Number(uin) || 0,
          format: 'json',
          ct: 24,
          cv: 0,
        },
      },
      headers,
    });

    const data = res.data && res.data.req_0 && res.data.req_0.data;
    const info = data && data.midurlinfo && data.midurlinfo[0];
    const sip = (data && data.sip && (data.sip[0] || data.sip[1])) || 'https://ws.stream.qqmusic.qq.com/';

    if (!info || !info.purl) {
      cache.set(cacheKey, null, 60 * 1000);
      continue;
    }

    const result = {
      url: normalizeUrl(sip + info.purl),
      headers: { Referer: REFERER },
      maxAge: 1800,
      quality: q,
    };
    cache.set(cacheKey, result, 20 * 60 * 1000);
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
    method: 'GET',
    url: 'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg',
    params: {
      songmid,
      format: 'json',
      nobase64: 1,
      g_tk: 5381,
    },
    headers: { Referer: REFERER },
  });

  const rawLrc = res.data && res.data.lyric ? res.data.lyric : '';
  if (!rawLrc) return null;

  const translation = res.data && res.data.trans ? res.data.trans : undefined;
  const out = translation ? { rawLrc, translation } : { rawLrc };
  cache.set(cacheKey, out, 30 * 60 * 1000);
  return out;
}

async function getAlbumInfo(albumItem, page) {
  const res = await request({
    method: 'GET',
    url: 'https://c.y.qq.com/v8/fcg-bin/fcg_v8_album_info_cp.fcg',
    params: { albummid: albumItem.id, format: 'json', g_tk: 5381 },
    headers: { Referer: REFERER },
  });
  const list = (res.data && res.data.data && res.data.data.list) || [];
  const musicList = list.map(mapSong).filter(Boolean);
  return {
    isEnd: true,
    musicList,
    albumItem: page === 1 && res.data && res.data.data
      ? {
          description: res.data.data.desc || '',
          date: res.data.data.aDate || '',
        }
      : undefined,
  };
}

async function getPlaylistInfo(playlistItem, page) {
  const res = await request({
    method: 'GET',
    url: 'https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg',
    params: {
      type: 1,
      json: 1,
      utf8: 1,
      onlysong: 0,
      new_format: 1,
      disstid: playlistItem.id,
      format: 'json',
      g_tk: 5381,
    },
    headers: { Referer: REFERER },
  });
  const cd = res.data && res.data.cdlist && res.data.cdlist[0];
  if (!cd) return { isEnd: true, musicList: [] };
  const musicList = (cd.songlist || []).map(mapSong).filter(Boolean);
  return {
    isEnd: true,
    musicList,
    playlistItem: page === 1
      ? {
          title: cd.dissname,
          artwork: normalizeUrl(cd.logo || ''),
          description: cd.desc || '',
        }
      : undefined,
  };
}

function extractDisstid(urlLike) {
  if (!urlLike || typeof urlLike !== 'string') return null;
  const m1 = urlLike.match(/y\.qq\.com\/.*playlist\/(\d+)/i);
  if (m1) return m1[1];
  const m2 = urlLike.match(/[?&]id=(\d+)/i);
  if (m2 && urlLike.includes('qq.com')) return m2[1];
  return null;
}

async function importPlaylist(urlLike) {
  const id = extractDisstid(urlLike);
  if (!id) return null;
  const res = await getPlaylistInfo({ id }, 1);
  return res.musicList;
}

async function importMusicItem(urlLike) {
  if (!urlLike || typeof urlLike !== 'string') return null;
  const m = urlLike.match(/y\.qq\.com\/.*songDetail\/([a-zA-Z0-9]+)/i);
  if (!m) return null;
  const songmid = m[1];
  const res = await search(songmid, 1, 'music');
  return res.data && res.data[0] ? res.data[0] : null;
}

async function getTopLists() {
  const lists = [
    { id: '26', title: 'QQ热歌榜', artwork: 'https://y.gtimg.cn/music/photo_new/T003R300x300M000001H9q2Q2vQ4oR.jpg', _provider: 'qq' },
    { id: '27', title: 'QQ新歌榜', artwork: 'https://y.gtimg.cn/music/photo_new/T003R300x300M000003s6S6e42Z3R9.jpg', _provider: 'qq' },
    { id: '4', title: 'QQ流行指数榜', artwork: 'https://y.gtimg.cn/music/photo_new/T003R300x300M0000043B3g01m33gE.jpg', _provider: 'qq' },
  ];
  return [{ title: 'QQ音乐榜单', data: lists }];
}

async function getTopListDetail(topListItem, page) {
  const curPage = Math.max(1, page || 1);
  const res = await request({
    method: 'POST',
    url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
    data: {
      detail: {
        module: 'musicToplist.ToplistInfoServer',
        method: 'GetDetail',
        param: {
          topId: Number(topListItem.id),
          offset: (curPage - 1) * 30,
          num: 30,
        },
      },
      comm: { ct: 24, cv: 0 },
    },
    headers: { Referer: REFERER, 'Content-Type': 'application/json' },
  });
  const songList = (res.data && res.data.detail && res.data.detail.data && res.data.detail.data.songInfoList) || [];
  const musicList = songList.map(mapSong).filter(Boolean);
  return {
    isEnd: musicList.length < 30,
    musicList,
  };
}

module.exports = {
  name: 'qq',
  platformName: 'QQ音乐',
  search,
  getMediaSource,
  getLyric,
  getAlbumInfo,
  getPlaylistInfo,
  importPlaylist,
  importMusicItem,
  getTopLists,
  getTopListDetail,
};
