import { Effect, Runtime, Schema } from 'effect';
import { CliError } from 'effect/cli';

export const REQUIRED_TOOLS = ['yt-dlp', 'ffmpeg'] as const;

export function missingToolsMessage(missing: ReadonlyArray<string>): string {
  const pronoun = missing.length === 1 ? 'it' : 'them';
  return `ryt needs ${missing.join(' and ')}. Install ${pronoun} with: brew install ${missing.join(' ')}`;
}

export class MissingTools extends Schema.TaggedError<MissingTools>()('MissingTools', {
  tools: Schema.Array(Schema.String),
}) {
  override readonly [Runtime.errorExitCode] = 1;

  override get [CliError.userMessage]() {
    return missingToolsMessage(this.tools);
  }
}

export const requireTools = Effect.fnUntraced(function* (isInstalled: (name: string) => boolean) {
  const missing = REQUIRED_TOOLS.filter((name) => !isInstalled(name));
  if (missing.length > 0) {
    return yield* new MissingTools({ tools: missing });
  }
});
