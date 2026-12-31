/* Automatische Sicherung für ganz One@Alex. Wird in jedem Tool geladen, bedient wird sie auf der Seite sicherung/ (dort steht auch die Anleitung).
   So läuft es ab:
     1. Beim Einschalten würfelt das Handy einen Sicherungscode (24 Zeichen). Daraus werden zwei Dinge berechnet:
        der ORT der Sicherung in der Datenbank und der SCHLÜSSEL zum Verschlüsseln. Aus dem Ort kann niemand auf Code oder Schlüssel zurückrechnen.
     2. Die Daten aller Tools werden auf dem Handy gepackt und verschlüsselt (AES-GCM) und erst dann hochgeladen. Google sieht nur Zeichensalat.
     3. Auf einem neuen Handy genügt der Code, um Ort und Schlüssel wieder auszurechnen. Ohne Code kommt niemand an die Daten, auch wir nicht.
   In der Datenbank (Firebase, dieselbe wie für die Online-Spiele, Regeln in spiele/firebase-regeln.json):
     sicher/<Ort>/g = Gerät, das hier gerade sichert · sicher/<Ort>/s/<Fach> = {z: Zeit, d: verschlüsselte Daten}
     Fächer: 0 bis 6 = Wochentag (die letzten 7 Tage), m0 bis m2 = Monat (erster Stand der letzten 3 Monate). Ein kaputter Stand überschreibt also nie alles.
   Auf dem Gerät: localStorage „oneatalex-sicherung“ = {code, geraet, zuletzt, monat, abdruck, pause, fehler}. Fehlt es, ist die Sicherung aus. Der Code selbst wird nie hochgeladen. */
