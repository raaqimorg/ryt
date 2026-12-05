import { cancel, intro, log, outro, spinner } from '@clack/prompts';
import { homedir } from 'node:os';
import packageJson from '../package.json' with { type: 'json' };
import { HELP_TEXT, parseFlags, requestFromFlags, type Flags } from './flags.ts';
import { downloadOutcome } from './outcome.ts';
import { formatProgress, parseProgressLine, parseSavedLine } from './progress.ts';
import { askAnother, askRequest } from './questions.ts';
import type { DownloadRequest } from './request.ts';
import { EXIT_CANCELLED, abortOnExit, runYtDlp } from './run-ytdlp.ts';
import { findMissingTools, missingToolsMessage } from './tools.ts';
import { buildYtDlpArgs, outputFolder } from './ytdlp-args.ts';

const EXIT_FAILED = 1;
const EXIT_USAGE = 2;

async function download(request: DownloadRequest): Promise<boolean> {
  const controller = new AbortController();
  const status = spinner({
    onCancel: () => {
      controller.abort();
    },
  });
  const stopWatchingExit = abortOnExit(controller);
  const savedPaths: string[] = [];
  status.start('Starting');
  const result = await runYtDlp(
    ['yt-dlp', ...buildYtDlpArgs(request)],
    (line) => {
      const progress = parseProgressLine(line);
      if (progress !== null) {
        status.message(formatProgress(progress));
      }
      const savedPath = parseSavedLine(line);
      if (savedPath !== null) {
        savedPaths.push(savedPath);
      }
    },
    controller.signal
  );
  stopWatchingExit();
  if (result.aborted) {
    process.exit(EXIT_CANCELLED);
  }
  const outcome = downloadOutcome(result.exitCode, savedPaths, outputFolder(request));
  if (outcome.ok) {
    status.stop(outcome.text);
    return true;
  }
  status.error(outcome.text);
  log.error(
    result.stderrTail.length > 0
      ? result.stderrTail.join('\n')
      : `yt-dlp exited with code ${String(result.exitCode)}`
  );
  return false;
}

async function askAndDownload(flags: Flags): Promise<number> {
  const request = await askRequest(flags, homedir());
  if (request === null) {
    cancel('Cancelled.');
    return EXIT_CANCELLED;
  }
  await download(request);
  if (await askAnother()) {
    return askAndDownload(flags);
  }
  outro('Done.');
  return 0;
}

async function main(): Promise<number> {
  const parsed = parseFlags(process.argv.slice(2));
  if (!parsed.ok) {
    console.error(parsed.error);
    console.error('Run ryt --help for usage.');
    return EXIT_USAGE;
  }
  const { flags } = parsed;
  if (flags.help) {
    process.stdout.write(HELP_TEXT);
    return 0;
  }
  if (flags.version) {
    process.stdout.write(`${packageJson.version}\n`);
    return 0;
  }

  const missing = findMissingTools((name) => Bun.which(name) !== null);
  if (missing.length > 0) {
    console.error(missingToolsMessage(missing));
    return EXIT_FAILED;
  }

  if (flags.url !== undefined) {
    const succeeded = await download(requestFromFlags(flags, flags.url, homedir()));
    return succeeded ? 0 : EXIT_FAILED;
  }

  intro('ryt');
  return askAndDownload(flags);
}

process.exit(await main());
