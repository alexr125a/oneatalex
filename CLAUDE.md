# One@Alex – Projektkontext für Claude Code

## Worum es geht
Eine Sammlung kleiner Web-Tools unter einem Dach. Die Startseite zeigt eine Kachel pro Tool,
damit man schnell an jedes Tool kommt. Erstes Tool: der **Fixkosten Optimierer**
(früher eigenes Repository `Alex-fixkosten-optimierer` – dessen GitHub-Pages-Seite ist seit 12.12.2026 abgeschaltet, der Code bleibt dort als Archiv).

## So arbeiten wir
- Auf **Deutsch** antworten, jede Code-Änderung kurz und einsteigerfreundlich erklären (was und warum)
- Kleine Schritte, nach jedem Schritt erklären und testen lassen, erst dann committen
- Wünsche und Fehler erst **sammeln und gliedern**, umgesetzt wird nur auf ein klares Okay von Alex
- **Pro Patch zusammenfassen**, nicht jede Kleinigkeit einzeln: ein Commit, ein Eintrag in `neues.js` (für die Freunde, einfache Worte) und eine kurze Zeile im Obsidian-Log mit demselben Inhalt. Nur dringende Fehler gehen einzeln raus

## Aufbau
```
index.html, style.css   Startseite mit den Kacheln
desktop.css             Vergrößerung an großen Bildschirmen, für alle Tools
handy.css               Regeln fürs Handy, für alle Tools (Zoom aus, weicher Rand in Safari)
manifest.json, sw.js    EINE iPhone-App (PWA) für alle Tools, Offline-Start
icon.svg                One@Alex-Symbol (Vorlage): „@“ mit einer „1“ in der Mitte, Orange auf Schwarz
icon-*.png              App-Symbol, aus icon.svg erzeugt (macOS: qlmanage -t -s 512 -o <ordner> icon.svg)
sicherung.js            Automatische Sicherung für alle Tools (Kopf lesen), sicherung/ = Seite dazu mit Anleitung
neues.js                Patch Notes für alle Tools (Kopf lesen), neues/ = Seite „Was ist neu?“
fixkosten/              Fixkosten Optimierer (index.html, style.css, app.js)
training/               Trainingstracker (index.html, style.css, app.js, logo.svg)
brotbrett/              Alex’ Brotbrett (index.html, style.css, app.js, dazu sprache.js, strom.js, simulator.js, brett.js, code.js, lektionen.js, logo.svg, holz.jpg)
spiele/                 Alex’ Spielesammlung (liste.js, app.js, avatare.js, effekte.js, zauber.js, themen.css, lernen.js, zuzweit.js, online.js, online-runde.js, sichern.js, einstellungen.js, profil.js, profil-bilder.js, freunde.js, denker.js, dazu pro Spiel <spiel>-regeln.js, <spiel>.js und meist <spiel>.css)
```
- Einfaches HTML/CSS/JS ohne Framework und ohne Bau-Schritt
- Jedes Tool ist ein **eigener Ordner** mit eigenem `index.html`, `style.css`, `app.js` und läuft für sich
- Die Startseite verlinkt nur auf die Ordner (keine iframes)
- Jedes Tool hat oben einen „← One@Alex“-Knopf (`class="home-btn"`, Pille mit `../icon.svg`, `href="../"`), meldet `../sw.js` an und nutzt `../manifest.json` und `../icon-*.png`
- Gemeinsame Optik: Name **One@Alex**, Schrift Figtree, Standard **dunkel** (Schwarz `#0a0a0a`, Karten `#151515`), Akzentfarbe Orange `#ff6b00`
- **Hell/Dunkel** für alle Tools: `theme.js` (im `<head>` jedes Tools, vor dem CSS) liest `oneatalex-theme` ('dark' Standard / 'light' / 'auto') und setzt `data-theme` am `<html>`;
  jede `style.css` hat `:root[data-theme=light]{…}` – Farben deshalb immer als Variablen, nie fest eintragen. Umschalten in den Einstellungen von Trainingstracker und Spielesammlung
- **Große Bildschirme** (`desktop.css`, nach der eigenen `style.css` einbinden): ab 1000×600 fester Seitenrand und `zoom:var(--lupe)` in Stufen (1 bis 1.85) auf `.wrap`/`.sheet`; Fixkosten hat eigene Stufen (`--lupe-band`).
  In JavaScript `getBoundingClientRect()`-Werte vor `translate()`/`left`/`top` durch `lupe(el)` (`theme.js`) teilen, in den Spielen `kasten(el)` benutzen. Fensterhöhe im CSS = `100vh / var(--lupe)`. Seitenrand nie nur in `vw` (drückte den Inhalt am Mac zusammen)
- **Firefox und `zoom`**: Firefox verrechnet sich bei zwei Dingen, sobald am PC vergrößert wird. `clipPath` in einem unsichtbaren SVG-Vorrat braucht dieselbe Vergrößerung wie die Seite (Klasse `lager` in `spiele/style.css`), sonst fehlt ein Teil des Bildes (halbe Avatare). `border-image` muss die Vergrößerung für sich aufheben (Vorbild `.ld-platte::after`). Neue Teile dieser Art in Firefox bei 1920×1000 ansehen. Außerdem hängt der Hintergrund dort am `body` (Ende von `handy.css`), sonst scrollt man auf kurzen Seiten ins Leere. Nur-Firefox-Regeln stehen in `@supports (-moz-appearance:none)`
- **Handy** (`handy.css`, nach `desktop.css` einbinden): **Zoom aus** über `*{touch-action:pan-x pan-y}` (eigene Werte dürfen nur strenger sein, z. B. `pan-y`); Eingabefelder mindestens 16px Schrift, sonst zoomt das iPhone beim Antippen.
  `theme.js` schluckt den Klick, den Safari nach einer Zwei-Finger-Geste auslöst
- **Kein Überscrollen** (Nachfedern am Rand): `overscroll-behavior-y:none` am `html` in `handy.css`, gilt für alle Tools
- **Safari-Rand:** Safari füllt die Streifen hinter Uhrzeit und Seitenende mit der Hintergrundfarbe des `body` (`theme-color` zählt nicht mehr, ältere Versionen schon). Deshalb läuft der Hintergrund im Browser oben und unten in `--bg` aus (`body::after` in `handy.css`, nicht anderweitig benutzen), in der Home-Bildschirm-App nicht.
  `<meta name="theme-color">` = dunkles `--bg` der Seite, abweichendes helles `--bg` in `data-hell` (sonst `#f4f4f1`)
- Animationen: Easing `cubic-bezier(.22,1,.36,1)`, immer `prefers-reduced-motion` beachten.
  Flüssig halten: nur `transform` und `opacity` animieren (Leuchten/Schatten über eine `::after`-Ebene, deren Durchsichtigkeit sich ändert),
  keine `backdrop-filter`-Unschärfe, keine SVG-Filter auf vielen Flächen, Dauer-Animationen nicht jede Sekunde neu bauen Kachel-Klick auf der Startseite: Leuchtwelle + Kachel hebt sich, dann Seitenwechsel; `@view-transition{navigation:auto}` in jeder `style.css`
- **`:hover` nur in `@media(hover:hover)`**: Am iPhone bleibt es sonst nach dem Antippen hängen. Fürs Antippen `:active` benutzen. Muster einer Kachel nie als eigene Ebene mit `z-index:-1` dahinter legen, bei jeder Bewegung rutscht es sonst nach vorne (Kachel wird kurz dunkel)
- Kachel-Schild „In Entwicklung“ (`.badge`) am Trainingstracker – vorübergehend, später in `index.html` löschen
- Hintergrund: zwei schlichte Linienpaare aus `bg.svg` (je eine orange Welle + kaum sichtbare graue Begleitlinie), eingebunden per `body::before` am Ende jeder `style.css` (gehört zur Seite: `position:absolute`, nie `fixed`, dazu `html{position:relative;min-height:…}`, sonst bleibt in der iPhone-App unten ein schwarzer Balken) – in neue Tools mitkopieren (Pfad `../bg.svg`)
- Fixkosten behält in seiner Überschrift sein eigenes Symbol `fixkosten/logo.png`

