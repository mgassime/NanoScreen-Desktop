[NanoScreen Desktop](README.md) / Support

# Troubleshooting

| What you see | What to check |
| --- | --- |
| No executable after download | [Download Windows 5.0.1](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip), right-click the ZIP and select **Extract All**. Open the extracted folder to find **NanoScreen.exe** and `_internal` together. |
| A missing file or runtime error | Extract the whole ZIP again into a fresh folder. Keep **NanoScreen.exe** and **_internal** together. Check whether your organization's security software has restricted the app. |
| The browser cannot connect | Launch **NanoScreen.exe** and leave the console open. Use the window it opens. An old bookmarked local address may have expired. |
| Chrome asks for a folder | [Extract the complete extension ZIP](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/NanoScreen_Chrome_3_2_3.zip). In **Load unpacked**, choose the folder containing `manifest.json`. For updates use [the existing extension path](docs/Privacy-and-updates.md#update-the-chrome-extension). |
| The Android APK will not install | Check for Android 8.0 or later and a 64-bit ARM64 or x86_64 system. [Verify the download](#verify-your-download) and follow the [Android guide](docs/Android.md). Respect device security policies. |
| Android opens an empty workspace | Preview 1.1.1 has separate storage from Preview 1.0 and the web app. Keep the original installation and [transfer a practice backup](docs/Privacy-and-updates.md#android-preview-111). |
| Android stays on the opening screen | Update Android System WebView and reopen the preview. Save backups before clearing app data or reinstalling. |
| Android rejects a large file | The picker accepts up to 25 MiB per file. Try a lightweight project without PDFs or split the references into smaller batches. |
| I cannot find the Windows connection in Chrome | The editions run independently. Use [manual file exchange](docs/Quick-start.md#exchange-work-by-file). Chrome and the web app use project ZIPs and JSON files. |
| Where do I open a signed assignment or receipt? | Use **Team collaboration → Open files** in Windows 5.0.1 or Android Preview 1.1.1. Use fictional records only on Android. Check the intended reviewer ID and open updates in order. |
| A reviewer assignment opens read-only in Chrome | Sign in with the exact reviewer label on the assignment. Ask the manager to verify the label before reissuing it. |
| A project appears missing | Check your local profile and the installation folder you used. Leave the old files in place and follow the [backup and update guide](docs/Privacy-and-updates.md). |
| No records appear at full text | Check title and abstract decisions, any conflict resolutions, the current reviewer and the queue filter. |
| A PRISMA total looks unexpected | Check the complete project, import batches, archived records, retrieval status and shared study IDs. Several reports may describe one study. |

## Verify your download

These checksums apply to the current downloads. The Windows and Chrome packages were repacked with minified web files under the same app versions. Verify the SHA-256 checksum before extracting a ZIP or installing the APK. Download the [Windows and Chrome checksums](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/SHA256SUMS.txt) or the [Android checksum](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Preview.apk.sha256).

### [Android Preview 1.1.1](https://nanoscreen.focuswelllab.com/#android)

**NanoScreen-Preview.apk** · 42,161,118 bytes

```text
5ca3c1048a09a652c306277b69684d48f70e0d50229e00982b8e0821da6f88ca
```

**Fictional data only.** This APK is test-signed. Testing on an Android device is pending. A matching checksum confirms the downloaded bytes match this preview.

### [Windows 5.0.1 x64](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip)

**NanoScreen-Windows.zip** · 15,220,811 bytes

```text
d97c7f5244f95462dbfb28d5c412a34c37c1892eda7fcc136dc9a02f6becac99
```

### [Chrome extension 3.2.3](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/NanoScreen_Chrome_3_2_3.zip)

**NanoScreen_Chrome_3_2_3.zip** · 196,052 bytes

```text
ed8b87fd52c21e228e45cef3360e0adee7939c1c0bea1c104d7d711608a835c7
```

### Check the file

On Android, use a trusted local SHA-256 utility or copy the APK to your computer. On Windows, open PowerShell in the download folder and run the command for your edition. Substitute the saved filename if it differs.

```powershell
Get-FileHash -LiteralPath ".\NanoScreen-Preview.apk" -Algorithm SHA256
Get-FileHash -LiteralPath ".\NanoScreen-Windows.zip" -Algorithm SHA256
Get-FileHash -LiteralPath ".\NanoScreen_Chrome_3_2_3.zip" -Algorithm SHA256
```

Compare all 64 characters in **Hash** with the value for your edition, ignoring capitalization. If they differ, leave the file unopened. Check the version and download a fresh copy.

## Ask for help

[Search existing issues](https://github.com/mgassime/NanoScreen-Desktop/issues) or [open a new issue](https://github.com/mgassime/NanoScreen-Desktop/issues/new/choose). Include your NanoScreen edition and version, operating system, what you did and what happened. If possible, reproduce the problem with the [fictional vitamin D records](examples/NanoScreen-Practice.csv).

**GitHub issues are public.** Remove names, reviewer IDs, email addresses, private paths, credentials, local session URLs and unpublished material. Never upload project folders, signed team files, databases, backups or PDFs to an issue.
