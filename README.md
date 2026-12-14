<p align="center">
  <img src="assets/nanoscreen.png" width="84" height="84" alt="NanoScreen app icon">
</p>

<h1 align="center">NanoScreen Desktop</h1>

<p align="center"><strong>Systematic review screening for Windows</strong><br>
  A local workspace for researchers and review teams from <a href="https://focuswelllab.com/">Focuswell Lab</a>
</p>

<p align="center">
  <a href="https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/assets/NanoScreen-Windows.zip"><img src="assets/windows.svg" width="284" alt="Download NanoScreen for Windows (ZIP)"></a>
</p>

<p align="center">
  <a href="docs/Quick-start.md">Quick start</a> &nbsp; · &nbsp;
  <a href="https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/examples/NanoScreen-Practice.csv">Practice CSV</a> &nbsp; · &nbsp;
  <a href="https://github.com/mgassime/NanoScreen-Desktop/releases">Version history</a> &nbsp; · &nbsp;
  <a href="SUPPORT.md">Help</a>
</p>

Import database search results, identify duplicate records, screen titles and full texts, and prepare a PRISMA flow diagram. Work offline on your PC with a guest profile or separate local reviewer accounts.

**[Download NanoScreen-Windows.zip](https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/assets/NanoScreen-Windows.zip)** &nbsp; · &nbsp; Version 4.2 &nbsp; · &nbsp; 14.0 MB &nbsp; · &nbsp; [Verify the download](SUPPORT.md#verify-your-download)

Right-click the ZIP in File Explorer and choose **Extract All**. Open the extracted folder and run **NanoScreen.exe**. Keep the `_internal` folder beside it. The app includes its Python runtime.

![NanoScreen Desktop showing three example projects and screening progress for each stage](assets/dashboard.png)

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

## Try a practice review

[Download eight fictional references](https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/examples/NanoScreen-Practice.csv) and follow the [walkthrough](docs/Quick-start.md). Two entries share the same DOI in different formats. Can you identify the stronger record and decide what to do with two similar student surveys?

![Title and abstract screening with highlighted terms, review criteria, notes and decision buttons](assets/screening.png)

*The screenshots show NanoScreen Desktop 4.1 with demonstration data. Controls may vary by release.*

| Include | Exclude | Maybe | Bookmark | Flag | Previous / next |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <kbd>I</kbd> | <kbd>E</kbd> | <kbd>M</kbd> | <kbd>B</kbd> | <kbd>F</kbd> | <kbd>←</kbd> <kbd>→</kbd> |

## Common questions

<details>
<summary><strong>Why does the Windows application open a browser?</strong></summary>

The browser displays the app running on your computer. You can screen without installing a browser extension. Keep the console open during your review. Routine screening works offline. When you finish, use **Quit** in NanoScreen.

</details>

<details>
<summary><strong>How do I install the Windows package?</strong></summary>

[Download the Windows ZIP](https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/assets/NanoScreen-Windows.zip) and use **Extract All** to unpack it into a new folder where you can save files. Open **NanoScreen.exe** from that folder. Both the executable and `_internal` are required. To launch the app from your desktop, create a shortcut to the executable and leave the original in place.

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

<p align="center"><a href="https://focuswelllab.com/">Focuswell Lab</a> &nbsp; · &nbsp; <a href="https://github.com/mgassime/NanoScreen-Desktop/releases">Version history</a> &nbsp; · &nbsp; <a href="docs/Quick-start.md">User guide</a></p>
