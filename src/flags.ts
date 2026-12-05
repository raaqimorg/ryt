import { resolve } from 'node:path';
import { Effect, Option } from 'effect';
import { Argument, CliError, Command, Flag } from 'effect/cli';
import {
  DEFAULT_QUALITY,
  HttpUrl,
  QUALITIES,
  defaultBaseDir,
  type DownloadRequest,
} from './request.ts';

export const DESCRIPTION =
  'Download video or audio with yt-dlp. Run ryt to answer a few questions, or ryt <url> to download now.';

export const PLAYLIST_NOTE =
  'Download the whole playlist. A playlist URL needs it: without it, a URL with both a video and a playlist gets just the video.';

const flags = {
  url: Argument.String('url').pipe(
    Argument.withSchema(HttpUrl),
    Argument.withDescription('The web address to download'),
    Argument.optional
  ),
  playlist: Flag.Boolean('playlist').pipe(
    Flag.withDescription(PLAYLIST_NOTE),
    Flag.withDefault(false)
  ),
  audio: Flag.Boolean('audio').pipe(Flag.withDescription('Audio only'), Flag.withDefault(false)),
  quality: Flag.ChoiceWithValue(
    'quality',
    QUALITIES.map((quality) => [String(quality), quality] as const)
  ).pipe(Flag.withDescription('Video quality (default 1080)'), Flag.optional),
  out: Flag.String('out').pipe(
    Flag.map((dir) => resolve(dir)),
    Flag.withDescription('Save under this folder instead of ~/Documents/ryt'),
    Flag.optional
  ),
};

export type Flags = Command.Command.Config.Infer<typeof flags>;

export const validateFlags = (input: Flags) =>
  input.audio && Option.isSome(input.quality)
    ? Effect.fail(
        new CliError.ValidationError({ message: '--audio and --quality can’t be used together' })
      )
    : Effect.void;

export const command = Command.make('ryt', flags).pipe(
  Command.withDescription(DESCRIPTION),
  Command.validate(validateFlags)
);

export function requestFromFlags(input: Flags, url: string, home: string): DownloadRequest {
  return {
    url,
    playlist: input.playlist,
    media: input.audio
      ? { _tag: 'Audio' }
      : { _tag: 'Video', quality: Option.getOrElse(input.quality, () => DEFAULT_QUALITY) },
    baseDir: Option.getOrElse(input.out, () => defaultBaseDir(home)),
  };
}
