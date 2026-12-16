# KANQI – Kayakalp & NQAS initiative (PWA)

Installable, offline-capable app for NHM Odisha: Kayakalp assessor exam + NQAS OSCE section.

**Features:** trilingual UI (English / Odia / Hindi, button at top-left) · QR / link share button (shares the QR picture and link together) · cover page · app icon (any + maskable) · light/dark theme button (remembered) · automatic Online/Offline indicator · works fully offline · results taken offline are queued and sent automatically when back online.

## Publish on GitHub Pages
1. Create a new repository on github.com (e.g. `kanq-app`, public).
2. Upload **all files and folders from this project** (keep `icons/`, `lib/`, `.nojekyll`) to the repository root.
3. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, **Save**.
4. After ~1 minute the app is live at `https://<your-username>.github.io/<repo-name>/`.
5. Open that link on a phone: Android Chrome → **Install app**; iPhone Safari → **Share → Add to Home Screen**.

## Updating
Edit files, commit, then change `VERSION` in `sw.js` (e.g. `kanq-v13`) so phones fetch the new version. While a phone installs or updates, a small spinner badge appears in the header and disappears when finished.

## Files
- `index.html` – shell & styles · `app.js` – logic · `i18n.js` – English/Odia/Hindi text · `data.js` – Kayakalp question sets A–F
- `sw.js` – offline cache · `manifest.webmanifest` – install info · `icons/` – app icons
- `CFG.SUBMIT_URL` in `app.js` – Google Apps Script URL that records results

## Admin page
Open `<app link>#admin` (or tap the version number on the cover 5 times). Enter the PIN set as `ADMIN_PIN` in `Kayakalp_Results_Code.gs`. Shows totals, facility-wise averages, searchable results and CSV download. After editing the script: Deploy > Manage deployments > Edit > New version.

## Question sets (admin upload)
Admin page → **Question sets** → **Choose file to upload…** accepts **any file**: Excel (.xlsx), CSV/TSV, Word (.docx), OpenDocument (.odt/.ods), PDF (text-based), HTML, plain text/Markdown or JSON. The app finds the questions, options and answers itself (numbered questions with `A) B) C) D)` options and an `Answer: B` line, an *Answer Key* list, a `*` before the correct option, Word auto-numbering, or spreadsheet columns like Question / A / B / C / D / Answer), shows a **preview**, then **Publish to all phones**. A set can have **any number of questions (1 to 100), in any mix** of MCQ and fill-in-the-blank (a question with no options = fill-in-the-blank). The file can name the set (a `Set E` line, a Set column, or a sheet called *Set E*); otherwise the **Set name** box is used. *Keep my other sets* (ticked by default) adds/replaces only the sets in the file. Old `.doc`/`.xls` and scans/photos are not readable - save as .docx/.xlsx/CSV. The reader (`import.js`) is only downloaded on the Admin page; PDFs load a small PDF reader from cdnjs the first time one is chosen (needs internet, which publishing needs anyway). Phones fetch the published sets when online and keep them for offline use; if nothing is published the built-in `data.js` sets are used. **Go back to built-in questions** clears the published sets. The sets are also stored in the **Questions** tab of the Google Sheet.
CSV columns: `Set, Type (MCQ/FIB), Question, Option 1-4, Answer (MCQ: 1-4; FIB: the text), Alt answers (separate with |)`.
**One-time setup:** paste the updated `Kayakalp_Results_Code.gs` into Apps Script, keep your own `ADMIN_PIN`, then Deploy > Manage deployments > Edit > New version.

## Score card
After an exam the result screen shows the score, percentage and **Passed / Not passed** (pass mark `PASS_PCT` in `app.js`, default 70 = 21 of 30, or 28 of 40). Buttons: **Share score card** (PNG via the phone share sheet, e.g. WhatsApp), **Save image** (PNG: score card + coloured 1-30 answer grid) and **Save PDF** (A4: score card + full answer review with the correct answers). Everything is drawn on the phone, so it works offline. The admin table and CSV also show Pass/Fail and the pass rate.

## Answer review
Participants: result screen > **Review answers** (icon button) opens every question with their answer (green = correct, red = wrong) and the correct answer for wrong / unanswered ones, with All / Correct / Wrong / Skipped filters.
Admin: Results table > **Review** button on each attempt opens the same full review. Each submission now carries the per-question answers; the script stores them in an **Answers** tab (Attempt ID + JSON). Attempts submitted before this version have no stored review (the Review button shows a message / is greyed out). **Redeploy the updated `Kayakalp_Results_Code.gs` as a new version** for this to work.

## Answer keys (admin)
Admin page > Answer keys > *View answer keys*: every set with all questions, options and the correct answers (fill-in-the-blank answers include accepted alternatives), set tabs, and a Print / save as PDF button. Uses the questions currently in use (built-in or published).

