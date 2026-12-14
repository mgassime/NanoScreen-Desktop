[NanoScreen Desktop](README.md) / Support

# Troubleshooting

| What you see | What to check |
| --- | --- |
| No executable after download | Open [Releases](https://github.com/mgassime/NanoScreen-Desktop/releases) and choose **NanoScreen.rar** under **Assets**. The green **Code** menu downloads the project documentation. |
| A missing file or runtime error | Extract the whole RAR archive again into a fresh folder. Keep **NanoScreen.exe** and **_internal** together. Check whether your organization's security software has restricted the app. |
| The browser cannot connect | Launch **NanoScreen.exe** and leave the console open. Use the window it opens. An old bookmarked local address may have expired. |
| A project appears missing | Check your local profile and the installation folder you used. Leave the old files in place and follow the [backup and update guide](docs/Privacy-and-updates.md). |
| No records appear at full text | Check title and abstract decisions, any conflict resolutions, the current reviewer and the queue filter. |
| A PRISMA total looks unexpected | Check the complete project, import batches, archived records, retrieval status and shared study IDs. Several reports may describe one study. |

## Verify your download

For [version 4.2](https://github.com/mgassime/NanoScreen-Desktop/releases/tag/4.2), GitHub reports the following SHA-256 checksum for **NanoScreen.rar**.

```text
a880b803f0dd7e86b93e1777300e4ff3dbf0cebd4e41a393b2f7c3f68f99501b
```

Open PowerShell in the folder containing the downloaded archive. Run this command before extracting the file.

```powershell
Get-FileHash -LiteralPath ".\NanoScreen.rar" -Algorithm SHA256
```

Compare the full Hash value, ignoring capitalization. For a different release, use the checksum for that release. If the values differ, stop and check the version and file before opening it. A matching checksum confirms that the download matches the release file.

## Ask for help

[Search existing issues](https://github.com/mgassime/NanoScreen-Desktop/issues) or [open a new issue](https://github.com/mgassime/NanoScreen-Desktop/issues/new/choose). Include your NanoScreen version, Windows version, what you did and what happened. If possible, reproduce the problem with the [fictional practice records](examples/NanoScreen-Practice.csv).

**GitHub issues are public.** Remove names, email addresses, private paths, credentials, local session URLs and unpublished material. Never upload your project folder, database, backup or PDFs to an issue.
