import { Effect, Option } from 'effect';
import type { Flags } from './flags.ts';
import {
  DEFAULT_QUALITY,
  QUALITIES,
  defaultBaseDir,
  isHttpUrl,
  type DownloadRequest,
  type Media,
  type Quality,
} from './request.ts';
import { Ui } from './ui.ts';

function qualityLabel(quality: Quality): string {
  switch (quality) {
    case 1440: {
      return '1440p (2K)';
    }
    case 2160: {
      return '2160p (4K)';
    }
    case 'best': {
      return 'Best available';
    }
    case 480:
    case 720:
    case 1080: {
      return `${String(quality)}p`;
    }
  }
}

const askMedia = Effect.fn('askMedia')(function* (flags: Flags) {
  if (flags.audio) {
    return { _tag: 'Audio' } satisfies Media;
  }
  if (Option.isSome(flags.quality)) {
    return { _tag: 'Video', quality: flags.quality.value } satisfies Media;
  }
  const ui = yield* Ui;
  const kind = yield* ui.select({
    message: 'Video or audio?',
    options: [
      { value: 'Video' as const, label: 'Video with audio' },
      { value: 'Audio' as const, label: 'Audio only' },
    ],
  });
  if (kind === 'Audio') {
    return { _tag: 'Audio' } satisfies Media;
  }
  const quality = yield* ui.select({
    message: 'Quality?',
    options: QUALITIES.map((value) => ({ value, label: qualityLabel(value) })),
    initialValue: DEFAULT_QUALITY,
  });
  return { _tag: 'Video', quality } satisfies Media;
});

export const askRequest = Effect.fn('askRequest')(function* (flags: Flags, home: string) {
  const ui = yield* Ui;
  const url = yield* ui.text({
    message: 'Paste the URL',
    placeholder: 'https://…',
    validate: (value) => (isHttpUrl((value ?? '').trim()) ? undefined : 'That isn’t a web address'),
  });
  const playlist =
    flags.playlist ||
    (yield* ui.select({
      message: 'What do you want to download?',
      options: [
        { value: false, label: 'One video' },
        { value: true, label: 'The whole playlist' },
      ],
    }));
  const media: Media = yield* askMedia(flags);
  return {
    url: url.trim(),
    playlist,
    media,
    baseDir: Option.getOrElse(flags.out, () => defaultBaseDir(home)),
  } satisfies DownloadRequest;
});

export const askAnother = Ui.use((ui) =>
  ui.confirm({ message: 'Download something else?', initialValue: true })
).pipe(Effect.orElseSucceed(() => false));
