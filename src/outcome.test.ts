import { expect, it } from 'vitest';
import { downloadOutcome } from './outcome.ts';

it('names the folder yt-dlp saved into', () => {
  expect(
    downloadOutcome(
      0,
      ['/d/playlists/Mix/001 - a.mp3', '/d/playlists/Mix/002 - b.mp3'],
      '/d/playlists'
    )
  ).toEqual({
    ok: true,
    text: 'Saved to /d/playlists/Mix',
  });
});

it('falls back to the expected folder when yt-dlp names no file', () => {
  expect(downloadOutcome(0, [], '/d/single-videos')).toEqual({
    ok: true,
    text: 'Saved to /d/single-videos',
  });
});

it('says some videos failed when others were saved', () => {
  expect(
    downloadOutcome(
      1,
      ['/d/playlists/Mix/001 - a.mp3', '/d/playlists/Mix/003 - c.mp3'],
      '/d/playlists'
    )
  ).toEqual({
    ok: false,
    text: 'Saved 2 files to /d/playlists/Mix, but some failed',
  });
});

it('says one file when one was saved', () => {
  expect(downloadOutcome(1, ['/d/playlists/Mix/001 - a.mp3'], '/d/playlists').text).toBe(
    'Saved 1 file to /d/playlists/Mix, but some failed'
  );
});

it('says the download failed when nothing was saved', () => {
  expect(downloadOutcome(1, [], '/d/single-videos')).toEqual({
    ok: false,
    text: 'Download failed',
  });
});
