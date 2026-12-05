import { describe, expect, it } from 'vitest';
import { defaultBaseDir, isHttpUrl } from './request.ts';

describe('defaultBaseDir', () => {
  it('puts downloads in Documents/ryt', () => {
    expect(defaultBaseDir('/Users/a')).toBe('/Users/a/Documents/ryt');
  });
});

describe('isHttpUrl', () => {
  it.each(['https://youtu.be/x', 'http://example.com/v', 'https://www.bilibili.com/video/1'])(
    'accepts %s',
    (url) => {
      expect(isHttpUrl(url)).toBe(true);
    }
  );

  it.each(['', 'not a url', 'ftp://x.com/a', 'file:///etc/passwd', '-o', 'youtube.com/watch?v=x'])(
    'rejects %s',
    (text) => {
      expect(isHttpUrl(text)).toBe(false);
    }
  );
});
