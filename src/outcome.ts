import { dirname } from 'node:path';
import { Array, Option, Result } from 'effect';

export function downloadOutcome(
  exitCode: number,
  savedPaths: ReadonlyArray<string>,
  expectedFolder: string
): Result.Result<string, string> {
  const folder = Array.last(savedPaths).pipe(
    Option.map(dirname),
    Option.getOrElse(() => expectedFolder)
  );
  if (exitCode === 0) {
    return Result.succeed(`Saved to ${folder}`);
  }
  if (savedPaths.length === 0) {
    return Result.fail('Download failed');
  }
  const files = savedPaths.length === 1 ? 'file' : 'files';
  return Result.fail(`Saved ${String(savedPaths.length)} ${files} to ${folder}, but some failed`);
}
