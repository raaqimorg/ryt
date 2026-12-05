import {
  cancel,
  confirm,
  intro,
  log,
  outro,
  select,
  spinner,
  text,
  type ConfirmOptions,
  type SelectOptions,
  type TextOptions,
} from '@clack/prompts';
import { Context, Effect, Layer, Predicate, Ref, Runtime, Schema, type Scope } from 'effect';
import { EXIT_CANCELLED } from './run-ytdlp.ts';

export class Cancelled extends Schema.TaggedError<Cancelled>()('Cancelled', {}) {
  override readonly [Runtime.errorExitCode] = EXIT_CANCELLED;
  override readonly [Runtime.errorReported] = false;
}

export type Status = {
  readonly message: (text: string) => Effect.Effect<void>;
  readonly stop: (text: string) => Effect.Effect<void>;
  readonly error: (text: string) => Effect.Effect<void>;
};

const answer = <A>(ask: () => Promise<A | symbol>): Effect.Effect<A, Cancelled> =>
  Effect.promise(ask).pipe(
    Effect.flatMap((value) =>
      Predicate.isSymbol(value) ? Effect.fail(new Cancelled()) : Effect.succeed(value)
    )
  );

const startStatus = Effect.gen(function* () {
  const status = spinner();
  const active = yield* Ref.make(true);
  yield* Effect.acquireRelease(
    Effect.sync(() => {
      status.start('Starting');
    }),
    () =>
      Ref.get(active).pipe(
        Effect.flatMap((spinning) =>
          spinning
            ? Effect.sync(() => {
                status.cancel();
              })
            : Effect.void
        )
      )
  );
  const finish = (end: (line: string) => void) => (line: string) =>
    Ref.set(active, false).pipe(
      Effect.andThen(
        Effect.sync(() => {
          end(line);
        })
      )
    );
  return {
    message: (line) =>
      Effect.sync(() => {
        status.message(line);
      }),
    stop: finish((line) => {
      status.stop(line);
    }),
    error: finish((line) => {
      status.error(line);
    }),
  } satisfies Status;
});

export class Ui extends Context.Service<
  Ui,
  {
    intro(title: string): Effect.Effect<void>;
    outro(message: string): Effect.Effect<void>;
    cancel(message: string): Effect.Effect<void>;
    error(message: string): Effect.Effect<void>;
    text(options: TextOptions): Effect.Effect<string, Cancelled>;
    select<A>(options: SelectOptions<A>): Effect.Effect<A, Cancelled>;
    confirm(options: ConfirmOptions): Effect.Effect<boolean, Cancelled>;
    readonly status: Effect.Effect<Status, never, Scope.Scope>;
  }
>()('ryt/Ui') {
  static readonly layer = Layer.succeed(
    Ui,
    Ui.of({
      intro: (title) =>
        Effect.sync(() => {
          intro(title);
        }),
      outro: (message) =>
        Effect.sync(() => {
          outro(message);
        }),
      cancel: (message) =>
        Effect.sync(() => {
          cancel(message);
        }),
      error: (message) =>
        Effect.sync(() => {
          log.error(message);
        }),
      text: (options) => answer<string>(() => text(options)),
      select: <A>(options: SelectOptions<A>) => answer<A>(() => select(options)),
      confirm: (options) => answer<boolean>(() => confirm(options)),
      status: startStatus,
    })
  );
}
