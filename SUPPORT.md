[NanoScreen Desktop](README.md) / Support

# Troubleshooting

| What you see | What to check |
| --- | --- |
| No executable after download | [Download Windows 5.0.1](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip), right-click the ZIP and select **Extract All**. Open the extracted folder to find **NanoScreen.exe** and `_internal` together. |
| A missing file or runtime error | Extract the whole ZIP again into a fresh folder. Keep **NanoScreen.exe** and **_internal** together. Check whether your organization's security software has restricted the app. |
| The browser cannot connect | Launch **NanoScreen.exe** and leave the console open. Use the window it opens. An old bookmarked local address may have expired. |
| Chrome asks for a folder | [Extract the complete extension ZIP](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/NanoScreen_Chrome_3_2_3.zip). In **Load unpacked**, choose the folder containing `manifest.json`. For updates use [the existing extension path](docs/Privacy-and-updates.md#update-the-chrome-extension). |
| I cannot find the Windows connection in Chrome | Both editions run independently. Use [file exchange](docs/Quick-start.md#exchange-work-by-file). Use Windows 5 for signed assignments and receipts. |
| A reviewer assignment opens read-only in Chrome | Sign in with the exact reviewer label on the assignment. Ask the manager to verify the label before reissuing it. |
| A project appears missing | Check your local profile and the installation folder you used. Leave the old files in place and follow the [backup and update guide](docs/Privacy-and-updates.md). |
| No records appear at full text | Check title and abstract decisions, any conflict resolutions, the current reviewer and the queue filter. |
| A PRISMA total looks unexpected | Check the complete project, import batches, archived records, retrieval status and shared study IDs. Several reports may describe one study. |

## Verify your download

Use the matching SHA-256 checksum below to verify your ZIP before extraction. You can also [download both checksums](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/SHA256SUMS.txt).

### [Windows 5.0.1 x64](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip)

**NanoScreen-Windows.zip** · 15,241,531 bytes

```text
4132bda09923fe12d62cd22b31cde1076fc42f164a8a6567c3022998343975f1
```

### [Chrome extension 3.2.3](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/NanoScreen_Chrome_3_2_3.zip)

**NanoScreen_Chrome_3_2_3.zip** · 208,927 bytes

```text
e7b75d1b0d55c7f66695e784fc04bb86ca8e244eaa235da8e920185fc978330c
```

Open PowerShell in your download folder. Run the command for your edition.

```powershell
Get-FileHash -LiteralPath ".\NanoScreen-Windows.zip" -Algorithm SHA256
Get-FileHash -LiteralPath ".\NanoScreen_Chrome_3_2_3.zip" -Algorithm SHA256
```

Compare all 64 characters in **Hash** with the value for your edition, ignoring capitalization. If the values differ, check the version and download the ZIP again before opening it.

## Ask for help

[Search existing issues](https://github.com/mgassime/NanoScreen-Desktop/issues) or [open a new issue](https://github.com/mgassime/NanoScreen-Desktop/issues/new/choose). Include your NanoScreen edition and version, operating system, what you did and what happened. If possible, reproduce the problem with the [fictional vitamin D records](examples/NanoScreen-Practice.csv).

**GitHub issues are public.** Remove names, email addresses, private paths, credentials, local session URLs and unpublished material. Never upload your project folder, database, backup or PDFs to an issue.
