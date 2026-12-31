# Word Legends – Vokabeltrainer

Web-App (PWA) fürs iPhone: Englisch-Vokabeln und Grammatik als Sammelkarten, Wiederholung nach dem
Karteikasten-Prinzip (Leitner), dazu Schreib-Training mit Satzprüfung und eine Generalprobe für
Schularbeiten. Kein App Store, kein Build-Schritt, keine Abhängigkeiten. Läuft offline, sobald sie
einmal geöffnet wurde.

## Aufs iPhone

1. In **Safari** die veröffentlichte Adresse öffnen.
2. Teilen-Symbol → **„Zum Home-Bildschirm“**.
3. Ab jetzt nur noch über das Icon starten. Wichtig: Der Fortschritt liegt auf dem Gerät,
   in der Home-Bildschirm-App. Wer die App löscht, löscht den Fortschritt.
   Sicherung: Einstellungen → „Code kopieren“ (z. B. in eine Notiz).

## Wie gelernt wird

| Baustein | Umsetzung |
|---|---|
| Aktives Abrufen | Jede Aufgabe verlangt eine Antwort, nichts wird nur angeschaut |
| Verteilte Wiederholung | Stufen 1–5 + Legendär, Pausen 1 · 2 · 4 · 7 · 14 · 30 Tage (Legendär und richtig: 60) |
| Einmal pro Tag zählt | Nur der erste Versuch einer geladenen Karte ändert die Stufe |
| Fehler | −2 Stufen (mind. 1), morgen wieder. Tippfehler oder Tipp benutzt: Stufe bleibt, morgen wieder |
| Wie im Test | Hauptaufgabe Deutsch → Englisch tippen, Autokorrektur aus, 1 Buchstabe daneben = „Fast!“ (außer Formen in `bad`, z. B. feets). Verwechselt mit einem anderen Wort der Liste: „Verwechselt!“ mit dessen Bedeutung und `hint` |
| Ausbessern | Nach Fehlern einmal richtig abschreiben, Wort kommt in derselben Runde nochmal |
| Neue Wörter | erst abfragen („Kennst du das schon?“): gekonnt → startet auf Stufe 2 (Schularbeit: 3). Sonst Karte ansehen + anhören → verdeckt tippen → Multiple Choice (Ablenker nie mit gleichem Deutsch, gleichem Englisch wie short = klein/kurz oder `syn`) → tippen |
| Abfragearten | Stufe 1: tippen · Stufe 2: tippen/Lückensatz · ab 3: tippen/Lückensatz/Hördiktat (nicht bei Wörtern mit `nohear`, die wie ein anderes klingen: eye/I, two/to …) |
| Portionen | 8 neue pro Tag (einstellbar), `apart`-Gruppen (open/close …) nie am selben Tag |
| Mehrere Units | neueste Unit hat Vorrang, ältere werden eingestreut (max. 6 pro Tag), siehe unten |
| Testdatum | Neue Wörter werden bis 2 Tage vorher verteilt, am Tag vor dem Test sind alle Karten fällig. Der offizielle Termin (`exam.js`) geht vor und ist gesperrt; ein eigenes Datum gilt nur ohne offiziellen |
| Probetest | Deutsch → Englisch ohne Hilfe, halbe Punkte für Tippfehler / fehlendes „to“, Note 1–5 (seit `wl-v12` ab 87,5 / 75 / 62,5 / 50 %, vorher 90/80/65/50) |

## Schularbeit (exam.js)

Bis zum Datum in `exam.js` läuft die App im Schularbeits-Modus. Alle Felder sind im Kopf von `exam.js` erklärt.
Nach dem Datum ist alles wieder normal (neueste Unit = Schwerpunkt).

