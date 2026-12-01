'use strict';

const CryptoJS = require('crypto-js');
const { request, normalizeUrl } = require('../core/http');
const { MemoryCache } = require('../core/cache');

const cache = new MemoryCache({ maxEntries: 300, defaultTtlMs: 5 * 60 * 1000 });
const KUGOU_MID = '1234567890abcdef1234567890abcdef';

function mapSong(s) {
  if (!s || !s.hash) return null;
  const hash = String(s.hash).toLowerCase();
  const privilege = typeof s.privilege === 'number' ? s.privilege : 0;
  const payType = typeof s.pay_type === 'number' ? s.pay_type : 0;

  let title = s.songname || '';
  let artist = s.singername || '';
  if (!title && s.filename) {
    const parts = String(s.filename).split(' - ');
    if (parts.length >= 2) {
      artist = artist || parts[0].trim();
      title = parts.slice(1).join(' - ').trim();
    } else {
      title = s.filename;
    }
  }

  return {
    id: hash,
    title: title || '未知歌曲',
    artist: artist || '未知歌手',
    album: s.album_name || '',
    artwork: normalizeUrl(s.img ? String(s.img).replace('{size}', '400') : ''),
    duration: Number(s.duration || 0),
    qualities: {
      low: {},
      standard: {},
      high: s['320hash'] ? {} : undefined,
      super: s.sqhash ? {} : undefined,
    },
    _provider: 'kugou',
    _hash: hash,
    _hash320: s['320hash'] ? String(s['320hash']).toLowerCase() : '',
    _sqhash: s.sqhash ? String(s.sqhash).toLowerCase() : '',
    _albumId: String(s.album_id || ''),
    _isFree: privilege === 0 && payType === 0,
  };
}

function mapAlbum(a) {
  if (!a) return null;
  return {
    id: String(a.albumid),
    title: a.albumname || '未知专辑',
    artist: a.singername || '未知歌手',
    artwork: normalizeUrl(a.imgurl ? String(a.imgurl).replace('{size}', '400') : ''),
    date: a.publishtime ? String(a.publishtime).slice(0, 10) : '',
    worksNum: a.songcount || 0,
    _provider: 'kugou',
  };
}

function mapArtist(ar) {
  if (!ar) return null;
  return {
    id: String(ar.singerid),
    name: ar.singername || '未知歌手',
    avatar: normalizeUrl(ar.imgurl ? String(ar.imgurl).replace('{size}', '400') : ''),
    worksNum: ar.songcount || 0,
    _provider: 'kugou',
  };
}

function mapPlaylist(p) {
  if (!p) return null;
  return {
    id: String(p.specialid),
    title: p.specialname || '未知歌单',
    artist: p.nickname || '',
    artwork: normalizeUrl(p.imgurl ? String(p.imgurl).replace('{size}', '400') : ''),
    description: p.intro || '',
    worksNum: p.songcount || 0,
    playCount: p.playcount || 0,
    _provider: 'kugou',
  };
}