## Neues Tool hinzufügen
1. Ordner anlegen, z. B. `haushaltsbuch/` mit `index.html`, `style.css`, `app.js`
2. In `index.html` des Tools: `../theme.js`, `../desktop.css`, `../handy.css`, `../manifest.json`, `../icon-180.png`, „← One@Alex“-Knopf, `../sw.js` anmelden
3. Kachel in der Start-`index.html` ergänzen
4. Dateien des Tools in `FILES` in `sw.js` ergänzen
5. Eigenen `localStorage`-Schlüssel wählen (z. B. `haushaltsbuch-v1`)
6. Für die automatische Sicherung: eine Zeile in `TOOLS` (`sicherung.js`) und `../sicherung.js` vor `app.js` laden

## Wichtig: Daten
- Alle Daten bleiben **lokal auf dem Gerät** (`localStorage`) – keine Server, keine Konten (Ausnahmen: Online-Partien und Freundesliste, siehe Spielesammlung, und die verschlüsselte automatische Sicherung, wenn man sie einschaltet)
- Alle Tools teilen sich einen `localStorage` (gleiche Adresse) → **jedes Tool braucht eigene Schlüssel**.
  Belegt: `fixkosten-v1` (+ übrige in `fixkosten/app.js`), `training-v2`, `training-letztes-backup`, `spiele-v1`, `spiele-letztes-backup`, `brotbrett-v1`, `oneatalex-theme` (gemeinsam), `oneatalex-sicherung`, `oneatalex-geladen`, `oneatalex-neues` (nr der zuletzt gelesenen Patch Notes)
- Auf dem iPhone hat jede Home-Bildschirm-App eigenen Speicher: Daten aus der alten Fixkosten-App
  kommen per Export → Import ins Toolkit
- Jedes Tool speichert **nach jeder Änderung automatisch** und fordert beim Start dauerhaften Speicher an (`navigator.storage.persist()`)
- „Speichern“ nutzt `saveFile()`: am Handy das Teilen-Menü („In Dateien sichern“ → iCloud Drive), am Computer normaler Download. In neue Tools mitkopieren. Beim Teilen nur `files` angeben: Aus einem `title` macht das iPhone eine zweite Datei „Text.txt“
- **Safari und `innerHTML`**: Setzt man denselben Text noch einmal ein, übernimmt Safari getippte Werte aus den alten Eingabefeldern (nach „Laden“ stand der alte Betrag nicht wieder da). Bei Kästen mit Eingabefeldern deshalb vorher `el.textContent=''` (Vorbild `fuelle` in `fixkosten/app.js`)
- Service-Worker-Ablage heißt `alex-toolkit` (nicht `fixkosten-app`, das gehört der alten App)

## Automatische Sicherung (`sicherung.js`, Seite `sicherung/`)
- Freiwillig, ohne Konto: Man bekommt einmal einen **Code mit 24 Zeichen**. Daraus wird der Ablageort (`sicher/<64 Zeichen>` in derselben Firebase-Datenbank wie die Online-Spiele) und der Schlüssel berechnet (HKDF, AES-GCM). Der Code selbst verlässt das Handy nie; ist er weg, kommt niemand mehr an die Daten
- Gesichert wird beim Öffnen, Verlassen und nach „Training beenden“, höchstens etwa einmal am Tag und nur bei Änderungen. Fächer: 7 Wochentage + 3 Monate (`m0` bis `m2`, der erste Stand im Monat bleibt stehen). Ein neuer Tag überschreibt nur das Fach desselben Wochentags
- Es sichert immer nur **ein Gerät pro Code** (`g`); benutzt ein zweites denselben Code, pausiert das erste. Zurückholen ersetzt den Stand auf dem Gerät, andere offene Seiten laden sich neu (`oneatalex-geladen`)
- Höchstens 1.000.000 Zeichen verschlüsselt (300 Trainings ≈ 122.000). Elemente mit `data-sicherung` zeigen den kurzen Status. Die Sicherungsdatei von Hand bleibt daneben bestehen
- Tests in der echten Datenbank nur mit eigenen Einträgen, danach löschen

## Fixkosten Optimierer
Funktionen siehe CLAUDE.md im alten Repository `Alex-fixkosten-optimierer`; Kurzform:
Fixkosten erfassen (monatlich/vierteljährlich/jährlich), Optimieren-Ansicht mit Ersparnis,
optionales Netto-Einkommen, Kategorien mit Kuchendiagramm, Export/Import als JSON.

## Trainingstracker
- **Trainingsmodus** (`#einheit`, Klasse `modus` am `<html>`): immer nur EINE Übung auf dem Bildschirm, Kopf und Fuß weg. Seiten nebeneinander in `#tmPages` (scroll-snap, `pageHtml`/`endHtml`), nächste Übung rechts; dazu Pfeile, Punkte und das **Raster** (`openGrid`) mit allen Übungen, „＋ Übung“ und „Training beenden“.
  Gewicht und Wiederholungen stehen vom letzten Mal drin (`suggest`, angefangene Eingaben in `session.draft`), „Satz geschafft“ → Pause startet; Sätze erreicht → Knopf heißt „Weiter“. Seltenes steht unter „⋯“ (`openMore`). Eine neue Übung kommt direkt hinter die aktuelle, nur heute (`session.extra`) oder dauerhaft in den Plan.
  Nachtragen und Bearbeiten laufen getrennt vom laufenden Training in `state.past` (`S()` liefert das richtige)
- **Reihenfolge überall Wiederholungen × Gewicht** („10 × 50 kg“, `setTxt`/`setsShort`), auch bei den Eingabefeldern: links Wdh., rechts kg. Die Zahlen stehen bewusst ohne Karte frei auf dem Hintergrund, darunter orange getönte Tasten (`.tm-stage`, Höhen über `--tk` und `--sh`)
- Meldungen (`.toast`) sitzen im Trainingsmodus oben, sonst unten. Regeln für unten nur mit `html:not(.modus)`, sonst wird die Meldung über den ganzen Bildschirm gezogen
- Klassenname `rest` gehört dem Ruhetag im Kalender, der Pausen-Timer (`#rest`) heißt `pause`
- Bereiche: **Training** (`#training`), **Kalender** (`#kalender`), **Woche** (`#woche`), **Fortschritt** (`#fortschritt`); dazu `#einheit` (ein Training tracken) und `#plaene` (Pläne bearbeiten)
- **Pläne** mit Tagen und Übungen; Vorlagen **Push Pull Legs** und **Upper Lower** (beim ersten Start beide angelegt, beim neuen Plan wählbar)
- **Übungen gibt es nur einmal** (`exercises` mit id); Pläne/Tage verweisen nur auf die id → Daten zu einer Übung sind planübergreifend.
  Gleicher Name (Groß/klein egal) = gleiche Übung
- Training: Plan wählen → „Welcher Tag ist heute?“ → pro Übung „Letztes Mal …“, Sätze, Eingabe (Vorschlag aus letztem Satz). Übung zum Tag hinzufügen geht direkt im Training
- Kalender: Monatsansicht, Trainingstage orange mit Tagesname; Tag antippen → Sätze, Volumen, Bearbeiten/Löschen
- Ruhetage: vergangene Tage ohne Training (ab `since`) gelten automatisch als Ruhetag; im Kalender änderbar auf „Ausgelassen“ (`marks`), dort auch „Training nachtragen“
- Im Training: **Pausen-Timer** nach jedem Satz (Zeit wählbar, ±15 s), am Ende nur eine Anzeige. Ton, Vibration und „Bildschirm anlassen“ hat Alex 12/2026 bewusst entfernt (am iPhone unzuverlässig), nicht wieder einbauen,
  **Trainingsuhr** ab dem ersten Satz, optionale **Aufwärmsätze** (`warm:true`, zählen nirgends in Statistik/Volumen/Bestwert),
  Satz antippen = ändern. Unter „⋯“ pro Übung: Aufwärmsatz, „Nur heute ersetzen“ (`session.swap`), alle Sätze vom letzten Mal eintragen, Verlauf, Pause, **Ziel** (Sätze × Wdh. von–bis → Hinweis +2,5 kg), **Notiz**
