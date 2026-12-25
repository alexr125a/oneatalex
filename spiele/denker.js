/* Hier denkt der Computer-Gegner nach. Diese Datei läuft als „Web Worker“, also in einem eigenen Hintergrund-Prozess neben der App.
   So bleibt die Anzeige flüssig, auch wenn der Computer auf „Schwer“ bis zu zwei Sekunden rechnet.
   Aufruf: denken(…) in lernen.js. Neues Spiel? → seine Regel-Datei hier ergänzen. */
importScripts('durak-regeln.js','schach-regeln.js','schafkopf-regeln.js','watten-regeln.js','dame-regeln.js','mancala-regeln.js','poker-regeln.js');
const SPIELE={Durak,Schach,Schafkopf,Watten,Dame,Mancala,Poker};
onmessage=e=>{
  const {nr,spiel,was,werte}=e.data;
  try{postMessage({nr,zug:SPIELE[spiel][was](...werte)})}catch(x){postMessage({nr,fehler:String(x)})}
};
