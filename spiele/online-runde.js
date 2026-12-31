/* Online-Runde mit 2 bis 6 Spielern (Durak, Schafkopf, Watten, Poker, Blackjack, Liar’s Dice). Freie Plätze übernimmt der Computer.
   Gemeinsame Teile (Datenbank, Codes, Verschicken): Online in online.js. Zwei Spieler ohne Zufall (Dame, Schach, Mancala): onlineSpiel dort.

   So funktioniert es: Im Raum stehen nur eine Zufallszahl (s), die Einstellungen (o) und die Liste aller Züge (z). Jedes Handy spielt diese
   Liste mit denselben Regeln nach und kommt so zum selben Stand, auch beim Mischen. Fremde Karten rechnet also jedes Handy mit, zeigt sie aber nie an.
   Plätze (n): steht ein Name da, spielt ein Mensch, sonst der Computer. Seine Züge rechnet eines der Handys aus und schreibt sie wie einen Zug auf.
   Jeder Eintrag lässt sich nur einmal schreiben: Sind zwei Handys gleichzeitig dran, gilt der erste, und das andere übernimmt ihn.

   onlineRunde({id, D, plaetze:[2,3,4], einst:[{k,text,klein?,werte:[[wert,Name],…],std}], figuren:[{name,zeichen},…], zaehlt:'Siege', game, …}) → {zeile, seite}
     In einst geht auch eine selbst eingetippte Zahl: frei:{name:'Eigenes …', klein, sauber(n), text(n)}. sauber macht aus jeder Zahl eine gültige.
       Das rechnet jedes Handy selbst, deshalb darf es nur von der Zahl abhängen
     Alles mit g arbeitet am Tisch-Stand: Platz 0 ist dort der, der den Raum geöffnet hat, NICHT „du“. rnd = Zufall mit fester Saat (Math.random ist währenddessen dasselbe)
     neu(e,n,w,rnd)      neuer Stand. e = Einstellungen, n = Plätze, w = wer anfängt bzw. gibt
     dran(g)             welcher Platz ist am Zug? -1 = keiner
     auto(g)             steht jetzt etwas an, das niemand entscheidet (Tisch abräumen, neu austeilen)?  weiter(g,rnd) führt genau das aus
     zug(g,m,rnd)        Zug von dran(g) ausführen, false = nicht erlaubt (dann darf sich g nicht verändert haben)
     code(m) / lies(t)   Zug als kurzer Text und zurück. Erlaubt: Buchstaben, Ziffern, - _ : , und Leerzeichen
     bot(g,p,e)          Versprechen auf den Zug des Computers auf Platz p (über denken, nur mit dem, was er sehen darf)
     drehen(g,k,n)       derselbe Stand aus Sicht von Platz k (k wird 0). Bekommt eine Kopie, darf sie also ändern
     platzText(i)        nur bei Mannschaften: kurzer Text hinter dem Platz im Warteraum, z. B. „Mannschaft 1“. Dann kann man sich dort auch umsetzen
     verliert:true       ende() nennt in punkte die Verlierer statt der Sieger (Durak)
     game(P)             die Anzeige. P = {id, real:true, level:'online', netz:k, game: Stand aus deiner Sicht}, gibt die Aufräum-Funktion zurück
   k (= P.netz), alle Plätze aus deiner Sicht:
     n, e, frisch (true = noch kein Zug), name(p), zeichen(p) (für robo), mensch(p)
     zugVon()            Versprechen auf den nächsten Zug, wenn jemand anderes dran ist (Mensch oder Computer). Danach tu(m) aufrufen
     tu(m)               Zug ausführen, deiner wird verschickt → neuer Stand, null = nicht erlaubt
     weiter()            den Schritt aus auto ausführen → neuer Stand
     ende({pics,title,text,win,punkte:[Plätze]})   Schluss-Seite mit Revanche
     optionen(extra,bind)   Fenster „⋯“ (macht gameOpts in lernen.js von selbst) */
