/* Online gegen einen Freund: jeder am eigenen Handy. Die Partie liegt in einer kleinen Datenbank im Internet (Firebase Realtime Database).
   So läuft es ab:
     1. Einer öffnet einen Raum und bekommt einen Code. In der Datenbank entsteht ein Eintrag raeume/<CODE>.
     2. Der andere gibt den Code ein und trägt sich als zweiter Spieler ein.
     3. Jeder schreibt seine Züge in den Eintrag. Das andere Handy holt sie sich von dort. Die Handys müssen sich also nie direkt finden,
        und niemand muss gleichzeitig online sein: Man kann die App schließen und später weiterspielen.
   Ein Raum sieht so aus (n = Namen, p = Partien 1, 2, …):
     {v:1, spiel:'dame', zeit, n:[Name 0, Name 1], p:{1:{w: Spieler mit Weiß, z:['c3-d4', …], e:{art:'auf'|'remis', von}, r:{von, bei}, m:[true, true]}}}
     z = Züge (mit Schachuhr: „e2e4,573“ = danach noch 57,3 Sekunden übrig) · ab z/4000 stehen die Reaktionen, siehe Online.reaktionen
     o = „uhr:60-1“ nur bei Schach mit Uhr: 60 Sekunden, dazu 1 Sekunde pro Zug
     e = Ende durch Aufgeben, Einigung oder abgelaufene Zeit (art 'zeit') · r = Unentschieden angeboten, bei = nach wie vielen Zügen (gilt bis zum nächsten Zug; abgelehnt = -1 - bei) · m = möchte Revanche
   Was man schreiben darf, prüft Firebase mit firebase-regeln.json. Es gilt: Dazuschreiben ja, Ändern nein.
   Spieler 0 = hat den Raum geöffnet, 1 = ist beigetreten. „Seite“ heißt wie in zuzweit.js: 0 = Weiß, 1 = Schwarz. */

// Adresse der Datenbank. Sie ist kein Geheimnis, geschützt wird über die Regeln. Leer = Online-Spiel ist ausgeblendet
const ONLINE_DB='https://onemultiplayer-937e8-default-rtdb.europe-west1.firebasedatabase.app';

