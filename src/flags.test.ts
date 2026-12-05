import { assert, describe, it } from '@effect/vitest';
import { Effect, FileSystem, Layer, Option, Path, Ref, Stdio } from 'effect';
import { CliError, Command } from 'effect/cli';
import { ChildProcessSpawner } from 'effect/process';
import { TestConsole, TestTerminal } from 'effect/testing';
import { PLAYLIST_NOTE, command, requestFromFlags, type Flags } from './flags.ts';

const TestLayer = Layer.mergeAll(
  FileSystem.layerNoop({}),
  Path.layer,
  Stdio.layerTest({}),
  TestConsole.layer,
  TestTerminal.layer(),
  Layer.succeed(
    ChildProcessSpawner.ChildProcessSpawner,
    ChildProcessSpawner.make(() => Effect.die('unused'))
  )
);

const run = (argv: ReadonlyArray<string>) =>
  Effect.gen(function* () {
    const parsed = yield* Ref.make(Option.none<Flags>());
    const withCapture = command.pipe(
      Command.withHandler((input) => Ref.set(parsed, Option.some(input)))
    );
    yield* Command.runWith(withCapture, { version: '0.0.0', renderErrors: false })(argv);
    return yield* Ref.get(parsed);
  });

const flags = (argv: ReadonlyArray<string>) =>
  run(argv).pipe(Effect.map(Option.getOrThrow), Effect.provide(TestLayer));

const errorMessage = (argv: ReadonlyArray<string>) =>
  run(argv).pipe(
    Effect.flip,
    Effect.map((error) =>
      CliError.isCliError(error) && error._tag === 'ShowHelp'
        ? error.errors.map((cause) => cause.message).join('\n')
        : error.message
    ),
    Effect.provide(TestLayer)
  );

describe('command', () => {
  it.effect('reads a URL and flags', () =>
    Effect.gen(function* () {
      const input = yield* flags(['https://youtu.be/x', '--audio', '--playlist']);
      assert.deepStrictEqual(input.url, Option.some('https://youtu.be/x'));
      assert.isTrue(input.audio);
      assert.isTrue(input.playlist);
    })
  );

  it.effect('reads numeric and best quality', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual((yield* flags(['--quality', '720'])).quality, Option.some(720));
      assert.deepStrictEqual((yield* flags(['--quality', 'best'])).quality, Option.some('best'));
    })
  );

  it.effect('resolves a relative --out', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual((yield* flags(['--out', '.'])).out, Option.some(process.cwd()));
    })
  );

  it.effect.each([
    [['--quality', '999'], /--quality/u],
    [['--audio', '--quality', '720'], /--audio and --quality can’t be used together/u],
    [['not-a-url'], /Not a web address/u],
    [['https://a.com/1', 'https://a.com/2'], /Unexpected positional argument/u],
    [['--bogus'], /bogus/u],
  ] as const)('rejects %o', ([argv, message]) =>
    Effect.gen(function* () {
      assert.match(yield* errorMessage(argv), message);
    })
  );

  it.effect('says in --help that a playlist URL needs --playlist', () =>
    Effect.gen(function* () {
      yield* run(['--help']);
      const help = (yield* TestConsole.logLines).join('\n');
      assert.include(help, PLAYLIST_NOTE);
      assert.include(PLAYLIST_NOTE, 'A playlist URL needs it');
    }).pipe(Effect.provide(TestLayer))
  );
});

describe('requestFromFlags', () => {
  it.effect('fills defaults for a URL with no flags', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(requestFromFlags(yield* flags([]), 'https://youtu.be/x', '/Users/a'), {
        url: 'https://youtu.be/x',
        playlist: false,
        media: { _tag: 'Video', quality: 1080 },
        baseDir: '/Users/a/Documents/ryt',
      });
    })
  );

  it.effect('builds an audio playlist request under --out', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        requestFromFlags(
          yield* flags(['--audio', '--playlist', '--out', '/x']),
          'https://a.com/p',
          '/h'
        ),
        { url: 'https://a.com/p', playlist: true, media: { _tag: 'Audio' }, baseDir: '/x' }
      );
    })
  );
});
