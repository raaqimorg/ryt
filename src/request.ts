import { join } from 'node:path';
import { Schema } from 'effect';

export const QUALITIES = [480, 720, 1080, 1440, 2160, 'best'] as const;

export const Quality = Schema.Literals(QUALITIES);

export type Quality = typeof Quality.Type;

export const DEFAULT_QUALITY: Quality = 1080;

export const Media = Schema.TaggedUnion({
  Audio: {},
  Video: { quality: Quality },
});

export type Media = typeof Media.Type;

export const HttpUrl = Schema.String.check(
  Schema.makeFilter(
    (text) =>
      URL.canParse(text) && ['http:', 'https:'].includes(new URL(text).protocol)
        ? undefined
        : 'Not a web address',
    { identifier: 'HttpUrl' }
  )
);

export const isHttpUrl = Schema.is(HttpUrl);

export const DownloadRequest = Schema.Struct({
  url: HttpUrl,
  playlist: Schema.Boolean,
  media: Media,
  baseDir: Schema.String,
});

export type DownloadRequest = typeof DownloadRequest.Type;

export function defaultBaseDir(home: string): string {
  return join(home, 'Documents', 'ryt');
}
