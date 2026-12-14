[NanoScreen Desktop](../README.md) / Local projects

# Protect your work and update NanoScreen

## Offline web app

The [installable app](PWA.md) stores projects and attachments in IndexedDB in the current browser profile. Its service worker caches the app files. Visiting the site and checking for updates contact the web host. The app processes research files locally and has no project upload or sync service. Export a complete ZIP before clearing browser data, changing devices or switching site addresses.

## What stays on the PC

NanoScreen runs a local service and uses your browser to show its interface. Routine screening works offline. You can download the Windows ZIP and use NanoScreen without a GitHub account.

The Windows package creates a **data** folder beside the executable. It contains the local catalog and may include accounts, project files, source exports, notes, backups and managed PDFs. Projects may also have folders you chose elsewhere.

- Guest sessions share one workspace. Create separate local profiles when you need to distinguish reviewers.
- People with access to the underlying Windows files may be able to read them. Protect working folders and backups with appropriate Windows permissions.
- External links, online lookups and optional transfers can send information beyond this PC. Review what you are sharing before you use them.
- A **Complete project** export can contain reviewer decisions, original files and full texts. Keep it private. A lightweight export can still contain decisions.
- Avoid working on a live database in a synced folder or opening the same working files from two installations.

## Before moving or upgrading

1. In each project, select **Open & share → Share a copy → Complete project**. Store the exported ZIP in a separate, protected location.
2. Choose **Quit**. Back up the closed **data** folder and any separately stored project folders. Keep the original installation intact.
3. [Download the Windows ZIP](https://github.com/mgassime/NanoScreen-Desktop/raw/main/assets/NanoScreen-Windows.zip) and choose **Extract All**. Use a new writable folder. Keep each executable together with its own `_internal` folder.
4. Open the new copy and select the intended local profile. Select **Open or import project**, choose the complete project ZIP, then **Inspect project** and **Import into my workspace**.
5. Compare reference totals, screening decisions, notes and attached PDFs with the original project. Check local reviewer access and assignments. Keep a verified backup.

A project export transfers review work. Local passwords and personal settings stay with the original installation. If you see an empty dashboard after updating, check the folder and account you opened before creating another project.

[Getting started](Quick-start.md) · [Troubleshooting](../SUPPORT.md)
