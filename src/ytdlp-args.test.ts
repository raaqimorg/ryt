import { describe, expect, it } from 'vitest';
import { PROGRESS_TEMPLATE, SAVED_TEMPLATE } from './progress.ts';
import { buildYtDlpArgs, outputFolder } from './ytdlp-args.ts';

const base = { url: 'https://youtu.be/x', playlist: false, baseDir: '/d' };

describe('buildYtDlpArgs', () => {
  it('caps video height', () => {
    const args = buildYtDlpArgs({ ...base, media: { kind: 'video', quality: 1080 } });
    expect(args[args.indexOf('-f') + 1]).toBe('bv*[height<=1080]+ba/b[height<=1080]');
  });

  it('uses bv*+ba/b for best', () => {
    const args = buildYtDlpArgs({ ...base, media: { kind: 'video', quality: 'best' } });
    expect(args[args.indexOf('-f') + 1]).toBe('bv*+ba/b');
  });

  it('extracts audio without re-encoding', () => {
    const args = buildYtDlpArgs({ ...base, media: { kind: 'audio' } });
    expect(args).toEqual(expect.arrayContaining(['-x', '--audio-quality', '0']));
    expect(args).not.toContain('-f');
    expect(args).not.toContain('--audio-format');
  });

  it('saves one video under single-videos', () => {
    const args = buildYtDlpArgs({ ...base, media: { kind: 'audio' } });
    expect(args).toContain('--no-playlist');
    expect(args[args.indexOf('-o') + 1]).toBe('/d/single-videos/%(title)s.%(ext)s');
  });

  it('saves a playlist under playlists, numbered', () => {
    const args = buildYtDlpArgs({ ...base, playlist: true, media: { kind: 'audio' } });
    expect(args).toContain('--yes-playlist');
    expect(args[args.indexOf('-o') + 1]).toBe(
      '/d/playlists/%(playlist_title)s/%(playlist_index)03d - %(title)s.%(ext)s'
    );
  });

  it('prints only machine-readable progress on stdout', () => {
    const args = buildYtDlpArgs({ ...base, media: { kind: 'audio' } });
    expect(args).toEqual(expect.arrayContaining(['--quiet', '--progress', '--newline']));
    expect(args[args.indexOf('--progress-template') + 1]).toBe(PROGRESS_TEMPLATE);
  });

  it('prints the path of every saved file and still downloads', () => {
    const args = buildYtDlpArgs({ ...base, media: { kind: 'audio' } });
    expect(args[args.indexOf('--print') + 1]).toBe(SAVED_TEMPLATE);
    expect(SAVED_TEMPLATE).toBe('after_move:ryt-saved %(filepath)s');
    expect(args).toContain('--no-simulate');
  });

  it('ends with -- and the URL, so a URL is never read as an option', () => {
    const args = buildYtDlpArgs({ ...base, url: '-o/evil', media: { kind: 'audio' } });
    expect(args.slice(-2)).toEqual(['--', '-o/evil']);
  });
});

describe('outputFolder', () => {
  it('names the folder a download lands in', () => {
    expect(outputFolder({ ...base, media: { kind: 'audio' } })).toBe('/d/single-videos');
    expect(outputFolder({ ...base, playlist: true, media: { kind: 'audio' } })).toBe(
      '/d/playlists'
    );
  });
});
