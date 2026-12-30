/* Fortschritt sichern: alles aus der Spielesammlung (Lektionen, Statistik, Elo, laufende Spiele) als Datei speichern und wieder laden.
   Der Knopf dazu steht unten auf der Startseite (renderStart in app.js). */
const SICHER_KEY='spiele-letztes-backup';                                     // nur das Datum der letzten Sicherung
const sicherDatum=()=>{try{const t=localStorage.getItem(SICHER_KEY);return t?new Date(t).toLocaleDateString('de-DE'):null}catch(e){return null}};

// Datei sichern: am Handy über das Teilen-Menü („In Dateien sichern“), am Computer als Download (gleiche Funktion wie im Trainingstracker)
async function saveFile(name,text){
  const file=new File([text],name,{type:'application/json'});
  if(matchMedia('(pointer: coarse)').matches&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],title:name});return 'geteilt'}
    catch(e){if(e.name==='AbortError')return 'abgebrochen'}                   // anderer Fehler → unten normal herunterladen
  }
  const url=URL.createObjectURL(file), a=document.createElement('a');
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  return 'heruntergeladen';
}

/* Eine geladene Datei prüfen. Übernommen wird nur, was zu unseren Spielen gehört und dieselbe Art hat wie hier (Zahl bleibt Zahl, Liste bleibt Liste).
   Aus Texten fliegen < > " heraus, damit eine fremde Datei nichts in die Seite einschleusen kann. */
const istObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const sorte=v=>Array.isArray(v)?'liste':v===null?'leer':typeof v;
const sauber=v=>typeof v==='string'?v.slice(0,200).replace(/[<>"]/g,''):Array.isArray(v)?v.map(sauber)
  :istObj(v)?Object.fromEntries(Object.entries(v).filter(([k])=>k!=='__proto__'&&!/[<>"]/.test(k)).map(([k,x])=>[k,sauber(x)])):v;
function pruefen(datei){
  if(!istObj(datei)||datei.app!=='spielebeibringer'||!istObj(datei.data))return null;
  const passt=(neu,alt)=>Object.fromEntries(Object.entries(neu).filter(([k,v])=>alt[k]===undefined||alt[k]===null||v===null&&k==='game'||sorte(v)===sorte(alt[k])));
  const out={};
  for(const id of Object.keys(games)){                                        // vorher sind alle Spiele geladen (siLaden), sonst kennen wir ihre Werte nicht
    if(!istObj(datei.data[id]))continue;
    const n=out[id]=passt(sauber(datei.data[id]),store[id]||{});
    if(n.partie)n.partie=passt(n.partie,store[id]?.partie||{});
    for(const x of [n,n.partie])if(x&&x.game!=null&&!istObj(x.game))x.game=null;
  }
  if(!Object.keys(out).length)return null;
  out.profil=Profil.laden(datei.data.profil);   // Münzen, Bilder und Freunde. Ältere Sicherungen haben noch keine: dann bleiben die jetzigen
  out.blatt=typeof datei.data.blatt==='string'&&Object.hasOwn(BLAETTER,datei.data.blatt)?datei.data.blatt:blatt();   // Kartendesign: nur bekannte Namen
  return out;
}
// Kurz sagen, was in einem Stand steckt
function standTxt(d){
  let l=0,p=0;
  for(const {id} of SPIELE_LISTE){const x=d[id];if(!x)continue;l+=Object.keys(x.done||{}).length;p+=(+x.played||0)+Object.values(x.partie?.stats||{}).reduce((s,y)=>s+(+y?.n||0),0)}
  const e=+d.schach?.partie?.elo?.r;
  return `${l===1?'1 Lektion':`${l} Lektionen`}, ${p===1?'1 Spiel':`${p} Spiele`}${e?`, Elo ${e}`:''}`;
}

const sicherKarte=()=>`<button type="button" class="card play-card si-karte" data-sichern><span class="g-txt"><b>Fortschritt sichern</b><span>${Sicherung.stand()?`Automatisch: ${Sicherung.kurzText()}`:sicherDatum()?`Zuletzt am ${sicherDatum()}`:'Lektionen, Statistik und Elo'}</span></span><span class="go" aria-hidden="true">→</span></button>`;
function sicherFenster(){
  openDlg(`<div class="sheet-head"><h2>Fortschritt sichern</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <a class="card si-auto" href="../sicherung/"><span><b>Automatische Sicherung</b><small>${Sicherung.kurzText()}</small></span><span aria-hidden="true">→</span></a>
    <p>Dein Stand: <b>${standTxt(store)}</b>. Mit einer Datei kannst du ihn zusätzlich aufheben oder auf ein anderes Gerät mitnehmen.${Profil.stand().ich?' Dein Freundescode steckt mit drin, gib die Datei deshalb nicht weiter.':''}</p>
    <button type="button" class="btn wide" id="siSpeichern">Speichern</button><button type="button" class="btn ghost wide" id="siLaden">Laden</button>
    <input type="file" id="siDatei" accept=".json,application/json" hidden><div id="siInfo" aria-live="polite"></div>`);
  const info=t=>{$('siInfo').innerHTML=`<p class="hint">${t}</p>`};
  $('siSpeichern').onclick=async()=>{
    const d=new Date(), tag=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, name=`spielesammlung-${tag}.json`;
    const wie=await saveFile(name,JSON.stringify({app:'spielebeibringer',version:1,saved:d.toISOString(),data:store},null,2));
    if(wie!=='abgebrochen')try{localStorage.setItem(SICHER_KEY,d.toISOString())}catch(e){}
    if(document.querySelector('.si-karte'))document.querySelector('.si-karte').outerHTML=sicherKarte();
    if($('siInfo'))info(wie==='abgebrochen'?'Sichern abgebrochen.':wie==='geteilt'?'Gesichert. Tipp: Leg die Datei in „Dateien“ unter iCloud Drive ab, dann bleibt sie auch bei einem neuen iPhone erhalten.':`Gespeichert als „${name}“, zu finden in deinen Downloads.`);
  };
  $('siLaden').onclick=()=>$('siDatei').click();
  $('siDatei').onchange=async()=>{
    const f=$('siDatei').files[0];$('siDatei').value='';if(!f)return;
    let roh=null;try{roh=JSON.parse(await f.text())}catch(e){}
    try{await Promise.all(SPIELE_LISTE.map(s=>ladeSpiel(s.id)))}catch(e){return $('siInfo')&&info('Dafür müssen erst alle Spiele geladen werden. Bitte mit Internet nochmal versuchen.')}
    if(!$('siInfo'))return;
    const neu=pruefen(roh);
    if(!neu)return info('Das ist keine Sicherung aus der Spielesammlung. Es wurde nichts geändert.');
    const am=new Date(roh.saved), wann=isNaN(am)?'':` vom ${am.toLocaleDateString('de-DE')}`;
    $('siInfo').innerHTML=`<p><b>In der Datei${wann}:</b> ${standTxt(neu)}</p><p class="hint">Dein jetziger Stand (${standTxt(store)}) wird dadurch ersetzt.</p><button type="button" class="btn wide" id="siJa">Ja, diesen Stand laden</button>`;
    $('siInfo').scrollIntoView({block:'nearest'});
    $('siJa').onclick=()=>{store=neu;save();location.hash='#start';location.reload()};        // neu laden, damit alle Spiele den neuen Stand nehmen
  };
}