- **Supersatz**: zwei Übungen im Wechsel, über „⋯“ → „Supersatz mit …“. Steht am Trainingstag im Plan (`days[].sup:[[erste,zweite]]`, ids aus dem Plan, gilt so auch bei „Nur heute ersetzen“). `todayList` stellt die zweite direkt hinter die erste, `superNext` entscheidet nach dem Satz: ohne Pause weiter zur anderen, Pause erst nach beiden. Aufwärmsätze zählen nicht mit
- **Übung suchen**: ein Fenster (`openPick(mode)`) für alles: `add`, `swap`, `sup`, `plan` (bleibt offen, für mehrere), `prog` (Fortschritt)
- **Training starten**: Knopf in der Einheit (oder automatisch beim ersten Satz heute) → `session.start`; „Training beenden“ setzt `workout.start/end` → Dauer (`durMin`, ältere Trainings: erster bis letzter Satz). Läuft ein Training, zeigt die Startseite „Training läuft“
- **Muskel-Figur ist ausgebaut** (seit 12/2026, Alex wollte sie erstmal weg). Schon eingetragene Muskeln (`exercises[].muscles`) bleiben unsichtbar in den Daten und in der Sicherung, nicht löschen
- **Woche**: Wochen-Navigation, Kennzahlen mit Vergleich zur Vorwoche, Volumen pro Tag (Säulen), Trainings der Woche
- Fortschritt zusätzlich: **Körpergewicht** mit Diagramm
- **Einstellungen** (Zahnrad oben rechts, `<dialog class="sheet">`): Darstellung, Pause, kg-Schritt für − / +, automatische Sicherung, Speichern/Laden als Datei, Was ist neu?
- Satz-Eingabe mit **− / +** oder Zahl antippen (kg im Schritt aus den Einstellungen, Wdh. ±1); **Zusammenfassung** nach „Training beenden“ (Dauer, Sätze, Volumen, Vergleich mit dem letzten Mal desselben Tags, neue Bestwerte)
- **Übungen ohne Gewicht** (nur 0-kg-Sätze, z. B. Klimmzüge): Fortschritt/Bestwerte über Wiederholungen (Wert „Meiste Wiederholungen“)
- Startansicht zeigt „Diese Woche“ (Mo–So mit Status, Trainings, Volumen); Bestwert → kurze Meldung (Toast)
- Fortschritt: oben Zeitraum (4 Wochen / 3 Monate / 1 Jahr / Alles, gilt für die ganze Seite), dann **Überblick**:
  Kraft-Zahl (Durchschnitt der Veränderung des geschätzten Maximums aller Übungen mit ≥ 2 Trainings im Zeitraum; ab 4 Trainings das bessere der ersten/letzten zwei),
  Kacheln (Trainings, bewegtes Gewicht, Bestwerte – antippen → neueste 5, Wochen in Folge), „Stärker geworden“ (Top 5, antippen → Einzel-Diagramm),
  Volumen pro Woche (letzte 12 Wochen, Säule antippen → Bereich Woche).
  Darunter „Einzelne Übung“: Übung / Wert (schwerster Satz, geschätztes Maximum nach Epley, Volumen), Kennzahlen, SVG-Liniendiagramm (keine Bibliothek)
- Abfragen („Wirklich löschen?“) über `ask()` (eigenes `<dialog>` im App-Stil), nie `confirm()`
- Daten (`training-v2`): `{exercises:[{id,name,muscles:{chest:2,upback:1,…},note,target:{sets,lo,hi}}], plans:[{id,name,days:[{id,name,ex:[ids],sup?:[[id,id]]}]}], activePlan, workouts:[{id,date,planId,dayId,planName,dayName,start?,end?}], sets:[{id,wid,ex,kg,reps,t,warm?}], marks:{datum:'rest'|'skip'}, since, body:[{date,kg}], settings:{rest,step}, session, past}`; `session` zusätzlich `cur` (Übung), `extra:[{id,nach}]`, `draft`, `swap`; `workouts` zusätzlich `extra`, `swap`;
  Trainings ohne Sätze werden entfernt; Plan/Tag löschen lässt Trainingsdaten stehen (Namen stehen im workout)
- Export/Import als JSON (`app:"trainingstracker", version:2`), Rückgängig nach Löschen; bewusst ohne Ranking/Punkte

## Alex’ Brotbrett (`brotbrett/`)
- Den **Arduino Uno R3** im Simulator lernen, für komplette Einsteiger. Bewusst nur der Einstieg und nur Simulator (kein echtes Board). „Arduino“ ist eine Marke: kein Logo, nur beschreibend „Einstieg in den Arduino Uno“
- Adressen: `#start` (Lernpfad), `#<lektion>`, `#basteln` (freies Basteln). Daten (`brotbrett-v1`): `{fertig,stand,einst:{ton},bast:{teile,code}}`
- Dateien: `sprache.js` (liest und führt den Arduino-Code aus, eigene Fehlermeldungen auf Deutsch mit „Beheben“), `strom.js` (rechnet den Stromkreis), `simulator.js` (verbindet beide; `probe()` spielt ein Programm unsichtbar im Schnelldurchlauf), `brett.js` (Zeichnung, Kamera, Antippen), `code.js` (Programm-Anzeige), `lektionen.js` (nur Inhalte, Kopf lesen), `app.js` (Seiten).
  Alle außer `app.js` und der Anzeige in `brett.js` laufen ohne `document` und sind einzeln testbar
- **Neue Lektion**: Eintrag in `LEKTIONEN`. Schritte `info`, `tipp`, `frage`, `stecke`, `versuch`, `code`, `luecke` (`⟦…⟧` = Lücke), `aufgabe` (`pruefe(code)` gibt `true` oder einen Hinweis zurück). Danach prüfen: Löcher frei, Programm läuft, Aufgabe scheitert mit dem Startcode und klappt mit der Lösung
- **Orte**: `a1` bis `j25`, Schienen `+3`/`-3`, Pins `D13`, `A0`, `5V`, `3V3`, `GND1` bis `GND3`. Die Rille trennt `e` und `f`. Teil = `{id,t,p:[Orte],farbe?,ohm?}`, bei der LED ist der erste Ort das lange Bein (Plus)
- Beim Stecken fährt die Kamera heran (`hin`), damit die Löcher am Handy groß genug sind. `will-change` nur während der Fahrt (`.faehrt`), sonst wird das Bild unscharf. Strompunkte laufen auf EINEM `canvas`, Lichter ändern nur ihre Durchsichtigkeit
- `S.neu` = Stromkreis neu rechnen, `S.anders` = Anzeige nachziehen (zwei Dinge, weil schon `digitalRead` neu rechnet)
- Lektion und Basteln füllen genau den Bildschirm und scrollen nie als Seite, nur das Programm in seinem Kasten. Ab 1000×600 zwei Spalten
- Vereinfacht: Fließkomma wie am PC, keine Bibliotheken, keine eigenen Klassen, jede Anweisung dauert 20 µs

## Alex’ Spielesammlung (`spiele/`)
- Spiele spielerisch lernen, für **komplette Anfänger**. Spiele: **Durak**, **Schach**, **Schafkopf**, **Watten**, **Dame**, **Mancala**, **Poker**, **Blackjack**, **Drei Reihen**, **Liar’s Dice** (Reihenfolge in der Auswahl = Reihenfolge in `spiele/liste.js`)
- Aufbau: `app.js` = Rahmen (Speichern, Seitenwechsel, Karten zeichnen, Fenster), `effekte.js` = Figuren + Animationen, `lernen.js` = Baukasten (Lernpfad, Lektionen, Coach-Sprechblase, Einstellungen, Schluss-Seite).
  Pro Spiel zwei Dateien: `<spiel>-regeln.js` (nur Regeln + Computer, keine Anzeige, einzeln testbar) und `<spiel>.js` (Lektionen, Übungsspiel, Spickzettel)
- **Neues Spiel**: beide Dateien anlegen (Vorbild Durak), am Ende `addGame({id,...course({...})})`, in `liste.js` eintragen (Name, Text, Symbol, Anzahl Lektionen, `dateien`), in `sw.js`, `denker.js` und `DENKER` (`lernen.js`) ergänzen
- **Spiele laden erst beim Antippen** (`ladeSpiel(id)` in `app.js`): Die Startseite kennt nur `liste.js`, der Start holt rund 48 statt 285 KB und wird durch neue Spiele nicht langsamer. Skripte werden erst komplett geholt, dann der Reihe nach gestartet.
  Gemeinsamer Code (`app.js`, `lernen.js`, `effekte.js`, `sichern.js`) darf deshalb nie voraussetzen, dass ein Spiel oder `store.<spiel>` schon da ist. Benutzt ein Spiel Teile eines anderen (Watten → Schafkopf), müssen dessen Dateien mit in seine `dateien`. Offline klappt es, weil `sw.js` alles ablegt
- **Bilder kommen sofort aus der Ablage** (`sw.js`, alle PNG/SVG unter `spiele/`), nicht zuerst aus dem Internet: Sonst holte die App dieselbe Karte bei jedem Erscheinen neu, und sie blieb kurz leer. Aufgefrischt wird im Hintergrund, ein geändertes Bild sieht man beim übernächsten Öffnen. Programm und CSS weiterhin immer zuerst aus dem Internet.
  Vorab laden über `bilderLaden([...])` (`app.js`), schon beim Öffnen des Spiels in `route()`, damit es auch für die Lektionen gilt
