/* Patch Notes für ganz One@Alex: Was ist neu? Angezeigt werden sie auf der Seite neues/, verlinkt in den Einstellungen der Tools.
   Pro Datum genau EIN Eintrag: Gibt es den Tag schon, dort ergänzen und nr um 1 erhöhen, sonst oben neu mit der nächsten nr.
   Kurze Stichpunkte, nur was für die Benutzer wichtig ist (nichts über entfernte Funktionen), so dass Freunde es verstehen.
   Elemente mit data-neues (Zahnrad, Zeile in den Einstellungen) bekommen die Klasse „neu“, solange der neueste Eintrag nicht gelesen ist.
   Auf dem Gerät: localStorage „oneatalex-neues“ = nr des zuletzt gelesenen Eintrags */
window.Neues=(()=>{
  const KEY='oneatalex-neues';
  const LISTE=[
    {nr:20,datum:'1. Januar 2027',titel:'Schachuhr läuft richtig',punkte:{
      Spielesammlung:['Online-Schach mit Uhr: Die Zeit springt nach einem Zug nicht mehr zurück']}},
    {nr:19,datum:'31. Dezember 2026',titel:'Brotbrett und Rommé',punkte:{
      Spielesammlung:['Neues Spiel: Rommé mit 11 kurzen Lektionen, allein oder online mit Freunden','Neues Kartendesign: Traditionell','Handkarten selbst sortieren: Karte an eine andere Stelle ziehen (Durak, Schafkopf, Watten, Drei Reihen, Rommé)','Rommé: Das Ass zählt jetzt immer 10 Punkte','Schach: Bullet mit Uhr, gegen den Computer oder online mit Freunden','Reaktionen: beim Online-Spielen Smileys schicken','Erfolge mit Medaillen in Bronze, Silber und Gold, dazu eine Statistik-Seite im Profil','Neu im Shop: Karten „Goldener Kranich“ mit Goldfolie (1.000 Münzen) und Piratenwürfel für Liar’s Dice (100 Münzen)','Nach Updates werden Karten nicht mehr neu geladen'],
      Brotbrett:['Neues Tool: den Arduino Uno im Simulator lernen','20 Lektionen, von „Was ist Arduino?“ bis zum Servo','Zweites Board zur Wahl: ESP32 mit 16 Lektionen zu VS Code und WLAN','Projekte, freies Basteln und ein Starterkit zum Nachbauen','Nachschlagen: Begriffe, Befehle und das Board zum Antippen','Alle Schaltungen übersichtlicher verkabelt','Läuft flüssiger und braucht weniger Akku','Pins am Handy leichter zu treffen, Strompunkte bleiben auf dem Kabel'],
      'Alle Tools':['Tools öffnen schneller und ohne dunklen Zwischenmoment']}},
    {nr:7,datum:'30. Dezember 2026',titel:'Sicherung, Freunde und Trainingsmodus',punkte:{
      'Alle Tools':['Automatische Sicherung'],
      Trainingstracker:['Neuer Trainingsmodus, eine Übung pro Bildschirm','Supersätze und Übungssuche'],
      Spielesammlung:['Freundesliste mit Einladungen','Münzen, Avatare und Rahmen','Blackjack mit Freunden']}},
    {nr:5,datum:'29. Dezember 2026',titel:'Online mit Freunden',punkte:{
      Spielesammlung:['8 Spiele online spielen, jeder auf seinem Handy','Neues Spiel: Liar’s Dice']}},
    {nr:4,datum:'28. Dezember 2026',titel:'Drei Reihen',punkte:{
      Spielesammlung:['Neues Spiel: Drei Reihen','Neues Kartendesign: Dracula']}},
    {nr:3,datum:'26. Dezember 2026',titel:'Poker und Blackjack',punkte:{
      Spielesammlung:['Neue Spiele: Poker und Blackjack','Eigener Look für jedes Spiel','Schach: Mini-Spiele und tägliche Übung']}},
    {nr:2,datum:'24. Dezember 2026',titel:'Die Spielesammlung ist da',punkte:{
      Spielesammlung:['6 Spiele lernen und gegen den Computer spielen','Schach, Dame und Mancala zu zweit an einem Handy']}},
    {nr:1,datum:'12. Dezember 2026',titel:'One@Alex startet',punkte:{
      'Alle Tools':['Fixkosten-Optimierer und Trainingstracker in einer App']}},
  ];
  const neu=()=>{try{return +localStorage.getItem(KEY)<LISTE[0].nr}catch(e){return false}};
  const melden=()=>document.querySelectorAll('[data-neues]').forEach(e=>e.classList.toggle('neu',neu()));
  const gelesen=()=>{try{localStorage.setItem(KEY,LISTE[0].nr)}catch(e){}melden()};
  addEventListener('pageshow',melden);addEventListener('storage',e=>{if(e.key===KEY)melden()});   // auch beim Zurückkommen von der Seite neues/
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',melden);else melden();
  return {LISTE,neu,melden,gelesen};
})();
