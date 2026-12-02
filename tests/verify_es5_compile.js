'use strict';

const fs = require('fs');
const path = require('path');

const allowed = {
  axios: require('axios'),
  qs: require('qs'),
  'crypto-js': require('crypto-js'),
};

const files = ['dist/plugin.js', 'dist/qq.js', 'dist/kugou.js', 'dist/netease.js'];

for (const f of files) {
  const source = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const hasModern = /\b(class|async|const|let)\b|=>/.test(source);
  const mod = { exports: {} };
  const env = { getUserVariables: () => ({}), os: 'android', appVersion: '0.6.2', lang: 'zh-CN' };

  const factory = Function(
    "'use strict';return function(require,__musicfree_require,module,exports,console,env,URL,process){" +
      source +
      '\n}'
  )();

  factory(
    (n) => {
      if (!allowed[n]) throw new Error('Unsupported module: ' + n);
      return allowed[n];
    },
    (n) => allowed[n],
    mod,
    mod.exports,
    console,
    env,
    URL,
    { platform: 'android', version: '0.6.2', env }
  );

  if (!mod.exports || typeof mod.exports.platform !== 'string' || !mod.exports.platform) {
    throw new Error('Invalid platform in ' + f);
  }
  console.log(f, '| platform=' + mod.exports.platform, '| version=' + mod.exports.version, '| hasModernSyntax=' + hasModern);
  if (hasModern) {
    throw new Error('Found non-ES5 syntax in ' + f);
  }
}

console.log('ES5 MusicFree compile() check PASSED!');
