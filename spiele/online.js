/* Online gegen einen Freund: jeder am eigenen Handy. Die Partie liegt in einer kleinen Datenbank im Internet (Firebase Realtime Database).
   So läuft es ab:
     1. Einer öffnet einen Raum und bekommt einen Code. In der Datenbank entsteht ein Eintrag raeume/<CODE>.
     2. Der andere gibt den Code ein und trägt sich als zweiter Spieler ein.
     3. Jeder schreibt seine Züge in den Eintrag. Das andere Handy holt sie sich von dort. Die Handys müssen sich also nie direkt finden,
        und niemand muss gleichzeitig online sein: Man kann die App schließen und später weiterspielen.
   Ein Raum sieht so aus (n = Namen, p = Partien 1, 2, …):
     {v:1, spiel:'dame', zeit, n:[Name 0, Name 1], p:{1:{w: Spieler mit Weiß, z:['c3-d4', …], e:{art:'auf'|'remis', von}, r:{von, bei}, m:[true, true]}}}
     z = Züge · e = Ende durch Aufgeben oder Einigung · r = Unentschieden angeboten, bei = nach wie vielen Zügen (gilt bis zum nächsten Zug; abgelehnt = -1 - bei) · m = möchte Revanche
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
    for(const t of teile){if(!Object.hasOwn(x,t)||!x[t]||typeof x[t]!=='object')x[t]={};x=x[t]}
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
  return {LANG,neuerCode,lesen,esc,kurz,mitBild,echt,fr,nameLesen,nameKarte,hole,schreib,schreibSicher,setze,zuhoeren,ausgang,teilen,zeichen,wachbleiben,NETZ:'Keine Verbindung. Hast du Internet? Probier es bitte gleich noch einmal.'};
})();

/* Für Dame, Schach und Mancala (genau zwei Spieler). Runden mit mehreren und mit Karten: online-runde.js
   onlineSpiel({id, D, farben, start, steine, partie}) → {zeile, seite}. partie(k) ist dieselbe Funktion wie in zuzweit.js, dazu braucht sie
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

    const senden=Online.ausgang(F,()=>anzeige);                              // verschickt, was in F.offen steht

    /* Raum prüfen und übersichtlich machen. Alles hier kann vom anderen Handy kommen, deshalb nichts ungeprüft übernehmen */
    function pruefe(r){
      if(!r||typeof r!=='object'||r.v!==1||r.spiel!==o.id)return null;
      const wer=x=>x===0||x===1, n=[0,1].map(i=>typeof r.n?.[i]==='string'?kurz(Profil.ohne(r.n[i]))||`Spieler ${i+1}`:null), b=[0,1].map(i=>Profil.lies(r.n?.[i]).zeichen);   // b = Bild und Rahmen
      let nr=1;while(r.p?.[nr+1])nr++;
      const p=r.p?.[nr], z=[];if(!p||!wer(p.w)||!n[0])return null;
      while(typeof p.z?.[z.length]==='string')z.push(p.z[z.length]);
      return {n,b,nr,w:p.w,z,e:p.e&&wer(p.e.von)&&['auf','remis'].includes(p.e.art)?p.e:null,r:p.r&&wer(p.r.von)&&[z.length,-1-z.length].includes(p.r.bei)?{von:p.r.von,nein:p.r.bei<0}:null,m:[0,1].map(i=>p.m?.[i]===true)};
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
      const dran=()=>!aus&&p.dran()===meine();
      const k={unten:meine,kopf:()=>false,name:s=>esc(r.n[wer(s)]),gesperrt:()=>!dran()||!!sperre,neu(t=''){txt=t;zeichnen()},nein(t){txt=t;zeichnen();shake(main.querySelector('.zz-p.dran'))},gezogen,sanft(){txt='';zeichnen(true)}};   // sanft: nur ändern, was neu ist (laufende Bewegungen gehen weiter)

      /* ---------- Raum öffnen oder beitreten ---------- */
      function start(fehler='',code=link){
        ansicht='start';leiste(false);
        main.innerHTML=`<div class="hero-d"><h2>Online spielen</h2><p>Jeder am eigenen Handy, egal wo. Einer öffnet einen Raum, der andere gibt den Code ein.</p></div>${Online.fr()?.gastHtml(o.id)||''}
          <p class="on-fehler" role="alert" ${fehler?'':'hidden'}>${fehler}</p>
          ${Online.nameKarte(F.name)}
          <div class="card el-card"><h3>Raum öffnen</h3><label class="set-row on-name"><span>${o.farben?'Deine Farbe':'Es beginnt'}</span><select id="oFarbe"><option value="z">Zufall</option><option value="w">${o.farben?'Weiß':'Du'}</option><option value="b">${o.farben?'Schwarz':'Dein Freund'}</option></select></label>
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
        const name=meinName(0), f=$('oFarbe').value, w=f==='z'?Math.floor(Math.random()*2):f==='w'?0:1;
        for(let i=0;i<4;i++){
          const code=neuerCode(), raum={v:1,spiel:o.id,n:{0:name},p:{1:{w}}};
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
        const x=jetzt();
        if(!x)return raus('Mit diesem Raum stimmt etwas nicht. Schließt die App beide ganz, öffnet sie neu und macht einen neuen Raum auf.');
        if(x.m[0]&&x.m[1]){F.offen.push([`/p/${x.nr+1}`,{w:1-x.w}]);save();senden();return neu()}   // beide wollen Revanche: nächste Partie, Farben getauscht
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
        },calm.matches?150:540);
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
        return `<div class="zz-p ${ist?'dran':''}"><span class="zz-k">${p.bild(s)}</span><div><b><span class="nm">${k.name(s)}</span>${ist?` <small>${ich?'du bist dran':'ist dran'}</small>`:''}</b>${h?`<p aria-live="polite">${h}</p>`:p.beute(s)}</div>${r.b[wer(s)]?`<span class="on-bild">${robo(false,false,undefined,'@'+[...r.n[wer(s)]][0].toUpperCase()+r.b[wer(s)])}</span>`:''}</div>`;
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
          :zug?'Zug wird gesendet …':dran()?'Verbunden':vorab?.stand()||(liste.length?`Warte auf ${freund()}. Du kannst die App auch schließen und später weiterspielen.`:`${freund()} ${o.farben?'hat Weiß und fängt an':'fängt an'}.`);
        const html=`<span class="${netz?'da':''}">${t}</span>${fragt&&netz?'<button type="button" class="btn ghost" data-act="nein" aria-label="Unentschieden ablehnen">Nein</button><button type="button" class="btn ghost" data-act="ja" aria-label="Unentschieden annehmen">Ja</button>':plan&&!fragt?'<button type="button" class="btn ghost" data-act="vorabweg" aria-label="Vorab-Zug abbrechen">Abbrechen</button>':''}`;
        if(el.innerHTML!==html)el.innerHTML=html;
      }
      function gezogen(zug,zeigen){
        zug=String(zug);liste.push(zug);txt='';
        if(!kommt){F.offen.push([`/p/${nr}/z/${liste.length-1}`,zug]);save();senden();r=jetzt()}
        aus=!!p.ende();zeichnen();
        const ms=calm.matches?0:zeigen()||0;
        if(aus)return schluss(ms+1250);
        if(p.warten)sperre=setTimeout(()=>{sperre=null;if(alive&&ansicht==='spiel'&&!aus){zeichnen();neu()}},ms+60);
      }
      const melden=(pfad,wert)=>{F.offen.push([`/p/${nr}/${pfad}`,wert]);save();senden();neu()};

      /* ---------- Schluss ---------- */
      function schluss(ms){
        const e=p.ende()||r.e&&(r.e.art==='remis'?[null,'Ihr habt euch geeinigt.']:[r.e.von===r.w?1:0,r.e.von===F.ich?'Du hast aufgegeben.':`${freund()} hat aufgegeben.`]);
        if(!e)return;
        aus=true;closeDlg();
        const [sieg,text]=e, gewonnen=sieg!==null&&wer(sieg)===F.ich, frisch=F.gez<nr;
        if(frisch){F.gez=nr;F.st[sieg===null?2:gewonnen?0:1]++;save();const erg=sieg===null?0:gewonnen?1:-1;lohn={id:o.id,...Profil.partie({spiel:o.id,level:'online',erg,gegner:[{name:echt(r.n[1-F.ich]),erg}]})}}
        later(()=>{
          ansicht='ende';
          endScreen(o.id,{win:gewonnen&&frisch,pics:sieg===null?p.bild(0)+p.bild(1):p.bild(sieg),title:sieg===null?'Unentschieden!':gewonnen?'Du gewinnst!':`${freund()} gewinnt!`,text,
            extra:`<p class="st-erg">Du <b>${F.st[0]} : ${F.st[1]}</b> ${freund()}${F.st[2]?`, ${F.st[2]} unentschieden`:''}</p><p class="hint" id="oHint" aria-live="polite"></p><p class="hint on-stand"></p>`});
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
      return ()=>{alive=false;clearTimeout(timer);clearTimeout(vorabUhr);clearTimeout(sperre);main.onclick=null;anzeige?.raum?.zu();anzeige=null;wach.zu()};
    }
    return {zeile,seite};
  };
})();