/* ---------- Gemeinsames für beide Online-Bausteine (hier und online-runde.js) ---------- */
const Online=(()=>{
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', LANG=6;                     // ohne I, O, 0 und 1, die verwechselt man leicht
  const neuerCode=(n=LANG)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>ABC[x%ABC.length]).join('');
  const lesen=(t,n=LANG)=>[...String(t||'').toUpperCase()].filter(c=>ABC.includes(c)).join('').slice(0,n);
  const esc=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);            // Namen kommen vom anderen Handy: nie als HTML anzeigen
  const kurz=t=>{let s='';for(const c of t.trim())if((s+c).length<=12)s+=c;return s};
  // Dein Name, wie er im Raum steht: hinten hängt ein unsichtbares Zeichen für Bild und Rahmen (Profil.code), zusammen höchstens 12 Zeichen
  const mitBild=name=>{const c=Profil.code();if(!c)return name;let s='';for(const x of name)if((s+x).length<12)s+=x;return s+c};
  // Unter welchem Namen die Freunde-Statistik zählt. „Spieler 2“ heißt jeder, der nichts eingetragen hat: zählt nicht
  const echt=name=>/^Spieler \d$/.test(name)?'':name;

  // Freundesliste (freunde.js): Sie wird extra geladen und ist vielleicht noch nicht oder gar nicht da
  const fr=()=>typeof Freunde==='undefined'?null:Freunde;
  // Dein Name gilt für alle Spiele und steht im Profil. F = das online-Feld eines Spiels
  const nameLesen=F=>{F.name=kurz(Profil.ohne($('oName').value));if(F.name)Profil.setName(F.name);save();return F.name};

  // Karte „Dein Name“ vor dem Öffnen oder Beitreten, für beide Bausteine gleich
  const nameKarte=name=>`<div class="card el-card"><label class="set-row on-name"><span>Dein Name<small>Ein Spitzname genügt</small></span><input class="el-in zz-name" id="oName" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Name" value="${esc(Profil.name()||name)}"></label>
            <p class="hint on-merk">Nimm jedes Mal denselben Namen. Nur daran erkennen dich die Handys deiner Freunde und zählen eure Siege richtig zusammen.</p></div>`;

  /* ---------- Datenbank: holen, schreiben, zuhören ---------- */
  // code = Raum-Code. Mit Schrägstrich ist es ein anderer Ort in der Datenbank, z. B. „leute/7K2MPQ4X“ (freunde.js)
  const adresse=(code,pfad='')=>`${ONLINE_DB}/${code.includes('/')?code:'raeume/'+code}${pfad}.json`;
  async function frage(url,mehr={}){                                        // wie fetch, gibt aber nach 9 Sekunden auf
    const stopp=new AbortController(), uhr=setTimeout(()=>stopp.abort(),9000);
    try{const r=await fetch(url,{cache:'no-store',signal:stopp.signal,...mehr});return {ok:r.ok,nr:r.status,text:await r.text()}}finally{clearTimeout(uhr)}
  }
  async function hole(code){                                                // → Raum oder null (gibt es nicht)
    const r=await frage(adresse(code));if(!r.ok)throw Error('Antwort '+r.nr);
    return JSON.parse(r.text);
  }
  async function schreib(code,pfad,wert){                                   // → true = gespeichert, false = nicht erlaubt (z. B. steht schon etwas da)
    const r=wert===null?await frage(adresse(code,pfad),{method:'DELETE'}):await frage(adresse(code,pfad)+'?print=silent',{method:'PUT',body:JSON.stringify(wert)});
    if(r.ok)return true;
    if(r.nr===401||r.nr===403)return false;
    throw Error('Antwort '+r.nr);
  }
  // Öffnen und Beitreten: bei schlechtem Netz bis zu dreimal. Kam nur die Antwort nicht an, steht es schon da, dann hat es trotzdem geklappt
  async function schreibSicher(code,pfad,wert,da){
    for(let i=0,unklar=false;;i++)try{return await schreib(code,pfad,wert)||unklar&&da(await hole(code))}
      catch(e){if(i===2)throw e;unklar=true;await new Promise(ok=>setTimeout(ok,600))}
  }
  // Einen Wert in den Baum setzen: setze(raum,'/p/1/z/3','c3-d4') → neuer Raum
  function setze(baum,pfad,wert){
    const teile=pfad.split('/').filter(Boolean), k=teile.pop();
    if(k===undefined)return wert;
    if(!baum||typeof baum!=='object')baum={};
    let x=baum;
    for(const t of teile){if(!Object.hasOwn(x,t)||!x[t]||typeof x[t]!=='object')x[t]={};else if(Array.isArray(x[t]))x[t]={...x[t]};x=x[t]}   // Firebase macht aus 0, 1, 2 … eine Liste. Als Objekt entstehen bei großen Nummern (Reaktionen) keine Lücken
    if(wert===null)delete x[k];else x[k]=wert;
    return baum;
  }
  /* Dem Raum zuhören. neu(raum) kommt bei jeder Änderung, netz(true|false) = verbunden oder nicht.
     Normal hält Firebase eine Leitung offen (EventSource) und meldet jeden Zug sofort. Ist sie weg oder still, wird alle 4 Sekunden nachgefragt.
     Das iPhone kappt die Leitung, sobald die App im Hintergrund ist: Beim Zurückkommen wird deshalb immer frisch geholt */
  function zuhoeren(code,{neu,netz}){
    let baum=null, leitung=null, zeichen=0, versuch=0, stand=0, holt=false, zu=false;
    const da=()=>leitung?.readyState===1&&Date.now()-zeichen<45000;         // Firebase schickt alle 30 Sekunden ein Lebenszeichen
    const melde=()=>{if(!zu)neu(baum)};
    function verbinden(){
      leitung?.close();versuch=Date.now();
      const l=leitung=new EventSource(adresse(code)), gilt=fn=>e=>{if(!zu&&l===leitung){zeichen=Date.now();fn(e)}};
      l.onopen=gilt(()=>netz(true));
      l.addEventListener('keep-alive',gilt(()=>{}));
      l.addEventListener('put',gilt(e=>{const x=JSON.parse(e.data);stand++;baum=setze(baum,x.path,x.data);melde()}));
      l.addEventListener('patch',gilt(e=>{const x=JSON.parse(e.data);stand++;for(const k in x.data)baum=setze(baum,x.path+'/'+k,x.data[k]);melde()}));
      l.addEventListener('cancel',gilt(()=>l.close()));
      l.onerror=()=>{if(!zu&&l===leitung)nachfragen()};
    }
    async function nachfragen(){
      if(holt||zu)return;
      holt=true;const vorher=stand;
      try{const x=await hole(code);if(!zu){netz(true);if(stand===vorher){stand++;baum=x;melde()}}}   // kam inzwischen etwas Neueres? Dann zählt das
      catch(e){if(!zu)netz(false)}
      holt=false;
    }
    const wecken=()=>{if(document.hidden){leitung?.close();leitung=null}else{verbinden();nachfragen()}};
    const uhr=setInterval(()=>{
      if(document.hidden||da())return;
      nachfragen();if(Date.now()-versuch>12000)verbinden();
    },4000);
    document.addEventListener('visibilitychange',wecken);addEventListener('online',wecken);addEventListener('pageshow',wecken);
    verbinden();
    return {setze(pfad,wert){stand++;baum=setze(baum,pfad,wert)},nachfragen,
      start(x){baum=x},
      zu(){zu=true;clearInterval(uhr);leitung?.close();document.removeEventListener('visibilitychange',wecken);removeEventListener('online',wecken);removeEventListener('pageshow',wecken)}};
  }

  /* Ausgang: schickt alles aus F.offen ([[pfad, wert], …]) der Reihe nach ab, bis es geklappt hat. Läuft weiter, auch wenn man die Seite schon
     verlassen hat. wer() → {raum, stand()} der offenen Seite oder null. Gibt senden() zurück */
  function ausgang(F,wer){
    let sendet=false, wecker=null, fehl=0;
    async function senden(){
      clearTimeout(wecker);
      if(sendet||!F.offen.length||!F.code)return;
      sendet=true;
      const code=F.code, [pfad,wert]=F.offen[0];let ok=null;
      try{ok=await schreib(code,pfad,wert);fehl=0}catch(e){fehl++}
      sendet=false;
      if(F.code!==code)return senden();                                     // Raum wurde inzwischen gewechselt
      if(ok===null)wecker=setTimeout(senden,Math.min(1000*2**fehl,10000));
      else{
        if(ok){F.raum=setze(F.raum,pfad,wert);wer()?.raum?.setze(pfad,wert)} // sonst stand dort schon etwas (z. B. kam nur die Antwort nicht an): Es gilt, was in der Datenbank steht
        F.offen.shift();save();if(!ok)wer()?.raum?.nachfragen();
        senden();
      }
      wer()?.stand();
    }
    addEventListener('online',()=>{fehl=0;senden()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden){fehl=0;senden()}});
    return senden;
  }
  // Einladung mit Code und Link verschicken (Teilen-Menü oder Zwischenablage)
  async function teilen(id,code){
    const url=`${location.origin}${location.pathname}#${id}/online/${code}`, text=`Spiel ${games[id].name} mit mir! Raum-Code: ${code}`;
    try{
      if(navigator.share)await navigator.share({text,url});
      else{await navigator.clipboard.writeText(`${text}\n${url}`);const b=main.querySelector('[data-act=teilen]');if(b)b.textContent='Kopiert!'}
    }catch(e){}                                                             // Teilen abgebrochen: nichts tun
  }
  const zeichen=code=>`<div class="on-zeichen" role="img" aria-label="Code ${[...code].join(' ')}">${[...code].map(c=>`<b>${c}</b>`).join('')}</div>`;
  // Bildschirm anlassen, solange man im Raum ist. Gibt eine Funktion zum Beenden zurück
  function wachbleiben(noetig){
    let w=null, zu=false;
    const an=async()=>{if(!navigator.wakeLock||document.hidden||zu||!noetig()||w&&!w.released)return;try{const x=await navigator.wakeLock.request('screen');if(zu)x.release();else w=x}catch(e){}};
    document.addEventListener('visibilitychange',an);an();
    return {an,zu(){zu=true;document.removeEventListener('visibilitychange',an);w?.release().catch(()=>{})}};
  }
  /* ---------- Reaktionen: kurz ein Bildchen zu den anderen schicken ----------
     Sie stehen bei den Zügen, aber weit hinten: z/4000 bis 4999 gehört Platz 0, 5000 bis 5999 Platz 1 und so weiter. So gelten dieselben
     Schutzregeln, und beim Nachspielen der Züge fallen sie nicht auf. Eine Reaktion ist nur eine Nummer aus REAKTION, also sehr klein.
     reaktionen({F, nr(), raum(), name(i), da()}) → {neu(), reihe(), zu()}. neu() nach jeder Änderung rufen, reihe() = Knöpfe für die Schluss-Seite
       F = online-Feld des Spiels · nr = laufende Partie · raum = Zuhörer · name = so heißt Platz i in der Anzeige ('' = du) · da = sind Mitspieler da? */
  const REAKTION=[['👋','Hallo'],['👏','Gut gespielt'],['😂','Lustig'],['🎉','Juhu'],['🍀','Glück gehabt'],['😮','Oha'],['🤔','Ich überlege'],['😢','Schade'],['😡','Ärgerlich'],['⏳','Beeil dich']];
  const reKnoepfe=()=>REAKTION.map(([z,t],i)=>`<button type="button" data-re="${i}" aria-label="${t}" title="${t}">${z}</button>`).join('');
  function reaktionen({F,nr,raum,name,da}){
    const knopf=$('reagieren'), AB=4000;
    let gesehen=null, bei='', zuletzt=0, weg=false;
    const liste=()=>Object.entries(F.raum?.p?.[nr()]?.z||{}).filter(([k,v])=>+k>=AB&&typeof v==='string'&&REAKTION[v]).map(([k,v])=>({k:+k,i:Math.floor((k-AB)/1000),v:+v}));
    // Blase beim Namen des Absenders, sonst oben in der Mitte. Reiner Schmuck, sie verschwindet von selbst
    function zeige(i,v){
      const n=name(i), el=n?[...main.querySelectorAll('b,span,small,i')].find(e=>!e.children.length&&e.textContent.trim()===n&&e.offsetWidth):null, k=el?.getBoundingClientRect(), z=el?lupe(el):1;
      document.querySelectorAll(`.re-blase[data-von="${i}"]`).forEach(x=>x.remove());
      const b=document.createElement('div');b.className='re-blase';b.dataset.von=i;b.setAttribute('role','status');
      b.innerHTML=`<i>${REAKTION[v][0]}</i><span>${esc(n||'Du')}</span>`;
      document.body.append(b);
      const B=b.offsetWidth/2+10, x=k?k.left+k.width/2:innerWidth/2, y=k?k.bottom+6:$('leiste').getBoundingClientRect().bottom+14;
      b.style.left=Math.min(innerWidth-B,Math.max(B,x))+'px';b.style.top=Math.min(innerHeight-90,Math.max(60,y))+'px';
      anim(b,[{transform:'scale(.3)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.6},{transform:'none',opacity:1}],380);
      anim(b.firstChild,[{transform:'none'},{transform:'rotate(-14deg) scale(1.2)'},{transform:'rotate(12deg) scale(1.2)'},{transform:'none'}],700,380);
      setTimeout(()=>{if(calm.matches)return b.remove();b.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14px)'}],{duration:260,fill:'forwards'}).onfinish=()=>b.remove()},2700);
    }
    async function sende(v){
      wahlZu();if(!F.code||Date.now()-zuletzt<2000)return;                  // höchstens alle 2 Sekunden eine
      zuletzt=Date.now();zeige(F.ich,v);
      const code=F.code, p=nr();let n=liste().filter(x=>x.i===F.ich).length;
      for(let i=0;i<3&&n<1000;i++,n++){                                       // steht dort schon etwas (zweites Gerät), die nächste Nummer nehmen
        const pfad=`/p/${p}/z/${AB+F.ich*1000+n}`;
        try{if(await schreib(code,pfad,String(v))){if(F.code===code){F.raum=setze(F.raum,pfad,String(v));raum()?.setze(pfad,String(v));save()}return}}catch(e){return}   // kein Netz: einfach weglassen
      }
    }
    const wahlZu=()=>{$('reWahl')?.remove();knopf.setAttribute('aria-expanded','false')};
    function wahl(){
      if($('reWahl'))return wahlZu();
      const w=document.createElement('div');w.id='reWahl';w.className='re-wahl';w.setAttribute('role','group');w.setAttribute('aria-label','Reaktion schicken');
      w.innerHTML=`<div class="re-reihe">${reKnoepfe()}</div><label><span>Von anderen zeigen</span><input type="checkbox" ${store.reAus?'':'checked'}></label>`;
      document.body.append(w);knopf.setAttribute('aria-expanded','true');
      const k=$('leiste').getBoundingClientRect();w.style.top=k.bottom+8+'px';w.style.right=Math.max(12,innerWidth-k.right)+'px';
      w.querySelector('input').onchange=e=>{store.reAus=!e.target.checked;save()};
      anim(w,[{opacity:0,transform:'translateY(-8px) scale(.94)'},{opacity:1,transform:'none'}],220);
    }
    const tipp=e=>{
      const b=e.target.closest('[data-re]');
      if(b){e.stopPropagation();return sende(+b.dataset.re)}
      if(knopf.contains(e.target)){e.stopPropagation();return wahl()}
      if($('reWahl')&&!e.target.closest('#reWahl'))wahlZu();
    };
    document.addEventListener('click',tipp,true);
    return {
      neu(){
        if(weg)return;
        const p=F.code+'/'+nr(), l=liste();knopf.hidden=!(nr()&&da());if(knopf.hidden)wahlZu();
        if(bei!==p||!gesehen){bei=p;gesehen=new Set(l.map(x=>x.k));return}   // beim Öffnen nichts Altes zeigen
        const frisch=l.filter(x=>!gesehen.has(x.k));frisch.forEach(x=>gesehen.add(x.k));
        if(!store.reAus)new Map(frisch.filter(x=>x.i!==F.ich).map(x=>[x.i,x.v])).forEach((v,i)=>zeige(i,v));   // von jedem nur die neueste
      },
      reihe:()=>da()?`<div class="card re-ende"><div class="re-reihe">${reKnoepfe()}</div></div>`:'',
      zu(){weg=true;document.removeEventListener('click',tipp,true);wahlZu();knopf.hidden=true;document.querySelectorAll('.re-blase').forEach(x=>x.remove())}};
  }
  // Schachuhr: 65300 → „1:05“, unter 10 Sekunden mit Zehnteln „9,4“
  const uhrText=ms=>{ms=Math.max(0,ms);if(ms<10000)return (Math.floor(ms/100)/10).toFixed(1).replace('.',',');const s=Math.ceil(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
  return {reaktionen,uhrText,LANG,neuerCode,lesen,esc,kurz,mitBild,echt,fr,nameLesen,nameKarte,hole,schreib,schreibSicher,setze,zuhoeren,ausgang,teilen,zeichen,wachbleiben,NETZ:'Keine Verbindung. Hast du Internet? Probier es bitte gleich noch einmal.'};
})();

/* Für Dame, Schach und Mancala (genau zwei Spieler). Runden mit mehreren und mit Karten: online-runde.js
   onlineSpiel({id, D, farben, start, steine, uhren, partie}) → {zeile, seite}. uhren = [['60-0','1 Minute'],…] macht eine Uhr wählbar (Schach).
     Mit Uhr: Jedes Handy misst nur die eigene Bedenkzeit, ab dem Moment, in dem der Zug des anderen da ist. Die Zeit im Netz kostet also niemanden etwas.
     Die Uhr läuft, sobald beide einmal gezogen haben. Ist die Zeit um, meldet das eigene Handy sich selbst als Verlierer, notfalls nach 8 Sekunden das andere. partie(k) ist dieselbe Funktion wie in zuzweit.js, dazu braucht sie
     fremd(zug)         Zug des Freundes ausführen und zeigen (ruft k.gezogen), false = nicht erlaubt
     nachspielen(züge)  gibt zurück, wie viele Züge gültig waren
     vorab              nur wenn das Spiel Vorab-Züge kann (Schach): den eigenen Zug schon planen, während der Freund noch überlegt.
                        {tipp(element) Brett angetippt, stand() Text für die Zeile unter dem Brett, geplant() gibt es etwas abzubrechen?, weg(text) aufheben, los() jetzt spielen}
                        Der Plan bleibt auf diesem Handy. Verschickt wird erst der echte Zug, ganz normal über k.gezogen */
const onlineSpiel=(()=>{
  const {LANG,neuerCode,lesen,esc,kurz,mitBild,echt,hole,schreib,schreibSicher,setze,zuhoeren,NETZ}=Online;
  /* ---------- Ein Spiel online spielbar machen ---------- */
  return o=>{
    /* Gespeichert in D.online: {name, code, ich: 0 | 1, raum: letzter bekannter Stand, offen: [[pfad, wert], …] noch nicht gesendet,
       gez: bis zu welcher Partie der Spielstand zählt, st: [ich, Freund, unentschieden]} */
    const F=o.D.online=Object.assign({name:'',code:null,ich:0,raum:null,offen:[],gez:0,st:[0,0,0]},o.D.online);
    let anzeige=null;                                                       // Funktionen der offenen Seite: {raum, neu, stand}
    const uhrLesen=t=>{const m=/^uhr:(\d{1,4})-(\d{1,2})$/.exec(t||'');return o.uhren&&m?{ms:Math.max(10,+m[1])*1000,plus:+m[2]*1000}:null};

    const senden=Online.ausgang(F,()=>anzeige);                              // verschickt, was in F.offen steht

    /* Raum prüfen und übersichtlich machen. Alles hier kann vom anderen Handy kommen, deshalb nichts ungeprüft übernehmen */
    function pruefe(r){
      if(!r||typeof r!=='object'||r.v!==1||r.spiel!==o.id)return null;
      const wer=x=>x===0||x===1, n=[0,1].map(i=>typeof r.n?.[i]==='string'?kurz(Profil.ohne(r.n[i]))||`Spieler ${i+1}`:null), b=[0,1].map(i=>Profil.lies(r.n?.[i]).zeichen);   // b = Bild und Rahmen
      let nr=1;while(r.p?.[nr+1])nr++;
      const p=r.p?.[nr], z=[];if(!p||!wer(p.w)||!n[0])return null;
      const uhr=uhrLesen(p.o), rest=uhr&&[uhr.ms,uhr.ms];                     // rest = Zeit von Weiß und Schwarz nach ihrem letzten Zug
      while(typeof p.z?.[z.length]==='string'){
        const [zug,t]=p.z[z.length].split(','), s=z.length%2;
        if(uhr)rest[s]=Math.min(rest[s]+uhr.plus,/^\d{1,6}$/.test(t)?+t*100:rest[s]);
        z.push(uhr?zug:p.z[z.length]);
      }
      return {n,b,nr,w:p.w,z,uhr,rest,o:uhr?p.o:'',e:p.e&&wer(p.e.von)&&['auf','remis','zeit'].includes(p.e.art)?p.e:null,r:p.r&&wer(p.r.von)&&[z.length,-1-z.length].includes(p.r.bei)?{von:p.r.von,nein:p.r.bei<0}:null,m:[0,1].map(i=>p.m?.[i]===true)};
    }
    // Stand aus der Datenbank, dazu alles, was noch nicht gesendet ist
    const jetzt=()=>pruefe(F.offen.reduce((b,[pfad,wert])=>setze(b,pfad,wert),F.raum&&JSON.parse(JSON.stringify(F.raum))));
    const vergiss=()=>{Object.assign(F,{code:null,raum:null,offen:[],gez:0,st:[0,0,0]});save()};

    function zeile(){
      if(!ONLINE_DB)return '';
      const r=F.code&&jetzt();
      return `<a class="card el-link" href="#${o.id}/online"><span class="g-txt"><b>Mit Freunden spielen</b><span>${r?r.n[1]===null?`Raum ${F.code} ist offen`:`Partie gegen ${esc(r.n[1-F.ich])}`:'Online, jeder am eigenen Handy'}</span></span><span class="go" aria-hidden="true">→</span></a>`;
    }

    function seite(){
      const link=lesen(location.hash.split('/')[2]);
      let alive=true, timer=null, netz=null, r=null, ansicht='', nr=0, liste=[], p=null, txt='', kommt=false, aus=false, sperre=null, vorabUhr=null;   // sperre: Uhr, solange ein Zug noch gezeigt wird
      const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)}, wach=Online.wachbleiben(()=>!!F.code);
      const wer=s=>s?1-r.w:r.w, meine=()=>r.w===F.ich?0:1;                   // Seite → Spieler · meine Seite
      const freund=()=>esc(r.n[1-F.ich]);
      const reagiert=Online.reaktionen({F,nr:()=>['spiel','ende'].includes(ansicht)?nr:0,raum:()=>anzeige?.raum,name:i=>i===F.ich?'':r.n[i],da:()=>!!r&&r.n[1]!==null});

      /* ---------- Schachuhr (nur wenn der Raum eine hat) ---------- */
      const laeuft=()=>r?.uhr&&!aus&&ansicht==='spiel'&&liste.length>1;
      const seit=()=>{                                                      // seit wann ist der Spieler am Zug? Gespeichert, damit Neuladen keine Zeit schenkt
        if(F.uhr?.nr!==nr||F.uhr.bei!==liste.length||F.uhr.code!==F.code){F.uhr={code:F.code,nr,bei:liste.length,seit:Date.now()};save()}
        return F.uhr.seit;
      };
      const bedacht=()=>laeuft()?Date.now()-seit():0;                       // so lange überlegt der Spieler am Zug schon
      const rest=s=>r.rest[s]-(p.dran()===s?bedacht():0);
      const uhrHtml=s=>r.uhr?`<span class="uhr${laeuft()&&p.dran()===s?' an':''}${rest(s)<10000?' knapp':''}" data-uhr="${s}" role="timer">${Online.uhrText(rest(s))}</span>`:'';
      const uhrTakt=o.uhren?setInterval(()=>{
        if(!alive||!r?.uhr||ansicht!=='spiel'||!p)return;
        main.querySelectorAll('[data-uhr]').forEach(el=>{const t=Online.uhrText(rest(+el.dataset.uhr));if(el.textContent!==t)el.textContent=t;el.classList.toggle('knapp',rest(+el.dataset.uhr)<10000)});
        if(!laeuft()||r.e||F.offen.some(([pfad])=>pfad.endsWith('/e')))return;
        if(dran()){if(rest(meine())<=0)melden('e',{art:'zeit',von:F.ich})}
        else if(rest(1-meine())<-8000&&netz)melden('e',{art:'zeit',von:1-F.ich});   // der andere hat die App wohl geschlossen
      },100):null;
      const dran=()=>!aus&&p.dran()===meine();
      const k={unten:meine,kopf:()=>false,name:s=>esc(r.n[wer(s)]),gesperrt:()=>!dran()||!!sperre,neu(t=''){txt=t;zeichnen()},nein(t){txt=t;zeichnen();shake(main.querySelector('.zz-p.dran'))},gezogen,sanft(){txt='';zeichnen(true)}};   // sanft: nur ändern, was neu ist (laufende Bewegungen gehen weiter)

      /* ---------- Raum öffnen oder beitreten ---------- */
      function start(fehler='',code=link){
        ansicht='start';leiste(false);
        main.innerHTML=`<div class="hero-d"><h2>Online spielen</h2><p>Jeder am eigenen Handy, egal wo. Einer öffnet einen Raum, der andere gibt den Code ein.</p></div>${Online.fr()?.gastHtml(o.id)||''}
          <p class="on-fehler" role="alert" ${fehler?'':'hidden'}>${fehler}</p>
          ${Online.nameKarte(F.name)}
          <div class="card el-card"><h3>Raum öffnen</h3><label class="set-row on-name"><span>${o.farben?'Deine Farbe':'Es beginnt'}</span><select id="oFarbe"><option value="z">Zufall</option><option value="w">${o.farben?'Weiß':'Du'}</option><option value="b">${o.farben?'Schwarz':'Dein Freund'}</option></select></label>
            ${o.uhren?`<label class="set-row on-name"><span>Uhr<small>Bullet: Wer keine Zeit mehr hat, verliert</small></span><select id="oUhr"><option value="">Ohne Uhr</option>${o.uhren.map(([w,t])=>`<option value="${w}" ${F.zeit===w?'selected':''}>${t}</option>`).join('')}</select></label>`:''}
            <button type="button" class="btn wide ${code?'ghost':''}" data-act="oeffnen">Raum öffnen</button></div>
          <form class="card el-card" id="oForm"><h3><label for="oCode">Raum beitreten</label></h3>
            <input class="on-code" id="oCode" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" value="${code}">
            <button type="submit" class="btn wide ${code?'':'ghost'}">Beitreten</button></form>
          <p class="hint">Namen und Züge liegen dafür bei Google Firebase im Internet, bis einer von euch den Raum schließt.</p>`;
        $('oForm').onsubmit=e=>{e.preventDefault();beitreten(lesen($('oCode').value))};
        rise(main.children);
      }
      const fehler=t=>{const f=main.querySelector('.on-fehler');if(!f)return start(t);f.hidden=!t;f.textContent=t;if(t){shake(f);f.scrollIntoView({block:'nearest'})}};
      // Während gefragt wird, sind die Knöpfe gesperrt (sonst entstehen bei Doppeltipps zwei Räume)
      async function beschaeftigt(fn){
        const b=[...main.querySelectorAll('button')];b.forEach(x=>x.disabled=true);fehler('');
        try{await fn()}catch(e){if(alive)fehler(NETZ)}
        b.forEach(x=>x.disabled=false);
      }
      const meinName=i=>mitBild(Online.nameLesen(F)||`Spieler ${i+1}`);
      function hinein(code,ich,raum){
        if(!alive)return;
        Object.assign(F,{code,ich,raum,offen:[],gez:0,st:[0,0,0]});save();
        history.replaceState(null,'',`#${o.id}/online`);verbinden();neu();scrollTo(0,0);if(!ich)Online.fr()?.raumOffen(o.id,code);
      }
      const oeffnen=()=>beschaeftigt(async()=>{
        const name=meinName(0), f=$('oFarbe').value, w=f==='z'?Math.floor(Math.random()*2):f==='w'?0:1, zeit=$('oUhr')?.value;
        if(o.uhren){F.zeit=zeit;save()}
        for(let i=0;i<4;i++){
          const code=neuerCode(), raum={v:1,spiel:o.id,n:{0:name},p:{1:zeit?{w,o:'uhr:'+zeit}:{w}}};
          if(await schreibSicher(code,'',{...raum,zeit:{'.sv':'timestamp'}},x=>x?.n?.[0]===name))return hinein(code,0,raum);
        }
        fehler('Der Raum konnte nicht angelegt werden. Probier es bitte später noch einmal.');
      });
      function beitreten(code){
        if(code.length<LANG){shake($('oCode'));return fehler(`Der Code hat ${LANG} Zeichen.`)}
        beschaeftigt(async()=>{
          const name=meinName(1), fremd=`Den Raum ${code} gibt es nicht. Stimmt der Code?`;
          let raum=await hole(code), x=pruefe(raum);if(!alive)return;
          if(!x)return fehler(raum&&raum.v!==1?'Ihr habt verschiedene Versionen der App. Schließt sie beide ganz und öffnet sie neu.':fremd);
          if(x.n[1]===null&&await schreibSicher(code,'/n/1',name,x=>x?.n?.[1]===name))return hinein(code,1,setze(raum,'/n/1',name));
          if(x.n[1]===null)x=pruefe(raum=await hole(code));                   // da war gerade jemand schneller
          if(!alive)return;if(!x||x.n[1]===null)return fehler(fremd);
          // Beide Plätze sind vergeben. Vielleicht bist du es selbst, z. B. erst in Safari und jetzt in der App
          openDlg(`<div class="sheet-head"><h2>Wer bist du?</h2><button type="button" class="btn ghost" data-close>Abbrechen</button></div><p>Im Raum ${code} sind schon zwei Spieler. Bist du einer davon, spielst du hier weiter.</p>
            ${[0,1].map(i=>`<button type="button" class="btn ghost wide" data-wer="${i}">${esc(x.n[i])}</button>`).join('')}`);
          $('dlg').querySelectorAll('[data-wer]').forEach(b=>b.onclick=()=>{closeDlg();if(alive&&ansicht==='start')hinein(code,+b.dataset.wer,raum)});
        });
      }
      function verbinden(){
        anzeige?.raum?.zu();netz=null;
        const raum=zuhoeren(F.code,{netz(x){if(x!==netz){netz=x;zeigStand()}},neu(b){F.raum=b;save();neu()}});
        raum.start(F.raum&&JSON.parse(JSON.stringify(F.raum)));
        anzeige={raum,neu,stand(){neu();zeigStand()}};senden();wach.an();
      }
      function raus(t=''){
        clearTimeout(timer);clearTimeout(vorabUhr);clearTimeout(sperre);sperre=null;anzeige?.raum?.zu();anzeige=null;closeDlg();vergiss();r=null;nr=0;liste=[];aus=false;start(t,'');scrollTo(0,0);
      }
      // Raum schließen löscht ihn in der Datenbank, die Partie ist dann bei beiden weg
      async function schliessen(){
        const code=F.code;raus();Online.fr()?.zurueck(code);
        for(let i=0;i<3;i++)try{await schreib(code,'',null);return}catch(e){await new Promise(ok=>setTimeout(ok,2000))}
      }

      /* ---------- Neuer Stand: was hat sich geändert? ---------- */
      function neu(){
        if(!alive||!F.code)return;
        if(F.raum===null)return raus('Der Raum wurde geschlossen.');
        const x=jetzt();setTimeout(reagiert.neu);
        if(!x)return raus('Mit diesem Raum stimmt etwas nicht. Schließt die App beide ganz, öffnet sie neu und macht einen neuen Raum auf.');
        if(x.m[0]&&x.m[1]){F.offen.push([`/p/${x.nr+1}`,x.o?{w:1-x.w,o:x.o}:{w:1-x.w}]);save();senden();return neu()}   // beide wollen Revanche: nächste Partie, Farben getauscht
        r=x;
        if(r.n[1]===null){if(ansicht!=='warte')warteraum();return}
        if(r.nr!==nr){                                                      // erste oder nächste Partie
          const live=ansicht==='warte'||ansicht==='ende';
          clearTimeout(timer);clearTimeout(sperre);sperre=null;closeDlg();nr=r.nr;p=o.partie(k);aus=false;liste=[];ansicht='spiel';
          if(!nachspielen())return;
          txt=liste.length?'':dran()?o.start:'';zeichnen();scrollTo(0,0);
          if(live&&!liste.length)main.querySelectorAll(o.steine).forEach((el,i)=>anim(el,[{transform:'translateY(-60px) scale(.6)',opacity:0},{transform:'translateY(0) scale(1.15,.85)',opacity:1,offset:.7},{}],460,i*14));
          return schluss(0);
        }
        const gleich=liste.every((zug,i)=>zug===r.z[i]);
        if(r.z.length<liste.length&&r.z.every((zug,i)=>zug===liste[i]))return;   // kurz veraltete Antwort: Der neuere Stand kommt gleich
        if(sperre&&gleich&&r.z.length>liste.length)return;                       // erst den letzten Zug zu Ende zeigen, danach kommt der nächste
        if(gleich&&r.z.length>liste.length&&r.z.length<liste.length+(p.warten?8:2)&&!aus){   // ein Zug vom Freund (Mancala: durch Extrazüge auch mehrere)
          txt='';kommt=true;const ok=p.fremd(r.z[liste.length]);kommt=false;
          return ok===false?kaputt():vorabSpielen();
        }
        if(!gleich||r.z.length>liste.length){if(!nachspielen())return;txt='';zeichnen();return schluss(0)}
        if(ansicht==='ende')return endeKnoepfe();
        if(r.e&&!aus)return schluss(0);
        zeigStand();
      }
      /* Der Freund hat gezogen und du hattest deinen Zug schon geplant: erst kurz seinen Zug zeigen, dann deinen spielen.
         Alles wird erst im letzten Moment geprüft: noch dieselbe Partie, derselbe Stand, du bist dran, niemand hat aufgegeben. Sonst passiert nichts */
      function vorabSpielen(){
        if(aus||!p.vorab?.geplant())return;
        const q=p, bei=liste.length;
        clearTimeout(vorabUhr);vorabUhr=setTimeout(()=>{
          if(!alive||ansicht!=='spiel'||aus||p!==q||liste.length!==bei||!dran()||!p.vorab.geplant())return;
          if(r.e)return neu();
          if(r.r&&!r.r.nein&&r.r.von!==F.ich){p.vorab.weg('Vorab-Zug aufgehoben wegen des Angebots.');return zeichnen(true)}   // ein Zug wäre ein stilles Nein
          p.vorab.los();
        },r.uhr?120:calm.matches?150:540);                                  // mit Uhr zählt jede Zehntelsekunde
      }
      function nachspielen(){
        liste=r.z.slice();
        return p.nachspielen(liste)===liste.length||kaputt();
      }
      function kaputt(){                                                    // ein Zug, den es nach unseren Regeln nicht gibt
        aus=true;ansicht='kaputt';leiste(false);
        main.innerHTML=`<div class="hero-d"><h2>Da passt etwas nicht</h2><p>Ein Zug in diesem Raum ist nicht erlaubt. Vielleicht habt ihr verschiedene Versionen der App. Schließt sie beide ganz und öffnet sie neu.</p></div><button type="button" class="btn ghost wide" data-act="zu">Raum schließen</button>`;
        return false;
      }

      /* ---------- Warteraum ---------- */
      function warteraum(){
        ansicht='warte';leiste(false);
        main.innerHTML=`<div class="hero-d"><h2>Dein Raum</h2><p>Schick deinem Freund diesen Code:</p></div>
          ${Online.zeichen(F.code)}
          <button type="button" class="btn wide" data-act="teilen">Einladung verschicken</button>${Online.fr()?.ladenHtml(F.code,o.id)||''}
          <div class="card el-card"><p aria-live="polite" class="on-stand"></p><p class="hint">Der Link öffnet das Spiel im Browser. Hat dein Freund die App auf dem Home-Bildschirm, tippt er den Code besser dort ein: ${games[o.id].name}, „Mit Freunden spielen“.</p></div>
          <button type="button" class="btn ghost wide" data-act="zu">Raum schließen</button>`;
        zeigStand();rise(main.children);
      }

      /* ---------- Partie ---------- */
      function zeileVon(s){
        const ist=!aus&&p.dran()===s, ich=s===meine(), h=ist&&ich&&(txt||p.hinweis());
        return `<div class="zz-p ${ist?'dran':''}"><span class="zz-k">${p.bild(s)}</span><div><b><span class="nm">${k.name(s)}</span>${ist?` <small>${ich?'du bist dran':'ist dran'}</small>`:''}</b>${h?`<p aria-live="polite">${h}</p>`:p.beute(s)}</div>${uhrHtml(s)}${r.b[wer(s)]?`<span class="on-bild">${robo(false,false,undefined,'@'+[...r.n[wer(s)]][0].toUpperCase()+r.b[wer(s)])}</span>`:''}</div>`;
      }
      function zeichnen(sanft){
        ansicht='spiel';leiste();
        const html=`<div class="zz zz-${o.id}">${zeileVon(1-meine())}<div class="zz-brett">${p.brett()}</div>${zeileVon(meine())}<div class="zz-acts"><div class="on-stand" aria-live="polite"></div></div></div>`;
        if(sanft)umbau(html);else main.innerHTML=html;
        zeigStand();
      }
      // Die Zeile unter dem Brett: Verbindung, Senden, Angebot für Unentschieden
      function zeigStand(){
        const el=main.querySelector('.on-stand');if(!el||!r)return;
        const zug=F.offen.some(([pfad])=>pfad.includes('/z/')), angebot=ansicht==='spiel'&&!aus&&r.r, vorab=ansicht==='spiel'&&!aus&&!dran()&&p.vorab, plan=vorab&&vorab.geplant(), fragt=angebot&&!angebot.nein&&angebot.von!==F.ich;
        const t=netz===false?plan&&!fragt?'Kein Internet. Der Vorab-Zug bleibt.':zug?'Kein Internet. Dein Zug wird gesendet, sobald es wieder geht.':'Kein Internet, ich versuche es weiter …':netz===null?'Verbinde …'
          :ansicht==='warte'?'Sobald dein Freund den Code eingibt, geht es los.':ansicht!=='spiel'||aus?''
          :plan&&!fragt?vorab.stand():angebot?.nein?angebot.von===F.ich?'Du hast abgelehnt. Es geht weiter.':`${freund()} möchte kein Unentschieden. Es geht weiter.`
          :angebot?angebot.von===F.ich?`Du hast ${freund()} ein Unentschieden angeboten.`:`${freund()} bietet ein Unentschieden an.`
          :zug?'Zug wird gesendet …':r.uhr&&liste.length<2?'Die Uhr läuft, sobald beide einmal gezogen haben.':r.uhr&&!dran()?vorab?.stand()||`${freund()} ist dran.`:dran()?'Verbunden':vorab?.stand()||(liste.length?`Warte auf ${freund()}. Du kannst die App auch schließen und später weiterspielen.`:`${freund()} ${o.farben?'hat Weiß und fängt an':'fängt an'}.`);
        const html=`<span class="${netz?'da':''}">${t}</span>${fragt&&netz?'<button type="button" class="btn ghost" data-act="nein" aria-label="Unentschieden ablehnen">Nein</button><button type="button" class="btn ghost" data-act="ja" aria-label="Unentschieden annehmen">Ja</button>':plan&&!fragt?'<button type="button" class="btn ghost" data-act="vorabweg" aria-label="Vorab-Zug abbrechen">Abbrechen</button>':''}`;
        if(el.innerHTML!==html)el.innerHTML=html;
      }
      function gezogen(zug,zeigen){
        zug=String(zug);
        const uebrig=r.uhr&&!kommt?`,${Math.max(1,Math.round((Math.max(0,r.rest[meine()]-bedacht())+(liste.length>1?r.uhr.plus:0))/100))}`:'';   // nicht rest(): Die Figur ist schon gezogen, dran ist hier der andere
        liste.push(zug);txt='';
        if(!kommt){F.offen.push([`/p/${nr}/z/${liste.length-1}`,zug+uebrig]);save();senden();r=jetzt()}
        aus=!!p.ende();zeichnen();
        const ms=calm.matches?0:zeigen()||0;
        if(aus)return schluss(ms+1250);
        if(p.warten)sperre=setTimeout(()=>{sperre=null;if(alive&&ansicht==='spiel'&&!aus){zeichnen();neu()}},ms+60);
      }
      const melden=(pfad,wert)=>{F.offen.push([`/p/${nr}/${pfad}`,wert]);save();senden();neu()};

      /* ---------- Schluss ---------- */
      function schluss(ms){
        const zeitUm=()=>{const s=r.e.von===r.w?0:1, wem=r.e.von===F.ich?'Deine Zeit ist abgelaufen':`Die Zeit von ${freund()} ist abgelaufen`;   // s = Seite ohne Zeit
          return p.kannMatt&&!p.kannMatt(1-s)?[null,`${wem}, aber mit dem König allein kann niemand gewinnen.`]:[1-s,`${wem}.`]};
        const e=p.ende()||r.e&&(r.e.art==='zeit'?zeitUm():r.e.art==='remis'?[null,'Ihr habt euch geeinigt.']:[r.e.von===r.w?1:0,r.e.von===F.ich?'Du hast aufgegeben.':`${freund()} hat aufgegeben.`]);
        if(!e)return;
        aus=true;closeDlg();
        const [sieg,text]=e, gewonnen=sieg!==null&&wer(sieg)===F.ich, frisch=F.gez<nr;
        if(frisch){F.gez=nr;F.st[sieg===null?2:gewonnen?0:1]++;save();const erg=sieg===null?0:gewonnen?1:-1;lohn={id:o.id,...Profil.partie({spiel:o.id,level:'online',erg,gegner:[{name:echt(r.n[1-F.ich]),erg}]})}}
        later(()=>{
          ansicht='ende';
          endScreen(o.id,{win:gewonnen&&frisch,pics:sieg===null?p.bild(0)+p.bild(1):p.bild(sieg),title:sieg===null?'Unentschieden!':gewonnen?'Du gewinnst!':`${freund()} gewinnt!`,text,
            extra:`<p class="st-erg">Du <b>${F.st[0]} : ${F.st[1]}</b> ${freund()}${F.st[2]?`, ${F.st[2]} unentschieden`:''}</p><p class="hint" id="oHint" aria-live="polite"></p><p class="hint on-stand"></p>`});
          main.firstElementChild.insertAdjacentHTML('afterend',reagiert.reihe());
          main.insertAdjacentHTML('beforeend','<button type="button" class="btn ghost wide" data-act="zu">Raum schließen</button>');
          endeKnoepfe();
        },ms);
      }
      function endeKnoepfe(){
        const b=main.querySelector('[data-act=again]');if(!b)return;
        const ich=r.m[F.ich];
        b.disabled=ich;b.textContent=ich?`Warte auf ${r.n[1-F.ich]} …`:'Revanche';
        $('oHint').textContent=r.m[1-F.ich]?`${r.n[1-F.ich]} möchte eine Revanche!`:o.farben?'Bei einer Revanche tauscht ihr die Farben.':'Bei einer Revanche fängt der andere an.';
        zeigStand();
      }
      function optionen(){
        const nein=r.r?.nein&&r.r.von!==F.ich;                                // erst nach dem nächsten Zug darf man wieder fragen
        openDlg(`<div class="sheet-head"><h2>Raum ${F.code}</h2><button type="button" class="btn ghost" data-close>Weiterspielen</button></div>
          <button type="button" class="btn ghost wide" id="oAuf">Aufgeben</button><button type="button" class="btn ghost wide" id="oRemis" ${nein?'disabled':''}>${nein?'Unentschieden wurde abgelehnt':'Unentschieden anbieten'}</button>
          <button type="button" class="btn ghost wide" id="oZu">Raum schließen</button><p class="hint" id="oSure" role="status">Mit dem Code ${F.code} kannst du auch auf einem anderen Gerät weiterspielen.</p>`);
        let sicher='';
        const zweimal=(id,t,fn)=>$(id).onclick=()=>{if(aus||!F.code)return closeDlg();if(sicher!==id){sicher=id;$('oSure').textContent=t+' Zum Bestätigen noch einmal tippen.';return}closeDlg();fn()};
        zweimal('oAuf',`${r.n[1-F.ich]} gewinnt dann.`,()=>melden('e',{art:'auf',von:F.ich}));
        $('oRemis').onclick=()=>{
          closeDlg();if(aus||!F.code||r.r?.nein&&r.r.von!==F.ich)return;
          if(r.r&&!r.r.nein&&r.r.von!==F.ich)melden('e',{art:'remis',von:F.ich});   // der andere hat schon gefragt: Dann seid ihr euch einig
          else melden('r',{von:F.ich,bei:liste.length})};
        zweimal('oZu','Die Partie und euer Spielstand sind dann bei beiden weg.',schliessen);
      }
      let sicherZu=false;
      main.onclick=e=>{
        const a=e.target.closest('[data-act]')?.dataset.act;
        if(a==='oeffnen')return oeffnen();
        if(a==='teilen')return Online.teilen(o.id,F.code);
        if(a==='zu'){                                                       // im Warteraum sofort, danach erst nachfragen
          if(ansicht==='warte'||sicherZu)return schliessen();
          sicherZu=true;const b=e.target.closest('button');b.textContent='Wirklich schließen? Noch einmal tippen';later(()=>{sicherZu=false;b.textContent='Raum schließen'},4000);return;
        }
        if(a==='again'){e.stopPropagation();if(!r.m[F.ich])melden('m/'+F.ich,true);return}
        if(ansicht!=='spiel')return;
        if(a==='rules')return p.regeln();
        if(aus)return;
        if(a==='opts')return optionen();
        if(a==='ja'||a==='nein'){
          if(!r.r||r.r.nein||r.r.von===F.ich)return;
          return a==='ja'?melden('e',{art:'remis',von:F.ich}):melden('r',{von:F.ich,bei:-1-liste.length});
        }
        if(a==='vorabweg'){if(p.vorab?.geplant()){p.vorab.weg('Vorab-Zug aufgehoben.');zeichnen(true)}return}
        if(!e.target.closest('.zz-brett'))return;
        if(sperre)return;
        if(!dran()&&p.vorab)return p.vorab.tipp(e.target);
        if(!dran()){const f=e.target.closest('[data-sq]')?.querySelector('.fig');if(f)shake(f);return}
        p.tipp(e.target);
      };
      if(!ONLINE_DB)main.innerHTML='<div class="hero-d"><h2>Online spielen</h2><p>Das ist noch nicht eingerichtet.</p></div>';
      else if(F.code&&(!link||link===F.code)){verbinden();neu();if(F.code)Online.fr()?.raumOffen(o.id,F.code)}
      else{start(F.code?`Dein Raum ${F.code} ist noch offen. Trittst du hier bei, verlässt du ihn auf diesem Gerät.`:'');if(!F.code&&link&&Online.fr()?.sofort(link))beitreten(link)}
      return ()=>{alive=false;clearInterval(uhrTakt);reagiert.zu();clearTimeout(timer);clearTimeout(vorabUhr);clearTimeout(sperre);main.onclick=null;anzeige?.raum?.zu();anzeige=null;wach.zu()};
    }
    return {zeile,seite};
  };
})();
