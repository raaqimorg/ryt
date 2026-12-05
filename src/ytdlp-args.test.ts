import { assert, describe, it } from '@effect/vitest';
import { PROGRESS_TEMPLATE, SAVED_TEMPLATE } from './progress.ts';
import type { DownloadRequest } from './request.ts';
import { buildYtDlpArgs, outputFolder } from './ytdlp-args.ts';

const audio: DownloadRequest = {
  url: 'https://youtu.be/x',
  playlist: false,
  media: { _tag: 'Audio' },
  baseDir: '/d',
};

const after = (args: ReadonlyArray<string>, flag: string) => args[args.indexOf(flag) + 1];

describe('buildYtDlpArgs', () => {
  it('caps video height', () => {
    const args = buildYtDlpArgs({ ...audio, media: { _tag: 'Video', quality: 1080 } });
    assert.strictEqual(after(args, '-f'), 'bv*[height<=1080]+ba/b[height<=1080]');
  });

  it('uses bv*+ba/b for best', () => {
    const args = buildYtDlpArgs({ ...audio, media: { _tag: 'Video', quality: 'best' } });
    assert.strictEqual(after(args, '-f'), 'bv*+ba/b');
  });

  it('extracts audio without re-encoding', () => {
    const args = buildYtDlpArgs(audio);
    assert.includeMembers([...args], ['-x', '--audio-quality', '0']);
    assert.notInclude(args, '-f');
    assert.notInclude(args, '--audio-format');
  });

  it('saves one video under single-videos', () => {
    const args = buildYtDlpArgs(audio);
    assert.include(args, '--no-playlist');
    assert.strictEqual(after(args, '-o'), '/d/single-videos/%(title)s.%(ext)s');
  });

  it('saves a playlist under playlists, numbered', () => {
    const args = buildYtDlpArgs({ ...audio, playlist: true });
    assert.include(args, '--yes-playlist');
    assert.strictEqual(
      after(args, '-o'),
      '/d/playlists/%(playlist_title)s/%(playlist_index)03d - %(title)s.%(ext)s'
    );
  });

  it('prints only machine-readable progress on stdout', () => {
    const args = buildYtDlpArgs(audio);
    assert.includeMembers([...args], ['--quiet', '--progress', '--newline']);
    assert.strictEqual(after(args, '--progress-template'), PROGRESS_TEMPLATE);
  });

  it('prints the path of every saved file and still downloads', () => {
    const args = buildYtDlpArgs(audio);
    assert.strictEqual(after(args, '--print'), SAVED_TEMPLATE);
    assert.strictEqual(SAVED_TEMPLATE, 'after_move:ryt-saved %(filepath)s');
    assert.include(args, '--no-simulate');
  });

  it('ends with -- and the URL, so a URL is never read as an option', () => {
    const args = buildYtDlpArgs({ ...audio, url: '-o/evil' });
    assert.deepStrictEqual(args.slice(-2), ['--', '-o/evil']);
  });
});

describe('outputFolder', () => {
  it('names the folder a download lands in', () => {
    assert.strictEqual(outputFolder(audio), '/d/single-videos');
    assert.strictEqual(outputFolder({ ...audio, playlist: true }), '/d/playlists');
  });
});
