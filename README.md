<p align="center">
  <img src="assets/nanoscreen.png" width="84" height="84" alt="NanoScreen app icon">
</p>

<h1 align="center">NanoScreen Desktop</h1>

<p align="center"><strong>Offline systematic review screening for Windows, Android, Chrome and the web</strong><br>
  A local workspace for researchers and review teams from <a href="https://focuswelllab.com/">Focuswell Lab</a>
</p>

<p align="center">
  <a href="https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip"><img src="assets/windows.svg" width="284" alt="Download NanoScreen 5.0.1 for Windows x64 (ZIP)"></a>
</p>

<p align="center">
  <a href="https://nanoscreen.focuswelllab.com/#android">Android Preview 1.1.1</a> &nbsp; · &nbsp;
  <a href="https://nanoscreen.focuswelllab.com/#practice">Try screening</a> &nbsp; · &nbsp;
  <a href="docs/Quick-start.md">Quick start</a> &nbsp; · &nbsp;
  <a href="https://github.com/mgassime/NanoScreen-Desktop/raw/main/examples/NanoScreen-Practice.csv">Practice CSV</a> &nbsp; · &nbsp;
  <a href="SUPPORT.md">Help</a>
</p>

## Downloads

| Edition | Get NanoScreen | First steps |
| --- | --- | --- |
| Windows 5.0.1 · x64 | [Download the portable EXE in a ZIP](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip) · 15.2 MB | Choose **Extract All**. Open **NanoScreen.exe** with the `_internal` folder beside it. Python is included. |
| Android Preview 1.1.1 | [Check APK availability](https://nanoscreen.focuswelllab.com/#android) · 42.2 MB | Android 8.0+ on ARM64 or x86_64. [Install and try the sample](docs/Android.md). This test-signed preview is for fictional data only. |
| Chrome extension 3.2.3 | [Download the extension ZIP](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/NanoScreen_Chrome_3_2_3.zip) · 196 KB | Extract to a permanent folder and [load the unpacked extension](docs/Quick-start.md#install-the-chrome-extension). For an existing copy, [update in place](docs/Privacy-and-updates.md#update-the-chrome-extension). |
| Offline web app | [Open in your browser](https://nanoscreen.focuswelllab.com/app/) | Select **Install** if available. Wait for **Offline ready** before disconnecting. [Read the web app guide](docs/PWA.md). |

[Release notes](docs/Release-5.0.1.md) · [Verify the downloads](SUPPORT.md#verify-your-download) · [Back up and update](docs/Privacy-and-updates.md) · [Share projects and decisions](docs/Quick-start.md#exchange-work-by-file)

## Working across devices

Each edition keeps its own local workspace. Exchange files manually and keep one original project. The Windows application can open in Chrome without an extension.

- **Windows teams** can assign records by reviewer ID, exchange signed files offline, review returned votes and issue receipts. Sign in to **Team collaboration** on Windows 5 for this workflow.
- **Android reviewers** can practice both screening stages offline and [exchange signed assignments, decisions and receipts with Windows 5.0.1](docs/Android.md#move-practice-work-between-devices). The Android file picker accepts up to 25 MiB per file.
- **Chrome users** can capture citations, check for duplicates and save selected articles locally or as CSV.
- **Across editions**, move a complete project ZIP or a lightweight JSON. For independent screening, send a blinded reviewer JSON and merge the small decision return into the original project. Keep the original project ID.

## From search results to included studies

| Review task | What you can do in NanoScreen |
| --- | --- |
| Bring searches together | Import RIS, PubMed NBIB, BibTeX, Excel, CSV and other formats, or connect to a local Zotero library. Label each import to keep the original source counts. |
| Check duplicates | Compare DOI, PMID and title matches. Review candidate pairs, preserve useful citation fields and archive duplicate records. |
| Follow a paper’s references | Open Citation Explorer from a study. Paste its bibliography or use an optional online DOI lookup, check for matches with your library and add only the references you select. |
| Screen in two stages | Highlight keywords, record decisions and notes, then retrieve full texts and document exclusions. |
| Work with other reviewers | Set up individual profiles, assign records, compare independent decisions and resolve conflicts. |
| Organize the evidence | Attach PDFs, link multiple reports to a study, customize extraction fields and record risk-of-bias judgments. |
| Report study selection | Check your search log and draft PRISMA flow diagram. Export the figure as PNG, PDF or editable SVG. |

## Try a global vitamin D review

[Screen three abstracts in your browser](https://nanoscreen.focuswelllab.com/#practice) or [download the practice CSV](https://github.com/mgassime/NanoScreen-Desktop/raw/main/examples/NanoScreen-Practice.csv) for NanoScreen Desktop. These fictional records are adapted from the vitamin D training exercises. They are for practice only.

The review asks whether vitamin D affects cardiometabolic outcomes in adults. Randomized trials from any location are eligible if the comparison isolates the effect of vitamin D.

| Practice step | What to look for |
| --- | --- |
| Import eight records | Two entries describe the same fasting glucose trial. Compare their abstracts before keeping one. |
| Screen seven titles and abstracts | Distinguish randomized trials from observational studies. Flag unclear allocation for a closer look. |
| Discuss a disagreement | In D07, both groups exercised. Does that prevent you from assessing vitamin D separately? |

[Follow the desktop exercise](docs/Quick-start.md#practice-with-a-global-vitamin-d-review) · [Check the suggested decisions](https://nanoscreen.focuswelllab.com/#training)

### Screening shortcuts

| Include | Exclude | Maybe | Bookmark | Flag | Previous / next |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <kbd>I</kbd> | <kbd>E</kbd> | <kbd>M</kbd> | <kbd>B</kbd> | <kbd>F</kbd> | <kbd>←</kbd> <kbd>→</kbd> |

## Common questions

<details>
<summary><strong>Which edition can I use on an Android phone?</strong></summary>

The [Android preview](docs/Android.md) includes a 13-record practice review and signed team assignments. The [offline web app](docs/PWA.md) runs in a browser and uses ZIP or JSON files. Each keeps a separate workspace. Export a backup before clearing data or removing either app.

</details>

<details>
<summary><strong>Why does the Windows application open a browser?</strong></summary>

The browser displays the app running on your computer. No extension is required. Keep the console open during your review. Routine screening works offline. When you finish, use **Quit** in NanoScreen.

</details>

<details>
<summary><strong>Do I have to register? Where is the project stored?</strong></summary>

Choose **Continue as guest** to try the app. Separate local accounts help identify each reviewer. The portable Windows build keeps a **data** folder beside the executable. Protect this folder, your project exports and any attached PDFs. External links and optional transfers can send information beyond your PC.

</details>

<details>
<summary><strong>How do I update without losing a review?</strong></summary>

Export a **Complete project** copy first. On Windows, save team profiles and history separately, quit NanoScreen and back up the closed data folder. Extract the new release separately. For an unpacked extension, preserve the installation path and reload the existing entry in Chrome. See the [backup and update guide](docs/Privacy-and-updates.md).

</details>

## Help and feedback

Read the [troubleshooting guide](SUPPORT.md), [report a problem](https://github.com/mgassime/NanoScreen-Desktop/issues/new?template=problem.md) or [suggest an improvement](https://github.com/mgassime/NanoScreen-Desktop/issues/new?template=suggestion.md). GitHub issues are public. Use the fictional practice data and keep personal information, unpublished references and project files private.