- **Übersicht eines Spiels** (`overview()` in `lernen.js`): oben „Spielen“ und „Mit Freunden spielen“ (Anschluss `freunde()` in `course({...})`), dann Lernpfad, darunter das Übungsspiel, zuletzt Spickzettel und `zusatz()`. Reihenfolge in allen Spielen gleich lassen
- **Profil, Münzen, Shop, Freunde** (`profil.js` Kopf lesen, `profil-bilder.js`, `profil.css`; Seiten `#profil`, `#profil/shop`, `#profil/freunde`): Siege bringen Spiel-Münzen (`LOHN`, je schwerer desto mehr; erster Sieg pro Spiel und Tag doppelt), im Shop gibt es Avatare und Rahmen. Nie echtes Geld.
  Verbucht wird nur in `zaehle()` (`lernen.js`) und beim Ende einer Online-Partie, genau einmal; `endScreen` zeigt die Münzen (`lohn`). Freunde-Statistik nur auf dem eigenen Handy, erkannt am Namen; „Spieler 2“ (ohne Namen) zählt nicht. In Runden zählt es gegen einen Freund nur, wenn einer von beiden besser abschnitt.
  Bilder: `nr` steht online im Namen, **nie ändern oder neu vergeben**, neue bekommen die nächste freie. Gespeichert unter `store.profil`, deshalb darf kein Spiel `profil` heißen
- **Freundesliste** (`freunde.js`, Kopf lesen; Seite `#profil/freunde`, Link mit Code `#profil/freunde/<CODE>`, CSS `fr-` in `profil.css`): fester Freundescode (8 Zeichen), Anfrage bestätigen, danach mit einem Tipp in einen Raum einladen. Bewusst **ohne Online-Status**, ohne Konto, ohne Mitteilungen bei geschlossener App.
  Statt einer Anmeldung: Jedes Handy hat ein Schlüsselpaar, zwei Freunde rechnen daraus dieselbe geheime Zahl aus (ECDH), sie ist die Adresse ihres gemeinsamen Eintrags `paare/<Zahl>`. Unter `leute/<CODE>` stehen nur öffentlicher Schlüssel, Klingel und offene Anfragen. Zugehört wird nur dort (EIN Zuhörer), der Rest wird beim Klingeln geholt.
  Gespeichert in `store.profil` (`name`, `ich`, `leute`), geprüft in `Profil.pruefen`. Der geheime Schlüssel `ich.d` steckt mit in der Sicherungsdatei, nie anzeigen oder verschicken. `Profil.name()` ist der eine Name für alle Online-Spiele; benennt sich ein Freund um, zieht seine Statistik mit (`umbenennen`).
  Geladen wird sie erst auf der Seite oder beim Start, wenn es schon einen Code gibt. Die Spiele fragen deshalb immer über `Online.fr()?.…`. Einladungen gelten 12 Stunden und stehen in `#post` (`index.html`): auf Übersichtsseiten über dem Inhalt, mitten im Spiel schwebend für 10 Sekunden
- Lektions-Schritte: `info` / `pick` / `choice` (siehe Kopf von `lernen.js`), Schach zusätzlich `move` / `squares` (eigene `kinds`)
- Adressen: `#start`, `#<spiel>` (Übersicht), `#<spiel>/<lektion>`, `#<spiel>/spiel` (Übungsspiel mit Karlo), `#<spiel>/stufen` (Stufe wählen), `#<spiel>/partie` (normales Spiel)
- **Kopfzeile / Leiste** (`.top-row` in `index.html`): Links steht immer „einen Schritt zurück“. One@Alex-Knopf nur auf der Startseite und (rechts) in der Übersicht eines Spiels, **nie** in Lektion oder Partie (Alex hat sich dort oft verdrückt).
  Während gespielt wird, ist sie EINE Leiste „‹ Spiel | Regeln | ⋯“: jedes Spiel ruft beim Zeichnen `leiste()` auf (`lernen.js`; `leiste('Ziel',false)` = anderer Text, ohne „⋯“), `route()` und `endScreen` schalten sie aus. Klicks gehen an `main.onclick` weiter (`data-act` = `rules`/`opts`). Diese Knöpfe nie zusätzlich ins Spielfeld setzen
- **Zwei Spielarten, eine Funktion** `game(P)`: Übungsspiel `P = D`, normales Spiel `P = D.partie` (`P.real = true`: kein Karlo, kein Tipp, kein „Zug zurück“, eigene Statistik pro Stufe).
  In `game` deshalb Hilfe/Stufe/laufendes Spiel immer über `P`, nie über `D`; Ergebnis nur über `zaehle(P, 1|0|-1)`. Beide laufen unabhängig nebeneinander
- **Stufen** überall Leicht/Mittel/Schwer (`LEVELS` in `lernen.js`), Texte pro Spiel in `course({stufen})`. Aufgeben zählt als verloren, sobald die Partie begonnen hat (`begonnen`)
- „Schwer“ bei Durak/Schafkopf (`think` in den Regeln-Dateien): merkt sich nur öffentlich Sichtbares (`gone`/`known` bzw. `leer`), verteilt die unbekannten Karten zufällig und spielt im Kopf zu Ende; Durak rechnet zu zweit das Ende genau durch
- **Eigener Look**: fast schwarz mit ganz leichten orangen Akzenten (Schimmer + Linien aus `bg.svg` in `.sky`), Flächen wie dunkles Glas (`--glas`, `--kante`, `--fall`), Grün nur am Spieltisch (Filz), Gold `#e9b949` als Akzent, Schrift Figtree.
  Flache Pillen-Knöpfe ohne 3D-Kante, feine Körnung `korn.png` (immer mit `0 0/80px`, sonst am iPhone zu grob). Kein gelber Rand um Karten: spielbar = hell, gesperrt = abgedunkelt (`.off`). Echte Unschärfe (`backdrop-filter`) nur beim Fenster `.sheet`. Hell/Dunkel über dieselbe `theme.js`
- **Jedes Spiel hat seine eigene Stimmung** (`themen.css`): Akzentfarbe (`--accent`), Schimmer (`--t1`/`--t2`), leises Muster (`--motiv`) und Effektfarben (`--fx1..3`) über `[data-spiel=…]` am `body`, auf der Startseite über `[data-thema=…]`. Gemeinsam bleiben `--bg` (nie ändern, sonst Rand in Safari), Glas-Flächen, Schrift, Knopfformen und die orangen Linien.
  Durak russische Lackmalerei, Schafkopf Wirtshaus, Watten Almhütte, Schach Bibliothek, Dame Kaffeehaus, Mancala Holz und Ton, Poker Nachtclub, Blackjack Casino, Drei Reihen altes Schlachtfeld (Holz und Pergament), Liar’s Dice karibische Nacht (Schiffsplanken, Petrol und Laternenlicht). Tisch, Brett und Figuren stehen in der CSS-Datei des Spiels, immer auf `body[data-spiel=…]` beschränkt
