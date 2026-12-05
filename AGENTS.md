# ryt Agent Guidelines

ryt is a command-line tool that asks a few questions (or reads flags) and runs [yt-dlp](https://github.com/yt-dlp/yt-dlp) to download video or audio. It is Bun, TypeScript, and [Effect](https://effect.website), built into one binary with `bun build --compile`.

## Layout

- `src/main.ts`: the entry. It runs the `effect/cli` command from `flags.ts` with `BunRuntime.runMain`, checks for yt-dlp and ffmpeg, then asks or downloads.
- `src/`: one topic per file, each with a test beside it (`flags.ts` and `flags.test.ts`). `ui.ts`, `questions.ts`, and `main.ts` talk to the terminal and have no test. Keep that logic thin and move what can be tested into the other files.
- `scripts/check/`: the git guards for the commit email and forbidden terms, with Bun tests beside them.
- `.githooks/`: the hooks `bun install` turns on.

## Commands

```bash
bun install          # also turns on the git hooks
bun src/main.ts      # run ryt from source
bun run ci           # the full gate: format, lint, types, tests, script tests, build
bun run test         # the unit tests
bun run install-local # build and copy the binary to ~/.local/bin/ryt
```

## Hard rules

- ryt runs only yt-dlp, with arguments built in `src/ytdlp-args.ts`, and passes the URL after `--`. Never run a shell, and never pass user text where yt-dlp reads an option.
- Never publish a release, push a tag, or push to `main` unless the user asks for it in that request.
- Never start subagents, workflows, or other multi-agent tooling unless the user asks in that request.
- Code has no comments.
- No em-dashes anywhere: code, docs, commits, or chat. Use a period, a comma, or parentheses.

## Keep it boring

- Write what an experienced Bun, TypeScript, and Effect developer expects. Follow the conventions in `node_modules/effect/AGENTS.md`: `Effect.gen` and `Effect.fn`, services with `Context.Service` and a static `layer`, errors with `Schema.TaggedError`, data with `Schema`, `Option` and `Result` instead of `null`, and tests with `@effect/vitest`.
- Use `effect/cli` for flags, `effect/process` to run yt-dlp, and `@clack/prompts` behind the `Ui` service for questions and the spinner. Add a dependency only when Effect, `node:` modules, and clack cannot do the job.
- Exit codes come from `Runtime.errorExitCode` on the error: 1 for a failure or a usage error, 130 for a cancel.
- Unusual code is a warning sign. Before you build it, say it is unusual and why, show the normal way, and wait for the user's decision.

## Agent workflow

- Commits: the hooks refuse any author, committer, or trailer email but `ryt.allowedEmail` ([`CONTRIBUTING.md`](.github/CONTRIBUTING.md#keeping-your-email-private)). Add no `Co-authored-by:` trailer.
- Run `bun run ci` before you call a change done, and report each failure from its output.
- Update `README.md` and this file in the same change as what they describe.
