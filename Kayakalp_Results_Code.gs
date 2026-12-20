/**
 * Kayakalp / KANQ - result collector + admin data feed
 * Two admin levels: ADMIN_PIN = view only (Kayakalp only), SUPER_PIN = full control (changes need the Super PIN, enforced here on the server).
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
 * LIVE SESSION (Slido-style: the host taps Next and everyone sees the same question together)
 *  - doPost : {action:'liveStart',pin,set,qs,opts,secs}  Super admin starts a session -> returns a 4-digit code
 *  - doPost : {action:'liveCtl',pin,op:'next'|'close'|'end'|'discard'}  Super admin drives the session
 *  - doPost : {action:'liveJoin',...} / {action:'liveAnswer',...}  participants join and answer (public, need the code)
 *  - doGet  : ?action=live&code=&pid=  (participants poll)   ?action=livehost&pin=  (host screen polls)
 *  Three independent live hosts (HOST_PIN_KY / _OT / _NQ): each PIN runs live sessions of its own test only, so the Super admin
 *  does not have to be involved. The three tests can run live at the same time. Join codes start with 1 = Kayakalp, 2 = Other Training, 3 = NQAS OSCE.
 *  NORMAL TEST, HOST-CONTROLLED: each test (ky / ot / nq) can have a "gate" that its own host PIN (HOST_PIN_KY / _OT / _NQ, or Super admin) drives:
 *    doPost {action:'testCtl',pin,g,op:'prepare'|'start'|'close'|'extend'|'release',mins}   doGet ?action=testgate&g= (public: waiting / open / closed)   ?action=testhost&g=&pin= (host screen)
 *    waiting room -> Start (open for `mins` minutes; the script closes it by itself when the time is over) -> closed.
 *    LOCKED BY DEFAULT: a test with no gate is LOCKED for participants (padlock on the home screen). Host ops: 'prepare' (waiting room), 'start', 'close',
 *    'release' = open for everyone (state 'free', no time limit), 'lock' = back to locked. doGet ?action=testgates returns all three gates in one call (home screen).
 *  doGet : ?action=hostlogin&pin=  (which test does this PIN host?)   ?action=livefind&g=ky|ot|nq  (is a session running? public)
 *  AUTO-ADVANCE: with a time limit and meta.auto, the script itself closes the question when the timer ends and opens the next one
 *  (after meta.gap seconds of answer reveal). Any poll triggers it, so it works even if the host screen is asleep.
 *  LEADERBOARD: top 5 with names is for the HOST screen only, and only after ALL questions are finished (last question closed / session ended). Participants never receive a leaderboard or rank; they only see their own final score and answer review. Pause / Resume (op:'pause' / 'resume') just freezes the timer.
 *  ANSWERS: a participant may change the answer while the question is open (until the timer ends / the host closes it); the last choice counts.
 *  When a session ends, one row per participant goes to the "Results" tab (Set = "Live X") and the review to "Answers".
 */
