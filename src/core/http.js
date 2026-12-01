'use strict';

const axios = require('axios');

const DEFAULT_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Execute an HTTP request via MusicFree's built-in axios with explicit timeout,
 * desktop-like User-Agent (avoiding Android okhttp rejection), and bounded retries.
 */
async function request(config, options) {
  const opts = options || {};
  const retries = typeof opts.retries === 'number' ? opts.retries : 1;
  const retryDelayMs = typeof opts.retryDelayMs === 'number' ? opts.retryDelayMs : 250;
  const timeout = config.timeout || 8000;

  const headers = Object.assign(
    {
      'User-Agent': DEFAULT_UA,
    },
    config.headers || {}
  );

  const finalConfig = Object.assign({}, config, {
    timeout,
    headers,
  });

  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await axios(finalConfig);
      return res;
    } catch (err) {
      lastErr = err;
      const status = err && err.response ? err.response.status : 0;
      const isRetryable = !status || status >= 500 || status === 429;
      if (!isRetryable || attempt >= retries) {
        break;
      }
      await sleep(retryDelayMs * (attempt + 1));
    }
  }
  throw lastErr;
}

function normalizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('//')) {
    return 'https:' + trimmed;
  }
  return trimmed;
}

module.exports = {
  DEFAULT_UA,
  request,
  normalizeUrl,
};
