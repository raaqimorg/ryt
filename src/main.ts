import { homedir } from 'node:os';
import { BunRuntime, BunServices } from '@effect/platform-bun';
import { Array, Effect, Layer, Option, Ref, Result, Runtime, Schema } from 'effect';
import { CliConfig, Command, GlobalFlag } from 'effect/cli';
import packageJson from '../package.json' with { type: 'json' };
import { command, requestFromFlags, type Flags } from './flags.ts';
import { downloadOutcome } from './outcome.ts';
import { formatProgress, parseProgressLine, parseSavedLine } from './progress.ts';
import { askAnother, askRequest } from './questions.ts';
import type { DownloadRequest } from './request.ts';
import { YtDlp } from './run-ytdlp.ts';
import { requireTools } from './tools.ts';
import { Ui } from './ui.ts';
import { buildYtDlpArgs, outputFolder } from './ytdlp-args.ts';

class DownloadFailed extends Schema.TaggedError<DownloadFailed>()('DownloadFailed', {}) {
  override readonly [Runtime.errorExitCode] = 1;
  override readonly [Runtime.errorReported] = false;
}

const download = Effect.fn('download')(function* (request: DownloadRequest) {
  const ui = yield* Ui;
  const ytDlp = yield* YtDlp;
  const status = yield* ui.status;
  const savedPaths = yield* Ref.make<ReadonlyArray<string>>([]);
  const result = yield* ytDlp.run(buildYtDlpArgs(request), (line) =>
    Effect.all(
      [
        Option.match(parseProgressLine(line), {
          onNone: () => Effect.void,
          onSome: (progress) => status.message(formatProgress(progress)),
        }),
        Option.match(parseSavedLine(line), {
          onNone: () => Effect.void,
          onSome: (path) => Ref.update(savedPaths, Array.append(path)),
        }),
      ],
      { discard: true }
    )
  );
  const outcome = downloadOutcome(
    result.exitCode,
    yield* Ref.get(savedPaths),
    outputFolder(request)
  );
  if (Result.isSuccess(outcome)) {
    yield* status.stop(outcome.success);
    return;
  }
  yield* status.error(outcome.failure);
  yield* ui.error(
    result.stderrTail.length > 0
      ? result.stderrTail.join('\n')
      : `yt-dlp exited with code ${String(result.exitCode)}`
  );
  return yield* new DownloadFailed();
}, Effect.scoped);

const askAndDownload = Effect.fn('askAndDownload')(function* (input: Flags, home: string) {
  const ui = yield* Ui;
  yield* ui.intro('ryt');
  let another = true;
  while (another) {
    const request = yield* askRequest(input, home).pipe(
      Effect.tapError(() => ui.cancel('Cancelled.'))
    );
    yield* download(request).pipe(Effect.catchTag('DownloadFailed', () => Effect.void));
    another = yield* askAnother;
  }
  yield* ui.outro('Done.');
});

const ryt = command.pipe(
  Command.withHandler(
    Effect.fn('ryt')(function* (input: Flags) {
      yield* requireTools((name) => Bun.which(name) !== null);
      const home = homedir();
      if (Option.isSome(input.url)) {
        return yield* download(requestFromFlags(input, input.url.value, home));
      }
      return yield* askAndDownload(input, home);
    })
  )
);

const AppLayer = Layer.mergeAll(
  Ui.layer,
  YtDlp.layer,
  CliConfig.layer({ builtIns: [GlobalFlag.Help, GlobalFlag.Version] })
).pipe(Layer.provideMerge(BunServices.layer));

BunRuntime.runMain(
  ryt.pipe(Command.run({ version: packageJson.version }), Effect.provide(AppLayer))
);