const SHEET_NAME = 'Results';
const ADMIN_PIN  = 'CHANGE-ME';     // VIEW ONLY, Kayakalp Assessor Exam only: Results, Facility-wise average, All results (and each answer review), Answer keys.
const ADMIN_PIN_OT = 'CHANGE-ME';  // VIEW ONLY, Other Training only: the same four things, limited to that test.
const ADMIN_PIN_NQ = 'CHANGE-ME';  // VIEW ONLY, NQAS OSCE only.  (All PINs must differ. CHANGE-ME switches a PIN off.)
const SUPER_PIN  = 'CHANGE-ME';     // FULL CONTROL: everything Admin can see + question sets, groups, exam set, rename / delete.
const HOST_PIN_KY = 'CHANGE-ME';    // LIVE HOST for the Kayakalp Assessor Exam: can ONLY run live sessions of that test (no results, no settings).
const HOST_PIN_OT = 'CHANGE-ME';    // LIVE HOST for Other Training.
const HOST_PIN_NQ = 'CHANGE-ME';    // LIVE HOST for NQAS OSCE.  (Leave a host PIN as CHANGE-ME to switch that host off. Super admin can still run any live session.)
// Set both PINs (6+ characters each, and different from each other). A page stays locked until its PIN is set;
// without SUPER_PIN nobody can change questions or settings.
const HEADERS = ['Received at', 'Name', 'Designation', 'Facility / District', 'Set',
                 'MCQ score', 'Fill blanks score', 'Total', 'Out of',
                 'Submitted (participant device)', 'Attempt ID', 'Test', 'Repeat attempt'];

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
  if (sh.getLastRow() >= 1 && !sh.getRange(1, 13).getValue()) {     // column M: 'Repeat' = the same person sent a second attempt of the same test on the same day
    sh.getRange(1, 13).setValue(HEADERS[12]).setFontWeight('bold');
  }
  if (!sh.getRange(1, 12).getValue()) sh.getRange(1, 12).setValue(HEADERS[11]).setFontWeight('bold');
  return sh;
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); }
  catch (err) { return ContentService.createTextOutput('error: ' + err); }
  if (d.action === 'liveAnswer') return liveAnswer_(d);   // no lock: each participant writes only their own cache entry
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);               // many participants may finish at the same moment
  try {
    if (d.action === 'saveQuestions')  return saveQuestions_(d);
    if (d.action === 'resetQuestions') return resetQuestions_(d);
    if (d.action === 'saveConfig')     return saveConfig_(d);
    if (d.action === 'testCtl')        return testCtl_(d);
    if (d.action === 'testJoin')       return testJoin_(d);      // a participant registers in the waiting room (name shows on the host screen)       // the host of a test starts / closes its normal (self-paced) test
    if (d.action === 'liveStart')      return liveStart_(d);
    if (d.action === 'liveCtl')        return liveCtl_(d);
    if (d.action === 'liveJoin')       return liveJoin_(d);
    const sh = getSheet_();
    const id = String(d.id || '');
    const last = sh.getLastRow();
    if (id && last > 1) {             // same attempt sent twice (offline retry) -> ignore
      const ids = sh.getRange(2, 11, last - 1, 1).getValues().flat().map(String);
      if (ids.indexOf(id) !== -1) return ContentService.createTextOutput('ok (duplicate ignored)');
    }
    const test = LV_PREFIX[d.g] ? d.g : '';
    let repeat = '';
    if (last > 1 && test && !/^Live /.test(String(d.set))) {          // same name + facility, same test, same day, already has a first attempt -> this one is a repeat
      const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
      const tz = Session.getScriptTimeZone(), today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
      const nm = norm(d.name), fc = norm(d.facility);
      const all = sh.getRange(2, 1, last - 1, 13).getValues();
      for (let i = 0; i < all.length; i++) {
        const v = all[i];
        if (String(v[11]) !== test || String(v[12]) === 'Repeat' || norm(v[1]) !== nm || norm(v[3]) !== fc) continue;
        const t = v[0] instanceof Date ? v[0] : new Date(v[0]);
        if (!isNaN(t) && Utilities.formatDate(t, tz, 'yyyy-MM-dd') === today) { repeat = 'Repeat'; break; }
      }
    }
    sh.appendRow([new Date(), d.name, d.designation, d.facility, d.set,
                  d.mcq, d.fib, d.total, d.max, d.submitted, id, test, repeat]);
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
  if (p.action === 'live')      return livePoll_(p);
  if (p.action === 'livehost')  return liveHost_(p);
  if (p.action === 'livefind')  return liveFind_(p);
  if (p.action === 'testgate')  return testGate_(p);
  if (p.action === 'testgates') return testGates_();
  if (p.action === 'testhost')  return testHost_(p);
  if (p.action === 'hostlogin') return hostLogin_(p);
  if (p.action !== 'results' && p.action !== 'review')
    return ContentService.createTextOutput('Kayakalp result collector is running.');

  if (ADMIN_PIN === 'CHANGE-ME' && SUPER_PIN === 'CHANGE-ME') return json_({ ok: false, error: 'Admin PINs are not set in the script.' });

  const bad = checkPin_(p.pin);
  if (bad) return json_({ ok: false, error: bad });
  const role = roleOf_(p.pin), only = role === 'admin' ? 'ky' : role === 'admin_ot' ? 'ot' : role === 'admin_nq' ? 'nq' : '';

  const sh = getSheet_();
  const n = sh.getLastRow() - 1;
  const vals = n > 0 ? sh.getRange(2, 1, n, 13).getValues() : [];
  const mine = only ? vals.filter(v => testOf_(v) === only || (only === 'ky' && testOf_(v) === '')) : vals;   // older 'Mixed' papers (no test recorded) count as Kayakalp
  if (p.action === 'review') {
    if (only && !mine.some(v => String(v[10]) === String(p.id))) return json_({ ok: false, error: 'This PIN cannot open that attempt.' });
    return json_(reviewFor_(p.id));
  }
  const rows = mine.map(v => ({
    received: v[0] instanceof Date ? v[0].toISOString() : String(v[0]),
    name: v[1], designation: v[2], facility: v[3], set: v[4],
    mcq: v[5], fib: v[6], total: v[7], max: v[8], submitted: String(v[9]), id: String(v[10] || ''), dup: String(v[12]) === 'Repeat'
  }));
  return json_({ ok: true, role: only ? 'admin' : role, g: only, rows: rows });
}

/* ---------- PIN check (shared; 5 wrong tries lock for 10 minutes) ---------- */
function roleOf_(pin) {
  pin = String(pin || '');
  if (SUPER_PIN !== 'CHANGE-ME' && pin === String(SUPER_PIN)) return 'super';
  if (ADMIN_PIN !== 'CHANGE-ME' && pin === String(ADMIN_PIN)) return 'admin';
  if (ADMIN_PIN_OT !== 'CHANGE-ME' && pin === String(ADMIN_PIN_OT)) return 'admin_ot';
  if (ADMIN_PIN_NQ !== 'CHANGE-ME' && pin === String(ADMIN_PIN_NQ)) return 'admin_nq';
  return '';
}

