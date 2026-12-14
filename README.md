# KANQ – Kayakalp & NQAS OSCE (PWA)

Installable, offline-capable app for NHM Odisha: Kayakalp assessor exam + NQAS OSCE section.

**Features:** trilingual UI (English / Odia / Hindi, button at top-left) · QR / link share button (shares the QR picture and link together) · cover page · app icon (any + maskable) · light/dark theme button (remembered) · automatic Online/Offline indicator · works fully offline · results taken offline are queued and sent automatically when back online.

## Publish on GitHub Pages
1. Create a new repository on github.com (e.g. `kanq-app`, public).
2. Upload **all files and folders from this project** (keep `icons/`, `lib/`, `.nojekyll`) to the repository root.
3. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**.
4. After ~1 minute the app is live at `https://<your-username>.github.io/<repo-name>/`.
5. Open that link on a phone: Android Chrome → **Install app**; iPhone Safari → **Share → Add to Home Screen**.

## Updating
Edit files, commit, then change `VERSION` in `sw.js` (e.g. `kanq-v7`) so phones fetch the new version. While a phone installs or updates, a small spinner badge appears in the header and disappears when finished.

## Files
- `index.html` – shell & styles · `app.js` – logic · `i18n.js` – English/Odia/Hindi text · `data.js` – Kayakalp question sets A–D
- `sw.js` – offline cache · `manifest.webmanifest` – install info · `icons/` – app icons
- `CFG.SUBMIT_URL` in `app.js` – Google Apps Script URL that records results

## Admin page
Open `<app link>#admin` (or tap the version number on the cover 5 times). Enter the PIN set as `ADMIN_PIN` in `Kayakalp_Results_Code.gs`. Shows totals, facility-wise averages, searchable results and CSV download. After editing the script: Deploy > Manage deployments > Edit > New version.
