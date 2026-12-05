# Contributing

## Start with an issue

Every pull request links an [issue](https://github.com/raaqimorg/ryt/issues). For a security vulnerability, see [SECURITY.md](SECURITY.md).

For something ryt does wrong, use the **Bug report** form. For a new question or flag, use the **Feature request** form, and agree on the approach in the issue before you write code. Keep each pull request small, with one concern.

## Making changes

1. Fork the repo, and branch off `main`.
2. Run `bun install`. It also turns on the git hooks in `.githooks/`.
3. Run `bun src/main.ts` to try your change. You need `yt-dlp` and `ffmpeg` on your `PATH`.
4. Add a test beside every behavior change: `src/<topic>.test.ts` for `src/<topic>.ts`.
5. Run `bun run ci` before you open a pull request: format, lint, types, tests, the script tests, and the build. GitHub Actions runs the same.
6. Open the pull request into `main`, with `Closes #<issue>` in its description, and fill in the template.

## Working with an AI agent

`AGENTS.md` (also `CLAUDE.md` and `GEMINI.md`) holds the agent rules.

Install the [GitHub CLI](https://cli.github.com) and run `gh auth login`, so an agent can read an issue (`gh issue view <number> --comments`) and open a pull request (`gh pr create`).

## Keeping your email private

Every commit carries an author email, and a push publishes it. These steps make this clone commit only with the address you choose, such as your GitHub no-reply address.

1. Set the address for this clone: `git config --local user.email <address>`.
2. Turn on the guard: `git config --local ryt.allowedEmail "$(git config --local user.email)"`.
   - The hooks then refuse any commit or push with another address as author, committer, or trailer (such as `Co-authored-by:`), including one an agent or a script sets.
   - The address stays in `.git/config`, never committed.
3. Optional: list words that must never leave your machine, one regular expression per line, in `.git/info/forbidden-terms`. The hooks refuse a commit or push that holds one in a file, a file name, or a message.
4. On GitHub, in Settings, then Emails, turn on "Keep my email addresses private" and "Block command line pushes that expose my email".

## License

You license your contributions under the project's [MIT license](../LICENSE).
