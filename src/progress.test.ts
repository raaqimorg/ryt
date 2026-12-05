import { describe, expect, it } from 'vitest';
import { formatProgress, parseProgressLine, parseSavedLine } from './progress.ts';

describe('parseProgressLine', () => {
  it('ignores other lines', () => {
    expect(parseProgressLine('[youtube] Extracting URL')).toBeNull();
  });

  it('parses a single video', () => {
    expect(parseProgressLine('ryt-progress 512 1024 NA NA')).toEqual({
      percent: 50,
      item: null,
      itemCount: null,
    });
  });

  it('parses floats and playlist position', () => {
    expect(parseProgressLine('ryt-progress 1000.0 3000.5 3 12')).toEqual({
      percent: 33,
      item: 3,
      itemCount: 12,
    });
  });

  it('has no percent when the size is unknown or zero', () => {
    expect(parseProgressLine('ryt-progress 100 NA 1 2')?.percent).toBeNull();
    expect(parseProgressLine('ryt-progress 100 0 NA NA')?.percent).toBeNull();
  });

  it('clamps above 100', () => {
    expect(parseProgressLine('ryt-progress 2000 1000 NA NA')?.percent).toBe(100);
  });
});

describe('formatProgress', () => {
  it.each([
    [{ percent: 45, item: 3, itemCount: 12 }, 'Item 3 of 12 · 45%'],
    [{ percent: 45, item: 3, itemCount: null }, 'Item 3 · 45%'],
    [{ percent: 45, item: null, itemCount: null }, '45%'],
    [{ percent: null, item: 2, itemCount: 5 }, 'Item 2 of 5 · downloading'],
    [{ percent: null, item: null, itemCount: null }, 'Downloading'],
  ])('formats %o as %s', (progress, text) => {
    expect(formatProgress(progress)).toBe(text);
  });
});

describe('parseSavedLine', () => {
  it('reads the path of a saved file, spaces and all', () => {
    expect(parseSavedLine('ryt-saved /d/single-videos/Big Buck Bunny.mp3')).toBe(
      '/d/single-videos/Big Buck Bunny.mp3'
    );
  });

  it('ignores other lines', () => {
    expect(parseSavedLine('ryt-progress 1 2 NA NA')).toBeNull();
  });
});