/* which test a Results row belongs to: the Test column; older rows without it go by the group of their set */
function testOf_(v) {
  if (v[11]) return String(v[11]);
  const set = String(v[4]).replace(/^Live /, '').replace(/ \d+-\d+$/, '');
  if (set === 'Mixed') return '';                  // older mixed papers do not say which test
  let c = {};
  try { c = JSON.parse(PropertiesService.getScriptProperties().getProperty('examcfg') || '{}'); } catch (e) {}
  return (c.groups && c.groups[set]) || (set === 'G' ? 'ot' : 'ky');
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
  if (!ks.length || ks.length > 100) return 'Use 1 to 100 sets.';
  for (const k of ks) {
    const v = sets[k];
    if (!String(k).trim() || String(k).length > 12) return 'Set names must be 1-12 characters.';
    if (!v || !Array.isArray(v.mcq) || !Array.isArray(v.fib)) return 'Set ' + k + ' is not valid.';
    const total = v.mcq.length + v.fib.length;
    if (total < 1 || total > 250)                         // a set can have 1-250 questions (any MCQ / fill-in mix)
      return 'Set ' + k + ' has ' + total + ' questions (' + v.mcq.length + ' MCQ + ' + v.fib.length + ' fill-in-the-blank) - a set can have 1 to 250.';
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

function cleanRev_(rev) {
  const cut = (v, n) => String(v == null ? '' : v).slice(0, n);
  const per = Math.floor(44000 / rev.length) - 30;            // character budget per question so the JSON fits one cell (limit 50,000)
  const qLen = Math.min(300, Math.floor(per * 0.5)), aLen = Math.min(160, Math.floor(per * 0.25));
  return rev.map(r => [cut(r[0], qLen), cut(r[1], aLen), cut(r[2], aLen), ['o', 'x'].indexOf(r[3]) >= 0 ? r[3] : '-']);
}

function answersSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(A_SHEET);
  if (!sh) {
    sh = ss.insertSheet(A_SHEET);
    sh.appendRow(['Attempt ID', 'Review (JSON)']);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, 2).setFontWeight('bold');
  }
  return sh;
}

