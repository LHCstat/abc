'use strict';

const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const MUSICFREE_EXTERNALS = [
  'axios',
  'cheerio',
  'crypto-js',
  'dayjs',
  'big-integer',
  'qs',
  'he',
  'webdav',
];

const TARGETS = [
  { name: '多平台聚合音乐', entry: 'src/entries/plugin.js', out: 'dist/plugin.js', version: '1.0.0' },
  { name: 'QQ音乐', entry: 'src/entries/qq.js', out: 'dist/qq.js', version: '1.0.0' },
  { name: '酷狗音乐', entry: 'src/entries/kugou.js', out: 'dist/kugou.js', version: '1.0.0' },
  { name: '网易云音乐', entry: 'src/entries/netease.js', out: 'dist/netease.js', version: '1.0.0' },
];

async function build() {
  if (!fs.existsSync(DIST)) {
    fs.mkdirSync(DIST, { recursive: true });
  }

  for (const t of TARGETS) {
    await esbuild.build({
      entryPoints: [path.join(ROOT, t.entry)],
      outfile: path.join(ROOT, t.out),
      bundle: true,
      platform: 'neutral',
      format: 'cjs',
      target: ['es2018'],
      external: MUSICFREE_EXTERNALS,
      minify: false,
      sourcemap: false,
      mainFields: ['main', 'module'],
    });
    console.log(`Built ${t.out}`);
  }

  const BASE_URL = 'https://raw.githubusercontent.com/LHCstat/abc/main';
  const pluginsJson = {
    desc: 'MusicFree 多平台聚合与独立音乐插件（QQ音乐、酷狗音乐、网易云音乐）',
    plugins: TARGETS.map((t) => ({
      name: t.name,
      url: `${BASE_URL}/${t.out}`,
      version: t.version,
    })),
  };

  fs.writeFileSync(path.join(ROOT, 'plugins.json'), JSON.stringify(pluginsJson, null, 2) + '\n', 'utf-8');
  console.log('Generated plugins.json');
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
