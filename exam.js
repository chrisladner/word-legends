/*
  Word Legends – Schularbeit
  ---------------------------------------------------------------
  Bis zum Datum ist die App im Schularbeits-Modus: Die Startseite zeigt Ziel-Karte und Mission des Tages, alle
  genannten Units zählen gleich, neue Karten kommen bis neuBis dazu, danach wird nur noch gefestigt.
  Nach dem Datum läuft die App normal weiter. Die Teile (parts) entsprechen dem Zettel der Lehrerin.
  Der Termin gilt als „von Mama/Papa“: Er geht jedem eigenen Testdatum vor und ist in der App gesperrt.

  Felder:
    id, date, title   Kennung, Tag und Name der Schularbeit
    eingetragen       Tag, an dem der Termin eingetragen wurde (setzt /stoff) – ab da rechnet der Lagebericht den Plan
    units, topics     Vokabeln ganzer Units, Grammatik-Themen einzeln (ein Thema darf aus einer älteren Unit sein).
                      Die Reihenfolge der Themen ist die Reihenfolge, in der sie neu dazukommen
    neuBis            letzter Tag mit neuen Karten
    neuMax            höchstens so viele neue Karten am Tag: v Vokabeln, g Grammatik
    wdhMax            höchstens so viele Wiederholungen am Tag
    tage              eigene Grenzen für einzelne Tage: { wdh, v, g }
    frueh             Wörter, die ein Schreibauftrag früh braucht (Anfang der id) – kommen früher dran
    hilft             alte Karten, die beim Schreiben helfen (Anfang der id) – nur sie kommen neben dem Stoff noch dran
    frei              geplante freie Tage mit dem Satz für die Startseite – zählen nie als verpasst
    leicht            Tage, an denen kein Auftrag von früher nachrutscht
    gruss             Satz über der Mission an einem bestimmten Tag, bis geübt wurde
    landgang          so viele freie Tage darf sich das Kind selbst aussuchen (die Serie läuft weiter)
    ziellinie         ab so viel Prozent ist ein Balken „bereit“
    balken            die Balken der Ziel-Karte: units oder gram, wahlweise mit eigener linie. auftraege: steht als Zeile
                      darunter und zählt weder für die Prozent noch für BEREIT (Abhaken ist kein Können)
    auftraege         was neben der App dran ist: id (nie ändern), ab = Tag, art, titel, was = Schritte, min = Minuten.
                      statt: ersetzt an diesem Tag die Runde · vor: bleibt dran, bis er erledigt ist, längstens bis zum
                      Tag bis (danach ist die Runde wieder dran) · nach: erst am Tag nach diesem Auftrag. Was vor dem
                      Auftrag mit statt offen blieb, verfällt mit ihm
    probe             Aufbau der Generalprobe in der App
    parts             die Punkte am Zettel (id nie für etwas anderes wiederverwenden, Häkchen hängen daran)
    model             Vorlage für den Text „ich & mein Klassenzimmer“ (seit der ersten Schularbeit)
*/
window.EXAM = {
  id: 'sa-2027-01-14',
  date: '2027-01-14',
  eingetragen: '2026-12-31',
  title: 'Englisch-Schularbeit',
  units: ['u3', 'u4'],
  topics: ['havegot', 'wann', 'havegotq', 'plural', 'tobe', 'tobeneg', 'tobeq', 'short'],
  neuBis: '2027-01-07',
  neuMax: { v: 18, g: 12 },
  wdhMax: 45,
  tage: {
    '2026-12-30': { wdh: 15, v: 6, g: 6 },   // falls die neue Version schon am Vorabend aufgeht
    '2026-12-31': { wdh: 15, v: 6, g: 6 },
    '2027-01-01': { wdh: 25, v: 8, g: 6 },
    '2027-01-10': { wdh: 60 },   // nach dem Tag ohne Runde: drei Tage etwas mehr, ab hier kommt nichts Neues mehr
    '2027-01-11': { wdh: 60 },
    '2027-01-12': { wdh: 60 },
    '2027-01-13': { v: 0, g: 0 }
  },
  frueh: ['u4d-', 'u4-morning', 'u4-lunchtime', 'u4-afternoon', 'u4-evening', 'u4-night', 'u4-hot', 'u4-cold', 'u4-sad', 'u4-angry', 'u4-excited', 'u4-bored', 'u4-hungry', 'u4-nervous', 'u4-proud', 'u4-football', 'u4-because', 'u4-friend', 'u4-room', 'u4-help', 'u4-still', 'u3-very', 'u3-tired', 'u3-scared', 'u3-goodidea', 'u3-yourturn', 'u3-teeth', 'u3-tall', 'u3-shoulder'],
  hilft: ['u1c-', 'u1k-', 'u1b-tshirt', 'u2-happy', 'u2-big', 'u2-small', 'u2-parrot'],   // Farben, Kleidung · happy, big, small stehen auch in den Word Files
  frei: { '2027-01-01': 'Frohes neues Jahr! Morgen geht es weiter, nachholen musst du nichts.' },
  leicht: ['2027-01-06'],
  gruss: { '2026-12-30': 'Neues Ziel: Unit 3 und 4. Heute reicht eine kurze Runde.', '2026-12-31': 'Neues Ziel: Unit 3 und 4. Heute reicht eine kurze Runde, dann wird gefeiert.' },
  landgang: 1,
  ziellinie: 90,
  balken: [
    { id: 'u3', titel: 'Wörter Unit 3', units: ['u3'] },
    { id: 'u4', titel: 'Wörter Unit 4', units: ['u4'] },
    { id: 'gram', titel: 'Grammatik', gram: true },
    { id: 'auftraege', titel: 'Aufträge', auftraege: true }
  ],
  auftraege: [
    { id: 'a2-digi3', ab: '2027-01-02', art: 'digi', titel: 'digi4school Unit 3', min: 10, was: [
      'Öffne digi4school: „My personal Learning Track“, Unit 3.',
      'Lies zuerst die Fragen, dann hör zu. Danach kommt Reading.',
      'Nach 10 Minuten ist Schluss, auch wenn noch etwas übrig ist.'] },
    { id: 'a2-blatt1', ab: '2027-01-03', art: 'blatt', titel: 'Blatt 1: Captain Molly', min: 10, was: [
      'Leg den Bauplan daneben und schreib den Text zur Mind-Map, 40 bis 50 Wörter.',
      'Streich in der Mind-Map durch, was schon im Text steht.',
      'Geh die Checkliste durch und bessere selbst aus.',
      'Blatt in die Mappe. Mama oder Papa machen ein Foto.'] },
    { id: 'a2-laut3', ab: '2027-01-04', art: 'laut', titel: 'Unit 3 laut lesen', min: 5, was: [
      'Nimm das Workbook, Seite 29 und 30.',
      'Lies die Wörter einmal, die Sätze zweimal laut. Beim zweiten Mal mit Piratenstimme.',
      'Such dir den schwersten Satz und sag ihn, ohne hinzuschauen.'] },
    { id: 'a2-blatt2', ab: '2027-01-05', art: 'blatt', titel: 'Blatt 2: Meine Woche', min: 10, was: [
      'Such dir vier Tage aus deiner echten Woche aus. Die Wörter dafür stehen am Bauplan.',
      'Schreib zu jedem Tag: wann, was, Gefühl. So wie: On Monday evening I play football. I am hot.',
      'Kontrolliere: On davor, Tag groß, Punkt am Ende.'] },
    { id: 'a2-laut4', ab: '2027-01-07', art: 'laut', titel: 'Unit 4 laut lesen', min: 5, was: [
      'Nimm das Workbook, Seite 38 und 39.',
      'Lies die Wörter einmal, die Sätze zweimal laut. Die Gefühle so, wie sie klingen: angry wütend, tired müde.',
      'Buch zu! Sag drei Sätze über deine Woche, so wie auf Blatt 2: On … I …. I am ….'] },
    { id: 'a2-digi4', ab: '2027-01-08', art: 'digi', titel: 'digi4school Unit 4', min: 10, was: [
      'Öffne digi4school: „My personal Learning Track“, Unit 4.',
      'Zuerst Listening, dann Reading. Schwere Stellen darfst du zweimal hören.',
      'Nach 10 Minuten ist Schluss, auch wenn noch etwas übrig ist.'] },
    { id: 'a2-probe', ab: '2027-01-09', art: 'probe', titel: 'Probe-Schularbeit', min: 45, statt: true, vor: true, bis: '2027-01-10', was: [
      'Auf dem Tisch: Angabe, Stift, Uhr. Handy und Buch bleiben draußen.',
      'Zuerst hörst du vier kurze Texte, dann arbeitest du allein.',
      'Hängst du fest? Lass Platz, mach weiter, komm später zurück.',
      'Lies am Schluss alles noch einmal. Was heute wackelt, holst du dir morgen.'] },
    { id: 'a2-besser', ab: '2027-01-10', art: 'probe', titel: 'Probe verbessern', min: 10, vor: true, bis: '2027-01-11', nach: 'a2-probe', was: [
      'Nimm einen anderen Stift und bessere jede markierte Stelle selbst aus, zuerst ohne Buch.',
      'Schreib nur den richtigen Satz neu, nicht den ganzen Text.',
      'Sag bei jeder Stelle, worauf du nächstes Mal schaust.'] },
    { id: 'a2-revanche', ab: '2027-01-11', art: 'blatt', titel: 'Revanche', min: 10, was: [
      'Auf dem Blatt sind nur die Aufgaben angekreuzt, die in der Probe gewackelt haben.',
      'Mach genau die, ohne Buch. Der Rest ist Zugabe.',
      'Nichts angekreuzt? Dann hat alles gesessen, und du bist fertig. Keine Probe geschrieben? Such dir zwei Aufgaben aus.'] },
    { id: 'a2-blatt3', ab: '2027-01-12', art: 'blatt', titel: 'Blatt 3: Dein zweiter Text', min: 10, was: [
      'Nimm die Textart, die in der Probe nicht dran war: 3 A „Bill and Polly“ oder 3 B „Eine Woche nach Plan“. Keine Probe geschrieben? Such dir eine aus.',
      'Bauplan zu! Schreib dir zuerst Stichwörter aus dem Kopf auf, dann den Text, 40 bis 50 Wörter.',
      'Geh die Checkliste durch und bessere selbst aus.'] },
    { id: 'a2-abend', ab: '2027-01-13', art: 'laut', titel: 'Letzter Abend', min: 5, was: [
      'Lies im Workbook die Sätze noch einmal laut: Seite 38 und 39, wenn du magst auch 29 und 30.',
      'Heute fragt dich niemand ab. Pack dein Federpennal ein.',
      'Buch zu und früh ins Bett. Im Schlaf übt dein Kopf weiter.'] }
  ],
  probe: { vocab: 14, gram: [['havegot', 3], ['havegotq', 2], ['plural', 2], ['tobe', 1], ['tobeneg', 2], ['tobeq', 2], ['short', 3], ['wann', 2]], write: ['person', 'person', 'week', 'week'] },
  parts: [
    { id: 'z2-v3', area: 'Vocabulary', label: 'Wörter und Word File Unit 3', kind: 'vocab', unit: 'u3', ref: 'WB S. 29, 30' },
    { id: 'z2-v4', area: 'Vocabulary', label: 'Wörter und Word File Unit 4', kind: 'vocab', unit: 'u4', ref: 'WB S. 38, 39' },
    { id: 'z2-havegot', area: 'Grammar', label: 'have got / has got, haven’t got / hasn’t got', kind: 'gram', topic: 'havegot', ref: 'S.B. S. 27' },
    { id: 'z2-havegotq', area: 'Grammar', label: 'Have you got …? Has he got …?', kind: 'gram', topic: 'havegotq', ref: 'S.B. S. 27' },
    { id: 'z2-plural', area: 'Grammar', label: 'Plural: regular und irregular', kind: 'gram', topic: 'plural', ref: 'S.B. S. 15, 27' },
    { id: 'z2-tobe', area: 'Grammar', label: 'to be: am, is, are', kind: 'gram', topic: 'tobe', ref: 'S.B. S. 20' },
    { id: 'z2-tobeneg', area: 'Grammar', label: 'to be + not: ’m not, isn’t, aren’t', kind: 'gram', topic: 'tobeneg', ref: 'S.B. S. 20, 36' },
    { id: 'z2-tobeq', area: 'Grammar', label: 'Fragen: Am I …? Are …? Is …?', kind: 'gram', topic: 'tobeq', ref: 'S.B. S. 36' },
    { id: 'z2-short', area: 'Grammar', label: 'Short answers: No, I’m not.', kind: 'gram', topic: 'short', ref: 'S.B. S. 36' },
    { id: 'z2-wann', area: 'Writing', label: 'Satzbau: On Monday evening I play …', kind: 'gram', topic: 'wann', ref: 'Zettel, Beispiel' },
    { id: 'z2-person', area: 'Writing', label: 'Eine Person oder zwei beschreiben', kind: 'write', task: 'person', ref: 'S.B. S. 27, Üb. 13' },
    { id: 'z2-week', area: 'Writing', label: 'Wochentage, Tageszeiten, Aktivitäten, Gefühle', kind: 'write', task: 'week', ref: 'S.B. S. 36, Üb. 15' }
  ],
  model: "I'm Mike. I'm ten. I'm in class 1A. My email address is mike@linkways.com. In my classroom, the floor is green. The desks and the chairs are brown and black. The door is light green and the board is white. My pencil case is blue and red. Red is my favourite colour."
};