function saveReview_(id, rev) {
  if (rev.length > 100) return;
  answersSheet_().appendRow([id, JSON.stringify(cleanRev_(rev))]);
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

// set name -> 'ky' (Kayakalp Assessor Exam) | 'ot' (Other Training) | 'nq' (NQAS OSCE) | 'none' (not used)
function cleanGroups_(g) {
  const o = {};
  if (g && typeof g === 'object') Object.keys(g).slice(0, 150).forEach(function (k) {
    if (String(k).length <= 12 && ['ky', 'ot', 'nq', 'none'].indexOf(g[k]) >= 0) o[k] = g[k];
  });
  return o;
}

// exam style of each group: {ky:{mode,set}, ot:{mode,set}, nq:{mode,set}}
function cleanModes_(m) {
  const o = {};
  ['ky', 'ot', 'nq'].forEach(function (id) {
    const x = m && m[id];
    if (x && ['random', 'set', 'pool'].indexOf(x.mode) >= 0) {
      const s = x.mode === 'set' ? String(x.set || '').trim().slice(0, 12) : '';
      if (x.mode !== 'set' || s) {
        const e = { mode: x.mode, set: s }, sc = Math.round(Number(x.secs));
        if (sc >= 5 && sc <= 600) e.secs = sc;          // seconds per question of this group (empty = the app's default)
        o[id] = e;
      }
    }
  });
  return o;
}

/* =====================================================================
   NORMAL TEST, HOST-CONTROLLED (gate per test). State in Script Properties 'testgate_<g>' (cache copy 'tg_<g>', '0' = no gate).
   state: 'wait' (waiting room) | 'open' (until closesAt) | 'closed'. An open gate whose time has passed is reported as closed.
   Phones check the gate when a person opens / starts the test and cap their paper at closesAt; the script only reports the state.
   ===================================================================== */
function tgRead_(g) {
  const c = CacheService.getScriptCache(), hit = c.get('tg_' + g);
  if (hit === '0') return null;
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  let o = null;
  try { o = JSON.parse(PropertiesService.getScriptProperties().getProperty('testgate_' + g) || 'null'); } catch (e) {}
  c.put('tg_' + g, o ? JSON.stringify(o) : '0', 21600);
  return o;
}
function tgWrite_(g, o) {
  const p = PropertiesService.getScriptProperties(), c = CacheService.getScriptCache();
  if (o) { p.setProperty('testgate_' + g, JSON.stringify(o)); c.put('tg_' + g, JSON.stringify(o), 21600); }
  else { p.deleteProperty('testgate_' + g); c.put('tg_' + g, '0', 21600); }
}
function tgView_(g) {                               // what everybody may know about the gate
  const o = tgRead_(g), now = Date.now();
  if (!o) return { ok: true, gate: false, free: false, now: now };             // no gate = locked for participants
  if (o.state === 'free') return { ok: true, gate: false, free: true, now: now };  // host opened it for everyone
  let st = o.state;
  if (st === 'open' && now >= o.closesAt) st = 'closed';
  return { ok: true, gate: true, state: st, id: o.id, from: o.waitId || '', mins: o.mins, openedAt: o.openedAt || 0, closesAt: o.closesAt || 0, now: now, name: LV_NAMES[g] };
}
function testGates_() {                             // public: the three gates + which tests have a live session waiting/running, in one call (home-screen padlocks)
  const gates = {}, live = {};
  for (const g in LV_PREFIX) {
    gates[g] = tgView_(g);
    const m = lvGet_(lvKey_('meta', g));
    live[g] = !!m && m.phase !== 'ended';
  }
  return json_({ ok: true, now: Date.now(), gates: gates, live: live });
}
function testGate_(p) {                             // public
  const g = String(p.g || '');
  if (!LV_PREFIX[g]) return json_({ ok: false, error: 'Unknown test.' });
  const out = tgView_(g);
  if (p.pid && out.gate && out.state === 'wait') {   // lets a phone notice that the host removed it from the waiting list
    const rs = tjRoster_(g);
    out.me = !!(rs && rs.wid === out.id && rs.list.some(x => x[0] === safePid_(p.pid)));   // same clean-up as when the phone joined (letters/digits, max 24)
  }
  return json_(out);
}
function tgRows_(g, since) {                        // normal-test result rows of this test that arrived since the gate opened (last 600 rows)
  if (!since) return [];
  const sh = getSheet_(), last = sh.getLastRow();
  if (last < 2) return [];
  const first = Math.max(2, last - 599), n = last - first + 1;
  const vals = sh.getRange(first, 1, n, 13).getValues().filter(v => String(v[12]) !== 'Repeat');   // a repeat attempt does not count twice
  let cfg = {}; try { cfg = JSON.parse(PropertiesService.getScriptProperties().getProperty('examcfg') || '{}'); } catch (e) {}
  return vals.filter(v => {
    const t = v[0] instanceof Date ? v[0].getTime() : new Date(v[0]).getTime();
    if (!(t >= since) || /^Live /.test(String(v[4]))) return false;
    const tt = v[11] ? String(v[11]) : (String(v[4]) === 'Mixed' ? 'ky' : ((cfg.groups && cfg.groups[String(v[4])]) || (String(v[4]) === 'G' ? 'ot' : 'ky')));
    return tt === g;
  });
}
function tgSubmitted_(g, since) { return tgRows_(g, since).length; }
/* results summary for the HOST screen of a closed normal test: top 10 with names + every score (the phone works out average and pass / not passed) */
function tgResults_(g, since) {
  const list = tgRows_(g, since).map(v => ({ n: String(v[1] || ''), f: String(v[3] || ''), t: Number(v[7]) || 0, m: Number(v[8]) || 0 }));
  list.sort((x, y) => y.t - x.t || x.n.localeCompare(y.n));
  let rk = 0, prev = null;
  list.forEach((r, i) => { if (!prev || prev.t !== r.t) rk = i + 1; r.r = rk; prev = r; });
  return { top: list.slice(0, 10).map(r => [r.n, r.f, r.t, r.m, r.r]), scores: list.map(r => [r.t, r.m]) };
}
function testHost_(p) {                             // host screen
  const g = String(p.g || '');
  const bad = checkLivePin_(p.pin, g);
  if (bad) return json_({ ok: false, error: bad });
  const out = tgView_(g);
  out.submitted = out.gate ? tgSubmitted_(g, out.openedAt) : 0;
  const rs = tjRoster_(g);
  const wid = out.state === 'wait' ? out.id : (out.from || '');
  const rl = (out.gate && rs && wid && rs.wid === wid) ? rs.list : [];
  out.joined = rl.length;
  out.names = rl.map(x => [x[1], x[3], x[0]]);               // host only: [name, facility] in the order people joined
  if (out.gate && out.state === 'closed' && out.openedAt) out.results = tgResults_(g, out.openedAt);   // host only: top 10, scores
  return json_(out);
}
/* waiting-room roster of a normal test: cache 'tj_<g>' = { wid: id of the waiting room, list: [[pid, name, designation, facility, time], ...] } */
function tjRoster_(g) {
  const v = CacheService.getScriptCache().get('tj_' + g);
  if (!v) return null;
  try { return JSON.parse(v); } catch (e) { return null; }
}
function testJoin_(d) {                             // POST, runs under the script lock
  const g = String(d.g || '');
  if (!LV_PREFIX[g]) return json_({ ok: false, error: 'Unknown test.' });
  const o = tgRead_(g);
  if (!o || o.state !== 'wait') return json_({ ok: false, error: 'notwait' });      // waiting room is not open (any more)
  const pid = safePid_(d.pid), name = lvCut_(d.name, 60);
  if (!pid || !name) return json_({ ok: false, error: 'Name needed.' });
  let rs = tjRoster_(g);
  if (!rs || rs.wid !== o.id) rs = { wid: o.id, list: [] };
  const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
  if (rs.list.some(x => x[0] !== pid && norm(x[1]) === norm(name) && norm(x[3]) === norm(d.facility)))      // one entry per person
    return json_({ ok: false, error: 'This name and facility have already joined from another phone. If that is you, please use that phone, or ask the host to remove the other entry.' });
  const row = [pid, name, lvCut_(d.designation, 60), lvCut_(d.facility, 80), Date.now()];
  const i = rs.list.findIndex(x => x[0] === pid);
  if (i >= 0) rs.list[i] = row; else if (rs.list.length < 400) rs.list.push(row);
  CacheService.getScriptCache().put('tj_' + g, JSON.stringify(rs), 21600);
  return json_({ ok: true, wid: o.id, joined: rs.list.length });
}
function testCtl_(d) {                              // POST, runs under the script lock
  const g = String(d.g || '');
  const bad = checkLivePin_(d.pin, g);
  if (bad) return json_({ ok: false, error: bad });
  const op = String(d.op || ''), now = Date.now();
  if (op === 'kick') {                                  // host removes one person from the waiting list (that phone is asked to join again)
    const rs = tjRoster_(g);
    if (rs) {
      rs.list = rs.list.filter(x => x[0] !== String(d.pid || ''));
      CacheService.getScriptCache().put('tj_' + g, JSON.stringify(rs), 21600);
    }
    return json_({ ok: true });
  }
  const mins = Math.max(1, Math.min(600, parseInt(d.mins, 10) || 30));
  let o = tgRead_(g);
  if (op === 'prepare') {
    // a test whose time ran out is still stored as 'open' (it only shows as closed), so that counts as closed too
    if (!o || o.state === 'closed' || o.state === 'free' || (o.state === 'open' && now >= o.closesAt)) o = { state: 'wait', id: String(now), mins: mins, openedAt: 0, closesAt: 0 };
  } else if (op === 'start') {
    o = { state: 'open', id: String(now), waitId: (o && o.state === 'wait') ? o.id : '', mins: mins, openedAt: now, closesAt: now + mins * 60000 };   // waitId: people who joined the waiting room go straight to the questions
  } else if (op === 'close') {
    if (!o) return json_({ ok: false, error: 'There is no host-controlled test to close.' });
    if (o.state === 'open') { o.state = 'closed'; o.closesAt = Math.min(o.closesAt, now); }
  } else if (op === 'extend') {
    if (!o || o.state !== 'open' || now >= o.closesAt) return json_({ ok: false, error: 'The test is not open, so time cannot be added. Start it again.' });
    o.closesAt += mins * 60000; o.mins += mins;
  } else if (op === 'release') {
    o = { state: 'free', id: String(now) };           // open for everyone, no time limit
  } else if (op === 'lock') {
    o = null;                                         // back to locked
  } else return json_({ ok: false, error: 'Unknown action.' });
  tgWrite_(g, o);
  return json_(tgView_(g));
}

/* =====================================================================
   LIVE SESSION (Slido-style). Host taps Next -> everyone sees the same question together.
   One session per test group (ky / ot / nq), so the three tests can be live at the same time.
   State lives in the script cache (6 hours), keys end in the group: lv_meta_ky, lv_q_ky, lv_ids_ky, lv_std_ky,
   and lv_p_ky_<id> (one entry per participant, so answers need no lock).
   When a session ends, results are written to the "Results" and "Answers" tabs.
   ===================================================================== */
const LV_TTL = 21600;
const LV_PREFIX = { ky: '1', ot: '2', nq: '3' };
const LV_NAMES = { ky: 'Kayakalp Assessor Exam', ot: 'Other Training', nq: 'NQAS OSCE' };
const lvc_ = () => CacheService.getScriptCache();
function lvGet_(k) { const v = lvc_().get(k); if (!v) return null; try { return JSON.parse(v); } catch (e) { return null; } }
function lvPut_(k, o) { lvc_().put(k, JSON.stringify(o), LV_TTL); }
const safePid_ = s => String(s || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
const lvCut_ = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const lvKey_ = (n, g) => 'lv_' + n + '_' + g;
const lvPk_ = (g, pid) => 'lv_p_' + g + '_' + pid;
function groupOfCode_(code) {                       // first digit of the 4-digit code says which test it belongs to
  code = String(code || '');
  if (!/^\d{4}$/.test(code)) return '';
  for (const g in LV_PREFIX) if (LV_PREFIX[g] === code.charAt(0)) return g;
  return '';
}

/* ---- host PINs: one per test; Super admin may run any test ---- */
function hostGroup_(pin) {
  pin = String(pin || '');
  const m = { ky: HOST_PIN_KY, ot: HOST_PIN_OT, nq: HOST_PIN_NQ };
  for (const g in m) if (m[g] !== 'CHANGE-ME' && pin === String(m[g])) return g;
  return '';
}
function checkLivePin_(pin, g) {
  if (!LV_PREFIX[g]) return 'Unknown test.';
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('pinfails') || 0);
  if (fails >= 5) return 'Too many wrong PINs. Try again after 10 minutes.';
  const hg = hostGroup_(pin), role = roleOf_(pin);
  if (role === 'super' || (hg && hg === g)) { cache.remove('pinfails'); return ''; }
  if (hg) return 'This PIN hosts ' + LV_NAMES[hg] + ', not ' + LV_NAMES[g] + '.';
  if (role.indexOf('admin') === 0) return 'The view-only Admin PIN cannot run live sessions.';
  cache.put('pinfails', String(fails + 1), 600);
  return 'Wrong PIN.';
}
function hostLogin_(p) {
  const cache = CacheService.getScriptCache();
  const fails = Number(cache.get('pinfails') || 0);
  if (fails >= 5) return json_({ ok: false, error: 'Too many wrong PINs. Try again after 10 minutes.' });
  const hg = hostGroup_(p.pin), role = roleOf_(p.pin);
  if (role === 'super') { cache.remove('pinfails'); return json_({ ok: true, role: 'super' }); }
  if (hg) { cache.remove('pinfails'); return json_({ ok: true, role: 'host', g: hg, name: LV_NAMES[hg] }); }
  if (role.indexOf('admin') === 0) return json_({ ok: false, error: 'The view-only Admin PIN cannot run live sessions.' });
  cache.put('pinfails', String(fails + 1), 600);
  return json_({ ok: false, error: 'Wrong PIN.' });
}

function liveStart_(d) {
  const g = String(d.g || '');
  const bad = checkLivePin_(d.pin, g);
  if (bad) return json_({ ok: false, error: bad });
  const qs = (Array.isArray(d.qs) ? d.qs : []).map(m => ({ q: lvCut_(m && m.q, 500), o: ((m && m.o) || []).map(x => lvCut_(x, 200)), a: Number(m && m.a) }));
  if (qs.length < 1 || qs.length > 100) return json_({ ok: false, error: 'A live session needs 1 to 100 multiple-choice questions.' });
  for (const m of qs)
    if (!m.q || m.o.length !== 4 || m.o.some(x => !x) || !(m.a >= 0 && m.a <= 3 && m.a % 1 === 0))
      return json_({ ok: false, error: 'This set has an incomplete multiple-choice question.' });
  const pubJson = JSON.stringify(qs.map(m => ({ q: m.q, o: m.o })));
  if (Utilities.newBlob(pubJson).getBytes().length > 95000) return json_({ ok: false, error: 'This set is too long for a live session (over 95 KB). Use a shorter set.' });
  const old = lvGet_(lvKey_('ids', g)) || [];
  for (let i = 0; i < old.length; i += 100) lvc_().removeAll(old.slice(i, i + 100).map(x => lvPk_(g, x)));
  const o = d.opts || {};
  const code = LV_PREFIX[g] + String(100 + Math.floor(Math.random() * 900));
  const meta = { id: String(Date.now()), code: code, g: g, set: lvCut_(d.set, 24), n: qs.length,
    key: qs.map(m => m.a).join(''), opts: { c: !!o.c, k: !!o.k, b: true },
    secs: Math.max(0, Math.min(600, parseInt(d.secs, 10) || 0)),
    auto: false, gap: Math.max(0, Math.min(30, parseInt(d.gap, 10) || 0)), lb: false, closedAt: 0,
    phase: 'lobby', qi: -1, openedAt: 0, ver: 1, counts: null, cor: null, cq: null, board: [], total: 0 };
  meta.auto = !!d.auto && meta.secs > 0;            // auto-advance needs a time limit
  lvc_().put(lvKey_('q', g), pubJson, LV_TTL);
  lvPut_(lvKey_('meta', g), meta);
  lvPut_(lvKey_('ids', g), []);
  lvc_().remove(lvKey_('std', g));
  return json_({ ok: true, code: code });
}

function liveFind_(p) {                              // public: is a session of this test waiting or running? (used by the permanent QR)
  const g = String(p.g || '');
  if (!LV_PREFIX[g]) return json_({ ok: false, error: 'Unknown test.' });
  const meta = lvGet_(lvKey_('meta', g));
  if (!meta || meta.phase === 'ended') return json_({ ok: true, active: false, name: LV_NAMES[g] });
  return json_({ ok: true, active: true, code: meta.code, set: meta.set, phase: meta.phase, name: LV_NAMES[g] });
}

function liveJoin_(d) {
  const g = groupOfCode_(d.code);
  const meta = g ? lvGet_(lvKey_('meta', g)) : null;
  if (!meta || meta.code !== String(d.code || '')) return json_({ ok: false, error: 'nosession' });
  if (meta.phase === 'ended') return json_({ ok: false, error: 'ended' });
  const pid = safePid_(d.pid);
  if (pid.length < 8) return json_({ ok: false, error: 'Bad participant id.' });
  const name = lvCut_(d.name, 60);
  if (!name) return json_({ ok: false, error: 'Enter your name.' });
  const raw = lvc_().get(lvPk_(g, pid));
  let p = null;
  if (raw) { try { p = JSON.parse(raw); } catch (e) { p = null; } }
  if (!p) {
    const ids = lvGet_(lvKey_('ids', g)) || [];
    if (ids.indexOf(pid) < 0) {
      if (ids.length >= 300) return json_({ ok: false, error: 'This session is full (300 participants).' });
      ids.push(pid);
      lvPut_(lvKey_('ids', g), ids);
    }
    p = { a: new Array(meta.n + 1).join('-'), tm: 0 };
  }
  p.n = name; p.d = lvCut_(d.designation, 60); p.f = lvCut_(d.facility, 80);
  lvPut_(lvPk_(g, pid), p);
  return json_({ ok: true });
}

function liveAnswer_(d) {
  const g = groupOfCode_(d.code);
  const meta = g ? lvGet_(lvKey_('meta', g)) : null;
  if (!meta || meta.code !== String(d.code || '')) return json_({ ok: false, error: 'nosession' });
  const qi = Number(d.qi), ch = Number(d.choice), now = Date.now();
  if (meta.paused && qi === meta.qi) return json_({ ok: false, error: 'paused' });
  if (meta.phase !== 'open' || qi !== meta.qi) return json_({ ok: false, error: 'closed' });
  if (meta.secs > 0 && now > meta.openedAt + meta.secs * 1000 + 2500) return json_({ ok: false, error: 'closed' });
  if (!(ch >= 0 && ch <= 3 && ch % 1 === 0)) return json_({ ok: false, error: 'Bad choice.' });
  const k = lvPk_(g, safePid_(d.pid));
  const raw = lvc_().get(k);
  if (!raw) return json_({ ok: false, error: 'join' });
  let p; try { p = JSON.parse(raw); } catch (e) { return json_({ ok: false, error: 'join' }); }
  p.tq = Array.isArray(p.tq) ? p.tq : [];                                           // ms taken by the final answer, only when it is correct
  p.tq[qi] = String(ch) === meta.key.charAt(qi) ? Math.max(0, now - meta.openedAt) : 0;
  p.tm = p.tq.reduce((s, x) => s + (x || 0), 0);                                   // answer time breaks ties between equal scores
  p.a = p.a.substr(0, qi) + ch + p.a.substr(qi + 1);                               // participants may change the answer until the timer ends
  lvPut_(k, p);
  return json_({ ok: true, a: ch });
}

// everyone who joined, ranked: score, then total time of the correct answers, then name
function lvStand_(meta, upto) {                   // upto: count only the first N questions (default all)
  const last = upto == null ? meta.n : upto;
  const g = meta.g;
  const ids = lvGet_(lvKey_('ids', g)) || [];
  let raw = {};
  for (let i = 0; i < ids.length; i += 100) {
    const part = lvc_().getAll(ids.slice(i, i + 100).map(x => lvPk_(g, x)));
    Object.keys(part).forEach(k => raw[k] = part[k]);
  }
  const rows = [];
  ids.forEach(id => {
    const r = raw[lvPk_(g, id)]; if (!r) return;
    let p; try { p = JSON.parse(r); } catch (e) { return; }
    let s = 0;
    for (let i = 0; i < last; i++) if (p.a.charAt(i) === meta.key.charAt(i)) s++;
    const tm = upto == null ? (p.tm || 0) : (p.tq || []).slice(0, last).reduce((t, x) => t + (x || 0), 0);
    rows.push({ id: id, n: p.n, d: p.d, f: p.f, a: p.a, s: s, tm: tm });
  });
  rows.sort((x, y) => y.s - x.s || x.tm - y.tm || String(x.n).localeCompare(String(y.n)));
  let rk = 0, prev = null;
  rows.forEach((r, i) => { if (!prev || prev.s !== r.s || prev.tm !== r.tm) rk = i + 1; r.r = rk; prev = r; });
  return rows;
}

// names of everyone who has joined, in joining order (for the HOST screen only): [[name, facility], ...]
function lvNames_(g) {
  const ids = lvGet_(lvKey_('ids', g)) || [];
  const out = [];
  for (let i = 0; i < ids.length; i += 100) {
    const part = lvc_().getAll(ids.slice(i, i + 100).map(x => lvPk_(g, x)));
    ids.slice(i, i + 100).forEach(id => {
      const r = part[lvPk_(g, id)]; if (!r) return;
      try { const p = JSON.parse(r); out.push([String(p.n || ''), String(p.f || '')]); } catch (e) {}
    });
  }
  return out;
}

function lvRank_(meta, rows) {
  meta.total = rows.length;
  meta.board = rows.slice(0, 5).map(r => [r.n, r.f, r.s, r.r]);
  const std = {};
  rows.forEach(r => std[r.id] = [r.r, r.s]);
  lvPut_(lvKey_('std', meta.g), std);
}

function lvUnpause_(meta) { if (meta.paused) { meta.paused = false; meta.lb = false; } }

function lvClose_(meta) {                 // lock the question, count the options, rank everybody
  if (meta.phase !== 'open') return;
  lvUnpause_(meta);
  const rows = lvStand_(meta), counts = [0, 0, 0, 0];
  rows.forEach(r => { const c = r.a.charAt(meta.qi); if (c !== '-') counts[Number(c)]++; });
  meta.counts = counts;
  meta.cor = Number(meta.key.charAt(meta.qi));
  meta.phase = 'closed';
  meta.closedAt = Date.now();
  lvRank_(meta, rows);
}

function lvOpen_(meta) {                  // open the next question
  const qs = lvGet_(lvKey_('q', meta.g)) || [];
  lvUnpause_(meta);
  meta.qi++;
  meta.cq = qs[meta.qi];
  meta.phase = 'open';
  meta.openedAt = Date.now();
  meta.counts = null; meta.cor = null;
}

/* Auto-advance. lvDue_ says whether the timer of the open question has run out, or (auto mode) the reveal gap has passed.
   lvStep_ does the move (caller holds the lock); lvAuto_ is what every poll calls. The last question stays closed until the host taps Finish. */
function lvDue_(m) {
  if (!m || m.paused || !(m.secs > 0)) return false;
  const now = Date.now();
  if (m.phase === 'open') return now >= m.openedAt + m.secs * 1000 + 1500;      // 1.5 s grace for answers sent at the last moment
  return m.phase === 'closed' && !!m.auto && m.qi + 1 < m.n && now >= (m.closedAt || 0) + (m.gap || 0) * 1000;
}
function lvStep_(meta) {
  let moved = false;
  if (lvDue_(meta) && meta.phase === 'open') { lvClose_(meta); moved = true; }
  if (lvDue_(meta) && meta.phase === 'closed') { lvOpen_(meta); moved = true; }
  if (moved) meta.ver++;
  return moved;
}
function lvAuto_(g) {
  let meta = lvGet_(lvKey_('meta', g));
  if (!lvDue_(meta)) return meta;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(4000)) return meta;
  try {
    meta = lvGet_(lvKey_('meta', g));
    if (meta && lvStep_(meta)) lvPut_(lvKey_('meta', g), meta);
  } finally { lock.releaseLock(); }
  return meta;
}

