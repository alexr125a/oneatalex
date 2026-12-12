# One@Alex – Projektkontext für Claude Code

## Worum es geht
Eine Sammlung kleiner Web-Tools unter einem Dach. Die Startseite zeigt eine Kachel pro Tool,
damit man schnell an jedes Tool kommt. Erstes Tool: der **Fixkosten Optimierer**
(früher eigenes Repository `Alex-fixkosten-optimierer` – dessen GitHub-Pages-Seite ist seit 12.12.2026 abgeschaltet, der Code bleibt dort als Archiv).

## So arbeiten wir
- Auf **Deutsch** antworten, jede Code-Änderung kurz und einsteigerfreundlich erklären (was und warum)
- Kleine Schritte, nach jedem Schritt erklären und testen lassen, erst dann committen

## Aufbau
```
index.html, style.css   Startseite mit den Kacheln
manifest.json, sw.js    EINE iPhone-App (PWA) für alle Tools, Offline-Start
icon.svg                One@Alex-Symbol (Vorlage): „@“ mit einer „1“ in der Mitte, Orange auf Schwarz
icon-*.png              App-Symbol, aus icon.svg erzeugt (macOS: qlmanage -t -s 512 -o <ordner> icon.svg)
fixkosten/              Fixkosten Optimierer (index.html, style.css, app.js)
training/               Trainingstracker (index.html, style.css, app.js, logo.svg)
```
- Einfaches HTML/CSS/JS ohne Framework und ohne Bau-Schritt
- Jedes Tool ist ein **eigener Ordner** mit eigenem `index.html`, `style.css`, `app.js` und läuft für sich
- Die Startseite verlinkt nur auf die Ordner (keine iframes)
- Jedes Tool hat oben einen „← One@Alex“-Knopf (`class="home-btn"`, Pille mit `../icon.svg`, `href="../"`), meldet `../sw.js` an und nutzt `../manifest.json` und `../icon-*.png`
- Gemeinsame Optik: Name **One@Alex**, Schrift Figtree, **immer dunkel** (Schwarz `#0a0a0a`, Karten `#151515`), Akzentfarbe Orange `#ff6b00`
- Animationen: Easing `cubic-bezier(.22,1,.36,1)`, immer `prefers-reduced-motion` beachten. Kachel-Klick auf der Startseite: Leuchtwelle + Kachel hebt sich, dann Seitenwechsel; `@view-transition{navigation:auto}` in jeder `style.css`
- Kachel-Schild „In Entwicklung“ (`.badge`) am Trainingstracker – vorübergehend, später in `index.html` löschen
- Hintergrund: zwei schlichte Linienpaare aus `bg.svg` (je eine orange Welle + kaum sichtbare graue Begleitlinie), eingebunden per `body::before` am Ende jeder `style.css` – in neue Tools mitkopieren (Pfad `../bg.svg`)
- Fixkosten behält in seiner Überschrift sein eigenes Symbol `fixkosten/logo.png`

## Neues Tool hinzufügen
1. Ordner anlegen, z. B. `haushaltsbuch/` mit `index.html`, `style.css`, `app.js`
2. In `index.html` des Tools: `../manifest.json`, `../icon-180.png`, „← One@Alex“-Knopf, `../sw.js` anmelden
3. Kachel in der Start-`index.html` ergänzen
4. Dateien des Tools in `FILES` in `sw.js` ergänzen
5. Eigenen `localStorage`-Schlüssel wählen (z. B. `haushaltsbuch-v1`)

## Wichtig: Daten
- Alle Daten bleiben **lokal auf dem Gerät** (`localStorage`) – keine Server, keine Konten
- Alle Tools teilen sich einen `localStorage` (gleiche Adresse) → **jedes Tool braucht eigene Schlüssel**.
  Belegt: `fixkosten-v1` (+ übrige in `fixkosten/app.js`), `training-v2`, `training-letztes-backup`
- Auf dem iPhone hat jede Home-Bildschirm-App eigenen Speicher: Daten aus der alten Fixkosten-App
  kommen per Export → Import ins Toolkit
