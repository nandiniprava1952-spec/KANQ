/**
 * Kayakalp / KANQ - result collector + admin data feed
 * Two admin levels: ADMIN_PIN = view only, SUPER_PIN = full control (changes need the Super PIN, enforced here on the server).
 * Bind this script to a Google Sheet (Extensions > Apps Script), then deploy as a Web app
 * (Execute as: Me, Who has access: Anyone).
 *  - doPost : each submitted exam becomes one row in the "Results" tab (duplicates ignored)
 *  - doGet  : ?action=results&pin=XXXX returns all rows as JSON for the in-app Admin page
 *  - doGet  : ?action=review&pin=XXXX&id=ATTEMPT_ID returns one participant's full answer review (admin only)
 *  - doGet  : ?action=questions returns the published question sets (public; empty = app uses its built-in sets)
 *  - doPost : {action:'saveQuestions',pin,sets} / {action:'resetQuestions',pin} - Admin page publishes or clears question sets
 *  - doGet  : ?action=config returns which set participants get (public): {mode:'random'|'set'|'pool', set:'B'}
 *  - doPost : {action:'saveConfig',pin,mode,set,groups,gm} - Admin page chooses the set for the test (random / one set / mixed),
 *             which training group (tab on the home screen) each set appears under, and the exam style of each group
 *             They are stored in the "Questions" tab (one row per question), so you can also review them in the Sheet.
 */
const SHEET_NAME = 'Results';
const ADMIN_PIN  = 'CHANGE-ME';     // VIEW ONLY: Results, Facility-wise average, All results (and each answer review), Answer keys.
const SUPER_PIN  = 'CHANGE-ME';     // FULL CONTROL: everything Admin can see + question sets, groups, exam set, rename / delete.
// Set both PINs (6+ characters each, and different from each other). A page stays locked until its PIN is set;
// without SUPER_PIN nobody can change questions or settings.
const HEADERS = ['Received at', 'Name', 'Designation', 'Facility / District', 'Set',
                 'MCQ score', 'Fill blanks score', 'Total', 'Out of',
                 'Submitted (participant device)', 'Attempt ID'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  } else if (!sh.getRange(1, 11).getValue()) {          // older sheet without the Attempt ID column
    sh.getRange(1, 11).setValue(HEADERS[10]).setFontWeight('bold');
  }
  return sh;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);               // many participants may finish at the same moment
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.action === 'saveQuestions')  return saveQuestions_(d);
    if (d.action === 'resetQuestions') return resetQuestions_(d);
    if (d.action === 'saveConfig')     return saveConfig_(d);
    const sh = getSheet_();
    const id = String(d.id || '');
    const last = sh.getLastRow();
    if (id && last > 1) {             // same attempt sent twice (offline retry) -> ignore
      const ids = sh.getRange(2, 11, last - 1, 1).getValues().flat().map(String);
      if (ids.indexOf(id) !== -1) return ContentService.createTextOutput('ok (duplicate ignored)');
    }
    sh.appendRow([new Date(), d.name, d.designation, d.facility, d.set,
                  d.mcq, d.fib, d.total, d.max, d.submitted, id]);
    if (id && Array.isArray(d.rev)) saveReview_(id, d.rev);     // per-question answers -> "Answers" tab
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error: ' + err);
  } finally {
    lock.releaseLock();
  }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'questions') return getQuestions_();
  if (p.action === 'config')    return getConfig_();
  if (p.action !== 'results' && p.action !== 'review')
    return ContentService.createTextOutput('Kayakalp result collector is running.');

  if (ADMIN_PIN === 'CHANGE-ME' && SUPER_PIN === 'CHANGE-ME') return json_({ ok: false, error: 'Admin PINs are not set in the script.' });

  const bad = checkPin_(p.pin);
  if (bad) return json_({ ok: false, error: bad });
  if (p.action === 'review') return json_(reviewFor_(p.id));

  const sh = getSheet_();
  const n = sh.getLastRow() - 1;
  const vals = n > 0 ? sh.getRange(2, 1, n, 11).getValues() : [];
  const rows = vals.map(v => ({
    received: v[0] instanceof Date ? v[0].toISOString() : String(v[0]),
    name: v[1], designation: v[2], facility: v[3], set: v[4],
    mcq: v[5], fib: v[6], total: v[7], max: v[8], submitted: String(v[9]), id: String(v[10] || '')
  }));
  return json_({ ok: true, role: roleOf_(p.pin), rows: rows });
}

/* ---------- PIN check (shared; 5 wrong tries lock for 10 minutes) ---------- */
function roleOf_(pin) {
  pin = String(pin || '');
  if (SUPER_PIN !== 'CHANGE-ME' && pin === String(SUPER_PIN)) return 'super';
  if (ADMIN_PIN !== 'CHANGE-ME' && pin === String(ADMIN_PIN)) return 'admin';
  return '';
}