- **Effekte** gemeinsam in `zauber.js` (`zFunken`, `zRegen`, `zRuf`, `zSchein`, `zGlanz`, `zRing`, `zLeer`): reiner Schmuck, das Spiel wartet nie darauf. Kleine im normalen Spiel, Schriftzug und Funken nur bei besonderen Momenten
- **Nichts darf hüpfen**: Tisch (`.table`) und Sprechblase (`.coach`) haben feste Höhen; Tipp/Erklärung ersetzen den normalen Text. Durak-Hand: eine Reihe (`.reihe`, `--k` = Karten), überlappt ab 7 Karten, ab 13 zwei Reihen
- `effekte.js`: **Karlo** (Karte, Coach; `karlo(stimmung, narrenkappe)`), Gegner = runde Plakette mit gezeichnetem Porträt aus `avatare.js` (`robo(ist dran, kappe, farbe, zeichen)`: S Sepp, R Resi, V Vroni, X Xaver, L Leni, G Geber, C = Fuchs „Der Computer“; ohne Porträt steht das Zeichen selbst da, bei Stufen I/II/III). Jedes Porträt liegt nur einmal als `<symbol>` in der Seite, der Ring gehört auf `.rand`, sonst liegt er über dem Gesicht, `confetti()`, fliegende Karten (`spots()` merkt Plätze vor dem Neuzeichnen, `flyFrom()` lässt sie zum neuen Platz fliegen)
- **Keine Dauer-Animation auf Teilen innerhalb eines SVG** (das iPhone zeichnet sonst ständig neu, gemessen rund 25 % statt 2 % Prozessor im Leerlauf): Karlo bewegt sich als ganze Figur, das Blinzeln startet `effekte.js` alle paar Sekunden kurz
- Karten und Schachfiguren sind selbst gezeichnet (SVG-Symbole in `spiele/index.html`, `FORM` in `schach.js`), Trumpf immer mit Stern ★
- **Kartennamen im Code**: französisch `H7`, `S14` (großer Buchstabe), deutsch `eO`, `gA`, `hZ` (klein: e Eichel, g Gras, h Herz, s Schellen; A Sau, Z Zehn)
- **Anzeige umbauen statt neu bauen** (`umbau(html)` in `effekte.js`, alle Spiele; Schach/Dame/Mancala über `zeichne(seite,html)`, das beim ersten Mal ganz aufbaut): ändert nur, was anders ist. Kurzlebige Teile (Effekte, geschlagene Figuren) brauchen die Klasse `zug`, sonst räumt es sie weg. Karten bleiben dasselbe Element (`data-id`) und gleiten vom sichtbaren Platz weiter. Nur beim ersten Zeichnen `innerHTML`.
  Karten vom Stapel: `ziehen()` (sammelt, misst erst alle, bewegt dann). Regel: nie abwechselnd messen und ändern, sonst rechnet das iPhone das Layout jedes Mal neu. Bei `animate` mit nur EINEM Bewegungspunkt immer `offset:0` angeben, sonst gilt er als Ende und die Karte springt (war die Ursache des Ruckelns)
- **Tempo prüfen** nach Änderungen am Aussehen (iPhone-Simulator, alt gegen neu, verspätete Bilder zählen): Teuer waren SVG-Kacheln und Verläufe auf vielen kleinen Teilen. `will-change` unter vielen Teilen mit `position` macht aus jedem davon eine Ebene (Schachbrett: viermal so viele Ruckler)
- Funktionsnamen in `effekte.js`/`lernen.js`/`app.js` gelten für alle Spiele: vor neuen Namen prüfen, ob ein Spiel ihn schon als Funktion hat (überschreibt sich sonst)
- **Durak**: 36 Karten, 1 bis 3 Computer-Gegner (Sepp, Resi, Vroni; zu zweit „Der Computer“), jeder gegen jeden. Regelwerk `R` = `{n, wer:'alle'|'nachbarn', schieben, erst5}`, einstellbar unter `#durak/regeln` (fertige Regelwerke in `WERKE`), gespeichert unter `durak.regeln`, gilt ab dem nächsten Spiel; jedes laufende Spiel hat sein eigenes `g.R`.
  **Runder Tisch** (`durak.css`, Namen mit `du-`): du unten, Gegner im Uhrzeigersinn links/oben/rechts (`platz()`, Höhe der seitlichen Plätze in `HOCH`), Pfeil am Tischrand vom Angreifer zum Verteidiger (`pfeil()`, rechnet mit der gemessenen Tischgröße aus `messen()`), Rolle unter jedem Namen (`rolle()`), wer nicht nachlegen darf, steht auf „Pause“. Die Bühne nimmt die Resthöhe, damit nichts scrollt. Derselbe Tisch in klein für die Lektionen (`kreis()`)
  Runde endet mit `phase:'ende'`, abgeräumt wird mit `raeum()`. Zu dritt/viert wird übersprungen, wer nichts nachlegen kann. Alte Spielstände wandelt `Durak.alt(g)` um. Bist du zu dritt/viert fertig, ist das Spiel für dich gewonnen und der Rest wird sofort ausgespielt
- **Schach**: alle Regeln (Rochade, en passant, Umwandlung, Patt, 50 Züge, Wiederholung); Züge geprüft mit `Schach.perft` (Startstellung Tiefe 4 = 197281). Stufen Leicht/Mittel/Schwer, „Zug zurück“, Warnung bei bedrohten Figuren, Farbe wählbar
  Lernen in 3 Etappen (`ETAPPEN`: 14 Lektionen + 6 Mini-Spiele wie das Bauernrennen) und tägliche Kurzübung `#schach/heute` (5 von 76 Aufgaben, `SCHACH_AUFGABEN` in `schach-ueben.js`; Falsches kommt nach 1 und 3 Tagen wieder; gespeichert in `mini`/`ueb`). Zusatz-Stufe `anfang` („Sehr leicht“, Elo 300 geschätzt, für neue Spieler vorgewählt).
  Echte Züge immer über `zeig()` anzeigen (Bewegung und Effekte). Das Brett füllt `.sc-platz` = Resthöhe, damit in Lektion, Spiel und Rückblick nichts scrollt. CSS in `schach.css`, beginnt mit `sc-`. Die Holzmaserung ist ein PNG (`holz-schach.png`, Zeichnung in `holz-schach.svg`): als SVG rechnete das iPhone sie für jedes Feld neu. Sie liegt als EINE Platte unter dem Brett (`.brett::before`), Felder sind durchsichtig und bekommen nur Tönungen
- **Elo** (nur Schach, `#schach/elo`): Zahl für die eigene Spielstärke, ändert sich nach jeder Partie im normalen Spiel (`eloZaehlen`, Start 800, K 40, ab 30 Partien 20), dazu ein Rechner für echte Partien.
  Die Stärke der Computer-Stufen (`ELO_COMP` in `schach.js`) ist geschätzt, nicht offiziell. Gespeichert unter `partie.elo:{r,n,last:[…5]}`
- **Mitwachsender Computer** (nur Schach, Zusatz-Stufe `elo`, `P.bot` = seine Elo in dieser Partie, höchstens `Schach.ELO_MAX` 1700): spielt immer mit deiner aktuellen Elo. `nachElo` in `schach-regeln.js` mischt pro Zug zwischen zwei Stufen; je höher die Elo, desto seltener der schwächere Zug.
  Eine Stufe erscheint in der Auswahl, sobald sie in `course({stufen})` steht (Text oder Funktion); Name und Farbe in `LEVEL_NAME`/`LEVEL_COLOR`
- **Rückblick** (nur Schach, `#schach/rueckblick`): zeigt höchstens die 3 teuersten eigenen Züge der letzten Partie (auch Übungsspiel und Aufgeben) mit „Dein Zug“ / „Besser“ zum Vorspielen.
  Bewertet mit `Schach.urteil` (erst alle Züge kurz, dann die auffälligen genauer, im Hintergrund über `denken`); Fehler ab 1,3 Bauern (`FEHLER`). Gespeichert unter `schach.letzte:{moves,me,erg,funde}`
- **Vorab-Zug** (nur Schach online): Anschluss `vorab:{geplant,weg,los,stand,tipp}` in `partie(k)`, beschrieben im Kopf von `online.js`; Dame und Mancala haben ihn nicht. `Schach.vorab(s,f)` = alle Felder, die nach irgendeinem Zug des Gegners möglich wären. Der Plan bleibt auf dem eigenen Handy und geht erst beim Ausführen als normaler Zug raus. Neuladen und ein Angebot für Unentschieden heben ihn auf, Umwandlung immer zur Dame. Markierung `sc-vor`
- **Material-Zähler** (`lost()` in `schach.js`): geschlagene Figuren in Grüppchen, dahinter „+3“ = Vorsprung nach dem, was auf dem Brett steht (`PUNKTE`). Verwandelte Bauern gelten nicht als geschlagen. `.lost` benutzt auch Dame, Regeln dafür deshalb nur mit `body[data-spiel=schach]`
- **Einstellungen** (`einstellungen.js`, Zahnrad nur auf der Startseite): Darstellung, Fortschritt sichern, Was ist neu? (Punkt am Zahnrad = ungelesen, `data-neues`). Was nur ein Spiel betrifft, bleibt dort unter „⋯“
- **Fortschritt sichern** (`sichern.js`, in den Einstellungen): ganzes `store` als JSON (`app:"spielebeibringer", version:1`) speichern/laden. Die Kennung heißt absichtlich noch wie früher (Spielebeibringer), damit alte Sicherungen gültig bleiben. `pruefen()` übernimmt nur bekannte Spiele und passende Arten von Werten und entfernt `< > "`; danach wird neu geladen
- **Am Computer** (Ende von `spiele/style.css`): zwei Spalten, links Tisch/Brett und Handkarten, rechts Karlo, Text und Knöpfe; Auswahl dreispaltig, Übersicht mit Lernpfad rechts. Ein Spiel muss ab 1000×600 ohne Scrollen passen (`--hoch` = Platz unter der Kopfzeile)
- **Am PC mit Maus** ist der `body` auf `overflow:clip` (`spiele/style.css`): Effekte ragen kurz unten hinaus, sonst blitzt der Scrollbalken auf und alles springt zur Seite
- **Zu zweit an einem Handy** (Schach, Dame, Mancala; `#<spiel>/zuzweit`): gemeinsamer Baustein `zuZweit({id,D,farben,start,steine,partie(k)})` in `zuzweit.js` → `{zeile,seite}`; jedes Spiel liefert nur seinen Teil (`partie`).
  Ohne Computer, ohne Internet, zählt nicht für Elo und Statistik. Zwei Ansichten: `drehen` (Handy weitergeben, Brett dreht sich nach jedem Zug) und `tisch` (Handy liegt dazwischen, Gegenüber steht auf dem Kopf).
  Seite 0 = fängt an/Weiß, 1 = die andere. Gespeichert unter `<spiel>.zuzweit:{namen,weiss,ansicht,st,game:{moves,w}}`. Namen sind eingetippter Text: nur über `esc()` anzeigen. CSS beginnt mit `zz-`
