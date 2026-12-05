import { EventEmitter } from 'node:events';
import { BunServices } from '@effect/platform-bun';
import { assert, it } from '@effect/vitest';
import { Effect, Exit, Ref, Scope } from 'effect';
import { ChildProcess } from 'effect/process';
import { runLines, stopOnExit } from './run-ytdlp.ts';

const run = (script: string) =>
  Effect.gen(function* () {
    const lines = yield* Ref.make<ReadonlyArray<string>>([]);
    const result = yield* runLines(ChildProcess.make('sh', ['-c', script]), (line) =>
      Ref.update(lines, (all) => [...all, line])
    );
    return { ...result, lines: yield* Ref.get(lines) };
  }).pipe(Effect.provide(BunServices.layer));

it.live('passes stdout lines and the exit code', () =>
  Effect.gen(function* () {
    const result = yield* run('echo one; echo two; exit 0');
    assert.strictEqual(result.exitCode, 0);
    assert.deepStrictEqual(result.lines, ['one', 'two']);
  })
);

it.live('keeps the last 10 stderr lines on failure', () =>
  Effect.gen(function* () {
    const result = yield* run('for i in $(seq 1 15); do echo err$i >&2; done; exit 3');
    assert.strictEqual(result.exitCode, 3);
    assert.lengthOf(result.stderrTail, 10);
    assert.strictEqual(result.stderrTail.at(-1), 'err15');
  })
);

it.live(
  'does not hang when stderr exceeds a pipe buffer',
  () =>
    Effect.gen(function* () {
      const result = yield* run('head -c 300000 /dev/zero | tr "\\0" "x" >&2; echo done');
      assert.strictEqual(result.exitCode, 0);
      assert.deepStrictEqual(result.lines, ['done']);
    }),
  10_000
);

it.live('reports failure with an empty stderr', () =>
  Effect.gen(function* () {
    const result = yield* run('exit 4');
    assert.strictEqual(result.exitCode, 4);
    assert.deepStrictEqual(result.stderrTail, []);
  })
);

it.live('stops the command when interrupted', () =>
  Effect.gen(function* () {
    const started = Date.now();
    const exit = yield* run('sleep 5').pipe(Effect.timeout('100 millis'), Effect.exit);
    assert.isTrue(Exit.isFailure(exit));
    assert.isBelow(Date.now() - started, 2000);
  })
);

it.live('fails with RunFailed for a missing command', () =>
  Effect.gen(function* () {
    const error = yield* runLines(
      ChildProcess.make('ryt-no-such-command', []),
      () => Effect.void
    ).pipe(Effect.flip, Effect.provide(BunServices.layer));
    assert.strictEqual(error._tag, 'RunFailed');
  })
);

it.effect('stops the command and exits 130 when the process exits mid-download', () =>
  Effect.gen(function* () {
    const events = new EventEmitter();
    const stopped = yield* Ref.make(false);
    const scope = yield* Scope.make();
    yield* stopOnExit(Ref.set(stopped, true), events).pipe(Scope.provide(scope));
    events.emit('exit', 0);
    try {
      assert.isTrue(yield* Ref.get(stopped));
      assert.strictEqual(process.exitCode, 130);
    } finally {
      process.exitCode = undefined;
    }
    yield* Scope.close(scope, Exit.void);
  })
);

it.effect('leaves the exit alone once the download is over', () =>
  Effect.gen(function* () {
    const events = new EventEmitter();
    const stopped = yield* Ref.make(false);
    yield* stopOnExit(Ref.set(stopped, true), events).pipe(Effect.scoped);
    events.emit('exit', 0);
    assert.isFalse(yield* Ref.get(stopped));
    assert.strictEqual(events.listenerCount('exit'), 0);
  })
);