/* needSuper = true for anything that changes questions or settings */
function checkPin_(pin, needSuper) {
  if (ADMIN_PIN === 'CHANGE-ME' && SUPER_PIN === 'CHANGE-ME') return 'Admin PINs are not set in the script.';
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('pinfails') || 0);
  if (fails >= 5) return 'Too many wrong PINs. Try again after 10 minutes.';
  const role = roleOf_(pin);
  if (!role) {
    cache.put('pinfails', String(fails + 1), 600);
    return 'Wrong PIN.';
  }
  if (needSuper && role !== 'super')
    return SUPER_PIN === 'CHANGE-ME' ? 'SUPER_PIN is not set in the script, so questions and settings cannot be changed.'
                                     : 'This needs the Super admin PIN.';
  cache.remove('pinfails');
  return '';
}

/* ---------- question sets (Questions tab) ---------- */
const Q_SHEET = 'Questions';
const Q_HEADERS = ['Set', 'Type', 'Question', 'Option 1', 'Option 2', 'Option 3', 'Option 4',
                   'Answer', 'Alt answers (separate with |)'];

function validateSets_(sets) {
  if (!sets || typeof sets !== 'object') return 'No question sets received.';
  const ks = Object.keys(sets);
  if (!ks.length || ks.length > 12) return 'Use 1 to 12 sets.';
  for (const k of ks) {
    const v = sets[k];
    if (!String(k).trim() || String(k).length > 12) return 'Set names must be 1-12 characters.';
    if (!v || !Array.isArray(v.mcq) || !Array.isArray(v.fib)) return 'Set ' + k + ' is not valid.';
    const total = v.mcq.length + v.fib.length;
    if (total < 1 || total > 100)                         // a set can have 1-100 questions (any MCQ / fill-in mix)
      return 'Set ' + k + ' has ' + total + ' questions (' + v.mcq.length + ' MCQ + ' + v.fib.length + ' fill-in-the-blank) - a set can have 1 to 100.';
    for (const m of v.mcq)
      if (!m || !String(m.q || '').trim() || !Array.isArray(m.o) || m.o.length !== 4 ||
          m.o.some(x => !String(x).trim()) || !(m.a >= 0 && m.a <= 3 && m.a % 1 === 0))
        return 'Set ' + k + ' has an incomplete MCQ.';
    for (const f of v.fib)
      if (!f || !String(f.q || '').trim() || !String(f.a == null ? '' : f.a).trim())
        return 'Set ' + k + ' has an incomplete fill-in-the-blank.';
  }
  return '';
}

function readQuestions_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(Q_SHEET);
  if (!sh || sh.getLastRow() < 2) return null;
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 9).getValues();
  const sets = {};
  vals.forEach(r => {
    const k = String(r[0]).trim(), type = String(r[1]).trim().toUpperCase(), q = String(r[2]).trim();
    if (!k || !q) return;
    const s = sets[k] = sets[k] || { mcq: [], fib: [] };
    if (type === 'MCQ') s.mcq.push({ q: q, o: [r[3], r[4], r[5], r[6]].map(x => String(x).trim()), a: Number(r[7]) - 1 });
    else if (type === 'FIB') s.fib.push({ q: q, a: String(r[7]).trim(),
      alt: String(r[8] || '').split('|').map(x => x.trim()).filter(Boolean) });
  });
  return validateSets_(sets) ? null : sets;       // a damaged sheet is ignored -> app keeps its built-in sets
}

function getQuestions_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('qbank');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const out = JSON.stringify({ ok: true,
    version: PropertiesService.getScriptProperties().getProperty('qver') || '0',
    sets: readQuestions_() });
  if (out.length < 95000) cache.put('qbank', out, 21600);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}

function saveQuestions_(d) {
  const bad = checkPin_(d.pin, true);
  if (bad) return json_({ ok: false, error: bad });
  const err = validateSets_(d.sets);
  if (err) return json_({ ok: false, error: err });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(Q_SHEET) || ss.insertSheet(Q_SHEET);
  const rows = [];
  Object.keys(d.sets).forEach(k => {
    d.sets[k].mcq.forEach(m => rows.push([k, 'MCQ', m.q, m.o[0], m.o[1], m.o[2], m.o[3], String(m.a + 1), '']));
    d.sets[k].fib.forEach(f => rows.push([k, 'FIB', f.q, '', '', '', '', String(f.a),
      (f.alt || []).join(' | ')]));
  });
  sh.clear();
  sh.getRange(1, 1, 1, Q_HEADERS.length).setValues([Q_HEADERS]).setFontWeight('bold');
  sh.setFrozenRows(1);
  const body = sh.getRange(2, 1, rows.length, Q_HEADERS.length);
  body.setNumberFormat('@');                      // keep answers like "8" as text
  body.setValues(rows);
  const ver = String(Date.now());
  PropertiesService.getScriptProperties().setProperty('qver', ver);
  CacheService.getScriptCache().remove('qbank');
  return json_({ ok: true, version: ver });
}

