import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  DEFAULT_QUALITY,
  QUALITIES,
  defaultBaseDir,
  isHttpUrl,
  type DownloadRequest,
  type Quality,
} from './request.ts';

export const HELP_TEXT = `ryt: download video or audio with yt-dlp

Usage:
  ryt                 answer a few questions
  ryt <url> [flags]   download now, no questions

Flags:
  --playlist          download the whole playlist
  --audio             audio only
  --quality <q>       480, 720, 1080, 1440, 2160 or best (default 1080)
  --out <dir>         save under <dir> instead of ~/Documents/ryt
  -h, --help          show this help
  -v, --version       show the version

A playlist URL needs --playlist. Without it, a URL with both a video and a
playlist gets just the video.
`;

export type Flags = {
  url?: string;
  playlist: boolean;
  audio: boolean;
  quality?: Quality;
  baseDir?: string;
  help: boolean;
  version: boolean;
};

export type FlagsResult = { ok: true; flags: Flags } | { ok: false; error: string };

function parseQuality(text: string): Quality | undefined {
  return QUALITIES.find((quality) => String(quality) === text);
}

export function parseFlags(argv: readonly string[]): FlagsResult {
  let parsed;
  try {
    parsed = parseArgs({
      args: [...argv],
      allowPositionals: true,
      strict: true,
      options: {
        playlist: { type: 'boolean', default: false },
        audio: { type: 'boolean', default: false },
        quality: { type: 'string' },
        out: { type: 'string' },
        help: { type: 'boolean', short: 'h', default: false },
        version: { type: 'boolean', short: 'v', default: false },
      },
    });
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }

  const { values, positionals } = parsed;
  if (positionals.length > 1) {
    return { ok: false, error: 'Give one URL at a time' };
  }
  const [url] = positionals;
  if (url !== undefined && !isHttpUrl(url)) {
    return { ok: false, error: `Not a web address: ${url}` };
  }
  const quality = values.quality === undefined ? undefined : parseQuality(values.quality);
  if (values.quality !== undefined && quality === undefined) {
    return { ok: false, error: '--quality must be 480, 720, 1080, 1440, 2160 or best' };
  }
  if (values.audio && quality !== undefined) {
    return { ok: false, error: '--audio and --quality can’t be used together' };
  }

  const flags: Flags = {
    playlist: values.playlist,
    audio: values.audio,
    help: values.help,
    version: values.version,
  };
  if (url !== undefined) {
    flags.url = url;
  }
  if (quality !== undefined) {
    flags.quality = quality;
  }
  if (values.out !== undefined) {
    flags.baseDir = resolve(values.out);
  }
  return { ok: true, flags };
}

export function requestFromFlags(flags: Flags, url: string, home: string): DownloadRequest {
  return {
    url,
    playlist: flags.playlist,
    media: flags.audio
      ? { kind: 'audio' }
      : { kind: 'video', quality: flags.quality ?? DEFAULT_QUALITY },
    baseDir: flags.baseDir ?? defaultBaseDir(home),
  };
}