async function search(query, page, type) {
  const pageSize = 20;
  const curPage = Math.max(1, page || 1);
  const cacheKey = `kg:search:${type}:${curPage}:${query}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  let out = { isEnd: true, data: [] };

  if (type === 'music') {
    const res = await request({
      method: 'GET',
      url: 'http://msearchcdn.kugou.com/api/v3/search/song',
      params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 },
    });
    const info = (res.data && res.data.data && res.data.data.info) || [];
    const total = (res.data && res.data.data && res.data.data.total) || 0;
    const data = info.map(mapSong).filter(Boolean);
    out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
  } else if (type === 'album') {
    const res = await request({
      method: 'GET',
      url: 'http://mobilecdnbj.kugou.com/api/v3/search/album',
      params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 },
    });
    const info = (res.data && res.data.data && res.data.data.info) || [];
    const total = (res.data && res.data.data && res.data.data.total) || 0;
    const data = info.map(mapAlbum).filter(Boolean);
    out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
  } else if (type === 'artist') {
    const res = await request({
      method: 'GET',
      url: 'http://mobilecdnbj.kugou.com/api/v3/search/singer',
      params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 },
    });
    const info = (res.data && res.data.data && res.data.data.info) || [];
    const total = (res.data && res.data.data && res.data.data.total) || 0;
    const data = info.map(mapArtist).filter(Boolean);
    out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
  } else if (type === 'playlist' || type === 'sheet') {
    const res = await request({
      method: 'GET',
      url: 'http://mobilecdnbj.kugou.com/api/v3/search/special',
      params: { keyword: query, page: curPage, pagesize: pageSize, plat: 0, version: 9108 },
    });
    const info = (res.data && res.data.data && res.data.data.info) || [];
    const total = (res.data && res.data.data && res.data.data.total) || 0;
    const data = info.map(mapPlaylist).filter(Boolean);
    out = { isEnd: curPage * pageSize >= total || data.length === 0, data };
  }

  cache.set(cacheKey, out, 3 * 60 * 1000);
  return out;
}

async function getMediaSource(musicItem, quality) {
  const q = quality || 'standard';
  const baseHash = String(musicItem._hash || musicItem.id || '').toLowerCase();
  if (!baseHash) return null;

  const candidates = [];
  if (q === 'super') {
    if (musicItem._sqhash) candidates.push(musicItem._sqhash);
    if (musicItem._hash320) candidates.push(musicItem._hash320);
    candidates.push(baseHash);
  } else if (q === 'high') {
    if (musicItem._hash320) candidates.push(musicItem._hash320);
    candidates.push(baseHash);
  } else {
    candidates.push(baseHash);
  }

  for (const hash of candidates) {
    const cacheKey = `kg:src:${hash}`;
    const cached = cache.get(cacheKey);
    if (cached !== undefined) {
      if (cached) return cached;
      continue;
    }

    const key = CryptoJS.MD5(hash + 'kgcloudv2').toString();
    const res = await request({
      method: 'GET',
      url: 'http://trackercdn.kugou.com/i/v2/',
      params: {
        cmd: 25,
        pid: 3,
        behavior: 'play',
        hash,
        key,
        appid: 1005,
        mid: KUGOU_MID,
        version: 9108,
      },
    });

    const d = res.data;
    if (!d || d.status !== 1 || !Array.isArray(d.url) || !d.url[0]) {
      cache.set(cacheKey, null, 60 * 1000);
      continue;
    }

    const audioUrl = normalizeUrl(d.url[0]);
    // Strictly reject preview clips
    if (audioUrl.includes('/preview/') || audioUrl.includes('preview')) {
      cache.set(cacheKey, null, 60 * 1000);
      continue;
    }
    if (musicItem.duration > 90 && d.fileSize > 0 && d.fileSize < 500000) {
      cache.set(cacheKey, null, 60 * 1000);
      continue;
    }

    const result = {
      url: audioUrl,
      maxAge: 1800,
      quality: q,
    };
    cache.set(cacheKey, result, 20 * 60 * 1000);
    return result;
  }

  return null;
}

async function getLyric(musicItem) {
  const hash = String(musicItem._hash || musicItem.id || '').toLowerCase();
  const cacheKey = `kg:lrc:${hash}:${musicItem.title}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const keyword = musicItem.artist && musicItem.artist !== '未知歌手'
    ? `${musicItem.artist} - ${musicItem.title}`
    : musicItem.title;

  const searchRes = await request({
    method: 'GET',
    url: 'https://lyrics.kugou.com/search',
    params: {
      ver: 1,
      man: 'yes',
      client: 'pc',
      keyword,
      duration: (musicItem.duration || 0) * 1000,
      hash,
    },
  });

  const cand = searchRes.data && searchRes.data.candidates && searchRes.data.candidates[0];
  if (!cand) return null;

  const dlRes = await request({
    method: 'GET',
    url: 'https://lyrics.kugou.com/download',
    params: {
      ver: 1,
      client: 'pc',
      id: cand.id,
      accesskey: cand.accesskey,
      fmt: 'lrc',
      charset: 'utf8',
    },
  });

  const b64 = dlRes.data && dlRes.data.content;
  if (!b64) return null;

  const rawLrc = CryptoJS.enc.Base64.parse(b64).toString(CryptoJS.enc.Utf8);
  if (!rawLrc) return null;

  const out = { rawLrc };
  cache.set(cacheKey, out, 30 * 60 * 1000);
  return out;
}

async function getMusicInfo(musicItem) {
  const hash = String(musicItem._hash || musicItem.id || '').toLowerCase();
  if (!hash) return {};
  const res = await request({
    method: 'GET',
    url: 'https://m.kugou.com/app/i/getSongInfo.php',
    params: { cmd: 'playInfo', hash },
    headers: { Referer: 'https://m.kugou.com/' },
  });
  const d = res.data;
  if (!d) return {};
  const artwork = normalizeUrl((d.album_img || d.imgUrl || '').replace('{size}', '400'));
  return artwork ? { artwork } : {};
}