const onlineRunde=(()=>{
  const {LANG,neuerCode,lesen,esc,kurz,mitBild,echt,hole,schreib,schreibSicher,setze,zuhoeren,NETZ}=Online;
  // Zufall mit fester Saat: gleicher Text → gleiche Zahlen auf jedem Handy
  const zahl=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
  const folge=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  const kopie=x=>JSON.parse(JSON.stringify(x));
  const STUFE={k:'stufe',text:'Computer',werte:[['leicht','Leicht'],['mittel','Mittel'],['schwer','Schwer']],std:'mittel'};

  return o=>{
    const MAX=Math.max(...o.plaetze);
    const EINST=[...(o.plaetze.length>1?[{k:'n',text:'Plätze am Tisch',klein:'Freie Plätze spielt der Computer',werte:o.plaetze.map(x=>[String(x),String(x)]),std:String(MAX)}]:[]),STUFE,...o.einst||[]];
    /* Gespeichert in D.online: {name, code, ich: mein Platz, als: mein Name in diesem Raum, raum: letzter bekannter Stand,
       offen: [[pfad, wert], …] noch nicht gesendet, gez: bis zu welcher Partie gezählt ist, st: {platz: Punkte}} */
    const F=o.D.online=Object.assign({name:'',code:null,ich:0,als:'',raum:null,offen:[],gez:0,st:{}},o.D.online);
    let anzeige=null;
    const senden=Online.ausgang(F,()=>anzeige);

    /* ---------- Raum prüfen: Alles kann vom anderen Handy kommen, deshalb nichts ungeprüft übernehmen ---------- */
    const inListe=(x,w)=>x.werte.some(([y])=>y===w);
    const einstLesen=t=>{const l=Object.fromEntries(String(t||'').split(',').map(x=>x.split(':')));return Object.fromEntries(EINST.map(x=>[x.k,inListe(x,l[x.k])?l[x.k]:x.frei&&/^\d{1,9}$/.test(l[x.k])?String(x.frei.sauber(+l[x.k])):x.std]))};
    const einstText=e=>EINST.map(x=>x.k+':'+e[x.k]).join(',');
    const sauber=(t,i)=>kurz(Profil.ohne(t).replace(/[<>&"'`]/g,''))||`Spieler ${i+1}`;   // so darf der Name überall stehen, auch in HTML
    function pruefe(r){
      if(!r||typeof r!=='object'||r.v!==(o.version||1)||r.spiel!==o.id)return null;
      const roh=Array.from({length:MAX},(_,i)=>typeof r.n?.[i]==='string'?r.n[i]:null), n=[];
      roh.forEach((t,i)=>{let s=t===null?null:sauber(t,i);if(s!==null&&n.includes(s))s=[...s].slice(0,10).join('')+' '+(i+1);n.push(s)});
      if(!roh.some(t=>t!==null))return null;
      let nr=0;while(r.p?.[nr+1])nr++;
      const p=nr?r.p[nr]:null, e=einstLesen(p?p.o:r.o), z=[];
      const platz=p?+e.n||MAX:Math.max(+e.n||MAX,...roh.map((t,i)=>t===null?0:i+1));   // im Warteraum wächst der Tisch mit, wenn mehr Freunde kommen
      e.n=String(platz);
      if(p){
        if(!Number.isInteger(p.w)||p.w<0||p.w>=platz||typeof p.s!=='string')return null;
        while(typeof p.z?.[z.length]==='string')z.push(p.z[z.length]);
      }
      return {roh,n,nr,e,platz,w:p?.w,s:p?.s,z,m:roh.map((_,i)=>p?.m?.[i]===true)};
    }
    const jetzt=()=>pruefe(F.offen.reduce((b,[pfad,wert])=>setze(b,pfad,wert),F.raum&&kopie(F.raum)));
    const vergiss=()=>{Object.assign(F,{code:null,raum:null,offen:[],gez:0,st:{}});save()};
    const menschen=r=>r.roh.map((t,i)=>i).filter(i=>i<r.platz&&r.roh[i]!==null);
    const figur=(i,x)=>{const f=o.figuren[i%o.figuren.length];return x?.n.includes(f.name)?{...f,name:f.name+' 2'}:f};   // heißt ein Mensch genauso, wird der Computer „Sepp 2“
    const anzahl=o.plaetze.length>1?`${Math.min(...o.plaetze)} bis ${MAX} Spieler`:`Zu ${{2:'zweit',3:'dritt',4:'viert'}[MAX]}`;

    function zeile(){
      if(!ONLINE_DB)return '';
      const r=F.code&&jetzt();
      return `<a class="card el-link" href="#${o.id}/online"><span class="g-txt"><b>Mit Freunden spielen</b><span>${r?r.nr?`Partie im Raum ${F.code} läuft`:`Raum ${F.code} ist offen`:`Online, ${anzahl[0].toLowerCase()+anzahl.slice(1)}`}</span></span><span class="go" aria-hidden="true">→</span></a>`;
    }

    function seite(){
      const link=lesen(location.hash.split('/')[2]);
      let alive=true, timer=null, lang=null, netz=null, r=null, ansicht='', nr=0;
      let g=null, liste=[], schritt=0, warter=null, spielZu=null, botUhr=null, botBei=-1, fuehrt=null, meinBot=-1, freiAn='';   // g = Tisch-Stand · liste = schon ausgeführte Züge
      // freiAn = bei dieser Einstellung ist „Eigenes …“ gewählt, das Zahlenfeld ist also zu sehen
      const wach=Online.wachbleiben(()=>!!F.code), wirt=()=>menschen(r)[0]===F.ich;      // Wirt = wer am weitesten vorne sitzt, darf den Tisch einstellen
      const zeichenVon=i=>r.n[i]===null?figur(i).zeichen:'@'+[...r.n[i]][0].toUpperCase()+Profil.lies(r.roh[i]).zeichen;   // für robo(): Mensch = '@', Buchstabe, Bild
      const abs=p=>(p+F.ich)%r.platz, rel=p=>(p-F.ich+r.platz)%r.platz;

      const reagiert=Online.reaktionen({F,nr:()=>['spiel','ende'].includes(ansicht)?nr:0,raum:()=>anzeige?.raum,name:i=>i===F.ich?'':r.n[i]??'',da:()=>!!r&&menschen(r).length>1});   // Reaktionen, siehe online.js

      /* ---------- Raum öffnen oder beitreten ---------- */
      function start(fehler='',code=link){
        ansicht='start';leiste(false);
        main.innerHTML=`<div class="hero-d"><h2>Online spielen</h2><p>${anzahl}, jeder am eigenen Handy. Einer öffnet einen Raum, die anderen geben den Code ein.</p></div>${Online.fr()?.gastHtml(o.id)||''}
          <p class="on-fehler" role="alert" ${fehler?'':'hidden'}>${fehler}</p>
          ${Online.nameKarte(F.name)}
          <div class="card el-card"><h3>Raum öffnen</h3><p>Danach stellst du den Tisch ein und lädst Freunde ein.</p>
            <button type="button" class="btn wide ${code?'ghost':''}" data-act="oeffnen">Raum öffnen</button></div>
          <form class="card el-card" id="oForm"><h3><label for="oCode">Raum beitreten</label></h3>
            <input class="on-code" id="oCode" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" value="${code}">
            <button type="submit" class="btn wide ${code?'':'ghost'}">Beitreten</button></form>
          <p class="hint">Namen und Züge liegen dafür bei Google Firebase im Internet, bis der Letzte den Raum verlässt.</p>`;
        $('oForm').onsubmit=e=>{e.preventDefault();beitreten(lesen($('oCode').value))};
        rise(main.children);
      }
      const fehler=t=>{const f=main.querySelector('.on-fehler');if(!f)return start(t);f.hidden=!t;f.textContent=t;if(t){shake(f);f.scrollIntoView({block:'nearest'})}};
      async function beschaeftigt(fn){                                      // solange gefragt wird, sind die Knöpfe gesperrt
        const b=[...main.querySelectorAll('button')];b.forEach(x=>x.disabled=true);if(ansicht==='start')fehler('');
        try{await fn()}catch(e){if(alive){if(ansicht==='start')fehler(NETZ);else pille(NETZ,4000)}}
        b.forEach(x=>x.disabled=false);
      }
      const meinName=i=>mitBild(Online.nameLesen(F)||`Spieler ${i+1}`);
      function hinein(code,ich,raum,als){
        if(!alive)return;
        Object.assign(F,{code,ich,raum,als,offen:[],gez:0,st:{}});nr=0;fuehrt=null;save();
        history.replaceState(null,'',`#${o.id}/online`);verbinden();neu();scrollTo(0,0);Online.fr()?.raumOffen(o.id,code);
      }
      const oeffnen=()=>beschaeftigt(async()=>{
        const name=meinName(0);
        for(let i=0;i<4;i++){
          const code=neuerCode(), raum={v:o.version||1,spiel:o.id,n:{0:name},o:einstText(einstLesen(F.tisch))};
          if(await schreibSicher(code,'',{...raum,zeit:{'.sv':'timestamp'}},x=>x?.n?.[0]===name))return hinein(code,0,raum,name);
        }
        fehler('Der Raum konnte nicht angelegt werden. Probier es bitte später noch einmal.');
      });
      function beitreten(code){
        if(code.length<LANG){shake($('oCode'));return fehler(`Der Code hat ${LANG} Zeichen.`)}
        beschaeftigt(async()=>{
          const setzen=async i=>{const name=meinName(i);return await schreibSicher(code,'/n/'+i,name,x=>x?.n?.[i]===name)?name:null};
          for(let k=0;k<MAX;k++){                                           // ist jemand schneller auf dem Platz, noch einmal schauen
            const raum=await hole(code), x=pruefe(raum);if(!alive)return;
            if(!x)return fehler(raum&&raum.spiel===o.id?'Ihr habt verschiedene Versionen der App. Schließt sie alle ganz und öffnet sie neu.':raum?.spiel&&games[raum.spiel]?`Dieser Code gehört zu ${games[raum.spiel].name}.`:raum?'Dieser Code gehört zu einem anderen Spiel.':`Den Raum ${code} gibt es nicht. Stimmt der Code?`);
            const frei=x.roh.map((t,i)=>i).filter(i=>x.roh[i]===null&&(!x.nr||i<x.platz)), da=x.roh.some(t=>t!==null&&Profil.ohne(t)===Profil.ohne(mitBild(kurz($('oName').value))));
            if(!x.nr&&frei.length&&!da){const als=await setzen(frei[0]);if(als)return hinein(code,frei[0],setze(raum,'/n/'+frei[0],als),als);continue}
            // Das Spiel läuft schon, der Tisch ist voll oder dein Name sitzt schon da: Platz aussuchen
            openDlg(`<div class="sheet-head"><h2>Wo sitzt du?</h2><button type="button" class="btn ghost" data-close>Abbrechen</button></div>
              <p>${x.nr?'Das Spiel läuft schon. ':''}${frei.length?'Übernimm einen Platz vom Computer, oder spiel als du selbst weiter, wenn du schon dabei warst.':'Alle Plätze sind besetzt. Warst du schon dabei, spielst du hier weiter.'}</p>
              ${x.n.slice(0,x.nr?x.platz:MAX).map((t,i)=>t===null?`<button type="button" class="btn ghost wide" data-frei="${i}">${x.nr?`Für ${figur(i,x).name} (Computer) einsteigen`:`Freier Platz ${i+1}`}</button>`:`<button type="button" class="btn ghost wide" data-wer="${i}">Ich bin ${t}</button>`).join('')}`);
            $('dlg').querySelectorAll('[data-wer]').forEach(b=>b.onclick=()=>{closeDlg();if(alive&&ansicht==='start')hinein(code,+b.dataset.wer,raum,x.roh[+b.dataset.wer])});
            $('dlg').querySelectorAll('[data-frei]').forEach(b=>b.onclick=()=>{closeDlg();if(alive&&ansicht==='start')beschaeftigt(async()=>{const i=+b.dataset.frei, als=await setzen(i);if(als)hinein(code,i,setze(raum,'/n/'+i,als),als);else fehler('Der Platz ist gerade weg. Probier es noch einmal.')})});
            return;
          }
          fehler('Das hat nicht geklappt. Probier es bitte noch einmal.');
        });
      }
      function verbinden(){
        anzeige?.raum?.zu();netz=null;
        const raum=zuhoeren(F.code,{netz(x){if(x!==netz){netz=x;zeigStand()}},neu(b){F.raum=b;save();neu()}});
        raum.start(F.raum&&kopie(F.raum));
        anzeige={raum,neu,stand(){neu();zeigStand()}};senden();wach.an();
      }
      function spielWeg(){clearTimeout(botUhr);clearTimeout(lang);warter=null;botBei=-1;const zu=spielZu;spielZu=null;zu?.()}
      function raus(t='',code=''){
        clearTimeout(timer);spielWeg();anzeige?.raum?.zu();anzeige=null;closeDlg();vergiss();r=null;g=null;nr=0;liste=[];pille('');start(t,code);scrollTo(0,0);
      }
      // Verlassen: den eigenen Platz frei machen, der Computer spielt weiter. Der letzte Mensch löscht den ganzen Raum
      async function verlassen(){
        const code=F.code, ich=F.ich, als=F.als;raus();Online.fr()?.zurueck(code);
        for(let i=0;i<4;i++)try{
          const n=(await hole(code))?.n;if(n?.[ich]!==als)return;
          const letzter=Object.keys(n).filter(x=>n[x]!==null).length<2;
          if(await schreib(code,letzter?'':'/n/'+ich,null))return;           // abgelehnt = der andere ist im selben Moment gegangen: noch einmal schauen
        }catch(e){await new Promise(ok=>setTimeout(ok,2000))}
      }

      /* ---------- Neuer Stand: was hat sich geändert? ---------- */
      function neu(){
        if(!alive||!F.code)return;
        if(F.raum===null)return raus('Der Raum wurde geschlossen.');
        const x=jetzt();setTimeout(reagiert.neu);
        if(!x)return raus('Mit diesem Raum stimmt etwas nicht. Schließt die App alle ganz, öffnet sie neu und macht einen neuen Raum auf.');
        if(x.roh[F.ich]!==F.als)return raus(x.nr?'Für dich spielt gerade der Computer. Tipp auf „Beitreten“, wenn du weiterspielen willst.':'Du bist nicht mehr in diesem Raum.',F.code);
        r=x;
        if(!r.nr)return warteraum();
        if(r.nr!==nr)return aufbauen(['warte','ende'].includes(ansicht)&&r.z.length<7);
        if(ansicht==='kaputt')return;
        if(ansicht==='ende'){endeKnoepfe();return naechste()}
        if(r.z.length<liste.length&&r.z.every((zug,i)=>zug===liste[i]))return; // kurz veraltete Antwort: Der neuere Stand kommt gleich
        const warten=r.z.length-liste.length;
        // passt nicht zusammen (ein anderer Eintrag war schneller), ich war länger weg, oder ein zweites Gerät von mir hat schon gezogen: neu aufbauen
        if(liste.some((zug,i)=>zug!==r.z[i])||warten>12||warten&&!o.auto(g)&&o.dran(g)===F.ich)return aufbauen();
        if(ansicht==='spiel')gibZug();
      }
      const tun=fn=>{                                                       // Regeln mit festem Zufall ausführen
        const alt=Math.random, rnd=folge(zahl(r.s+'/'+schritt));Math.random=rnd;
        try{const e=fn(rnd);if(e!==false)schritt++;return e}finally{Math.random=alt}
      };
      const sicht=()=>o.drehen(kopie(g),F.ich,r.platz);
      const auto=()=>tun(rnd=>{o.weiter(g,rnd)});
      // Einen Eintrag „Platz:Zug“ am Tisch-Stand ausführen
      function eintrag(t){
        const i=t.indexOf(':'), p=+t.slice(0,i);
        try{if(o.auto(g)||p!==o.dran(g)||tun(rnd=>o.zug(g,o.lies(t.slice(i+1)),rnd))===false)return false}catch(e){return false}
        liste.push(t);return true;
      }
      // Partie aufbauen. live = gerade eben gestartet: nichts vorspulen, sondern alles zeigen
      function aufbauen(live){
        spielWeg();closeDlg();clearTimeout(timer);nr=r.nr;schritt=0;liste=[];pille('');
        g=tun(rnd=>o.neu(r.e,r.platz,r.w,rnd));
        if(!live)for(const t of r.z){for(let i=0;i<9&&o.auto(g);i++)auto();if(!eintrag(t))return kaputt()}
        ansicht='spiel';
        const P={id:o.id,real:true,help:false,level:'online',stats:{},netz:k,game:sicht()};
        k.n=r.platz;k.e=r.e;k.frisch=!liste.length;
        const zu=o.game(P);if(ansicht==='spiel')spielZu=zu;else{zu?.();main.onclick=klick}      // war die Partie schon zu Ende, steht hier bereits die Schluss-Seite
        scrollTo(0,0);zeigStand();
      }
      function kaputt(){                                                    // ein Zug, den es nach unseren Regeln nicht gibt
        spielWeg();ansicht='kaputt';leiste(false);
        main.innerHTML=`<div class="hero-d"><h2>Da passt etwas nicht</h2><p>Ein Zug in diesem Raum ist nicht erlaubt. Vielleicht habt ihr verschiedene Versionen der App. Schließt sie alle ganz und öffnet sie neu.</p></div><button type="button" class="btn ghost wide" data-act="zu">Raum verlassen</button>`;
        main.onclick=klick;
      }

      /* ---------- Verbindung zur Anzeige des Spiels ---------- */
      const k={n:MAX,e:{},frisch:true,
        name:p=>r.n[abs(p)]??figur(abs(p),r).name,mensch:p=>r.n[abs(p)]!==null,
        zeichen:p=>zeichenVon(abs(p)),
        zugVon(){return new Promise(ok=>{warter=ok;gibZug()})},
        tu(m){
          if(o.auto(g))return null;
          if(o.dran(g)===F.ich){
            const t=F.ich+':'+o.code(m);if(!eintrag(t))return null;
            F.offen.push([`/p/${nr}/z/${liste.length-1}`,t]);save();senden();r=jetzt()||r;zeigStand();
          }else{
            const t=r.z[liste.length];if(t===undefined)return null;
            if(!eintrag(t)){setTimeout(()=>{if(alive)kaputt()});return null}
          }
          return sicht();
        },
        weiter(){if(o.auto(g))auto();return sicht()},
        ende,optionen};
      function gibZug(){                                                    // Wartet die Anzeige auf einen Zug und ist er schon da?
        if(!warter||o.auto(g))return;
        const p=o.dran(g);if(p<0||p===F.ich)return;
        const t=r.z[liste.length];
        if(t!==undefined){
          clearTimeout(botUhr);clearTimeout(lang);lang=null;pille('');botBei=-1;
          if(r.roh[p]===null)fuehrt=meinBot===nr*1e5+liste.length?F.ich:-1;  // wessen Handy rechnet gerade für die Computer?
          const ok=warter;warter=null;return ok(o.lies(t.slice(t.indexOf(':')+1)));
        }
        if(r.roh[p]!==null){botBei=-1;clearTimeout(botUhr);if(!lang)lang=setTimeout(()=>{if(alive&&warter)pille(`${r.n[p]} braucht länger. Nicht mehr da? Tipp auf „⋯“ und dann auf „Mitspieler ist weg?“.`,9000)},60000);return}
        clearTimeout(lang);lang=null;
        if(botBei===liste.length)return;                                    // rechnet schon
        /* Ein Computer ist dran. Ein Handy schreibt seinen Zug auf: normal das vom Wirt. Ist es weg, springt nach ein paar Sekunden das nächste ein und bleibt dabei */
        botBei=liste.length;clearTimeout(botUhr);
        const rang=menschen(r).indexOf(F.ich);
        botUhr=setTimeout(()=>botZug(p),fuehrt===F.ich||fuehrt===null&&!rang?0:5000+rang*1500);
      }
      async function botZug(p){
        const bei=liste.length, partie=nr, code=F.code, gilt=()=>alive&&F.code===code&&nr===partie&&liste.length===bei&&r.z.length===bei&&r.roh[p]===null;
        if(!gilt())return;
        const m=await o.bot(kopie(g),p,r.e);
        for(let i=0;gilt();i++){
          const pfad=`/p/${partie}/z/${bei}`, t=p+':'+o.code(m);
          try{
            const ok=await schreib(code,pfad,t);
            if(!alive||F.code!==code)return;
            if(ok){meinBot=partie*1e5+bei;F.raum=setze(F.raum,pfad,t);anzeige?.raum?.setze(pfad,t);save();neu()}else anzeige?.raum?.nachfragen();
            return;
          }catch(e){await new Promise(ok=>setTimeout(ok,Math.min(1000*2**i,8000)))}
        }
      }

      /* ---------- Warteraum ---------- */
      function warteraum(){
        const chef=wirt(), hoch=Math.max(...menschen(r))+1;
        const plaetze=r.n.slice(0,r.platz).map((t,i)=>`<li>${robo(false,false,undefined,zeichenVon(i))}<span>${t===null?`<i>${figur(i,r).name} (Computer)</i>`:`<b>${t}</b>${i===F.ich?' (du)':''}`}${o.platzText?`<small>${o.platzText(i)}</small>`:''}</span>${o.platzText&&t===null?`<button type="button" class="btn ghost" data-sitz="${i}" aria-label="Auf Platz ${i+1} setzen">Hierher</button>`:''}${chef&&t!==null&&i!==F.ich?`<button type="button" class="btn ghost" data-weg="${i}" aria-label="${t} entfernen">✕</button>`:''}</li>`).join('');
        const frei=x=>x.frei&&(freiAn===x.k||!inListe(x,r.e[x.k]));         // Zahlenfeld zeigen?
        const html=`<div class="hero-d"><h2>Dein Raum</h2><p>${chef?'Schick deinen Freunden diesen Code:':`Gleich geht es los. Mit diesem Code kommen noch mehr dazu:`}</p></div>${Online.zeichen(F.code)}
          <button type="button" class="btn wide ${menschen(r).length>1?'ghost':''}" data-act="teilen">Einladung verschicken</button>${Online.fr()?.ladenHtml(F.code,o.id)||''}
          <div class="card el-card"><h3>Am Tisch</h3><ul class="el-list on-sitze">${plaetze}</ul></div>
          <div class="card el-card on-einst"><h3>Einstellungen</h3>${EINST.map(x=>chef?`<label class="set-row"><span>${x.text}${x.klein?`<small>${x.klein}</small>`:''}</span><select data-einst="${x.k}">${x.werte.map(([w,t])=>`<option value="${w}" ${w===r.e[x.k]&&!frei(x)?'selected':''} ${x.k==='n'&&+w<hoch?'disabled':''}>${t}</option>`).join('')}${x.frei?`<option value="frei" ${frei(x)?'selected':''}>${x.frei.name}</option>`:''}</select></label>${frei(x)?`<label class="set-row"><span>${x.frei.name}<small>${x.frei.klein}</small></span><input class="el-in" type="number" inputmode="numeric" data-einst="${x.k}" value="${r.e[x.k]}"></label>`:''}`
            :`<div class="set-row"><span>${x.text}</span><b>${x.werte.find(([w])=>w===r.e[x.k])?.[1]??x.frei.text(+r.e[x.k])}</b></div>`).join('')}</div>
          ${chef?`<button type="button" class="btn wide" data-act="los">${menschen(r).length>1?'Spiel starten':'Starten (noch bist du allein)'}</button>`:`<p class="hint">${r.n[menschen(r)[0]]} startet das Spiel.</p>`}
          <p class="hint">Der Link öffnet das Spiel im Browser. Wer die App auf dem Home-Bildschirm hat, tippt den Code dort ein: ${games[o.id].name}, „Mit Freunden spielen“. Auch später kann noch jemand für einen Computer einsteigen.</p>
          <button type="button" class="btn ghost wide" data-act="zu">Raum verlassen</button>`;
        const erst=ansicht!=='warte';ansicht='warte';if(erst){leiste(false);closeDlg()}
        if(erst||warteraum.html!==html){if(!erst&&main.querySelector('input[data-einst]')&&EINST.some(frei))umbau(html);else main.innerHTML=html;warteraum.html=html;if(erst)rise(main.children)}   // umbau: Wer gerade eine Zahl eintippt, verliert sie nicht
        main.onclick=klick;zeigStand();
      }
      main.onchange=e=>{
        const f=e.target.dataset.einst;if(!f||ansicht!=='warte')return;
        const x=EINST.find(x=>x.k===f);let w=e.target.value;
        if(e.target.matches('input'))e.target.value=w=w.trim()?String(x.frei.sauber(+w)):r.e[f];
        else if(w==='frei'){freiAn=f;w=+r.e[f]?r.e[f]:x.std}else if(freiAn===f)freiAn='';
        r.e[f]=w;F.tisch=einstText(r.e);F.offen.push(['/o',F.tisch]);save();senden();neu();
      };
      const los=()=>beschaeftigt(async()=>{
        const p={w:Math.floor(Math.random()*r.platz),s:neuerCode()+neuerCode(),o:einstText(r.e)}, code=F.code;
        await schreib(code,'/p/1',p);
        if(alive&&F.code===code)anzeige?.raum?.nachfragen();
      });

      // Im Warteraum auf einen freien Platz wechseln: erst den neuen nehmen, dann den alten frei machen
      const umsetzen=i=>beschaeftigt(async()=>{
        const code=F.code, vorher=F.ich, als=F.als;
        if(!await schreibSicher(code,'/n/'+i,als,x=>x?.n?.[i]===als))return anzeige?.raum?.nachfragen();
        if(!alive||F.code!==code)return;
        F.ich=i;F.offen.push(['/n/'+vorher,null]);F.raum=setze(F.raum,'/n/'+i,als);anzeige?.raum?.setze('/n/'+i,als);save();senden();neu();
      });

      /* ---------- Hinweis oben: nur bei Problemen ---------- */
      let pilleUhr=null;
      function pille(t,ms){
        clearTimeout(pilleUhr);let el=$('onPille');
        if(!t){el?.remove();return}
        if(!el){el=document.createElement('div');el.id='onPille';el.className='on-pille';el.setAttribute('role','status');document.body.append(el)}
        if(el.textContent!==t)el.textContent=t;
        if(ms)pilleUhr=setTimeout(()=>{pille('');zeigStand()},ms);
      }
      let pause=null;
      function zeigStand(){                                                 // erst nach 2 Sekunden melden, kurze Aussetzer stören niemanden
        if(!alive||!F.code){clearTimeout(pause);pause=null;return}
        if(netz!==false){clearTimeout(pause);pause=null;if($('onPille')?.textContent.startsWith('Kein Internet'))pille('');return}
        if(!pause)pause=setTimeout(()=>{pause=null;if(alive&&netz===false&&F.code)pille(F.offen.length?'Kein Internet. Dein Zug wird gesendet, sobald es wieder geht.':'Kein Internet, ich versuche es weiter …')},2000);
      }

      /* ---------- Schluss ---------- */
      // Münzen und Freunde-Statistik. punkte = Plätze der Sieger, bei verliert (Durak) die der Verlierer, leer = unentschieden.
      // Gegen einen Freund zählt die Partie nur, wenn einer von euch besser war (erg null = zusammen gewonnen oder zusammen verloren)
      function belohnen(punkte){
        const remis=!punkte.length||!o.verliert&&punkte.length===r.platz, gut=p=>punkte.includes(p)!==!!o.verliert, vergleich=p=>remis?0:gut(0)===gut(p)?null:gut(0)?1:-1;
        return Profil.partie({spiel:o.id,level:'online',erg:remis?0:gut(0)?1:-1,gegner:menschen(r).filter(i=>i!==F.ich).map(i=>({name:echt(r.n[i]),erg:vergleich(rel(i))}))});
      }
      function ende({pics,title,text,win,punkte=[]}){
        if(ansicht!=='spiel')return;
        const frisch=F.gez<nr;if(frisch){F.gez=nr;for(const p of punkte)F.st[abs(p)]=(F.st[abs(p)]||0)+1;save();lohn={id:o.id,...belohnen(punkte)}}
        ansicht='ende';spielWeg();pille('');closeDlg();
        const stand=r.n.slice(0,r.platz).map((_,i)=>`${i===F.ich?'Du':k.name(rel(i))} <b>${F.st[i]||0}</b>`).join(' · ');
        endScreen(o.id,{win:win&&frisch,pics,title,text,extra:`<p class="st-erg">${o.zaehlt||'Siege'}: ${stand}</p><p class="hint" id="oHint" aria-live="polite"></p>`});
        main.firstElementChild.insertAdjacentHTML('afterend',reagiert.reihe());
        main.insertAdjacentHTML('beforeend','<div id="oWeg"></div><button type="button" class="btn ghost wide" data-act="zu">Raum verlassen</button>');
        main.onclick=klick;endeKnoepfe();naechste();
      }
      function endeKnoepfe(){
        const b=main.querySelector('[data-act=again]');if(!b)return;
        const ich=r.m[F.ich], fehlt=menschen(r).filter(i=>i!==F.ich&&!r.m[i]), da=menschen(r).filter(i=>i!==F.ich&&r.m[i]);
        b.disabled=ich;b.textContent=ich?'Warte …':'Noch eine Partie';
        const t=ich?fehlt.length?`Es fehlt noch: ${fehlt.map(i=>r.n[i]).join(', ')}`:'':da.length?`${da.map(i=>r.n[i]).join(', ')} ${da.length>1?'möchten':'möchte'} noch eine Partie!`:'';
        if($('oHint').textContent!==t)$('oHint').textContent=t;
        const weg=ich?fehlt.map(i=>`<button type="button" class="btn ghost wide" data-weg="${i}">Ohne ${r.n[i]} weiterspielen</button>`).join(''):'';
        if($('oWeg').innerHTML!==weg)$('oWeg').innerHTML=weg;
      }
      // Wollen alle Menschen am Tisch? Dann legt jedes Handy dieselbe nächste Partie an (gleiche Saat ausgerechnet, also egal, wer schneller ist)
      function naechste(){
        if(!menschen(r).every(i=>r.m[i])||F.offen.some(([p])=>p===`/p/${nr+1}`))return;
        F.offen.push([`/p/${nr+1}`,{w:(r.w+1)%r.platz,s:zahl(r.s+nr).toString(36)+zahl(nr+r.s).toString(36),o:einstText(r.e)}]);save();senden();neu();
      }

      /* ---------- Fenster „⋯“ ---------- */
      const zweimal=(b,t,fn)=>b.onclick=()=>{if(b.dataset.sicher)return closeDlg(),fn();b.dataset.sicher=1;b.textContent=t+' Noch einmal tippen'};
      const platzFrei=i=>{if(!F.code||r.roh[i]===null)return;F.offen.push(['/n/'+i,null]);save();senden();neu()};
      // Jemand ist weg (Akku leer, kein Netz): erst erklären, dann den Platz an den Computer geben
      function istWeg(wer){
        openDlg(`<div class="sheet-head"><h2>Mitspieler ist weg?</h2><button type="button" class="btn ghost" data-close>Weiterspielen</button></div>
          <p>Zum Beispiel, weil der Akku leer ist. Dann kann der Computer den Platz übernehmen, und ihr müsst nicht warten.</p>
          ${wer.map(i=>`<button type="button" class="btn ghost wide" data-raus="${i}">Computer für ${r.n[i]} spielen lassen</button>`).join('')}
          <p class="hint">Wer zurückkommt, gibt den Code ${F.code} ein und übernimmt den Platz wieder.</p>`);
        $('dlg').querySelectorAll('[data-raus]').forEach(b=>zweimal(b,`${r.n[+b.dataset.raus]} ist wirklich weg?`,()=>platzFrei(+b.dataset.raus)));
      }
      function optionen(extra='',bind){
        const andere=menschen(r).filter(i=>i!==F.ich);
        openDlg(`<div class="sheet-head"><h2>Raum ${F.code}</h2><button type="button" class="btn ghost" data-close>Weiterspielen</button></div>${extra}
          ${andere.length?'<button type="button" class="btn ghost wide" id="oWegIst">Mitspieler ist weg?</button>':''}
          <button type="button" class="btn ghost wide" id="oLaden">Einladung verschicken</button><button type="button" class="btn ghost wide" id="oZu">Raum verlassen</button>
          <p class="hint">Verlässt du den Raum, spielt der Computer für dich weiter. Mit dem Code ${F.code} kannst du jederzeit wieder einsteigen, auch auf einem anderen Gerät.</p>${Online.fr()?.ladenHtml(F.code,o.id)||''}`);
        if(andere.length)$('oWegIst').onclick=()=>istWeg(andere);
        $('oLaden').onclick=()=>Online.teilen(o.id,F.code);
        zweimal($('oZu'),'Wirklich verlassen?',()=>{if(F.code)verlassen()});
        bind?.();
      }
      function klick(e){
        const b=e.target.closest('[data-act],[data-weg],[data-sitz]');if(!b)return;
        const a=b.dataset.act;
        if(b.dataset.weg)return zweimalTipp(b,()=>platzFrei(+b.dataset.weg));
        if(b.dataset.sitz)return umsetzen(+b.dataset.sitz);
        if(a==='oeffnen')return oeffnen();
        if(a==='teilen')return Online.teilen(o.id,F.code);
        if(a==='los')return los();
        if(a==='zu')return zweimalTipp(b,verlassen);
        if(a==='again'&&ansicht==='ende'&&!r.m[F.ich]){F.offen.push([`/p/${nr}/m/${F.ich}`,true]);save();senden();neu()}
      }
      // Knopf fragt beim ersten Tipp nach, erst der zweite zählt
      function zweimalTipp(b,fn){
        if(b.dataset.sicher)return fn();
        const alt=b.textContent;b.dataset.sicher=1;b.textContent=alt.length<3?'Weg?':'Sicher? Noch einmal tippen';
        setTimeout(()=>{delete b.dataset.sicher;b.textContent=alt},3500);
      }
      main.onclick=klick;
      if(!ONLINE_DB)main.innerHTML='<div class="hero-d"><h2>Online spielen</h2><p>Das ist noch nicht eingerichtet.</p></div>';
      else if(F.code&&(!link||link===F.code)){verbinden();neu();if(F.code)Online.fr()?.raumOffen(o.id,F.code)}
      else{start(F.code?`Dein Raum ${F.code} ist noch offen. Trittst du hier bei, verlässt du ihn auf diesem Gerät.`:'');if(!F.code&&link&&Online.fr()?.sofort(link))beitreten(link)}
      return ()=>{alive=false;reagiert.zu();clearTimeout(timer);clearTimeout(pause);spielWeg();pille('');main.onclick=main.onchange=null;anzeige?.raum?.zu();anzeige=null;wach.zu()};
    }
    return {zeile,seite};
  };
})();
// Helfer für drehen(): Liste und Platznummer so verschieben, dass Platz k vorne steht
onlineRunde.rolle=(l,k)=>[...l.slice(k),...l.slice(0,k)];
onlineRunde.sitz=(p,k,n)=>p==null||p<0?p:(p-k+n)%n;