function lvFinish_(meta, save) {
  if (meta.phase === 'open') lvClose_(meta);
  const rows = lvStand_(meta);
  lvRank_(meta, rows);
  meta.phase = 'ended';
  meta.paused = false;
  if (save && rows.length) {
    const qs = lvGet_(lvKey_('q', meta.g)) || [];
    const when = new Date(), iso = when.toISOString();
    const out = rows.map(r => [when, r.n, r.d, r.f, 'Live ' + meta.set, r.s, 0, r.s, meta.n, iso, 'live-' + meta.id + '-' + r.id, meta.g]);
    const sh = getSheet_();
    sh.getRange(sh.getLastRow() + 1, 1, out.length, 12).setValues(out);
    const ash = answersSheet_();
    const rv = rows.map(r => ['live-' + meta.id + '-' + r.id, JSON.stringify(cleanRev_(qs.map((q, i) => {
      const c = r.a.charAt(i);
      return [q.q, c === '-' ? '' : q.o[Number(c)], q.o[Number(meta.key.charAt(i))], c === '-' ? '-' : (c === meta.key.charAt(i) ? 'o' : 'x')];
    })))]);
    ash.getRange(ash.getLastRow() + 1, 1, rv.length, 2).setValues(rv);
  }
}

function liveCtl_(d) {
  const g = String(d.g || '');
  const bad = checkLivePin_(d.pin, g);
  if (bad) return json_({ ok: false, error: bad });
  const meta = lvGet_(lvKey_('meta', g));
  if (!meta) return json_({ ok: false, error: 'No live session is running.' });
  const op = String(d.op || '');
  lvStep_(meta);                                   // apply any auto-advance that is already due, so the host's tap acts on the current state
  if (meta.phase === 'ended') return json_({ ok: false, error: 'This session has already ended.' });
  if ((op === 'close' || op === 'next') && d.qi != null && Number(d.qi) !== meta.qi) {   // stale tap: auto-advance already moved on
    lvPut_(lvKey_('meta', g), meta);
    return json_({ ok: true, phase: meta.phase, qi: meta.qi, lb: !!meta.lb, stale: true });
  }
  if (op === 'close') {
    lvClose_(meta);
  } else if (op === 'next') {
    if (meta.phase === 'open') lvClose_(meta);
    if (meta.qi + 1 >= meta.n) lvFinish_(meta, true);
    else lvOpen_(meta);
  } else if (op === 'pause') {                      // freeze the timer / auto-advance (no leaderboard is shown while the quiz is running)
    if (meta.phase !== 'open' && meta.phase !== 'closed') return json_({ ok: false, error: 'Nothing to pause yet.' });
    if (!meta.paused) { meta.paused = true; meta.pausedAt = Date.now(); meta.lb = false; }
  } else if (op === 'resume') {
    if (meta.paused) {
      const held = Date.now() - meta.pausedAt;
      if (meta.phase === 'open') meta.openedAt += held; else meta.closedAt += held;
      lvUnpause_(meta);
    }
  } else if (op === 'end' || op === 'discard') {
    lvFinish_(meta, op === 'end');
  } else return json_({ ok: false, error: 'Unknown action.' });
  meta.ver++;
  lvPut_(lvKey_('meta', g), meta);
  return json_({ ok: true, phase: meta.phase, qi: meta.qi, lb: !!meta.lb });
}