- **Online mit Freunden** (`#<spiel>/online`, Link mit Code `#<spiel>/online/<CODE>`; nicht bei Drei Reihen). Zwei Bausteine, gemeinsame Teile in `Online` (`online.js`: Datenbank, Codes, `ausgang` = Verschicken, `zuhoeren`):
  **`onlineSpiel`** (`online.js`) für Dame, Schach, Mancala: genau zwei Spieler, benutzt dieselbe `partie(k)` wie `zuZweit`, dazu `fremd(zug)` und `nachspielen` mit Anzahl gültiger Züge.
  **`onlineRunde`** (`online-runde.js`, Kopf lesen) für Durak, Schafkopf, Watten, Poker, Blackjack, Liar’s Dice: 2 bis 6 Plätze, freie spielt der Computer. Benutzt dieselbe `game(P)` wie das Spiel gegen den Computer, `P.netz` = `k` (Namen, Züge, Schluss-Seite). `P.netz` heißt absichtlich nicht `online`, das ist der gespeicherte Teil in `D.online`.
  Im Raum stehen nur Zufallszahl, Einstellungen und Zugliste; jedes Handy spielt sie mit festem Zufall nach. Deshalb: Alles Zufällige nur in `neu`/`weiter`/`zug`, nie abhängig von Uhrzeit oder Gerät, und **nach Änderungen an Regeln müssen alle dieselbe Version haben** (sonst `version` in `onlineRunde` erhöhen, dann kommt ein klarer Hinweis). Neue Felder mit Platznummern immer auch in `drehen` ergänzen.
  Name an einem Platz = Mensch, kein Name = Computer (Züge rechnet das Handy des Wirts, ist es weg, springt ein anderes ein). Fremde Karten rechnet jedes Handy mit, sie dürfen nie in die Anzeige oder ins HTML (Vertrauen reicht, kein eigener Server).
  Eine Einstellung in `einst` kann mit `frei:{name,klein,sauber,text}` auch eine eingetippte Zahl erlauben. `sauber` läuft auf jedem Handy und darf nur von der Zahl abhängen.
  Die Partien liegen in einer Firebase Realtime Database (kostenloser Tarif, Konto nur bei Alex), angesprochen ohne Bibliothek über `fetch` und `EventSource`. Adresse in `ONLINE_DB` (kein Geheimnis; leer = Online-Spiel ausgeblendet). Schutzregeln: `firebase-regeln.json`, gelten für alle Spiele; nur bei einer Änderung dort in der Firebase-Konsole neu einfügen (Alex macht das am Mac, am Handy lässt sich nicht alles markieren).
  Regel: nur dazuschreiben, nie ändern. Jeder eigene Zug kommt erst in `D.online.offen` (gespeichert) und wird so lange gesendet, bis er angekommen ist. Alles vom anderen Handy läuft durch `pruefe()` und die Spielregeln, Namen nur über `esc()` bzw. bereinigt (`sauber`).
  Bild und Rahmen reisen als EIN unsichtbares Zeichen am Ende des Namens mit (`mitBild`, zusammen höchstens 12 Zeichen wegen der Schutzregeln). Namen aus dem Raum deshalb immer über `Profil.ohne()` lesen, verglichen wird der rohe Text (`x.roh`).
  Ist jemand weg (Akku leer): „⋯“ → „Mitspieler ist weg?“ (`istWeg`) erklärt es und gibt den Platz an den Computer. Eigenes Fenster, weil das Menü bei Poker sonst zu lang wird. Das Namensfeld kommt für beide Bausteine aus `Online.nameKarte`.
  Zählt nicht für die Statistik der Stufen, aber für Münzen und Freunde. Wer als Letzter geht, löscht den Raum. CSS beginnt mit `on-`. Einzige Ausnahme von „keine Server“. Der frühere Versuch über PeerJS (direkte Verbindung) scheiterte am Mobilfunk
- **Computer denkt im Hintergrund** (`denker.js`, Web Worker): Züge nie direkt berechnen, sondern über `denken('<Spiel>','computer',…)` in `lernen.js` (gibt ein Versprechen zurück) – sonst ruckelt die Anzeige bis zu 2 s.
  Nach dem `await` immer prüfen, ob Seite und Stellung noch dieselben sind (`alive && s===bei`). Neues Spiel: Regel-Datei auch in `denker.js` und `DENKER` eintragen. Regel-Dateien deshalb ohne `document`/`store`
- Anschlüsse in `course({...})` für Eigenes: `zusatz()` (HTML unter Übersicht und Stufenwahl), `seiten:{name:fn}` (eigene Adresse `#<spiel>/name`), `gezaehlt(P,erg)` (nach jedem Ergebnis im normalen Spiel), `beendet(g,erg)` (Partie des normalen Spiels, kurz bevor sie gelöscht wird), `extra` in `endScreen`
- **Schafkopf**: zu viert (Sepp, Resi, Vroni), lange Karte (32), Sauspiel mit Rufsau-Regeln (suchen, nicht abwerfen, davonlaufen ab 4), Wenz, Farbsolo. Vereinfacht: jeder sagt genau einmal an, sagen alle „Weiter“, wird neu gegeben; kein Ramsch, kein Geld. Computer sagen mutiger an (`bidAdvice(hand, true)`), als Karlo rät
  Online: 4, 8 oder 16 Runden (Vielfache von 4, damit jeder gleich oft Geber ist), Punkte pro Runde (`punkte`): Sauspiel ±1, wer allein spielt ±3. Sagen alle „Weiter“, zählt die Runde nicht
- **Schafkopf-Karten**: `spiele/karten/<karte>.svg` (32 eigene Zeichnungen im bayerischen Stil, z. B. `eO.svg`, `sA.svg`, `hZ.svg`), keine fremden Kartenbilder verwenden (Rechte). Umschaltbar unter „⋯“: `schafkopf.cards` = `bild` / `einfach`.
  Hand (`.hand.acht.gross`): eine Reihe, Karten überlappen sich (`--k` = Anzahl); Buchstabe, Farbe und Trumpf-Stern stehen deshalb am linken Rand.
  Legen in zwei Schritten: 1. Tipp zieht die Karte heraus (`pull()`, Klasse `raus`), 2. Tipp auf die Karte oder auf „Hier ablegen“ legt sie (`lay()`). Bei `einfach` liegen die Karten nebeneinander, ein Tipp genügt
- **Watten**: bayerisch, zu viert (Resi ist Partnerin), 32 Karten, je 5, dieselben Kartenbilder und dieselbe Einstellung wie Schafkopf (`schafkopf.cards`). Kritische Maxi/Belli/Spitz, Vorhand nennt den Schlag, Geber den Trumpf, 3 Stiche = 2 Punkte, Partie bis 11 (zählt als EIN Ergebnis).
  Erhöhen immer um 1, abwechselnd; ab 9 Punkten „gespannt“ (Runde zählt 3, kein Erhöhen, Aussteigen für 2). „Trumpf oder Kritisch“ nur, wenn der Hauptschlag die erste Karte der Runde ist. Kein Deuten, kein Tauschen, keine „Schönere“.
  Abzeichen auf den Karten statt nur Stern: 1 Maxi, 2 Belli, 3 Spitz, 4 Hauptschlag, 5 Blinde, ★ Trumpf (`rang()`). CSS beginnt mit `wt-`, Tisch und Hand kommen vom Schafkopf
  Online: Plätze 0 und 2 gegen 1 und 3, im Warteraum tauschbar. Auf Erhöhen antwortet der Nächste; ist das ein Computer und sein Partner ein Mensch, der Mensch (`an` im Zug, `antwort()`)
