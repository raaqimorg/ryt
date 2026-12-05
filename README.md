<h1 align="center">ryt</h1>

<p align="center">Download video or audio with yt-dlp, by answering a few questions</p>

<p align="center">
  <a href="https://github.com/raaqimorg/ryt/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/raaqimorg/ryt/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Code: MIT" src="https://img.shields.io/badge/code-MIT-blue.svg"></a>
</p>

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

## Why not just use yt-dlp?

|                    | `yt-dlp <url>`                     | `ryt`                                  |
| ------------------ | ---------------------------------- | -------------------------------------- |
| Quality            | The highest available, often 4K    | You pick, 1080p by default             |
| `watch?v=…&list=…` | Downloads the whole playlist       | Downloads the one video                |
| Where files go     | The current folder                 | `~/Documents/ryt/`, playlists numbered |
| When it ends       | A screen of log lines              | The folder, and whether any failed     |
| ffmpeg missing     | A lower-quality file and a warning | Stops and prints the install command   |

To get the same result from yt-dlp, you type this:

```bash
yt-dlp --yes-playlist -f 'bv*[height<=1080]+ba/b[height<=1080]' \
  -o '~/Documents/ryt/playlists/%(playlist_title)s/%(playlist_index)03d - %(title)s.%(ext)s' -- <url>
```

With ryt, you type `ryt --playlist <url>`. For subtitles, cookies, or other formats, use yt-dlp directly.

## Install

You need [Bun](https://bun.sh), `yt-dlp`, and `ffmpeg` (`brew install yt-dlp ffmpeg`).

```bash
git clone https://github.com/raaqimorg/ryt.git
cd ryt
bun install
bun run install-local   # copies the binary to ~/.local/bin/ryt
```

## Use

```text
ryt                 answer a few questions
ryt <url> [flags]   download now

--playlist          download the whole playlist
--audio             audio only
--quality <q>       480, 720, 1080, 1440, 2160 or best (default 1080)
--out <dir>         save under <dir> instead of ~/Documents/ryt
```

## License

[MIT](LICENSE). Download only what you have the right to download. To contribute, see [`CONTRIBUTING.md`](.github/CONTRIBUTING.md).
