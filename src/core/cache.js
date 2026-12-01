'use strict';

class MemoryCache {
  constructor(options) {
    const opts = options || {};
    this.maxEntries = opts.maxEntries || 300;
    this.defaultTtlMs = opts.defaultTtlMs || 5 * 60 * 1000;
    this.store = new Map();
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt > 0 && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key, value, ttlMs) {
    if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }
    const ttl = ttlMs === undefined ? this.defaultTtlMs : ttlMs;
    this.store.set(key, {
      value,
      expiresAt: ttl > 0 ? Date.now() + ttl : 0,
    });
  }

  has(key) {
    return this.get(key) !== undefined;
  }

  clear() {
    this.store.clear();
  }
}

module.exports = {
  MemoryCache,
};
