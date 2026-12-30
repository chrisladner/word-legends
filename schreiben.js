/* Word Legends – Schreiben, Hören, Lesen: Personen beschreiben und die eigene Woche (ohne Abhängigkeiten, ohne DOM)
   ---------------------------------------------------------------
   Person (S.B. S. 27, Üb. 13):  He has got long black hair. He hasn't got a hook. He is tall.
   Woche  (S.B. S. 36, Üb. 15):  On Monday evening I play football. I am hot.
   Die Personen und Wochen werden erfunden, die Bilder zeichnet scene.js. Geprüft wird immer genau EIN Merkmal bzw.
   EINE Karte – nur Sätze, die sich sicher beurteilen lassen. Ganze Texte schaut sich ein Mensch an, nicht die App.

   Jede Prüfung liefert { ok: [], bad: [], form: [], tips: [], score }:
     ok    was stimmt · bad  Fehler im Satz · form  Großschreibung, Punkt (gehört zu „perfekt“) · tips  geht auch besser
     score 2 = perfekt · 1 = fast · 0 = nochmal */
window.Schreiben = (() => {
'use strict';

// ================================================================
// Helfer
// ================================================================
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const chance = p => Math.random() < p;
function an(word) { return /^[aeiou]/.test(word) ? 'an' : 'a'; }
function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

// Abstand mit Vertauschung: „blak“ → „black“ = 1
function dist(a, b) {
  const m = a.length, n = b.length, d = [];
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
// Fast richtig geschrieben? Kurze Wörter: ein Buchstabe daneben, ab sechs Buchstaben zwei
function near(tok, word) { return tok !== word && tok.length > 1 && word.length > 2 && dist(tok, word) <= (word.length >= 6 ? 2 : 1); }

// Text zum Prüfen: klein, ohne Satzzeichen, Kurzformen ausgeschrieben. Ein vergessener Apostroph wird gemerkt.
const APO = { hasnt: "hasn't", havent: "haven't", isnt: "isn't", arent: "aren't", hes: "he's", shes: "she's", theyre: "they're", theyve: "they've", im: "I'm", ive: "I've", doesnt: "doesn't", dont: "don't" };
function plain(text) {
  let s = ' ' + String(text || '').toLowerCase().replace(/[‘’ʼ`´]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const apo = [];
  s = s.replace(/ (hasnt|havent|isnt|arent|hes|shes|theyre|theyve|im|ive|doesnt|dont)(?= )/g, (_, w) => { apo.push(APO[w]); return ' ' + APO[w].toLowerCase(); });
  s = s.replace(/ hasn't(?= )/g, ' has not').replace(/ haven't(?= )/g, ' have not').replace(/ isn't(?= )/g, ' is not').replace(/ aren't(?= )/g, ' are not')
    .replace(/ doesn't(?= )/g, ' does not').replace(/ don't(?= )/g, ' do not')
    .replace(/ i'm(?= )/g, ' i am').replace(/ i've(?= )/g, ' i have').replace(/ they're(?= )/g, ' they are').replace(/ they've(?= )/g, ' they have')
    .replace(/ (\w+)'s (?=(not )?got )/g, ' $1 has ').replace(/ (he|she|it|that)'s(?= )/g, ' $1 is')
    .replace(/ gray(?= )/g, ' grey').replace(/ blond(?= )/g, ' blonde');
  return { s, w: s.trim().split(' ').filter(Boolean), apo };
}
// Großer Anfangsbuchstabe und Punkt gehören zum Satz: ohne sie ist er „fast“ perfekt
function formFehler(raw) {
  const out = [];
  if (raw && raw[0] !== raw[0].toUpperCase()) out.push('Satzanfang groß schreiben.');
  if (raw && !/[.!]["”]?$/.test(raw)) out.push('Am Ende fehlt der Punkt.');
  return out;
}
function note(res) {
  const klein = res.form.length > 0;
  res.score = res.bad.length === 0 ? (klein ? 1 : 2) : res.bad.length === 1 && res.ok.length >= 2 ? 1 : 0;
  return res;
}

// ================================================================
// Personen
// ================================================================
const NAMEN = { he: ['Tom', 'Bill', 'Jack', 'Fred', 'Rob'], she: ['Polly', 'Kate', 'Rosa', 'Lucy', 'Molly'] };
const HAAR = ['black', 'brown', 'blonde', 'red', 'grey', 'purple'];
const AUGE = ['blue', 'green', 'brown'];
const BUNT = ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'black', 'white'];
const FARBEN = ['red', 'yellow', 'blue', 'green', 'orange', 'brown', 'pink', 'white', 'black', 'grey', 'purple', 'blonde'];

// Merkmale: noun = englisches Wort, art = mit a/an, de = für Hinweise
const MERKMAL = {
  tall: { is: true, de: 'Wie groß?' },
  hair: { noun: 'hair', de: 'Haare', art: false, falsch: { hairs: 'hair ist schon „Haare“ – ohne s.' } },
  eyes: { noun: 'eyes', de: 'Augen', art: false, plural: true, falsch: { eye: 'Zwei Augen → eyes.' } },
  nose: { noun: 'nose', de: 'Nase', art: true },
  beard: { noun: 'beard', de: 'Bart', art: true },
  hook: { noun: 'hook', de: 'Haken', art: true },
  leg: { noun: 'wooden leg', de: 'Holzbein', art: true },
  parrot: { noun: 'parrot', de: 'Papagei', art: true },
  hat: { noun: 'hat', de: 'Hut', art: true }
};
// Die Eigenschaftswörter zu einem Merkmal, in der richtigen Reihenfolge (Länge vor Farbe)
function adjektive(p, f) {
  if (f === 'hair') return [p.hair.len, p.hair.col];
  if (f === 'eyes') return [p.eyes];
  if (f === 'nose') return [p.nose];
  if (f === 'beard' || f === 'parrot' || f === 'hat') return p[f] ? [p[f]] : [];
  return [];
}
function hatEs(p, f) { return f === 'tall' || f === 'hair' || f === 'eyes' || f === 'nose' ? true : !!p[f]; }

function person(pron) {
  const g = pron || (chance(0.5) ? 'he' : 'she');
  const haar = pick(HAAR);
  const p = {
    name: pick(NAMEN[g]), pron: g, tall: chance(0.5), skin: Math.floor(Math.random() * 4),
    hair: { len: chance(0.5) ? 'long' : 'short', col: haar }, eyes: pick(AUGE), nose: chance(0.5) ? 'big' : 'small',
    beard: null, hook: false, leg: false, parrot: null, hat: null
  };
  if (g === 'he' && chance(0.5)) p.beard = chance(0.7) ? haar : pick(HAAR.filter(c => c !== 'purple'));
  if (chance(0.4)) p.hook = true;
  if (chance(0.35)) p.leg = true;
  if (chance(0.4)) p.parrot = pick(['red', 'blue', 'green', 'yellow']);
  if (chance(0.4)) p.hat = pick(BUNT.filter(c => c !== 'white' && c !== haar));
  return p;
}
const EXTRA = ['beard', 'hook', 'leg', 'parrot', 'hat'];
// Jede Person soll mindestens ein Extra haben und mindestens eines nicht (für has got und hasn't got)
function personMitExtras(pron) {
  const p = person(pron);
  const kann = EXTRA.filter(f => f !== 'beard' || p.pron === 'he');
  if (!kann.some(f => p[f])) p[pick(['hook', 'leg'])] = true;
  if (kann.every(f => p[f])) p[pick(['hook', 'leg'])] = false;
  return p;
}
// Eine Runde: eine Person, fünf Sätze – wie die Mind-Map im Buch: is · has got · hasn't got
function personRunde() {
  const p = personMitExtras();
  const kann = EXTRA.filter(f => f !== 'beard' || p.pron === 'he');
  const plus = pick([...kann.filter(f => p[f]), ...(chance(0.3) ? ['nose'] : [])]);
  const minus = pick(kann.filter(f => !p[f]));
  return ['tall', 'hair', 'eyes', plus, minus].map(f => ({ who: [p], f }));
}
// Zwei Personen mit gleichen Merkmalen: They have got … / They haven't got …
function paarRunde() {
  const a = personMitExtras('he'), b = personMitExtras('she');
  b.tall = a.tall;
  b.hair = { ...a.hair };
  b.eyes = a.eyes;
  const minus = pick(['hook', 'parrot', 'hat']);
  a[minus] = b[minus] = minus === 'hook' ? false : null;
  return ['tall', 'hair', 'eyes', minus].map(f => ({ who: [a, b], f }));
}
// n Aufgaben: ganze Runden mit einer Person oder einem Paar; für die Generalprobe (n = 1) ein einzelnes Merkmal
function personMake(n) {
  if (n === 1) {
    const r = chance(0.3) ? paarRunde() : personRunde();
    return [pick(r.slice(1))];
  }
  return (chance(0.35) ? paarRunde() : personRunde()).slice(0, n);
}
function werHTML(t) {
  return t.who.length > 1 ? `${t.who[0].name} und ${t.who[1].name}, zwei Piraten` : `${t.who[0].name}, ${t.who[0].pron === 'he' ? 'der Pirat' : 'die Piratin'}`;
}

// ---------- Richtige Sätze ----------
function phrase(p, f, viele) {
  const m = MERKMAL[f], adj = hatEs(p, f) ? adjektive(p, f) : [];
  const w = [...adj, m.noun];
  return (m.art ? an(w[0]) + ' ' : '') + w.join(' ');
}
function personSaetze(t) {
  const p = t.who[0], viele = t.who.length > 1, f = t.f;
  const S = viele ? 'They' : cap(p.pron);
  if (f === 'tall') return [`${S} ${viele ? 'are' : 'is'} ${p.tall ? 'tall' : 'short'}.`];
  const has = hatEs(p, f);
  const out = [`${S} ${viele ? (has ? 'have got' : "haven't got") : (has ? 'has got' : "hasn't got")} ${phrase(p, f)}.`];
  const besitz = viele ? 'Their' : p.pron === 'he' ? 'His' : 'Her';
  if (f === 'hair') out.push(`${besitz} hair is ${p.hair.len} and ${p.hair.col}.`);
  if (f === 'eyes') out.push(`${besitz} eyes are ${p.eyes}.`);
  return out;
}

// ---------- Prüfung ----------
// lex: Wörter, die die App kennt (Set) – alles andere ist vermutlich falsch geschrieben
function personCheck(text, t, lex) {
  const raw = String(text || '').trim();
  const res = { ok: [], bad: [], form: [], tips: [] };
  const { w, apo } = plain(raw);
  if (w.length < 3) { res.bad.push('Schreib einen ganzen Satz.'); return note(res); }
  const geklaert = new Set();   // Wörter, zu denen es schon einen Hinweis gibt
  const viele = t.who.length > 1, teile = teilsaetze(raw, t);
  const gesucht = teile.filter(x => merkmaleIn(x, viele).includes(t.f));
  if (teile.length === 1) merkmalPruefen(teile[0], t, lex, res, geklaert);
  else if (!gesucht.length) merkmalPruefen(raw, t, lex, res, geklaert);
  else {
    // „He hasn't got a hook, but he has got a wooden leg.“ – jeder Teil wird für sich geprüft, zuerst der gesuchte
    gesucht.forEach(x => merkmalPruefen(x, t, lex, res, geklaert));
    if (!viele) teile.filter(x => !gesucht.includes(x)).forEach(x => {
      const f = merkmaleIn(x, false)[0];
      if (!f) return;
      const neben = { ok: [], bad: [], form: [], tips: [] };
      merkmalPruefen(x, { who: t.who, f }, lex, neben, geklaert);
      res.bad.push(...neben.bad.filter(b => !/ dazu(\.|:)|big oder small$/.test(b)));   // Farbe und Länge braucht nur das gesuchte Merkmal
    });
    for (const k of ['ok', 'bad', 'tips']) res[k] = [...new Set(res[k])];
  }
  apo.filter(x => !res.bad.some(b => b.startsWith(x + ' heißt'))).forEach(x => res.bad.push(`Mit Apostroph: ${x}`));
  if (lex) {
    const namen = t.who.map(x => x.name.toLowerCase());
    const fremd = [...new Set(w)].filter(x => !geklaert.has(x) && !kennt(x, lex) && !namen.includes(x));
    if (fremd.length) res.bad.push(`Schreibweise prüfen: ${fremd.map(x => `„${x}“`).join(', ')}`);
  }
  res.form = formFehler(raw);
  return note(res);
}

// Welche Merkmale kommen in diesem (Teil-)Satz vor?
function merkmaleIn(text, viele) {
  const { s, w } = plain(text);
  const da = Object.keys(MERKMAL).filter(f => MERKMAL[f].noun && (s.includes(` ${MERKMAL[f].noun} `) || (viele && s.includes(` ${MERKMAL[f].noun}s `))));
  if (!da.includes('leg') && / legs? /.test(s)) da.push('leg');
  if (!da.length && (w.includes('tall') || w.includes('short'))) da.push('tall');
  return da;
}
// Zerlegt verbundene Sätze. „… and has got“ übernimmt das Wer aus dem Satz davor; „It is yellow.“ gehört zum Ding davor.
const NEBEN = `(?:is|are|has|have|isn't|aren't|hasn't|haven't)`;
const GROESSE = ['long', 'short', 'big', 'small'];
const DAVOR = new Set(['got', 'has', 'have', 'hair', 'eye', 'eyes', 'nose', 'beard', 'hook', 'leg', 'parrot', 'hat', 'mouth', 'arm', 'arms', 'ear', 'ears', 'is', 'are']);   // hier beginnt ein neues Ding
function teilsaetze(raw, t) {
  const namen = t.who.map(x => x.name);
  let txt = raw.replace(/[‘’ʼ`´]/g, "'").replace(/\s+/g, ' ');
  if (namen.length > 1) txt = txt.replace(new RegExp(`\\b(?:${namen[0]} and ${namen[1]}|${namen[1]} and ${namen[0]})\\b`, 'gi'), 'They');
  const wer = `(?:he|she|it|they|his|her|their|the pirates?|${namen.join('|')})(?:'s|'ve|'re)?`;
  const teile = txt
    .replace(new RegExp(`,? (?:and|but|because|so) (?=${wer} )`, 'gi'), ' | ')
    .replace(new RegExp(`,? (?:and|but) (?=${NEBEN} )`, 'gi'), ' | ~ ')
    .replace(new RegExp(`, (?=${wer} )`, 'gi'), ' | ')
    .split(/[.!?;|]+/).map(x => x.trim()).filter(x => /[a-z]/i.test(x));
  const out = [];
  for (const x of teile) {
    const vor = out[out.length - 1];
    if (x.startsWith('~')) {
      const m = vor && vor.match(new RegExp(`^(.+?)(?:'s|'ve|'re| ${NEBEN}) `, 'i'));
      out.push(`${m ? m[1] : namen.length > 1 ? 'They' : cap(t.who[0].pron)} ${x.slice(1).trim()}`);
      continue;
    }
    const eig = vor && x.match(/^(?:it is|it's|they are|they're) (?:very )?([a-z]+)(?:,? and ([a-z]+))?$/i);
    const wo = eig && merkmaleIn(vor, namen.length > 1).find(f => MERKMAL[f].noun);
    const adj = eig ? [eig[1], eig[2]].filter(Boolean).map(a => a.toLowerCase()) : [];
    if (wo && adj.every(a => FARBEN.includes(a) || GROESSE.includes(a))) { out[out.length - 1] = mitEigenschaft(vor, MERKMAL[wo].noun, adj); continue; }
    out.push(x);
  }
  return out;
}
// „She has got a parrot“ + yellow → „She has got a yellow parrot“ (Größe vor Farbe, a oder an passend)
function mitEigenschaft(satz, noun, neu) {
  return satz.replace(new RegExp(`(\\b(?:a|an) )?((?:(?:${[...FARBEN, ...GROESSE].join('|')}) )*)${noun}\\b`, 'i'), (_, art, alt) => {
    const adj = [...alt.toLowerCase().trim().split(' ').filter(Boolean), ...neu];
    const wort = [...adj.filter(a => GROESSE.includes(a)), ...adj.filter(a => !GROESSE.includes(a)), noun];
    return (art ? an(wort[0]) + ' ' : '') + wort.join(' ');
  });
}

// Prüft einen einfachen Satz zu genau einem Merkmal und schreibt nach res
function merkmalPruefen(raw, t, lex, res, geklaert) {
  const p = t.who[0], viele = t.who.length > 1, f = t.f, m = MERKMAL[f], has = hatEs(p, f);
  const { s, w } = plain(raw);
  const er = p.pron === 'he';
  const falschHis = s.match(/ (his|her|their) (is|are|has|have) /);
  if (falschHis) {
    const [, b, v] = falschHis, S = b === 'his' ? 'He' : b === 'her' ? 'She' : 'They';
    res.bad.push(`${b} heißt „${b === 'his' ? 'sein' : 'ihr'}“. ${b === 'his' ? 'Er' : 'Sie'} ${v === 'is' ? 'ist' : v === 'are' ? 'sind' : v === 'has' ? 'hat' : 'haben'} = ${S} ${v}`);
    return;
  }
  const falschHes = s.match(/ (he|she) is (hair|eyes?|nose|beard|parrot|hat|hook|(?:left |right )?leg) (is|are) /);
  if (falschHes) { const [, b, d] = falschHes, v = d === 'eyes' ? 'are' : 'is'; res.bad.push(b === 'he' ? `he's heißt „er ist“. sein = his: His ${d} ${v} …` : `she's heißt „sie ist“. ihr = her: Her ${d} ${v} …`); return; }
  // „There is a green parrot on his shoulder.“ ist auch richtig: gleich prüfen wie „He has got a green parrot.“
  const schulter = f === 'parrot' && has && !viele && s.match(new RegExp(` there(?:'s| is) (?!not |no |never )(.+) on ${er ? 'his' : 'her'} (?:left |right )?shoulder `));
  if (schulter) {
    merkmalPruefen(`${er ? 'He' : 'She'} has got ${schulter[1]}.`, t, lex, res, geklaert);
    ['there', 'on', 'shoulder'].forEach(x => geklaert.add(x));
    if (!res.bad.length) res.tips.push(`Stimmt auch. Hier üben wir has got: ${er ? 'He' : 'She'} has got …`);
    return;
  }
  // „His left leg isn't real. It's wooden.“ (WB S. 30) sagt dasselbe wie „He has got a wooden leg.“
  if (f === 'leg' && has && new RegExp(` ${viele ? 'their' : er ? 'his' : 'her'} (left |right )?legs? (is|are) (wooden|not real) `).test(s)) { res.ok.push('wooden', 'leg'); return; }

  // 1. Wer? He, She, They – oder der Name
  const namen = t.who.map(x => x.name.toLowerCase());
  const erst = w[0], beideNamen = viele && s.includes(` ${namen[0]} and ${namen[1]} `) || viele && s.includes(` ${namen[1]} and ${namen[0]} `);
  const einName = namen.some(x => s.includes(` ${x} `)) || / the (pirate|pirates|captain) /.test(s);
  const pers = w.find(x => ['he', 'she', 'it', 'they', 'his', 'her', 'their', 'i', 'you', 'we', 'my', 'your', 'our'].includes(x));
  const gut = viele ? ['they', 'their'] : er ? ['he', 'his'] : ['she', 'her'];
  let werOk = false, zahlFalsch = false;   // zahlFalsch: he statt they (oder umgekehrt) – das Verb passt dann zur falschen Person
  if (pers && !gut.includes(pers) && !beideNamen && !(einName && !viele && !['he', 'she', 'they', 'it'].includes(pers))) {
    if (viele) { res.bad.push('Zwei Personen → They …'); zahlFalsch = true; }
    else if (pers === 'they' || pers === 'their') { res.bad.push(`Nur eine Person → ${er ? 'He' : 'She'} …`); zahlFalsch = true; }
    else if (['he', 'his', 'she', 'her'].includes(pers)) res.bad.push(er ? `${p.name} ist ein Mann → ${pers === 'her' ? 'His' : 'He'}` : `${p.name} ist eine Frau → ${pers === 'his' ? 'Her' : 'She'}`);
    else res.bad.push(`Über wen schreibst du? ${viele ? 'They' : er ? 'He' : 'She'} …`);
    geklaert.add(pers);
  } else if (pers || beideNamen || (einName && !viele)) werOk = true;
  else if (viele && einName) res.bad.push('Es sind zwei Personen → They …');
  else {
    const fast = gut.find(g => erst && erst.length > 1 && near(erst, g));
    res.bad.push(fast ? `Schreib es genau: ${cap(fast)}` : `Wer? Fang mit ${viele ? 'They' : er ? 'He' : 'She'} an.`);
    if (erst) geklaert.add(erst);
  }
  if (werOk) res.ok.push(viele ? 'They' : er ? 'He / His' : 'She / Her');

  // 2. is / has got / hasn't got
  const B = viele ? 'are' : 'is', H = viele ? 'have' : 'has';
  if (m.is) {
    const soll = p.tall ? 'tall' : 'short', gegen = p.tall ? 'short' : 'tall';
    if (/ (has|have) (not )?(got )?/.test(s)) res.bad.push(`groß/klein sein → ${B}: ${viele ? 'They are' : er ? 'He is' : 'She is'} …`);
    else if (viele && / is /.test(s)) { if (!zahlFalsch) res.bad.push('Zwei Personen → are: They are …'); }
    else if (!viele && / are /.test(s)) { if (!zahlFalsch) res.bad.push(`Eine Person → is: ${er ? 'He' : 'She'} is …`); }
    else if (!/ (is|are) /.test(s)) res.bad.push(`Es fehlt ${B}: ${viele ? 'They are' : er ? 'He is' : 'She is'} …`);
    else res.ok.push(B);
    const nicht = / (is|are) not /.test(s);
    if (w.includes(soll) && !nicht) res.ok.push(soll);
    else if (w.includes(gegen) && nicht) res.ok.push('not ' + gegen);
    else if (w.includes(soll) || w.includes(gegen)) res.bad.push(`Schau nochmal auf den Messstab: groß oder klein?`);
    else if (w.includes(p.tall ? 'big' : 'small')) res.bad.push(p.tall ? 'Eine große Person ist tall. (big passt zu Tieren und Dingen.)' : 'Eine kleine Person ist short. (small passt zu Tieren und Dingen.)');
    else if (w.includes('long')) res.bad.push('long sagt man zu Haaren – eine große Person ist tall.');
    else {
      const fast = w.find(x => near(x, soll));
      if (fast) { res.bad.push(`Schreib es genau: ${soll}`); geklaert.add(fast); }
      else res.bad.push('Wie groß? tall oder short');
    }
    return;
  }

  const nomen = m.noun;
  const nomenDa = s.includes(` ${nomen} `) || (viele && m.art && s.includes(` ${nomen}s `));
  const besitzSatz = !viele ? s.match(/ (his|her) (hair|eyes|nose|beard|parrot|hat) (is|are) /) : s.match(/ (their) (hair|eyes|nose|beard|parrot|hat) (is|are) /);
  const gotPos = / (has|have) got /.test(s), gotNeg = / (has|have) not got /.test(s);
  const aux = (s.match(/ (has|have) (not )?got /) || [])[1];
  if (besitzSatz && has) {
    const mehr = besitzSatz[2] === 'eyes';
    if (mehr !== (besitzSatz[3] === 'are')) res.bad.push(mehr ? 'eyes ist Mehrzahl → are' : `${besitzSatz[2]} → is`);
    else res.ok.push(besitzSatz[3]);
  } else if (gotPos || gotNeg) {
    if (aux !== H && !zahlFalsch) res.bad.push(viele ? `Zwei Personen (they) → ${has ? 'have got, nicht has' : "haven't got, nicht hasn't"}` : `he / she / it → ${has ? 'has got, nicht have' : "hasn't got, nicht haven't"}`);
    if (gotPos && !has && / got not /.test(s)) res.bad.push(`not kommt vor got: ${H} not got = ${H}n't got`);
    else if (gotPos && !has && !/ got no /.test(s)) res.bad.push(`Das ✗ heißt: ${viele ? 'Das haben sie' : er ? 'Das hat er' : 'Das hat sie'} nicht → ${H}n't got`);
    else if ((gotNeg || / got (not|no) /.test(s)) && has) res.bad.push(`Schau nochmal: ${viele ? 'Das haben sie' : er ? 'Das hat er' : 'Das hat sie'} → ${H} got`);
    else if (aux === H) res.ok.push(has ? `${H} got` : / got no /.test(s) ? `${H} got no` : `${H}n't got`);
  } else if (/ (does|do) not have /.test(s)) {
    const passt = viele ? / do not have /.test(s) : / does not have /.test(s);
    if (has) res.bad.push(`Schau nochmal: ${viele ? 'Das haben sie' : er ? 'Das hat er' : 'Das hat sie'} → ${H} got`);
    else if (!passt) res.bad.push(`Im Buch heißt es: ${H}n't got`);
    else { res.ok.push('Verneinung'); res.tips.push(`Stimmt auch. Im Buch heißt es ${H}n't got.`); }
  } else if (new RegExp(` ${H} not `).test(s)) res.bad.push(`Es fehlt got: ${H}n't got`);
  else if (new RegExp(` ${H} `).test(s)) {
    if (has) { res.ok.push(H); res.tips.push(`Stimmt auch. Im Buch heißt es ${H} got.`); }
    else res.bad.push(`Das ✗ heißt: ${viele ? 'Das haben sie' : er ? 'Das hat er' : 'Das hat sie'} nicht → ${H}n't got`);
  } else if (/ (has|have) /.test(s)) res.bad.push(viele ? 'Zwei Personen (they) → have got' : 'he / she / it → has got, nicht have');
  else if (/ (is|are) (not )?/.test(s)) res.bad.push(`haben → ${H} ${has ? '' : 'not '}got: ${viele ? 'They' : er ? 'He' : 'She'} ${has ? H + ' got' : H + "n't got"} …`.replace(` → ${H} not got`, ` → ${H}n't got`));
  else {
    const fastGot = w.find(x => ['has', 'have', "hasn't", "haven't", 'got'].some(z => near(x, z)));
    if (fastGot) { geklaert.add(fastGot); res.bad.push(`Schreib es genau: ${has ? H + ' got' : H + "n't got"}`); }
    else res.bad.push(`Es fehlt ${has ? H + ' got' : H + "n't got"}.`);
  }

  // 3. Das Merkmal selbst
  if (nomenDa) res.ok.push(nomen);
  else {
    const fehl = m.falsch && w.find(x => m.falsch[x]);
    const teile = nomen.split(' ');
    if (fehl) { res.bad.push(m.falsch[fehl]); geklaert.add(fehl); }
    else if (f === 'leg' && w.includes('leg')) {
      const fast = w.find(x => near(x, 'wooden'));
      if (fast) geklaert.add(fast);
      res.bad.push(fast ? 'Schreib es genau: wooden leg' : 'Holzbein → wooden leg (zwei Wörter)');
    } else {
      const fast = teile.flatMap(z => w.filter(x => near(x, z)));
      const anderes = Object.values(MERKMAL).find(x => x.noun && x.noun !== nomen && s.includes(` ${x.noun} `));
      if (fast.length) { fast.forEach(x => geklaert.add(x)); res.bad.push(`Schreib es genau: ${nomen}`); }
      else if (anderes) res.bad.push(`Es geht um: ${m.de}. Schau nochmal aufs Bild.`);
      else {
        if (lex) w.filter(x => !kennt(x, lex)).forEach(x => geklaert.add(x));   // das unbekannte Wort war wohl der Versuch
        res.bad.push(`${m.de} – wie heißt das auf Englisch?`);
      }
    }
  }

  // 4. Eigenschaften: Länge und Farbe
  const soll = has ? adjektive(p, f) : [];
  const nPos = w.indexOf(nomen.split(' ').pop());
  // „green hair and black eyes“: Zu eyes gehört nur, was zwischen dem Wort davor und eyes steht
  const eigen = x => FARBEN.includes(x) || GROESSE.includes(x);
  let ab = nPos;
  while (ab > 0 && !DAVOR.has(w[ab - 1]) && !(['and', 'or', 'but'].includes(w[ab - 1]) && !eigen(w[ab - 2]))) ab--;
  const beimWort = besitzSatz || !nomenDa ? w : w.slice(ab, nPos);
  let hinten = false;
  for (const a of soll) {
    if (beimWort.includes(a)) { res.ok.push(a); continue; }
    if (w.lastIndexOf(a) > nPos && nPos >= 0 && !w.slice(nPos + 1, w.lastIndexOf(a)).some(x => DAVOR.has(x))) { hinten = true; continue; }
    const fast = w.find(x => near(x, a) && !(lex && kennt(x, lex)));
    if (fast) { geklaert.add(fast); res.bad.push(`Schreib es genau: ${a}`); continue; }
    if (FARBEN.includes(a)) res.bad.push(w.some(x => FARBEN.includes(x)) ? 'Die Farbe stimmt nicht – schau nochmal genau.' : 'Welche Farbe? Schreib sie dazu.');
    else if (f === 'hair') res.bad.push(w.includes(a === 'long' ? 'short' : 'long') ? 'Lang oder kurz? Schau nochmal genau.' : 'Lang oder kurz? Schreib es dazu: long / short');
    else res.bad.push(w.includes(a === 'big' ? 'small' : 'big') ? 'Groß oder klein? Schau nochmal genau.' : 'Wie ist die Nase? big oder small');
  }
  // Farbe und Länge stehen im Englischen vor dem Hauptwort (nur im Satz mit got / has)
  if (hinten) res.bad.push(`Das gehört vor das Wort: ${soll.join(' ')} ${nomen}`);
  else if (!besitzSatz && nomenDa && soll.length === 2 && soll.every(a => beimWort.includes(a)) && beimWort.indexOf(soll[1]) < beimWort.indexOf(soll[0])) res.tips.push(`Besser zuerst die Länge, dann die Farbe: ${soll.join(' ')} ${nomen}`);

  // 5. a / an
  if (!besitzSatz && nomenDa) {
    const got = Math.max(w.lastIndexOf('got', nPos), w.lastIndexOf('have', nPos), w.lastIndexOf('has', nPos));
    const davor = w.slice(got + 1, nPos);
    const art = davor.find(x => x === 'a' || x === 'an');
    const mehrzahl = viele && s.includes(` ${nomen}s `);
    if (!m.art && art) res.bad.push(`Vor ${nomen} kommt kein ${art}.`);
    else if (m.art && !mehrzahl && !art && !davor.some(x => ['no', 'one', 'the', 'his', 'her', 'my'].includes(x))) res.bad.push(`Es fehlt a: ${phrase(p, f)}`);
    else if (m.art && art) {
      const danach = davor[davor.indexOf(art) + 1] || nomen.split(' ')[0];
      if (art !== an(danach)) res.bad.push(`Hier heißt es ${an(danach)}: ${an(danach)} ${danach}`);
    }
  }
}
function personHilfe(t) {
  const p = t.who[0], viele = t.who.length > 1, has = hatEs(p, t.f);
  const S = viele ? 'They' : cap(p.pron);
  if (t.f === 'tall') return `${S} ${viele ? 'are' : 'is'} <i>groß / klein</i>.`;
  const a = MERKMAL[t.f].art ? 'a ' : '';
  const wie = t.f === 'hair' ? '<i>Länge</i> <i>Farbe</i> ' : t.f === 'nose' ? '<i>groß / klein</i> ' : has && adjektive(p, t.f).length ? '<i>Farbe</i> ' : '';
  return `${S} ${viele ? (has ? 'have got' : "haven't got") : (has ? 'has got' : "hasn't got")} ${a}${wie}<i>${MERKMAL[t.f].de}</i>.`;
}

// ================================================================
// Hören und Lesen mit denselben Personen
// ================================================================
function satz(p, f) { return personSaetze({ who: [p], f })[0]; }
// „Welcher Pirat ist es?“ – drei Sätze, vier Bilder. Jedes falsche Bild weicht in genau einem gehörten Merkmal ab.
function hoerAufgabe() {
  const p = personMitExtras();
  const kann = EXTRA.filter(f => f !== 'beard' || p.pron === 'he');
  const plus = kann.filter(f => p[f]), minus = kann.filter(f => !p[f]);
  const drei = shuffle([pick(['hair', 'eyes', 'tall']), pick(plus), pick(minus)]);
  const falsch = drei.map(f => {
    const q = { ...p, hair: { ...p.hair } };
    if (f === 'tall') q.tall = !p.tall;
    else if (f === 'hair') { if (chance(0.5)) q.hair.len = p.hair.len === 'long' ? 'short' : 'long'; else q.hair.col = pick(HAAR.filter(c => c !== p.hair.col)); }
    else if (f === 'eyes') q.eyes = pick(AUGE.filter(c => c !== p.eyes));
    else if (f === 'beard') q.beard = p.beard ? null : p.hair.col;
    else if (f === 'parrot') q.parrot = p.parrot ? null : pick(['red', 'blue', 'green', 'yellow']);
    else if (f === 'hat') q.hat = p.hat ? null : pick(['red', 'blue', 'green']);
    else q[f] = !p[f];
    return q;
  });
  const bilder = shuffle([p, ...falsch]);
  return { bilder, richtig: bilder.indexOf(p), saetze: [`This is ${p.name}.`, ...drei.map(f => satz(p, f))] };
}
// „True or false?“ – ein Satz zu einem Bild; stimmt er nicht, steht der richtige Satz in der Rückmeldung
function leseAufgabe(p) {
  const kann = EXTRA.filter(f => f !== 'beard' || p.pron === 'he');
  const f = pick(['tall', 'hair', 'eyes', ...kann]);
  const wahr = chance(0.5);
  const richtig = satz(p, f);
  if (wahr) return { who: [p], f, satz: richtig, wahr, richtig };
  const q = { ...p, hair: { ...p.hair } };
  if (f === 'tall') q.tall = !p.tall;
  else if (f === 'hair') { if (chance(0.5)) q.hair.len = p.hair.len === 'long' ? 'short' : 'long'; else q.hair.col = pick(HAAR.filter(c => c !== p.hair.col)); }
  else if (f === 'eyes') q.eyes = pick(AUGE.filter(c => c !== p.eyes));
  else q[f] = p[f] ? (typeof p[f] === 'string' && chance(0.4) ? pick(BUNT.slice(0, 4).filter(c => c !== p[f])) : null) : f === 'hook' || f === 'leg' ? true : pick(['red', 'blue', 'green']);
  return { who: [p], f, satz: satz(q, f), wahr, richtig };
}

// ================================================================
// Meine Woche
// ================================================================
const TAGE = [['Montag', 'Monday'], ['Dienstag', 'Tuesday'], ['Mittwoch', 'Wednesday'], ['Donnerstag', 'Thursday'], ['Freitag', 'Friday'], ['Samstag', 'Saturday'], ['Sonntag', 'Sunday']];
const ZEITEN = [['am Morgen', 'morning', '🌅'], ['am Nachmittag', 'afternoon', '☀️'], ['am Abend', 'evening', '🌇'], ['in der Nacht', 'night', '🌙']];
// en: so steht es nach I · verb: Anfang der Tätigkeit · auch: ebenfalls richtig · gef: passende Gefühle · zeit/tag: nur dann sinnvoll
const TUN = [
  { de: 'Fußball spielen', en: 'play football', icon: '⚽', gef: ['hot', 'happy', 'tired', 'excited'], zeit: ['afternoon', 'evening'] },
  { de: 'ein Buch lesen', en: 'read a book', icon: '📖', auch: ['read books', 'read my book'], gef: ['happy', 'tired', 'excited', 'bored'], zeit: ['afternoon', 'evening'] },
  { de: 'mein Zimmer putzen', en: 'clean my room', icon: '🧹', gef: ['bored', 'tired', 'angry', 'proud'], zeit: ['morning', 'afternoon'] },
  { de: 'meine Freunde treffen', en: 'meet my friends', icon: '👫', auch: ['meet friends', 'meet my friend'], gef: ['happy', 'excited'], zeit: ['afternoon', 'evening'] },
  { de: 'meiner Mama helfen', en: 'help my mum', icon: '🧺', gef: ['happy', 'proud', 'tired'], zeit: ['morning', 'afternoon', 'evening'] },
  { de: 'in die Schule gehen', en: 'go to school', icon: '🏫', gef: ['tired', 'happy', 'nervous', 'cold'], zeit: ['morning'], tag: [0, 1, 2, 3, 4] },
  { de: 'in den Zoo gehen', en: 'go to the zoo', icon: '🦁', gef: ['excited', 'happy'], zeit: ['morning', 'afternoon'], tag: [5, 6] },
  { de: 'die Katze füttern', en: 'feed the cat', icon: '🐱', auch: ['feed my cat', 'feed our cat'], gef: ['happy', 'tired'], zeit: ['morning', 'evening'] },
  { de: 'singen', en: 'sing', icon: '🎤', gef: ['happy', 'nervous', 'excited', 'proud'], zeit: ['morning', 'afternoon', 'evening'] },
  { de: 'einen Apfel essen', en: 'eat an apple', icon: '🍎', auch: ['eat my apple', 'eat apples'], gef: ['hungry', 'happy'], zeit: ['morning', 'afternoon'] },
  { de: 'schlafen gehen', en: 'go to sleep', icon: '🛏️', auch: ['go to bed'], gef: ['tired'], zeit: ['evening', 'night'] }
];
const GEFUEHL = {
  hot: ['heiß', '🥵'], cold: ['kalt', '🥶'], happy: ['glücklich', '😊'], sad: ['traurig', '😢'], angry: ['wütend', '😠'], tired: ['müde', '🥱'],
  hungry: ['hungrig', '😋'], bored: ['gelangweilt', '😒'], excited: ['aufgeregt', '🤩'], nervous: ['nervös', '😬'], proud: ['stolz', '🏆'], scared: ['ängstlich', '😨']
};
// Gleichbedeutend: angry und mad heißen beide wütend
const AUCH = { angry: ['mad'] };
// Wörter, die in diesen Aufgaben vorkommen: richtig geschrieben, auch wenn sie (noch) auf keiner Karte stehen
const EIGEN = new Set([
  ...TAGE.map(x => x[1]), ...ZEITEN.map(x => x[1]), 'lunchtime', ...Object.keys(GEFUEHL), 'mad',
  ...TUN.flatMap(a => [a.en, ...(a.auch || [])]), ...FARBEN, ...HAAR, ...AUGE, ...Object.values(MERKMAL).map(m => m.noun || ''),
  ...NAMEN.he, ...NAMEN.she, 'tall short long big small has have got does do not is are am he she they his her their i a an on and but or this very',
  'always also often usually sometimes then still really so too feel because with at home left right wooden real'
].join(' ').toLowerCase().split(/\s+/).filter(Boolean));
const kennt = (x, lex) => EIGEN.has(x) || lex.has(x) || lex.has(x.replace(/'s$/, '')) || EIGEN.has(x.replace(/'s$/, ''));

function wocheMake(n) {
  const tage = shuffle([0, 1, 2, 3, 4, 5, 6]);
  const out = [];
  const tun = shuffle(TUN);
  for (const a of tun) {
    if (out.length >= n) break;
    const i = tage.findIndex(d => !a.tag || a.tag.includes(d));
    if (i < 0) continue;
    const [tag] = tage.splice(i, 1), zeit = pick(a.zeit);
    out.push({ tag, zeit: ZEITEN.findIndex(z => z[1] === zeit), tun: TUN.indexOf(a), gef: pick(a.gef) });
    if (!tage.length) break;
  }
  return out;
}
function wocheTeile(t) {
  const a = TUN[t.tun], g = GEFUEHL[t.gef];
  return { tag: TAGE[t.tag][0], zeit: ZEITEN[t.zeit][0], zeitIcon: ZEITEN[t.zeit][2], tun: a.de, tunIcon: a.icon, gef: g[0], gefIcon: g[1] };
}
function wocheSaetze(t) {
  const kopf = `On ${TAGE[t.tag][1]} ${ZEITEN[t.zeit][1]} I ${TUN[t.tun].en}`;
  return [`${kopf}. I am ${t.gef}.`, `${kopf} and I'm ${t.gef}.`];
}
function wocheHilfe() { return 'On <i>Wochentag</i> <i>Tageszeit</i> I <i>was du machst</i>. I am <i>Gefühl</i>.'; }

function wocheCheck(text, t, lex) {
  const raw = String(text || '').trim().replace(/[‘’ʼ`´]/g, "'");
  const res = { ok: [], bad: [], form: [], tips: [] };
  if (raw.split(/\s+/).length < 4) { res.bad.push('Schreib ganze Sätze: was du machst und wie du dich fühlst.'); return note(res); }
  const { s, w, apo } = plain(raw);
  const geklaert = new Set();
  const tag = TAGE[t.tag][1], tagK = tag.toLowerCase(), zeit = ZEITEN[t.zeit][1], a = TUN[t.tun], g = t.gef;
  const alleTage = TAGE.map(x => x[1].toLowerCase());

  // 1. On Monday
  const da = w.find(x => alleTage.includes(x) || alleTage.includes(x.replace(/s$/, '')));
  if (!da) {
    const fast = w.find(x => near(x, tagK));
    if (fast) { geklaert.add(fast); res.bad.push(`Schreib es genau: ${tag}`); }
    else res.bad.push(`Welcher Tag? ${TAGE[t.tag][0]} – auf Englisch: On …`);
  } else if (da.replace(/s$/, '') !== tagK) res.bad.push(`Schau nochmal auf den Tag: ${TAGE[t.tag][0]}.`);
  else {
    const vor = w[w.indexOf(da) - 1];
    if (vor === 'on' || (vor === zeit)) res.ok.push('On ' + tag);
    else if (vor === 'in' || vor === 'at' || vor === 'am') res.bad.push(`Vor Wochentagen steht on: On ${tag} …`);
    else res.bad.push(vor === 'the' ? `Ohne the: On ${tag} …` : `Es fehlt on: On ${tag} …`);
    const gross = raw.match(new RegExp(tagK, 'i'));
    if (gross && gross[0][0] !== tag[0]) res.form.push(`Wochentage immer groß: ${tag}`);
  }
  // 2. evening
  if (w.includes(zeit)) res.ok.push(zeit);
  else {
    const andere = ZEITEN.map(z => z[1]).concat('lunchtime').find(z => w.includes(z));
    const fast = w.find(x => near(x, zeit));
    if (fast) { geklaert.add(fast); res.bad.push(`Schreib es genau: ${zeit}`); }
    else res.bad.push(andere ? `Schau nochmal auf die Tageszeit: ${ZEITEN[t.zeit][0]}.` : `Es fehlt die Tageszeit: ${ZEITEN[t.zeit][0]}.`);
  }
  // 3. I play football
  const formen = [a.en, ...(a.auch || [])];
  const verb = a.en.split(' ')[0];
  const s1 = s.replace(/ i (always|also|often|usually|sometimes|then|still|really) /g, ' i ');   // I always play football.
  if (formen.some(x => s1.includes(` i ${x} `))) res.ok.push('I ' + formen.find(x => s1.includes(` i ${x} `)));
  else if (new RegExp(` ${verb} i `).test(s)) res.bad.push(`Zuerst I, dann das Verb: I ${a.en}`);
  else if (new RegExp(` i (am |is )?${verb}(s|ing|es)? `).test(s) && !s.includes(` i ${verb} `)) {
    w.filter(x => x.startsWith(verb)).forEach(x => geklaert.add(x));
    res.bad.push(`Nur das Verb, ohne am, -s und -ing: I ${verb} …`);
  }
  else if (!s.includes(' i ')) res.bad.push(`Wer macht das? I ${verb} …`);
  else {
    const rest = a.en.split(' ').filter(x => !['a', 'an', 'the', 'to', 'my'].includes(x));
    const fehlt = rest.filter(x => !w.includes(x));
    const fast = fehlt.map(z => [z, w.find(x => near(x, z) && !(lex && kennt(x, lex)))]).filter(x => x[1]);
    if (fast.length) { fast.forEach(x => geklaert.add(x[1])); res.bad.push(`Schreib es genau: ${fast.map(x => x[0]).join(', ')}`); }
    else if (!fehlt.length) res.bad.push(`Fast: I ${a.en}`);
    else res.bad.push(`${cap(a.de)} – wie heißt das auf Englisch?`);
  }
  // 4. I am hot
  const gleich = [g, ...(AUCH[g] || [])];
  const gDa = gleich.find(x => w.includes(x));
  if (gDa) {
    if (new RegExp(` i (am|feel) (very |so |really |also |always |too )*${gDa} `).test(s)) res.ok.push(`I am ${gDa}`);
    else if (new RegExp(` (and|because|i|football|book|school|room) (very |so )*${gDa} `).test(s) && !/ i am /.test(s)) res.bad.push(`Es fehlt am: I am ${gDa}.`);
    else if (/ i (have|has) /.test(s)) res.bad.push(`Gefühle mit am: I am ${gDa}.`);
    else res.bad.push(`So geht der zweite Satz: I am ${gDa}.`);
  } else {
    const andere = Object.keys(GEFUEHL).find(x => w.includes(x));
    const fast = w.find(x => near(x, g) && !(lex && kennt(x, lex)));
    if (fast) { geklaert.add(fast); res.bad.push(`Schreib es genau: ${g}`); }
    else res.bad.push(andere ? `Schau nochmal auf das Gefühl: ${GEFUEHL[g][0]}.` : `Wie fühlst du dich? ${GEFUEHL[g][0]} – I am …`);
  }

  apo.forEach(x => res.bad.push(`Mit Apostroph: ${x}`));
  if (lex) {
    const fremd = [...new Set(w)].filter(x => !geklaert.has(x) && !kennt(x, lex));
    if (fremd.length) res.bad.push(`Schreibweise prüfen: ${fremd.map(x => `„${x}“`).join(', ')}`);
  }
  // Form: I groß, jeder Satz groß und mit Punkt, zwei Sätze nicht ohne Punkt aneinander
  if (/(^|[^A-Za-z'])i(?=\s|')/.test(raw)) res.form.push('I (ich) immer groß.');
  const saetze = (raw.match(/[^.!?]+[.!?]*/g) || []).map(x => x.trim()).filter(x => /[a-z]/i.test(x));
  if (saetze.some(x => x[0] !== x[0].toUpperCase())) res.form.push('Jeden Satzanfang groß schreiben.');
  if (!/[.!]$/.test(raw)) res.form.push('Am Ende fehlt der Punkt.');
  if (saetze.length === 1 && gDa && (s.match(/ i /g) || []).length >= 2 && !/ (and|because|but|so) (then )?i /.test(s) && !/,\s*I/.test(raw)) res.form.push('Zwei Sätze: Dazwischen kommt ein Punkt.');
  return note(res);
}

return {
  person: { make: personMake, runde: personRunde, paar: paarRunde, check: personCheck, saetze: personSaetze, hilfe: personHilfe, wer: werHTML, hat: t => hatEs(t.who[0], t.f), neu: personMitExtras },
  woche: { make: wocheMake, check: wocheCheck, saetze: wocheSaetze, hilfe: wocheHilfe, teile: wocheTeile },
  hoeren: hoerAufgabe, lesen: leseAufgabe,
  MERKMAL, TUN, GEFUEHL, TAGE, ZEITEN
};
})();
