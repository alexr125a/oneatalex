/* Hier denkt der Computer-Gegner nach. Diese Datei läuft als „Web Worker“, also in einem eigenen Hintergrund-Prozess neben der App.
   So bleibt die Anzeige flüssig, auch wenn der Computer auf „Schwer“ bis zu zwei Sekunden rechnet.
   Aufruf: denken(…) in lernen.js. Jedes Spiel holt seine Regeln erst beim ersten Zug. Neues Spiel? → hier und in DENKER (lernen.js) ergänzen. */
const SPIELE={Durak:['durak-regeln.js',()=>Durak],Schach:['schach-regeln.js',()=>Schach],Schafkopf:['schafkopf-regeln.js',()=>Schafkopf],Watten:['watten-regeln.js',()=>Watten],
  Dame:['dame-regeln.js',()=>Dame],Mancala:['mancala-regeln.js',()=>Mancala],Poker:['poker-regeln.js',()=>Poker],DreiReihen:['dreireihen-karten.js','dreireihen-regeln.js',()=>DreiReihen],Liars:['liarsdice-regeln.js',()=>Liars],Romme:['romme-regeln.js',()=>Romme]};
const da={};
onmessage=e=>{
  const {nr,spiel,was,werte}=e.data;
  try{
    if(!da[spiel]){const l=[...SPIELE[spiel]], regeln=l.pop();importScripts(...l);da[spiel]=regeln()}
    postMessage({nr,zug:da[spiel][was](...werte)});
  }catch(x){postMessage({nr,fehler:String(x)})}
};
