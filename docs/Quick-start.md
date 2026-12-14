[NanoScreen Desktop](../README.md) / Getting started

# Screen your first references

Start with a practice project. You can try the full decision process without opening a real review.

## Open NanoScreen on Windows

1. [Download NanoScreen.rar](https://github.com/mgassime/NanoScreen-Desktop/releases/latest/download/NanoScreen.rar) or choose it under **Assets** on the [Releases page](https://github.com/mgassime/NanoScreen-Desktop/releases). The automatic *Source code* archives contain the files for this GitHub page.
2. Extract **all** files in the RAR archive. If File Explorer cannot open it, use a RAR extractor such as [7-Zip](https://www.7-zip.org/). Choose a folder where your Windows account can write files, outside any live cloud sync folder.
3. Open the extracted folder and run **NanoScreen.exe**. Keep the **_internal** folder beside it. The packaged app includes its Python runtime.
4. Chrome or your default browser opens a local page. Keep the console window open while working. Use **Quit** in NanoScreen when finished.

> If you receive a security warning, verify the source of the download and follow your organization's software policy. Do not disable your security tools.

## Practice with eight fictional records

[Download the practice CSV](https://github.com/mgassime/NanoScreen-Desktop/raw/refs/heads/main/examples/NanoScreen-Practice.csv) or [preview the records](../examples/NanoScreen-Practice.csv). All records and identifiers are fictional. Keep them separate from real evidence.

1. Select **Continue as guest** and choose **New project**. Name it *Screening practice*.
2. Use this example eligibility rule. Include original studies of breast cancer awareness or screening among women in Yemen. Exclude unrelated conditions. Mark unclear populations for further review.
3. Select **Import references**, choose the CSV and inspect the preview. Check **Title**, **Abstract Note**, **Authors**, **Year** and **DOI**. Confirm the import.
4. Open **Deduplication** and run a search. The first two rows show the same DOI in different formats. Compare the abstracts, retain the more complete record and archive the duplicate. If you archive only this copy, seven active records remain.
5. Compare the two student surveys. A similar title alone may be insufficient to tell whether they describe the same report. Leave uncertain matches for manual review.
6. Open **Title & abstract screening**. Try **Include** for the awareness survey, **Exclude** for the cardiovascular survey and **Maybe** when the study location is unclear. Inspect the record with a missing title before making a decision.
7. Open **Full-text screening** to see which records advanced. In a real review, retrieve and read each full report before deciding. The practice CSV contains no full texts.

![NanoScreen Desktop 4.1 with highlighted terms in a fictional abstract, review criteria, decision buttons and a reviewer notes panel](../assets/screening.png)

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
| <kbd>U</kbd> | Undo a decision in Desktop 4.2 |
| <kbd>?</kbd> | Show the shortcut guide in Desktop 4.2 |
| <kbd>Esc</kbd> | Leave focus mode |

Made a mistake? Choose **Undo last decision** or inspect the record's **History**. You can add notes and optional exclusion reasons. Wait for the saved indicator before closing the app.

## Check a bibliography in Citation Explorer

In Desktop 4.2, open a study in the reference library and choose **Check references**. Paste the numbered bibliography to work locally. An optional online lookup sends a DOI to the lookup service, so use a real publication for that option.

Review the matches against your existing library. A similar title may belong to a different paper. In this window, **I** selects a reference for import, **E** skips it and **M** defers it. Check your selections and confirm the addition. Only the records you choose enter the project. Discard the draft if you decide to keep none.

## Start a real review

- **Keep each search traceable.** Import each database export separately. Give each batch a recognizable name such as *PubMed June update*. Check the labels and totals under **Import sources**.
- **Set up reviewers.** Use separate local accounts for individual identities. Under **Review team**, assign records and run a short calibration exercise. Use **Reviewer conflicts** to resolve disagreements.
- **Distinguish reports from studies.** Two articles from the same study can both be relevant. Under **Research tools**, use **Study links & PDFs** to assign a shared study ID where appropriate.
- **Check the flow diagram.** Open **Research tools → PRISMA flow** in the complete project. Reconcile original imports, duplicates, decisions, retrieval status, full-text exclusions and distinct study IDs. Review the draft against your search log before exporting it.

[Protect your work and upgrade](Privacy-and-updates.md) · [Get help](../SUPPORT.md)
