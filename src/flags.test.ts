import { describe, expect, it } from 'vitest';
import { HELP_TEXT, parseFlags, requestFromFlags } from './flags.ts';

const flags = (argv: string[]) => {
  const result = parseFlags(argv);
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result.flags;
};

const error = (argv: string[]) => {
  const result = parseFlags(argv);
  return result.ok ? null : result.error;
};

describe('parseFlags', () => {
  it('reads a URL and flags', () => {
    expect(flags(['https://youtu.be/x', '--audio', '--playlist'])).toMatchObject({
      url: 'https://youtu.be/x',
      audio: true,
      playlist: true,
    });
  });

  it('reads numeric and best quality', () => {
    expect(flags(['--quality', '720']).quality).toBe(720);
    expect(flags(['--quality', 'best']).quality).toBe('best');
  });

  it('resolves a relative --out', () => {
    expect(flags(['--out', '.']).baseDir).toBe(process.cwd());
  });

  it('reads -h and -v', () => {
    expect(flags(['-h']).help).toBe(true);
    expect(flags(['-v']).version).toBe(true);
  });

  it.each([
    [['--quality', '999'], '--quality must be 480, 720, 1080, 1440, 2160 or best'],
    [['--audio', '--quality', '720'], '--audio and --quality can’t be used together'],
    [['not-a-url'], 'Not a web address: not-a-url'],
    [['https://a.com/1', 'https://a.com/2'], 'Give one URL at a time'],
  ])('rejects %o', (argv, message) => {
    expect(error(argv)).toBe(message);
  });

  it('rejects an unknown flag', () => {
    expect(error(['--bogus'])).toMatch(/bogus/u);
  });
});

describe('HELP_TEXT', () => {
  it('says a playlist URL needs --playlist', () => {
    expect(HELP_TEXT).toContain('A playlist URL needs --playlist');
  });
});

describe('requestFromFlags', () => {
  it('fills defaults for a URL with no flags', () => {
    expect(requestFromFlags(flags([]), 'https://youtu.be/x', '/Users/a')).toEqual({
      url: 'https://youtu.be/x',
      playlist: false,
      media: { kind: 'video', quality: 1080 },
      baseDir: '/Users/a/Documents/ryt',
    });
  });

  it('builds an audio playlist request under --out', () => {
    expect(
      requestFromFlags(flags(['--audio', '--playlist', '--out', '/x']), 'https://a.com/p', '/h')
    ).toEqual({ url: 'https://a.com/p', playlist: true, media: { kind: 'audio' }, baseDir: '/x' });
  });
});
