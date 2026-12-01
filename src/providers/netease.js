'use strict';

const qs = require('qs');
const { request, normalizeUrl } = require('../core/http');
const { MemoryCache } = require('../core/cache');

const cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1000 });
const REFERER = 'https://music.163.com/';

function getCookie(userVars) {
  if (userVars && userVars.netease_cookie && String(userVars.netease_cookie).trim()) {
    return String(userVars.netease_cookie).trim();
  }
  return 'os=pc; appver=2.9.7';
}

function mapSong(s) {
  if (!s) return null;
  const artists = s.ar || s.artists || [];
  const albumObj = s.al || s.album || {};
  const fee = typeof s.fee === 'number' ? s.fee : (s.privilege ? s.privilege.fee : 0);
  return {
    id: String(s.id),
    title: s.name || '未知歌曲',
    artist: artists.map((a) => a.name).filter(Boolean).join(' / ') || '未知歌手',
    album: albumObj.name || '',
    artwork: normalizeUrl(albumObj.picUrl || ''),
    duration: Math.floor((s.dt || s.duration || 0) / 1000),
    qualities: {
      low: {},
      standard: {},
      high: {},
      super: {},
    },
    _provider: 'netease',
    _fee: fee,
    _isFree: fee === 0 || fee === 8,
  };
}

function mapAlbum(a) {
  if (!a) return null;
  const artists = a.artists || (a.artist ? [a.artist] : []);
  return {
    id: String(a.id),
    title: a.name || '未知专辑',
    artist: artists.map((x) => x.name).filter(Boolean).join(' / ') || '未知歌手',
    artwork: normalizeUrl(a.picUrl || ''),
    description: a.description || '',
    date: a.publishTime ? new Date(a.publishTime).toISOString().slice(0, 10) : '',
    worksNum: a.size || 0,
    _provider: 'netease',
  };
}

function mapArtist(ar) {
  if (!ar) return null;
  return {
    id: String(ar.id),
    name: ar.name || '未知歌手',
    avatar: normalizeUrl(ar.picUrl || ar.img1v1Url || ''),
    worksNum: ar.musicSize || 0,
    _provider: 'netease',
  };
}

function mapPlaylist(p) {
  if (!p) return null;
  return {
    id: String(p.id),
    title: p.name || '未知歌单',
    artist: p.creator ? p.creator.nickname || '' : '',
    artwork: normalizeUrl(p.coverImgUrl || ''),
    description: p.description || '',
    worksNum: p.trackCount || 0,
    playCount: p.playCount || 0,
    _provider: 'netease',
  };
}