function resetQuestions_(d) {
  const bad = checkPin_(d.pin, true);
  if (bad) return json_({ ok: false, error: bad });
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(Q_SHEET);
  if (sh) sh.clear();
  PropertiesService.getScriptProperties().setProperty('qver', String(Date.now()));
  CacheService.getScriptCache().remove('qbank');
  return json_({ ok: true, version: '0' });
}

/* ---------- answer review per attempt (Answers tab: Attempt ID | JSON) ---------- */
/* JSON = [[question, participant answer, correct answer, 'o' correct | 'x' wrong | '-' not answered], ...] */
const A_SHEET = 'Answers';

function saveReview_(id, rev) {
  if (rev.length > 100) return;
  const cut = (v, n) => String(v == null ? '' : v).slice(0, n);
  const per = Math.floor(44000 / rev.length) - 30;            // character budget per question so the JSON fits one cell (limit 50,000)
  const qLen = Math.min(300, Math.floor(per * 0.5)), aLen = Math.min(160, Math.floor(per * 0.25));
  const clean = rev.map(r => [cut(r[0], qLen), cut(r[1], aLen), cut(r[2], aLen), ['o', 'x'].indexOf(r[3]) >= 0 ? r[3] : '-']);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(A_SHEET);
  if (!sh) {
    sh = ss.insertSheet(A_SHEET);
    sh.appendRow(['Attempt ID', 'Review (JSON)']);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, 2).setFontWeight('bold');
  }
  sh.appendRow([id, JSON.stringify(clean)]);
}

function reviewFor_(id) {
  const none = { ok: false, error: 'No answer review was stored for this attempt (it was submitted before this feature, or from an older app version).' };
  id = String(id || '');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(A_SHEET);
  if (!id || !sh || sh.getLastRow() < 2) return none;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().flat().map(String);
  const i = ids.lastIndexOf(id);
  if (i < 0) return none;
  try { return { ok: true, rev: JSON.parse(sh.getRange(i + 2, 2).getValue()) }; }
  catch (e) { return none; }
}

/* ---------- which set participants get (chosen on the Admin page) ---------- */
function getConfig_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('examcfg');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  let c = {};
  try { c = JSON.parse(PropertiesService.getScriptProperties().getProperty('examcfg') || '{}'); } catch (e) {}
  const out = JSON.stringify({ ok: true, mode: c.mode || 'random', set: c.set || '', ver: c.ver || '0',
                               groups: c.groups || {}, gm: c.gm || {} });
  cache.put('examcfg', out, 21600);
  return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.JSON);
}

function saveConfig_(d) {
  const bad = checkPin_(d.pin, true);
  if (bad) return json_({ ok: false, error: bad });
  const mode = String(d.mode || '');
  if (['random', 'set', 'pool'].indexOf(mode) < 0) return json_({ ok: false, error: 'Unknown choice.' });
  const set = mode === 'set' ? String(d.set || '').trim() : '';
  if (mode === 'set' && (!set || set.length > 12)) return json_({ ok: false, error: 'Choose a set.' });
  const c = { mode: mode, set: set, ver: String(Date.now()), groups: cleanGroups_(d.groups), gm: cleanModes_(d.gm) };
  PropertiesService.getScriptProperties().setProperty('examcfg', JSON.stringify(c));
  CacheService.getScriptCache().remove('examcfg');
  return json_({ ok: true, mode: c.mode, set: c.set, ver: c.ver, groups: c.groups, gm: c.gm });
}

// set name -> 'ky' (Kayakalp Assessor Exam) | 'ot' (Other Training) | 'none' (not used)
function cleanGroups_(g) {
  const o = {};
  if (g && typeof g === 'object') Object.keys(g).slice(0, 12).forEach(function (k) {
    if (String(k).length <= 12 && ['ky', 'ot', 'none'].indexOf(g[k]) >= 0) o[k] = g[k];
  });
  return o;
}

// exam style of each group: {ky:{mode,set}, ot:{mode,set}}
function cleanModes_(m) {
  const o = {};
  ['ky', 'ot'].forEach(function (id) {
    const x = m && m[id];
    if (x && ['random', 'set', 'pool'].indexOf(x.mode) >= 0) {
      const s = x.mode === 'set' ? String(x.set || '').trim().slice(0, 12) : '';
      if (x.mode !== 'set' || s) o[id] = { mode: x.mode, set: s };
    }
  });
  return o;
}
