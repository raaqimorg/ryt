<h1 align="center">ryt</h1>

<p align="center">Download video or audio with yt-dlp, by answering a few questions</p>

<p align="center">
  <a href="https://github.com/raaqimorg/ryt/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/raaqimorg/ryt/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-blue.svg"></a>
</p>

ryt is a small command-line tool around [yt-dlp](https://github.com/yt-dlp/yt-dlp). It asks for a URL, one video or the whole playlist, video or audio, and the quality, then runs yt-dlp with the right flags and shows the progress. Nobody has to remember yt-dlp's flags. It has no accounts and no tracking, and it sends nothing anywhere except through yt-dlp.

## What it does

- **Asks, or takes flags.** Run `ryt` and answer the questions, or run `ryt <url>` with flags and get no questions.
- **One video or a playlist.** A playlist is saved in its own folder, each file numbered in the playlist's order.
- **Video or audio.** Video at 480p, 720p, 1080p (the default), 1440p, 2160p, or the best available. Audio at the best quality.
- **Tells you where the files went.** At the end it names the folder, and says when some videos of a playlist failed.

Files go to `~/Documents/ryt/single-videos/` and `~/Documents/ryt/playlists/<playlist>/`, or under the folder you give with `--out`.

## Install

You need [Bun](https://bun.sh) 1.4.4, and `yt-dlp` and `ffmpeg` on your `PATH`. On macOS: `brew install yt-dlp ffmpeg`.

```bash
git clone https://github.com/raaqimorg/ryt.git
cd ryt
bun install
bun run install-local
```

`bun run install-local` builds one binary and copies it to `~/.local/bin/ryt`. Make sure that folder is on your `PATH`. `bun install` also turns on the git hooks.

## Use it

```text
ryt                 answer a few questions
ryt <url> [flags]   download now, no questions

--playlist          download the whole playlist
--audio             audio only
--quality <q>       480, 720, 1080, 1440, 2160 or best (default 1080)
--out <dir>         save under <dir> instead of ~/Documents/ryt
-h, --help          show this help
-v, --version       show the version
```

A playlist URL needs `--playlist`. Without it, a URL with both a video and a playlist gets just the video.

## How it works

| Path                                     | What it holds                                                                |
| ---------------------------------------- | ---------------------------------------------------------------------------- |
| [`src/main.ts`](src/main.ts)             | The entry: reads the flags, checks for yt-dlp and ffmpeg, asks or downloads  |
| [`src/flags.ts`](src/flags.ts)           | The flags and the help text                                                  |
| [`src/questions.ts`](src/questions.ts)   | The questions, with [@clack/prompts](https://github.com/bombshell-dev/clack) |
| [`src/request.ts`](src/request.ts)       | The download request: URL, playlist, media, folder                           |
| [`src/ytdlp-args.ts`](src/ytdlp-args.ts) | The yt-dlp arguments and file names for a request                            |
| [`src/run-ytdlp.ts`](src/run-ytdlp.ts)   | Runs yt-dlp, reads its output line by line, stops it on Ctrl+C               |
| [`src/progress.ts`](src/progress.ts)     | Reads yt-dlp's progress lines and saved paths                                |
| [`src/outcome.ts`](src/outcome.ts)       | The final message: where the files went, or what failed                      |
| [`src/tools.ts`](src/tools.ts)           | The check for yt-dlp and ffmpeg                                              |
| [`scripts/check/`](scripts/check)        | The git guards for the commit email and forbidden terms                      |

Each file in `src/` has its test beside it.

## Contributing

Report a problem with the [Bug report](https://github.com/raaqimorg/ryt/issues/new?template=bug-report.yml) form, and ask for a question or a flag with the [Feature request](https://github.com/raaqimorg/ryt/issues/new?template=feature-request.yml) form. To change code:

1. Open an issue.
2. Fork the repo, and branch off `main`.
3. Run `bun run ci`.
4. Open a pull request into `main`, with `Closes #<issue>` in its description.

[`CONTRIBUTING.md`](.github/CONTRIBUTING.md) gives the full steps. An AI agent follows [`AGENTS.md`](AGENTS.md).

<details>
<summary><b>What <code>bun run ci</code> checks</b></summary>
<br>

It runs the format check (oxfmt), the lint (oxlint with type information), the type check (`tsc`), the unit tests (Vitest), the script tests (Bun), and the build of the binary.

The pre-commit hook checks the commit identity, the forbidden terms, and the format. The pre-push hook runs the lint and the tests. GitHub Actions runs `bun run ci` and gitleaks on every push and pull request.

</details>

## Contact

[Raaqim](https://raaqim.org) maintains ryt. Raaqim builds Arabic and Islamic digital projects.

| For                                                             | Use                                                                                                  |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| A problem with ryt                                              | The [Bug report](https://github.com/raaqimorg/ryt/issues/new?template=bug-report.yml) form           |
| A new question or flag                                          | The [Feature request](https://github.com/raaqimorg/ryt/issues/new?template=feature-request.yml) form |
| A security report, kept private ([policy](.github/SECURITY.md)) | **Report a vulnerability** on the repository's Security tab                                          |
| Anything else                                                   | contact@raaqim.org                                                                                   |

## License

The code is [MIT](LICENSE). The code of conduct is in [`.github/CODE_OF_CONDUCT.md`](.github/CODE_OF_CONDUCT.md). Download only what you have the right to download.