async function search(query, page, type, userVars) {
  const pageSize = 20;
  const offset = (Math.max(1, page || 1) - 1) * pageSize;
  const typeMap = {
    music: 1,
    album: 10,
    artist: 100,
    playlist: 1000,
    sheet: 1000,
  };
  const neType = typeMap[type];
  if (!neType) return { isEnd: true, data: [] };

  const cacheKey = `ne:search:${type}:${page}:${query}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const res = await request({
    method: 'POST',
    url: 'https://music.163.com/api/cloudsearch/pc',
    data: qs.stringify({
      s: query,
      type: neType,
      offset,
      limit: pageSize,
      total: true,
    }),
    headers: {
      Referer: REFERER,
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: getCookie(userVars),
    },
  });

  const result = (res.data && res.data.result) || {};
  let data = [];
  let total = 0;

  if (type === 'music') {
    data = (result.songs || []).map(mapSong).filter(Boolean);
    total = result.songCount || 0;
  } else if (type === 'album') {
    data = (result.albums || []).map(mapAlbum).filter(Boolean);
    total = result.albumCount || 0;
  } else if (type === 'artist') {
    data = (result.artists || []).map(mapArtist).filter(Boolean);
    total = result.artistCount || 0;
  } else if (type === 'playlist' || type === 'sheet') {
    data = (result.playlists || []).map(mapPlaylist).filter(Boolean);
    total = result.playlistCount || 0;
  }

  const out = {
    isEnd: offset + data.length >= total || data.length === 0,
    data,
  };
  cache.set(cacheKey, out, 3 * 60 * 1000);
  return out;
}

const QUALITY_LEVELS = {
  low: ['standard'],
  standard: ['standard', 'higher'],
  high: ['exhigh', 'higher', 'standard'],
  super: ['lossless', 'exhigh', 'standard'],
};

async function getMediaSource(musicItem, quality, userVars) {
  const q = quality || 'standard';
  const levels = QUALITY_LEVELS[q] || ['standard'];
  const cookie = getCookie(userVars);

  for (const level of levels) {
    const cacheKey = `ne:src:${musicItem.id}:${level}:${cookie.slice(0, 16)}`;
    const cached = cache.get(cacheKey);
    if (cached !== undefined) {
      if (cached) return cached;
      continue;
    }

    const res = await request({
      method: 'POST',
      url: 'https://music.163.com/api/song/enhance/player/url/v1',
      data: qs.stringify({
        ids: JSON.stringify([Number(musicItem.id)]),
        level,
        encodeType: 'mp3',
      }),
      headers: {
        Referer: REFERER,
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: cookie,
      },
    });

    const item = res.data && res.data.data && res.data.data[0];
    if (!item || item.code !== 200 || !item.url) {
      cache.set(cacheKey, null, 60 * 1000);
      continue;
    }

    // Strictly reject preview/trial clips!
    if (item.freeTrialInfo != null) {
      cache.set(cacheKey, null, 60 * 1000);
      return null;
    }
    if (musicItem.duration > 90 && item.time > 0 && item.time < musicItem.duration * 1000 * 0.65) {
      cache.set(cacheKey, null, 60 * 1000);
      return null;
    }

    const result = {
      url: normalizeUrl(item.url),
      maxAge: 1000,
      quality: q,
    };
    cache.set(cacheKey, result, 15 * 60 * 1000);
    return result;
  }

  return null;
}

async function getLyric(musicItem) {
  const cacheKey = `ne:lrc:${musicItem.id}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const res = await request({
    method: 'GET',
    url: 'https://music.163.com/api/song/lyric',
    params: {
      id: musicItem.id,
      lv: 1,
      kv: 1,
      tv: -1,
    },
    headers: { Referer: REFERER },
  });

  const rawLrc = res.data && res.data.lrc ? res.data.lrc.lyric : '';
  if (!rawLrc) return null;

  const translation = res.data && res.data.tlyric && res.data.tlyric.lyric ? res.data.tlyric.lyric : undefined;
  const out = translation ? { rawLrc, translation } : { rawLrc };
  cache.set(cacheKey, out, 30 * 60 * 1000);
  return out;
}

async function getMusicInfo(musicItem, userVars) {
  const res = await request({
    method: 'POST',
    url: 'https://music.163.com/api/v3/song/detail',
    data: qs.stringify({
      c: JSON.stringify([{ id: Number(musicItem.id) }]),
    }),
    headers: {
      Referer: REFERER,
      'Content-Type': 'application/x-www-form-urlencoded',
      Cookie: getCookie(userVars),
    },
  });
  const song = res.data && res.data.songs && res.data.songs[0];
  return mapSong(song) || {};
}

async function getAlbumInfo(albumItem, page, userVars) {
  const res = await request({
    method: 'GET',
    url: `https://music.163.com/api/v1/album/${albumItem.id}`,
    headers: { Referer: REFERER, Cookie: getCookie(userVars) },
  });
  const songs = (res.data && res.data.songs ? res.data.songs : []).map(mapSong).filter(Boolean);
  const albumObj = res.data && res.data.album ? mapAlbum(res.data.album) : undefined;
  return {
    isEnd: true,
    musicList: songs,
    albumItem: page === 1 ? albumObj : undefined,
  };
}