## Theme
Teal is the main colour; saffron is the accent (`--sf:#ff9933` for fills/stripes, `--acc` for saffron text, both set at the top of `index.html`). Change those two variables to retune it.

## Splitting one file into several sets (admin)
Admin page > Question sets: type **Split into sets** before choosing the file: one number (e.g. `30`: sets of 30, the last one takes the remainder) or sizes (e.g. `30, 40, 20` or `30-40-20`, which must add up to the number of questions in the file). Sets are named from the *Set name* box (G, H, I …; a longer name becomes NAME-1, NAME-2 …). Tick *Mix the questions randomly* to shuffle before splitting; otherwise the file order is kept. The preview shows every set with its size before anything is published. You can change the split numbers after choosing the file and the preview updates. All questions of the file are used, whatever set names the file itself contains.

## Renaming a set (admin)
Admin page > **Training groups & exam sets**: tap **Rename** on a set row, type the new name (1-12 characters, not already used), **Save**. The questions, the group and the exam-set choice (random / one set / mixed) move to the new name for all phones in one step. Apply or undo any unsaved group changes first. Results already collected keep the old set name. Needs the current `Kayakalp_Results_Code.gs` deployed (no script change was needed for this).

## Deleting a set (admin)
Admin page > **Training groups & exam sets**: tap **Delete** on a set row and confirm. The set's questions, its group and any "one set" choice for it are removed for all phones (a group that used only that set switches to random). The last remaining set cannot be deleted (use *Go back to built-in questions* in Question sets). Apply or undo unsaved group changes first. Results already collected are kept. Download the current sets (CSV) first if you may need the questions again.

## Set G (Other Training) and Word files marked in red
`data.js` has **Set G (26 MCQs)** from *MCQ_Questions_with_Answers.docx* (ANC/neonatal/IMNCI/FCM/immunization topics); it starts under **Other Training** until the admin assigns a group. `MCQ_Set_G.csv` holds the same questions for the Admin upload. The Word reader now also understands files where the correct option is **red, highlighted or bold** (exactly one such option per question, e.g. `Q1. ...` then `A.` `B.` `C.` `D.` lines) and ignores stray punctuation-only lines.

## Admin levels (Admin = view only, Super admin = full control)
Set **two** PINs in `Kayakalp_Results_Code.gs`: `ADMIN_PIN` and `SUPER_PIN` (6+ characters, different). Open `#admin` and type either PIN; the page shows who you are.
- **Admin (view only):** Results summary, Facility-wise average, All results (with each person's answer review and CSV download) and Answer keys.
- **Super admin:** all of the above plus Training groups & exam sets, Question sets (upload, split, publish, back to built-in), Rename and Delete.
The script enforces this on the server: changing questions or settings with the Admin PIN is refused. If `SUPER_PIN` is not set nobody can change questions or settings. After editing the script: Deploy > Manage deployments > Edit > New version. Upgrading: put your previous PIN in `SUPER_PIN` and choose a new `ADMIN_PIN` for viewers.

## Choosing the exam set (admin)
Admin page > **Exam set**: pick *Random* (each person gets a random set), a single set (*Set A, B, …*, everyone gets it) or *Mixed* (30 questions picked from all sets), then **Apply to all phones**. Needs the latest `Kayakalp_Results_Code.gs` deployed as a *New version*. Phones read the choice when the app opens and again when a person taps *Start examination* (if online). Phones that have never been online since the change use their last known choice (random by default).

## SSBSK question sets (E and F)
`data.js` also contains **Set E (30 questions)** and **Set F (40 questions)**, all MCQ, built from *SSBSK_Knowledge_Assessment_MCQs.docx* (70 questions, 7 topics, every question used once). Set E takes 5, 5, 4, 4, 4, 4, 4 questions from the 7 topics and Set F the other 5, 5, 6, 6, 6, 6, 6. Sets can be any size (1-100 questions; limits `NQ_MIN`/`NQ_MAX` in `app.js`, and the `100` checks in the Apps Script); the start screen shows the real number ("40", or a range such as "30-70" when the draw is random), the pass mark is 70% of the paper and the score card adapts. A *Mixed* paper always has 30 questions. If sets have been published from the Admin page, phones use the published sets instead of `data.js`; `SSBSK_Sets_E_F.csv` can be uploaded there to publish E and F.

## Training groups (home-screen tabs)
The home screen has two test tabs: **Kayakalp Assessor Exam** and **Other Training** (NQAS OSCE stays “Soon”). Admin page > **Training groups & exam sets**: choose, for every question set, the group it appears under (or *Not used*), pick the exam style per group (random / one set / mixed, within that group's sets) and **Apply to all phones**. A group with no sets shows “Soon”. Sets nobody has assigned stay under Kayakalp. Needs the latest `Kayakalp_Results_Code.gs` deployed as a *New version*.
