# Security Policy

## Reporting a vulnerability

Never open a public issue for a vulnerability. Report it privately: on the repository's **Security** tab, select **Report a vulnerability**, with the details and the steps to reproduce it.

We acknowledge each report, and fix the problem with you before any public disclosure.

## Scope

ryt is a command-line tool that runs yt-dlp on your machine. It has no server and no accounts, and it sends nothing anywhere except through yt-dlp. Only `main` and the latest release are supported.

In scope:

- A way to make ryt run a command other than yt-dlp, or pass yt-dlp an argument the user did not choose.
- A way to make ryt write outside the folder it reports.
- A problem in the build or the GitHub Actions workflows, such as a compromised dependency.

A bug in yt-dlp or ffmpeg belongs to those projects. Report it to them.
