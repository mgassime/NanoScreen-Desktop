[NanoScreen Desktop](../README.md) / Getting started

# Screen your first references

[Try three fictional abstracts online](https://nanoscreen.focuswelllab.com/#practice) or [install the offline web app](PWA.md). For the full practice exercise, use Windows or the Android preview.

## Open NanoScreen on Windows

1. [Download NanoScreen 5.0.1 for Windows](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip). You can [verify the ZIP checksum](../SUPPORT.md#verify-your-download) before extracting the files.
2. Right-click **NanoScreen-Windows.zip** in File Explorer and choose **Extract All**. Select a new writable folder outside any live cloud sync folder.
3. Open the extracted folder and run **NanoScreen.exe**. Leave the `_internal` folder next to it. The packaged app includes its Python runtime.
4. Chrome or your default browser opens a local page. No extension is required. Keep the console window open while working. Use **Quit** in NanoScreen when finished.

> If you receive a security warning, verify the source of the download and follow your organization's software policy. Do not disable your security tools.

## Try NanoScreen Preview 1.1.1 on Android

**Use fictional data only.** The APK is test-signed. Testing on an Android device is still pending.

1. On a 64-bit ARM64 or x86_64 device running Android 8.0 or later, update Android System WebView.
2. [Check APK availability](https://nanoscreen.focuswelllab.com/#android). When the preview is available, [verify its SHA-256 checksum](../SUPPORT.md#verify-your-download) and follow the [Android installation guide](Android.md).
3. In an empty workspace, tap **Continue as guest → Try 13 sample references → Create practice review**. Compare the duplicate candidates at 90% and 100%, then screen a few titles.

## Install the Chrome extension

For an existing installation, [back up your work and update in place](Privacy-and-updates.md#update-the-chrome-extension). For a first installation in desktop Chrome 114 or later, follow these steps.

1. [Download NanoScreen 3.2.3 for Chrome](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/NanoScreen_Chrome_3_2_3.zip). Extract the ZIP to a permanent folder.
2. Open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`.
3. From the NanoScreen toolbar icon, choose **Open workspace**. On an article page, choose **Capture references** to preview citations, edit fields and save selected items to a Chrome project or CSV.

## Exchange work by file

Windows, Android, Chrome and the [offline web app](PWA.md) keep separate workspaces. Exchange files manually and keep one original project. Use ZIP or JSON for the web app and Chrome.

**For a Chrome reviewer working on a Windows project**

1. In Windows, choose **Open & share → Share a copy → Blinded reviewer**. Enter the exact signed-in Chrome reviewer label, such as `Alex Lee (@alex)`. Choose JSON and **Download package**. Check the assignment first. A new external reviewer name receives all active references.
2. In Chrome, sign in as that reviewer. Select **Open & share → Import project or backup**, choose the JSON and select **Inspect & restore**. Guests and mismatched accounts get read-only access.
3. After screening, select **Open & share → Return decisions JSON** and send the small file to the manager.
4. In Windows, choose **Open & share → Open or merge**. Select the return, then **Inspect project → Preview merge**. Check the reviewer and changes before choosing **Back up & merge**.

**For signed team files on Windows 5.0.1 and Android Preview 1.1.1**

1. Sign in locally on each device and open **Team collaboration**. For Android practice, use fictional records and test profiles. The reviewer shares their ID from **My profile & contacts**.
2. The coordinator verifies the ID, adds it in **Review team** and exports a signed assignment from **Assignments**.
3. The reviewer imports the assignment in **Open files**, screens under **Shared with me** and chooses **Send my decisions → Prepare file → Save file**.
4. The coordinator opens the original project, inspects and imports the return in **Open files**, then issues a receipt from **Assignments**. The reviewer opens the receipt in **Open files** and checks the accepted decisions.

## Practice with a global vitamin D review

[Download the practice CSV](https://github.com/mgassime/NanoScreen-Desktop/raw/main/examples/NanoScreen-Practice.csv) or [preview its eight records](../examples/NanoScreen-Practice.csv). These fictional cases are adapted from the NanoScreen vitamin D training exercises. Keep them separate from real research.

**Review question**

Does vitamin D supplementation affect cardiometabolic outcomes in adults? Consider trials from any location. Include randomized comparisons that isolate the effect of vitamin D and assess outcomes such as glucose, insulin sensitivity or blood pressure.

1. Choose **Continue as guest → New project**. Name it *Vitamin D and cardiometabolic health*.
2. Select **Import references**, choose the CSV and check the preview. Confirm the mapping for **Title**, **Abstract Note**, **Authors** and **Year**. Import all eight records.
3. In **Deduplication**, search for exact title matches. The first two records share a title, authors and year. Both describe **D01**. Keep the entry with the complete abstract, including the 12-week follow-up. Archive the shorter copy. Seven active records should remain.
4. Open **Title & abstract screening**. Each abstract begins with a case code. Decide whether to advance the record, exclude it or flag uncertainty. Try adding a note to D04 about what you would check in the full text.
5. Compare your decisions with the guide below. Open **Full-text screening** to see the records that advanced. The CSV contains no full papers, so the exercise ends at this point.

<details>
<summary><strong>Suggested decisions for the seven cases</strong></summary>

| Case | Decision | Reason |
| --- | --- | --- |
| D01 | Include | The trial randomized adults to vitamin D or placebo and assessed fasting glucose. |
| D02 | Exclude | The workplace survey observed vitamin D levels without assigning treatment. |
| D03 | Exclude | Bone density and fractures fall outside the review outcomes. |
| D04 | Maybe | The report leaves allocation and the independent role of vitamin D unclear. |
| D05 | Include | The randomized comparison measured insulin sensitivity. |
| D06 | Exclude | The experiment involved mice. |
| D07 | Include | Both groups followed the same exercise plan, so the trial isolates vitamin D. |

The suggested decisions advance three records to full text, exclude three and leave one pending. Final study counts require full-text review.

</details>

## Use the keyboard

Use these keys while the screening record has focus. Click outside the notes or search field first.

| Key | Action |
| --- | --- |
| <kbd>I</kbd> | Include the record |
| <kbd>E</kbd> | Exclude the record |
| <kbd>M</kbd> | Mark it as Maybe |
| <kbd>B</kbd> | Toggle a bookmark |
| <kbd>F</kbd> | Flag the record for attention |
| <kbd>←</kbd> / <kbd>→</kbd> | Move between records |
| <kbd>U</kbd> | Undo a decision |
| <kbd>?</kbd> | Show the shortcut guide |
| <kbd>Esc</kbd> | Leave focus mode |

Made a mistake? Choose **Undo last decision** or inspect the record's **History**. You can add notes and optional exclusion reasons. Wait for the saved indicator before closing the app.

## Check a bibliography in Citation Explorer

Open a study in the reference library and choose **Check references**. Paste a numbered bibliography to work locally. The optional Crossref lookup sends the DOI after you confirm.

Review the matches against your existing library. A similar title may belong to a different paper. In this window, **I** selects a reference for import, **E** skips it and **M** defers it. Check your selections and confirm the addition. Only the records you choose enter the project. Discard the draft if you decide to keep none.

## Start a real review

Use the Windows edition for the workflow below. Keep Android Preview 1.1.1 for fictional exercises.

- **Keep each search traceable.** Import each database export separately. Give each batch a recognizable name such as *PubMed June update*. Check the labels and totals under **Import sources**.
- **Set up reviewers.** Use separate local accounts for individual identities. Under **Review team**, assign records and run a short calibration exercise. Use **Reviewer conflicts** to resolve disagreements.
- **Distinguish reports from studies.** Two articles from the same study can both be relevant. Under **Research tools**, use **Study links & PDFs** to assign a shared study ID where appropriate.
- **Check the flow diagram.** Open **Research tools → PRISMA flow** in the complete project. Reconcile original imports, duplicates, decisions, retrieval status, full-text exclusions and distinct study IDs. Review the draft against your search log before exporting it.

[Protect your work and upgrade](Privacy-and-updates.md) · [Get help](../SUPPORT.md)
