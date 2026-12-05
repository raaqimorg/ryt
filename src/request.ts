import { join } from 'node:path';

export type Quality = 480 | 720 | 1080 | 1440 | 2160 | 'best';

export const QUALITIES: readonly Quality[] = [480, 720, 1080, 1440, 2160, 'best'];

export const DEFAULT_QUALITY: Quality = 1080;

export type Media = { kind: 'audio' } | { kind: 'video'; quality: Quality };

export type DownloadRequest = {
  url: string;
  playlist: boolean;
  media: Media;
  baseDir: string;
};

export function defaultBaseDir(home: string): string {
  return join(home, 'Documents', 'ryt');
}

export function isHttpUrl(text: string): boolean {
  if (!URL.canParse(text)) {
    return false;
  }
  const { protocol } = new URL(text);
  return protocol === 'http:' || protocol === 'https:';
}
