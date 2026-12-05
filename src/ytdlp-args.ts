import { join } from 'node:path';
import { PROGRESS_TEMPLATE, SAVED_TEMPLATE } from './progress.ts';
import type { DownloadRequest, Media } from './request.ts';

const SINGLE_TEMPLATE = '%(title)s.%(ext)s';
const PLAYLIST_TEMPLATE = '%(playlist_title)s/%(playlist_index)03d - %(title)s.%(ext)s';

export function outputFolder(request: DownloadRequest): string {
  return join(request.baseDir, request.playlist ? 'playlists' : 'single-videos');
}

function mediaArgs(media: Media): string[] {
  if (media.kind === 'audio') {
    return ['-x', '--audio-quality', '0'];
  }
  if (media.quality === 'best') {
    return ['-f', 'bv*+ba/b'];
  }
  const cap = `[height<=${String(media.quality)}]`;
  return ['-f', `bv*${cap}+ba/b${cap}`];
}

export function buildYtDlpArgs(request: DownloadRequest): string[] {
  const template = request.playlist ? PLAYLIST_TEMPLATE : SINGLE_TEMPLATE;
  return [
    '--quiet',
    '--progress',
    '--newline',
    '--progress-template',
    PROGRESS_TEMPLATE,
    '--print',
    SAVED_TEMPLATE,
    '--no-simulate',
    request.playlist ? '--yes-playlist' : '--no-playlist',
    '-o',
    join(outputFolder(request), template),
    ...mediaArgs(request.media),
    '--',
    request.url,
  ];
}
