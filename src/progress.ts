import { Option, Schema } from 'effect';

export const PROGRESS_TEMPLATE =
  'download:ryt-progress %(progress.downloaded_bytes)s %(progress.total_bytes,progress.total_bytes_estimate)s %(info.playlist_index)s %(info.n_entries)s';

const PREFIX = 'ryt-progress ';

export type Progress = {
  readonly percent: Option.Option<number>;
  readonly item: Option.Option<number>;
  readonly itemCount: Option.Option<number>;
};

const toNumber = Schema.decodeUnknownOption(Schema.FiniteFromString);

export function parseProgressLine(line: string): Option.Option<Progress> {
  if (!line.startsWith(PREFIX)) {
    return Option.none();
  }
  const fields = line.slice(PREFIX.length).trim().split(/\s+/u);
  const downloaded = toNumber(fields[0]);
  const total = toNumber(fields[1]).pipe(Option.filter((size) => size > 0));
  return Option.some({
    percent: Option.zipWith(downloaded, total, (done, size) =>
      Math.min(100, Math.max(0, Math.floor((done / size) * 100)))
    ),
    item: toNumber(fields[2]),
    itemCount: toNumber(fields[3]),
  });
}

export function formatProgress(progress: Progress): string {
  const percent = Option.map(progress.percent, (value) => `${String(value)}%`);
  return Option.match(progress.item, {
    onNone: () => Option.getOrElse(percent, () => 'Downloading'),
    onSome: (item) => {
      const position = Option.match(progress.itemCount, {
        onNone: () => `Item ${String(item)}`,
        onSome: (count) => `Item ${String(item)} of ${String(count)}`,
      });
      return `${position} · ${Option.getOrElse(percent, () => 'downloading')}`;
    },
  });
}

const SAVED_PREFIX = 'ryt-saved ';

export const SAVED_TEMPLATE = `after_move:${SAVED_PREFIX}%(filepath)s`;

export function parseSavedLine(line: string): Option.Option<string> {
  return line.startsWith(SAVED_PREFIX)
    ? Option.some(line.slice(SAVED_PREFIX.length))
    : Option.none();
}
