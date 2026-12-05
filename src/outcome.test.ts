import { assert, it } from '@effect/vitest';
import { Result } from 'effect';
import { downloadOutcome } from './outcome.ts';

it('names the folder yt-dlp saved into', () => {
  assert.deepStrictEqual(
    downloadOutcome(
      0,
      ['/d/playlists/Mix/001 - a.mp3', '/d/playlists/Mix/002 - b.mp3'],
      '/d/playlists'
    ),
    Result.succeed('Saved to /d/playlists/Mix')
  );
});

it('falls back to the expected folder when yt-dlp names no file', () => {
  assert.deepStrictEqual(
    downloadOutcome(0, [], '/d/single-videos'),
    Result.succeed('Saved to /d/single-videos')
  );
});

it('says some videos failed when others were saved', () => {
  assert.deepStrictEqual(
    downloadOutcome(
      1,
      ['/d/playlists/Mix/001 - a.mp3', '/d/playlists/Mix/003 - c.mp3'],
      '/d/playlists'
    ),
    Result.fail('Saved 2 files to /d/playlists/Mix, but some failed')
  );
});

it('says one file when one was saved', () => {
  assert.deepStrictEqual(
    downloadOutcome(1, ['/d/playlists/Mix/001 - a.mp3'], '/d/playlists'),
    Result.fail('Saved 1 file to /d/playlists/Mix, but some failed')
  );
});

it('says the download failed when nothing was saved', () => {
  assert.deepStrictEqual(
    downloadOutcome(1, [], '/d/single-videos'),
    Result.fail('Download failed')
  );
});