async function getArtistWorks(artistItem, page, type, userVars) {
  if (type === 'music') {
    const res = await request({
      method: 'GET',
      url: `https://music.163.com/api/artist/${artistItem.id}`,
      headers: { Referer: REFERER, Cookie: getCookie(userVars) },
    });
    const songs = (res.data && res.data.hotSongs ? res.data.hotSongs : []).map(mapSong).filter(Boolean);
    return { isEnd: true, data: songs };
  }
  if (type === 'album') {
    const limit = 20;
    const offset = (Math.max(1, page || 1) - 1) * limit;
    const res = await request({
      method: 'GET',
      url: `https://music.163.com/api/artist/albums/${artistItem.id}`,
      params: { offset, limit },
      headers: { Referer: REFERER, Cookie: getCookie(userVars) },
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
    method: 'GET',
    url: 'https://music.163.com/api/v6/playlist/detail',
    params: { id: playlistId, n: 1000 },
    headers: { Referer: REFERER, Cookie: getCookie(userVars) },
  });
  const pl = res.data && res.data.playlist;
  if (!pl) return { isEnd: true, musicList: [] };

  const trackIds = (pl.trackIds || []).map((t) => t.id);
  const tracksMap = new Map();
  for (const t of pl.tracks || []) {
    tracksMap.set(t.id, mapSong(t));
  }

  const start = (curPage - 1) * pageSize;
  const sliceIds = trackIds.slice(start, start + pageSize);
  const missingIds = sliceIds.filter((id) => !tracksMap.has(id));

  if (missingIds.length > 0) {
    const detailRes = await request({
      method: 'POST',
      url: 'https://music.163.com/api/v3/song/detail',
      data: qs.stringify({
        c: JSON.stringify(missingIds.map((id) => ({ id }))),
      }),
      headers: {
        Referer: REFERER,
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: getCookie(userVars),
      },
    });
    for (const s of (detailRes.data && detailRes.data.songs) || []) {
      tracksMap.set(s.id, mapSong(s));
    }
  }

  const musicList = sliceIds.map((id) => tracksMap.get(id)).filter(Boolean);
  return {
    isEnd: start + pageSize >= trackIds.length || sliceIds.length === 0,
    musicList,
    playlistItem: curPage === 1 ? mapPlaylist(pl) : undefined,
  };
}

async function getPlaylistInfo(playlistItem, page, userVars) {
  return fetchPlaylistById(playlistItem.id, page, userVars);
}

function extractPlaylistId(urlLike) {
  if (!urlLike || typeof urlLike !== 'string') return null;
  const m1 = urlLike.match(/music\.163\.com\/.*[?&]id=(\d+)/i);
  if (m1) return m1[1];
  const m2 = urlLike.match(/music\.163\.com\/playlist\/(\d+)/i);
  if (m2) return m2[1];
  if (/^\d{5,15}$/.test(urlLike.trim())) return urlLike.trim();
  return null;
}

function extractMusicId(urlLike) {
  if (!urlLike || typeof urlLike !== 'string') return null;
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
    method: 'GET',
    url: 'https://music.163.com/api/toplist',
    headers: { Referer: REFERER },
  });
  const list = (res.data && res.data.list ? res.data.list : []).map((t) => ({
    id: String(t.id),
    title: t.name,
    artwork: normalizeUrl(t.coverImgUrl || ''),
    description: t.description || t.updateFrequency || '',
    _provider: 'netease',
  }));
  return [{ title: '网易云榜单', data: list }];
}

async function getTopListDetail(topListItem, page, userVars) {
  const res = await fetchPlaylistById(topListItem.id, page || 1, userVars);
  return {
    isEnd: res.isEnd,
    musicList: res.musicList,
    topListItem: res.playlistItem,
  };
}

module.exports = {
  name: 'netease',
  platformName: '网易云音乐',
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
  getTopListDetail,
};
