import { confirm, isCancel, select, text } from '@clack/prompts';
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

async function askMedia(flags: Flags): Promise<Media | null> {
  if (flags.audio) {
    return { kind: 'audio' };
  }
  if (flags.quality !== undefined) {
    return { kind: 'video', quality: flags.quality };
  }
  const kind = await select({
    message: 'Video or audio?',
    options: [
      { value: 'video' as const, label: 'Video with audio' },
      { value: 'audio' as const, label: 'Audio only' },
    ],
  });
  if (isCancel(kind)) {
    return null;
  }
  if (kind === 'audio') {
    return { kind: 'audio' };
  }
  const quality = await select({
    message: 'Quality?',
    options: QUALITIES.map((value) => ({ value, label: qualityLabel(value) })),
    initialValue: DEFAULT_QUALITY,
  });
  return isCancel(quality) ? null : { kind: 'video', quality };
}

export async function askRequest(flags: Flags, home: string): Promise<DownloadRequest | null> {
  const url = await text({
    message: 'Paste the URL',
    placeholder: 'https://…',
    validate: (value) => (isHttpUrl((value ?? '').trim()) ? undefined : 'That isn’t a web address'),
  });
  if (isCancel(url)) {
    return null;
  }

  let { playlist } = flags;
  if (!playlist) {
    const answer = await select({
      message: 'What do you want to download?',
      options: [
        { value: false, label: 'One video' },
        { value: true, label: 'The whole playlist' },
      ],
    });
    if (isCancel(answer)) {
      return null;
    }
    playlist = answer;
  }

  const media = await askMedia(flags);
  if (media === null) {
    return null;
  }
  return { url: url.trim(), playlist, media, baseDir: flags.baseDir ?? defaultBaseDir(home) };
}

export async function askAnother(): Promise<boolean> {
  const answer = await confirm({ message: 'Download something else?', initialValue: true });
  return !isCancel(answer) && answer;
}