window.Sicherung=(()=>{
  const DB='https://onemultiplayer-937e8-default-rtdb.europe-west1.firebasedatabase.app';      // gleiche Adresse wie ONLINE_DB in spiele/online.js
  const KEY='oneatalex-sicherung', NEU='oneatalex-geladen', ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', LANG=24, TAG=864e5, HOECHSTENS=1e6;
  const lies=t=>{try{return JSON.parse(t)}catch(e){return null}}, anzahl=(n,eins,viele)=>`${n} ${n===1?eins:viele}`;
  /* Gesichert wird jeder Eintrag, der mit einem dieser Anfänge beginnt. Neues Tool = eine Zeile dazu. kurz() sagt, was in einem Stand steckt */
  const TOOLS=[
    {name:'Fixkosten',anfang:'fixkosten-',kurz:d=>anzahl(lies(d['fixkosten-v1'])?.items?.length||0,'Posten','Posten')},
    {name:'Training',anfang:'training-',kurz:d=>anzahl(lies(d['training-v2'])?.workouts?.length||0,'Training','Trainings')},
    {name:'Spiele',anfang:'spiele-',kurz:d=>anzahl(Object.values(lies(d['spiele-v1'])||{}).reduce((s,x)=>s+Object.keys(x?.done||{}).length,0),'Lektion','Lektionen')},
    {name:'Brotbrett',anfang:'brotbrett-',kurz:d=>anzahl(Object.keys(lies(d['brotbrett-v1'])?.fertig||{}).length,'Lektion','Lektionen')},
  ];
  const gehoert=k=>k==='oneatalex-theme'||TOOLS.some(t=>k.startsWith(t.anfang));
  const daten=()=>Object.fromEntries(Object.keys(localStorage).filter(gehoert).sort().map(k=>[k,localStorage.getItem(k)]));
  const inhalt=d=>TOOLS.filter(t=>Object.keys(d).some(k=>k.startsWith(t.anfang))).map(t=>`${t.name}: ${t.kurz(d)}`);

  const stand=()=>{try{const s=lies(localStorage.getItem(KEY));return s&&codeLesen(s.code).length===LANG?s:null}catch(e){return null}};
  const merke=neu=>{const s={...stand(),...neu};localStorage.setItem(KEY,JSON.stringify(s));return s};
  const wuerfeln=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>ABC[x%ABC.length]).join('');
  const codeLesen=t=>[...String(t||'').toUpperCase()].filter(c=>ABC.includes(c)).join('').slice(0,LANG), codeSchoen=c=>c.match(/.{1,4}/g).join('-');

  /* ---------- Verschlüsseln ---------- */
  const S=crypto.subtle, text=new TextEncoder();
  async function schluessel(code){                                          // Code → {ort, key}
    const roh=await S.importKey('raw',text.encode(code),'HKDF',false,['deriveBits','deriveKey']), art=info=>({name:'HKDF',hash:'SHA-256',salt:text.encode('oneatalex-sicherung'),info:text.encode(info)});
    const ort=new Uint8Array(await S.deriveBits(art('ort'),roh,256));
    return {ort:[...ort].map(x=>x.toString(16).padStart(2,'0')).join(''),key:await S.deriveKey(art('schluessel'),roh,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
  }
  const strom=async(b,art)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(art)).arrayBuffer());
  async function packen(key,wert){                                          // Aufbau: „g“ (gepackt) oder „r“ (roh), dann 12 Zufallszahlen und die verschlüsselten Daten als Text
    let b=text.encode(JSON.stringify(wert)), art='r';
    if(typeof CompressionStream!=='undefined'){b=await strom(b,new CompressionStream('gzip'));art='g'}
    const iv=crypto.getRandomValues(new Uint8Array(12)), v=new Uint8Array(await S.encrypt({name:'AES-GCM',iv},key,b)), alles=new Uint8Array(12+v.length);
    alles.set(iv);alles.set(v,12);
    let t='';for(let i=0;i<alles.length;i+=32768)t+=String.fromCharCode(...alles.subarray(i,i+32768));
    return art+btoa(t);
  }
  async function auspacken(key,t){                                          // Fehler, wenn der Schlüssel nicht passt oder etwas verändert wurde
    const a=Uint8Array.from(atob(t.slice(1)),c=>c.charCodeAt(0));
    let b=new Uint8Array(await S.decrypt({name:'AES-GCM',iv:a.subarray(0,12)},key,a.subarray(12)));
    if(t[0]==='g')b=await strom(b,new DecompressionStream('gzip'));
    return JSON.parse(new TextDecoder().decode(b));
  }
  async function abdruck(d){const h=new Uint8Array(await S.digest('SHA-256',text.encode(JSON.stringify(d))));return [...h.subarray(0,8)].map(x=>x.toString(16).padStart(2,'0')).join('')}

  /* ---------- Datenbank ---------- */
  async function frage(ort,pfad,wert){                                      // ohne wert: holen · null: löschen · sonst: schreiben
    const stopp=new AbortController(), uhr=setTimeout(()=>stopp.abort(),wert?.d||/d$/.test(pfad)?60000:12000);
    try{
      const r=await fetch(`${DB}/sicher/${ort}/${pfad}.json${wert==null?'':'?print=silent'}`,{cache:'no-store',signal:stopp.signal,...(wert===undefined?{}:wert===null?{method:'DELETE'}:{method:'PUT',body:JSON.stringify(wert)})});
      if(!r.ok)throw Error('Antwort '+r.status);
      return wert===undefined?await r.json():true;
    }finally{clearTimeout(uhr)}
  }

  /* ---------- Sichern ---------- */
  const monat=t=>{const d=t?new Date(t):new Date();return d.getFullYear()*12+d.getMonth()};
  let laeuft=null;
  // sofort = auch, wenn heute schon gesichert wurde. → 'ok' | 'gleich' (nichts Neues) | 'pause' | 'gross' | 'netz' | 'aus'
  const sichern=sofort=>laeuft?sofort?laeuft.then(()=>sichern(true)):laeuft:laeuft=los(sofort).catch(()=>{if(stand())merke({fehler:'netz'});return 'netz'}).finally(()=>{laeuft=null;melden()});
  async function los(sofort){
    const s=stand();if(!s)return 'aus';if(s.pause)return 'pause';
    if(!sofort&&Date.now()-(s.zuletzt||0)<20*36e5)return 'gleich';
    const d=daten(), a=await abdruck(d);
    if(a===s.abdruck&&s.monat===monat()){if(s.fehler)merke({fehler:''});return 'gleich'}
    const {ort,key}=await schluessel(s.code);
    if(await frage(ort,'g')!==s.geraet){merke({pause:true});return 'pause'}                    // inzwischen sichert ein anderes Gerät mit diesem Code: nichts überschreiben
    const paket=await packen(key,{v:1,daten:d});
    if(paket.length>HOECHSTENS){merke({fehler:'gross'});return 'gross'}
    const fach={z:{'.sv':'timestamp'},d:paket};
    // Der Monats-Stand ist der erste im Monat und bleibt dann stehen, auch wenn inzwischen ein neues Gerät sichert
    if(s.monat!==monat()){const m='s/m'+monat()%3, z=await frage(ort,m+'/z');if(!z||monat(z)!==monat())await frage(ort,m,fach)}
    await frage(ort,'s/'+new Date().getDay(),fach);
    if(stand()?.code===s.code)merke({zuletzt:Date.now(),monat:monat(),abdruck:a,fehler:''});
    return 'ok';
  }

  /* ---------- Ein- und ausschalten ---------- */
  const neuerCode=()=>wuerfeln(LANG);
  async function einschalten(code){                                         // auch: „auf diesem Gerät weiter sichern“. Fehler, wenn kein Internet da ist
    const geraet=wuerfeln(8);await frage((await schluessel(code)).ort,'g',geraet);
    localStorage.setItem(KEY,JSON.stringify({code,geraet}));return sichern(true);
  }
  async function ausschalten(){                                             // löscht auch alles im Internet
    const s=stand();if(!s)return;
    const {ort}=await schluessel(s.code);
    if(!s.pause)await Promise.all([...FAECHER.map(f=>frage(ort,'s/'+f,null)),frage(ort,'g',null)]);          // pausiert = die Sicherung gehört jetzt dem anderen Gerät
    localStorage.removeItem(KEY);melden();
  }

  /* ---------- Zurückholen ---------- */
  const FAECHER=['0','1','2','3','4','5','6','m0','m1','m2'];
  async function uebersicht(code){                                          // → [{fach, zeit}], neueste zuerst
    const {ort}=await schluessel(code), z=await Promise.all(FAECHER.map(f=>frage(ort,`s/${f}/z`)));
    const l=FAECHER.map((fach,i)=>({fach,zeit:z[i]})).filter(x=>typeof x.zeit==='number').sort((a,b)=>b.zeit-a.zeit);
    return l.filter((x,i)=>!i||l[i-1].zeit-x.zeit>6e4);                     // der Monats-Stand entsteht zusammen mit einem Tages-Stand: nur einmal zeigen
  }
  async function holen(code,fach){const {ort,key}=await schluessel(code), p=await auspacken(key,await frage(ort,`s/${fach}/d`));if(p?.v!==1||!p.daten)throw Error('Version');return p.daten}
  async function einspielen(code,neu){
    if(stand()?.code===code&&!stand().pause)await sichern(true);            // den jetzigen Stand vorher noch aufheben
    const geraet=wuerfeln(8);await frage((await schluessel(code)).ort,'g',geraet);
    const liste=Object.entries(neu).filter(([k,v])=>gehoert(k)&&typeof v==='string'), alt=liste.map(([k])=>[k,localStorage.getItem(k)]);
    try{for(const [k,v] of liste)localStorage.setItem(k,v)}
    catch(e){for(const [k] of alt)localStorage.removeItem(k);for(const [k,v] of alt)if(v!==null)localStorage.setItem(k,v);throw Error('voll')}
    localStorage.setItem(KEY,JSON.stringify({code,geraet,zuletzt:Date.now()}));
    localStorage.setItem(NEU,Date.now());
  }
  // Wurde inzwischen ein Stand zurückgeholt, hat eine noch offene Seite alte Daten im Kopf und würde sie beim nächsten Speichern zurückschreiben: neu laden
  const seit=Date.now(), veraltet=()=>{if(+localStorage.getItem(NEU)>seit&&!document.documentElement.hasAttribute('data-sicherung-seite'))location.reload()};
  addEventListener('storage',e=>{if(e.key===NEU)veraltet();if(e.key===KEY)melden()});
  addEventListener('pageshow',e=>{if(e.persisted){veraltet();melden()}});

  /* ---------- Anzeige: Jedes Element mit data-sicherung zeigt den Stand als kurzen Text ---------- */
  function wann(t){
    const d=new Date(t), heute=new Date(), tage=Math.round((new Date(heute).setHours(0,0,0,0)-new Date(d).setHours(0,0,0,0))/TAG), uhr=d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
    return tage===0?`heute um ${uhr} Uhr`:tage===1?`gestern um ${uhr} Uhr`:`am ${d.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:d.getFullYear()===heute.getFullYear()?undefined:'numeric'})}`;
  }
  // Achtung, wenn wirklich etwas fehlt: pausiert, zu groß oder seit über 3 Tagen kein Internet
  const achtung=s=>!!s&&(s.pause||s.fehler==='gross'||!s.zuletzt||s.fehler==='netz'&&Date.now()-s.zuletzt>3*TAG);
  function kurzText(){
    const s=stand();if(!s)return 'Ist aus. Antippen zum Einschalten';
    if(s.pause)return 'Pausiert, ein anderes Gerät sichert';
    if(s.fehler==='gross')return 'Zu viele Daten, bitte ansehen';
    return s.zuletzt?`Zuletzt ${wann(s.zuletzt)}`:'Noch nichts gesichert';
  }
  const horcher=[];
  function melden(){
    document.querySelectorAll('[data-sicherung]').forEach(e=>{e.textContent=kurzText();e.classList.toggle('achtung',achtung(stand()))});
    horcher.forEach(f=>f());
  }

  /* ---------- Von selbst: beim Öffnen, beim Zurückkommen, beim Verlassen und wenn wieder Internet da ist ---------- */
  const vonSelbst=()=>{if(stand()&&navigator.onLine!==false)sichern(false)};
  setTimeout(vonSelbst,4000);                                               // erst in Ruhe starten lassen
  document.addEventListener('visibilitychange',vonSelbst);addEventListener('online',vonSelbst);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',melden);else melden();
  return {stand,sichern,neuerCode,einschalten,ausschalten,uebersicht,holen,einspielen,inhalt,daten,codeLesen,codeSchoen,wann,achtung,kurzText,melden,LANG,beiAenderung:f=>horcher.push(f)};
})();