function livePoll_(p) {
  const g = groupOfCode_(p.code);
  const meta = g ? lvAuto_(g) : null;
  if (!meta || meta.code !== String(p.code || '')) return json_({ ok: false, error: 'nosession' });
  const pid = safePid_(p.pid);
  const raw = pid ? lvc_().get(lvPk_(g, pid)) : null;
  const out = { ok: true, sid: meta.id, ver: meta.ver, phase: meta.phase, qi: meta.qi, n: meta.n, set: meta.set,
                secs: meta.secs, openedAt: meta.openedAt, now: Date.now(), opts: meta.opts, auto: !!meta.auto,
                paused: !!meta.paused, pausedAt: meta.pausedAt || 0 };
  if (meta.phase === 'lobby') out.joined = (lvGet_(lvKey_('ids', g)) || []).length;
  let me = null;
  if (raw) { try { me = JSON.parse(raw); } catch (e) { me = null; } }
  if (!me) { out.unjoined = true; return json_(out); }
  if (meta.qi >= 0 && (meta.phase === 'open' || meta.phase === 'closed')) out.q = meta.cq;
  const c = meta.qi >= 0 ? me.a.charAt(meta.qi) : '-';
  out.me = { a: c === '-' ? -1 : Number(c) };
  if (meta.phase === 'closed') {
    if (meta.opts.c) out.cor = meta.cor;
    if (meta.opts.k) out.counts = meta.counts;
  }
  // no leaderboard and no rank for participants - the top 5 is for the host only
  if (meta.phase === 'ended') {
    let score = 0;
    for (let i = 0; i < meta.n; i++) if (me.a.charAt(i) === meta.key.charAt(i)) score++;
    const qs = lvGet_(lvKey_('q', g)) || [];
    out.fin = { score: score, n: meta.n, total: meta.total,
      rev: qs.map((q, i) => { const a = me.a.charAt(i);
        return [q.q, a === '-' ? '' : q.o[Number(a)], q.o[Number(meta.key.charAt(i))], a === '-' ? '-' : (a === meta.key.charAt(i) ? 'o' : 'x')]; }) };
  }
  return json_(out);
}