- **Schafkopf** (Eichentisch) und **Watten** (Loden) haben eigene CSS-Dateien; Karten in der Tischmitte und die Effekte `skSetzen`/`skSammeln`/`skPlus` stehen in `schafkopf.css`/`schafkopf.js` und gelten auch für Watten. Tischhöhe = `--H`, die Platte ist eine eigene Ebene (`.sk-platte`).
  `.tisch` selbst darf kein `will-change`/`z-index` bekommen, sonst verschwinden fliegende Karten hinter der Sprechblase
- **Dame**: 8x8, 12 Steine, Weiß beginnt. Schlagzwang mit freier Wahl, Steine schlagen nur vorwärts, Dame zieht beliebig weit und landet direkt hinter dem geschlagenen Stein; geschlagene Steine verschwinden erst am Zugende; Umwandlung beendet den Zug.
  Unentschieden: 3x gleiche Stellung, 25 Züge je Seite nur mit Damen ohne Schlagen, 1 Dame gegen 1 Dame (außer auf a1/h8). Geprüft mit `Dame.perft` (Startstellung Tiefe 7 = 179740).
  Gespeichert wird nur die Zugliste („c3-d4“, „c3xe5xg7“). Lektions-Schritte zusätzlich `move`, `squares`, `men`. Aussehen in `dame.css` (Feldfarbe nur über `--f`), Steine zeichnet `piece()` (bewusst glatte Scheiben ohne Rillen und Punkte), Effekte `schmuck()`: normale Züge schlicht, große Effekte nur ab 3 geschlagenen Steinen, bei Umwandlung und Sieg. Eigenes beginnt mit `dm-`
- **Mancala** (Variante Kalaha): 6 Mulden mit je 4 Steinen, Brett hochkant (links du, unten deine Kalaha 6; Mulde gegenüber von i = 12−i). Extrazug, Fangen nur wenn gegenüber etwas liegt, Reststeine gehören der eigenen Seite.
  Es wird abwechselnd angefangen (`first`, pro Spielart gemerkt). „Schwer“ rechnet absichtlich nur 7 Züge weit (am Ende genau), ohne Grenze wäre es fast unschlagbar. Gespeichert: `{first, moves:[Mulden]}`. Lektions-Schritte `sow`, `land`, `find`; CSS beginnt mit `mc-`. Aussehen in `mancala.css` (Muldenhöhe am Handy `--mh`, `--rest` = alles außer den acht Reihen), Schriftzüge in `rufen()`; die Steine sind fertige kleine Bilder (`glassteine.png`, Farben auch in `GLAS` in `mancala.js`), das Holz ist eine einzige Platte (`.mc-holz`) auf eigener Ebene
- **Kartendesigns** für die Spiele in `BLATT_SPIELE` (`app.js`: Durak, Poker und Blackjack). Auswählbar in der Übersicht und unter „⋯“, gespeichert unter `store.blatt`, gilt für alle diese Spiele:
  `fr` = **Klassisch**, `dracula` = **Dracula** (Nachtschwarz, Knochenweiß, Blutrot; Figuren aus rumänischen Sagen, alles eigene Zeichnungen, nichts aus Filmen oder Spielen), `sage` = **Dunkle Sage** (kantige, gespiegelte Fantasy-Figuren auf Silbergrau; Stil angelehnt an ein Sammlerdeck, Figuren und Zeichen aber eigene, nichts aus The Witcher übernehmen). Je 52 Karten + Rückseite in `spiele/karten/<design>/`, alles selbst gezeichnet.
  Neues Design: Ordner anlegen, in `BLAETTER` (`app.js`), als `[data-blatt=…]` in `casino.css` und in `sw.js` eintragen. Bildname immer über `kartenBild(c)`. Bei `fr` sind Wert und Farbzeichen HTML über dem Bild, bei `sage` und `dracula` stecken sie im Bild (`--ecke`).
  **Der Tisch passt zum Kartendesign**: `body[data-spiel=…][data-blatt=sage|dracula]` ändert nur Filz, Linien und Rand (Durak in `durak.css` über `--du-…`, Poker in `poker.css`, Blackjack in `casino.css`; hell braucht eigene Werte). Dezent halten, Form und Muster bleiben. Neues Kartendesign: diese drei Stellen mit ergänzen
  Viele Linien ruckeln als SVG beim Austeilen (gemessen 11 % statt 1,5 % verspätete Bilder): deshalb sind Rückseiten und bei `sage` und `dracula` Bube bis Ass PNG (320×454), die Zeichnungen dazu liegen in `karten/<design>/vorlage/`
- **Gemeinsam für Poker und Blackjack:** `casino.js` (`chip`, `stapel`, `betrag`, Auswahl des Kartendesigns) und `casino.css` (weinroter Tisch `.ca-tisch`, gilt so nur für Blackjack; Poker überschreibt ihn in `poker.css` mit Mitternachtsblau und Lederrand, `--lehne` = Breite der Armlehne). Nur Spiel-Chips, kein echtes Geld, keine Käufe
- **Poker** (Texas Hold’em, No Limit): 1 bis 5 Computer (Sepp vorsichtig, Resi mutig, Vroni geht mit, Xaver blufft, Leni ausgeglichen). Turnier (1.000 Chips, Blinds steigen alle `tempo` Hände) oder Freies Spiel (2.000 Chips, Nachladen, zählt nicht für die Statistik), einstellbar unter `#poker/tisch`, gespeichert unter `poker.tisch`.
  `phase` = `setzen` / `karten` / `ende`; Züge nur über `Poker.apply`, Karten aufdecken mit `weiter`, neue Hand mit `naechste`, Nebentöpfe rechnet `toepfe`. Computer bekommen nur `Poker.sicht(g)` (ohne fremde Karten und Stapel) und spielen dann zufällig zu Ende (Schwer 3.000 Durchläufe).
  **Bluffen**: einstellbar (`poker.tisch.bluff` = nie/selten/normal/oft, Faktor in `BLUFF`, dritter Wert von `Poker.computer(v,stufe,bluff)`), gilt sofort. Bei „normal“ setzen sie mit schwacher Hand gemessen etwa 6 % (Leicht), 10 % (Mittel), 20 % (Schwer); auf Leicht und Mittel bluffen Xaver und Resi am häufigsten
  Geprüft mit allen 2.598.960 Fünf-Karten-Händen und 60.000 Zufallshänden; nach Änderungen an Bewertung oder Computer wiederholen. Lektions-Schritte zusätzlich `funf`, `paare`, `sitz`, `schaetz`; Lektionen nie `start` oder `uebersicht` nennen. Effekte in `poker.js` unter „Bewegung und Effekte“ (`allIn`, `finale`, `auszahlen`, `haufen`). CSS beginnt mit `pk-`
  Online (`create({netz:true,…})`): Turnier oder freies Spiel mit 10/20/40 Händen, alle werden von selbst nachgeladen, Rangliste `rangliste`. Verdeckt gebliebene Karten stehen im „Verlauf“ als `zu` und werden nie gezeigt. Mischen läuft über `Math.random`, das der Baustein festlegt
  **Karten verstecken** (`poker.zu`): Antippen der eigenen Karten deckt sie zu oder auf und bleibt über die Hände hinweg so; Gedrückthalten zeigt sie nur kurz. Beim Aufdecken am Ende liegen sie offen
