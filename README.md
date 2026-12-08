<h1 align="center">ryt <sub dir="rtl">رَيْت</sub></h1>

<p align="center" dir="rtl"><b>نزّل الفيديو أو الصوت بالإجابة عن أسئلة قليلة</b></p>
<p align="center">Download video or audio with yt-dlp, by answering a few questions</p>

<p align="center">
  <a href="https://github.com/raaqimorg/ryt/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/raaqimorg/ryt/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-blue.svg"></a>
</p>

ryt is a command that downloads video or audio with [yt-dlp](https://github.com/yt-dlp/yt-dlp). It asks a few questions, then runs yt-dlp with the options that match your answers:

```text
$ ryt
◆  Paste the URL
│  https://www.youtube.com/playlist?list=…
◆  What do you want to download?
│  The whole playlist
◆  Video or audio?
│  Video with audio
◆  Quality?
│  1080p
◇  Item 3 of 12 · 41%
```

> [!NOTE]
> Download only what you have the right to download.

## What it does

- **You pick the quality.** It downloads 1080p by default, not the highest available, which is often 4K.
- **One video stays one video.** A `watch?v=…&list=…` link downloads the one video. `--playlist` downloads the list.
- **One folder.** Files go to `~/Documents/ryt/`, and playlists are numbered.
- **A clear end.** It prints the folder, and whether any item failed.
- **No silent fallback.** Without ffmpeg, it stops and prints the install command, instead of a lower-quality file.

## Install

You need [Bun](https://bun.sh) 1.4 or later, `yt-dlp`, and `ffmpeg` (`brew install yt-dlp ffmpeg`).

```bash
git clone https://github.com/raaqimorg/ryt.git
cd ryt
bun install
bun run install-local   # copies the binary to ~/.local/bin/ryt
```

## Use it

```text
ryt                 answer a few questions
ryt <url> [flags]   download now

--playlist          download the whole playlist
--audio             audio only
--quality <q>       480, 720, 1080, 1440, 2160 or best (default 1080)
--out <dir>         save under <dir> instead of ~/Documents/ryt
```

## How it works

ryt is a Bun program written with [Effect](https://effect.website). It checks for yt-dlp and ffmpeg, asks its questions or reads its flags, builds the yt-dlp arguments, and runs yt-dlp while it reads the progress.

| Part                                     | Role                                                |
| ---------------------------------------- | --------------------------------------------------- |
| [`src/main.ts`](src/main.ts)             | The entry: checks the tools, then asks or downloads |
| [`src/flags.ts`](src/flags.ts)           | The command-line flags                              |
| [`src/questions.ts`](src/questions.ts)   | The questions, and what each answer means           |
| [`src/ytdlp-args.ts`](src/ytdlp-args.ts) | The yt-dlp arguments and the output folder          |
| [`src/run-ytdlp.ts`](src/run-ytdlp.ts)   | Runs yt-dlp                                         |
| [`src/progress.ts`](src/progress.ts)     | Reads yt-dlp's progress lines                       |
| [`src/outcome.ts`](src/outcome.ts)       | What the run did: the folder, and any failed item   |
| [`src/tools.ts`](src/tools.ts)           | The check for yt-dlp and ffmpeg                     |

## Limits

- **Video and audio only.** For subtitles, cookies, or other formats, use yt-dlp directly.

## Develop

You need [Bun](https://bun.sh) 1.4 or later, `yt-dlp`, and `ffmpeg`.

```bash
git clone https://github.com/raaqimorg/ryt.git
cd ryt
bun install        # also turns on the git hooks
bun src/main.ts    # runs ryt from the source
bun run ci         # format, lint, types, tests, and build
```

## Contributing

Report a problem or suggest a change with the [issue forms](https://github.com/raaqimorg/ryt/issues/new/choose). To change code:

1. Open an issue.
2. Fork the repo, and branch off `main`.
3. Run `bun run ci`.
4. Open a pull request into `main`, with `Closes #<issue>` in its description.

[`CONTRIBUTING.md`](.github/CONTRIBUTING.md) gives the full steps. [`AGENTS.md`](AGENTS.md) gives the layout and the rules, written for AI agents and useful to anyone.

## Contact

[Raaqim](https://raaqim.org) maintains ryt.

| For                                                             | Use                                                                   |
| --------------------------------------------------------------- | --------------------------------------------------------------------- |
| A problem or an idea                                            | The [issue forms](https://github.com/raaqimorg/ryt/issues/new/choose) |
| A security report, kept private ([policy](.github/SECURITY.md)) | **Report a vulnerability** on the repository's Security tab           |
| Anything else                                                   | contact@raaqim.org                                                    |

## License

The code is [MIT](LICENSE). [`NOTICE`](NOTICE) lists any third-party material and its terms. The code of conduct is adapted from the [Contributor Covenant](https://www.contributor-covenant.org) 2.1.

<br>

<p align="center" dir="rtl">قَالَ رَسُولُ اللَّهِ ﷺ: «الْحَلاَلُ بَيِّنٌ وَالْحَرَامُ بَيِّنٌ»<br><sub>رواه البخاري (٥٢)</sub></p>