function liveHost_(p) {
  const g = String(p.g || '');
  const bad = checkLivePin_(p.pin, g);
  if (bad) return json_({ ok: false, error: bad });
  const meta = lvAuto_(g);
  if (!meta) return json_({ ok: true, active: false });
  const ids = lvGet_(lvKey_('ids', g)) || [];
  const done = meta.qi + 1 >= meta.n && (meta.phase === 'closed' || meta.phase === 'ended');   // every question has been asked and closed
  const out = { ok: true, active: true, sid: meta.id, code: meta.code, g: g, set: meta.set, n: meta.n, qi: meta.qi, phase: meta.phase,
                secs: meta.secs, openedAt: meta.openedAt, now: Date.now(), opts: meta.opts, ver: meta.ver,
                joined: ids.length, names: lvNames_(g), board: done ? meta.board : [], done: done, total: meta.total, lb: false, auto: !!meta.auto, paused: !!meta.paused, pausedAt: meta.pausedAt || 0, gap: meta.gap || 0, closedAt: meta.closedAt || 0 };
  if (meta.qi >= 0) out.q = meta.cq;
  if (meta.phase === 'open') {
    const rows = lvStand_(meta), counts = [0, 0, 0, 0];
    let ans = 0;
    rows.forEach(r => { const c = r.a.charAt(meta.qi); if (c !== '-') { counts[Number(c)]++; ans++; } });
    out.counts = counts; out.answered = ans;
  } else if (meta.phase === 'closed' || meta.phase === 'ended') {
    out.counts = meta.counts; out.cor = meta.cor;
    out.answered = meta.counts ? meta.counts.reduce((a, b) => a + b, 0) : 0;
  }
  return json_(out);
}
