'use strict';

const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const ts = require('typescript');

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

const BASE_URL = 'https://fastly.jsdelivr.net/gh/LHCstat/abc@main';
const VERSION = '1.0.1';

const TARGETS = [
  { name: '多平台聚合音乐', entry: 'src/entries/plugin.js', out: 'dist/plugin.js', version: VERSION },
  { name: 'QQ音乐', entry: 'src/entries/qq.js', out: 'dist/qq.js', version: VERSION },
  { name: '酷狗音乐', entry: 'src/entries/kugou.js', out: 'dist/kugou.js', version: VERSION },
  { name: '网易云音乐', entry: 'src/entries/netease.js', out: 'dist/netease.js', version: VERSION },
];

async function build() {
  if (!fs.existsSync(DIST)) {
    fs.mkdirSync(DIST, { recursive: true });
  }

  for (const t of TARGETS) {
    const result = await esbuild.build({
      entryPoints: [path.join(ROOT, t.entry)],
      bundle: true,
      write: false,
      platform: 'neutral',
      format: 'cjs',
      target: ['es2018'],
      external: MUSICFREE_EXTERNALS,
      minify: false,
      sourcemap: false,
      mainFields: ['main', 'module'],
    });

    const bundledCode = result.outputFiles[0].text;
    const transpiled = ts.transpileModule(bundledCode, {
      compilerOptions: {
        target: ts.ScriptTarget.ES5,
        module: ts.ModuleKind.CommonJS,
        allowJs: true,
        downlevelIteration: true,
        removeComments: true,
        importHelpers: false,
        noEmitHelpers: false,
      },
    });

    fs.writeFileSync(path.join(ROOT, t.out), transpiled.outputText, 'utf-8');
    console.log(`Built ES5 ${t.out} (${(transpiled.outputText.length / 1024).toFixed(1)} KB)`);
  }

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
