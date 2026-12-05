import { assert, it } from '@effect/vitest';
import { Effect } from 'effect';
import { CliError } from 'effect/cli';
import { MissingTools, missingToolsMessage, requireTools } from './tools.ts';

it.effect('fails with the missing tools in order', () =>
  Effect.gen(function* () {
    assert.deepStrictEqual(
      yield* Effect.flip(requireTools((name) => name === 'yt-dlp')),
      new MissingTools({ tools: ['ffmpeg'] })
    );
    assert.deepStrictEqual((yield* Effect.flip(requireTools(() => false))).tools, [
      'yt-dlp',
      'ffmpeg',
    ]);
    yield* requireTools(() => true);
  })
);

it('names what to install', () => {
  assert.strictEqual(
    missingToolsMessage(['ffmpeg']),
    'ryt needs ffmpeg. Install it with: brew install ffmpeg'
  );
  assert.strictEqual(
    missingToolsMessage(['yt-dlp', 'ffmpeg']),
    'ryt needs yt-dlp and ffmpeg. Install them with: brew install yt-dlp ffmpeg'
  );
});

it('shows the install hint as the user message', () => {
  assert.strictEqual(
    CliError.getUserMessage(new MissingTools({ tools: ['ffmpeg'] })),
    'ryt needs ffmpeg. Install it with: brew install ffmpeg'
  );
});
