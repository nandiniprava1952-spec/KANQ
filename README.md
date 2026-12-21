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
- `index.html` – shell & styles · `app.js` – logic · `live.js` – live (Slido-style) sessions · `i18n.js` – English/Odia/Hindi text · `data.js` – question sets A–C and E–G (A–C: Kayakalp External Assessor MCQ, 30 each)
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
**Admin, state admins and district admins** open it with their own PIN: the app asks the script (`?action=answerkeys`) for the keys the **Super admin published**, so they always see the latest set-by-set keys, not an old copy on the phone. A state admin sees only the sets of their test; a **district admin** sees only the set(s) the Super admin assigned to their district under *District topics* (one per test); if none is assigned, nothing is shown; the Super admin sees all. View only. Needs the updated `Kayakalp_Results_Code.gs` deployed as a *New version* (without it the old on-phone copy is shown with a warning).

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

## Live session (Slido-style)
Run any set as a **live session**: the host shows a 4-digit code (and a QR), people join on their own phones, and **the host taps Next so everyone sees the same question together**.
- **Host (Super admin, or the test's own host — see the last section):** Admin page > **Live session (like Slido)** > pick the test (any set from *Kayakalp Assessor Exam* or *Other Training*; multiple-choice questions only, fill-in-the-blanks are skipped), choose what participants see, optionally a time limit per question, **Start live session**. The host screen shows the code + QR, who has joined, how many answered, and one big button: **Close question & show results**, then **Next question**. *End now & save results* / *End, don't save* are two-tap buttons. If the page is reloaded, Admin shows **Resume as host**.
- **What participants see** (tick any): *Correct answer after each question* · *How many chose each option* · *Live leaderboard (top scorers)*. Tick **Only the final score at the end** to show none of them during the session. Everyone always gets the final score, Passed / Not passed and the full answer review at the end. If none of the three is ticked, the host's button goes straight to *Next question*.
- **Participants:** home screen > **Join live session** (or open the QR / link `<app link>#join=1234`), enter the code, name, designation and facility. The first answer is final. With a time limit, the countdown follows the server clock and late answers are refused. Closing the app mid-session and reopening it rejoins automatically.
- **Ranking:** score first, then the total time taken on correct answers, then name.
- **Results:** when the session ends, one row per participant is written to the **Results** tab (Set = `Live E`) and the answer review to **Answers**, so the Admin tables, facility averages, pass rate, CSV and *Review* button all work for live sessions too.
- **Needs:** the updated `Kayakalp_Results_Code.gs` pasted into Apps Script and deployed as a **New version** (Deploy > Manage deployments > Edit > New version), and the new `live.js` uploaded with the rest of the app. `sw.js` is now `kanq-v33`.
- **Limits:** one live session at a time (starting a new one replaces the old one); up to 300 participants and 100 questions per session; the session lives in the script's cache for 6 hours, so finish within that time. Apps Script handles about 30 requests at once, so for big rooms (100+) keep phones on stable data/Wi-Fi; phones check for updates every 2-3 seconds. Participants need internet during a live session (the normal exam still works offline).

## Separate live hosts per test (Kayakalp / Other Training / NQAS OSCE)
The Super admin does **not** have to run live sessions. Each test has its own **live host PIN**; a host can run live sessions of **that test only** (no results, no question sets, no settings), and the three tests can be live **at the same time**.
- **Script setup:** in `Kayakalp_Results_Code.gs` set `HOST_PIN_KY`, `HOST_PIN_OT`, `HOST_PIN_NQ` (6+ characters, all different from each other and from the Admin / Super PINs). A host PIN left as `CHANGE-ME` switches that host off. Paste the script into Apps Script and deploy a **New version**. The Super admin PIN can still run any live session.
- **Host sign-in:** each host opens their own link/QR: `<app link>#host=ky` (Kayakalp), `#host=ot` (Other Training), `#host=nq` (NQAS OSCE), types the PIN, picks a set of their test, chooses what participants see and a time limit, and starts. Admin page > **Live session** shows these host QR codes and links (with Copy link) ready to hand out. A PIN used on the wrong test is refused (“This PIN hosts … not …”).
- **Participants' QR (permanent per test):** `#join=ky`, `#join=ot`, `#join=nq`. Print it once: scanning it finds the session that is live for that test and opens the join form with the code already filled in (if none is running it says so). Every session also has its own 4-digit code and QR; codes start with **1** = Kayakalp, **2** = Other Training, **3** = NQAS OSCE.
- **NQAS OSCE is now a third group.** Admin > Training groups & exam sets: choose *NQAS OSCE* for any set (the dropdown, per-group exam style, rename and delete all include it). The NQAS OSCE card on Home opens that group's sets as a normal exam (it shows “Soon” until a set is assigned) and its sets can be run live by the NQAS host. Existing group settings keep working; a script deployed before this update must be replaced (a New version) so it accepts the `nq` group.
- Results of live sessions go to the same Results / Answers tabs (Set = `Live E`), so the Super admin sees them under All results as before.

## Live session v2: auto-advance, host-controlled leaderboard, question range, name-only join
- **Next question appears when the timer ends.** In the host form set a *time limit* and keep **Auto-advance** ticked: when the timer runs out the question closes, the answer / option counts are shown for the *seconds to show the answer* you choose (default 3, 0 = go straight on), then the next question opens by itself on every phone. The Apps Script does this itself (any phone or host poll triggers it), so it keeps working even if the host's screen is locked. The last question stays closed until the host taps **Finish** (so the leaderboard can be shown first). The host can still tap **Next question now** to skip ahead; a tap made just as auto-advance moves on is ignored so no question is skipped by accident. Without a time limit (0) the host taps Next as before.
- **Leaderboard with names, when the host wants.** The host screen has **Show leaderboard to everyone (top 10 with names)** / **Hide leaderboard**. It appears on every participant's phone and on the host screen immediately, at any moment (during a question or after it), with each person's own rank. The tick-box *Leaderboard automatically after each question* is optional. Participants' final screen shows the board if it was shown automatically or the host had it showing when the session ended; the host's final screen always shows it.
- **Choose which questions to use.** After picking the set, enter **From / To** question numbers or tap a block button (**1–10, 11–20, 21–30 …, All**). Only that range is used; results are saved as e.g. `Live E 11-20` in the Results tab.
- **Name is mandatory, the rest is optional.** To join, a participant must enter the code and their **name**; *Designation* and *Facility* are marked (optional) and may be left empty. The leaderboard shows the name (and facility when given).
- **Needs:** the new `Kayakalp_Results_Code.gs` pasted into Apps Script and deployed as a **New version**, plus the new `live.js` and `sw.js` uploaded. Start a new session after updating (a session started with the old script has no auto-advance).

## Live session v3: top-5 leaderboard on pause, changeable answers, no leave button
- **Leaderboard (top 5 with names) for everyone when the session is paused.** Whenever a question is closed (between questions, or after the timer ends) every phone and the host screen show the top 5 with names and each person's own rank. During an open question the host can still show/hide it with the button. The old “leaderboard” tick box is gone (it is always on).
- **Participants can change their answer** until the timer ends (or, with no timer, until the host closes the question). The last choice counts; for ties, the time of the final correct answer is used.
- **Participants no longer have a Leave / cancel session button.** Cancel / End session remains on the host screen only.
- **Needs:** the new `Kayakalp_Results_Code.gs` pasted into Apps Script and deployed as a **New version**, plus the new `live.js` and `sw.js`. Start a new session after updating.

- **Faster question delivery.** Phones now check for the next question every ~1.1 s (1.5 s during a question) for groups up to ~50, and slow down automatically for larger groups (up to 3 s at 140+) so Apps Script is not overloaded. Upload the new `live.js` and `sw.js`.

## Live session v4: pause with leaderboard, top 5 at the end
- **Pause & show leaderboard to everyone (top 5 with names)** freezes the timer and auto-advance and locks answers until the host taps **Resume**. During an open question the ranking counts only the earlier questions.
- **When the session ends** the top 5 is at the top of the final screen on every phone and on the host screen.
- **Needs:** the new `Kayakalp_Results_Code.gs` deployed as a **New version**, plus the new `live.js` and `sw.js`.

## Test-wise view-only Admin PINs
- `ADMIN_PIN_OT` (Other Training) and `ADMIN_PIN_NQ` (NQAS OSCE) show Results, Facility-wise average, All results with each answer review, and Answer keys for that test only. `ADMIN_PIN` still shows all tests.
- The Results tab gets a new **Test** column. Older rows are placed by the group their set is in now; older `Mixed` rows are visible only to `ADMIN_PIN` / `SUPER_PIN`.
- **Needs:** set the two PINs, deploy the script as a **New version**, upload `app.js`, `live.js` and `sw.js`.

## Live session v5: leaderboard for the host only, after the last question
- **Participants never see a leaderboard or a rank** (not during the quiz, not at the end). They see the question, the options / correct answer as ticked by the host, and at the end their own score, Passed / Not passed and answer review.
- **The host screen shows the top 5 with names only after all questions are finished** (the last question is closed, or the session has ended after it). Before that, no names are shown anywhere. If the host ends the session early, no leaderboard is shown.
- The host's **Pause** button now only freezes the timer / auto-advance (no leaderboard); **Resume** continues.
- Works the same for Kayakalp, Other Training and NQAS OSCE hosts (`#host=ky`, `#host=ot`, `#host=nq`) and the Super admin.
- **View-only Admin PINs per test** (unchanged, already in the script): `ADMIN_PIN` (all tests), `ADMIN_PIN_OT` (Other Training only), `ADMIN_PIN_NQ` (NQAS OSCE only). Each shows Results, Facility-wise average, All results (with each answer review) and Answer keys, and nothing else.
- **Needs:** the new `Kayakalp_Results_Code.gs` deployed as a **New version**, plus the new `live.js` and `sw.js`. Start a new live session after updating.

## Live session v6: participant names on the host screen
- As soon as people join, the host screen lists their **names (with facility, if given)** as chips under the join code, in joining order, updating every 2 seconds.
- While the quiz is running the host screen always shows the **Participants (N)** names under the question (no tap needed; scrolls if the list is long).
- Names are sent to the host only; participants still do not see each other.
- **Needs:** the new `Kayakalp_Results_Code.gs` deployed as a **New version**, plus the new `live.js` and `sw.js`.

- **Participants' phones:** after joining, the waiting screen shows a green **✓ You joined** (English / Odia / Hindi) above the code, then their name and the number joined.

## ADMIN_PIN is now Kayakalp-only
- `ADMIN_PIN` is view-only for the **Kayakalp Assessor Exam** only (Results, Facility-wise average, All results with answer review, Answer keys of Kayakalp sets). Other Training and NQAS OSCE results are not shown to it; they use `ADMIN_PIN_OT` and `ADMIN_PIN_NQ`.
- Older `Mixed` rows (no test recorded) are counted as Kayakalp. `SUPER_PIN` still sees everything.
- **Needs:** the new `Kayakalp_Results_Code.gs` deployed as a **New version**, plus the new `app.js` and `sw.js`.

## Join confirmation
As soon as a participant joins, their phone shows a **✓ You joined** message (also when joining after the session has started); in the waiting room it stays on screen with the code and the number joined. The host screen lists every joined name (with facility) automatically, updating every 2 seconds.

## Admin PIN scope
`ADMIN_PIN` is view-only for the **Kayakalp Assessor Exam only**: Results, Facility-wise average, All results, per-person Review and Answer keys show Kayakalp attempts and sets only, enforced in the script (a Review of another test's attempt is refused). `ADMIN_PIN_OT` / `ADMIN_PIN_NQ` do the same for Other Training / NQAS OSCE; `SUPER_PIN` sees everything.

## Normal test started and closed by the test's host (QR)
The **host PIN of a test** (`HOST_PIN_KY`, `HOST_PIN_OT`, `HOST_PIN_NQ` - the same PIN that runs its live sessions; the Super admin PIN also works) can start and close that test's normal, self-paced test. No Super admin needed.
1. **Sign in:** `<app link>#host=ky` (or `ot`, `nq`) and the PIN. The host page has a **Normal test** card above the Live session card.
2. **Permanent test QR:** `<app link>#test=ky|ot|nq`. Print or project it once. (Admin > Live session also lists it.)
3. **Open a waiting room (optional):** *Open waiting room first*. People who scan, or tap the test on the home screen, see **Waiting for the host** and the test opens on their screen by itself when you start it.
4. **Start:** type the **time limit for the whole test in minutes** and tap **Start test now**. The start form opens for everyone; their paper stops at the host's end time (each question keeps its own 45-second timer). A note says how many minutes are left.
5. **While open:** a live countdown, the number submitted so far, **+5 minutes** and **Close test now** (two taps).
6. **Stops by itself:** when the time is over the script reports the test as closed. People still answering are **auto-submitted** with what they have answered (unanswered = blank) and see "Time is up"; new scans see **This test is closed**. Results arrive in the normal Results tab.
7. **After closing:** *Start again* (new time limit) or *Turn off host control* (the test then works as before: anyone can start it any time). Host control is **off** until a host opens a waiting room or starts the test, so existing behaviour does not change.
Notes: a phone that has seen a host-controlled test needs internet to start it (it has to ask the host); with no host control everything still works offline. The end time is checked on the phone, using the server clock, so it is a practical, not tamper-proof, limit. **Needs:** the updated `Kayakalp_Results_Code.gs` as a New version (new actions `testgate`, `testhost`, `testCtl`) plus the new `app.js`, `live.js`, `sw.js`.

## Locked modules on the home screen (participants)
The three test cards (Kayakalp / Other Training / NQAS OSCE) show **no badge** any more. A card is **locked** (padlock, greyed, "Locked — your host will open this test") until the test's host opens it; it unlocks by itself within a few seconds (the home screen checks every ~8 s) and when the host's waiting room, Start or *Open for everyone* is used. Join live session is never locked (people need the host's code).
- **Host (Normal test card):** *Open waiting room first* or *Start test now* unlock the card (waiting room shows ⏳ until Start); *Open for everyone (no time limit)* unlocks it without any host time limit; *Lock the test* locks it again. A **closed** test is locked too.
- **Default = locked.** A test nobody has opened is locked, also via the `#test=ky|ot|nq` link and QR. A phone that cannot reach the server cannot check the host, so it stays locked (internet needed). An exam already in progress keeps running unless the host closes or locks it.
- Needs the updated `Kayakalp_Results_Code.gs` (New version): `release` now means *open for everyone*, `lock` is new, and `?action=testgates` returns all three gates in one call.

**Join live session is locked too.** Its home card shows a padlock ("Locked — opens when your host starts a live session") until any host has a live session waiting or running; then it unlocks by itself (same ~8 s check). A person who is already in a live session always sees *Return to live session*. The script's `?action=testgates` now also returns `live` (which tests have a session waiting / running). Re-deploy the script as a New version.

## One module per phone (participants)
A participant's phone is **registered to one module** and cannot open the questions of another one from the home screen, a link or a QR.
- **Registered when** the phone (1) arrives through a module's own QR / link (`#test=ky|ot|nq` or `#join=ky|ot|nq`), (2) taps *Start examination* of a module, or (3) joins a live session (the first digit of the code says which module: 1 Kayakalp, 2 Other Training, 3 NQAS OSCE). Only tapping a card on the home screen does **not** register the phone, so a wrong tap can be undone.
- **Effect:** the other two cards show a padlock and "Not for your group"; tapping them, their links and QRs, or a live code of another module show "This phone is registered for <module>. Other modules are not available."
- **Ends:** after 12 hours, or when an Admin / Host signs in on that phone (right PIN needed). Clearing the browser's site data also resets it, so this is a practical lock, not tamper-proof.
- **Needs:** the new `app.js`, `live.js`, `i18n.js` and `sw.js`. The Apps Script is unchanged.

## Host screen of a normal test: no questions
While a normal test is open, the host's **Normal test** card shows only the QR, status, countdown, the number submitted and the +5 minutes / Close buttons. The question preview (timer ring, question and options A-D) next to the QR is removed. Live sessions still show their questions to the host. **Needs:** new `live.js` and `sw.js`.

## Host screen: results of a closed normal test
When the host closes a normal test (or its time runs out), the **Normal test** card shows a **Results (host only)** block: number submitted, **average** (% and points), **Passed** and **Not passed** counts (using the app's pass mark), and the **Top 10 with names**, facility and score (✓ / ✗). It counts the results that arrived since the test was opened and updates when late submissions arrive. Participants never see it; the host PIN still cannot open the Results page itself.
- **Needs:** the new `Kayakalp_Results_Code.gs` deployed as a **New version** (the host screen asks the script for the summary), plus `live.js` and `sw.js`.


## Normal test: join the waiting room first
Host opens the **waiting room** and shows the QR / link. Participants scan, fill name, designation and facility, and tap **Join**; their names appear on the host screen (Joined list, newest at the bottom). When the host taps **Start test now**, everyone who joined goes straight to the question page on their own phone (no second form). People who scan after the host has started see the details form and start as before. Needs the updated `Kayakalp_Results_Code.gs` (new `testJoin` action; the host screen now returns `joined` / `names`) — paste it in Apps Script and redeploy a **new version** of the web app.

## One person, one phone
- **Waiting room:** the same name + facility cannot join from two phones; the second phone is told so. The host can tap **Remove** next to a name; that phone is asked to join again (its details are kept in the form).
- **Results:** if the same name + facility sends a second attempt of the same test on the same day, the sheet marks it **Repeat** (column M). Admin counts only the first attempt; a tick box shows the repeats, and the Excel/CSV downloads have a "Repeat attempt" column. Needs the updated `Kayakalp_Results_Code.gs` (paste it, keep your PINs, deploy a new version).


## Answer review for participants (Super admin switch)
Under **Admin → Training groups & exam sets** each test (Kayakalp Assessor Exam, Other Training, NQAS OSCE) has a checkbox: *Let participants view their answer review after the test*. It is **off by default**. When on, the result screen of that test (normal test and live session) shows an **Answer review** button with the participant's answers and the correct answers; when off, participants see only their score. Admin / district review of attempts is unaffected. Click **Apply to all phones** after changing it; phones pick it up when online.

## Host: "Answer review" button after the test is closed
On the host's Normal test card, once the test is **closed**, a new **Answer review** button sits under *Open for everyone (no time limit)*. Tap it twice (the second tap confirms, because it shows the answers) and every participant of **that** test (and that district, if a district runs it) who is on the result screen gets the **Answer review** button within about 6 seconds: which answers were right or wrong, and the correct answers. Tap it again ("Answer review is ON") to switch it off. It works only after the test is closed, and it switches itself off when the host starts the test again, opens a waiting room, opens it for everyone or locks it. The Super admin's existing per-test setting still works as before. Needs the updated `Kayakalp_Results_Code.gs` (new `review` action in `testCtl`) as a **New version**, plus `app.js`, `live.js`, `sw.js`.

## Host: "Correct answers" page after the test is closed
When the normal test is **closed**, the host's Normal test card also has **Correct answers (answer key)**. It opens the Answer key page (same layout as the Admin's): the questions of this test with the correct option ticked and the accepted answers for fill-in-the-blanks, one tab per set (if the paper was *one set* only that set; if *random* or *mixed* every set of the test; a district host sees its own District topic). *Print / save as PDF* is there for use in the discussion, and **Back to the host screen** returns to the card. Only the host sees it; participants get their own answer review only when the host turns on *Answer review*. The button is not shown while the test is open or in the waiting room. App-only change: upload `app.js`, `live.js`, `sw.js` (no script redeploy needed).
