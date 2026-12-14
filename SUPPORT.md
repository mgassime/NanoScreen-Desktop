[NanoScreen Desktop](README.md) / Support

# Troubleshooting

| What you see | What to check |
| --- | --- |
| No executable after download | [Download NanoScreen-Windows.zip](https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/assets/NanoScreen-Windows.zip), right-click the ZIP and select **Extract All**. Open the extracted folder to find **NanoScreen.exe** and `_internal` together. |
| A missing file or runtime error | Extract the whole ZIP again into a fresh folder. Keep **NanoScreen.exe** and **_internal** together. Check whether your organization's security software has restricted the app. |
| The browser cannot connect | Launch **NanoScreen.exe** and leave the console open. Use the window it opens. An old bookmarked local address may have expired. |
| A project appears missing | Check your local profile and the installation folder you used. Leave the old files in place and follow the [backup and update guide](docs/Privacy-and-updates.md). |
| No records appear at full text | Check title and abstract decisions, any conflict resolutions, the current reviewer and the queue filter. |
| A PRISMA total looks unexpected | Check the complete project, import batches, archived records, retrieval status and shared study IDs. Several reports may describe one study. |

## Verify your download

The SHA-256 checksum for [NanoScreen-Windows.zip](https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/assets/NanoScreen-Windows.zip) from NanoScreen Desktop 4.2 (13,978,300 bytes) is

```text
295685a717865951575b434bf83a7fc7621eb51d224bf1a56d183a85e64b361b
```

Open PowerShell in the folder where you saved the ZIP. Run this command before extracting it.

```powershell
Get-FileHash -LiteralPath ".\NanoScreen-Windows.zip" -Algorithm SHA256
```

Compare the full **Hash** value with the checksum above, ignoring capitalization. If they differ, check that the filename and version match and download the file again before opening it. This checksum applies only to the Windows ZIP for version 4.2.

## Ask for help

[Search existing issues](https://github.com/mgassime/NanoScreen-Desktop/issues) or [open a new issue](https://github.com/mgassime/NanoScreen-Desktop/issues/new/choose). Include your NanoScreen version, Windows version, what you did and what happened. If possible, reproduce the problem with the [fictional practice records](examples/NanoScreen-Practice.csv).

**GitHub issues are public.** Remove names, email addresses, private paths, credentials, local session URLs and unpublished material. Never upload your project folder, database, backup or PDFs to an issue.
