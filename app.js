/* Word Legends – Vokabeltrainer
   Vanilla JS, keine Abhängigkeiten. Fortschritt liegt in localStorage.
   Lernmodell: Leitner-Karteikasten als Kartenstufen 1–6 ("Legendär"). */
(() => {
'use strict';

// ================================================================
// Konstanten
// ================================================================
const STORE_KEY = 'wordlegends.v1';
const INTERVALS = [0, 1, 2, 4, 7, 14, 30];   // Tage Pause nach Erreichen der Stufe
const LEGEND_INTERVAL = 60;                  // Legendär und wieder richtig → 60 Tage
const TIER_LABEL = ['Neu', 'Stufe 1', 'Stufe 2', 'Stufe 3', 'Stufe 4', 'Stufe 5', 'Legendär'];
const TIER_SHORT = ['Neu', '1', '2', '3', '4', '5', '👑'];
const XP = { type: 10, memo: 5, mc: 5, intro: 5, noTo: 8, hint: 4, typo: 3, levelUp: 5, combo: 10, mission: 20 };
const OLD_PER_DAY = 6;   // so viele Karten aus älteren Units werden pro Tag höchstens eingestreut
const TITLES = [[1, 'Rookie'], [4, 'Wortjäger'], [8, 'Vokabel-Profi'], [14, 'Sprach-Ninja'], [22, 'Word Legend']];
const VERSION = 'wl-v13';   // wie VERSION in sw.js – immer beide zusammen hochzählen (steht im Lagebericht und in der Sicherung)

// Gemeinsame Bausteine von Legends HQ (legends-status.js, legends-sync.js). Fehlen sie, z. B. nach einem halben
// Update ohne Netz, läuft die App wie bisher – nur ohne Plan-Karte und Eltern-Verbindung.
const STATUS = window.LegendsStatus || null;
const SYNC = window.LegendsSync || null;
if (SYNC) SYNC.configure({ app: 'wl' });

const $ = s => document.querySelector(s);
const app = $('#app');

// ================================================================
// Wörter vorbereiten
// ================================================================
const UNITS = window.UNITS || [];
const WORDS = [];
const BY_ID = Object.create(null);
const APART = Object.create(null);   // id → ids, die nicht am selben Tag neu kommen sollen
for (const unit of UNITS) {
  for (const w of unit.words) {
    w.unit = unit.id;
    prep(w);
    WORDS.push(w);
    BY_ID[w.id] = w;
  }
  for (const group of unit.apart || []) {
    for (const id of group) APART[id] = (APART[id] || []).concat(group.filter(x => x !== id));
  }
}

// Grammatik-Karten (grammar.js) laufen im selben Karteikasten wie die Vokabeln
const TOPICS = window.GRAMMAR || [];
const TOPIC = Object.create(null);
const GITEMS = [];
for (const t of TOPICS) {
  TOPIC[t.id] = t;
  t.items.forEach((it, i) => {
    it.kind = 'g';
    it.topic = t.id;
    it.unit = t.unit;
    it.seq = i;
    prepGram(it, t);
    GITEMS.push(it);
    BY_ID[it.id] = it;
  });
}
const CARDS = WORDS.concat(GITEMS);
const EXAM = window.EXAM || null;
// Grammatik-Themen der Schularbeit: ausdrücklich genannt (EXAM.topics), sonst alle Themen ihrer Units
const EXAM_TOPICS = new Set((EXAM ? EXAM.topics || TOPICS.filter(t => EXAM.units.includes(t.unit)).map(t => t.id) : []).filter(id => TOPIC[id]));
// Reihenfolge, in der die Grammatik-Themen neu dazukommen (je drei Karten im Wechsel): die der Schularbeit zuerst
const TOPIC_ORDER = [...new Set([...EXAM_TOPICS, 'tobe', 'plural', 'prep', 'therebe', 'questions', 'imper', ...TOPICS.map(t => t.id)])].filter(id => TOPIC[id]);

function prep(w) {
  w.kind = 'v';
  w.verb = /^to /i.test(w.en);
  const base = (w.alt || [w.en]).map(norm);
  w.accept = new Set(base);
  w.acceptNoTo = new Set(w.verb ? base.map(a => a.replace(/^to /, '')) : []);
  w.main = w.main || w.en;
  w.say = w.say || w.en.replace(/[.…]+$/, '').trim();
  const m = w.ex ? w.ex.match(/\[([^\]]+)\]([a-z']*)/i) : null;
  w.gap = m ? m[1] : null;
  w.gapTail = m ? m[2] : '';
  w.exPlain = w.ex ? w.ex.replace(/[[\]]/g, '') : '';
  w.rank = hash(w.id);   // feste, gemischte Reihenfolge für neue Wörter
}

// "She [is] 11." → Lücke mit erlaubten Antworten · order: Satz aus Wort-Kärtchen
function prepGram(it, t) {
  it.rank = hash(it.id);
  if (it.order) {
    it.form = 'order';
    it.end = (it.order.match(/[.!?]+$/) || [''])[0];
    const words = it.order.replace(/[.!?]+$/, '').replace(/,/g, '').split(/\s+/);
    // Erstes Wort klein, damit die Großschreibung nichts verrät (außer bei I / I'm)
    it.tokens = words.map((x, i) => (i === 0 && !/^I('m)?$/.test(x) ? x.toLowerCase() : x));
    it.full = it.order;
    it.main = it.order;
  } else {
    it.form = it.pic ? 'pic' : 'gap';
    const m = it.q.match(/^(.*?)\[([^\]]+)\](.*)$/);
    it.pre = m[1];
    it.post = m[3];
    it.answers = m[2].split('|');
    it.main = it.answers[0];
    it.accept = new Set(it.answers.map(norm));
    it.full = it.pre + it.main + it.post;
    it.choices = it.opts || t.opts || null;
  }
  // Vorgelesen wird nur der englische Satz: ohne ✓ und ✗, ohne Hinweise in Klammern
  it.say = it.full.split('→').pop().replace(/[✓✗✔✘]/g, ' ').replace(/\([^)]*\)/g, ' ').replace(/\s+–\s+/g, ' – ').replace(/\s+/g, ' ').trim();
}

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// ================================================================
// Antworten prüfen
// ================================================================
function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[.,!?;:…"“”„«»()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Abstand mit Vertauschung (Damerau): "freind" → "friend" = 1
function dist(a, b) {
  const m = a.length, n = b.length;
  const d = [];
  for (let i = 0; i <= m; i++) { d.push(new Array(n + 1).fill(0)); d[i][0] = i; }
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[m][n];
}

// res: ok | noTo (Verb ohne "to") | typo (1 Buchstabe daneben) | wrong
function check(w, input, kind) {
  const n = norm(input);
  if (!n) return { res: 'wrong', empty: true };
  const acc = new Set(w.accept);
  const accNoTo = new Set(w.acceptNoTo);
  if (kind === 'cloze' && w.gap) {
    // Im Satz zählt nur, was in die Lücke passt: „I must to break“ und „at at home“ sind kein richtiges Englisch
    const g = norm(w.gap), gt = norm(w.gap + w.gapTail);
    const zuLang = a => a !== g && a !== gt && (/^to /.test(a) || ` ${a} `.includes(` ${g} `));
    if (n === 'to ' + g || [...acc, ...accNoTo].some(a => a === n && zuLang(a))) return { res: 'typo', near: g };
    [...acc].filter(zuLang).forEach(a => acc.delete(a));
    acc.add(g); acc.add(gt); accNoTo.clear();
  }
  // Wochentage schreibt man immer groß (Feld cap in words.js): klein getippt ist „fast richtig“
  if (acc.has(n)) return w.cap && !String(input).includes(w.cap) ? { res: 'typo', near: w.main, klein: true } : { res: 'ok' };
  if (accNoTo.has(n)) return { res: S.settings.strictTo ? 'noTo' : 'ok' };
  // Ein Wort mit ähnlicher Bedeutung (to talk statt to speak) gilt als „fast richtig“
  const syn = (w.syn || []).map(id => BY_ID[id]).find(o => o && (o.accept.has(n) || o.acceptNoTo.has(n)));
  if (syn) return { res: 'typo', near: norm(w.main), syn };
  const other = WORDS.find(o => o !== w && (o.accept.has(n) || o.acceptNoTo.has(n)));
  if (other) return { res: 'wrong', confused: other };
  // Falsche Mehrzahl wie feets ist kein Tippfehler, sondern falsch (Feld bad in words.js)
  if ((w.bad || []).some(b => norm(b) === n)) return { res: 'wrong' };
  let best = Infinity, near = '';
  for (const a of [...acc, ...accNoTo]) {
    const d = dist(n, a);
    if (d < best) { best = d; near = a; }
  }
  if (best === 1 && near.replace(/[^a-z]/g, '').length >= 4) return { res: 'typo', near };
  return { res: 'wrong' };
}

// Grammatik: hier zählt jeder Buchstabe (babys statt babies ist ein Grammatikfehler, kein Tippfehler).
// Nur ein vergessener Apostroph (Im statt I'm) oder ein klein geschriebener Wochentag gilt als „fast“.
const WOCHENTAG = /\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b/g;
function checkGram(it, input) {
  const n = norm(input);
  if (!n) return { res: 'wrong', empty: true };
  if (it.accept.has(n)) {
    if ((it.main.match(WOCHENTAG) || []).some(tag => !String(input).includes(tag))) return { res: 'typo', near: norm(it.main), klein: true };
    return { res: 'ok' };
  }
  const noApo = s => s.replace(/'/g, '');
  for (const a of it.accept) if (noApo(a) === noApo(n)) return { res: 'typo', near: a, apo: true };
  // Wer den ganzen Satz tippt statt nur die Lücke, hat es genauso gewusst
  if (it.form === 'gap') {
    const satz = norm(input.replace(/[✓✗]/g, ' ')), rein = x => norm(x.split('→').pop().replace(/[✓✗]/g, ' ').replace(/\(\s*\)/g, ' '));
    // auch nur der Satz mit der Lücke („Yes, I am.“, „8 babies“) oder ab der Lücke („am fine“)
    const vorne = [it.pre, it.pre.split(/→|–|[.?!](?=\s)/).pop(), ''];
    for (const a of it.answers) for (const vor of vorne) {
      const ganz = rein(vor + a + it.post);
      if (ganz === satz) {
        if (((vor + a + it.post).match(WOCHENTAG) || []).some(tag => !input.includes(tag))) return { res: 'typo', near: norm(a), klein: true };
        return { res: 'ok' };
      }
      if (noApo(ganz) === noApo(satz)) return { res: 'typo', near: norm(a), apo: true };
    }
  }
  return { res: 'wrong' };
}

// Markiert im richtigen Wort die Buchstaben, die in der Eingabe fehlen oder falsch sind
function diffMark(input, target) {
  const a = norm(input), b = target.toLowerCase(), m = a.length, n = b.length;
  if (m === n) {   // gleich lang: vertauschte oder falsche Buchstaben direkt markieren
    return [...target].map((c, k) => (a[k] === b[k] ? esc(c) : `<mark>${esc(c)}</mark>`)).join('');
  }
  const L = [];
  for (let i = 0; i <= m; i++) L.push(new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  }
  const keep = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) { keep[j] = true; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return [...target].map((c, k) => (keep[k] || c === ' ') ? esc(c) : `<mark>${esc(c)}</mark>`).join('');
}

// "to give" → "to g _ _ _"
function pattern(s) {
  const parts = s.replace(/[.…?!]+$/, '').split(' ');
  return parts.map((p, i) => (i === 0 && p.toLowerCase() === 'to' && parts.length > 1)
    ? 'to'
    : p.replace(/[a-z]/gi, (c, k) => (k === 0 ? c : '_'))).join('   ');
}

// ================================================================
// Datum (lokale Tage, keine Uhrzeiten)
// ================================================================
let dayOffset = 0;   // nur zum Testen: sessionStorage 'wl.dayOffset'
try { dayOffset = parseInt(sessionStorage.getItem('wl.dayOffset') || '0', 10) || 0; } catch (e) { /* egal */ }

function fmt(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function today() { return fmt(new Date(Date.now() + dayOffset * 864e5)); }
function addDays(ds, n) {
  const [y, m, d] = ds.split('-').map(Number);
  return fmt(new Date(y, m - 1, d + n, 12));
}
function daysBetween(a, b) {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 864e5);
}
function inDays(n) {
  if (n <= 0) return 'heute';
  if (n === 1) return 'morgen';
  return `in ${n} Tagen`;
}

// ================================================================
// Speicher
// ================================================================
function fresh() {
  return {
    v: 1,
    // testSince: Tag, an dem das Kind sein eigenes Testdatum eingetragen hat (für den Lagebericht)
    settings: { name: '', newPerDay: 8, testDate: '', testSince: '', strictTo: true, autoSpeak: true, sfx: true, focus: 'auto' },
    w: {},
    g: {},          // Grammatik-Thema → Tag, an dem die Regelkarte zum ersten Mal kam
    ticks: {},      // Schularbeits-Zettel: abgehakte Punkte (Listening, Reading)
    write: {},      // Schreibaufgaben: gespeicherter Text, geschaffte Sätze
    auftrag: {},    // Aufträge zur Schularbeit (exam.js, auftraege): id → Tag, an dem er abgehakt wurde
    stats: { xp: 0, streak: 0, best: 0, lastDay: '', answers: 0, right: 0, sessions: 0 },
    day: { date: '', newCount: 0, gCount: 0 },
    ui: { hideInstall: false, onboarded: false },
    log: {},        // Tagesprotokoll für Plan-Karte und Lagebericht: { 'JJJJ-MM-TT': { a, r, n, s, f, o, k } }
    plaene: {}      // eingefrorener Plan je Termin ('<datum>|<Stoffmenge>'), legt legends-status.js an und räumt selbst auf
  };
}
// Jedes Feld einzeln aufzählen – was hier fehlt, ist beim nächsten Start weg
function upgrade(s) {
  const d = fresh();
  const obj = x => (x && typeof x === 'object' ? x : {});
  return {
    v: 1,
    settings: { ...d.settings, ...(s.settings || {}) },
    w: obj(s.w),
    g: obj(s.g),
    ticks: obj(s.ticks),
    write: obj(s.write),
    auftrag: obj(s.auftrag),
    stats: { ...d.stats, ...(s.stats || {}) },
    day: { ...d.day, ...(s.day || {}) },
    ui: { ...d.ui, ...(s.ui || {}) },
    log: obj(s.log),
    plaene: obj(s.plaene)
  };
}
function load() {
  let raw = '';
  try {
    raw = localStorage.getItem(STORE_KEY);
    if (raw) return upgrade(JSON.parse(raw));
  } catch (e) {
    // Nicht lesbar: frisch starten, den alten Text aber aufheben. Sonst wäre er mit dem ersten Speichern weg.
    try { if (raw) localStorage.setItem(STORE_KEY + '.kaputt', raw); } catch (e2) { /* kein Platz */ }
  }
  return fresh();
}
let S = load();
if (STATUS) STATUS.kuerzen(S.log, today());   // Protokoll: höchstens 90 Tage
let saveWarned = false;
let saveCount = 0;   // zählt jede Änderung am Speicherstand – die Plan-Karte rechnet nur neu, wenn sich etwas getan hat
function save() {
  saveCount++;
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) {
    if (!saveWarned) { saveWarned = true; toast('Speichern klappt gerade nicht. Ist privates Surfen an?'); }
  }
}

// ---------- Tagesprotokoll (S.log) ----------
// Jede Aufgabe zählt ihre Sekunden genau einmal: vom Anzeigen bis zur Antwort (legends-status.js nimmt höchstens
// 60 je Aufgabe – wer das Handy weglegt, übt nicht). Danach läuft die Uhr neu, z. B. fürs Ausbessern.
let taskStart = 0;
function taskSec() {
  const now = Date.now();
  const s = taskStart ? (now - taskStart) / 1000 : 0;
  taskStart = now;
  return s;
}
// Erster Versuch des Tages bei einer fälligen Karte – nur diese zählen für die Trefferquote
function logAnswer(right) { if (STATUS) STATUS.zaehleAntwort(S.log, today(), right, taskSec()); }
// Eine Karte kommt neu in die Sammlung
function logNew() { if (STATUS) STATUS.zaehleNeu(S.log, today(), taskSec()); }
// Alles andere, was geübt wurde: Wiederholung in der Runde, Ausbessern, Probetest, Schreiben, Regel lesen
function logTime() { if (STATUS) STATUS.zaehleZeit(S.log, today(), taskSec()); }

// ================================================================
// Karteikasten-Logik
// ================================================================
// Schularbeit (exam.js): bis zum Datum zählen alle genannten Units gleich
function examActive() { return !!EXAM && today() <= EXAM.date; }
// Der offizielle Termin (exam.js) kommt von Mama und Papa: Er geht immer vor und lässt sich in der App nicht
// verschieben. Ein eigenes Testdatum gilt nur, solange kein offizieller ansteht – ein alter eigener Termin
// kann eine Schularbeit also nicht mehr überdecken.
function testDate() {
  if (examActive()) return EXAM.date;
  const own = S.settings.testDate;
  return own && own >= today() ? own : '';
}
// Der nächste Test für den Lagebericht (quelle: 'eltern' = offiziell, 'selbst' = vom Kind eingetragen).
// seit = Tag des Eintragens: offiziell EXAM.eingetragen (setzt /stoff), selbst eingetragen settings.testSince.
// Fehlt er, bleibt seit weg – dann zählt legends-status.js ab dem Tag, an dem die App den Termin zuerst sieht.
function isDayStr(x) { return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x); }
function nextTest() {
  let t = null;
  if (examActive()) {
    t = { datum: EXAM.date, titel: EXAM.title || 'Schularbeit', quelle: 'eltern' };
    if (isDayStr(EXAM.eingetragen)) t.seit = EXAM.eingetragen;
  } else if (testDate()) {
    t = { datum: testDate(), titel: 'Englisch-Test', quelle: 'selbst' };
    if (isDayStr(S.settings.testSince)) t.seit = S.settings.testSince;
  }
  return t;
}
function examMode() { return examActive() && testDate() === EXAM.date; }

// Schwerpunkt-Unit: bekommt die neuen Wörter zuerst, alle Wiederholungen und das Testdatum.
// Ältere Units werden nur eingestreut. null = alle Units gleich (nur eine Unit, oder so eingestellt).
function focusUnit() {
  const f = S.settings.focus;
  if (UNITS.length < 2 || f === 'all') return null;
  if (f && f !== 'auto' && UNITS.some(u => u.id === f)) return f;
  return UNITS[UNITS.length - 1].id;
}
// Units mit Vorrang; in der Schularbeits-Zeit sind das alle Units der Schularbeit
function focusSet() {
  if (examActive()) return EXAM.units;
  const f = focusUnit();
  return f ? [f] : null;
}
// In der Schularbeits-Zeit zählen die Vokabeln ihrer Units und genau ihre Grammatik-Themen: Der Plural steht in Unit 1
// und gehört trotzdem dazu, die Befehlsformen aus derselben Unit nicht.
function inFocus(c) {
  if (examActive()) return c.kind === 'g' ? EXAM_TOPICS.has(c.topic) : EXAM.units.includes(c.unit);
  const f = focusUnit();
  return !f || c.unit === f;
}
function unitTitle(id) { const u = UNITS.find(x => x.id === id); return u ? u.title : id; }
function unitIndex(c) { return UNITS.findIndex(u => u.id === c.unit); }

// Mit Testdatum wird keine Karte erst nach dem Test fällig. Bei der Schularbeit (viele Karten)
// verteilt sich der Endspurt auf die letzten drei Tage; schwache Karten kommen am Tag davor.
function effDue(c) {
  const st = S.w[c.id], t = testDate();
  if (t && inFocus(c)) {
    const days = daysBetween(today(), t);
    if (days >= 1) {
      const back = examMode() ? (st.lv <= 2 ? 1 : 1 + (c.rank % 3)) : 1;
      const cap = addDays(t, -back);
      if (st.last && st.last >= cap) return st.due;   // im Endspurt schon drangekommen
      // Schularbeit: kurz vorher sicher gewusst (ab Stufe 3) – dann braucht es keine Extra-Runde
      if (examMode() && st.lv >= 3 && st.last && daysBetween(st.last, t) <= 6) return st.due;
      return st.due < cap ? st.due : cap;
    }
  }
  return st.due;
}
// Eine Karte ist "geladen", wenn ihre Pause vorbei ist – höchstens einmal pro Tag
function isDue(c) { const st = S.w[c.id]; return !!st && st.lv >= 1 && st.last !== today() && effDue(c) <= today(); }
function dueWords() { return WORDS.filter(isDue); }
function dueCards() { return CARDS.filter(isDue); }
// Für die Mission: alles Geladene mit Vorrang, aus älteren Units höchstens OLD_PER_DAY pro Tag
const REVIEW_CAP = 55;   // Schularbeits-Zeit: höchstens so viele Wiederholungen pro Tag
const EXAM_DAY_CAP = 15; // am Tag der Schularbeit nur eine kurze Aufwärmrunde
function reviewCap() { return (EXAM && EXAM.wdhMax) || REVIEW_CAP; }
// Eigene Grenzen für einzelne Tage (EXAM.tage), z. B. ein kurzer Start zu Silvester: { wdh, v, g }
function tagesGrenze(k, tag = today()) {
  const t = examActive() && EXAM.tage && EXAM.tage[tag];
  return t && t[k] !== undefined ? t[k] : null;
}
// Alte Karten, die beim Schreiben helfen (EXAM.hilft: Anfang der id, z. B. Farben und Kleidung), kommen zuerst dran
function helpsExam(c) { return examActive() && (EXAM.hilft || []).some(p => c.id.startsWith(p)); }
function urgency(a, b) {
  return (S.w[a.id].lv - S.w[b.id].lv) || (effDue(a) < effDue(b) ? -1 : effDue(a) > effDue(b) ? 1 : 0);
}
// In der Woche nach der Schularbeit kurze Runden: höchstens 20 Karten am Tag, die wackeligsten zuerst
const RUHE_TAGE = 7, RUHE_CAP = 20;
function ruheTag(d) { return !!EXAM && d > EXAM.date && daysBetween(EXAM.date, d) <= RUHE_TAGE && !testDate(); }
function missionDue() {
  const liste = missionListe();
  if (!ruheTag(today())) return liste;
  const t = today();
  const schon = CARDS.filter(c => S.w[c.id] && S.w[c.id].last === t && S.w[c.id].since !== t).length;
  return liste.slice().sort(urgency).slice(0, Math.max(0, RUHE_CAP - schon));
}
function missionListe() {
  const due = dueCards();
  if (!focusSet()) return due;
  const t = today();
  const oldDone = CARDS.filter(c => !inFocus(c) && S.w[c.id] && S.w[c.id].last === t && S.w[c.id].since !== t).length;
  // Vor der Schularbeit kommen alte Karten nur dazu, wenn sie beim Schreiben helfen (EXAM.hilft)
  const old = due.filter(c => !inFocus(c) && (!examMode() || !EXAM.hilft || helpsExam(c)))
    .sort((a, b) => (helpsExam(b) - helpsExam(a)) || (effDue(a) < effDue(b) ? -1 : effDue(a) > effDue(b) ? 1 : S.w[a.id].lv - S.w[b.id].lv))
    .slice(0, Math.max(0, OLD_PER_DAY - oldDone));
  // Erst die Karten der Schularbeit heraussuchen, dann deckeln: Sonst besetzen überfällige alte Karten die Plätze
  const ziel = due.filter(inFocus);
  return (examMode() ? capReviews(ziel) : ziel).concat(old);
}
// Die wackeligsten zuerst; was heute schon wiederholt wurde, zählt mit
function capReviews(due) {
  const t = today();
  const done = CARDS.filter(c => inFocus(c) && S.w[c.id] && S.w[c.id].last === t && S.w[c.id].since !== t).length;
  const heute = tagesGrenze('wdh');
  const cap = today() === EXAM.date ? EXAM_DAY_CAP : heute === null ? reviewCap() : heute;
  return due.slice().sort(urgency).slice(0, Math.max(0, cap - done));
}
// Neue Wörter: Units mit Vorrang zuerst. In der Schularbeits-Zeit bunt gemischt, sonst Unit für Unit.
function unseenWords() {
  const mixed = examActive();
  // Was ein Schreibauftrag früh braucht (EXAM.frueh: Anfang der id), rückt in der gemischten Reihenfolge nach vorne
  const frueh = mixed && EXAM.frueh ? w => (EXAM.frueh.some(p => w.id.startsWith(p)) ? 0.3 : 1) : () => 1;
  return WORDS.filter(w => !S.w[w.id])
    .sort((a, b) => (inFocus(b) - inFocus(a)) || (mixed ? 0 : unitIndex(a) - unitIndex(b)) || (a.rank * frueh(a) - b.rank * frueh(b)));
}
// Neue Grammatik-Karten: je drei Karten pro Thema im Wechsel, Extra-Karten ganz zum Schluss
function unseenGram() {
  const lists = TOPIC_ORDER.map(id => TOPIC[id].items.filter(it => !S.w[it.id] && !it.bonus && inFocus(it)));
  const out = [];
  while (lists.some(l => l.length)) for (const l of lists) out.push(...l.splice(0, 3));
  for (const id of TOPIC_ORDER) out.push(...TOPIC[id].items.filter(it => !S.w[it.id] && it.bonus && inFocus(it)));
  return out;
}
function collectedWords() { return WORDS.filter(w => S.w[w.id]); }
function collectedCards() { return CARDS.filter(c => S.w[c.id]); }
function newToday(kind = 'v') {
  if (S.day.date !== today()) return 0;
  return kind === 'g' ? (S.day.gCount || 0) : S.day.newCount;
}

const GRAM_PER_DAY = 6;
// Tage vor der Schularbeit, an denen nichts Neues mehr kommt: nach EXAM.neuBis (letzter Tag mit neuen Karten), sonst 2
function examLead() {
  return EXAM && isDayStr(EXAM.neuBis) ? Math.max(1, daysBetween(EXAM.neuBis, EXAM.date) - 1) : 2;
}
// Bis wann das meiste Neue kommt, für die Texte: Mit einer Probe-Schularbeit steht ihr Tag da, denn nach einem freien Tag
// kommen auch nach neuBis noch Karten dazu
function neuBisText() { return 'bis ' + (PROBE ? 'zur Probe am ' + dateLabel(PROBE.ab) : dateLabel(addDays(EXAM.date, -examLead() - 1))); }
// kind 'v' = Vokabeln, 'g' = Grammatik
function newQuota(kind = 'v') {
  const unseen = kind === 'g' ? unseenGram() : unseenWords();
  const done = newToday(kind);
  let per = kind === 'g' ? GRAM_PER_DAY : S.settings.newPerDay;
  const t = testDate();
  if (t) {
    const days = daysBetween(today(), t);
    const forTest = unseen.filter(inFocus).length;
    // Neues bis wenige Tage vor dem Test verteilen – die letzten Tage gehören der Wiederholung
    const lead = examMode() ? examLead() : 1;
    if (examMode() && days === 0) return 0;   // am Tag der Schularbeit nur aufwärmen
    if (days >= 1 && forTest) per = Math.max(per, Math.ceil((forTest + done) / Math.max(1, days - lead)));
    // Nach ausgelassenen Tagen nicht alles auf einmal: höchstens EXAM.neuMax am Tag, in den letzten zwei Tagen die Hälfte
    const max = examMode() && EXAM.neuMax && EXAM.neuMax[kind];
    const heute = examMode() ? tagesGrenze(kind) : null;
    if (heute !== null) per = Math.min(per, heute);
    else if (max) per = Math.min(per, days <= 2 ? Math.ceil(max / 2) : max);
  }
  let q = Math.max(0, Math.min(unseen.length, per - done));
  if (kind === 'g' && q > 0) q = Math.min(unseen.length, Math.ceil(q / 3) * 3);   // ganze Dreiergruppen
  return q;
}

// Die nächsten neuen Wörter – ohne Gegensatzpaare am selben Tag.
// Nur kurz vor dem Test wird aufgefüllt, damit trotzdem alles rechtzeitig drankommt.
function pickNew(n) {
  if (n <= 0) return [];
  const t = today(), picked = [], held = [];
  for (const w of unseenWords()) {
    if (picked.length >= n) break;
    const clash = (APART[w.id] || []).some(p => picked.some(x => x.id === p) || (S.w[p] && S.w[p].since === t));
    (clash ? held : picked).push(w);
  }
  const td = testDate();
  const testSoon = td && daysBetween(t, td) <= 2;
  while (testSoon && picked.length < n && held.length) picked.push(held.shift());
  return picked;
}
// Neue Grammatik-Karten: höchstens drei neue Themen pro Tag
function pickGram(n) {
  if (n <= 0) return [];
  const t = today();
  let newTopics = TOPICS.filter(tp => S.g[tp.id] === t).length;
  const started = new Set();
  const picked = [];
  for (const it of unseenGram()) {
    if (picked.length >= n) break;
    if (!S.g[it.topic] && !started.has(it.topic)) {
      if (newTopics >= 3) continue;
      newTopics++;
      started.add(it.topic);
    }
    picked.push(it);
  }
  return picked;
}
function newCounts() {
  return { v: pickNew(newQuota('v')).length, g: pickGram(newQuota('g')).length };
}

function collect(id, lv = 1) {
  const t = today(), c = BY_ID[id];
  S.w[id] = { lv, due: addDays(t, INTERVALS[lv] || 1), last: t, ok: 0, bad: 0, since: t };
  if (S.day.date !== t) S.day = { date: t, newCount: 0, gCount: 0 };
  if (c && c.kind === 'g') S.day.gCount = (S.day.gCount || 0) + 1;
  else S.day.newCount++;
  logNew();
}

// Nur der erste Versuch des Tages bei einer geladenen Karte zählt für die Stufe
function review(id, res) {
  const st = S.w[id], t = today(), from = st.lv;
  if (res === 'ok' || res === 'noTo') {
    st.lv = Math.min(6, from + 1);
    st.due = addDays(t, from === 6 ? LEGEND_INTERVAL : INTERVALS[st.lv]);
  } else if (res === 'typo' || res === 'hint') {
    st.due = addDays(t, 1);
  } else {
    st.lv = Math.max(1, from - 2);
    st.due = addDays(t, 1);
  }
  st.last = t;
  return { from, to: st.lv, due: st.due };
}

function tierCounts() {
  const c = [0, 0, 0, 0, 0, 0, 0];
  for (const w of WORDS) { const st = S.w[w.id]; c[st ? st.lv : 0]++; }
  return c;
}

// Freie Tage vor der Schularbeit: geplante (EXAM.frei, z. B. Neujahr), der Tag der Schularbeit selbst und der „Landgang“ –
// ein freier Tag, den sich das Kind aussucht (EXAM.landgang = wie viele). Sie zählen nie als verpasst: nicht für die
// Serie, nicht für die Plan-Karte, nicht für den Lagebericht.
function landgangTage() { const l = S.ui.landgang; return EXAM && l && l.id === EXAM.id ? l.tage || [] : []; }
function landgangFrei() { return examActive() && today() < EXAM.date ? Math.max(0, (EXAM.landgang || 0) - landgangTage().length) : 0; }
function landgangNehmen(tage) { S.ui.landgang = { id: EXAM.id, tage: [...landgangTage(), ...tage] }; }
function freieTage() { return EXAM ? [...Object.keys(EXAM.frei || {}), EXAM.date, ...landgangTage()] : []; }
function geuebtHeute() { const e = S.log[today()]; return S.stats.lastDay === today() || !!e && (e.a || 0) + (e.n || 0) > 0; }
function rundeFertig() { const n = newCounts(); return missionDue().length + n.v + n.g === 0; }
// Heute frei? Wer trotzdem die ganze Runde macht, bekommt einen normalen Tag. Eine angefangene Runde ändert nichts.
function heuteFrei() { return examActive() && today() !== EXAM.date && freieTage().includes(today()) && !(geuebtHeute() && rundeFertig()); }

// Streak: reißt nur, wenn an einem verpassten Tag wirklich etwas zu tun gewesen wäre.
// Muss geprüft werden, bevor am neuen Tag geübt wird – danach sind die Fälligkeiten schon verschoben.
function verpassteTage() {
  const last = S.stats.lastDay, frei = new Set(freieTage()), out = [];
  if (!last || daysBetween(last, today()) > 60) return out;
  for (let d = addDays(last, 1); d < today(); d = addDays(d, 1)) {
    if (!frei.has(d) && !CARDS.every(c => S.w[c.id] && S.w[c.id].due > d)) out.push(d);
  }
  return out;
}
function refreshStreak() {
  const last = S.stats.lastDay;
  if (!last || !S.stats.streak || daysBetween(last, today()) <= 1) return;
  const fehlt = daysBetween(last, today()) > 60 ? null : verpassteTage();
  if (fehlt && !fehlt.length) return;
  // Ein ausgelassener Tag ist der Landgang, solange noch einer übrig ist. Tage vor dem Beginn des Plans verbrauchen ihn nicht.
  const uebrig = Math.max(0, ((EXAM && EXAM.landgang) || 0) - landgangTage().length);
  if (fehlt && fehlt.length <= uebrig && fehlt.every(d => d >= (EXAM.eingetragen || '') && d < EXAM.date)) landgangNehmen(fehlt);
  else { S.ui.riss = { tage: fehlt || [], n: S.stats.streak }; S.stats.streak = 0; }
  save();
}
// Ein Auftrag war schon am geplanten Tag gemacht und wird erst jetzt abgehakt (Probe am Samstag, Haken am Sonntag):
// Der Tag zählt, als wäre er damals abgehakt worden. Landgang und Serie kommen zurück.
function tagNachtragen(d) {
  const riss = S.ui.riss, offen = landgangTage().includes(d) || S.stats.lastDay < d;
  if (landgangTage().includes(d)) S.ui.landgang.tage = landgangTage().filter(x => x !== d);
  const rest = riss ? riss.tage.filter(x => x !== d) : [];
  if (riss && riss.tage.length && riss.tage.every(x => x >= d) && rest.length <= landgangFrei()) {
    if (rest.length) landgangNehmen(rest);   // der Tag danach wird der Landgang
    S.stats.streak += riss.n + 1; delete S.ui.riss;
  } else if (offen) S.stats.streak += 1;
  if (S.stats.lastDay < d) S.stats.lastDay = d;
  S.stats.best = Math.max(S.stats.best, S.stats.streak);
}
// Die Schularbeit ist die Mission ihres Tages: Danach ist er in der Plan-Karte und für die Eltern geschafft
function schularbeitGeschrieben() {
  if (!EXAM || !STATUS || !(examVorbei() || today() > EXAM.date) || !S.stats.lastDay || S.stats.lastDay < (EXAM.eingetragen || EXAM.date) || daysBetween(EXAM.date, today()) > 7) return;
  const e = STATUS.eintrag(S.log, EXAM.date);
  if (!e.f) { e.f = 1; save(); }
}
function markDay() {
  const t = today();
  // Heute Landgang genommen und dann doch die ganze Runde gemacht: Der freie Tag bleibt für später
  if (landgangTage().includes(t) && rundeFertig()) S.ui.landgang.tage = landgangTage().filter(d => d !== t);
  if (S.stats.lastDay === t) return false;
  S.stats.streak += 1;
  S.stats.best = Math.max(S.stats.best, S.stats.streak);
  S.stats.lastDay = t;
  return true;
}

function levelInfo(xp) {
  let lvl = 1, base = 0, need = 100;
  while (xp >= base + need) { base += need; lvl++; need = 100 + (lvl - 1) * 50; }
  let title = TITLES[0][1];
  for (const [l, name] of TITLES) if (lvl >= l) title = name;
  return { lvl, into: xp - base, need, title };
}

// ================================================================
// Aufgaben zusammenstellen
// ================================================================
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Abfrageart nach Stufe: am Anfang Deutsch → Englisch tippen, später auch Lückensatz und Hördiktat
function reviewType(w, lv) {
  const r = Math.random();
  const cloze = !!w.gap;
  const listen = S.settings.autoSpeak && TTS.ok;
  if (lv <= 1) return 'type';
  if (lv === 2) return cloze && r < 0.45 ? 'cloze' : 'type';
  if (listen && !w.nohear && r < 0.25) return 'listen';   // nohear: klingt wie ein anderes Wort (eye/I)
  if (cloze && r < 0.55) return 'cloze';
  return 'type';
}

// Neue Vokabeln: erst abfragen („Kennst du das schon?“). Neue Grammatik: je Thema ein Paket,
// beim ersten Mal mit Regelkarte. Die Pakete werden zwischen die Wiederholungen gemischt.
function buildMission(vN, gN) {
  const reviews = shuffle(missionDue()).map(c => ({ id: c.id, type: c.kind === 'g' ? 'grev' : reviewType(c, S.w[c.id].lv), scored: true }));
  const vocab = pickNew(vN).map(w => [{ id: w.id, type: 'probe' }]);
  const byTopic = new Map();
  for (const it of pickGram(gN)) {
    if (!byTopic.has(it.topic)) byTopic.set(it.topic, []);
    byTopic.get(it.topic).push(it);
  }
  const gram = [];
  for (const [tid, its] of byTopic) {
    const pack = S.g[tid] ? [] : [{ id: its[0].id, type: 'grule', topic: tid }];
    its.forEach(it => pack.push({ id: it.id, type: 'gnew' }));
    gram.push(pack);
  }
  const packs = [];
  const step = Math.max(1, Math.floor(vocab.length / (gram.length + 1)));
  let gi = 0;
  vocab.forEach((p, i) => {
    packs.push(p);
    if (gi < gram.length && (i + 1) % step === 0) packs.push(gram[gi++]);
  });
  while (gi < gram.length) packs.push(gram[gi++]);

  const q = [];
  let r = 0, n = 0;
  while (r < reviews.length || n < packs.length) {
    if (q.length < 2 && r < reviews.length) { q.push(reviews[r++]); continue; }
    if (n < packs.length) q.push(...packs[n++]);
    for (let k = 0; k < 2 && r < reviews.length; k++) q.push(reviews[r++]);
  }
  return q;
}
function practiceType(id) { return BY_ID[id].kind === 'g' ? 'grev' : 'type'; }
function buildPractice(ids) { return shuffle(ids).map(id => ({ id, type: practiceType(id), practice: true })); }
function hardestIds(n) {
  const score = st => st.bad - st.ok * 0.25;
  return collectedCards().filter(c => !examActive() || inFocus(c))
    .sort((a, b) => (S.w[a.id].lv - S.w[b.id].lv) || (score(S.w[b.id]) - score(S.w[a.id])))
    .slice(0, n).map(c => c.id);
}
function buildTest(n, sel) {
  const pool = collectedWords().filter(w => !sel || sel === 'all' || w.unit === sel);
  return shuffle(pool).slice(0, n).map(w => ({ id: w.id, type: 'test' }));
}
// Gezielt ein Grammatik-Thema üben: erst Geladenes, dann Neues, dann der Rest zum Festigen
function buildTopic(tid) {
  const items = TOPIC[tid].items;
  const due = items.filter(isDue).map(it => ({ id: it.id, type: 'grev', scored: true }));
  const fresh = items.filter(it => !S.w[it.id]).slice(0, Math.max(0, 8 - due.length)).map(it => ({ id: it.id, type: 'gnew' }));
  const rest = shuffle(items.filter(it => S.w[it.id] && !isDue(it)))
    .slice(0, Math.max(0, 10 - due.length - fresh.length)).map(it => ({ id: it.id, type: 'grev', practice: true }));
  return [...due, ...fresh, ...rest];
}
// Generalprobe: Aufgaben pro Teil aus exam.js (probe), sonst 12 Vokabeln und 3 Aufgaben je Thema.
// probe: { vocab: 14, gram: [['havegot', 4], …], write: ['person', 'week'] } – write nennt die Schreib-Arten (WRITE)
function buildExam() {
  const P = (EXAM && EXAM.probe) || {};
  const pick = (list, n) => shuffle(list.filter(c => S.w[c.id])).concat(shuffle(list.filter(c => !S.w[c.id]))).slice(0, n);
  const tasks = [];
  const units = EXAM ? EXAM.units : UNITS.map(u => u.id);
  const perUnit = Math.ceil((P.vocab || 12) / units.length);
  units.forEach(u => pick(vocabOf(u), perUnit).forEach(w => tasks.push({ id: w.id, type: 'test', sec: 'v' })));
  const gram = P.gram || [...EXAM_TOPICS].map(id => [id, 3]);
  gram.filter(([tid]) => TOPIC[tid]).forEach(([tid, n]) => pick(gramOf(tid), n).forEach(it => tasks.push({ id: it.id, type: 'gtest', sec: tid })));
  for (const w of P.write || ['scene', 'scene']) tasks.push({ ...WRITE[w].make(1)[0], id: 'w', type: 'wtest', w, sec: 'write' });
  return tasks;
}

// ================================================================
// Schreiben (S.B. S. 20, Üb. 12): Bild beschreiben und Federpennal
// ================================================================
const OBJ_EN = {
  book: { sg: ['book'], pl: ['books'] },
  pen: { sg: ['pen'], pl: ['pens'] },
  pencil: { sg: ['pencil'], pl: ['pencils'] },
  ruler: { sg: ['ruler'], pl: ['rulers'] },
  rubber: { sg: ['rubber'], pl: ['rubbers'] },
  pencilcase: { sg: ['pencil case'], pl: ['pencil cases'] },
  schoolbag: { sg: ['school bag', 'schoolbag', 'bag'], pl: ['school bags', 'schoolbags', 'bags'] },
  ball: { sg: ['ball'], pl: ['balls'] },
  gluestick: { sg: ['glue stick'], pl: ['glue sticks'] },
  sharpener: { sg: ['pencil sharpener', 'sharpener'], pl: ['pencil sharpeners', 'sharpeners'] }
};
const OBJ_DE = {
  book: 'Buch', pen: 'Füllfeder', pencil: 'Bleistift', ruler: 'Lineal', rubber: 'Radiergummi', pencilcase: 'Federpennal',
  schoolbag: 'Schultasche', ball: 'Ball', gluestick: 'Klebestift', sharpener: 'Spitzer'
};
const COL_EN = ['red', 'yellow', 'blue', 'green', 'orange', 'brown', 'pink', 'white', 'black', 'grey'];
const NUM_EN = ['', 'one', 'two', 'three', 'four', 'five'];
const PREP_EN = ['in front of', 'next to', 'behind', 'under', 'on', 'in'];
const ROOM_SPOTS = {
  book: ['on-desk', 'under-desk', 'on-chair', 'under-chair'],
  pen: ['on-desk', 'on-chair'],
  pencil: ['on-desk', 'on-chair'],
  ruler: ['on-desk', 'on-chair', 'under-desk'],
  rubber: ['on-desk', 'on-chair'],
  pencilcase: ['on-desk', 'on-chair', 'under-desk'],
  schoolbag: ['under-desk', 'next-desk', 'next-chair', 'front-desk', 'on-chair'],
  ball: ['under-desk', 'under-chair', 'next-chair', 'next-desk', 'front-desk', 'on-chair']
};
const SPOT_ROOM = { 'on-desk': 3, 'under-desk': 2, 'next-desk': 1, 'on-chair': 1, 'under-chair': 1, 'next-chair': 1, 'front-desk': 1 };
const MANY = { pen: 3, pencil: 3, book: 2, ball: 2 };

function makeRoom(n) {
  const free = { ...SPOT_ROOM };
  const colours = shuffle(COL_EN);
  const out = [];
  for (const obj of shuffle(Object.keys(ROOM_SPOTS))) {
    if (out.length >= n) break;
    const spot = shuffle(ROOM_SPOTS[obj]).find(s => free[s] > 0);
    if (!spot) continue;
    free[spot]--;
    const cnt = MANY[obj] && Math.random() < 0.45 ? 2 + Math.floor(Math.random() * (MANY[obj] - 1)) : 1;
    out.push({ obj, colour: colours[out.length], n: cnt, place: spot });
  }
  return out;
}
function makeCase() {
  const colours = shuffle(COL_EN.filter(c => c !== 'white'));
  const objs = shuffle(['pen', 'pencil', 'ruler', 'rubber', 'gluestick', 'sharpener']).slice(0, 3 + (Math.random() < 0.5 ? 1 : 0));
  return objs.map((obj, i) => ({ obj, colour: colours[i], n: (obj === 'pen' || obj === 'pencil') && Math.random() < 0.6 ? 2 + Math.floor(Math.random() * 2) : 1 }));
}
function roomFacts(it) { const p = Scene.PLACES[it.place]; return { obj: it.obj, n: it.n, colour: it.colour, prep: p.prep, ref: p.ref }; }
function nounOf(obj, n) { return n > 1 ? OBJ_EN[obj].pl[0] : OBJ_EN[obj].sg[0]; }
function article(word) { return /^[aeiou]/.test(word) ? 'an' : 'a'; }
function modelRoom(f) {
  const noun = nounOf(f.obj, f.n);
  const art = f.n > 1 ? NUM_EN[f.n] : article(f.colour);
  return [`There ${f.n > 1 ? 'are' : 'is'} ${art} ${f.colour} ${noun} ${f.prep} the ${f.ref}.`,
    `The ${f.colour} ${noun} ${f.n > 1 ? 'are' : 'is'} ${f.prep} the ${f.ref}.`];
}
function modelCase(items) {
  const parts = items.map(f => `there ${f.n > 1 ? 'are' : 'is'} ${f.n > 1 ? NUM_EN[f.n] : article(f.colour)} ${f.colour} ${nounOf(f.obj, f.n)}`);
  return 'In my pencil case ' + (parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0]) + '.';
}
// Satz für die Prüfung vereinfachen: klein, ohne Satzzeichen, Kurzformen ausgeschrieben
function plain(text) {
  return ' ' + norm(text).replace(/-/g, ' ').replace(/\bthere's\b/g, 'there is').replace(/\bit's\b/g, 'it is')
    .replace(/\bthey're\b/g, 'they are').replace(/\bgray\b/g, 'grey').replace(/\s+/g, ' ').trim() + ' ';
}
// Alle Dinge, die im Text vorkommen – mit Farbe, Anzahl und dem davorstehenden there is/are
function findThings(s) {
  const forms = [];
  for (const [obj, f] of Object.entries(OBJ_EN)) {
    f.pl.forEach(x => forms.push([obj, x, true]));
    f.sg.forEach(x => forms.push([obj, x, false]));
  }
  forms.sort((a, b) => b[1].length - a[1].length);
  let text = s;
  const found = [];
  for (const [obj, form, plural] of forms) {
    let at = text.indexOf(' ' + form + ' ');
    while (at >= 0) {
      found.push({ obj, plural, form, pos: at });
      text = text.slice(0, at + 1) + '#'.repeat(form.length) + text.slice(at + 1 + form.length);
      at = text.indexOf(' ' + form + ' ');
    }
  }
  found.sort((a, b) => a.pos - b.pos);
  for (const f of found) {
    const before = s.slice(0, f.pos).trim().split(' ');
    let k = before.length - 1;
    const colours = [];
    while (k >= 0 && (COL_EN.includes(before[k]) || before[k] === 'and' || before[k] === 'light' || before[k] === 'dark')) {
      if (COL_EN.includes(before[k])) colours.push(before[k]);
      k--;
    }
    f.colours = colours;
    f.det = k >= 0 ? before[k] : '';
    const num = NUM_EN.indexOf(f.det);
    f.count = num > 0 ? num : /^\d$/.test(f.det) ? +f.det : (f.det === 'a' || f.det === 'an') ? 1 : null;
    const head = s.slice(0, f.pos);
    const iIs = head.lastIndexOf(' there is '), iAre = head.lastIndexOf(' there are ');
    f.verb = iIs > iAre ? 'is' : iAre > iIs ? 'are' : null;
    // there is/are steht direkt vor diesem Ding (nur Zahl/Farben dazwischen)?
    const vpos = Math.max(iIs, iAre);
    f.direct = vpos >= 0 && s.slice(vpos, f.pos).trim().split(' ').length <= 3 + colours.length;
  }
  return found;
}

// Ein Satz zum markierten Ding im Bild: stimmen Ding, Farbe, Ort, is/are, a/an?
function checkRoomSentence(text, f) {
  const raw = text.trim();
  const res = { ok: [], bad: [], tips: [] };
  if (raw.split(/\s+/).length < 3) { res.bad.push('Schreib einen ganzen Satz.'); res.score = 0; return res; }
  const s = plain(raw);
  const things = findThings(s);
  const pl = f.n > 1;
  const th = things.find(x => x.obj === f.obj) || things[0];
  if (!th) res.bad.push(`Welches Ding ist markiert? ${pl ? `${f.n} × ` : ''}${OBJ_DE[f.obj]} – wie heißt das auf Englisch?`);
  else if (th.obj !== f.obj) res.bad.push(`Markiert ist kein „${th.form}“ – schau nochmal aufs Bild.`);
  else if (th.plural !== pl) res.bad.push(pl ? `Es sind ${f.n} – Mehrzahl: ${nounOf(f.obj, 2)}` : `Es ist nur eins – Einzahl: ${nounOf(f.obj, 1)}`);
  else res.ok.push('Ding');

  const cols = s.trim().split(' ').filter(x => COL_EN.includes(x));
  if (!cols.length) res.bad.push('Welche Farbe hat es? Schreib die Farbe dazu.');
  else if (!cols.includes(f.colour)) res.bad.push('Die Farbe stimmt nicht – schau nochmal genau.');
  else res.ok.push('Farbe');

  let prep = null, ref = null;
  for (const p of PREP_EN) {
    const m = s.match(new RegExp(` ${p} (the|my|your|a) (desk|chair|table) `));
    if (m) { prep = p; ref = m[2] === 'table' ? 'desk' : m[2]; break; }
  }
  if (!prep) {
    const p2 = PREP_EN.find(p => new RegExp(` ${p} (desk|chair) `).test(s));
    res.bad.push(p2 ? `Vor desk / chair fehlt „the“: ${p2} the …` : 'Wo ist es? Schreib dazu, wo: on the desk, under the chair …');
  } else if (prep !== f.prep || ref !== f.ref) res.bad.push(`Stimmt der Ort? Schau nochmal genau, wo es ist.`);
  else res.ok.push('Ort');

  const thereIs = / there is /.test(s), thereAre = / there are /.test(s);
  if (thereIs && pl) res.bad.push('Mehrere → There are …');
  else if (thereAre && !pl) res.bad.push('Nur eins → There is …');
  else if (!thereIs && !thereAre) {
    const isV = / is /.test(s), areV = / are /.test(s);
    if (!isV && !areV) res.bad.push(`Es fehlt ${pl ? 'are' : 'is'}: The ${nounOf(f.obj, f.n)} ${pl ? 'are' : 'is'} …`);
    else if (isV && pl && !areV) res.bad.push(`Mehrere → are: The ${nounOf(f.obj, 2)} are …`);
    else if (areV && !pl && !isV) res.bad.push(`Nur eins → is: The ${nounOf(f.obj, 1)} is …`);
    else res.ok.push('is/are');
  } else res.ok.push('is/are');

  if (thereIs && !pl && th && th.obj === f.obj && th.direct && th.count !== 1) res.bad.push('Nach There is kommt a oder an: There is a …');
  if (/ a (orange|apple|insect|exercise) /.test(s)) res.bad.push('Vor a, e, i, o, u heißt es an: an orange …');
  if (/ an (red|yellow|blue|green|brown|pink|white|black|grey|book|pen|pencil|ruler|rubber|ball|school|glue|desk|chair) /.test(s)) res.bad.push('Hier heißt es a, nicht an.');
  if (pl && thereAre && th && th.obj === f.obj && th.count == null) res.tips.push(`Schreib dazu, wie viele: There are ${NUM_EN[f.n]} …`);
  else if (pl && th && th.plural && th.count && th.count !== f.n) res.bad.push(`Zähl nochmal: Es sind ${f.n} (${NUM_EN[f.n]}).`);

  if (raw[0] !== raw[0].toUpperCase()) res.tips.push('Satzanfang groß schreiben.');
  if (!/[.!]$/.test(raw)) res.tips.push('Am Ende fehlt der Punkt.');
  res.score = res.bad.length === 0 ? 2 : res.ok.length >= 3 ? 1 : 0;
  return res;
}

// Federpennal (Üb. 12 A): kommen alle Sachen vor – mit Anzahl, Farbe und dem richtigen there is/are?
function checkCaseText(text, items) {
  const raw = text.trim();
  const res = { ok: [], bad: [], tips: [] };
  // „In my pencil case …“ ist der Behälter, kein Ding im Federpennal
  const s = plain(raw).replace(/ (in|inside) (my|the|your) pencil case /g, ' ');
  const things = findThings(s);
  for (const f of items) {
    const th = things.find(x => x.obj === f.obj);
    const name = `${f.n > 1 ? NUM_EN[f.n] + ' ' : ''}${f.colour} ${nounOf(f.obj, f.n)}`;
    if (!th) { res.bad.push(`Es fehlt: ${OBJ_DE[f.obj]}${f.n > 1 ? ` (${f.n} Stück)` : ''}`); continue; }
    const errs = [];
    if (th.plural !== (f.n > 1)) errs.push(f.n > 1 ? `Mehrzahl: ${nounOf(f.obj, 2)}` : `Einzahl: ${nounOf(f.obj, 1)}`);
    if (f.n > 1 && th.count && th.count !== f.n) errs.push(`es sind ${NUM_EN[f.n]}`);
    if (f.n > 1 && !th.count) errs.push(`wie viele? ${NUM_EN[f.n]}`);
    if (f.n === 1 && th.direct && th.count !== 1) errs.push(`mit ${article(th.colours[th.colours.length - 1] || nounOf(f.obj, 1))} davor`);
    if (!th.colours.length) errs.push(`Farbe fehlt (${f.colour})`);
    else if (!th.colours.includes(f.colour)) errs.push(`Farbe: ${f.colour}`);
    if (th.direct && th.verb === 'is' && f.n > 1) errs.push('mehrere → there are');
    if (th.direct && th.verb === 'are' && f.n === 1) errs.push('eins → there is');
    if (errs.length) res.bad.push(`${name}: ${errs.join(', ')}`);
    else res.ok.push(name);
  }
  const extra = things.filter(x => !items.some(f => f.obj === x.obj));
  extra.forEach(x => res.bad.push(`„${x.form}“ ist nicht im Federpennal.`));
  if (!/ there (is|are) /.test(s)) res.bad.push('Verwende there is / there are: In my pencil case there is …');
  if (/ a (orange) /.test(s)) res.bad.push('Vor orange heißt es an: an orange …');
  if (raw && raw[0] !== raw[0].toUpperCase()) res.tips.push('Satzanfang groß schreiben.');
  if (raw && !/[.!]$/.test(raw)) res.tips.push('Am Ende fehlt der Punkt.');
  res.score = res.bad.length === 0 ? 2 : res.ok.length >= Math.ceil(items.length / 2) ? 1 : 0;
  return res;
}

// Deutsch mit Hinweis in Klammern (schon escaped), z. B. „klein (Person)“ – Satzzeichen am Ende des Hinweises weg
function deHint(w) {
  const h = (w.hint || '').replace(/[.!?]+$/, '');
  return esc(w.de) + (h ? ` (${esc(h)})` : '');
}

// Ablenker fürs Auswählen: am liebsten aus derselben Gruppe (Zahlen zu Zahlen, Farben zu Farben).
// Nie ein Wort, das auch stimmen würde: gleiches Deutsch, gleiches Englisch (short = klein / kurz) oder syn.
function distractors(w, k) {
  const sameEnDe = new Set(WORDS.filter(x => norm(x.en) === norm(w.en)).map(x => x.de));
  const pool = WORDS.filter(o => o !== w && !sameEnDe.has(o.de) && norm(o.en) !== norm(w.en)
    && !(w.syn || []).includes(o.id) && !(o.syn || []).includes(w.id));
  const same = shuffle(pool.filter(o => w.grp && o.grp === w.grp));
  const kind = shuffle(pool.filter(o => o.verb === w.verb && !(w.grp && o.grp === w.grp)));
  const rest = shuffle(pool.filter(o => o.verb !== w.verb));
  return [...same, ...kind, ...rest].slice(0, k);
}

// ================================================================
// Ton: Aussprache, Effekte, Vibration
// ================================================================
const TTS = { ok: 'speechSynthesis' in window, voice: null };
function pickVoice() {
  if (!TTS.ok) return;
  const vs = speechSynthesis.getVoices();
  if (!vs.length) return;
  const pref = ['Daniel', 'Arthur', 'Serena', 'Kate', 'Martha', 'Oliver', 'Stephanie', 'Google UK English Female', 'Google UK English Male'];
  const rank = v => {
    let r = pref.findIndex(p => v.name.includes(p));
    if (r < 0) r = 50;
    if (/enhanced|premium/i.test(v.name)) r -= 20;
    return r;
  };
  const gb = vs.filter(v => /en[-_]GB/i.test(v.lang));
  const pool = gb.length ? gb : vs.filter(v => /^en/i.test(v.lang));
  TTS.voice = pool.sort((a, b) => rank(a) - rank(b))[0] || null;
}
if (TTS.ok) {
  pickVoice();
  try { speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) { speechSynthesis.onvoiceschanged = pickVoice; }
}
function speak(text) {
  if (!TTS.ok || !text) return;
  try {
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = TTS.voice ? TTS.voice.lang : 'en-GB';
    if (TTS.voice) u.voice = TTS.voice;
    u.rate = 0.9;
    speechSynthesis.speak(u);
  } catch (e) { /* kein Ton */ }
}
function autoSay(w) { if (S.settings.autoSpeak) speak(w.say); }

let actx = null;
function sfx(kind) {
  if (!S.settings.sfx) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime;
    const seq = {
      ok: [[660, 0], [990, 0.09]],
      bad: [[220, 0], [165, 0.11]],
      tap: [[520, 0]],
      level: [[523, 0], [659, 0.09], [784, 0.18], [1046, 0.27]]
    }[kind] || [];
    for (const [f, d] of seq) {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === 'bad' ? 'square' : 'triangle';
      o.frequency.value = f;
      const peak = kind === 'bad' ? 0.05 : 0.16;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(peak, t + d + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.18);
      o.connect(g).connect(actx.destination);
      o.start(t + d);
      o.stop(t + d + 0.2);
    }
  } catch (e) { /* kein Ton */ }
}
// iPhone hat keine Vibration-API; ein unsichtbarer Schalter (iOS 18+) löst ein kurzes Haptik-Feedback aus
function haptic() {
  if (!S.settings.sfx) return;
  try {
    if (navigator.vibrate) { navigator.vibrate(18); return; }
    const label = document.createElement('label');
    label.ariaHidden = 'true';
    label.style.display = 'none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    label.appendChild(input);
    document.head.appendChild(label);
    label.click();
    label.remove();
  } catch (e) { /* egal */ }
}

// ================================================================
// Kleine UI-Helfer
// ================================================================
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function exHTML(w) { return esc(w.ex).replace(/\[([^\]]+)\]/, '<b>$1</b>'); }
function clozeHTML(w) { return esc(w.ex).replace(/\[([^\]]+)\]/, (_, g) => `<span class="gap" style="--n:${g.length}"></span>`); }
function sayBtn(w, cls = '') {
  return TTS.ok ? `<button class="say keepfocus ${cls}" type="button" data-act="say" data-say="${esc(w.say)}" aria-label="Vorlesen">🔊</button>` : '';
}
// tag: kleiner Hinweis im Band, z. B. "Unit 1" bei eingestreuten Karten aus älteren Units
function tierBand(lv, right, tag) {
  const cls = lv === 6 ? 'band holo' : 'band';
  const stars = lv >= 1 && lv <= 5 ? '★'.repeat(lv) + '<span class="dim">' + '★'.repeat(5 - lv) + '</span>' : (lv === 6 ? '👑' : '');
  return `<div class="${cls}" style="--tier:var(--t${lv})"><span>${TIER_LABEL[lv]}${tag ? `<em class="utag">${esc(tag)}</em>` : ''}</span><span>${right || stars}</span></div>`;
}
function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function shake(el) { restartAnim(el, 'shake'); }

let toastTimer = 0;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// Einfaches Bottom-Sheet. buttons: [{ label, value, cls }]
function sheet(html, buttons) {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}
      <div class="sheet-btns">${(buttons || []).map((b, i) => `<button class="btn ${b.cls || ''}" type="button" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    const close = val => { wrap.remove(); resolve(val); };
    wrap.addEventListener('click', e => {
      if (e.target === wrap) return close(null);
      const b = e.target.closest('[data-i]');
      if (b) close(buttons[+b.dataset.i].value);
      const s = e.target.closest('[data-act="say"]');
      if (s) speak(s.dataset.say);
    });
    document.body.appendChild(wrap);
    const first = wrap.querySelector('textarea, input');
    if (first) first.focus();
  });
}

let fxToken = 0;
function stopFx() {
  fxToken++;
  const cv = $('#fx');
  cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const token = ++fxToken;
  const cv = $('#fx'), ctx = cv.getContext('2d');
  const W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colors = ['#B6F23A', '#FFD23F', '#2FD0F0', '#B26BFF', '#FF9A2B', '#FF5168', '#FFFFFF'];
  const P = Array.from({ length: 110 }, () => ({
    x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.3,
    vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 12 - 5,
    r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.35,
    w: 7 + Math.random() * 7, h: 10 + Math.random() * 8,
    c: colors[Math.floor(Math.random() * colors.length)]
  }));
  let last = performance.now();
  const frame = now => {
    if (token !== fxToken) return;   // Bildschirm gewechselt
    const k = Math.min(2, (now - last) / 16.7);
    last = now;
    ctx.clearRect(0, 0, W, H);
    let alive = 0;
    for (const p of P) {
      p.vy += 0.38 * k; p.vx *= 0.995; p.x += p.vx * k; p.y += p.vy * k; p.r += p.vr * k;
      if (p.y > H + 30) continue;
      alive++;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#131849';
      ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (alive) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
  };
  requestAnimationFrame(frame);
}

// Sichtbare Höhe über der Tastatur (iPhone) für das Layout der Abfrage
function syncViewport() {
  const vv = window.visualViewport;
  const h = vv ? vv.height : innerHeight;
  document.documentElement.style.setProperty('--vvh', h + 'px');
  document.body.classList.toggle('kb', !!vv && innerHeight - vv.height > 120);
}
if (window.visualViewport) visualViewport.addEventListener('resize', syncViewport);
addEventListener('resize', syncViewport);

// ================================================================
// Screens
// ================================================================
let screen = '';
let updateReady = false;   // neue Version im Hintergrund geladen – beim nächsten Mal auf der Startseite neu laden

function topbar(title, back = 'home') {
  return `<header class="topbar">
    <button class="icon-btn" type="button" data-act="${back}" aria-label="Zurück">‹</button>
    <h1 class="outline">${title}</h1>
  </header>`;
}

// ---------- Willkommen ----------
function welcome() {
  screen = 'welcome';
  stopFx();
  app.innerHTML = `
  <section class="screen welcome">
    <div class="logo-fan" aria-hidden="true">
      <span class="mini" style="--i:-1;--tier:var(--t3)"></span>
      <span class="mini" style="--i:1;--tier:var(--t4)"></span>
      <span class="mini hero-card" style="--i:0"><b>W</b></span>
    </div>
    <h1 class="outline hero">Word Legends</h1>
    <p class="lead">Jedes Wort ist eine Karte.<br>Bring alle ${WORDS.length} auf <span class="legend-word">Legendär</span>!</p>
    <ul class="rules">
      <li><span>⚡</span><p><b>Geladene Karten</b> kannst du eine Stufe hochleveln – einmal pro Tag.</p></li>
      <li><span>⏳</span><p>Danach <b>lädt die Karte auf</b>: 1, 2, 4, 7, 14, dann 30 Tage. So wandert das Wort ins Langzeitgedächtnis.</p></li>
      <li><span>✍️</span><p>Du <b>tippst die Wörter selbst</b>, so wie im Test.</p></li>
    </ul>
    <form class="panel name-form" id="welcome-form">
      <label for="nm">Wie heißt du?</label>
      <input id="nm" type="text" maxlength="20" placeholder="Dein Name" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="go" value="${esc(S.settings.name)}">
      <button class="btn go big" type="submit">Los geht’s</button>
    </form>
  </section>`;
  $('#welcome-form').addEventListener('submit', e => {
    e.preventDefault();
    S.settings.name = $('#nm').value.trim().slice(0, 20);
    S.ui.onboarded = true;
    save();
    $('#nm').blur();
    home();
  });
}

// ---------- Start ----------
function isStandalone() { return navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; }
function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }

function home() {
  if (updateReady) { location.reload(); return; }
  screen = 'home';
  stopFx();
  SES = null;
  document.body.classList.remove('in-session');
  refreshStreak();
  schularbeitGeschrieben();
  const due = missionDue();
  const nn = newCounts();
  const quota = nn.v + nn.g;
  const counts = tierCounts();
  const collected = WORDS.length - counts[0];
  const L = levelInfo(S.stats.xp);
  const streak = S.stats.streak;
  const name = S.settings.name;
  const focus = focusUnit();
  const exam = examActive();
  const eyebrow = `Heute${!exam && focus ? ` · Schwerpunkt ${esc(unitTitle(focus))}` : ''}`;

  let mission;
  if (exam) mission = '';   // steht in der Ziel-Karte (zielHTML)
  else if (due.length || quota) {
    const mins = minutes(due.length, nn);
    const oldN = due.filter(c => !inFocus(c)).length;
    const news = [];
    if (nn.v) news.push(`<b>${nn.v}</b> ${nn.v === 1 ? 'neues Wort' : 'neue Wörter'}`);
    if (nn.g) news.push(`<b>${nn.g}</b> Grammatik-${nn.g === 1 ? 'Karte' : 'Karten'}`);
    let line;
    if (due.length && news.length) line = `<b>${due.length}</b> ${due.length === 1 ? 'Karte ist' : 'Karten sind'} geladen, dazu ${news.join(' und ')}.`;
    else if (due.length) line = `<b>${due.length}</b> ${due.length === 1 ? 'Karte ist' : 'Karten sind'} geladen.`;
    else line = `${news.join(' und ')} ${quota === 1 ? 'wartet' : 'warten'} auf dich.`;
    mission = `
      <div class="eyebrow">${eyebrow}</div>
      ${handHTML(due, quota)}
      <p class="mission-line">${line}</p>
      <p class="mission-time">ca. ${mins} ${mins === 1 ? 'Minute' : 'Minuten'}${oldN ? ` · ${oldN} ${oldN === 1 ? 'Karte' : 'Karten'} aus älteren Units` : ''}</p>
      <button class="btn go big" type="button" data-act="start">Start</button>`;
  } else {
    const tomorrow = addDays(today(), 1);
    const dueTomorrow = collectedCards().filter(c => effDue(c) <= tomorrow);
    const nTomorrow = Math.min(ruheTag(tomorrow) ? RUHE_CAP : Infinity, focusSet()
      ? dueTomorrow.filter(inFocus).length + Math.min(OLD_PER_DAY, dueTomorrow.filter(c => !inFocus(c)).length)
      : dueTomorrow.length);
    const extra = pickNew(5).length + pickGram(3).length;
    let next = '';
    if (nTomorrow) next = `Morgen ${nTomorrow === 1 ? 'ist' : 'sind'} <b>${nTomorrow}</b> ${nTomorrow === 1 ? 'Karte' : 'Karten'} wieder geladen.`;
    else if (collected) {
      const soon = collectedCards().map(effDue).sort()[0];
      next = `Die nächste Karte ist ${inDays(daysBetween(today(), soon))} wieder geladen.`;
    }
    mission = `
      <div class="eyebrow">${eyebrow}</div>
      <p class="mission-done">Mission geschafft ✓</p>
      <p class="mission-line">${next}</p>
      <div class="two">
        ${extra ? `<button class="btn" type="button" data-act="extraNew">+${extra} Karten</button>` : ''}
        ${collected ? `<button class="btn" type="button" data-act="practiceHard">Freies Üben</button>` : ''}
      </div>
      <p class="fineprint">Extra-Runden bringen XP. Karten leveln aber erst wieder, wenn sie geladen sind.</p>`;
  }

  let testPill = '';
  const td = testDate();
  if (td && !exam) {
    const d = daysBetween(today(), td);
    if (d >= 0) testPill = `<div class="pill test">📝 ${d === 0 ? 'Test heute – viel Glück!' : d === 1 ? 'Test morgen' : `Test in ${d} Tagen`}</div>`;
  }

  const installHint = (!isStandalone() && isIOS() && !S.ui.hideInstall) ? `
    <div class="panel install">
      <p><b>Als App aufs iPhone:</b> unten auf <span class="share">⬆︎</span> Teilen tippen, dann „Zum Home-Bildschirm“. So bleibt dein Fortschritt sicher gespeichert.</p>
      <button class="link" type="button" data-act="hideInstall">Ausblenden</button>
    </div>` : '';

  app.innerHTML = `
  <section class="screen home">
    <header class="home-top">
      <h1 class="outline hello">${name ? `Hi ${esc(name)}!` : 'Hi!'}</h1>
      <button class="icon-btn" type="button" data-act="settings" aria-label="Einstellungen">⚙︎</button>
    </header>
    <div class="pills">
      ${streak ? `<div class="pill streak">🔥 ${streak} ${streak === 1 ? 'Tag' : 'Tage'}</div>` : ''}
      <div class="pill level">★ Level ${L.lvl}<span class="xpmini"><i style="width:${Math.round(L.into / L.need * 100)}%"></i></span></div>
      ${testPill}
      ${landgangFrei() && addDays(today(), 1) !== EXAM.date ? `<button class="pill landgang" type="button" data-act="landgang" aria-label="Landgang: ${landgangFrei()} freier Tag">⚓ ${landgangFrei()}</button>` : ''}
    </div>
    ${exam ? zielHTML(due, nn) : `<div class="panel mission">${mission}</div>`}
    ${exam && examVorbei() ? '' : planSlot()}
    ${installHint}
    <div class="shelf">
      <div class="shelf-head"><h2>Deine Sammlung</h2><span>${collected} von ${WORDS.length}</span></div>
      <div class="stacks">${counts.map((c, lv) => stackHTML(lv, c)).join('')}</div>
      ${UNITS.length > 1 ? `<div class="unitline">${UNITS.slice().reverse().map(u => {
        const ws = WORDS.filter(w => w.unit === u.id);
        const got = ws.filter(w => S.w[w.id]).length;
        const legend = ws.filter(w => S.w[w.id] && S.w[w.id].lv === 6).length;
        return `<span class="${!exam && u.id === focus ? 'on' : ''}">${esc(u.title)} ${legend === ws.length ? '👑' : `${got}/${ws.length}`}</span>`;
      }).join('')}</div>` : ''}
    </div>
    <div class="two">
      <button class="btn" type="button" data-act="test">📝 Probetest</button>
      <button class="btn" type="button" data-act="cards">🃏 Karten</button>
    </div>
    <button class="btn big ghostish" type="button" data-act="rules">📘 Grammatik-Regeln</button>
  </section>`;
}
// Ehrliche Zeitangabe für die Mission: Sekunden je Karte aus legends-status.js (Wiederholung mit einem Anteil Fehler,
// neue Vokabel mit allen drei Schritten), angepasst an das eigene Tempo der letzten Übungstage.
function minutes(nDue, nn) {
  const W = { due: 11.5, v: 30, g: 17 };
  let geschaetzt = 0, gemessen = 0;
  const heute = today();
  for (const [d, e] of Object.entries(S.log)) {
    if (d >= heute || daysBetween(d, heute) > 21 || (e.a || 0) + (e.n || 0) < 10) continue;
    geschaetzt += e.a * W.due + e.n * 25;
    gemessen += e.s || 0;
  }
  const tempo = geschaetzt ? Math.max(0.7, Math.min(1.4, gemessen / geschaetzt)) : 1;
  return Math.max(1, Math.round((nDue * W.due + nn.v * W.v + nn.g * W.g) * tempo / 60));
}

// ---------- Plan-Karte: dieselbe Ampel, die Mama und Papa sehen – im Ton fürs Kind, ohne Rot, ohne Minuten, ohne XP ----------
// Mit Testdatum rechnet die Prognose (legends-status.js) je nach Abstand bis zu ein paar Zehntelsekunden. Darum: Ergebnis
// merken, solange sich weder der Tag noch der Speicherstand ändert, und sonst erst die Startseite zeigen, dann füllen.
let PLAN = null;   // { key, bericht, urteil }
function planKey() { return today() + '|' + saveCount; }
function planNow() {
  if (PLAN && PLAN.key === planKey()) return PLAN;
  const bericht = STATUS.bericht(berichtEingabe());
  save();   // bericht() trägt fertig, offen und sicher von heute ins Protokoll ein und friert den Plan je Termin ein
  PLAN = { key: planKey(), bericht, urteil: STATUS.urteil(bericht, today()) };
  return PLAN;
}
// Nie darf die Startseite an der Plan-Karte hängen: Jeder Fehler hier lässt nur die Karte weg.
function planSlot() {
  if (!STATUS) return '';
  try {
    if (PLAN && PLAN.key === planKey()) return planHTML(PLAN);
    setTimeout(() => {
      const el = $('#plan');
      if (!el) return;
      try { el.outerHTML = planHTML(planNow()); }
      catch (e) { el.remove(); console.warn('Plan-Karte:', e); }
    }, 30);
    // bis dahin der letzte Stand (fast immer gleich) bzw. ein leerer Platzhalter
    return PLAN ? planHTML(PLAN) : '<div class="panel plan wait" id="plan" aria-hidden="true"></div>';
  } catch (e) {
    console.warn('Plan-Karte:', e);
    return '';
  }
}
const DAY_SHORT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
// Vorlese-Texte der Tagespunkte, gleich wie in Spell (Mission = der ganze Tag, Projektleitung 08.11.2026)
const DAY_STATE = { fertig: 'Mission geschafft', teil: 'angefangen, Mission noch offen', aus: 'nicht geübt', frei: 'nichts fällig', offen: 'noch offen' };
function planHTML(p) {
  const b = p.bericht, u = p.urteil;
  // Ohne Termin (pause) oder ohne Bericht (unbekannt) gibt es keine Ampel: neutral grau, nicht grün
  const tone = { rot: 'sos', gelb: 'catch', gruen: 'ok' }[u.stufe] || 'calm';
  // Die letzten 7 Tage: sechs aus dem Bericht, dazu heute (noch offen ist heute kein verpasster Tag)
  const t = today(), e = S.log[t] || {};
  // In der Schularbeits-Zeit: Solange ② offen ist, ist erst die Runde geschafft. Und „Nachholen musst du nichts“ verträgt sich
  // nicht mit „Aufholen“ oder „Notfallplan“. Für die Eltern bleibt beides, wie es ist.
  const exam = examMode(), nochZwei = exam && !!e.f && !heuteFrei() && !!auftragHeute().dran;
  const titel = (exam && { rot: 'Zusammen planen', gelb: 'Weiter geht’s' }[u.stufe]) || u.kind.titel;
  let text = u.kind.text;
  if (exam && u.stufe === 'rot') text = b.heute.fertig ? 'Mission geschafft, stark! Morgen geht es weiter.' : 'Schaut heute zusammen, wie es weitergeht. Das geht sich aus.';
  if (exam && heuteFrei()) text = text.replace(/Mission geschafft.*$/, 'Heute ist frei, morgen geht es weiter.');
  if (nochZwei) text = text.replace(/Mission geschafft.*$/, 'Runde geschafft ✓ Jetzt noch ②.');
  const todayState = nochZwei ? 'teil' : e.f ? 'fertig' : (e.a || 0) + (e.n || 0) > 0 ? 'teil' : b.heute.faellig + b.heute.neu > 0 ? 'offen' : 'frei';
  const days = b.tage.slice(-6).map(x => ({ d: x.d, s: x.s })).concat({ d: t, s: todayState, today: true });
  const dots = days.map(x => {
    const [y, m, d] = x.d.split('-').map(Number);
    const wd = new Date(y, m - 1, d, 12).getDay();
    const name = x.today ? 'heute' : DAY_SHORT[wd];
    return `<li class="pday ${x.s}${x.today ? ' today' : ''}" aria-label="${x.today ? 'Heute' : WEEKDAYS[wd]}: ${DAY_STATE[x.s] || ''}"><i aria-hidden="true"></i><span aria-hidden="true">${name}</span></li>`;
  }).join('');
  return `<div class="panel plan ${tone}" id="plan">
    <div class="plan-head"><span class="eyebrow">Dein Plan</span><span class="plan-stamp">${esc(titel)}</span></div>
    <p class="plan-text">${esc(text)}</p>
    <ol class="plan-days" aria-label="Die letzten 7 Tage">${dots}</ol>
    <p class="fineprint">Das sehen Mama und Papa auch.</p>
  </div>`;
}

// ---------- Schularbeit: Zettel der Lehrerin mit echtem Fortschritt ----------
const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONTHS = ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
function dateLabel(ds) {
  const [y, m, d] = ds.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12);
  return `${WEEKDAYS[dt.getDay()]}, ${d}. ${MONTHS[m - 1]}`;
}
function avg(xs) { return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0; }
// Wie sicher sitzt eine Karte? Ab Stufe 3 wurde sie nach Pausen von 1 und 2 Tagen noch gewusst
function cardScore(c) { const st = S.w[c.id]; return st ? [0, 0.35, 0.7, 1, 1, 1, 1][st.lv] : 0; }
function cardsScore(list) { return avg(list.map(cardScore)); }
function vocabOf(unit) { return WORDS.filter(w => w.unit === unit); }
function gramOf(topic) { return TOPIC[topic] ? TOPIC[topic].items.filter(it => !it.bonus) : []; }
// Schreib-Training in der App: so viele perfekte Sätze gelten als geschafft
const WRITE_GOAL = { case: 3, scene: 8, person: 8, week: 8 };
function writeProgress(task) {
  const w = S.write[task] || {};
  if (task === 'me') return w.ok ? 1 : w.text ? 0.4 : 0;
  return Math.min(1, (w.done || 0) / (WRITE_GOAL[task] || 8));
}
function partProgress(p) {
  if (p.kind === 'vocab') return cardsScore(vocabOf(p.unit));
  if (p.kind === 'gram') return cardsScore(gramOf(p.topic));
  if (p.kind === 'tick') { const t = S.ticks[p.id] || []; return p.ticks.filter((_, i) => t[i]).length / p.ticks.length; }
  if (p.kind === 'auftrag') return avg(p.ids.map(id => (AUFTRAG[id] && auftragDone(AUFTRAG[id]) ? 1 : 0)));
  if (p.kind === 'write') return writeProgress(p.task);
  return 0;
}
// Kein trauriges Gesicht: Was wenig geübt ist, war meistens einfach noch nicht dran
function face(v) { return v >= 0.85 ? '😃' : v >= 0.5 ? '🙂' : v > 0.15 ? '😐' : '🌱'; }

// ---------- Aufträge: was neben der App dran ist (digi4school, laut lesen, Blätter), jeder mit seinem Tag ----------
// Steht in exam.js (auftraege). Abgehakt wird mit Datum in S.auftrag; ein Auftrag in der App (auto) hakt sich selbst ab.
const AUFTRAEGE = (EXAM && EXAM.auftraege) || [];
const AUFTRAG = Object.create(null);
AUFTRAEGE.forEach(a => { AUFTRAG[a.id] = a; });
const AUFTRAG_ICON = { digi: '💻', laut: '🗣️', blatt: '✏️', probe: '📝', app: '📱' };
function auftragDone(a) { return a.auto ? writeProgress(a.auto) >= 1 : !!S.auftrag[a.id]; }
function auftragDay(a) { return a.auto ? (auftragDone(a) ? (S.write[a.auto] || {}).date || '' : '') : S.auftrag[a.id] || ''; }
// Felder für die Reihenfolge: vor = bleibt dran, bis er erledigt ist, längstens bis zum Tag bis (Probe, Verbessern: Sonst
// wäre nach einer vergessenen Probe die Runde bis zur Schularbeit freiwillig) · nach = erst am Tag nach diesem
// Auftrag · statt = ersetzt an seinem Tag die Runde. Was vor der Probe offen blieb, ist mit ihr verfallen: Die Probe zeigt
// ohnehin, was noch fehlt. Abhaken lässt es sich in der Liste trotzdem.
const PROBE = AUFTRAEGE.find(a => a.statt) || null;
function auftragBereit(a) { const v = a.nach && AUFTRAG[a.nach]; return !v || (auftragDone(v) && auftragDay(v) < today()); }
function auftragVerfallen(a) { return !auftragDone(a) && ((!!PROBE && a.ab < PROBE.ab && today() >= PROBE.ab) || (!!a.bis && today() > a.bis)); }
// Heute dran: was Vorrang hat, sonst der Auftrag dieses Tages, sonst der älteste, der noch offen ist (nie an einem
// freien oder leichten Tag). Mehr als einer ist nie Pflicht.
function auftragHeute() {
  const t = today();
  const offen = AUFTRAEGE.filter(a => a.ab <= t && !auftragDone(a) && !auftragVerfallen(a) && auftragBereit(a));
  const erledigt = AUFTRAEGE.filter(a => auftragDay(a) === t);
  const ruhig = heuteFrei() || (EXAM.leicht || []).includes(t);
  const dran = offen.find(a => a.vor) || (erledigt.some(a => a.vor) ? null : offen.find(a => a.ab === t)
    || (erledigt.length || ruhig ? null : offen[0])) || null;
  return { dran, erledigt, offen, rest: offen.filter(a => a !== dran) };
}
// Am Tag der Probe ist die Runde freiwillig, längstens bis zum Tag bis. Danach zählt jede Runde, auch wenn die Probe spät
// nachkommt: Die drei Tage davor sind die wichtigsten.
function stattRunde() {
  if (!PROBE || (PROBE.bis && today() > PROBE.bis)) return false;
  const A = auftragHeute();
  return !!((A.dran && A.dran.statt) || A.erledigt.some(a => a.statt));
}
function missionFertig() { return !auftragHeute().dran && (heuteFrei() || stattRunde() || rundeFertig()); }

// ---------- Ziel-Karte: Countdown, große Zahl, Balken mit Ziellinie, darunter die Mission des Tages ----------
const ZIELLINIE = (EXAM && EXAM.ziellinie) || 90;
function linie(b) { return b.linie || ZIELLINIE; }   // ein Balken darf eine eigene Linie haben
function pct(x) { return x >= 1 ? 100 : Math.max(0, Math.floor(x * 100 + 1e-9)); }   // 89,9 ist noch nicht über der Linie
function balkenListe() {
  if (EXAM && EXAM.balken) return EXAM.balken;
  return EXAM ? [...EXAM.units.map(u => ({ id: u, titel: 'Wörter ' + unitTitle(u), units: [u] })), { id: 'gram', titel: 'Grammatik', gram: true }] : [];
}
function balkenWert(b) {
  if (b.units) return cardsScore(b.units.flatMap(vocabOf));
  if (b.gram) return cardsScore([...EXAM_TOPICS].flatMap(gramOf));
  if (b.auftraege) return AUFTRAEGE.length ? AUFTRAEGE.filter(auftragDone).length / AUFTRAEGE.length : 1;
  return 0;
}
// Prozent und BEREIT rechnen nur aus den Karten: Einen Auftrag abzuhaken ist kein Können, und ein ausgelassener sperrt nichts.
// Die Aufträge stehen als eigene Zeile darunter (und im Bericht für die Eltern als Balken).
function zielStand() {
  const alle = balkenListe().map(b => { const wert = balkenWert(b); return { ...b, wert, prozent: pct(wert) }; });
  const balken = alle.filter(b => !b.auftraege);
  const wert = avg(balken.map(b => b.wert));
  return {
    balken, auftraege: alle.find(b => b.auftraege) || null, wert, prozent: pct(wert),
    bereit: balken.length > 0 && balken.every(b => b.prozent >= linie(b)),
    perfekt: balken.length > 0 && balken.every(b => b.prozent >= 100)
  };
}
// BEREIT schon einmal verdient? Gilt nur für diese Schularbeit
function warBereit() { const x = S.ui.bereit; return !!x && x.id === EXAM.id; }
// Letzter Abend nach der Mission und Tag der Schularbeit: Was sich nicht mehr holen lässt, steht auch nicht mehr da
function nichtsMehrOffen() { return today() === EXAM.date || (addDays(today(), 1) === EXAM.date && missionFertig()); }
function balkenHTML(b) {
  const p = b.prozent, over = p >= linie(b), zuSpaet = nichtsMehrOffen();
  return `<button class="zrow ${over ? 'over' : ''}" type="button" data-act="balken" data-id="${esc(b.id)}" aria-label="${esc(b.titel)}: ${p} Prozent">
    <span class="zlabel">${esc(b.titel)}</span><span class="zpct">${p} %</span>
    <span class="zbar" style="--linie:${linie(b)}%"><i style="width:${p}%"></i><b class="zlinie" aria-hidden="true"></b></span>
    <span class="zrest ${over ? 'ok' : ''}">${over ? 'bereit' : linie(b) - p <= 20 && !zuSpaet ? `noch ${linie(b) - p} %` : ''}</span></button>`;
}
function auftragZeile(b) {
  const n = AUFTRAEGE.filter(auftragDone).length;
  return b && AUFTRAEGE.length ? `<button class="aufzeile" type="button" data-act="auftraege"><span>✏️ ${esc(b.titel)}: <b>${n} von ${AUFTRAEGE.length} ✓</b></span><span aria-hidden="true">›</span></button>` : '';
}
function sichereKarten() { return collectedCards().filter(c => inFocus(c) && S.w[c.id].lv >= 3).length; }
function zielSatz(z, d) {
  if (examVorbei()) return `Geschafft! Die Schularbeit ist geschrieben. ${sichereKarten()} sichere Karten hast du dir dafür geholt.`;
  if (d <= 0) return `Heute ist es so weit. Du bringst ${sichereKarten()} sichere Karten mit. Lies jede Angabe zweimal, fang mit dem Leichten an, kontrolliere am Schluss.`;
  if (d === 1) return missionFertig() ? 'Morgen ist die Schularbeit. Was du geübt hast, festigt sich heute im Schlaf.' : 'Morgen ist die Schularbeit. Heute deine Mission, dann früh schlafen: Im Schlaf festigt sich, was du geübt hast.';
  if (z.perfekt) return 'Alle Balken voll. Perfekt!';
  if (z.bereit) return 'BEREIT! Alle Balken sind über der Ziellinie. Das hast du dir Tag für Tag geholt. Die Mission hält es frisch.';
  const drunter = z.balken.filter(b => b.prozent < linie(b));
  // Ein Balken kann nach einem Fehler kurz unter die Linie rutschen: Verdient bleibt verdient
  if (warBereit()) return drunter.length === 1 ? `${drunter[0].titel}: knapp unter der Linie (${drunter[0].prozent} %). Deine nächste Runde holt das.` : 'Knapp unter der Linie. Deine nächste Runde holt das.';
  if (drunter.length === 1) return `Noch 1 Balken: ${drunter[0].titel}, noch ${linie(drunter[0]) - drunter[0].prozent} %.`;
  const neu = unseenWords().filter(inFocus).length + unseenGram().length;
  if (neu && isDayStr(EXAM.neuBis) && today() <= EXAM.neuBis) return `Ziel: alle ${z.balken.length} Balken über die Ziellinie. Das meiste Neue kommt ${neuBisText()}, danach wird vor allem gefestigt.`;
  return `Ziel: alle ${z.balken.length} Balken über die Ziellinie.`;
}
function missionZeile(offen, html, act, id) {
  const haken = `<span class="mhaken" role="img" aria-label="${offen ? 'offen' : 'erledigt'}">${offen ? '○' : '✓'}</span>`;
  return offen
    ? `<button class="mzeile" type="button" data-act="${act}"${id ? ` data-id="${esc(id)}"` : ''}>${haken}<span class="mtext">${html}</span></button>`
    : `<div class="mzeile ok">${haken}<span class="mtext">${html}</span></div>`;
}
// Nach einer Pause: ein Satz über der Mission, bis heute geübt wurde. Nie ein Vorwurf, nie ein Berg.
function wiederDa() {
  if (geuebtHeute() || heuteFrei()) return '';
  if (landgangTage().includes(addDays(today(), -1))) return 'Gestern war dein Landgang ⚓ Deine Serie läuft weiter, nachholen musst du nichts.';
  return verpassteTage().length ? 'Da bist du wieder! Nachholen musst du nichts, heute geht es ganz normal weiter.' : '';
}
// Blick auf morgen, wenn die Mission geschafft ist. Am Vorabend der Schularbeit steht dazu schon der Satz ganz oben.
function morgenHTML() {
  const morgen = addDays(today(), 1);
  if (morgen === EXAM.date) return '';
  if (freieTage().includes(morgen)) return '<p class="mission-line">Morgen ist frei.</p>';
  if (PROBE && PROBE.ab === morgen && !auftragDone(PROBE)) return `<p class="mission-line">Morgen: ${esc(PROBE.titel)}. Dafür keine Runde.</p>`;
  // Dieselbe Rechnung wie morgen in missionDue(): Karten vom Zettel bis zur Grenze des Tages, dazu ein paar alte
  const da = collectedCards().filter(c => effDue(c) <= morgen), grenze = tagesGrenze('wdh', morgen);
  const n = Math.min(grenze === null ? reviewCap() : grenze, da.filter(inFocus).length)
    + Math.min(OLD_PER_DAY, da.filter(c => !inFocus(c) && (!EXAM.hilft || helpsExam(c))).length);
  return n ? `<p class="mission-line">Morgen ${n === 1 ? 'ist' : 'sind'} <b>${n}</b> ${n === 1 ? 'Karte' : 'Karten'} wieder geladen.</p>` : '';
}
// Am Tag der Schularbeit ab 13 Uhr: geschrieben ist geschrieben
function examVorbei() { return today() === EXAM.date && new Date().getHours() >= 13; }
const zugabe = () => SCHREIBEN ? '<button class="btn" type="button" data-act="hear">🕵️ Piraten-Detektiv</button>' : '';
// Deine Mission heute: ① die Runde (alles Geladene und Neue), ② der Auftrag des Tages, wenn es einen gibt
function tagesboxHTML(due, nn) {
  const d = daysBetween(today(), EXAM.date);
  const offenR = due.length + nn.v + nn.g > 0;
  if (examVorbei()) return '<div class="tagesbox fertig" role="group" aria-label="Heute ist frei"><p class="mission-done">Heute ist frei ⚓</p></div>';
  if (d <= 0) {
    // Am Tag der Schularbeit nur überwiegend sichere Karten, nie die wackeligsten
    return '<button class="btn go big start" type="button" data-act="warmup">🔥 Aufwärmen, wenn du magst</button><p class="fineprint center">3 Minuten reichen. Neues kommt heute nicht mehr.</p>';
  }
  if (heuteFrei()) {
    return `<div class="tagesbox fertig" role="group" aria-label="Heute ist frei">
      <p class="mission-done">${landgangTage().includes(today()) ? 'Landgang ⚓' : 'Heute ist frei ⚓'}</p>
      <p class="fineprint center">${esc((EXAM.frei || {})[today()] || 'Genieß den Tag. Morgen geht es weiter, nachholen musst du nichts.')}</p>
      ${offenR ? '<button class="link" type="button" data-act="start">Trotzdem eine Runde</button>' : ''}</div>`;
  }
  const A = auftragHeute();
  const e = S.log[today()] || {};
  const auf = A.dran || A.erledigt[A.erledigt.length - 1] || null;
  const statt = stattRunde();   // Heute ist die Probe dran: Sie ersetzt die Runde
  const zwei = !!auf && !statt;
  const teile = [`<b>${zwei ? '① ' : ''}Runde</b>`];
  if (offenR) {
    if (due.length) teile.push(`${due.length} geladen`);
    if (nn.v) teile.push(`${nn.v} ${nn.v === 1 ? 'neues Wort' : 'neue Wörter'}`);
    if (nn.g) teile.push(`${nn.g}× Grammatik neu`);
    teile.push(`ca. ${minutes(due.length, nn)} Min.`);
  }
  const zeilen = statt ? [] : [missionZeile(offenR, teile.join(' · '), 'start')];
  if (auf) {
    const kopf = `<b>${zwei ? '② ' : ''}${AUFTRAG_ICON[auf.art] || ''} ${esc(auf.titel)}</b>`;
    zeilen.push(missionZeile(!!A.dran, A.dran ? `${kopf} · ca. ${auf.min} Min.` : kopf, 'auftrag', auf.id));
  }
  const fertig = (statt || !offenR) && !A.dran;
  const freiwillig = statt && offenR ? '<button class="link" type="button" data-act="start">Die Runde ist heute freiwillig. Trotzdem eine spielen</button>' : '';
  if (fertig) {
    const getan = (e.a || 0) + (e.n || 0) > 0 || A.erledigt.length;
    return `<div class="tagesbox fertig" role="group" aria-label="Deine Mission heute">
      <p class="mission-done">${getan ? 'Mission geschafft ✓' : 'Für heute erledigt ✓'}</p>
      <div class="mzeilen">${zeilen.join('')}</div>${freiwillig}</div>
      ${d === 1 ? '<p class="mission-line">Für heute ist Schluss. Federpennal packen, Buch zu, früh schlafen.</p>' : statt ? morgenHTML() : `${morgenHTML()}
      <p class="fineprint center">Noch Lust? Das ist Zugabe:</p>
      <div class="two exam-btns">${zugabe()}<button class="btn" type="button" data-act="practiceHard">🃏 Freies Üben</button></div>`}`;
  }
  const knopf = offenR && !statt
    ? '<button class="btn go big start" type="button" data-act="start">Start</button>'
    : `<button class="btn go big start" type="button" data-act="auftrag" data-id="${esc(auf.id)}">Auftrag öffnen</button>`;
  const klein = A.dran && A.dran.ab < today() && !A.dran.vor ? '② hat auf dich gewartet. Heute ist Platz dafür, mehr kommt nicht dazu.'
    : !zwei ? '' : offenR && A.dran ? 'Sind beide ✓, ist deine Mission geschafft. Reihenfolge, wie du magst.'
    : offenR ? 'Noch ①, dann ist deine Mission geschafft.' : 'Noch ②, dann ist deine Mission geschafft.';
  return `<div class="tagesbox" role="group" aria-labelledby="tb-titel">
    <div class="eyebrow" id="tb-titel">Deine Mission heute</div>
    <div class="mzeilen">${zeilen.join('')}</div>
    ${knopf}
    ${klein ? `<p class="fineprint center">${klein}</p>` : ''}${freiwillig}
  </div>`;
}
function zielHTML(due, nn) {
  const d = daysBetween(today(), EXAM.date);
  const z = zielStand();
  if (z.bereit && !warBereit()) { S.ui.bereit = { id: EXAM.id, tag: today() }; save(); setTimeout(() => { if (screen === 'home') { confetti(); sfx('level'); } }, 250); }
  const stempel = z.perfekt ? '<span class="stempel perfekt">PERFEKT</span>' : z.bereit || (warBereit() && nichtsMehrOffen()) ? '<span class="stempel">BEREIT</span>'
    : warBereit() ? '<span class="stempel fast">FAST BEREIT</span>' : '';
  // Zuerst, was heute zu tun ist (der Start-Knopf ist ohne Scrollen zu sehen), dann der Weg zum Ziel
  const satz = `<p class="ziel-sub">${esc(zielSatz(z, d))}</p>`;
  const gruss = d <= 0 ? '' : (!geuebtHeute() && (EXAM.gruss || {})[today()]) || wiederDa();
  return `<div class="panel ziel" id="ziel">
    <div class="exam-head">
      <div><div class="eyebrow">${esc(EXAM.title)}</div><h2 class="exam-date">${esc(dateLabel(EXAM.date))}</h2></div>
      <div class="countdown" aria-label="${d <= 0 ? 'heute' : d === 1 ? 'noch 1 Tag' : `noch ${d} Tage`}"><b>${d <= 0 ? '!' : d}</b><span>${d <= 0 ? 'heute' : d === 1 ? 'Tag' : 'Tage'}</span></div>
    </div>
    ${d <= 1 ? satz : ''}
    ${gruss ? `<p class="wieder">${esc(gruss)}</p>` : ''}
    ${tagesboxHTML(due, nn)}
    <div class="ziel-zahlrow"><div class="ziel-zahl"><b>${z.prozent}</b><span>%</span></div><b class="ziel-wort">geschafft</b>${stempel}</div>
    <div class="zrows">${z.balken.map(balkenHTML).join('')}${auftragZeile(z.auftraege)}</div>
    ${d <= 1 ? '' : satz}
    <div class="two exam-btns">
      <button class="btn" type="button" data-act="writeHub">✍️ Schreiben</button>
      <button class="btn" type="button" data-act="zettel">📋 Der Zettel</button>
    </div>
  </div>`;
}

// Auftrag ansehen und abhaken
async function auftragSheet(id) {
  const a = AUFTRAG[id];
  if (!a) return;
  if (a.auto && ACT[a.act]) return ACT[a.act]();
  const done = auftragDone(a), t = today(), kommt = !done && a.ab > t;
  const frueher = !done && !!a.vor && a.ab < t && !(a.nach && !((S.auftrag[a.nach] || '9') < a.ab));   // am geplanten Tag gemacht, aber nicht abgehakt?
  const v = await sheet(`<div class="eyebrow">${AUFTRAG_ICON[a.art] || ''} Auftrag · ca. ${a.min} Min.</div><h2 class="sheet-title">${esc(a.titel)}</h2>
    <ol class="schritte">${[].concat(a.was).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    ${done ? `<p class="fineprint">Erledigt am ${esc(dateLabel(S.auftrag[id]))}.</p>` : kommt ? `<p class="fineprint">Dran am ${esc(dateLabel(a.ab))}. Abhaken kannst du ihn an dem Tag.</p>` : ''}`,
    done ? [{ label: 'Alles klar', value: null, cls: 'go' }, { label: 'Doch noch offen', value: 'auf' }]
      : kommt ? [{ label: 'Alles klar', value: null, cls: 'go' }]
      : [...(frueher ? [{ label: `Schon am ${dateLabel(a.ab).split(',')[0]} ✓`, value: 'frueher', cls: 'go' }] : []),
        { label: frueher ? 'Heute gemacht ✓' : 'Erledigt ✓', value: 'ja', cls: frueher ? '' : 'go' }, { label: 'Später', value: null }]);
  if (v === 'frueher') {
    S.auftrag[id] = a.ab;
    // Nur die Probe ersetzt die Runde. Bei allen anderen Aufträgen hat an dem Tag trotzdem die Runde gefehlt
    if (a.statt) { tagNachtragen(a.ab); if (STATUS) STATUS.eintrag(S.log, a.ab).f = 1; }
    save();
    toast('Nachgetragen!');
    sfx('ok'); haptic();
    refreshScreen();
    afterRound();
  } else if (v === 'ja') {
    const erst = !(id in S.auftrag);   // zählt einmal für die Serie, auch wenn der Haken weg- und wieder hinkommt
    S.auftrag[id] = today();
    if (erst || a.statt) markDay();
    // Die Probe ersetzt die Runde: Der Tag ist geschafft, in der Plan-Karte und im Bericht für die Eltern
    if (a.statt && stattRunde() && STATUS) STATUS.eintrag(S.log, today()).f = 1;
    save();
    const ganz = missionFertig();
    toast(ganz ? 'Mission geschafft!' : 'Auftrag erledigt!');
    sfx(ganz ? 'level' : 'ok'); haptic();
    refreshScreen();
    if (ganz) confetti();
    afterRound();
  } else if (v === 'auf') {
    const tag = S.auftrag[id];
    S.auftrag[id] = '';
    if (a.statt && S.log[tag]) S.log[tag].f = 0;
    save();
    refreshScreen();
  }
}
async function landgangSheet() {
  if (!landgangFrei()) return;
  const heute = !geuebtHeute() && !heuteFrei();
  const v = await sheet(`<div class="eyebrow">⚓ Landgang</div><h2 class="sheet-title">Ein freier Tag, den du dir aussuchst</h2>
    <p>Deine Serie läuft weiter, und nachholen musst du nichts.</p>
    <p>${heute ? 'Nimm ihn heute oder heb ihn auf.' : 'Heb ihn auf für einen anderen Tag.'} Lässt du die App einmal einen Tag zu, ist das automatisch dein Landgang.</p>`,
    heute ? [{ label: 'Aufheben', value: null, cls: 'go' }, { label: 'Heute nehmen', value: 'ja' }] : [{ label: 'Alles klar', value: null, cls: 'go' }]);
  if (v !== 'ja') return;
  landgangNehmen([today()]);
  save();
  home();
  hqReport();
}
function refreshScreen() {
  const y = scrollY;
  if (screen === 'auftraege') auftraegeScreen(); else home();
  scrollTo(0, y);
}
function auftraegeScreen() {
  screen = 'auftraege';
  stopFx();
  const t = today();
  const row = a => {
    const done = auftragDone(a);
    const [wd, dat] = dateLabel(a.ab).split(', ');
    return `<button class="arow ${done ? 'done' : a.ab < t ? 'spaet' : a.ab === t ? 'heute' : ''}" type="button" data-act="auftrag" data-id="${esc(a.id)}">
      <span class="mhaken" role="img" aria-label="${done ? 'erledigt' : 'offen'}">${done ? '✓' : '○'}</span>
      <span class="xlabel">${AUFTRAG_ICON[a.art] || ''} ${esc(a.titel)}<small>${a.ab === t ? 'heute' : esc(wd.slice(0, 2) + ', ' + dat)} · ${auftragVerfallen(a) ? 'musst du nicht nachholen' : `ca. ${a.min} Min.`}</small></span></button>`;
  };
  const n = AUFTRAEGE.filter(auftragDone).length;
  app.innerHTML = `<section class="screen">
    ${topbar('Aufträge')}
    <p class="lead">Das machst du neben der App: am Computer, laut oder auf Papier. <b>${n} von ${AUFTRAEGE.length}</b> geschafft.</p>
    <div class="rlist">${AUFTRAEGE.map(row).join('')}</div>
  </section>`;
}

// ---------- Der Zettel der Lehrerin: jeder Punkt mit seinem Stand ----------
function partRow(p) {
  if (p.kind === 'tick') {
    const t = S.ticks[p.id] || [];
    return p.ticks.map((txt, i) => `<label class="xtick"><input type="checkbox" data-tick="${p.id}" data-i="${i}" ${t[i] ? 'checked' : ''}><i aria-hidden="true"></i><span>${esc(txt)}</span></label>`).join('');
  }
  const v = partProgress(p);
  return `<button class="xrow" type="button" data-act="part" data-id="${p.id}">
    <span class="xlabel">${esc(p.label)}<small>${esc(p.ref || '')}</small></span>
    <span class="xbar"><i style="width:${Math.round(v * 100)}%"></i></span>
    <span class="xface" aria-label="${Math.round(v * 100)} Prozent">${face(v)}</span>
  </button>`;
}
function zettelScreen() {
  screen = 'zettel';
  stopFx();
  const areas = [];
  for (const p of EXAM.parts) {
    if (p.kind === 'gram' && !TOPIC[p.topic]) continue;
    let a = areas.find(x => x.name === p.area);
    if (!a) areas.push(a = { name: p.area, parts: [] });
    a.parts.push(p);
  }
  // Nur eine Generalprobe zu dieser Schularbeit zeigen, nicht die vom letzten Mal
  const last = S.write.exam && (S.write.exam.id ? S.write.exam.id === EXAM.id : S.write.exam.date >= (EXAM.eingetragen || '9')) ? S.write.exam : null;
  app.innerHTML = `<section class="screen">
    ${topbar('Der Zettel')}
    <p class="lead">Alles, was für die Schularbeit am ${esc(dateLabel(EXAM.date))} am Zettel steht. Tippe auf einen Punkt, um ihn zu üben. 🌱 wächst noch, 😃 sitzt.</p>
    <div class="panel exam">${areas.map(a => `<h3 class="area">${esc(a.name)}</h3>${a.parts.map(partRow).join('')}`).join('')}
      ${last ? `<p class="lastexam">Letzte Generalprobe: <b>${last.grade}</b> (${last.pct} %) am ${esc(dateLabel(last.date).split(', ')[1])}</p>` : ''}
    </div>
    <button class="btn go big" type="button" data-act="examGo">📝 Generalprobe in der App</button>
  </section>`;
}

function handHTML(due, quota) {
  const minis = due.slice(0, 3).map(w => `var(--t${S.w[w.id].lv})`);
  const backs = Math.min(quota, 5 - minis.length);
  const all = [...minis.map(t => ({ t })), ...Array.from({ length: backs }, () => ({ back: true }))];
  const mid = (all.length - 1) / 2;
  return `<div class="hand" aria-hidden="true">${all.map((m, i) => m.back
    ? `<span class="mini back" style="--i:${i - mid}"></span>`
    : `<span class="mini charged" style="--i:${i - mid};--tier:${m.t}"></span>`).join('')}</div>`;
}

function stackHTML(lv, c) {
  const edges = c ? Math.max(1, Math.round(12 * c / WORDS.length)) : 0;
  return `<button class="stack s${lv} ${c ? '' : 'empty'}" type="button" data-act="cards" data-lv="${lv}" style="--tier:var(--t${lv})" aria-label="${TIER_LABEL[lv]}: ${c} Karten">
    <span class="cnt">${c}</span>
    <span class="pile">${'<i></i>'.repeat(Math.max(0, edges - 1))}<em>${TIER_SHORT[lv]}</em></span>
  </button>`;
}

// ---------- Karten-Übersicht ----------
function cardState(w) {
  const st = S.w[w.id];
  if (!st) return 'noch nicht gesammelt';
  if (isDue(w)) return '⚡ geladen';
  if (st.last === today() && effDue(w) <= today()) return 'heute schon geübt';
  return `lädt · ${inDays(daysBetween(today(), effDue(w)))}`;
}

function cards(filter = 'all') {
  screen = 'cards';
  stopFx();
  const f = String(filter);
  const unitSel = f.startsWith('u:') ? f.slice(2) : null;
  let list = WORDS.slice();
  if (f === 'due') list = list.filter(isDue);
  else if (f === 'hard') list = list.filter(w => S.w[w.id] && S.w[w.id].bad >= 2).sort((a, b) => S.w[b.id].bad - S.w[a.id].bad);
  else if (/^\d$/.test(f)) list = list.filter(w => (S.w[w.id] ? S.w[w.id].lv : 0) === +f);
  else if (unitSel) list = list.filter(w => w.unit === unitSel);

  const chip = (v, label) => `<button class="chipbtn ${f === v ? 'on' : ''}" type="button" data-act="filter" data-f="${v}">${label}</button>`;
  const levelChip = /^\d$/.test(f) ? chip(f, TIER_LABEL[+f]) : '';
  const unitChips = UNITS.length > 1 ? UNITS.slice().reverse().map(u => chip('u:' + u.id, esc(u.title))).join('') : '';
  const multi = UNITS.length > 1;

  let body = '';
  if (!list.length) {
    body = `<p class="empty-note">${f === 'due' ? 'Gerade ist keine Karte geladen. Schau morgen wieder rein!' : f === 'hard' ? 'Keine schwierigen Karten – stark!' : 'Hier ist noch keine Karte.'}</p>`;
  } else if (f === 'all' || unitSel) {
    // Nach Units (neueste zuerst) und darin nach Übungsnummern wie im Buch
    body = UNITS.slice().reverse().map(u => {
      const ws = list.filter(w => w.unit === u.id);
      if (!ws.length) return '';
      const groups = [];
      for (const w of ws) {
        const g = groups[groups.length - 1];
        if (g && g.sec === w.sec && g.grp === (w.grp || '')) g.words.push(w);
        else groups.push({ sec: w.sec, grp: w.grp || '', words: [w] });
      }
      const head = multi ? `<h2 class="unit-head outline">${esc(u.title)} <small>${esc(u.source || '')}</small></h2>` : '';
      const label = g => g.grp ? esc(g.grp) : g.sec ? (/^\d+$/.test(g.sec) ? 'Übung ' + esc(g.sec) : 'Abschnitt im Buch') : 'Einstieg';
      return head + groups.map(g => `
        <div class="group-head"><span class="secdot">${g.sec ? esc(g.sec) : '•'}</span>${label(g)}</div>
        <div class="grid">${g.words.map(w => miniCardBtn(w)).join('')}</div>`).join('');
    }).join('');
  } else {
    body = `<div class="grid">${list.map(w => miniCardBtn(w, multi)).join('')}</div>`;
  }

  app.innerHTML = `
  <section class="screen cards">
    ${topbar('Karten')}
    <div class="chips">${chip('all', 'Alle')}${chip('due', '⚡ Geladen')}${chip('hard', 'Schwierig')}${unitChips}${levelChip}</div>
    ${unitSel && list.some(w => S.w[w.id]) ? `<button class="btn big" type="button" data-act="practiceUnit" data-u="${esc(unitSel)}">🃏 10 Wörter daraus üben</button>` : ''}
    ${body}
  </section>`;
}

function miniCardBtn(w, showUnit) {
  const st = S.w[w.id], lv = st ? st.lv : 0;
  return `<button class="mcard ${lv ? '' : 'unseen'}" type="button" data-act="card" data-id="${w.id}" style="--tier:var(--t${lv})">
    <span class="mband ${lv === 6 ? 'holo' : ''}">${lv ? (lv === 6 ? '👑 Legendär' : 'Stufe ' + lv) : 'Neu'}${showUnit ? ` · ${esc(unitTitle(w.unit))}` : ''}</span>
    <b class="men">${esc(w.en)}</b>
    <span class="mde">${deHint(w)}</span>
    <span class="mstate">${cardState(w)}</span>
  </button>`;
}

function cardDetail(id) {
  const w = BY_ID[id], st = S.w[id], lv = st ? st.lv : 0;
  speak(w.say);
  const stats = st ? `<p class="detail-stats">${cardState(w)} · ✓ ${st.ok} · ✗ ${st.bad}</p>` : `<p class="detail-stats">Kommt bald als neue Karte.</p>`;
  sheet(`
    <article class="vcard detail">
      ${tierBand(lv)}
      <div class="cbody">
        <div class="row"><div class="en">${esc(w.en)}</div>${sayBtn(w)}</div>
        <div class="de">${deHint(w)}</div>
        ${w.exPlain ? `<p class="ex">${exHTML(w)}</p>` : ''}
        ${w.tip ? `<p class="tip">💡 ${esc(w.tip)}</p>` : ''}
        ${stats}
      </div>
    </article>`, [{ label: 'Schließen', value: null, cls: 'go' }]);
}

// ---------- Probetest ----------
// sel: Unit-id oder 'all'. Standard ist die Schwerpunkt-Unit – da kommt ja der nächste Test.
function testSetup(sel) {
  screen = 'test';
  stopFx();
  const multi = UNITS.length > 1;
  sel = sel || (multi && !examActive() && focusUnit()) || 'all';
  const n = collectedWords().filter(w => sel === 'all' || w.unit === sel).length;
  const unitChips = multi ? `<div class="chips">${UNITS.slice().reverse().map(u =>
    `<button class="chipbtn ${sel === u.id ? 'on' : ''}" type="button" data-act="testUnit" data-sel="${u.id}">${esc(u.title)}</button>`).join('')}
    <button class="chipbtn ${sel === 'all' ? 'on' : ''}" type="button" data-act="testUnit" data-sel="all">Alle Units</button></div>` : '';
  let body;
  if (n < 5) {
    body = `<div class="panel"><p>Sammle zuerst mindestens <b>5 Karten</b>${multi && sel !== 'all' ? ` aus ${esc(unitTitle(sel))}` : ''}, dann kannst du dich testen.</p>
      <button class="btn go big" type="button" data-act="home">Zur Mission</button></div>`;
  } else {
    const sizes = [...new Set([10, 20, n].filter(k => k <= n))];
    body = `<div class="panel">
      <p class="lead dark">Wie in der Schule: Du siehst das deutsche Wort und schreibst es auf Englisch. Keine Tipps. Die Note gibt’s am Ende.</p>
      <p class="fineprint">Halbe Punkte für einen Tippfehler${S.settings.strictTo ? ' oder ein fehlendes „to“' : ''}. Nur Karten, die du schon gesammelt hast (${n}).</p>
      <div class="sizes">${sizes.map(k => `<button class="btn ${k === Math.min(20, n) ? 'go' : ''}" type="button" data-act="testGo" data-n="${k}" data-sel="${sel}">${k === n ? `Alle ${k}` : `${k} Wörter`}</button>`).join('')}</div>
    </div>`;
  }
  app.innerHTML = `<section class="screen">${topbar('Probetest')}${unitChips}${body}</section>`;
}

// Schlüssel wie auf der Probe auf Papier (Annahme: 87,5 / 75 / 62,5 / 50 %)
function gradeOf(pct) {
  if (pct >= 87.5) return [1, 'Sehr gut'];
  if (pct >= 75) return [2, 'Gut'];
  if (pct >= 62.5) return [3, 'Befriedigend'];
  if (pct >= 50) return [4, 'Genügend'];
  return [5, 'Nicht genügend'];
}

function testResult(s) {
  screen = 'testresult';
  const max = s.results.length;
  const pts = s.results.reduce((a, r) => a + r.pts, 0);
  const pct = max ? pts / max * 100 : 0;
  const [g, gname] = gradeOf(pct);
  const misses = s.results.filter(r => r.pts < 1);
  const fmtPts = x => String(x).replace('.', ',');
  lastMisses = misses.map(r => r.id);
  app.innerHTML = `
  <section class="screen result">
    <h1 class="outline hero center">Probetest</h1>
    <div class="stamp g${g}"><b>${g}</b><span>${gname}</span></div>
    <p class="score">${fmtPts(pts)} von ${max} Punkten · ${Math.round(pct)} %</p>
    <p class="fineprint center">Ungefähre Note – jede Lehrerin und jeder Lehrer bewertet ein bisschen anders.</p>
    <div class="panel list">
      ${s.results.map(r => {
        const w = BY_ID[r.id];
        const mark = r.pts === 1 ? '✓' : r.pts > 0 ? '½' : '✗';
        const cls = r.pts === 1 ? 'good' : r.pts > 0 ? 'almost' : 'bad';
        return `<div class="rrow ${cls}"><span class="rmark">${mark}</span><span class="rde">${deHint(w)}</span><span class="ren">${esc(w.en)}${r.pts < 1 ? `<small>${r.input ? 'du: ' + esc(r.input) : 'leer gelassen'}</small>` : ''}</span></div>`;
      }).join('')}
    </div>
    ${misses.length ? `<button class="btn go big" type="button" data-act="trainMisses">Fehler üben (${misses.length})</button>` : ''}
    <button class="btn big" type="button" data-act="home">Fertig</button>
  </section>`;
  if (g <= 2) confetti();
  sfx(g <= 3 ? 'level' : 'tap');
}
let lastMisses = [];

// ---------- Generalprobe ----------
const SEC_LABEL = { v: 'Vokabeln', ...Object.fromEntries(TOPICS.map(t => [t.id, t.title])), write: 'Schreiben' };
async function examGo() {
  const v = await sheet(`<h2 class="sheet-title">Generalprobe</h2>
    <p>Wie eine kleine Schularbeit: Vokabeln, alle Grammatik-Themen und ${((EXAM && EXAM.probe && EXAM.probe.write) || ['', '']).length} Sätze zum Schreiben. Keine Tipps, die Note gibt’s am Ende.</p>
    <p class="fineprint">ca. 15 Minuten · am besten in Ruhe, ohne Ablenkung</p>`,
    [{ label: 'Los geht’s', value: 'go', cls: 'go' }, { label: 'Später', value: null }]);
  if (v === 'go') startSession('exam', buildExam());
}
function examResult(s) {
  screen = 'examresult';
  const secs = Object.keys(SEC_LABEL).map(k => {
    const rs = s.results.filter(r => r.sec === k);
    return { label: SEC_LABEL[k], pts: rs.reduce((a, r) => a + r.pts, 0), max: rs.reduce((a, r) => a + (r.max || 1), 0) };
  }).filter(x => x.max);
  const pts = secs.reduce((a, x) => a + x.pts, 0), max = secs.reduce((a, x) => a + x.max, 0);
  const pct = max ? pts / max * 100 : 0;
  const [g, gname] = gradeOf(pct);
  S.write.exam = { id: EXAM ? EXAM.id : '', date: today(), pct: Math.round(pct), grade: g };
  save();
  const misses = s.results.filter(r => r.pts < (r.max || 1));
  lastMisses = misses.filter(r => BY_ID[r.id]).map(r => r.id);
  const fmt = x => String(x).replace('.', ',');
  const rowFor = r => {
    if (r.sec === 'write') {
      const cls = r.pts === 2 ? 'good' : r.pts ? 'almost' : 'bad';
      return `<div class="rrow ${cls}"><span class="rmark">${r.pts}/2</span><span class="rde">${esc(r.title || 'Satz zum Bild')}</span><span class="ren">${esc(r.model)}<small>${r.input ? 'du: ' + esc(r.input) : 'leer gelassen'}</small></span></div>`;
    }
    const c = BY_ID[r.id];
    const mark = r.pts === 1 ? '✓' : r.pts > 0 ? '½' : '✗';
    const cls = r.pts === 1 ? 'good' : r.pts > 0 ? 'almost' : 'bad';
    const q = c.kind === 'g' ? (c.form === 'order' ? c.de : c.q.replace(/\[[^\]]+\]/, '___')) : c.de;
    const a = c.kind === 'g' ? c.full : c.en;
    return `<div class="rrow ${cls}"><span class="rmark">${mark}</span><span class="rde">${esc(q)}</span><span class="ren">${esc(a)}<small>${r.input ? 'du: ' + esc(r.input) : 'leer gelassen'}</small></span></div>`;
  };
  app.innerHTML = `
  <section class="screen result">
    <h1 class="outline hero center">Generalprobe</h1>
    <div class="stamp g${g}"><b>${g}</b><span>${gname}</span></div>
    <p class="score">${fmt(pts)} von ${max} Punkten · ${Math.round(pct)} %</p>
    <div class="panel secs">${secs.map(x => `<div class="secrow"><span>${esc(x.label)}</span><span class="xbar"><i style="width:${Math.round(x.pts / x.max * 100)}%"></i></span><b>${fmt(x.pts)}/${x.max}</b></div>`).join('')}</div>
    <p class="fineprint center">Ungefähre Note – die echte Schularbeit kann anders aufgebaut sein. Alles, was falsch war, kommt ab morgen öfter dran.</p>
    ${misses.length ? `<h2 class="sub">Das übst du noch</h2><div class="panel list">${misses.map(rowFor).join('')}</div>` : ''}
    ${lastMisses.length ? `<button class="btn go big" type="button" data-act="trainMisses">Fehler üben (${lastMisses.length})</button>` : ''}
    <button class="btn big" type="button" data-act="home">Fertig</button>
  </section>`;
  if (g <= 2) confetti();
  sfx(g <= 3 ? 'level' : 'tap');
}
// Aufwärmen am Tag der Schularbeit: vor allem sichere Karten, ein paar wackelige
function buildWarmup() {
  // Kurz vor der Schularbeit: Karten vom Zettel, fast nur sichere. Wackelige würden jetzt nur verunsichern
  const got = collectedCards().filter(c => !examActive() || inFocus(c));
  const strong = shuffle(got.filter(c => S.w[c.id].lv >= 3)).slice(0, 10);
  const fast = shuffle(got.filter(c => S.w[c.id].lv === 2)).slice(0, 12 - strong.length);
  return buildPractice(shuffle([...strong, ...fast]).map(c => c.id));
}

// ---------- Grammatik-Regeln ----------
const BOOK_ORDER = [...new Set(['plural', 'questions', 'imper', 'tobe', 'therebe', 'prep', ...TOPICS.map(t => t.id)])].filter(id => TOPIC[id]);
function rulesScreen() {
  screen = 'rules';
  stopFx();
  const row = id => {
    const tp = TOPIC[id];
    const v = cardsScore(gramOf(id));
    return `<button class="xrow big" type="button" data-act="topic" data-t="${id}">
        <span class="xlabel">${esc(tp.title)}<small>${esc(tp.sub)} · ${esc(tp.page)}</small></span>
        <span class="xbar"><i style="width:${Math.round(v * 100)}%"></i></span><span class="xface">${face(v)}</span></button>`;
  };
  const dran = examActive() ? [...EXAM_TOPICS] : [];
  const rest = BOOK_ORDER.filter(id => !dran.includes(id));
  app.innerHTML = `<section class="screen rules-screen">
    ${topbar('Grammatik')}
    ${dran.length ? `<p class="lead">Diese Regeln kommen zur Schularbeit. Zum Nachlesen und gezielt Üben.</p>
    <div class="rlist">${dran.map(row).join('')}</div>
    ${rest.length ? '<h2 class="sub">Von früher</h2>' : ''}` : '<p class="lead">Alle Regeln zum Nachlesen und gezielt Üben.</p>'}
    <div class="rlist">${rest.map(row).join('')}</div>
  </section>`;
}
function topicScreen(tid) {
  screen = 'topic';
  stopFx();
  const tp = TOPIC[tid];
  if (!S.g[tid]) { S.g[tid] = today(); save(); }
  const v = avg(tp.items.filter(i => !i.bonus).map(cardScore));
  const got = tp.items.filter(i => S.w[i.id]).length;
  app.innerHTML = `<section class="screen topic">
    ${topbar(esc(tp.title), 'rules')}
    <article class="vcard"><div class="band rule"><span>${esc(tp.sub)}</span><span>${esc(tp.page)}</span></div><div class="cbody rulebody">${ruleHTML(tp)}</div></article>
    <div class="panel lvlbox">
      <div class="lvlrow"><b>${Math.round(v * 100)} %</b><span>sicher</span><span class="facebig">${face(v)}</span></div>
      <div class="xpbar"><i style="width:${Math.round(v * 100)}%"></i></div>
      <small>${got} von ${tp.items.length} Karten gesammelt</small>
    </div>
    <button class="btn go big" type="button" data-act="topicGo" data-t="${tid}">Jetzt üben</button>
  </section>`;
}

// ---------- Schreiben ----------
// Welche Arten zur Schularbeit gehören, steht in exam.js (Teile mit kind: 'write'); der Rest steht unter „Von früher“
function writeHub() {
  screen = 'write';
  stopFx();
  const w = S.write, me = w.me || {};
  const card = (act, id, title, ref, desc, status, v) => `<div class="panel wcard">
    <div class="wtop"><div><div class="eyebrow">${esc(ref)}</div><h2>${esc(title)}</h2></div><span class="facebig">${face(v)}</span></div>
    <p>${esc(desc)}</p><p class="fineprint">${esc(status)}</p>
    <button class="btn go big" type="button" data-act="${act}"${id ? ` data-id="${id}"` : ''}>Los</button></div>`;
  const art = id => id === 'me'
    ? card('writeMe', '', 'Mein Text: ich & mein Klassenzimmer', 'S.B. S. 15 · Übung 18', 'Wie Mikes Text: wer du bist, wie dein Klassenzimmer aussieht und deine Schulsachen.', me.ok ? 'Fertig ✓ – du kannst ihn jederzeit verbessern.' : me.text ? 'Angefangen – prüf ihn noch.' : 'Noch nicht geschrieben', writeProgress('me'))
    : card('write', id, WRITE[id].title, WRITE[id].ref, WRITE[id].desc, `${Math.min((w[id] || {}).done || 0, WRITE_GOAL[id])} von ${WRITE_GOAL[id]} ohne Hilfe perfekt`, writeProgress(id));
  const dran = examActive() ? [...new Set(EXAM.parts.filter(p => p.kind === 'write' && (p.task === 'me' || WRITE[p.task])).map(p => p.task))] : [];
  const rest = ['person', 'week', 'scene', 'case', 'me'].filter(id => (id === 'me' || WRITE[id]) && !dran.includes(id));
  const detektiv = SCHREIBEN ? `<div class="panel wcard"><div class="wtop"><div><div class="eyebrow">Hören und Lesen</div><h2>Piraten-Detektiv</h2></div><span class="facebig">🕵️</span></div>
    <p>Hör zu und finde den richtigen Piraten. Oder lies und entscheide: true or false?</p>
    <div class="two"><button class="btn go" type="button" data-act="hear">🔊 Hören</button><button class="btn go" type="button" data-act="read">📖 Lesen</button></div></div>` : '';
  app.innerHTML = `<section class="screen writehub">
    ${topbar('Schreiben')}
    <p class="lead">${dran.length ? 'Das kommt bei der Schularbeit. ' : ''}Die App prüft jeden Satz. Passt etwas nicht, besserst du es selbst aus.</p>
    ${(dran.length ? dran : rest).map(art).join('')}
    ${detektiv}
    ${dran.length && rest.length ? `<h2 class="sub">Von früher</h2>${rest.map(art).join('')}` : ''}
  </section>`;
}
const WRITE_ROUND = { person: 5, week: 4, scene: 4, case: 2 };
function startWrite(id) {
  if (!WRITE[id]) return writeHub();
  startSession('write', WRITE[id].make(WRITE_ROUND[id] || 4).map(x => ({ ...x, id: 'w', type: 'write', w: id })));
}
function startDetektiv(art) {
  if (!SCHREIBEN) return;
  const p = SCHREIBEN.person.neu(), q = SCHREIBEN.person.neu();
  startSession('write', Array.from({ length: art === 'hear' ? 5 : 8 }, (_, i) => art === 'hear'
    ? { id: 'w', type: 'whear', a: SCHREIBEN.hoeren() } : { id: 'w', type: 'wread', a: SCHREIBEN.lesen(i < 4 ? p : q) }));
}

const ME_STARTERS = ["I'm …", "I'm … years old.", "I'm in class …", 'In my classroom, the floor is …', 'The desks and the chairs are …', 'The door is …', 'The board is …', 'My pencil case is …', '… is my favourite colour.'];
function writeMe() {
  screen = 'writeme';
  stopFx();
  const me = S.write.me || {};
  app.innerHTML = `<section class="screen writeme">
    ${topbar('Mein Text', 'writeHub')}
    <div class="panel"><div class="eyebrow">So schreibt Mike · S.B. S. 15</div>
      <div class="pair"><p class="model mike">${esc(EXAM ? EXAM.model : '')}</p>${sayBtnText(EXAM ? EXAM.model : '')}</div></div>
    <div class="panel form">
      <b>Jetzt du: Schreib über dich, dein Klassenzimmer und deine Schulsachen. Mindestens 5 Sätze.</b>
      <div class="starters">${ME_STARTERS.map(s => `<button class="chipbtn" type="button" data-act="starter" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <textarea id="me-text" rows="9" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="I'm …">${esc(me.text || '')}</textarea>
      <button class="btn go big" type="button" data-act="checkMe">Text prüfen</button>
      <div id="me-result"></div>
    </div>
    <p class="fineprint center">Tipp: Zeig deinen Text danach auch Mama oder Papa.</p>
  </section>`;
  const ta = $('#me-text');
  ta.addEventListener('input', () => { S.write.me = { ...(S.write.me || {}), text: ta.value, ok: false }; save(); });
}
function insertStarter(s) {
  const ta = $('#me-text');
  if (!ta) return;
  const before = s.startsWith('…');
  const clean = s.replace(/\s*…\s*/g, before ? ' ' : ' ').replace(/^ /, '').replace(/ years old\.$/, ' years old.').trimEnd();
  const text = ta.value.replace(/\s+$/, '');
  const sep = text ? (/[.!?]$/.test(text) ? ' ' : '. ') : '';
  let ins, caret;
  if (before) { ins = sep + clean; caret = (text + sep).length; }
  else if (/ years old\.$/.test(clean)) { ins = sep + clean.replace(/ years old\.$/, ''); caret = (text + ins).length; ins += ' years old.'; }
  else { ins = sep + clean + ' '; caret = (text + ins).length; }
  ta.value = text + ins;
  ta.focus();
  ta.setSelectionRange(caret, caret);
  ta.dispatchEvent(new Event('input'));
}

let LEX = null;
function lexicon() {
  if (LEX) return LEX;
  LEX = new Set();
  const add = t => String(t || '').toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).forEach(x => {
    if (!x) return;
    LEX.add(x);
    LEX.add(x.replace(/'s$/, ''));
  });
  WORDS.forEach(w => { add(w.en); add(w.exPlain); (w.alt || []).forEach(add); });
  GITEMS.forEach(it => add(it.full));
  add(EXAM && EXAM.model);
  add("i i'm am is are isn't aren't not a an the and or my your our his her their in on under next to behind front of it it's its this that these those there there's they they're we we're he he's she she's you you're me us from years year old class email address favourite colour colours light dark with have has got like likes love very big small too also but school teacher teachers friend friends name many some lots lot near room classroom wall walls thanks hello hi best brother sister mum dad football");
  [...LEX].forEach(x => { if (/^[a-z]+$/.test(x)) { LEX.add(x + 's'); LEX.add(x + 'es'); } });
  return LEX;
}
const ROOM_WORDS = ['floor', 'desk', 'desks', 'chair', 'chairs', 'door', 'doors', 'board', 'window', 'windows', 'wall', 'walls', 'projector', 'sound system', 'classroom'];
const THING_WORDS = ['pencil case', 'pen', 'pens', 'pencil', 'pencils', 'ruler', 'rulers', 'rubber', 'school bag', 'scissors', 'glue stick', 'exercise book', 'pencil sharpener', 'tablet', 'paintbrush', 'watercolours', 'book', 'books'];
const PL_NOUNS = new Set(['desks', 'chairs', 'doors', 'windows', 'books', 'pens', 'pencils', 'rulers', 'rubbers', 'walls', 'children', 'scissors', 'watercolours', 'sunglasses', 'socks', 'shoes', 'friends']);
const SG_NOUNS = new Set(['desk', 'chair', 'door', 'window', 'board', 'floor', 'book', 'pen', 'pencil', 'ruler', 'rubber', 'wall', 'classroom', 'bag', 'case', 'tablet', 'projector', 'sharpener', 'colour']);

function checkMeText(text) {
  const raw = text.trim();
  // E-Mail-Adressen haben Punkte, die kein Satzende sind
  const noMail = raw.replace(/\S+@\S+?(?=[.!?]?(\s|$))/g, 'Mail');
  const s = plain(noMail);
  const sentences = (noMail.match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(x => /[a-z]/i.test(x));
  const has = list => list.filter(x => s.includes(' ' + x + ' ')).length;
  const out = [];
  const add = (ok, label, hint) => out.push({ ok, label, hint });
  add(sentences.length >= 5, `Mindestens 5 Sätze (du hast ${sentences.length})`, 'Schreib noch ein paar Sätze dazu.');
  const badStart = sentences.filter(x => x[0] !== x[0].toUpperCase()).length;
  const badEnd = sentences.filter(x => !/[.!?]$/.test(x)).length;
  add(!badStart && !badEnd, 'Jeder Satz beginnt groß und endet mit einem Punkt', badStart ? `${badStart} Satz/Sätze beginnen klein.` : `${badEnd} Satz/Sätze ohne Punkt am Ende.`);
  add(!/(^|[^A-Za-z'])i(\s|'m\b)/.test(raw), '„I“ immer groß geschrieben', 'Ich heißt immer I – auch mitten im Satz.');
  add(/ (i'm|i am|my name is) /.test(s), 'Über dich (I’m …, My name is …)', 'Fang mit dir an: I’m … I’m … years old.');
  add(has(ROOM_WORDS) >= 2, 'Dein Klassenzimmer (floor, desks, chairs, door, board …)', 'Beschreib dein Klassenzimmer: In my classroom, the floor is …');
  add(has(THING_WORDS) >= 1, 'Deine Schulsachen (pencil case, pen, ruler …)', 'Schreib über deine Schulsachen: My pencil case is …');
  add(s.trim().split(' ').filter(x => COL_EN.includes(x)).length >= 3, 'Mindestens 3 Farben', 'Welche Farben haben die Dinge?');
  const gram = [];
  for (const m of s.matchAll(/ (\w+) is /g)) if (PL_NOUNS.has(m[1])) gram.push(`${m[1]} is → ${m[1]} are`);
  for (const m of s.matchAll(/ (\w+) are /g)) if (SG_NOUNS.has(m[1])) gram.push(`${m[1]} are → ${m[1]} is`);
  if (/ there is (two|three|four|five|many|\d+) /.test(s)) gram.push('there is + mehrere → there are');
  if (/ there are (a|an|one) /.test(s)) gram.push('there are + eins → there is');
  if (/ a (orange|apple|insect|exercise) /.test(s)) gram.push('a orange → an orange');
  if (/ i (is|are) /.test(s)) gram.push("I is → I am (I'm)");
  if (/ (he|she|it) are /.test(s)) gram.push('he/she/it are → is');
  if (/ (we|they|you) is /.test(s)) gram.push('we/they/you is → are');
  add(!gram.length, 'is / are und there is / there are richtig', gram.join(' · '));
  // Rechtschreibung: nur kleingeschriebene Wörter prüfen – Großgeschriebenes können Namen sein
  const lex = lexicon();
  const unknown = [...new Set((noMail.replace(/[‘’]/g, "'").match(/[A-Za-z][A-Za-z']*/g) || [])
    .filter(x => /^[a-z]/.test(x) && x !== 'i' && x !== "i'm" && !lex.has(x) && !lex.has(x.replace(/'s$/, ''))))];
  const ok = out.every(c => c.ok);
  return { checks: out, unknown, ok };
}
function showMeResult() {
  const ta = $('#me-text');
  const r = checkMeText(ta.value);
  S.write.me = { text: ta.value, ok: r.ok, date: today() };
  if (r.ok) addXP(30);
  save();
  $('#me-result').innerHTML = `<ul class="checks">${r.checks.map(c => `<li class="${c.ok ? 'ok' : 'bad'}">${c.ok ? '✓' : '✗'} ${esc(c.label)}${c.ok ? '' : `<small>${esc(c.hint)}</small>`}</li>`).join('')}</ul>
    ${r.unknown.length ? `<p class="note">Prüf die Schreibweise: ${r.unknown.map(x => `<b>${esc(x)}</b>`).join(', ')}<br><small>Diese Wörter kennt die App nicht. Vielleicht stimmen sie trotzdem.</small></p>` : ''}
    ${r.ok ? '<p class="sched up">Stark! Dein Text hat alles, was in der Schularbeit wichtig ist. +30 XP</p>' : ''}`;
  if (r.ok) { confetti(); sfx('level'); } else sfx('tap');
}

// ---------- Einstellungen ----------
function toggleHTML(key, title, help) {
  return `<label class="toggle">
    <span><b>${title}</b>${help ? `<small>${help}</small>` : ''}</span>
    <input type="checkbox" data-set="${key}" ${S.settings[key] ? 'checked' : ''}>
    <i aria-hidden="true"></i>
  </label>`;
}

function settings() {
  screen = 'settings';
  stopFx();
  const s = S.settings;
  app.innerHTML = `
  <section class="screen settings">
    ${topbar('Einstellungen')}
    <div class="panel form">
      <label class="field"><b>Name</b>
        <input id="set-name" type="text" maxlength="20" value="${esc(s.name)}" autocomplete="off" autocorrect="off" spellcheck="false"></label>
      <div class="field"><b>Neue Wörter pro Tag</b>
        <div class="seg">${[5, 8, 12, 20].map(n => `<button type="button" class="${s.newPerDay === n ? 'on' : ''}" data-act="setNew" data-n="${n}">${n}</button>`).join('')}</div>
      </div>
      ${UNITS.length > 1 ? `<label class="field"><b>Schwerpunkt</b>
        <select id="set-focus">
          <option value="auto" ${!s.focus || s.focus === 'auto' ? 'selected' : ''}>Neueste Unit (${esc(UNITS[UNITS.length - 1].title)})</option>
          ${UNITS.slice().reverse().map(u => `<option value="${u.id}" ${s.focus === u.id ? 'selected' : ''}>${esc(u.title)}</option>`).join('')}
          <option value="all" ${s.focus === 'all' ? 'selected' : ''}>Alle Units gleich</option>
        </select>
        <small>Aus dieser Unit kommen die neuen Wörter zuerst, und für sie gilt das Testdatum. Ältere Units werden mit höchstens ${OLD_PER_DAY} Karten pro Tag eingestreut. „Alle gleich“ passt, wenn eine Schularbeit mehrere Units abfragt.</small></label>` : ''}
      ${examActive() ? `<div class="field"><b>Testdatum</b>
        <span class="daterow"><input id="set-test" type="date" value="${esc(EXAM.date)}" disabled aria-describedby="set-test-hint"></span>
        <small id="set-test-hint"><b class="lockline">🔒 Termin von Mama/Papa</b>${esc(EXAM.title)} am ${esc(dateLabel(EXAM.date))}. Bis dahin verteilt die App alles so, dass es sich ausgeht.</small></div>`
      : `<label class="field"><b>Testdatum</b>
        <span class="daterow"><input id="set-test" type="date" value="${esc(s.testDate)}">${s.testDate ? '<button class="link" type="button" data-act="clearTest">löschen</button>' : ''}</span>
        <small>Mit Datum verteilt die App alle neuen Wörter rechtzeitig und holt am Tag vor dem Test jede Karte noch einmal heraus.</small></label>`}
      ${toggleHTML('strictTo', '„to“ bei Verben verlangen', 'Ohne „to“ gibt es im Probetest nur einen halben Punkt.')}
      ${toggleHTML('autoSpeak', 'Wörter vorlesen', 'Britische Aussprache. Ab Stufe 3 kommen auch Hör-Aufgaben.')}
      ${toggleHTML('sfx', 'Töne & Vibration', '')}
    </div>
    <button class="btn big" type="button" data-act="about">So funktioniert’s</button>
    <div class="panel form">
      <div class="field"><b>Fortschritt sichern</b>
        <small>Der Code enthält den ganzen Fortschritt. Damit kannst du alles wiederherstellen, z. B. auf einem neuen Handy.</small></div>
      <div class="two"><button class="btn" type="button" data-act="exportCode">Code kopieren</button><button class="btn" type="button" data-act="importCode">Code einfügen</button></div>
    </div>
    <div class="panel form hq">${hqPanelHTML()}</div>
    <button class="btn danger big" type="button" data-act="reset">Fortschritt löschen</button>
    <p class="fineprint center">Word Legends · ${WORDS.length} Wörter · ${window.UNITS.map(u => esc(u.title)).join(', ')}<span id="set-ver"></span></p>
  </section>`;

  // Version = Name des Offline-Caches (wl-v5 → „Version 5“), damit man am Handy sieht, ob ein Update angekommen ist
  if (window.caches) caches.keys().then(keys => {
    const v = keys.find(k => /^wl-v\d+$/.test(k));
    const el = $('#set-ver');
    if (v && el) el.textContent = ` · Version ${v.slice(4)}`;
  }).catch(() => {});

  $('#set-name').addEventListener('change', e => { S.settings.name = e.target.value.trim().slice(0, 20); save(); });
  const focusSel = $('#set-focus');
  if (focusSel) focusSel.addEventListener('change', e => { S.settings.focus = e.target.value; save(); toast('Schwerpunkt gespeichert.'); });
  $('#set-test').addEventListener('change', e => {
    if (examActive()) return;   // offizieller Termin: nicht verschiebbar
    const v = e.target.value;
    if (v && daysBetween(today(), v) < 0) { toast('Das Datum liegt in der Vergangenheit.'); e.target.value = S.settings.testDate; return; }
    S.settings.testDate = v;
    S.settings.testSince = v ? today() : '';
    save();
    settings();
    if (v) toast(`Test ${inDays(daysBetween(today(), v))} – alles klar!`);
  });
  const hqForm = $('#hq-form');
  if (hqForm) hqForm.addEventListener('submit', e => { e.preventDefault(); hqConnect(); });
  app.querySelectorAll('[data-set]').forEach(el => el.addEventListener('change', () => {
    S.settings[el.dataset.set] = el.checked;
    save();
    if (el.checked && el.dataset.set === 'sfx') { sfx('ok'); haptic(); }
    if (el.checked && el.dataset.set === 'autoSpeak') speak('Hello!');
  }));
}

function about() {
  screen = 'about';
  stopFx();
  const kid = S.settings.name ? esc(S.settings.name) : 'dein Kind';
  app.innerHTML = `
  <section class="screen about">
    ${topbar('So funktioniert’s', 'settings')}
    <div class="panel prose">
      <h2>Kurz gesagt</h2>
      <ul>
        <li><b>Jeden Tag eine Mission</b>, meistens 5–10 Minuten, vor einer Schularbeit etwas mehr.</li>
        <li><b>Eine Karte steigt höchstens eine Stufe pro Tag</b> – und nur, wenn sie geladen ist. Viel auf einmal pauken bringt deshalb nichts, regelmäßig üben schon.</li>
        <li><b>Fehler sind okay.</b> Die Karte fällt zwei Stufen zurück und kommt morgen wieder. Genau so lernt dein Kopf am meisten.</li>
      </ul>
    </div>
    <div class="panel prose">
      <h2>Für Eltern: die Methode dahinter</h2>
      <p><b>Abrufen statt Anschauen.</b> Jede Aufgabe verlangt, dass ${kid} das Wort selbst aus dem Gedächtnis holt. Sich selbst abzufragen bringt deutlich mehr, als die Liste wieder und wieder zu lesen (Testing-Effekt).</p>
      <p><b>Verteilte Wiederholung.</b> Karteikasten nach Leitner, als Kartenstufen: Pausen von 1, 2, 4, 7, 14 und 30 Tagen. Nur der erste Versuch des Tages zählt, deshalb bringt Pauken am selben Tag keine Stufe. Ein Fehler kostet zwei Stufen, ein Tippfehler hält die Karte auf ihrer Stufe.</p>
      <p><b>Üben wie im Test.</b> Hauptaufgabe ist Deutsch → Englisch tippen, mit genauer Rechtschreibprüfung und ausgeschalteter Autokorrektur. Multiple Choice gibt es nur beim Kennenlernen neuer Wörter.</p>
      <p><b>Fehler sofort ausbessern.</b> Nach einem Fehler wird das Wort einmal richtig abgeschrieben und kommt in derselben Runde noch einmal dran (Look – Cover – Write – Check).</p>
      <p><b>Kontext und Aussprache.</b> Die Beispielsätze aus dem Buch werden zu Lückensätzen, dazu britische Aussprache und ab Stufe 3 Hördiktate.</p>
      <p><b>Kleine Portionen.</b> Standardmäßig 8 neue Wörter pro Tag, gemischt mit Wiederholungen. Gegensatzpaare wie open/close und leicht verwechselbare Wörter wie their/your/our kommen nie am selben Tag neu dazu.</p>
      <p><b>Testdatum.</b> Schularbeiten tragen die Eltern ein (exam.js); dieser Termin geht vor und lässt sich in der App nicht verschieben. Für andere Tests kann ${kid} in den Einstellungen selbst ein Datum eintragen. Mit Datum kommen alle neuen Wörter rechtzeitig dran, und am Tag vor dem Test wird jede Karte noch einmal abgefragt.</p>
      <p><b>Plan-Karte.</b> Auf der Startseite steht, ob ${kid} für den nächsten Test im Plan ist: dieselbe Ampel, die die Eltern in Legends HQ sehen, für ${kid} in eigenen Worten und ohne Rot. Mit Verbindungs-Code (Einstellungen → Eltern-Verbindung) meldet die App einen kurzen Lagebericht ohne Namen (Zahlen und die wackeligsten Wörter); die Sicherung des ganzen Fortschritts ist verschlüsselt.</p>
      <p><b>Neue Units.</b> Die neueste Unit hat Vorrang: Ihre Wörter kommen zuerst, und das Testdatum gilt für sie. Ältere Units laufen im Hintergrund weiter. Ihre Karten kommen in immer längeren Abständen wieder, höchstens ${OLD_PER_DAY} pro Tag, damit nichts vergessen wird und die Runde trotzdem kurz bleibt.</p>
    </div>
    ${examActive() ? `<div class="panel prose">
      <h2>Schularbeits-Modus (bis ${esc(dateLabel(EXAM.date))})</h2>
      <p><b>Alles vom Zettel der Lehrerin.</b> Vokabeln von ${EXAM.units.map(u => esc(unitTitle(u))).join(' und ')}, die Grammatik (${[...EXAM_TOPICS].map(id => esc(TOPIC[id].title)).join(', ')}) und das Schreiben. Was nicht am Handy geht, steht als Auftrag in der Mission: digi4school, laut lesen und Blätter auf Papier.</p>
      <p><b>Erst abfragen, dann lernen.</b> Neue Wörter fragt die App zuerst ab. Kann ${kid} ein Wort schon, startet die Karte gleich weiter oben; nur Unbekanntes wird ausführlich gelernt. Das spart viel Zeit.</p>
      <p><b>Grammatik wie Vokabeln.</b> Jedes Thema beginnt mit der Regel aus dem Buch, danach kommen kurze Übungskarten im selben Karteikasten: zuerst auswählen, später selbst schreiben. Die Themen sind gemischt, damit ${kid} lernt, welche Regel wann gilt.</p>
      <p><b>Zeitplan.</b> Das meiste Neue kommt ${esc(neuBisText())}. Danach wird vor allem wiederholt, Wackeliges zuerst. An den meisten Tagen kommen höchstens ${(EXAM && EXAM.wdhMax) || REVIEW_CAP} Wiederholungen, am Tag der Schularbeit nur eine kurze Aufwärmrunde, wenn ${kid} mag.</p>
      ${PROBE ? `<p><b>Probe-Schularbeit.</b> Am ${esc(dateLabel(PROBE.ab))} ersetzt die Probe auf Papier die Runde. Danach wird verbessert und genau das geübt, was gewackelt hat. Was vor der Probe offen blieb, verfällt.</p>` : ''}
      ${EXAM.landgang || EXAM.frei ? `<p><b>Freie Tage.</b> ${EXAM.frei ? `Geplant frei: ${Object.keys(EXAM.frei).map(x => esc(dateLabel(x))).join(', ')}. ` : ''}${EXAM.landgang ? `Dazu darf sich ${kid} ${EXAM.landgang === 1 ? 'einen Tag' : EXAM.landgang + ' Tage'} selbst aussuchen (⚓ Landgang). ` : ''}Die Serie läuft weiter, nachgeholt wird nichts: Die App verteilt den Rest auf die nächsten Tage.</p>` : ''}
      <p><b>Balken und Ziellinie.</b> Ein Balken zählt, wie viele Karten nach Pausen von mindestens zwei Tagen noch gewusst wurden (Stufe 3). Sind alle Balken über der Ziellinie (${ZIELLINIE} %), heißt es BEREIT. Die Aufträge zählen dafür nicht, sie stehen als eigene Zeile darunter. 100 % braucht es dafür nicht.</p>
      <p><b>Schreiben mit Prüfung.</b> Die App prüft einzelne Sätze: Person, has got oder hasn’t got, Farbe, a/an, Wochentag, Großschreibung und Punkt. Passt etwas nicht, bessert ${kid} den Satz zuerst selbst aus. Ganze Texte gehören auf Papier und vor menschliche Augen.</p>
      <p><b>Generalprobe.</b> Eine Probe am Handy mit allen Teilen und ungefährer Note, unter „Der Zettel“. Freiwillig, einmal genügt, am besten 3–4 Tage vorher und nie am letzten Abend. Fehler kommen danach öfter dran.</p>
    </div>` : ''}
  </section>`;
}

// ---------- Zusammenfassung ----------
function summary(s, extra) {
  screen = 'summary';
  $('#toast').classList.remove('show');
  const L = levelInfo(S.stats.xp);
  const streak = S.stats.streak;
  // Ist ② noch offen, ist erst die halbe Mission geschafft: das sagen, und das Konfetti für den Schluss aufheben
  const exam = s.mode === 'mission' && examActive();
  const freiwillig = exam && (heuteFrei() || stattRunde());
  const halb = exam && !freiwillig && !!auftragHeute().dran;
  const title = s.mode !== 'mission' || freiwillig ? 'Runde geschafft!' : halb ? 'Etappe 1 von 2 geschafft!' : 'Mission geschafft!';
  const ziel = exam ? zielStand().prozent : 0;
  // Höchstens 12 Karten zeigen, die höchsten Stufen zuerst: Sonst liegt der Knopf nach einer großen Runde weit unten
  const parade = (items, label) => items.length ? `
    <h2 class="sub">${label}</h2>
    <div class="parade">${items.slice().sort((a, b) => b.lv - a.lv).slice(0, 12).map((it, i) => {
      const c = BY_ID[it.id];
      const label = c.kind === 'g' ? (c.form === 'order' ? c.order : c.main) : c.en;
      const tag = c.kind === 'g' && it.tag === 'Neu' ? esc(TOPIC[c.topic].title) : it.tag;
      return `<div class="pcard ${c.kind === 'g' ? 'gram' : ''}" style="--tier:var(--t${it.lv});--d:${i * 70}ms">
        <span class="mband ${it.lv === 6 ? 'holo' : ''}">${tag}</span><b>${esc(label)}</b></div>`;
    }).join('')}</div>${items.length > 12 ? `<p class="mehr">und ${items.length - 12} weitere</p>` : ''}` : '';
  const karten = parade(s.ups.map(u => ({ id: u.id, lv: u.to, tag: u.to === 6 ? '👑 Legendär' : `▲ Stufe ${u.to}` })), 'Level-ups')
    + parade(s.collected.map(id => ({ id, lv: S.w[id] ? S.w[id].lv : 1, tag: 'Neu' })), 'Neu gesammelt');
  app.innerHTML = `
  <section class="screen summary">
    <h1 class="outline hero center">${title}</h1>
    ${extra.streakUp && streak ? `<p class="streak-up">🔥 ${streak === 1 ? 'Tag 1 – der Anfang!' : `${streak} Tage in Folge!`}</p>` : ''}
    <div class="statrow">
      <div class="stat"><b>${s.right}/${s.first}</b><span>richtig</span></div>
      <div class="stat"><b>+${s.xp}</b><span>XP</span></div>
      ${!s.ups.length && s.collected.length
        ? `<div class="stat"><b>${s.collected.length}</b><span>Neue Karten</span></div>`
        : `<div class="stat"><b>${s.ups.length}</b><span>Level-ups</span></div>`}
    </div>
    ${exam ? '' : karten}
    ${exam ? `<div class="panel lvlbox">
      <div class="lvlrow"><b>${s.zielVor < ziel ? `${s.zielVor} % → ${ziel} %` : `${ziel} %`}</b><span>geschafft</span></div>
      <div class="xpbar"><i style="width:${ziel}%"></i></div>
      <small>Level ${L.lvl} · ${L.title}${L.lvl > s.lvlBefore ? ' · Level up!' : ''}</small>
    </div>` : `<div class="panel lvlbox">
      <div class="lvlrow"><b>Level ${L.lvl}</b><span>${L.title}</span>${L.lvl > s.lvlBefore ? '<em>Level up!</em>' : ''}</div>
      <div class="xpbar"><i style="width:${Math.round(L.into / L.need * 100)}%"></i></div>
      <small>noch ${L.need - L.into} XP bis Level ${L.lvl + 1}</small>
    </div>`}
    ${textHTML(s)}
    ${nextStepHTML(s)}
    ${exam ? karten : ''}
  </section>`;
  if (!halb) confetti();
  sfx(halb ? 'ok' : 'level');
}
// Nach einer Schreib-Runde: Aus den einzelnen Sätzen wird ein Text, wie ihn die Schularbeit verlangt
function textHTML(s) {
  const x = (s.text || []).filter(t => t.w === 'person' || t.w === 'week');
  if (x.length < 3) return '';
  const text = [...new Set(x.map(t => t.anfang).filter(Boolean)), ...x.map(t => t.satz)].join(' ');
  const n = text.split(/\s+/).length;
  return `<div class="panel"><div class="eyebrow">Dein Text · ${n} Wörter</div>
    <div class="pair"><p class="model mike">${esc(text)}</p>${sayBtnText(text)}</div>
    <p class="fineprint">${x[0].w === 'person' ? 'Im Buch (S. 27) sind es 40 bis 50 Wörter in einem Stück.' : 'Im Buch (S. 36) schreibst du so über deine eigene Woche.'} Schaffst du das auch auf Papier, ohne hinzuschauen?</p></div>`;
}
// Nach der Runde gleich zum Auftrag des Tages, wenn der noch offen ist
function nextStepHTML(s) {
  const a = s.mode === 'mission' && examActive() ? auftragHeute().dran : null;
  if (!a || a.statt) return '<button class="btn go big" type="button" data-act="home">Fertig</button>';
  return `<button class="btn go big" type="button" data-act="auftragDanach" data-id="${esc(a.id)}">Weiter zu ②</button>
    <p class="fineprint center">② ${AUFTRAG_ICON[a.art] || ''} ${esc(a.titel)} · ca. ${a.min} Min.</p>
    <button class="btn big" type="button" data-act="home">Pause</button>`;
}

// ================================================================
// Abfrage-Runde
// ================================================================
let SES = null;
let E = {};

function startSession(mode, queue) {
  if (!queue.length) { toast('Gerade gibt es nichts zu üben.'); return home(); }
  refreshStreak();
  SES = {
    mode, queue, total: queue.length, cur: null, phase: '', done: 0,
    xp: 0, combo: 0, first: 0, right: 0, ups: [], collected: [], known: 0, scored: new Set(),
    results: [], hintUsed: false, emptyOnce: false, how: '', tiles: null, lvlBefore: levelInfo(S.stats.xp).lvl, zielVor: examActive() ? zielStand().prozent : 0
  };
  sessionShell();
  next();
}
function startMission() { startSession('mission', buildMission(newQuota('v'), newQuota('g'))); }

function sessionShell() {
  screen = 'session';
  stopFx();
  document.body.classList.add('in-session');
  app.innerHTML = `
  <section class="session">
    <header class="ses-top">
      <button class="icon-btn" type="button" data-act="quit" aria-label="Runde beenden">✕</button>
      <div class="bar"><i id="ses-bar"></i></div>
      <div class="combo" id="ses-combo" aria-live="polite"></div>
    </header>
    <div class="ses-label"><span class="chip" id="ses-chip"></span><span class="tools" id="ses-tools"></span></div>
    <div class="ses-cardwrap" id="ses-wrap"><article class="vcard" id="ses-card" aria-live="polite"></article></div>
    <div class="choices" id="ses-choices" hidden></div>
    <form class="answer" id="ses-form" autocomplete="off" novalidate hidden>
      <input id="ses-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" aria-label="Deine Antwort">
      <textarea id="ses-area" rows="3" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="Dein Satz" hidden></textarea>
      <button class="btn go big" id="ses-main" type="submit">Prüfen</button>
    </form>
    <button class="btn go big" id="ses-next" type="button" data-act="next" hidden>Weiter</button>
  </section>`;
  E = {
    card: $('#ses-card'), wrap: $('#ses-wrap'), chip: $('#ses-chip'), tools: $('#ses-tools'),
    choices: $('#ses-choices'), form: $('#ses-form'), input: $('#ses-input'), area: $('#ses-area'),
    main: $('#ses-main'), next: $('#ses-next'), bar: $('#ses-bar'), combo: $('#ses-combo')
  };
  E.form.addEventListener('submit', e => { e.preventDefault(); onSubmit(); });
  // Während der Rückmeldung bleibt die Tastatur offen, aber Tippen wird ignoriert (Enter = Weiter)
  const block = e => { if (SES && SES.phase === 'feedback') e.preventDefault(); };
  E.input.addEventListener('beforeinput', block);
  E.area.addEventListener('beforeinput', block);
  syncViewport();
}

function bar() {
  const total = SES.done + SES.queue.length + (SES.cur ? 1 : 0);
  E.bar.style.width = (total ? SES.done / total * 100 : 100) + '%';
  E.combo.innerHTML = SES.combo >= 2 ? `🔥${SES.combo}` : '';
}

// kind: type (Eingabefeld) · write (Textfeld für Sätze) · choices · next
function mode(kind, label) {
  const typing = kind === 'type' || kind === 'write';
  E.form.hidden = !typing;
  E.input.hidden = kind !== 'type';
  E.area.hidden = kind !== 'write';
  E.choices.hidden = kind !== 'choices';
  E.next.hidden = kind !== 'next';
  E.next.disabled = false;
  if (label) E.next.textContent = label;
  if (typing) focusInput(); else { E.input.blur(); E.area.blur(); }
}
function field() { return E.area.hidden ? E.input : E.area; }
function focusInput() {
  const f = field();
  try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); }
}

function next() {
  if (!SES) return;
  if (SES.cur) SES.done++;
  if (!SES.queue.length) { SES.cur = null; return finish(); }
  SES.cur = SES.queue.shift();
  taskStart = Date.now();   // Tagesprotokoll: ab jetzt läuft die Zeit dieser Aufgabe
  showTask();
}

function showTask() {
  const t = SES.cur;
  SES.phase = t.type === 'intro' || t.type === 'grule' ? 'intro' : 'answer';
  SES.hintUsed = false;
  SES.emptyOnce = false;
  SES.tiles = null;
  SES.how = '';
  bar();
  E.choices.innerHTML = '';
  E.choices.className = 'choices';
  E.tools.innerHTML = '';
  for (const f of [E.input, E.area]) { f.value = ''; f.className = ''; }
  E.input.placeholder = 'auf Englisch …';
  const quiet = t.type === 'test' || t.type === 'gtest' || t.type === 'wtest';
  E.main.textContent = quiet ? 'Weiter' : 'Prüfen';
  E.wrap.scrollTop = 0;
  if (t.type === 'grule') return showRule(t);
  if (t.type === 'write' || t.type === 'wtest') return showWrite(t);
  if (t.type === 'whear' || t.type === 'wread') return showDetektiv(t);
  const c = BY_ID[t.id];
  if (c.kind === 'g') return showGram(t, c);
  showWord(t, c);
}

function testBand() {
  return `<div class="band test"><span>${SES.mode === 'exam' ? 'Generalprobe' : 'Probetest'}</span><span>${SES.done + 1}/${SES.total}</span></div>`;
}

function showWord(t, w) {
  const st = S.w[t.id];
  const lv = st ? st.lv : 0;
  let chip = '', band = tierBand(lv, null, inFocus(w) ? '' : unitTitle(w.unit)), body = '', kind = 'type';
  switch (t.type) {
    case 'intro':
      chip = t.fromProbe ? 'Neu für dich – schau dir die Schreibweise an' : 'Schau dir die Schreibweise genau an';
      band = `<div class="band new"><span>Neue Karte</span><span>✦</span></div>`;
      body = `<div class="row"><div class="en">${esc(w.en)}</div>${sayBtn(w)}</div>
        <div class="de">${deHint(w)}</div>
        ${w.exPlain ? `<p class="ex">${exHTML(w)}</p>` : ''}
        ${w.tip ? `<p class="tip">💡 ${esc(w.tip)}</p>` : ''}`;
      kind = 'next';
      break;
    case 'probe':
      chip = 'Kennst du das schon?';
      band = `<div class="band new"><span>Neue Karte</span><span>?</span></div>`;
      body = `<div class="q">${esc(w.de)}</div>${w.hint ? `<div class="qhint">(${esc(w.hint)})</div>` : ''}`;
      break;
    case 'mcEnDe': {
      chip = 'Auf Deutsch?';
      body = `<div class="row"><div class="en">${esc(w.en)}</div>${sayBtn(w)}</div>`;
      const opts = shuffle([w, ...distractors(w, 3)]);
      E.choices.innerHTML = opts.map(o => `<button class="btn choice" type="button" data-act="choice" data-ok="${o === w ? 1 : 0}">${esc(o.de)}</button>`).join('');
      kind = 'choices';
      break;
    }
    case 'type':
    case 'test':
      chip = t.type === 'test' ? `Frage ${SES.done + 1} von ${SES.total}` : 'Auf Englisch?';
      if (t.type === 'test') band = testBand();
      body = `<div class="q">${esc(w.de)}</div>${w.hint ? `<div class="qhint">(${esc(w.hint)})</div>` : ''}`;
      break;
    case 'cloze':
      chip = 'Was fehlt?';
      body = `<p class="cloze">${clozeHTML(w)}</p><div class="qhint">${esc(w.de)}</div>`;
      break;
    case 'listen':
      chip = 'Hör zu & schreib';
      body = `<button class="bigsay keepfocus" type="button" data-act="say" data-say="${esc(w.say)}">🔊<span>Nochmal hören</span></button>
        <button class="link keepfocus" type="button" data-act="showDe">Kein Ton? Deutsch zeigen</button>
        <div class="qhint" id="listen-de" hidden>${esc(w.de)}</div>`;
      break;
  }
  if (t.type === 'type' || t.type === 'cloze' || t.type === 'listen') {
    E.tools.innerHTML = `<button class="tool keepfocus" type="button" data-act="hint">💡 Tipp</button><button class="tool keepfocus" type="button" data-act="idk">Weiß nicht</button>`;
  }
  if (t.type === 'probe') E.tools.innerHTML = `<button class="tool keepfocus" type="button" data-act="idk">Kenn ich noch nicht</button>`;
  E.chip.textContent = chip;
  E.card.innerHTML = band + `<div class="cbody">${body}</div>`;
  restartAnim(E.card, 'pop');
  mode(kind, t.type === 'intro' ? 'Gemerkt – jetzt tippen' : 'Weiter');
  if (t.type === 'intro' || t.type === 'mcEnDe') autoSay(w);
  if (t.type === 'listen') speak(w.say);
}

// ---------- Grammatik ----------
function ruleHTML(tp) {
  const scenes = tp.ruleScenes
    ? `<div class="rscenes">${tp.ruleScenes.map(([s, r, p, de]) => `<figure>${Scene.prep(s, r, p, { small: true })}<figcaption><b>${esc(p)}</b> ${esc(de)}</figcaption></figure>`).join('')}</div>`
    : '';
  return tp.rule + scenes;
}
function showRule(t) {
  const tp = TOPIC[t.topic];
  E.chip.textContent = 'Neue Regel – lies sie dir kurz durch';
  E.card.innerHTML = `<div class="band rule"><span>${esc(tp.title)}</span><span>${esc(tp.page)}</span></div><div class="cbody rulebody">${ruleHTML(tp)}</div>`;
  restartAnim(E.card, 'pop');
  mode('next', 'Verstanden – los geht’s');
}
function gapHTML(it, filled) {
  const gap = filled != null ? `<b class="filled">${esc(filled)}</b>` : `<span class="gap" style="--n:${Math.max(3, it.main.length)}"></span>`;
  return esc(it.pre) + gap + esc(it.post);
}
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

function showGram(t, it) {
  const st = S.w[it.id], lv = st ? st.lv : 0;
  const tp = TOPIC[it.topic];
  const test = t.type === 'gtest';
  const fresh = t.type === 'gnew';
  // Wort-Kärtchen für Satzbau, sonst am Anfang auswählen, später selbst tippen
  let how;
  if (it.form === 'order') how = 'tiles';
  else if (test) how = 'type';
  else if (it.form === 'pic') how = (fresh || lv <= 2) && it.choices ? 'choose' : 'type';
  else how = (fresh || lv <= 1) && it.choices ? 'choose' : 'type';
  SES.how = how;

  const band = test ? testBand()
    : fresh ? `<div class="band new"><span>${esc(tp.title)}</span><span>✦</span></div>`
    : tierBand(lv, null, tp.title);
  let body = '';
  if (it.form === 'pic') body += `<div class="picwrap">${Scene.prep(...it.pic)}</div>`;
  if (it.form === 'order') body += `<div class="q sm">${esc(it.de)}</div><div class="tline" id="tline"></div>`;
  else body += `<p class="gq">${gapHTML(it)}</p>${it.de ? `<div class="qhint">${esc(it.de)}</div>` : ''}`;
  E.chip.textContent = test ? `Frage ${SES.done + 1} von ${SES.total}` : how === 'tiles' ? 'Bau den Satz' : how === 'choose' ? 'Was passt in die Lücke?' : 'Füll die Lücke aus';
  E.card.innerHTML = band + `<div class="cbody">${body}</div>`;
  restartAnim(E.card, 'pop');

  if (how === 'tiles') return setupTiles(it);
  if (how === 'choose') {
    E.choices.className = it.choices.length > 4 ? 'choices grid2' : 'choices';
    E.choices.innerHTML = shuffle(it.choices).map(o =>
      `<button class="btn choice" type="button" data-act="choice" data-ok="${it.accept.has(norm(o)) ? 1 : 0}">${esc(o)}</button>`).join('');
    return mode('choices');
  }
  E.input.placeholder = 'Lücke …';
  if (!test) E.tools.innerHTML = `<button class="tool keepfocus" type="button" data-act="idk">Weiß nicht</button>`;
  mode('type');
}

function setupTiles(it) {
  const pool = shuffle(it.tokens.map((w, i) => ({ w, i })));
  if (pool.length > 1 && pool.every((p, k) => p.i === k)) pool.reverse();
  SES.tiles = { pool, placed: [] };
  mode('next', 'Prüfen');
  E.choices.hidden = false;
  renderTiles();
}
function renderTiles() {
  const it = BY_ID[SES.cur.id], T = SES.tiles;
  const line = $('#tline');
  line.innerHTML = T.placed.length
    ? T.placed.map((p, k) => `<button class="tile on" type="button" data-act="untile" data-k="${k}">${esc(k === 0 ? cap(p.w) : p.w)}</button>`).join('') + `<span class="tend">${esc(it.end)}</span>`
    : '<span class="tph">Tippe die Wörter der Reihe nach an.</span>';
  E.choices.className = 'tiles';
  E.choices.innerHTML = T.pool.map((p, k) => `<button class="tile" type="button" data-act="tile" data-k="${k}">${esc(p.w)}</button>`).join('');
  E.next.disabled = T.pool.length > 0;
}
function moveTile(from, to, k) {
  if (!SES || !SES.tiles || SES.phase !== 'answer') return;
  const [p] = SES.tiles[from].splice(k, 1);
  if (p) SES.tiles[to].push(p);
  sfx('tap');
  renderTiles();
}
function checkTiles() {
  const t = SES.cur, it = BY_ID[t.id], T = SES.tiles;
  if (T.pool.length) return;
  const built = T.placed.map(p => p.w).join(' ');
  const ok = built.toLowerCase() === it.tokens.join(' ').toLowerCase();
  const shown = cap(built) + it.end;
  if (t.type === 'gtest') return recordTest(ok ? 1 : 0, shown, ok ? 'ok' : 'wrong');
  if (t.type === 'gnew' && !S.w[it.id]) { collect(it.id); SES.collected.push(it.id); }
  resolve(ok ? 'ok' : 'wrong', { input: shown });
}

// ---------- Schreiben ----------
// Jede Art steht einmal hier: Runde, Generalprobe und Schreib-Seite nutzen dieselbe Liste.
//   make(n)  n Aufgaben für eine Runde      pic, task, placeholder, help  was zu sehen ist
//   check    { ok, bad, form?, tips, score } models  richtige Sätze, der erste wird vorgelesen
const SCHREIBEN = window.Schreiben || null;
const WRITE = {
  scene: {
    title: 'Bild beschreiben', satz: 'Satz zum Bild', ref: 'S.B. S. 20 · Üb. 12 B', lines: 2,
    desc: 'Wo liegt das markierte Ding, und welche Farbe hat es? Ein Satz pro Ding.',
    make: n => { const room = makeRoom(4); return Array.from({ length: Math.min(n, room.length) }, (_, i) => ({ room, target: i })); },
    pic: t => Scene.room(t.room.map((it, i) => ({ ...it, mark: i === t.target }))),
    task: () => 'Wo ist das markierte Ding, und welche Farbe hat es? Schreib einen ganzen Satz.',
    placeholder: 'There is a …  /  The … is …',
    help: () => 'There is a <i>Farbe Ding</i> on / under / next to the <i>desk / chair</i>.<br>There are <i>two Farbe Dinge</i> …',
    check: (val, t) => checkRoomSentence(val, roomFacts(t.room[t.target])),
    models: t => modelRoom(roomFacts(t.room[t.target]))
  },
  case: {
    title: 'Was ist in meinem Federpennal?', satz: 'Federpennal', ref: 'S.B. S. 20 · Üb. 12 A', lines: 3,
    desc: 'Schau ins Federpennal und schreib, was drin ist – mit Anzahl und Farbe.',
    make: n => Array.from({ length: n }, () => ({ items: makeCase() })),
    pic: t => Scene.pencilCase(t.items),
    task: () => 'Was ist in diesem Federpennal? Schreib alles auf – mit Anzahl und Farbe.',
    placeholder: 'In my pencil case there is …',
    help: () => 'In my pencil case there is a <i>Farbe Ding</i>,<br>there are <i>two Farbe Dinge</i> and …',
    check: (val, t) => checkCaseText(val, t.items),
    models: t => [modelCase(t.items)]
  }
};
if (SCHREIBEN) {
  WRITE.person = {
    title: 'Eine Person beschreiben', satz: 'Satz zur Person', ref: 'S.B. S. 27 · Üb. 13', lines: 2,
    desc: 'Schau dir den Piraten an: Wie sieht er aus, was hat er, was hat er nicht? Ein Satz pro Merkmal, am Ende hast du einen Text.',
    make: n => SCHREIBEN.person.make(n),
    pic: t => Scene.person(t.who, t.f, SCHREIBEN.person.hat(t)),
    task: t => `Das ${t.who.length > 1 ? 'sind' : 'ist'} ${SCHREIBEN.person.wer(t)}. ${SCHREIBEN.person.hat(t) ? 'Schreib einen Satz über das, was im Kreis ist.' : `Das im Kreis ${t.who.length > 1 ? 'haben sie' : t.who[0].pron === 'he' ? 'hat er' : 'hat sie'} nicht. Schreib einen Satz.`}`,
    // Mit offener Tastatur ist nur das Bild zu sehen, die Angabe liegt darunter: Deshalb steht sie kurz auch im Feld
    placeholder: t => SCHREIBEN.person.hat(t) ? 'Ein Satz über das im Kreis …' : `Das im Kreis ${t.who.length > 1 ? 'haben sie' : t.who[0].pron === 'he' ? 'hat er' : 'hat sie'} nicht …`,
    help: t => SCHREIBEN.person.hilfe(t),
    check: (val, t) => SCHREIBEN.person.check(val, t, lexicon()),
    models: t => SCHREIBEN.person.saetze(t),
    anfang: t => t.who.length > 1 ? `This is ${t.who[0].name} and this is ${t.who[1].name}.` : `This is ${t.who[0].name}.`
  };
  WRITE.week = {
    title: 'Meine Woche', satz: 'Sätze zur Woche', ref: 'S.B. S. 36 · Üb. 15', lines: 3,
    desc: 'Tag, Tageszeit, was du machst und wie du dich fühlst: On Monday evening I play football. I am hot.',
    make: n => SCHREIBEN.woche.make(n),
    pic: t => wocheHTML(SCHREIBEN.woche.teile(t)),
    task: () => 'Schreib zwei Sätze: wann du was machst und wie du dich dabei fühlst.',
    placeholder: 'On …',
    help: () => SCHREIBEN.woche.hilfe(),
    check: (val, t) => SCHREIBEN.woche.check(val, t, lexicon()),
    models: t => SCHREIBEN.woche.saetze(t)
  };
}
// Karte für „Meine Woche“: Kalenderblatt, Tageszeit, Tätigkeit, Gefühl – deutsch, die englischen Wörter kommen vom Kind
function wocheHTML(x) {
  // Weiche Trennstellen: Die vier Felder sind am iPhone schmal
  const trenn = txt => esc(txt).replace(/Nachmittag/, 'Nach\u00ADmittag').replace(/Donnerstag/, 'Donners\u00ADtag').replace(/gelangweilt/, 'gelang\u00ADweilt').replace(/aufgeregt/, 'auf\u00ADgeregt');
  const feld = (icon, txt, cls = '') => `<div class="wfeld ${cls}"><span aria-hidden="true">${icon}</span><b>${trenn(txt)}</b></div>`;
  return `<div class="woche">${feld('📅', x.tag, 'tag')}${feld(x.zeitIcon, x.zeit)}${feld(x.tunIcon, x.tun)}${feld(x.gefIcon, x.gef)}</div>`;
}
function showWrite(t) {
  const test = t.type === 'wtest', W = WRITE[t.w];
  E.area.placeholder = typeof W.placeholder === 'function' ? W.placeholder(t) : W.placeholder;
  E.area.rows = W.lines;
  const band = test ? testBand() : `<div class="band write"><span>Schreiben</span><span>${esc(W.ref)}</span></div>`;
  E.chip.textContent = test ? `Frage ${SES.done + 1} von ${SES.total}` : t.wieder ? 'Noch einmal' : 'Schreib selbst';
  E.card.innerHTML = band + `<div class="cbody wbody"><div class="picwrap wide">${W.pic(t)}</div><p class="wtask">${esc(W.task(t))}</p><div id="wmodel"></div></div>`;
  restartAnim(E.card, 'pop');
  if (!test) E.tools.innerHTML = `<button class="tool keepfocus" type="button" data-act="wmodel">💡 Satzbau</button>`;
  mode('write');
}
function showWriteHelp() {
  const t = SES && SES.cur;
  const box = $('#wmodel');
  if (!t || !box || box.innerHTML) return;
  box.innerHTML = `<p class="pattern sm">${WRITE[t.w].help(t)}</p>`;
  SES.hintUsed = true;
  focusInput();
}
const CHECK_LABEL = { Ding: 'Das richtige Ding', Farbe: 'Die richtige Farbe', Ort: 'Der richtige Ort', 'is/are': 'is / are' };
// Höchstens drei Hinweise auf einmal, Großschreibung und Punkt in einer Zeile
function checksHTML(r) {
  const bad = r.bad.slice(0, 3), rest = r.bad.length - bad.length, form = r.form || [];
  return [
    ...(r.ok.length ? [`<li class="ok">✓ ${r.ok.map(x => esc(CHECK_LABEL[x] || x)).join(' · ')}</li>`] : []),
    ...bad.map(x => `<li class="bad">✗ ${esc(x)}</li>`),
    ...(rest > 0 ? [`<li class="bad">✗ Und noch ${rest === 1 ? 'eine Stelle' : rest + ' Stellen'}: Vergleich mit dem Bild.</li>`] : []),
    ...(form.length ? [`<li class="bad">✗ ${form.map(esc).join(' ')}</li>`] : []),
    ...r.tips.map(x => `<li class="tipli">💡 ${esc(x)}</li>`)
  ].join('');
}
// Erster Versuch nicht perfekt: Die App sagt, was nicht passt, und das Kind bessert seinen Satz selbst aus.
// Erst nach dem zweiten Versuch (oder „Lösung zeigen“) kommt der richtige Satz.
function writeAnswer(val, zeigen) {
  const t = SES.cur, W = WRITE[t.w];
  if (!zeigen && val.trim().split(/\s+/).length < 2) { shake(E.area); toast('Schreib einen ganzen Satz.'); focusInput(); return; }
  const r = W.check(val, t);
  const perfect = r.bad.length === 0 && !(r.form || []).length;
  const zweiter = !!t.versuch, zaehlt = !zweiter && !t.wieder;   // gezählt wird nur der allererste Versuch
  if (zweiter && !perfect && !zeigen && val.trim() === t.versuch) { shake(E.area); toast('Bessere zuerst etwas aus.'); focusInput(); return; }
  logTime();
  const buch = S.write[t.w] = S.write[t.w] || { done: 0 };
  let xp = 0;
  if (zaehlt) {
    SES.first++;
    S.stats.answers++;
    if (perfect) {
      SES.right++;
      S.stats.right++;
      // „Geschafft“ zählt nur, was ohne die Hilfe „Satzbau“ gelungen ist
      if (SES.hintUsed) buch.hilfe = (buch.hilfe || 0) + 1;
      else { buch.done = (buch.done || 0) + 1; buch.date = today(); }
      SES.combo++;
      xp = SES.hintUsed ? 10 : 15;
    } else SES.combo = 0;
  } else if (perfect) { buch.fix = (buch.fix || 0) + 1; xp = 8; }
  addXP(xp);
  save();
  const models = W.models(t);
  const nochmal = !perfect && !zweiter && !zeigen;
  if (nochmal) t.versuch = val.trim();
  else if (!t.wieder) (SES.text = SES.text || []).push({ w: t.w, satz: perfect ? val.trim() : models[0], anfang: W.anfang ? W.anfang(t) : '' });
  // Erst mit der Lösung gesehen: derselbe Satz kommt am Ende der Runde noch einmal, höchstens zwei, damit sie kurz bleibt
  if (!nochmal && !perfect && !t.wieder && SES.queue.filter(x => x.wieder).length < 2) SES.queue.push({ ...t, versuch: '', wieder: true });
  SES.phase = nochmal ? 'answer' : 'feedback';
  const cls = perfect ? 'good' : r.score || nochmal ? 'almost' : 'bad';
  const andere = perfect ? models.filter(m => norm(m) !== norm(val)) : models;
  const titel = perfect ? (zweiter ? 'Ausgebessert – jetzt perfekt!' : W.lines > 2 ? 'Perfekt!' : 'Perfekter Satz!') : nochmal ? (r.score ? 'Fast! Bessere es aus' : 'Bessere es aus') : 'So geht’s';
  E.card.innerHTML = `<div class="band ${cls}"><span>${titel}</span><span>${xp ? '+' + xp + ' XP' : ''}</span></div>
    <div class="cbody wbody fb"><div class="picwrap wide">${W.pic(t)}</div>
    <ul class="checks">${checksHTML(r)}</ul>
    ${nochmal ? '' : `<div class="pair"><div class="pair-txt"><p class="model">${andere.length ? (perfect ? '<b>Auch richtig:</b> ' : '') + andere.map(esc).join('<br><b>oder:</b> ') : 'Hör ihn dir an und sprich nach.'}</p></div>${sayBtnText(models[0])}</div>`}
    <div id="wmodel"></div></div>`;
  E.wrap.scrollTop = 0;
  const zeig = document.body.classList.contains('kb') && E.card.querySelector(nochmal ? '.checks' : '.pair');
  if (zeig) E.wrap.scrollTop = zeig.getBoundingClientRect().top - E.wrap.getBoundingClientRect().top - 6;
  restartAnim(E.card, perfect ? 'pop' : 'nudge');
  if (nochmal) E.chip.textContent = '2. Versuch';
  E.tools.innerHTML = nochmal ? `<button class="tool keepfocus" type="button" data-act="wmodel">💡 Satzbau</button><button class="tool keepfocus" type="button" data-act="wzeigen">Lösung zeigen</button>` : '';
  bar();
  if (perfect) sfx('ok'); else if (!zeigen) sfx('bad');
  haptic();
  if (!nochmal && S.settings.autoSpeak) speak(models[0]);
  E.area.className = cls;
  E.main.textContent = nochmal ? 'Nochmal prüfen' : 'Weiter';
  focusInput();
}
function writeTestAnswer(val) {
  const t = SES.cur, W = WRITE[t.w];
  if (!val.trim() && !SES.emptyOnce) {
    SES.emptyOnce = true;
    shake(E.area);
    toast('Weißt du es nicht? Nochmal „Weiter“ lässt es leer.');
    focusInput();
    return;
  }
  const r = val.trim() ? W.check(val, t) : { score: 0, bad: ['leer gelassen'] };
  SES.results.push({ id: 'w', sec: 'write', title: W.satz, input: val.trim(), pts: r.score, max: 2, model: W.models(t)[0], bad: r.bad.concat(r.form || []) });
  logTime();
  save();
  sfx('tap');
  next();
}

// ---------- Piraten-Detektiv: Hören („Welcher Pirat ist es?“) und Lesen („True or false?“) ----------
function showDetektiv(t) {
  const hoeren = t.type === 'whear';
  E.chip.textContent = hoeren ? 'Welcher Pirat ist es?' : 'Stimmt der Satz?';
  E.tools.innerHTML = '';
  if (hoeren) {
    E.card.innerHTML = `<div class="band write"><span>Hören</span><span>Listening</span></div><div class="cbody wbody">
      <button class="bigsay keepfocus" type="button" data-act="say" data-say="${esc(t.a.saetze.join(' '))}">🔊<span>Nochmal hören</span></button>
      <button class="link" type="button" data-act="showText">Kein Ton? Text zeigen</button><p class="gq big" id="det-text" hidden>${esc(t.a.saetze.join(' '))}</p></div>`;
    E.choices.innerHTML = t.a.bilder.map((p, i) => `<button class="btn choice bild" type="button" data-act="detektiv" data-i="${i}" aria-label="Bild ${i + 1}">${Scene.person([p])}</button>`).join('');
  } else {
    E.card.innerHTML = `<div class="band write"><span>Lesen</span><span>True or false?</span></div><div class="cbody wbody">
      <div class="picwrap wide">${Scene.person(t.a.who)}</div><p class="gq">${esc(t.a.satz)}</p></div>`;
    E.choices.innerHTML = '<button class="btn choice" type="button" data-act="detektiv" data-i="1">✓ true</button><button class="btn choice" type="button" data-act="detektiv" data-i="0">✗ false</button>';
  }
  restartAnim(E.card, 'pop');
  mode('choices');
  E.choices.className = 'choices grid2' + (hoeren ? ' bilder' : '');
  if (hoeren) speak(t.a.saetze.join(' '));
}
function detektivAnswer(b) {
  if (!SES || SES.phase !== 'answer') return;
  const t = SES.cur, hoeren = t.type === 'whear', i = +b.dataset.i;
  const soll = hoeren ? t.a.richtig : t.a.wahr ? 1 : 0;
  const ok = i === soll;
  E.choices.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (+x.dataset.i === soll) x.classList.add('right'); });
  if (!ok) { b.classList.add('wrong'); shake(b); }
  SES.first++;
  S.stats.answers++;
  logTime();
  const buch = S.write[hoeren ? 'hear' : 'read'] = S.write[hoeren ? 'hear' : 'read'] || { done: 0 };
  if (ok) { SES.right++; S.stats.right++; SES.combo++; buch.done = (buch.done || 0) + 1; buch.date = today(); addXP(XP.mc); } else SES.combo = 0;
  save();
  SES.phase = 'feedback';
  const body = E.card.querySelector('.cbody');
  E.card.querySelector('.band').outerHTML = `<div class="band ${ok ? 'good' : 'bad'}"><span>${ok ? 'Richtig!' : 'Nicht ganz'}</span><span>${ok ? `+${XP.mc} XP` : ''}</span></div>`;
  if (hoeren) { const x = $('#det-text'); if (x) x.hidden = false; const l = body.querySelector('.link'); if (l) l.remove(); }
  else if (!t.a.wahr) body.insertAdjacentHTML('beforeend', `<div class="pair"><div class="pair-txt"><p class="model"><b>Richtig ist:</b> ${esc(t.a.richtig)}</p></div>${sayBtnText(t.a.richtig)}</div>`);
  E.tools.innerHTML = '';
  bar();
  sfx(ok ? 'ok' : 'bad');
  haptic();
  E.next.hidden = false;
  E.next.disabled = false;
  E.next.textContent = 'Weiter';
}

// Neue Karte: Wort verdecken, aus dem Kopf tippen
function startMemo() {
  const t = SES.cur, w = BY_ID[t.id];
  if (!S.w[t.id]) {
    collect(t.id);
    SES.collected.push(t.id);
    addXP(XP.intro);
    save();
  }
  SES.phase = 'answer';
  E.chip.textContent = 'Jetzt du: auf Englisch?';
  E.card.innerHTML = `<div class="band new"><span>Neue Karte</span><span>✦</span></div>
    <div class="cbody"><div class="q">${esc(w.de)}</div>${w.hint ? `<div class="qhint">(${esc(w.hint)})</div>` : ''}
    <p class="covered">Das englische Wort ist jetzt verdeckt. Schreib es aus dem Kopf.</p></div>`;
  restartAnim(E.card, 'flip');
  mode('type');
}

function onNext() {
  if (!SES) return;
  const t = SES.cur;
  if (SES.phase === 'intro') {
    if (t.type === 'grule') {
      if (!S.g[t.topic]) S.g[t.topic] = today();
      logTime();   // Regel gelesen – zählt als geübte Zeit
      save();
      return next();
    }
    return startMemo();
  }
  if (SES.phase === 'answer' && SES.how === 'tiles') return checkTiles();
  if (SES.phase === 'feedback') return next();
}

function onSubmit() {
  if (!SES || !SES.cur) return;
  const t = SES.cur, val = field().value;
  if (SES.phase === 'feedback') return next();
  if (SES.phase === 'retype') return retype(val);
  if (SES.phase !== 'answer') return;
  if (t.type === 'test') return testAnswer(val);
  if (t.type === 'wtest') return writeTestAnswer(val);
  if (t.type === 'write') return writeAnswer(val);
  const c = BY_ID[t.id];
  if (t.type === 'gtest') {
    if (!norm(val) && !SES.emptyOnce) {
      SES.emptyOnce = true;
      shake(E.input);
      toast('Weißt du es nicht? Nochmal „Weiter“ lässt es leer.');
      focusInput();
      return;
    }
    const r = checkGram(c, val);
    return recordTest(r.res === 'ok' ? 1 : r.res === 'typo' ? 0.5 : 0, val.trim(), r.res);
  }
  if (!norm(val)) { shake(E.input); focusInput(); return; }
  if (c.kind === 'g') {
    if (t.type === 'gnew' && !S.w[c.id]) { collect(c.id); SES.collected.push(c.id); }
    return resolve(checkGram(c, val).res, { r: checkGram(c, val), input: val });
  }
  if (t.type === 'probe') return probeAnswer(val);
  const r = check(c, val, t.type === 'cloze' ? 'cloze' : 'type');
  let res = r.res;
  if (SES.hintUsed && (res === 'ok' || res === 'noTo')) res = 'hint';
  resolve(res, { r, input: val });
}

// Neues Wort zuerst abfragen: Kann er es schon, startet die Karte gleich auf Stufe 2
function probeAnswer(val, idk) {
  const t = SES.cur, w = BY_ID[t.id];
  const r = idk ? { res: 'wrong' } : check(w, val, 'type');
  if (r.res === 'ok' || r.res === 'noTo') {
    collect(t.id, examMode() ? 3 : 2);
    SES.collected.push(t.id);
    SES.known++;
    return resolve(r.res, { r, input: val, known: true });
  }
  if (r.res === 'typo') {
    collect(t.id, 1);
    SES.collected.push(t.id);
    return resolve('typo', { r, input: val });
  }
  // Noch unbekannt: jetzt richtig kennenlernen (ansehen, anhören, aus dem Kopf schreiben)
  t.type = 'intro';
  t.fromProbe = true;
  showTask();
}

function onChoice(btn) {
  if (!SES || SES.phase !== 'answer') return;
  const ok = btn.dataset.ok === '1';
  E.choices.querySelectorAll('.choice').forEach(b => {
    b.disabled = true;
    if (b.dataset.ok === '1') b.classList.add('right');
  });
  if (!ok) { btn.classList.add('wrong'); shake(btn); }
  const t = SES.cur, c = BY_ID[t.id];
  if (c.kind === 'g' && t.type === 'gnew' && !S.w[c.id]) { collect(c.id); SES.collected.push(c.id); }
  resolve(ok ? 'ok' : 'wrong', { input: ok ? '' : btn.textContent });
}

function push(task, offset) { SES.queue.splice(Math.min(offset, SES.queue.length), 0, task); }

function addXP(n) {
  if (!n) return;
  S.stats.xp += n;
  if (SES) SES.xp += n;
}

function resolve(res, info) {
  const t = SES.cur, c = BY_ID[t.id], st = S.w[t.id];
  const good = res === 'ok' || res === 'noTo';

  SES.first++;
  S.stats.answers++;
  if (good) { SES.right++; S.stats.right++; st.ok++; }
  else if (res !== 'hint') st.bad++;

  let sched = null;
  if (t.scored && !SES.scored.has(t.id)) {
    SES.scored.add(t.id);
    sched = review(t.id, res);
    logAnswer(good);
    if (sched.to > sched.from) SES.ups.push({ id: t.id, from: sched.from, to: sched.to });
  } else logTime();

  let xp = 0;
  if (good) {
    xp = res === 'noTo' ? XP.noTo : t.type === 'intro' ? XP.memo : (t.type === 'mcEnDe' || SES.how === 'choose') ? XP.mc : XP.type;
    if (info.known) xp += 2;
    SES.combo++;
    if (SES.combo % 5 === 0) { xp += XP.combo; toast(`Combo ×${SES.combo}! +${XP.combo} XP`); }
  } else {
    xp = res === 'hint' ? XP.hint : res === 'typo' ? XP.typo : 0;
    SES.combo = 0;
  }
  if (sched && sched.to > sched.from) xp += XP.levelUp;
  addXP(xp);

  // In dieser Runde noch einmal: neue Wörter zweimal, Fehler bis zu zweimal
  const again = (t.re || 0) + 1;
  if (t.type === 'intro') {
    push({ id: t.id, type: 'mcEnDe', practice: true }, 2);
    push({ id: t.id, type: 'type', practice: true }, 5);
  } else if (!good && again <= (c.kind === 'g' ? 1 : 2)) {
    const type = c.kind === 'g' ? 'grev' : t.type === 'mcEnDe' ? 'mcEnDe' : 'type';
    push({ id: t.id, type, practice: true, re: again }, res === 'hint' ? 5 : c.kind === 'g' ? 3 : 4);
  }

  save();
  if (c.kind === 'g') feedbackGram(res, info, sched, xp);
  else feedback(res, info, sched, xp);
}

function schedLine(sched, c, good, res) {
  if (!sched) return '';
  const d = inDays(daysBetween(today(), effDue(c)));
  if (sched.to > sched.from) return `<p class="sched up">${sched.to === 6 ? '👑 Legendär!' : `▲ Stufe ${sched.to}!`} Wieder geladen ${d}.</p>`;
  if (sched.to < sched.from) return `<p class="sched down">▼ Zurück auf Stufe ${sched.to} – kommt ${d} wieder.</p>`;
  if (!good || res === 'hint') return `<p class="sched">Bleibt auf Stufe ${sched.to} – kommt ${d} wieder.</p>`;
  return '';
}
function levelBadge(sched) {
  return sched && sched.to > sched.from
    ? `<div class="lvup ${sched.to === 6 ? 'holo' : ''}" style="--tier:var(--t${sched.to})">${sched.to === 6 ? '👑 Legendär' : '▲ Stufe ' + sched.to}</div>` : '';
}
function sayBtnText(text) {
  return TTS.ok ? `<button class="say keepfocus" type="button" data-act="say" data-say="${esc(text)}" aria-label="Vorlesen">🔊</button>` : '';
}

function feedback(res, info, sched, xp) {
  const t = SES.cur, w = BY_ID[t.id];
  const good = res === 'ok' || res === 'noTo' || res === 'hint';
  const typed = t.type !== 'mcEnDe';
  const needRetype = typed && (res === 'typo' || res === 'wrong');
  SES.phase = needRetype ? 'retype' : 'feedback';

  const r = info.r || {};
  const titles = {
    ok: info.known ? 'Kannst du schon!' : t.type === 'intro' ? 'Super, gemerkt!' : 'Richtig!',
    noTo: 'Richtig – fast perfekt',
    hint: 'Richtig – mit Tipp',
    typo: r.klein ? 'Fast! Groß schreiben' : r.syn ? 'Fast! Anderes Wort' : 'Fast! Ein Tippfehler',
    wrong: r.confused ? 'Verwechselt!' : info.idk ? 'Kein Problem' : 'Nicht ganz'
  };
  const cls = good ? 'good' : res === 'typo' ? 'almost' : 'bad';
  let body = '';
  if (t.type === 'cloze') body += `<p class="ex big">${exHTML(w)}</p>`;
  body += `<div class="pair"><div class="pair-txt"><span class="de">${deHint(w)}</span><span class="en sm">${esc(w.en)}</span></div>${sayBtn(w)}</div>`;
  const typedVal = (info.input || '').trim();
  if (r.klein) body += `<div class="yours">Du: <s>${esc(typedVal)}</s></div><p class="note">Wochentage schreibt man im Englischen immer <b>groß</b>: ${esc(w.en)}</p>`;
  else if (res === 'typo' && !r.syn) body += `<div class="yours">Du: <s>${esc(typedVal)}</s> · richtig: <span class="fix">${diffMark(typedVal, r.near)}</span></div>`;
  else if ((res === 'wrong' || r.syn) && typedVal && !info.idk) body += `<div class="yours">Du: <s>${esc(typedVal)}</s></div>`;
  if (r.syn) body += `<p class="note">${esc(r.syn.en)} passt auch – gesucht ist aber <b>${esc(w.en)}</b>.</p>`;
  if (r.confused) body += `<p class="note">${esc(r.confused.en)} heißt „${deHint(r.confused)}“.</p>`;
  if (res === 'noTo') body += `<p class="note">Bei Verben gehört das <b>to</b> dazu: <b>${esc(w.en)}</b></p>`;
  if (res === 'ok' && typed && t.type !== 'cloze' && /[.!?]$/.test(w.en)) body += papierHTML(typedVal, w.en, true);
  if (info.known) body += `<p class="sched up">⚡ Die Karte startet gleich auf Stufe ${S.w[t.id].lv}.</p>`;
  if (t.type !== 'cloze' && w.exPlain) body += `<p class="ex">${exHTML(w)}</p>`;
  if (w.tip) body += `<p class="tip">💡 ${esc(w.tip)}</p>`;
  body += schedLine(sched, w, good, res);
  if (needRetype) body += `<p class="retype">Schreib es einmal richtig ab:</p>`;

  const up = sched && sched.to > sched.from;
  const xpTxt = xp ? `+${xp} XP` : '';
  E.card.innerHTML = `<div class="band ${cls}"><span>${titles[res]}${up && xpTxt ? ' · ' + xpTxt : ''}</span><span>${up ? '' : xpTxt}</span></div>${levelBadge(sched)}<div class="cbody">${body}</div>`;
  E.wrap.scrollTop = 0;
  restartAnim(E.card, good ? 'pop' : 'nudge');
  E.tools.innerHTML = '';
  bar();

  if (good) sfx('ok'); else sfx('bad');
  haptic();
  if (up) setTimeout(() => sfx('level'), 260);
  autoSay(w);

  if (typed) {
    E.input.className = needRetype ? 'retype' : cls;
    if (needRetype) {
      E.input.value = '';
      E.input.placeholder = t.type === 'cloze' ? w.gap : w.main;
      E.main.textContent = 'Prüfen';
    } else {
      E.main.textContent = 'Weiter';
    }
    focusInput();
  } else {
    mode('next', 'Weiter');
  }
}

// Richtig, aber klein getippt: Am Handy ist das egal, am Papier zählt es. Nur ein Hinweis, keine Strafe.
function papierHTML(getippt, richtig, satzanfang) {
  if (!getippt) return '';
  if (/\bI\b/.test(richtig) && !/\bI\b/.test(getippt)) return '<p class="note">Am Papier: <b>I</b> (ich) schreibt man immer groß.</p>';
  if (satzanfang && /^[A-Z]/.test(richtig) && getippt[0] !== richtig[0]) return `<p class="note">Am Papier mit großem Anfang: <b>${esc(richtig)}</b></p>`;
  return '';
}

function feedbackGram(res, info, sched, xp) {
  const t = SES.cur, it = BY_ID[t.id];
  const good = res === 'ok';
  const typed = SES.how === 'type';
  const needRetype = typed && (res === 'typo' || res === 'wrong');
  SES.phase = needRetype ? 'retype' : 'feedback';
  const cls = good ? 'good' : res === 'typo' ? 'almost' : 'bad';
  const klein = !!(info.r && info.r.klein);
  const title = good ? 'Richtig!' : klein ? 'Fast! Groß schreiben' : res === 'typo' ? 'Fast! Apostroph vergessen' : info.idk ? 'Kein Problem' : 'Nicht ganz';
  let body = '';
  if (it.form === 'pic') body += `<div class="picwrap sm">${Scene.prep(...it.pic)}</div>`;
  const sentence = it.form === 'order' ? esc(it.order) : gapHTML(it, it.main);
  body += `<div class="pair"><div class="pair-txt"><p class="gq big">${sentence}</p></div>${sayBtnText(it.say)}</div>`;
  const typedVal = (info.input || '').trim();
  if (!good && typedVal && !info.idk) body += `<div class="yours">Du: <s>${esc(typedVal)}</s></div>`;
  if (it.de && it.form === 'order') body += `<div class="qhint">${esc(it.de)}</div>`;
  if (klein) body += '<p class="note">Wochentage schreibt man im Englischen immer <b>groß</b>.</p>';
  else if (good && typed) body += papierHTML(typedVal, it.main, !it.pre || /[.!?→–]\s*$/.test(it.pre));
  if (it.why) body += `<p class="tip">💡 ${esc(it.why)}</p>`;
  body += schedLine(sched, it, good, res);
  if (needRetype) body += `<p class="retype">Schreib es einmal richtig:</p>`;

  const up = sched && sched.to > sched.from;
  const xpTxt = xp ? `+${xp} XP` : '';
  E.card.innerHTML = `<div class="band ${cls}"><span>${title}${up && xpTxt ? ' · ' + xpTxt : ''}</span><span>${up ? '' : xpTxt}</span></div>${levelBadge(sched)}<div class="cbody">${body}</div>`;
  E.wrap.scrollTop = 0;
  restartAnim(E.card, good ? 'pop' : 'nudge');
  E.tools.innerHTML = '';
  bar();

  if (good) sfx('ok'); else sfx('bad');
  haptic();
  if (up) setTimeout(() => sfx('level'), 260);
  if (S.settings.autoSpeak) speak(it.say);

  if (typed) {
    E.input.className = needRetype ? 'retype' : cls;
    if (needRetype) {
      E.input.value = '';
      E.input.placeholder = it.main;
      E.main.textContent = 'Prüfen';
    } else {
      E.main.textContent = 'Weiter';
    }
    focusInput();
  } else {
    mode('next', 'Weiter');
  }
}

function retype(val) {
  const t = SES.cur, c = BY_ID[t.id];
  const ok = c.kind === 'g' ? checkGram(c, val).res === 'ok' : check(c, val, t.type === 'cloze' ? 'cloze' : 'type').res === 'ok';
  if (ok) { sfx('tap'); logTime(); save(); return next(); }   // Ausbessern zählt als geübte Zeit
  shake(field());
  const again = c.kind === 'g' ? checkGram(c, val) : check(c, val, 'type');
  if (again.res === 'noTo') toast('Mit „to“ davor!');
  if (again.klein) toast('Mit großem Anfangsbuchstaben!');
  focusInput();
}

function recordTest(pts, input, res) {
  const t = SES.cur, st = S.w[t.id];
  SES.results.push({ id: t.id, input, res, pts, max: 1, sec: t.sec || 'v' });
  logTime();
  S.stats.answers++;
  if (pts === 1) S.stats.right++;
  if (st) {
    if (pts === 1) st.ok++;
    else {
      st.bad++;
      const tm = addDays(today(), 1);   // Fehler aus dem Test kommen spätestens morgen dran
      if (st.due > tm) st.due = tm;
    }
  }
  save();
  sfx('tap');
  next();
}

function testAnswer(val) {
  const t = SES.cur, w = BY_ID[t.id];
  if (!norm(val) && !SES.emptyOnce) {
    SES.emptyOnce = true;
    shake(E.input);
    toast('Weißt du es nicht? Nochmal „Weiter“ lässt es leer.');
    focusInput();
    return;
  }
  const r = check(w, val, 'type');
  const pts = r.res === 'ok' ? 1 : (r.res === 'noTo' || r.res === 'typo') ? 0.5 : 0;
  recordTest(pts, val.trim(), r.res);
}

function hint() {
  if (!SES || SES.phase !== 'answer' || SES.hintUsed) return;
  const t = SES.cur, w = BY_ID[t.id];
  SES.hintUsed = true;
  const target = t.type === 'cloze' ? w.gap : w.main;
  E.card.querySelector('.cbody').insertAdjacentHTML('beforeend', `<div class="pattern">${esc(pattern(target))}</div>`);
  const b = E.tools.querySelector('[data-act="hint"]');
  if (b) b.disabled = true;
  focusInput();
}

function idk() {
  if (!SES || SES.phase !== 'answer') return;
  const t = SES.cur;
  if (t.type === 'probe') return probeAnswer('', true);
  const c = BY_ID[t.id];
  if (c && c.kind === 'g' && t.type === 'gnew' && !S.w[c.id]) { collect(c.id); SES.collected.push(c.id); }
  resolve('wrong', { idk: true, input: '' });
}

async function quit() {
  if (!SES) return home();
  const s = SES;
  E.input.blur();
  E.area.blur();
  const choice = await sheet(`<h2 class="sheet-title">Runde beenden?</h2><p>Alles, was du bis jetzt geübt hast, ist gespeichert.</p>`,
    [{ label: 'Weiterüben', value: 'stay', cls: 'go' }, { label: 'Beenden', value: 'quit' }]);
  if (choice !== 'quit') {
    if (SES === s && !E.form.hidden) focusInput();
    return;
  }
  if (s.mode !== 'test' && s.mode !== 'exam' && s.first >= 10) { markDay(); save(); }
  if (s.done > 0) afterRound();
  home();
}

function finish() {
  const s = SES;
  E.input.blur();
  E.area.blur();
  SES = null;
  document.body.classList.remove('in-session');
  afterRound();
  if (s.mode === 'test') { markDay(); S.stats.sessions++; save(); return testResult(s); }
  if (s.mode === 'exam') { markDay(); S.stats.sessions++; save(); return examResult(s); }
  if (s.mode === 'mission') {
    const left = newCounts();
    if (!missionDue().length && !left.v && !left.g) { S.stats.xp += XP.mission; s.xp += XP.mission; }
  }
  const streakUp = markDay();
  S.stats.sessions++;
  save();
  summary(s, { streakUp });
}

// ================================================================
// Export / Import / Reset
// ================================================================
async function exportCode() {
  const code = 'WL1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  try {
    await navigator.clipboard.writeText(code);
    toast('Code kopiert. Am besten in eine Notiz einfügen.');
  } catch (e) {
    sheet(`<h2 class="sheet-title">Dein Sicherungs-Code</h2><p>Alles markieren und kopieren:</p><textarea class="code" readonly>${esc(code)}</textarea>`,
      [{ label: 'Fertig', value: null, cls: 'go' }]);
  }
}
async function importCode() {
  importBuffer = '';
  const val = await sheet(`<h2 class="sheet-title">Code einfügen</h2><p>Achtung: Das ersetzt den Fortschritt auf diesem Gerät.</p><textarea class="code" id="imp" placeholder="WL1:…"></textarea>`,
    [{ label: 'Wiederherstellen', value: 'go', cls: 'go' }, { label: 'Abbrechen', value: null }]);
  if (val !== 'go') return;
  const raw = importBuffer;
  try {
    const txt = raw.trim().replace(/^WL1:/, '');
    const obj = JSON.parse(decodeURIComponent(escape(atob(txt))));
    if (!obj || typeof obj.w !== 'object' || !obj.settings) throw new Error('kein Word-Legends-Code');
    S = upgrade(obj);
    save();
    toast('Fortschritt wiederhergestellt ✓');
    home();
  } catch (e) {
    toast('Der Code passt nicht. Bitte ganz kopieren.');
  }
}
let importBuffer = '';
document.addEventListener('input', e => { if (e.target && e.target.id === 'imp') importBuffer = e.target.value; });

async function resetAll() {
  const v = await sheet(`<h2 class="sheet-title">Fortschritt löschen?</h2><p>Alle Karten, XP und der Streak gehen verloren. Name und Einstellungen bleiben.</p>`,
    [{ label: 'Ja, alles löschen', value: 'yes', cls: 'danger' }, { label: 'Abbrechen', value: null, cls: 'go' }]);
  if (v !== 'yes') return;
  const keep = { settings: S.settings, ui: S.ui };
  S = fresh();
  S.settings = keep.settings;
  S.ui = keep.ui;
  save();
  toast('Alles zurückgesetzt.');
  home();
}

// ================================================================
// Lagebericht und Eltern-Verbindung (Legends HQ)
// Vertrag: apps/legends-hq/docs/schnittstelle.md, Abschnitte 4–8 und 11
// ================================================================
function clock() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
// Bezeichnung einer Karte für „wackelig“ im Bericht: Vokabel „en = de“, Grammatik der ganze Satz
function cardLabel(c) { return c.kind === 'g' ? c.full : `${c.en} = ${c.de}`; }
// Was gemessen wird, als kurzer Text: „Schularbeit 05.11.“, „Test 20.11.“ oder die Schwerpunkt-Unit
function goalText(test) {
  if (test) {
    const [, m, d] = test.datum.split('-');
    return (/schularbeit/i.test(test.titel) ? 'Schularbeit ' : 'Test ') + d + '.' + m + '.';
  }
  const f = focusSet();
  return f ? f.map(unitTitle).join(' + ') : 'Alle Units';
}

// Eingabe für LegendsStatus.bericht(). Ziel = Stoff des nächsten Tests: in der Schularbeitszeit EXAM.units,
// sonst die Schwerpunkt-Unit (focusSet), ohne Schwerpunkt alle Units. Die Regeln bilden die Lernlogik oben ab.
function berichtEingabe() {
  const test = nextTest();
  const exam = examMode();
  const unseen = CARDS.filter(c => !S.w[c.id]);
  const nn = newCounts();
  // Freier Tag: nichts offen. Probe statt Runde: nur die Probe zählt (wie in Spell Legends: faellig 0, neu 0 oder 1)
  const frei = exam && (heuteFrei() || today() === EXAM.date);
  const probe = exam && !frei && stattRunde();
  return {
    app: 'wl', name: 'Word Legends', version: VERSION,
    heute: today(), zeit: clock(),
    test,
    ziel: goalText(test),
    // since: Tag des Sammelns – damit lässt sich der Stand am Eintragetag des Termins nachbilden (Plan)
    karten: collectedCards().map(c => {
      const st = S.w[c.id];
      return { lv: st.lv, due: effDue(c), last: st.last, since: st.since, imZiel: inFocus(c), label: cardLabel(c), ok: st.ok, bad: st.bad };
    }),
    neuOffen: { ziel: unseen.filter(inFocus).length, gesamt: unseen.length },
    heuteOffen: frei ? { faellig: 0, neu: 0 } : probe ? { faellig: 0, neu: auftragHeute().dran ? 1 : 0 } : { faellig: missionDue().length, neu: nn.v + nn.g },
    ...(EXAM ? { frei: freieTage() } : {}),
    // sekNeu, sekWdh, sekFehler: Annahmen der Lernforschung aus legends-status.js, bis es eigene Messwerte gibt
    regeln: {
      pausen: INTERVALS, maxPause: LEGEND_INTERVAL, maxStufe: 6, sicherAb: 3, fehlerMinus: 2,
      neuProTag: S.settings.newPerDay + GRAM_PER_DAY,
      vorlauf: exam ? examLead() : 1,       // wie lead in newQuota()
      wdhLimit: exam ? reviewCap() : 0,     // wie capReviews()
      paket: 1                           // Vokabeln einzeln; Grammatik in Dreiergruppen ändert die Tagesmenge kaum
    },
    // Ziel-Karte: dieselben Balken, die das Kind sieht (nur zum Anzeigen in Legends HQ, zählt nicht für die Ampel)
    ...(exam ? { fortschritt: fortschrittBericht() } : {}),
    log: S.log,         // bericht() trägt f, o, k von heute ein
    plaene: S.plaene    // bericht() friert hier den Plan je Termin ein
  };
}

function fortschrittBericht() {
  const z = zielStand();
  return { prozent: z.prozent, bereit: z.bereit, perfekt: z.perfekt, balken: [...z.balken, ...(z.auftraege ? [z.auftraege] : [])].map(b => ({ id: b.id, titel: b.titel, prozent: b.prozent })) };
}

// Ende einer Runde: den Tag ins Protokoll schreiben (Runde fertig?), dann melden und sichern.
// Kurz warten, damit zuerst die Zusammenfassung erscheint. Kein requestAnimationFrame: Das ruht, solange die
// Seite verdeckt ist (App gleich nach der Runde weggewischt), ein Timer läuft trotzdem.
function afterRound() {
  if (!STATUS) return;
  setTimeout(() => {
    try { planNow(); } catch (e) { console.warn('Lagebericht:', e); }
    hqReport({ backup: true });
  }, 350);
}

// Melden (und auf Wunsch sichern), nur mit Verbindung. Nie blockierend, Fehler bleiben still:
// Klappt es nicht, geht beim nächsten Mal einfach der neuere Bericht.
let hqBusy = false, hqQueued = null;
let hqLastOk = 0;   // letzte erfolgreiche Meldung – beim Zurückholen aus dem Hintergrund höchstens alle 10 Minuten
async function hqReport(opt = {}) {
  if (!SYNC || !STATUS || !SYNC.verbunden()) return;
  if (opt.pause && Date.now() - hqLastOk < opt.pause) return;
  if (hqBusy) { hqQueued = { backup: !!(opt.backup || (hqQueued && hqQueued.backup)) }; return; }
  hqBusy = true;
  try {
    const p = planNow();
    const r = await SYNC.melden({ ...p.bericht, zeit: clock() });
    if (r.ok) hqLastOk = Date.now();
    // Kopie: die Sicherung zeigt genau den Stand vom Ende der Runde
    if (opt.backup) await SYNC.sichern(JSON.parse(JSON.stringify(S)), { tag: today(), version: VERSION });
  } catch (e) { /* still */ }
  hqBusy = false;
  hqShowState();
  if (hqQueued) { const o = hqQueued; hqQueued = null; hqReport(o); }
}

// ---------- Einstellungen → Eltern-Verbindung ----------
// 'JJJJ-MM-TT HH:MM' (Gerätezeit aus legends-sync.js) → '18:02' für heute, sonst '5.11. 18:02'
function hqWhen(s) {
  if (!s) return '';
  const [d, hm] = s.split(' ');
  if (d === fmt(new Date())) return hm;
  const [, m, dd] = d.split('-').map(Number);
  return `${dd}.${m}. ${hm}`;
}
function hqStateHTML() {
  const z = SYNC.zustand();
  const parts = ['verbunden', z.gemeldet ? 'gemeldet ' + hqWhen(z.gemeldet) : 'noch nicht gemeldet'];
  if (z.gesichert) parts.push('gesichert ' + hqWhen(z.gesichert));
  return `<b>${esc(parts.join(' · '))}</b>${z.fehler ? `<small>Zuletzt hat es nicht geklappt: ${esc(z.fehler)}. Die App versucht es beim nächsten Mal wieder.</small>` : ''}`;
}
function hqShowState() {
  const el = $('#hq-state');
  if (el && SYNC && SYNC.verbunden()) el.innerHTML = hqStateHTML();
}
function hqPanelHTML() {
  const head = `<div class="field"><b>Eltern-Verbindung</b>
    <small>Mama und Papa sehen, ob du im Plan bist – dasselbe wie auf deiner Startseite. Deine Antworten und Texte bleiben verschlüsselt.</small></div>`;
  if (!SYNC) return head + '<p class="fineprint">Gerade nicht verfügbar. Öffne die App einmal mit Internet.</p>';
  if (!SYNC.verbunden()) {
    return head + `<form class="hq-form" id="hq-form" autocomplete="off" novalidate>
      <input id="hq-code" type="text" placeholder="Verbindungs-Code (HQ1:…)" aria-label="Verbindungs-Code" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">
      <button class="btn go" type="submit">Verbinden</button>
    </form>`;
  }
  return head + `<p class="hq-state" id="hq-state" aria-live="polite">${hqStateHTML()}</p>
    <div class="hq-btns">
      <button class="btn" type="button" data-act="hqRestore">Aus Sicherung holen</button>
      <button class="link" type="button" data-act="hqDisconnect">Verbindung trennen</button>
    </div>`;
}

async function hqConnect() {
  const input = $('#hq-code'), btn = $('#hq-form .btn');
  if (!input || !SYNC) return;
  const code = input.value.trim();
  if (!code) { shake(input); input.focus(); return; }
  input.blur();
  btn.disabled = true;
  btn.textContent = 'Verbinde …';
  const r = await SYNC.verbinden(code);
  if (!r.ok) {
    toast(r.fehler || 'Verbinden hat nicht geklappt.');
    if (btn.isConnected) { btn.disabled = false; btn.textContent = 'Verbinden'; }
    return;
  }
  toast('Verbunden ✓');
  if (screen === 'settings') settings();
  hqReport({ backup: true });   // gleich melden und die erste Sicherung ablegen
}

// Holt die letzte Sicherung und ersetzt nach Rückfrage den Fortschritt auf diesem Gerät (wie „Code einfügen“).
// Erst holen, dann fragen: So steht in der Rückfrage, wie alt die Sicherung ist.
let hqRestoring = false;
async function hqRestore() {
  if (!SYNC || hqRestoring) return;
  hqRestoring = true;
  const btn = app.querySelector('[data-act="hqRestore"]');
  if (btn) { btn.disabled = true; btn.textContent = 'Hole Sicherung …'; }
  let daten = null, fehler = '';
  try { daten = await SYNC.holen(); }
  catch (e) {
    const net = !e || e.name === 'TypeError' || e.name === 'AbortError';   // fetch ohne Netz bzw. Zeit abgelaufen
    fehler = e && e.status === 404 ? 'Es gibt noch keine Sicherung.'
      : e && e.status === 401 ? 'Der Code passt nicht mehr zum Server.'
      : e && e.status ? 'Der Server hat gerade ein Problem. Probier es später nochmal.'
      : net ? 'Holen hat nicht geklappt. Ist Internet da?'
      : 'Die Sicherung lässt sich nicht öffnen.';
  }
  hqRestoring = false;
  if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = 'Aus Sicherung holen'; }
  if (fehler) return toast(fehler);
  const st = daten && daten.stand;
  if (!st || daten.app !== 'wl' || !st.w || typeof st.w !== 'object' || !st.settings) return toast('Die Sicherung passt nicht zu Word Legends.');
  const isDay = x => /^\d{4}-\d{2}-\d{2}$/.test(x || '');
  const nBackup = CARDS.filter(c => st.w[c.id]).length;
  const v = await sheet(`<h2 class="sheet-title">Aus Sicherung holen?</h2>
    <p>Sicherung vom <b>${isDay(daten.tag) ? esc(dateLabel(daten.tag)) : 'unbekannten Tag'}</b> mit ${nBackup} Karten.
      Auf diesem Gerät: ${collectedCards().length} Karten${isDay(S.stats.lastDay) ? `, zuletzt geübt ${esc(dateLabel(S.stats.lastDay))}` : ''}.</p>
    <p>Achtung: Das ersetzt den Fortschritt auf diesem Gerät.</p>`,
    [{ label: 'Wiederherstellen', value: 'go', cls: 'go' }, { label: 'Abbrechen', value: null }]);
  if (v !== 'go') return;
  S = upgrade(st);
  if (STATUS) STATUS.kuerzen(S.log, today());
  save();
  toast('Fortschritt wiederhergestellt ✓');
  home();
}

async function hqDisconnect() {
  const v = await sheet(`<h2 class="sheet-title">Verbindung trennen?</h2>
    <p>Dann bekommen Mama und Papa keine Meldungen und keine Sicherungen mehr von Word Legends. Dein Fortschritt bleibt auf diesem Gerät.</p>`,
    [{ label: 'Verbunden bleiben', value: null, cls: 'go' }, { label: 'Trennen', value: 'yes' }]);
  if (v !== 'yes' || !SYNC) return;
  SYNC.trennen();
  toast('Verbindung getrennt.');
  if (screen === 'settings') settings();
}

// ================================================================
// Aktionen
// ================================================================
const ACT = {
  home: () => home(),
  start: () => startMission(),
  extraNew: () => startSession('extra', buildMission(5, 3)),
  practiceHard: () => startSession('practice', buildPractice(hardestIds(10))),
  practiceUnit: b => startSession('practice', buildPractice(collectedCards().filter(c => c.kind !== 'g' && c.unit === b.dataset.u)
    .sort((x, y) => S.w[x.id].lv - S.w[y.id].lv || S.w[y.id].bad - S.w[x.id].bad).slice(0, 10).map(c => c.id))),
  trainMisses: () => startSession('practice', buildPractice(lastMisses)),
  cards: b => cards(b.dataset.lv !== undefined ? b.dataset.lv : 'all'),
  filter: b => cards(b.dataset.f),
  card: b => cardDetail(b.dataset.id),
  test: () => testSetup(),
  testGo: b => startSession('test', buildTest(+b.dataset.n, b.dataset.sel)),
  testUnit: b => testSetup(b.dataset.sel),
  settings: () => settings(),
  about: () => about(),
  next: () => onNext(),
  quit: () => quit(),
  say: b => { speak(b.dataset.say); if (SES && !E.form.hidden) focusInput(); },
  showDe: b => { const d = $('#listen-de'); if (d) d.hidden = false; b.remove(); focusInput(); },
  hint: () => hint(),
  idk: () => idk(),
  choice: b => onChoice(b),
  setNew: b => { S.settings.newPerDay = +b.dataset.n; save(); settings(); },
  clearTest: () => { S.settings.testDate = ''; S.settings.testSince = ''; save(); settings(); },
  hqRestore: () => hqRestore(),
  hqDisconnect: () => hqDisconnect(),
  exportCode: () => exportCode(),
  importCode: () => importCode(),
  reset: () => resetAll(),
  hideInstall: () => { S.ui.hideInstall = true; save(); home(); },
  tile: b => moveTile('pool', 'placed', +b.dataset.k),
  untile: b => moveTile('placed', 'pool', +b.dataset.k),
  wmodel: () => showWriteHelp(),
  part: b => {
    const p = EXAM && EXAM.parts.find(x => x.id === b.dataset.id);
    if (!p) return;
    if (p.kind === 'vocab') return cards('u:' + p.unit);
    if (p.kind === 'gram') return topicScreen(p.topic);
    if (p.kind === 'auftrag') return p.ids.length === 1 ? auftragSheet(p.ids[0]) : auftraegeScreen();
    if (p.kind === 'write') return p.task === 'me' ? writeMe() : startWrite(p.task);
  },
  auftrag: b => auftragSheet(b.dataset.id),
  auftragDanach: b => { home(); auftragSheet(b.dataset.id); },
  auftraege: () => auftraegeScreen(),
  landgang: () => landgangSheet(),
  zettel: () => zettelScreen(),
  balken: b => {
    const x = balkenListe().find(y => y.id === b.dataset.id);
    if (!x) return;
    if (x.auftraege) return auftraegeScreen();
    if (x.gram) return rulesScreen();
    return cards('u:' + x.units[0]);
  },
  rules: () => rulesScreen(),
  topic: b => topicScreen(b.dataset.t),
  topicGo: b => startSession('topic', buildTopic(b.dataset.t)),
  examGo: () => examGo(),
  warmup: () => startSession('practice', buildWarmup()),
  writeHub: () => writeHub(),
  write: b => startWrite(b.dataset.id),
  hear: () => startDetektiv('hear'),
  read: () => startDetektiv('read'),
  detektiv: b => detektivAnswer(b),
  showText: b => { const d = $('#det-text'); if (d) d.hidden = false; b.remove(); },
  wzeigen: () => { if (SES && SES.cur && SES.phase === 'answer') writeAnswer(E.area.value, true); },
  writeMe: () => writeMe(),
  starter: b => insertStarter(b.dataset.s),
  checkMe: () => showMeResult()
};

app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const fn = ACT[b.dataset.act];
  if (fn) fn(b, e);
});
// Abhaken auf dem Schularbeits-Zettel (Listening, Reading)
app.addEventListener('change', e => {
  const el = e.target.closest('[data-tick]');
  if (!el) return;
  const id = el.dataset.tick;
  S.ticks[id] = S.ticks[id] || [];
  S.ticks[id][+el.dataset.i] = el.checked;
  save();
  if (el.checked) { sfx('ok'); haptic(); }
  const y = scrollY;
  if (screen === 'zettel') zettelScreen(); else home();
  scrollTo(0, y);
});
// Tipp-/Lautsprecher-Knöpfe sollen die Tastatur nicht schließen
app.addEventListener('mousedown', e => { if (e.target.closest('.keepfocus')) e.preventDefault(); });

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (screen === 'home') home();
    hqReport({ pause: 10 * 60e3 });
  } else if (STATUS) {
    // Beim Verlassen den Tag ins Protokoll schreiben (fertig, offen, sicher) – falls die Startseite heute nicht mehr kommt
    try { planNow(); } catch (e) { /* egal */ }
  }
});

// Nur zum Testen am Mac: WL.shiftDays(1) springt einen Tag weiter
window.WL = {
  get state() { return S; },
  today,
  check: (id, input, kind) => check(BY_ID[id], input, kind || 'type'),
  get ses() { return SES && { cur: SES.cur, phase: SES.phase, how: SES.how, word: SES.cur && BY_ID[SES.cur.id], done: SES.done, left: SES.queue.length, tiles: SES.tiles }; },
  checkGram: (id, input) => checkGram(BY_ID[id], input),
  room: (text, f) => checkRoomSentence(text, f),
  caseText: (text, items) => checkCaseText(text, items),
  meText: text => checkMeText(text),
  satz: (w, text, t) => WRITE[w].check(text, t),
  counts: () => ({ due: missionDue().length, ...newCounts(), unseenV: unseenWords().length, unseenG: unseenGram().length }),
  // Lagebericht frisch rechnen (wie er an Legends HQ ginge) · Ampel dazu (opt: { abend: true }) · Eingabe dafür
  bericht() { PLAN = null; return planNow().bericht; },
  urteil: opt => STATUS.urteil(planNow().bericht, today(), opt),
  eingabe: () => berichtEingabe(),
  // Jetzt melden und sichern (nur mit Verbindung) → danach WL.sync zeigt den Zustand
  melden: () => hqReport({ backup: true }).then(() => SYNC && SYNC.zustand()),
  get sync() { return SYNC && SYNC.zustand(); },
  shiftDays(n) {
    dayOffset += n;
    try { sessionStorage.setItem('wl.dayOffset', String(dayOffset)); } catch (e) { /* egal */ }
    if (screen === 'home') home();
    return today();
  }
};

// ================================================================
// Start
// ================================================================
syncViewport();
if (S.ui.onboarded) home(); else welcome();
// Nach dem Start einmal melden (nur mit Verbindung), wenn die Startseite schon steht
setTimeout(() => hqReport(), 1500);

// Offline-Cache nur auf der echten Seite – lokal beim Entwickeln stört er (mit ?sw trotzdem testen)
const devHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]sw\b/.test(location.search);
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !devHost) {
  const sw = navigator.serviceWorker;
  const hadController = !!sw.controller;
  addEventListener('load', () => sw.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    // iOS holt Web-Apps oft nur aus dem Hintergrund zurück, ohne sie neu zu starten – dann selbst nach Updates schauen
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  }).catch(() => {}));
  // Neue Version übernommen: sofort neu laden, wenn man auf der Startseite ist – nie mitten in einer Runde
  sw.addEventListener('controllerchange', () => {
    if (!hadController) return;
    updateReady = true;
    if (screen === 'home') location.reload();
  });
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
