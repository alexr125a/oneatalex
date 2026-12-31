/* Patch Notes für ganz One@Alex: Was ist neu? Angezeigt werden sie auf der Seite neues/, verlinkt in den Einstellungen der Tools.
   Neuer Patch = EIN Eintrag oben in LISTE mit der nächsten nr. Kleinigkeiten zusammenfassen und so schreiben, dass Freunde es verstehen.
   Elemente mit data-neues (Zahnrad, Zeile in den Einstellungen) bekommen die Klasse „neu“, solange der neueste Eintrag nicht gelesen ist.
   Auf dem Gerät: localStorage „oneatalex-neues“ = nr des zuletzt gelesenen Eintrags */
window.Neues=(()=>{
  const KEY='oneatalex-neues';
  const LISTE=[
    {nr:8,datum:'31. Dezember 2026',titel:'Neues Tool: Alex’ Brotbrett',punkte:{
      'Alex’ Brotbrett':['Lerne den Arduino Uno Schritt für Schritt, ganz ohne echtes Board: Bauteile stecken, Programme schreiben und sofort sehen, was passiert.','Sieben Lektionen für Einsteiger, danach drei Projekte: Ampel, Blinker und Einparkhilfe.','Im freien Basteln baust du eigene Schaltungen. Kaputt gehen kann nichts.']}},
    {nr:7,datum:'30. Dezember 2026',titel:'Supersätze und Aufräumen',punkte:{
      Trainingstracker:['Supersätze: Unter „⋯“ zwei Übungen verbinden. Dann wechselst du nach jedem Satz automatisch, die Pause kommt erst nach beiden.','Gewicht und Wiederholungen haben größere Tasten und mehr Platz. Wiederholungen stehen jetzt überall vor dem Gewicht, also „10 × 50 kg“.','Die Meldung bei einem neuen Bestwert füllt nicht mehr den ganzen Bildschirm.','Übungen suchen, beim Bearbeiten der Pläne und im Fortschritt.','Speichern und Laden findest du jetzt in den Einstellungen.','Weniger Einstellungen: Ton, Vibration, „Bildschirm anlassen“ und die Sicherungs-Erinnerung sind weg.'],
      'Fixkosten Optimierer':['Nach dem Laden einer Sicherung stehen sofort wieder die richtigen Beträge da.','Betrag antippen und gleich lostippen.'],
      'Alle Tools':['Beim Speichern am iPhone entsteht keine überflüssige „Text.txt“ mehr.']}},
    {nr:6,datum:'30. Dezember 2026',titel:'Automatische Sicherung und Freunde',punkte:{
      'Alle Tools':['Automatische Sicherung: Einmal einschalten, danach sichert die App deine Daten verschlüsselt von selbst.','Patch Notes: Hier steht ab jetzt, was sich geändert hat.','Die Seiten lassen sich nicht mehr über den Rand hinausziehen.'],
      Trainingstracker:['Neuer Trainingsmodus: immer nur eine Übung auf dem Bildschirm, zur nächsten wischst du weiter.','Gewicht und Wiederholungen vom letzten Mal stehen schon drin.','Übungen lassen sich mitten im Training hinzufügen. Die Muskelfigur ist erstmal weg.'],
      Spielesammlung:['Freundesliste: Code austauschen und mit einem Tipp in eine Partie einladen.','Mit Siegen verdienst du Münzen für Avatare und Rahmen im Shop.','Blackjack mit Freunden und einstellbares Tischlimit.','Schach: Vorab-Zug bei Online-Partien und Anzeige, wer mehr Figuren hat.','Poker: Du kannst deine Karten verstecken, wenn jemand mitschaut.','Einstellungen über das Zahnrad, dort findest du auch „Fortschritt sichern“.']}},
    {nr:5,datum:'29. Dezember 2026',titel:'Online mit Freunden',punkte:{
      Spielesammlung:['Mit Freunden online spielen, jeder auf seinem Handy: Dame, Schach, Mancala, Durak, Schafkopf, Watten, Poker und Liar’s Dice.','Neues Spiel: Liar’s Dice, das Würfelspiel mit Bluffen.']}},
    {nr:4,datum:'28. Dezember 2026',titel:'Drei Reihen',punkte:{
      Spielesammlung:['Neues Spiel: Drei Reihen, ein Kartenspiel mit fünf Völkern.','Drittes Kartendesign „Dracula“, der Tisch passt sich dem Design an.','Bei Poker kannst du einstellen, wie oft die Computer bluffen.']}},
    {nr:3,datum:'26. Dezember 2026',titel:'Poker, Blackjack und neuer Look',punkte:{
      Spielesammlung:['Neue Spiele: Poker und Blackjack.','Jedes Spiel hat seinen eigenen Look, dazu Avatare für die Gegner.','Schach lernst du jetzt mit Mini-Spielen und einer täglichen Kurzübung.']}},
    {nr:2,datum:'24. Dezember 2026',titel:'Die Spielesammlung ist da',punkte:{
      Spielesammlung:['Durak, Schach, Schafkopf, Watten, Dame und Mancala von Grund auf lernen und gegen den Computer spielen.','Schach, Dame und Mancala auch zu zweit an einem Handy.']}},
    {nr:1,datum:'12. Dezember 2026',titel:'One@Alex startet',punkte:{
      'Alle Tools':['Fixkosten Optimierer und Trainingstracker in einer App, auch ohne Internet.']}},
  ];
  const neu=()=>{try{return +localStorage.getItem(KEY)<LISTE[0].nr}catch(e){return false}};
  const melden=()=>document.querySelectorAll('[data-neues]').forEach(e=>e.classList.toggle('neu',neu()));
  const gelesen=()=>{try{localStorage.setItem(KEY,LISTE[0].nr)}catch(e){}melden()};
  addEventListener('pageshow',melden);addEventListener('storage',e=>{if(e.key===KEY)melden()});   // auch beim Zurückkommen von der Seite neues/
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',melden);else melden();
  return {LISTE,neu,melden,gelesen};
})();
