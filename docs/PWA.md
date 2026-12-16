[NanoScreen](../README.md) / Offline web app

# NanoScreen · Offline web app

[Open NanoScreen](https://nanoscreen.focuswelllab.com/app/) in your usual browser. The app can run in a tab or its own installed window. It needs no account or Windows executable.

## Install and verify offline access

1. Visit the app while online. Select **Install**. If the browser shows instructions, use its install icon or **Install app** menu. On mobile look for **Add to Home Screen**. On iPhone and iPad use Safari’s Share menu.
2. Open the installed app online and wait for **Offline ready**. If setup fails, reconnect and reload. Installation and offline support depend on browser settings.
3. Choose **Start practice review**. The example contains eight fictional references from a global vitamin D exercise. Choose **Duplicates → Find matches**. One pair should appear.
4. Disconnect, close the app, reopen it and check that the practice project appears. Try screening, exporting a ZIP and importing it as another copy before using real research data.

Use the same address every time. The custom domain and the pages.dev address have separate storage. Different devices, browser profiles and some installed app environments can also have separate storage.

## Move a project

Use standard project ZIPs and JSON files with the web app. To open signed team files (`.nsassign`, `.nsvotes` and `.nsreceipt`), use **Team collaboration** on Windows 5.0.1 or practice with fictional data in [Android Preview 1.1.1](Android.md). The Android app and the web app have separate workspaces even on the same phone. See [how to share work by file](Quick-start.md#exchange-work-by-file).

| Direction | Steps |
| --- | --- |
| Windows to web app | In Desktop, export the review as a complete project. If the export is a folder, compress the folder with **project.nanoscreen**, **PDFs** and **Sources** together. In the web app select **Import project**, choose the ZIP, check the record and attachment counts, then open it. |
| Web app to Windows | Choose **Import & export → Complete ZIP**. Open the ZIP through Desktop’s project import. If the ID already exists, use an independent copy to bring over the entire snapshot. If needed, extract the ZIP and open its project folder. |
| Send citations and decisions without files | Choose **Lightweight JSON**. This includes project settings, reports and screening data, and omits original files and PDFs. |
| Send an assignment | Choose **Send reviewer assignment**, enter the reviewer’s name and inspect the exported JSON before sharing. It contains active citations, screening criteria, project name and any existing votes by that reviewer. The assigned reviewer can screen records and return a decision file. |
| Bring votes back | Choose **Decisions** under the reviewer’s name. Open the original project with the same project and record IDs. In the web app select **Import & export → Open project / merge decisions**. Existing votes stay unchanged unless you select the incoming replacement. In Desktop use the project merge preview. |

Complete transfers preserve the Windows schema 1 project identifiers. Each full import into the web app creates a separate local copy. A Windows independent copy can receive a new project ID. Keep one master project for assignments. A decision merge carries votes, reasons and notes. Use the full ZIP for a snapshot that includes settings, adjudication, attached PDFs, extraction data, flags and history.

Before switching devices, compare record counts, decisions and attachments on the destination. Keep the original until you have checked the copy. Project ZIPs are distinct from the Windows installer. Files do not synchronize automatically.

## Run a review

- **References** accepts CSV, TSV, RIS, PubMed NBIB or MEDLINE, ENW, CIW, BibTeX, supported XML and JSON citation formats, text and XLSX. Use the first visible sheet with header labels and saved cell values. Convert legacy XLS to CSV. Check the preview and give each import a source label.
- **Duplicates** checks DOI, PMID and normalized or similar titles. Review one pair or preview a bulk action at your chosen threshold. Bulk matching uses the displayed results and skips overlapping pairs. Protected records retain their work. Restore an archived duplicate from the **Duplicates** filter in **References**. Restoring does not undo copied fields. Similarity matching is approximate and may differ from Desktop.
- **Citation Explorer** checks pasted references against the project and earlier entries. Correct ambiguous titles before adding selected citations. Draft lists remain temporary until committed. Each accepted group becomes a new source.
- **Review settings** stores criteria, keywords, exclusion reasons and extraction fields. Set your reviewer name before screening. Reviewer labels distinguish decisions on one device. They provide no access control. Use a separate assignment file for independent screening.
- **Title & abstract** and **Full text** each have their own queues. Full-text eligibility follows the selected reviewer’s title inclusion or the adjudicated result. Save notes or vote before leaving a record. Disagreements can be resolved in **Agreement**.
- **Reports & extraction** stores one PDF per record, retrieval status, study ID, extracted values and a manual bias assessment. Give reports from the same study a shared study ID.
- **PRISMA flow** creates a draft for the active reviewer using adjudicated decisions where available. Verify pending decisions, missing reports, exclusion reasons and unlinked studies. Export SVG, PNG or counts CSV, or print to PDF.
- **Import & export** also produces RIS, NBIB, BibTeX and citation CSV files, plus review and extraction tables.

| Key | Action |
| --- | --- |
| I / E / M | Include, exclude or mark Maybe. In Citation Explorer, E skips a citation. |
| ← / → | Previous or next reference |
| B / F | Toggle bookmark or flag |
| U | Restore the last screening vote in this session |
| ? | Help |

Shortcuts pause inside text fields and dialogs.

## Storage and limits

Project data and attachments stay in IndexedDB. The service worker caches the web app files. The host receives normal requests for site files and updates. No research files or reviewer decisions are sent to an application server by NanoScreen. API lookups, direct Zotero access, desktop integrations, local account permissions and network sharing are outside this web version.

Export complete backups regularly and protect the files. They are not encrypted by NanoScreen. Clearing site data, storage eviction, private browsing and device loss can remove projects. The home screen offers a persistent storage request where supported. Closing all app windows and reopening online lets a cached update take effect.

Citation imports accept up to 32 MiB and 50,000 references per file. Projects support up to 200,000 records. Project ZIPs use classic ZIP with stored or DEFLATE entries, up to 20,000 entries, 256 MiB per file and 512 MiB total. Available browser memory and storage may impose smaller limits. Large PDF libraries are better managed in Desktop. Keep a complete backup there before using a lightweight copy for screening.
