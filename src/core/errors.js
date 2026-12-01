'use strict';

class ProviderError extends Error {
  constructor(provider, message, cause) {
    super(`[${provider}] ${message}`);
    this.name = 'ProviderError';
    this.provider = provider;
    this.cause = cause || null;
  }
}

class UnsupportedUrlError extends Error {
  constructor(message) {
    super(message || '无法识别的链接或 ID');
    this.name = 'UnsupportedUrlError';
  }
}

module.exports = {
  ProviderError,
  UnsupportedUrlError,
};
