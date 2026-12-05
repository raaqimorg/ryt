import type { EventEmitter } from 'node:events';
import { Context, Effect, Layer, Schema, Stream } from 'effect';
import { CliError } from 'effect/cli';
import { ChildProcess, ChildProcessSpawner } from 'effect/process';

const STDERR_TAIL_LINES = 10;

export const EXIT_CANCELLED = 130;

export type RunResult = {
  readonly exitCode: number;
  readonly stderrTail: ReadonlyArray<string>;
};

export class RunFailed extends Schema.TaggedError<RunFailed>()('RunFailed', {
  cause: Schema.Defect(),
}) {
  override get [CliError.userMessage]() {
    return `Could not run yt-dlp: ${String(this.cause)}`;
  }
}

type ExitEvents = Pick<EventEmitter, 'on' | 'off'>;

export const stopOnExit = (stop: Effect.Effect<void>, events: ExitEvents = process) => {
  const onExit = () => {
    Effect.runSync(stop);
    process.exitCode = EXIT_CANCELLED;
  };
  return Effect.acquireRelease(
    Effect.sync(() => {
      events.on('exit', onExit);
    }),
    () =>
      Effect.sync(() => {
        events.off('exit', onExit);
      })
  );
};

const killGroup = (pid: number) =>
  Effect.try(() => process.kill(-pid, 'SIGTERM')).pipe(Effect.ignore);

const textLines = <E>(stream: Stream.Stream<Uint8Array, E>) =>
  stream.pipe(Stream.decodeText(), Stream.splitLines);

export const runLines = Effect.fn('runLines')(
  function* (command: ChildProcess.Command, onLine: (line: string) => Effect.Effect<void>) {
    const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
    const handle = yield* spawner.spawn(command);
    yield* stopOnExit(killGroup(handle.pid));
    const [, stderrTail] = yield* Effect.all(
      [
        textLines(handle.stdout).pipe(Stream.runForEach(onLine)),
        textLines(handle.stderr).pipe(
          Stream.filter((line) => line.trim() !== ''),
          Stream.takeRight(STDERR_TAIL_LINES),
          Stream.runCollect
        ),
      ],
      { concurrency: 'unbounded' }
    );
    const exitCode = yield* handle.exitCode;
    return { exitCode, stderrTail } satisfies RunResult;
  },
  Effect.scoped,
  Effect.mapError((cause) => new RunFailed({ cause }))
);

export class YtDlp extends Context.Service<
  YtDlp,
  {
    run(
      args: ReadonlyArray<string>,
      onLine: (line: string) => Effect.Effect<void>
    ): Effect.Effect<RunResult, RunFailed>;
  }
>()('ryt/YtDlp') {
  static readonly layer = Layer.effect(
    YtDlp,
    Effect.gen(function* () {
      const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
      return YtDlp.of({
        run: (args, onLine) =>
          runLines(ChildProcess.make('yt-dlp', args, { stdin: 'ignore' }), onLine).pipe(
            Effect.provideService(ChildProcessSpawner.ChildProcessSpawner, spawner)
          ),
      });
    })
  );
}