async function getAlbumInfo(albumItem, page) {
  const curPage = Math.max(1, page || 1);
  const res = await request({
    method: 'GET',
    url: 'http://mobilecdnbj.kugou.com/api/v3/album/song',
    params: { albumid: albumItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 },
  });
  const info = (res.data && res.data.data && res.data.data.info) || [];
  const total = (res.data && res.data.data && res.data.data.total) || 0;
  const musicList = info.map(mapSong).filter(Boolean);
  return {
    isEnd: curPage * 30 >= total || musicList.length === 0,
    musicList,
  };
}

async function getArtistWorks(artistItem, page, type) {
  const curPage = Math.max(1, page || 1);
  if (type === 'music') {
    const res = await request({
      method: 'GET',
      url: 'http://mobilecdnbj.kugou.com/api/v3/singer/song',
      params: { singerid: artistItem.id, page: curPage, pagesize: 30, sorttype: 2, plat: 0, version: 9108 },
    });
    const info = (res.data && res.data.data && res.data.data.info) || [];
    const total = (res.data && res.data.data && res.data.data.total) || 0;
    const data = info.map(mapSong).filter(Boolean);
    return { isEnd: curPage * 30 >= total || data.length === 0, data };
  }
  if (type === 'album') {
    const res = await request({
      method: 'GET',
      url: 'http://mobilecdnbj.kugou.com/api/v3/singer/album',
      params: { singerid: artistItem.id, page: curPage, pagesize: 20, plat: 0, version: 9108 },
    });
    const info = (res.data && res.data.data && res.data.data.info) || [];
    const total = (res.data && res.data.data && res.data.data.total) || 0;
    const data = info.map(mapAlbum).filter(Boolean);
    return { isEnd: curPage * 20 >= total || data.length === 0, data };
  }
  return { isEnd: true, data: [] };
}

async function getPlaylistInfo(playlistItem, page) {
  const curPage = Math.max(1, page || 1);
  const res = await request({
    method: 'GET',
    url: 'http://mobilecdnbj.kugou.com/api/v3/special/song',
    params: { specialid: playlistItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 },
  });
  const info = (res.data && res.data.data && res.data.data.info) || [];
  const total = (res.data && res.data.data && res.data.data.total) || 0;
  const musicList = info.map(mapSong).filter(Boolean);
  return {
    isEnd: curPage * 30 >= total || musicList.length === 0,
    musicList,
  };
}

function extractSpecialId(urlLike) {
  if (!urlLike || typeof urlLike !== 'string') return null;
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
  if (!urlLike || typeof urlLike !== 'string') return null;
  const m = urlLike.match(/kugou\.com\/.*hash=([a-f0-9]{32})/i);
  if (!m) return null;
  const hash = m[1].toLowerCase();
  const res = await request({
    method: 'GET',
    url: 'https://m.kugou.com/app/i/getSongInfo.php',
    params: { cmd: 'playInfo', hash },
    headers: { Referer: 'https://m.kugou.com/' },
  });
  const d = res.data;
  if (!d || !d.songName) return null;
  return {
    id: hash,
    title: d.songName,
    artist: d.author_name || '未知歌手',
    artwork: normalizeUrl((d.album_img || d.imgUrl || '').replace('{size}', '400')),
    duration: Number(d.timeLength || 0),
    _provider: 'kugou',
    _hash: hash,
  };
}

async function getTopLists() {
  const res = await request({
    method: 'GET',
    url: 'http://mobilecdnbj.kugou.com/api/v3/rank/list',
    params: { plat: 0, version: 9108, withsong: 0 },
  });
  const info = (res.data && res.data.data && res.data.data.info) || [];
  const data = info.map((r) => ({
    id: String(r.rankid),
    title: r.rankname,
    artwork: normalizeUrl((r.imgurl || '').replace('{size}', '400')),
    description: r.intro || '',
    _provider: 'kugou',
  }));
  return [{ title: '酷狗榜单', data }];
}

async function getTopListDetail(topListItem, page) {
  const curPage = Math.max(1, page || 1);
  const res = await request({
    method: 'GET',
    url: 'http://mobilecdnbj.kugou.com/api/v3/rank/song',
    params: { rankid: topListItem.id, page: curPage, pagesize: 30, plat: 0, version: 9108 },
  });
  const info = (res.data && res.data.data && res.data.data.info) || [];
  const total = (res.data && res.data.data && res.data.data.total) || 0;
  const musicList = info.map(mapSong).filter(Boolean);
  return {
    isEnd: curPage * 30 >= total || musicList.length === 0,
    musicList,
  };
}

module.exports = {
  name: 'kugou',
  platformName: '酷狗音乐',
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
