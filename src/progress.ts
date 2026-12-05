export const PROGRESS_TEMPLATE =
  'download:ryt-progress %(progress.downloaded_bytes)s %(progress.total_bytes,progress.total_bytes_estimate)s %(info.playlist_index)s %(info.n_entries)s';

const PREFIX = 'ryt-progress ';

export type Progress = {
  percent: number | null;
  item: number | null;
  itemCount: number | null;
};

function toNumber(field: string | undefined): number | null {
  if (field === undefined) {
    return null;
  }
  const value = Number(field);
  return field === '' || !Number.isFinite(value) ? null : value;
}

export function parseProgressLine(line: string): Progress | null {
  if (!line.startsWith(PREFIX)) {
    return null;
  }
  const fields = line.slice(PREFIX.length).trim().split(/\s+/u);
  const downloaded = toNumber(fields[0]);
  const total = toNumber(fields[1]);
  const hasSize = downloaded !== null && total !== null && total > 0;
  return {
    percent: hasSize ? Math.min(100, Math.max(0, Math.floor((downloaded / total) * 100))) : null,
    item: toNumber(fields[2]),
    itemCount: toNumber(fields[3]),
  };
}

export function formatProgress(progress: Progress): string {
  const percent = progress.percent === null ? null : `${String(progress.percent)}%`;
  if (progress.item === null) {
    return percent ?? 'Downloading';
  }
  const position =
    progress.itemCount === null
      ? `Item ${String(progress.item)}`
      : `Item ${String(progress.item)} of ${String(progress.itemCount)}`;
  return `${position} · ${percent ?? 'downloading'}`;
}

const SAVED_PREFIX = 'ryt-saved ';

export const SAVED_TEMPLATE = `after_move:${SAVED_PREFIX}%(filepath)s`;

export function parseSavedLine(line: string): string | null {
  return line.startsWith(SAVED_PREFIX) ? line.slice(SAVED_PREFIX.length) : null;
}
