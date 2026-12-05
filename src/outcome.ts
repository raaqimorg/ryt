import { dirname } from 'node:path';

export type DownloadOutcome = { ok: boolean; text: string };

export function downloadOutcome(
  exitCode: number,
  savedPaths: readonly string[],
  expectedFolder: string
): DownloadOutcome {
  const lastPath = savedPaths.at(-1);
  const folder = lastPath === undefined ? expectedFolder : dirname(lastPath);
  if (exitCode === 0) {
    return { ok: true, text: `Saved to ${folder}` };
  }
  if (savedPaths.length === 0) {
    return { ok: false, text: 'Download failed' };
  }
  const files = savedPaths.length === 1 ? 'file' : 'files';
  return {
    ok: false,
    text: `Saved ${String(savedPaths.length)} ${files} to ${folder}, but some failed`,
  };
}
