import { expect, it } from 'vitest';
import { findMissingTools, missingToolsMessage } from './tools.ts';

it('lists missing tools in order', () => {
  expect(findMissingTools((name) => name === 'yt-dlp')).toEqual(['ffmpeg']);
  expect(findMissingTools(() => false)).toEqual(['yt-dlp', 'ffmpeg']);
  expect(findMissingTools(() => true)).toEqual([]);
});

it('names what to install', () => {
  expect(missingToolsMessage(['ffmpeg'])).toBe(
    'ryt needs ffmpeg. Install it with: brew install ffmpeg'
  );
  expect(missingToolsMessage(['yt-dlp', 'ffmpeg'])).toBe(
    'ryt needs yt-dlp and ffmpeg. Install them with: brew install yt-dlp ffmpeg'
  );
});