- Jedes Tool speichert **nach jeder Änderung automatisch** und fordert beim Start dauerhaften Speicher an (`navigator.storage.persist()`)
- „Speichern“ nutzt `saveFile()`: am Handy das Teilen-Menü („In Dateien sichern“ → iCloud Drive), am Computer normaler Download. In neue Tools mitkopieren
- Service-Worker-Ablage heißt `alex-toolkit` (nicht `fixkosten-app`, das gehört der alten App)

## Fixkosten Optimierer
Funktionen siehe CLAUDE.md im alten Repository `Alex-fixkosten-optimierer`; Kurzform:
Fixkosten erfassen (monatlich/vierteljährlich/jährlich), Optimieren-Ansicht mit Ersparnis,
optionales Netto-Einkommen, Kategorien mit Kuchendiagramm, Export/Import als JSON.

## Trainingstracker
- Bereiche: **Training** (`#training`), **Kalender** (`#kalender`), **Fortschritt** (`#fortschritt`); dazu `#einheit` (ein Training tracken) und `#plaene` (Pläne bearbeiten)
- **Pläne** mit Tagen und Übungen; Vorlagen **Push Pull Legs** und **Upper Lower** (beim ersten Start beide angelegt, beim neuen Plan wählbar)
- **Übungen gibt es nur einmal** (`exercises` mit id); Pläne/Tage verweisen nur auf die id → Daten zu einer Übung sind planübergreifend.
  Gleicher Name (Groß/klein egal) = gleiche Übung
- Training: Plan wählen → „Welcher Tag ist heute?“ → pro Übung „Letztes Mal …“, Sätze, Eingabe (Vorschlag aus letztem Satz). Übung zum Tag hinzufügen geht direkt im Training
- Kalender: Monatsansicht, Trainingstage orange mit Tagesname; Tag antippen → Sätze, Volumen, Bearbeiten/Löschen
- Ruhetage: vergangene Tage ohne Training (ab `since`) gelten automatisch als Ruhetag; im Kalender änderbar auf „Ausgelassen“ (`marks`), dort auch „Training nachtragen“
- Im Training: **Pausen-Timer** nach jedem Satz (Zeit wählbar, ±15 s; Ende = Vibration + Piepton – am iPhone nur per Schalter-Trick ab iOS 18 und nicht bei gesperrtem Bildschirm),
  **Trainingsuhr** ab dem ersten Satz, optionale **Aufwärmsätze** (`warm:true`, zählen nirgends in Statistik/Volumen/Bestwert),
  Satz antippen = ändern, „Sätze vom letzten Mal übernehmen“, „⋯“ pro Übung: Muskelgruppe, **Ziel** (Sätze × Wdh. von–bis → Hinweis +2,5 kg), **Notiz**, „Nur heute ersetzen“ (`session.swap`)
- Fortschritt zusätzlich: **Sätze pro Muskelgruppe** pro Woche und **Körpergewicht** mit Diagramm
- Startansicht zeigt „Diese Woche“ (Mo–So mit Status, Trainings, Volumen); Bestwert → kurze Meldung (Toast)
- Fortschritt: Übung / Wert (schwerster Satz, geschätztes Maximum nach Epley, Volumen) / Zeitraum, Kennzahlen, SVG-Liniendiagramm (keine Bibliothek)
- Daten (`training-v2`): `{exercises:[{id,name,group,note,target:{sets,lo,hi}}], plans:[{id,name,days:[{id,name,ex:[ids]}]}], activePlan, workouts:[{id,date,planId,dayId,planName,dayName}], sets:[{id,wid,ex,kg,reps,t,warm?}], marks:{datum:'rest'|'skip'}, since, body:[{date,kg}], settings:{rest,warm}, session}`;
  Trainings ohne Sätze werden entfernt; Plan/Tag löschen lässt Trainingsdaten stehen (Namen stehen im workout)
- Export/Import als JSON (`app:"trainingstracker", version:2`), Rückgängig nach Löschen; bewusst ohne Ranking/Punkte

## Veröffentlichung
Öffentliches GitHub-Repository `alexr125a/oneatalex`, veröffentlicht über **GitHub Pages** (jeder Push auf `main` geht live).
Online: https://alexr125a.github.io/oneatalex/
