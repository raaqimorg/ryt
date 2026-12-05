import { assert, describe, it } from '@effect/vitest';
import { defaultBaseDir, isHttpUrl } from './request.ts';

describe('defaultBaseDir', () => {
  it('puts downloads in Documents/ryt', () => {
    assert.strictEqual(defaultBaseDir('/Users/a'), '/Users/a/Documents/ryt');
  });
});

describe('isHttpUrl', () => {
  it.each(['https://youtu.be/x', 'http://example.com/v', 'https://www.bilibili.com/video/1'])(
    'accepts %s',
    (url) => {
      assert.isTrue(isHttpUrl(url));
    }
  );

  it.each(['', 'not a url', 'ftp://x.com/a', 'file:///etc/passwd', '-o', 'youtube.com/watch?v=x'])(
    'rejects %s',
    (text) => {
      assert.isFalse(isHttpUrl(text));
    }
  );
});