| | Schularbeits-Modus (Stand `wl-v13`) |
|---|---|
| Startseite | Ziel-Karte: zuerst „Deine Mission heute“ mit Start-Knopf, darunter Prozent und Balken mit Ziellinie, dann „Schreiben“ und „Der Zettel“ (Checkliste mit allen Punkten der Lehrerin) |
| Units und Themen | alle in `units` zählen gleich; Grammatik-Themen in der Reihenfolge von `topics`, max. 3 neue Themen pro Tag |
| Neue Karten | bis `neuBis` auf die Tage verteilt, höchstens `neuMax` am Tag (v Vokabeln, g Grammatik). Wörter aus `frueh` zuerst. Bei Rückstand auch noch bis 2 Tage vor dem Termin |
| Wiederholungen | höchstens `wdhMax` Karten vom Zettel am Tag, wackeligste zuerst ausgewählt, eigene Grenzen je Tag in `tage`. Dazu höchstens 6 alte (`OLD_PER_DAY`), und nur aus `hilft`; in der Runde sind alle gemischt. Am Tag selbst nur Aufwärmen, freiwillig: 12 Karten vom Zettel, fast nur sichere (`buildWarmup`) |
| Endspurt | jede Karte, die nicht in den letzten 6 Tagen ab Stufe 3 gewusst wurde, kommt in den letzten 3 Tagen nochmal, schwache am Tag davor |
| Aufträge | was nicht am Handy geht (`auftraege`: digi4school, laut lesen, Blätter, Probe), höchstens einer am Tag, abgehakt mit Datum in `S.auftrag`, ohne XP. `statt` ersetzt die Runde · `vor` bleibt dran, längstens bis `bis`, danach ist die Runde wieder dran · `nach` erst am Tag danach. Was vor der Probe offen blieb, verfällt. Kommende Aufträge lassen sich ansehen, nicht abhaken. Wer einen Auftrag mit `vor` erst später abhakt, wählt „Schon am Samstag“ (dann gilt der geplante Tag) oder „Heute gemacht“. Landgang und Serie gibt nur ein Auftrag mit `statt` zurück (`tagNachtragen`, `S.ui.riss`): Bei allen anderen hat an dem Tag trotzdem die Runde gefehlt. War auch der Tag danach frei, wird er zum Landgang, solange einer übrig ist |
| Freie Tage | geplant in `frei`, dazu `landgang` Tage zum Selbst-Aussuchen (⚓). Beide brechen die Serie nicht, ein ausgelassener Tag verbraucht zuerst den Landgang (nie für Tage vor `eingetragen`), auch wenn es der letzte Abend war. Angeboten wird er am letzten Abend nicht mehr. Der Tag der Schularbeit gilt ab 13 Uhr als geschafft (`schularbeitGeschrieben`). Der Tag bleibt frei, bis die ganze Runde gemacht ist. Im Lagebericht zählen geplante freie Tage nie als verpasst (`e.frei`) |
| Balken | je Balken ein Wert aus Karten (Stufe 3 = 100 %). Über `ziellinie` (eigene Linie je Balken möglich) = bereit, alle bereit = BEREIT. Einmal verdient bleibt verdient: Rutscht ein Balken knapp darunter, steht „FAST BEREIT“ (`S.ui.bereit`, gilt je Schularbeit). „noch … %“ steht nur auf den letzten 20 Punkten und am letzten Abend nach der Mission gar nicht mehr. Aufträge haben eine eigene Zeile und zählen weder für die Prozent noch für BEREIT; im Lagebericht für die Eltern sind sie der vierte Balken |
| Rundenende | oben die Prozent vorher und nachher, gleich darunter der nächste Schritt („Etappe 1 von 2 geschafft! Weiter zu ②“), erst dann die Karten, die aufgestiegen sind (höchstens 12). „Mission geschafft!“ und Konfetti nur, wenn wirklich alles für heute erledigt ist |
| Begrüßung | `gruss`: ein Satz über der Mission an einem bestimmten Tag, bis geübt wurde |
| Generalprobe | Aufbau in `probe`, Punkte pro Teil und Note (Schlüssel wie beim Probetest) |
| Nach der Mission | „Noch Lust? Das ist Zugabe“: Piraten-Detektiv und Freies Üben. Nichts davon ist Pflicht. Nach der Probe und am letzten Abend steht dort nichts mehr |
| Woche danach | 7 Tage lang höchstens 20 Karten pro Tag (`RUHE_TAGE`, `RUHE_CAP`), die dringendsten zuerst. Vorher kamen am Tag nach der Schularbeit alle gleichzeitig fälligen Karten auf einmal |

