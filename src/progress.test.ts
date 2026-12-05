import { assert, describe, it } from '@effect/vitest';
import { Option } from 'effect';
import { formatProgress, parseProgressLine, parseSavedLine } from './progress.ts';

const progress = (percent: number | null, item: number | null, itemCount: number | null) => ({
  percent: Option.fromNullOr(percent),
  item: Option.fromNullOr(item),
  itemCount: Option.fromNullOr(itemCount),
});

describe('parseProgressLine', () => {
  it('ignores other lines', () => {
    assert.deepStrictEqual(parseProgressLine('[youtube] Extracting URL'), Option.none());
  });

  it('parses a single video', () => {
    assert.deepStrictEqual(
      parseProgressLine('ryt-progress 512 1024 NA NA'),
      Option.some(progress(50, null, null))
    );
  });

  it('parses floats and playlist position', () => {
    assert.deepStrictEqual(
      parseProgressLine('ryt-progress 1000.0 3000.5 3 12'),
      Option.some(progress(33, 3, 12))
    );
  });

  it('has no percent when the size is unknown or zero', () => {
    assert.deepStrictEqual(
      parseProgressLine('ryt-progress 100 NA 1 2'),
      Option.some(progress(null, 1, 2))
    );
    assert.deepStrictEqual(
      parseProgressLine('ryt-progress 100 0 NA NA'),
      Option.some(progress(null, null, null))
    );
  });

  it('clamps above 100', () => {
    assert.deepStrictEqual(
      parseProgressLine('ryt-progress 2000 1000 NA NA'),
      Option.some(progress(100, null, null))
    );
  });
});

describe('formatProgress', () => {
  it.each([
    [progress(45, 3, 12), 'Item 3 of 12 · 45%'],
    [progress(45, 3, null), 'Item 3 · 45%'],
    [progress(45, null, null), '45%'],
    [progress(null, 2, 5), 'Item 2 of 5 · downloading'],
    [progress(null, null, null), 'Downloading'],
  ])('formats %o as %s', (value, text) => {
    assert.strictEqual(formatProgress(value), text);
  });
});

describe('parseSavedLine', () => {
  it('reads the path of a saved file, spaces and all', () => {
    assert.deepStrictEqual(
      parseSavedLine('ryt-saved /d/single-videos/Big Buck Bunny.mp3'),
      Option.some('/d/single-videos/Big Buck Bunny.mp3')
    );
  });

  it('ignores other lines', () => {
    assert.deepStrictEqual(parseSavedLine('ryt-progress 1 2 NA NA'), Option.none());
  });
});
