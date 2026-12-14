<p align="center">
  <img src="assets/nanoscreen.png" width="84" height="84" alt="NanoScreen app icon">
</p>

<h1 align="center">NanoScreen Desktop</h1>

<p align="center"><strong>Offline systematic review screening for Windows and the web</strong><br>
  A local workspace for researchers and review teams from <a href="https://focuswelllab.com/">Focuswell Lab</a>
</p>

<p align="center">
  <a href="https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip"><img src="assets/windows.svg" width="284" alt="Download NanoScreen for Windows (ZIP)"></a>
</p>

<p align="center">
  <a href="https://nanoscreen.focuswelllab.com/#practice">Try screening</a> &nbsp; · &nbsp;
  <a href="docs/Quick-start.md">Quick start</a> &nbsp; · &nbsp;
  <a href="https://github.com/mgassime/NanoScreen-Desktop/raw/main/examples/NanoScreen-Practice.csv">Practice CSV</a> &nbsp; · &nbsp;
  <a href="SUPPORT.md">Help</a>
</p>

**[Open the installable offline app](https://nanoscreen.focuswelllab.com/app/)** · [Installation, backups and project transfers](docs/PWA.md)

Start in a browser or install the web app. Wait for **Offline ready** before disconnecting. Projects stay in this browser profile until you export a copy. Back up important work regularly.

## Windows edition

Import database search results, identify duplicate records, screen titles and full texts, and prepare a PRISMA flow diagram. Work offline on your PC with a guest profile or separate local reviewer accounts.

**[NanoScreen-Windows.zip](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip)** &nbsp; · &nbsp; Version 4.2 &nbsp; · &nbsp; 14.0 MB &nbsp; · &nbsp; [Verify the download](SUPPORT.md#verify-your-download)

Right-click the ZIP in File Explorer and choose **Extract All**. Open the extracted folder and run **NanoScreen.exe**. Keep the `_internal` folder beside it. The app includes its Python runtime.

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

[Screen three abstracts in your browser](https://nanoscreen-desktop.pages.dev/#practice) or [download the practice CSV](https://github.com/mgassime/NanoScreen-Desktop/raw/main/examples/NanoScreen-Practice.csv) for NanoScreen Desktop. These fictional records are adapted from the vitamin D training exercises. They are for practice only.

The review asks whether vitamin D affects cardiometabolic outcomes in adults. Randomized trials from any location are eligible if the comparison isolates the effect of vitamin D.

| Practice step | What to look for |
| --- | --- |
| Import eight records | Two entries describe the same fasting glucose trial. Compare their abstracts before keeping one. |
| Screen seven titles and abstracts | Distinguish randomized trials from observational studies. Flag unclear allocation for a closer look. |
| Discuss a disagreement | In D07, both groups exercised. Does that prevent you from assessing vitamin D separately? |

[Follow the desktop exercise](docs/Quick-start.md#practice-with-a-global-vitamin-d-review) · [Check the suggested decisions](https://nanoscreen-desktop.pages.dev/#training)

### Screening shortcuts

| Include | Exclude | Maybe | Bookmark | Flag | Previous / next |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <kbd>I</kbd> | <kbd>E</kbd> | <kbd>M</kbd> | <kbd>B</kbd> | <kbd>F</kbd> | <kbd>←</kbd> <kbd>→</kbd> |

## Common questions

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

Export a **Complete project** copy first, quit NanoScreen and back up the closed data folder. Extract the next version separately and verify the imported project before retiring the old folder. See the [backup and update guide](docs/Privacy-and-updates.md).

</details>

## Help and feedback

Read the [troubleshooting guide](SUPPORT.md), [report a problem](https://github.com/mgassime/NanoScreen-Desktop/issues/new?template=problem.md) or [suggest an improvement](https://github.com/mgassime/NanoScreen-Desktop/issues/new?template=suggestion.md). GitHub issues are public. Use the fictional practice data and keep personal information, unpublished references and project files private.