Simuliert mit dem echten App-Code (alle Vokabeln neu, 85 % richtig, 10 % schon bekannt): im Mittel rund 16 Minuten je Übungstag,
höchster Tag rund 21, am Testtag 93 % der Karten auf Stufe 3 oder höher.

Für die nächste Schularbeit `exam.js` anpassen: `id`, Datum, Units, Themen, Aufträge (neue ids!), Punkte vom Zettel, dazu
`eingetragen: 'JJJJ-MM-TT'` (Tag des Eintrags, setzt `/stoff`). Dieser Termin gilt als „von Mama/Papa“: In den Einstellungen ist
das Testdatum dann gesperrt, und ein früher selbst eingetragenes Datum zählt nicht, solange die Schularbeit ansteht.

## Grammatik (grammar.js)

Je Thema eine Regelkarte (aus dem Student's Book) und Übungskarten im selben Karteikasten:
Lücke (`q: 'She [is] 11.'`, Alternativen mit `|`), Satzbau mit Kärtchen (`order: '…'`) oder
Bild (`pic: ['frog', 'shoe', 'in']`). Am Anfang wird ausgewählt, später selbst geschrieben.
Bei Grammatik zählt jeder Buchstabe (babys statt babies ist falsch), nur ein vergessener Apostroph gilt als „fast“.
Wer statt der Lücke den ganzen Satz oder den Teil mit der Lücke tippt („Yes, I am.“, „8 babies“), bekommt ihn auch gezählt
(seit `wl-v12`). Bei Vokabeln zählt im Satz nur, was hineinpasst: „I must to break“ ist „Fast!“.

## Schreiben

- **Eine Person** und **Meine Woche** (`schreiben.js`, seit `wl-v12`): Bild oder vier Felder → ganzer Satz. Geprüft werden Person
  (he/she/it/they), has got und hasn't got, is/are, a/an, Farbe und Länge, Wochentag und Tageszeit mit On, Reihenfolge I + Verb,
  Gefühl, Großschreibung und Punkt. Beim ersten Versuch kommt nur ein Hinweis, das Kind bessert selbst aus; die Lösung erst nach
  dem zweiten. Ein Satz, der erst mit der Lösung klar war, kommt am Ende der Runde noch einmal. „Geschafft“ zählt nur, was ohne
  die Hilfe „Satzbau“ gelungen ist. Am Ende stehen alle Sätze als Text da.
- **Piraten-Detektiv**: Hören („Welcher Pirat ist es?“) und Lesen („True or false?“) mit denselben Bildern, als Zugabe.
- **Bild beschreiben** (S.B. S. 20 Üb. 12 B) und **Federpennal** (Üb. 12 A): zufällige Bilder aus
  `scene.js`. Die App prüft Ding, Farbe, Ort, is/are, there is/are, a/an und Mehrzahl.
- **Eigener Text** (S.B. S. 15 Üb. 18): Mikes Text als Vorlage, Satzanfänge zum Antippen,
  Checkliste (Sätze, Großschreibung, I, Klassenzimmer, Farben, is/are) und Hinweise auf unbekannte Wörter.
- Testseite für die Präpositions-Bilder: `tools/scene-test.html`

## Neue Unit hinzufügen

In `words.js` einen weiteren Block an `window.UNITS` anhängen (Format steht oben in der Datei).
Einfachster Weg: Foto der Vokabelseite an Claude schicken („neue Unit für Word Legends“).
ids nie ändern oder wiederverwenden, sonst geht der Fortschritt verloren.
Lässt sich der gespeicherte Stand einmal nicht lesen, hebt die App ihn unter `wordlegends.v1.kaputt` auf, statt ihn zu überschreiben.
Danach `VERSION` hochzählen, in `sw.js` **und** oben in `app.js` (Stand `wl-v13`; die Version steht auch im
Lagebericht und in der Sicherung), und neu veröffentlichen. `wl-v11` (11.11.2026) bringt nur die neue Kopie von
`legends-status.js` (Legends HQ `hq-v5`: Leseblatt und Probe-Schularbeit von Spell Legends); Berichte und Ampel von
Word Legends bleiben Zeichen für Zeichen gleich. Die Nummer `wl-v10` ist für das Auffüllen alter Units vergeben
(gebaut, noch nicht veröffentlicht) und in `wl-v11` bis `wl-v13` nicht enthalten. `wl-v12` bringt Unit 4, neue Grammatik-Themen, das
Schreib-Training mit `schreiben.js`, Aufträge, freie Tage und die geänderte Auswahl der Wiederholungen vor einer Schularbeit.
`wl-v13` ändert Zahlen in `exam.js` und zwei Sätze dazu: höchstens 18 statt 12 neue Vokabeln am Tag, nach Plan sind sie einen Tag früher alle da.
Mit 12 am Tag reicht es bis zur Probe nur für 90 der 113 Vokabeln, nach einem freien Tag für noch weniger.

So kommt ein Update aufs iPhone (seit `wl-v5`): Mit Internet holt der Offline-Cache die App-Dateien
immer frisch vom Server (höchstens 2,5 s warten, sonst Cache). Ein neuer `VERSION`-Stand wird beim Öffnen
und beim Zurückholen aus dem Hintergrund gefunden; die App lädt dann von selbst neu, sobald man auf der
Startseite ist, nie mitten in einer Runde. Kommt das Update von `wl-v1`…`wl-v4` (diese Seiten konnten
sich noch nicht selbst neu laden), lädt der neue Offline-Cache das offene Fenster einmal neu (`LEGACY`).
Welche Version am Handy läuft, steht unten in den Einstellungen („Version 9“).

## Eltern-Verbindung und Plan-Karte (seit `wl-v6`)

Anbindung an Legends HQ (Eltern-Hub). Vertrag: `apps/legends-hq/docs/schnittstelle.md`, fachlich
`auftraege/2026-11-06_eltern-hub.md`. Die Bausteine `legends-status.js` und `legends-sync.js` sind Kopien aus
`apps/legends-hq/shared/` – **hier nie von Hand ändern**, sondern dort ändern und `node tools/verteilen.mjs`.

| Teil | Umsetzung |
|---|---|
| Tagesprotokoll `S.log` | `{ 'JJJJ-MM-TT': { a, r, n, s, f, o, k } }`, in `fresh()` und `upgrade()`, beim Laden auf 90 Tage gekürzt. a/r = erste Versuche bei fälligen Karten (dort, wo `review()` läuft) und davon richtig · n = neu gesammelte Karten (`collect()`) · s = Sekunden vom Anzeigen bis zur Antwort, je Aufgabe höchstens 60 (auch Wiederholung in der Runde, Ausbessern, Regel lesen, Probetest, Generalprobe, Schreiben) · f/o/k setzt `LegendsStatus.bericht()` |
| Lagebericht | `berichtEingabe()` → `LegendsStatus.bericht()`, danach `save()`. Ziel = in der Schularbeitszeit `EXAM.units`, sonst die Schwerpunkt-Unit, ohne Schwerpunkt alle Units. Je Karte Stufe, effektiv fällig (`effDue`), zuletzt, gesammelt seit (`since`), im Ziel, Bezeichnung, richtig/falsch. Regeln wie die Lernlogik: Pausen 1·2·4·7·14·30, Legendär 60, sicher ab Stufe 3, Fehler −2, Neue pro Tag = Einstellung + 6 Grammatik, Vorlauf 2 im Schularbeits-Modus sonst 1, Limit wie `wdhMax` bzw. `tage` in `exam.js` im Schularbeits-Modus (ohne Angabe 55), sonst keins, Paket 1. Unter 2 KB, ohne Namen |
| Plan je Termin `S.plaene` | in `fresh()` und `upgrade()`. `bericht()` friert beim ersten Bericht zu einem Termin ein, was der App-Plan ab dem Eintragetag bei täglichem Üben erreicht (Schlüssel `'<datum>\|<Stoffmenge>'`), und räumt vergangene Termine selbst weg. Die Ampel misst den Abstand dazu |
| Plan-Karte | Startseite unter der Mission: `urteil(bericht, heute).kind` (Im Plan ✓ · Aufholen · Notfallplan; ohne Termin seit `wl-v7` grau „Kein Termin“; seit `wl-v8` heißt der ganze Tag auch dort „Mission“, z. B. „Mission geschafft ✓“, und Legends HQ sagt „Mission fertig“ – nur neue Texte in `legends-status.js`, Bericht und Ampel unverändert; Vorlese-Texte der Tagespunkte (`DAY_STATE`) wie in Spell: „Mission geschafft“, „angefangen, Mission noch offen“), die letzten 6 Tage plus heute als Punkte (✓ fertig, halb = geübt, gestrichelt = nicht geübt, hell = nichts fällig, Ring = heute offen), darunter „Das sehen Mama und Papa auch.“ Kein Rot, keine Minuten, keine XP. Rechnet auch ohne Verbindung. Mit Testdatum braucht die Prognose bis zu ein paar Zehntelsekunden: Das Ergebnis wird je Tag und Speicherstand gemerkt, sonst erscheint die Startseite zuerst und die Karte kurz danach |
| Termine | Offizieller Termin (`exam.js`, `quelle: 'eltern'`, `seit` = `EXAM.eingetragen`) geht immer vor, das Testdatum in den Einstellungen ist dann gesperrt („Termin von Mama/Papa“). Ein eigenes Datum (`quelle: 'selbst'`, `seit` = `settings.testSince`) gibt es nur ohne offiziellen. Ohne Eintragedatum bleibt `seit` weg; dann zählt der Tag, an dem die App den Termin zuerst sieht |
| Einstellungen → Eltern-Verbindung | Verbindungs-Code (`HQ1:…`) einfügen → „Verbinden“ (prüft beim Server, dann gleich melden und sichern). Zustand „verbunden · gemeldet 18:02 · gesichert 18:02“, Fehler als Hinweis darunter. „Aus Sicherung holen“ holt zuerst, fragt dann mit Datum und Kartenzahl beider Stände nach und spielt den Stand über `upgrade()` ein. „Verbindung trennen“ mit Rückfrage. Der Code liegt in `localStorage['legends.sync.v1']`, nie im Sicherungs-Code der App |
| Melden | nur mit Verbindung, nie blockierend, Fehler still: 1,5 s nach dem Start, beim Zurückholen aus dem Hintergrund (höchstens alle 10 Minuten), am Ende jeder Runde (auch beim Abbrechen, wenn schon geübt wurde) |
| Sichern | am Ende jeder Runde: ganzer Speicherstand, im Browser verschlüsselt (AES-GCM, Schlüssel aus dem Familien-Code) |
| Beim Verlassen der App | Tag ins Protokoll schreiben (fertig, offen, sicher), auch wenn die Startseite nicht mehr kommt |

Ohne die beiden Bausteine (z. B. halbes Update ohne Netz) läuft die App wie bisher, nur ohne Plan-Karte und
Verbindung.

Konsole: `WL.bericht()` (frisch gerechneter Lagebericht) · `WL.urteil()` bzw. `WL.urteil({ abend: true })` ·
`WL.eingabe()` · `WL.melden()` (melden und sichern, liefert den Zustand) · `WL.sync` (Verbindungszustand).
Gegen den lokalen Server testen: `node tools/dev.mjs` in `apps/legends-hq` (Port 8787), den gedruckten
Verbindungs-Code einfügen.

## Mehrere Units: Schwerpunkt + Einstreuen

Keine Unit wird je „abgeschlossen“ – alle Karten bleiben im Kreislauf, nur die Abstände wachsen.
Sobald es mehr als eine Unit gibt, gilt (Einstellungen → „Schwerpunkt“, Standard: neueste Unit):

| | Schwerpunkt-Unit | Ältere Units |
|---|---|---|
| Neue Wörter | zuerst von hier | erst, wenn der Schwerpunkt ganz gesammelt ist |
| Wiederholungen | alle fälligen | höchstens `OLD_PER_DAY` (6) pro Tag, überfälligste zuerst, gemischt in die Runde |
| Testdatum | gilt (alles am Tag vorher) | gilt nicht |
| Probetest | vorausgewählt | per Chip wählbar, oder „Alle Units“ |

„Alle Units gleich“ schaltet den Vorrang ab, z. B. vor einer Schularbeit über mehrere Units.
Mit nur einer Unit ist davon nichts sichtbar. Getestet mit einer erfundenen Unit 2 über 25 simulierte Tage:
nie mehr als 6 alte Karten pro Tag, ein Rückstau von 20 fälligen Karten war nach etwa einer Woche abgebaut.
Achtung (Lernforschung, 09.11.2026): Nach einer Schularbeit mit Endspurt werden viele alte Karten fast gleichzeitig
fällig (nach dem 05.11.2026 rund 200 von 271). Mit 6 pro Tag baut sich dieser Rückstau nicht ab. Vorschlag: ab dem
18.11.2026 alte Karten bis 35 Wiederholungen pro Mission auffüllen (`MISSION_FILL`). Als `wl-v10` gebaut und geprüft, nicht
veröffentlicht: kommt nach der Schularbeit vom 14.01.2027 mit der nächsten freien Nummer.

## Dateien

- `index.html` – Gerüst, iOS-Meta-Tags
- `styles.css` – Design (Kobaltblau, Tinten-Konturen, Stufenfarben `--t0`…`--t6`)
- `words.js` – Vokabeln
- `grammar.js` – Grammatik-Themen mit Regeln und Übungskarten
- `exam.js` – Schularbeit: Datum, Units, Tagesgrenzen, Aufträge, freie Tage, Punkte des Zettels, Mikes Mustertext
- `scene.js` – Bilder: Präpositionen (Emoji), Zimmer, Federpennal und Piraten (gezeichnet)
- `schreiben.js` – Schreib-Training „Eine Person“ und „Meine Woche“: Aufgaben, Satzprüfung, Hinweise, Detektiv-Texte
- `legends-status.js`, `legends-sync.js` – Lagebericht, Ampel, Verbindung zu Legends HQ (Kopien aus `apps/legends-hq/shared/`)
- `app.js` – Lernlogik + Oberfläche
- `sw.js` – Offline-Cache
- `manifest.webmanifest`, `icons/` – App-Icon (Quelle: `icons/icon-source.html`)

## Lokal testen

```bash
# im Projektordner (oder über .claude/launch.json „word-legends“)
python3 apps/word-legends/tools/devserver.py 8765
```

Der Test-Server schickt keine Cache-Header, und auf localhost ist der Offline-Cache aus
(mit `?sw` trotzdem testen). In der Browser-Konsole: `WL.shiftDays(1)` springt einen Tag weiter
(nur in diesem Tab), `WL.check('u1-give', 'to giv')`, `WL.checkGram('pl-baby', 'babys')`,
`WL.room(satz, fakten)` und `WL.meText(text)` prüfen Antworten, `WL.counts()` zeigt die Tagesmenge,
`WL.bericht()` und `WL.urteil()` zeigen Lagebericht und Ampel. Zeitsprünge mit Verbindung nur gegen den
lokalen Server testen, sonst landen Berichte aus der Zukunft bei den Eltern.

## Icons neu erzeugen

```bash
cd word-legends/icons
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CH" --headless=new --hide-scrollbars --window-size=1024,1024 --virtual-time-budget=6000 --screenshot=$PWD/i.png "file://$PWD/icon-source.html"
"$CH" --headless=new --hide-scrollbars --window-size=1024,1024 --virtual-time-budget=6000 --screenshot=$PWD/m.png "file://$PWD/icon-source.html?s=0.6"
magick i.png -resize 180x180 apple-touch-icon.png && magick i.png -resize 192x192 icon-192.png
magick i.png -resize 512x512 icon-512.png && magick m.png -resize 512x512 icon-maskable-512.png && rm i.png m.png
```