- **Blackjack**: 6 Kartenspiele, Geber steht ab 17 (auch weich), Blackjack 3:2, Verdoppeln auf zwei Karten (auch nach Teilen), Teilen bis 4 Hände, geteilte Asse je eine Karte, keine Versicherung.
  Hände merken sich die Platznummer im Schuh (`g.schuh[i]`), weil es jede Karte sechsmal gibt (`data-id` = `k<Nummer>`). `Blackjack.rat()` = beste Entscheidung mit Begründung, `ev()` = Erwartungswert. Hausvorteil simuliert 0,42 %.
  Die Stufen sind Tische (`TISCH`): Leicht 1000→1500, Mittel 1000→2000, Schwer 1000→2500 in 30 Runden (simuliert etwa 64 / 47 / 20 bis 38 % gewonnen); Werte nur nach neuer Simulation ändern.
  Ablauf `setzen → spielen → geber → ende`, erst speichern, dann zeigen; `sperre()` blockiert Knöpfe, solange etwas fliegt. Effekte (Schuh, Chips, Schriftzug „BLACKJACK“, Einsammeln) führen immer nur zum schon fertigen Zustand; kurzlebige Teile tragen `zug bj-fx` (Glanz, Funken, Schein und Schriftzug aus `zauber.js`: `zug z-fx`) und räumen sich weg, `sperre(ms,fn,true)` ist durch Antippen überspringbar, `g.serie` = Siege in Folge. Übungsspiel = 10 Runden, gewertet nach guten Entscheidungen. CSS beginnt mit `bj-`
  **Mit Freunden** (`blackjack-freunde.js`, Regeln `Blackjack.Tisch`): 2 bis 5 Plätze gegen denselben Geber, 5/10/20 Runden, Höchsteinsatz wählbar. Gesetzt und gespielt wird der Reihe nach, der eigene Einsatz lässt sich vorher festlegen. Wer keine Chips mehr hat, bekommt 1.000 geliehen (zählen in der Bilanz ab). Gewonnen hat die beste Bilanz
  **Tischlimit** (`#blackjack/tisch`, `blackjack.tisch:{limit:'stufe'|'keins'|'eigen',eigen}`): `R.max` 0 = kein Limit, gilt ab der nächsten Partie; Lektionen nie `tisch` nennen. `Blackjack.limit` macht jede Zahl gültig, `auswahl` wählt höchstens 4 passende Chips, `zerlege` teilt einen Betrag auf, `kurzBetrag` (`casino.js`) schreibt große Zahlen kurz (12,5k). Ohne Limit gewinnt man simuliert etwa gleich oft (Leicht 48 bis 63, Mittel 40 bis 48, Schwer 21 bis 38 %).
  Mit Freunden wählt es der Gastgeber (seit `version:2`), Computer setzen dann etwa ein Zehntel ihrer Chips oder mehr, alles höchstens in der letzten Runde
- **Drei Reihen**: eigenes Kartenspiel, nur das Prinzip ist mit Gwint verwandt (3 Reihen, 3 Runden, rechtzeitig passen). Welt, Namen, Texte, Zeichen und alle 108 Zeichnungen sind eigene; nichts aus The Witcher/Gwint übernehmen.
  Dateien: `dreireihen-karten.js` (nur Daten: 5 Völker mit je 14 bis 16 Einheiten und 2 bis 3 Anführern, freie Einheiten, verwandelte Karten in `DR_GESTALT`, Sonderkarten, fertige Decks), `dreireihen-regeln.js` (`DreiReihen`), `dreireihen.js`, `dreireihen.css` (beginnt mit `dr-`). Bilder in `karten/dreireihen/` (PNG 240×341), Zeichnungen dazu in `vorlage/`.
  Karte = `art.nummer` (`kron-ritter.03`). `phase` = `tausch` → `zug` → `rundenende` → … → `ende`; Züge nur über `zug(g,m,ev)`, die Liste `ev` sagt der Anzeige, was sich bewegt. Computer bekommt nur `sicht(g,p)`.
  **Regeln wie im echten Gwint-Kartenspiel** (Alex will damit für Partien mit Freunden üben; Vorlage ist die offizielle Anleitung), nur Karten, Namen und Bilder sind eigene. Kräfte der Völker: Kronland zieht nach gewonnener Runde eine Karte (wie Nördliche Königreiche), Nachtvolk behält nach jeder Runde eine zufällige Einheit auf dem Feld, auch Helden (Monster), Bergvolk bestimmt den Anfänger (`g.waehlt`, `los(g,anf)`; Scoia’tael), Seevolk holt zu Runde drei zwei zufällige Einheiten zurück, keine Helden (Skellige). Uhrvolk gewinnt bei Gleichstand (Nilfgaard).
  Anführer-Fähigkeiten stehen in `chefGeht`/`zug`; `halb` (Meerhexe) und `sperrt` (Regula) wirken von selbst. Mondtang liegt auf dem Horn-Platz und macht aus `wandel`-Karten Bären (`wird`, gleiche Nummer), das Drachenei (`raecher`) wird beim Verbrennen oder Abräumen zur Drachenmutter. Der Spickzettel übersetzt Völker und Fähigkeiten für das echte Spiel.
  Ausgeglichen über die fertigen Decks (simuliert je 46 bis 53 %, Rest unentschieden), Werte nur nach neuer Simulation ändern. Als Zweiter zu spielen bringt etwa 7 Prozentpunkte. Mittel schlägt Leicht etwa 2:1, Schwer schlägt Mittel mindestens 3:1 (mit kurzer Bedenkzeit gemessen).
  Volk, Gegner und eigene Decks unter `#dreireihen/deck` (`dreireihen.tisch:{volk,gegner,decks}`), mindestens 22 Einheiten, höchstens 10 Sonderkarten; ein unfertiges Deck wird durch das fertige ersetzt. Lektionen nie `deck` nennen. Lektions-Schritte zusätzlich `wahl`, `reihe`, `mini`.
  Holz und Pergament liegen auf einer eigenen Ebene (`.dr-platte`), alle Karten auf einer zweiten (`.dr-reihen`); Reihenhöhe `--rh` = Resthöhe, damit nichts scrollt
- **Liar’s Dice** (Kennung `liarsdice`, Regeln `Liars`): Würfelspiel mit Bluffen, 1 bis 3 Computer (Brack vorsichtig, Marisol blufft, Pepe gutgläubig). Je 5 Würfel; höher = mehr Würfel (jede Zahl) oder gleich viele mit höherer Zahl; rufen darf nur, wer dran ist; Verlierer gibt einen Würfel ab und fängt an. Bist du raus, ist die Partie verloren.
  Dateien: `liarsdice-regeln.js`, `liarsdice-bilder.js/.css` (`LiarsBild`), `liarsdice-lernen.js/.css` (`LiarsLernen`), `liarsdice.js/.css`. Würfel, Becher und Tisch sind PNG in `karten/liarsdice/` (Zeichnungen in `vorlage/`), Größe über `--dw` und `--bw`. Alles eigene Zeichnungen und Namen, nichts aus „Fluch der Karibik“ übernehmen. CSS beginnt mit `ld-`
  Einstellbar unter `#liarsdice/tisch` (`liarsdice.tisch:{n,joker,tempo,bluff}`): Gegner, „Einsen sind Joker“ (dann nicht auf Einsen bieten), Tempo, Bluffen. Lektionen nie `tisch` nennen.
  `phase` = `bieten` → `auf` (Becher oben) → `bieten` … → `ende`. Eine entschiedene Partie wird schon beim Ruf gezählt, nicht erst nach dem Aufdecken.
  Computer bekommen nur `sicht(g,p)`; Schwer schätzt fremde Hände aus den Geboten (`haende`) und spielt im Kopf zu Ende (`zuende`), Figuren-Werte in `FIG`. Zu zweit schlägt Mittel Leicht und Schwer Mittel jeweils etwa 3:1; Werte nur nach neuer Simulation ändern (auch, ob Pepe am seltensten ruft und keine Figur deutlich stärker ist).
  Lektions-Schritte zusätzlich `zaehl`, `gebote`, `urteil`, `schaetz`; Prozentzahlen in den Texten gegen `Liars.chance` prüfen. Eigene Ebenen (`will-change`) auf `.ld-gross`, `.ld-sitz`, `.ld-ich`, `.ld-feld`, `.ld-wahl` lassen, sonst malt das iPhone bei jedem Gebot den ganzen Tisch neu
  Online: Platz 0 bekommt als Computer Juna (Figur 4, nur online), gespielt wird bis zum letzten Würfel (`weiter(g,rnd,true)`), wer raus ist, schaut zu
- Computer schauen nie in fremde Karten
- Daten (`spiele-v1`): pro Spiel `{done:{lektion:true}, help, level, played, …, game, partie:{level, me, game, stats:{leicht:{n,w,u},…}}}`; laufendes Spiel wird gespeichert (Durak/Schafkopf ganzer Stand, Schach nur die Zugliste)
- CSS-Klassen gelten für alle Spiele gemeinsam: vor neuen Namen prüfen, ob es sie schon gibt (z. B. `ghost` = Knopf)

## Veröffentlichung
Öffentliches GitHub-Repository `alexr125a/oneatalex`, veröffentlicht über **GitHub Pages** (jeder Push auf `main` geht live).
Online: https://alexr125a.github.io/oneatalex/
