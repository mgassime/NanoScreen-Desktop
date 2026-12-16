[NanoScreen Desktop](../README.md) / Local projects

# Protect your work and update NanoScreen

## Android Preview 1.1.1

The [Android preview](https://nanoscreen.focuswelllab.com/#android) is test-signed and awaits device testing. **Use fictional data only.** Projects, local accounts and attachments stay in app-private storage. The optional Crossref lookup asks before sending a DOI. External links open in your browser.

Preview 1.1.1 uses the same app identity and signing certificate as the published 1.1 preview. Back up your projects and install the update over 1.1. Version 1.0 has a separate workspace. Clearing app data or uninstalling removes local projects and snapshots.

1. Before changing installations, save **Open & share → Backups → Complete ZIP** outside the app. This includes original imports and PDFs. JSON and internal snapshots omit attachments.
2. For signed exchanges with Windows 5.0.1, save **Team collaboration → Export & backup → Back up my profile** separately. Coordinators also need **Back up team**. Protect both encrypted backups and keep the passwords separately.
3. [Verify the APK](../SUPPORT.md#verify-your-download) and follow the [Android guide](Android.md). Import the ZIP using **Open & share → Open or merge → Inspect project → Import into my workspace**. Restore the profile, then the matching team history. Check record counts, decisions and attachments before removing the old copy.

Signing identifies a profile. Anyone with an unencrypted signed file can read it. Verify new reviewer IDs through a trusted channel and share any file password separately.

## Offline web app

The [installable app](PWA.md) stores projects and attachments in IndexedDB in the current browser profile. Its service worker caches the app files. Visiting the site and checking for updates contact the web host. The app processes research files locally and has no project upload or sync service. Export a complete ZIP before clearing browser data, changing devices or switching site addresses.

## Update the Chrome extension

The extension keeps its projects, attachments, accounts and settings in the current Chrome profile, separate from the other editions. Removing the extension deletes its local workspace. A project backup omits local accounts, assignments, settings and drafts.

1. Save pending work. For each project you manage, choose **Export & backup → Chrome project backup → Download ZIP**. Keep PDFs included. For assigned work, export your own decisions under **Open & share**.
2. Close NanoScreen tabs. If you installed the unpacked extension, [download Chrome 3.2.3](https://github.com/mgassime/NanoScreen-Desktop/raw/main/website/downloads/NanoScreen_Chrome_3_2_3.zip) and extract it separately. Keep a copy of the old program folder. Replace its contents with the extracted files, keeping `manifest.json` at the same path.
3. In the same Chrome profile, open `chrome://extensions` and choose **Reload** on the existing NanoScreen entry. Keep the extension installed throughout. Check the version and your reviews before discarding backups.

If you installed from the Chrome Web Store, use its update process. An unpacked copy can have a different extension ID and a separate workspace.

## Windows project storage

NanoScreen runs a local service and uses your browser to show its interface. Routine screening works offline. You can download the Windows ZIP and use NanoScreen without a GitHub account.

The Windows package creates a **data** folder beside the executable. It contains the local catalog and may include accounts, project files, source exports, notes, backups and managed PDFs. Projects may also have folders you chose elsewhere.

- Guest sessions share one workspace. Create separate local profiles when you need to distinguish reviewers.
- People with access to the underlying Windows files may be able to read them. Protect working folders and backups with appropriate Windows permissions.
- External links, online lookups and optional transfers can send information beyond this PC. Review what you are sharing before you use them.
- A **Complete project** export can contain reviewer decisions, original files and full texts. Keep it private. A lightweight export can still contain decisions.
- Avoid working on a live database in a synced folder or opening the same working files from two installations.

## Before moving or upgrading

Follow these steps for the portable Windows edition.

1. In each project, select **Open & share → Share a copy → Complete project**. Store the exported ZIP in a separate, protected location.
2. If you use Windows 5 **Team collaboration**, open its **Export & backup** page. Each reviewer should choose **Back up my profile** and include received assignments, decisions and receipts. Coordinators should also choose **Back up team** for each project. Protect these encrypted backups and keep the passwords separately. A project ZIP omits personal signing keys and collaboration history.
3. Choose **Quit**. Back up the closed **data** folder and any separately stored project folders. Keep the original installation intact.
4. [Download the Windows ZIP](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip) and choose **Extract All**. Use a new writable folder. Keep each executable together with its own `_internal` folder.
5. Open the new copy and sign in with the intended local account. Choose **Open & share → Open or merge**, select the complete project ZIP, then **Inspect project → Import into my workspace**. Keep the original project ID for future returns. **Make independent copy** creates new IDs.
6. To recover a Windows 5 team, open the restored original project. In **Team collaboration → Open files**, restore the coordinator's profile first, then the matching team history. Reviewers can restore their own profile backups on their own accounts.
7. Compare reference totals, screening decisions, notes and attached PDFs with the original project. Check local reviewer access and assignments. Keep a verified backup.

A project export transfers review work. Local passwords and personal settings stay with the original installation. If you see an empty dashboard after updating, check the folder and account you opened before creating another project.

[Getting started](Quick-start.md) · [Troubleshooting](../SUPPORT.md)
