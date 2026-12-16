[NanoScreen](../README.md) / Android

# NanoScreen for Android · Preview 1.1.1

Screen abstracts and full texts offline on a phone or tablet. You can practice with the built-in sample, import a project or return signed decisions to a coordinator on Windows 5.0.1.

**Use fictional data only.** This test-signed build has passed build and workflow checks. Testing on a physical Android device or emulator is still pending.

If you already have Preview 1.1, back up your projects and install 1.1.1 over the existing app. This update packages the review engine as compiled Python bytecode.

## Get the preview

1. Check that your device runs **Android 8.0 or later** on a 64-bit ARM64 or x86_64 system. Use an up-to-date Android System WebView.
2. Visit the [Android section on the NanoScreen website](https://nanoscreen.focuswelllab.com/#android). The APK button appears once the matching preview is published. You can also check the **Assets** list on [GitHub Releases](https://github.com/mgassime/NanoScreen-Desktop/releases). If the APK is unavailable, try the [offline web app](https://nanoscreen.focuswelllab.com/app/).
3. [Check the file size and SHA-256](../SUPPORT.md#verify-your-download) before installing. Open the APK from Downloads and follow Android’s prompts. If your device permits installation from this source, grant access only for the installation and turn it off afterward. Follow your organization’s device policies.
4. Open **NanoScreen Preview**. A fresh installation has its own workspace, separate from Android 1.0 and the browser app. [Back up before changing installations](Privacy-and-updates.md#android-preview-111).

## Screen your first abstract

In an empty workspace, select **Continue as guest → Try 13 sample references → Create practice review**. The built-in exercise has two fictional searches. Run **Deduplication** at 90% and 100% to see how the threshold changes the matches.

To follow the website example instead, create a new project and import the [eight fictional vitamin D references](https://github.com/mgassime/NanoScreen-Desktop/raw/main/examples/NanoScreen-Practice.csv). The mobile view below shows the first record before duplicate review.

<p align="center">
  <img src="../website/images/android-screening.png" width="280" alt="Android screening view with the fictional fasting glucose trial, its abstract and the Include, Exclude and Maybe buttons">
</p>

Open **Title &amp; abstract screening**. Choose **Include** to advance a reference to full text, **Exclude** to remove it from consideration or **Maybe** to revisit it. Try **Undo last decision** and check the [suggested decisions](Quick-start.md#practice-with-a-global-vitamin-d-review).

## Move practice work between devices

| Task | What to do |
| --- | --- |
| Open a copy | Export a lightweight JSON or complete ZIP in Windows. On Android choose **Open & share → Open or merge → Inspect project → Import into my workspace**. Keep the original project ID if you plan to return decisions. |
| Work on a signed assignment | Sign in locally and share your reviewer ID with the coordinator. Use **Team collaboration → Open files** for the assignment and **Shared with me** for screening. |
| Send decisions | Choose **Send my decisions → Prepare file → Save file**. Transfer the saved file to the coordinator. Open the returned receipt to see which decisions were accepted. |

Each edition keeps a separate copy. Changes move only when you exchange files. The Android picker accepts up to **25 MiB per file**. Try a smaller assignment or omit PDFs if a transfer is too large. [See the full exchange workflow](Quick-start.md#exchange-work-by-file).

## Storage and privacy

Projects, attachments and local accounts stay in the app’s private storage. The optional online Crossref lookup asks before sending a DOI. Ordinary exported project files can be read by anyone who receives them. Save a complete ZIP outside the app before uninstalling or clearing its data. Signed team work also needs separate profile and team backups.

[Backup instructions](Privacy-and-updates.md#android-preview-111) · [Troubleshooting](../SUPPORT.md) · [Third-party notices](Android-notices.txt)
