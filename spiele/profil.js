/* Dein Profil: Münzen, Shop für Bilder und Rahmen, Statistik gegen Freunde. Die Zeichnungen liegen in profil-bilder.js, das Aussehen in profil.css.
   Adressen: #profil · #profil/shop · #profil/freunde · #profil/erfolge und #profil/statistik (erfolge.js)

   So benutzen es die anderen Dateien:
     Profil.partie({spiel,level,erg,gegner})  nach jeder gewerteten Partie genau EINMAL. erg 1/0/-1, gegner nur online: [{name,erg}] → {muenzen,bonus}
     Profil.lohnHtml(ergebnis)                kleine Zeile „+20 Münzen“ für die Schluss-Seite
     Profil.code() · lies(text) · ohne(text)  eigenes Bild und Rahmen als EIN Zeichen, das online hinter dem Namen hängt
     Profil.plakette({dran,hut,farbe,buchstabe,zeichen})  runde Plakette wie robo() in effekte.js
     Profil.name() · setName(t)               dein Name, gilt online in allen Spielen
     Profil.karte() · zeige(rest) · pruefen(x)  Kachel für die Startseite · Seiten · geladene Sicherung säubern

   Gespeichert unter store.profil: {muenzen, besitz:[ids], avatar, rahmen, freunde:{'@name':{name,spiele:{spielId:{n,w,l,u}}}}, tag:{datum,spiele:[ids]}, name, ich, leute, werte}
   name, ich und leute gehören zur Freundesliste, siehe Kopf von freunde.js. freunde ist die Statistik, erkannt am Namen. werte: siehe Kopf von erfolge.js.
   n = gespielt, w = gewonnen, l = verloren, u = unentschieden. Gratis-Bilder stehen nicht in besitz, die gehören jedem.
   Es gibt nur Spiel-Münzen. Man kann nichts mit echtem Geld kaufen */
const Profil=(()=>{
  const {avatare:AV,rahmen:RA}=PROFIL_BILDER, BL=Object.entries(BLATT_PREIS).map(([d,preis])=>({id:'blatt-'+d,blatt:d,name:BLAETTER[d],preis})),
    WU=Object.entries(WUERFEL).filter(([,w])=>w.preis).map(([d,w])=>({id:'wuerfel-'+d,wuerfel:d,name:w.name,preis:w.preis})), ALLE=[...AV,...RA,...BL,...WU];   // BL = Kartendesigns, WU = Würfel, siehe folie.js
  const LOHN={uebung:5,anfang:5,leicht:10,mittel:20,elo:25,schwer:40,online:30};   // Münzen für einen Sieg
  const MAX=999999, CODE0=0xE000;                                                  // ab U+E000 beginnen Unicode-Zeichen ohne feste Bedeutung
  const objekt=v=>!!v&&typeof v==='object'&&!Array.isArray(v), ganz=(v,max=MAX)=>Number.isFinite(v)&&v>0?Math.min(max,Math.floor(v)):0;
  const esc=t=>String(t).replace(/[&<>"'`]/g,c=>`&#${c.charCodeAt(0)};`);          // Namen kommen von anderen Handys: im HTML immer maskieren
  const mz=n=>`${n.toLocaleString('de-DE')} ${n===1?'Münze':'Münzen'}`, partien=n=>n===1?'1 Partie':`${n} Partien`;
  const muenze='<svg class="pf-mz" viewBox="0 0 24 24" aria-hidden="true"><use href="#pf-muenze"/></svg>';
  const finde=(l,id)=>l.find(x=>x.id===id), frei=(p,x)=>x.preis===0||p.besitz.includes(x.id);

  /* ---------- Namen und Freunde ---------- */
  const sauberName=t=>{let s='';for(const c of String(t??'').replace(/[<>&"'`\p{C}]/gu,'').replace(/\s+/g,' ').trim())if((s+c).length<=12)s+=c;return s.trim()};   // \p{C} = unsichtbare Zeichen, auch unser Bild-Zeichen
  /* Woran ein Freund erkannt wird: Groß/klein ist egal. Nur die ersten 11 Zeichen zählen, denn mit Bild wird ein Name mit 12 Zeichen online um eines gekürzt.
     Das @ davor verhindert, dass ein Name wie „__proto__“ etwas Eingebautes von JavaScript trifft */
  const schluessel=name=>'@'+name.toLowerCase().slice(0,11).trim();
  const CODE8=/^[A-Z2-9]{8}$/;
  const zaehler=x=>{const w=ganz(x?.w),l=ganz(x?.l),u=ganz(x?.u);return {n:w+l+u,w,l,u}};
  const summe=f=>Object.values(f.spiele).reduce((s,x)=>({n:s.n+x.n,w:s.w+x.w,l:s.l+x.l,u:s.u+x.u}),{n:0,w:0,l:0,u:0});

  /* ---------- Daten ---------- */
  // Nimmt irgendetwas und macht daraus einen gültigen Stand. Was wir nicht kennen, fliegt raus
  function pruefen(x){
    if(!objekt(x))x={};
    const p={muenzen:ganz(x.muenzen),besitz:Array.isArray(x.besitz)?ALLE.filter(b=>b.preis&&x.besitz.includes(b.id)).map(b=>b.id):[],avatar:'',rahmen:'',freunde:{},tag:{datum:'',spiele:[]},name:typeof x.name==='string'?sauberName(x.name):'',ich:null,leute:[],werte:Erfolge.saubern(x.werte)};
    for(const [feld,l] of [['avatar',AV],['rahmen',RA]]){const b=finde(l,x[feld]);if(b&&frei(p,b))p[feld]=b.id}
    if(objekt(x.freunde))for(const f of Object.values(x.freunde).slice(0,300)){
      const name=objekt(f)&&typeof f.name==='string'?sauberName(f.name):'';if(!name||!objekt(f.spiele))continue;
      const spiele={};
      for(const {id} of SPIELE_LISTE)if(Object.hasOwn(f.spiele,id)){const z=zaehler(f.spiele[id]);if(z.n)spiele[id]=z}
      if(Object.keys(spiele).length)p.freunde[schluessel(name)]={name,spiele};
    }
    if(objekt(x.tag)&&/^\d{4}-\d\d-\d\d$/.test(x.tag.datum)&&Array.isArray(x.tag.spiele))p.tag={datum:x.tag.datum,spiele:SPIELE_LISTE.map(s=>s.id).filter(id=>x.tag.spiele.includes(id))};
    if(objekt(x.ich)&&CODE8.test(x.ich.code)&&/^04[0-9a-f]{128}$/.test(x.ich.pub)&&/^[A-Za-z0-9_-]{43}$/.test(x.ich.d)){
      p.ich={code:x.ich.code,pub:x.ich.pub,d:x.ich.d};
      if(Array.isArray(x.leute))for(const f of x.leute.slice(0,50))if(objekt(f)&&CODE8.test(f.code)&&/^[0-9a-f]{64}$/.test(f.k)&&!p.leute.some(y=>y.code===f.code))
        p.leute.push({code:f.code,k:f.k,s:p.ich.code<f.code?0:1,name:typeof f.name==='string'?sauberName(f.name):'',bild:lies(f.bild).zeichen,da:f.da?1:0,weg:f.weg?1:0,ein:/^[A-Z2-9]{6}$/.test(f.ein)?f.ein:''});
    }
    return p;
  }
  // Sicherung laden: Stammt sie aus der Zeit vor dem Freundescode, bleiben der jetzige Code und die Liste
  function laden(x){const alt=P(), n=pruefen(x??alt);if(!n.ich){n.ich=alt.ich;n.leute=alt.leute}n.name||=alt.name;return n}
  // Immer über P() lesen: Beim ersten Mal (und nach dem Laden einer Sicherung) wird der gespeicherte Stand geprüft
  let geprueft=null;
  const P=()=>{if(!geprueft||store.profil!==geprueft)geprueft=store.profil=pruefen(store.profil);return geprueft};
  const name=()=>P().name;
  function setName(t){const n=sauberName(t);if(n&&n!==P().name){P().name=n;save();ichNeu()}}
  const ichNeu=()=>{if(typeof Freunde!=='undefined')Freunde.ichNeu()};             // Name oder Bild geändert
  // Ein Freund heißt jetzt anders: Seine Statistik zieht mit um. teilt = noch ein Freund heißt so wie er bisher, dann bleibt sie liegen
  function umbenennen(alt,neu,teilt){
    const f=P().freunde, a=schluessel(alt), n=schluessel(neu);if(!Object.hasOwn(f,a)||teilt)return;
    const von=f[a];if(a!==n)delete f[a];
    if(a===n||!Object.hasOwn(f,n)){f[n]={name:neu,spiele:von.spiele};return}
    for(const [id,z] of Object.entries(von.spiele)){const y=f[n].spiele[id]||={n:0,w:0,l:0,u:0};for(const k of ['n','w','l','u'])y[k]+=z[k]}
  }
  const heute=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};

  /* ---------- Münzen verdienen ---------- */
  function partie({spiel,level,erg,gegner}={}){
    const p=P(), leute=Array.isArray(gegner)?gegner.filter(objekt):[];
    let n=Object.hasOwn(LOHN,level)?LOHN[level]:0, bonus=0;
    if(level==='online'&&!leute.length)n=LOHN.leicht;                              // nur Computer am Tisch
    n=erg>0?n:erg===0?Math.ceil(n/2):0;
    if(erg>0&&n&&eintrag(spiel)){                                                  // der erste Sieg pro Spiel und Tag zählt doppelt
      if(p.tag.datum!==heute())p.tag={datum:heute(),spiele:[]};
      if(!p.tag.spiele.includes(spiel)){p.tag.spiele.push(spiel);bonus=n}
    }
    p.muenzen=Math.min(MAX,p.muenzen+n+bonus);
    if(eintrag(spiel))for(const g of leute){
      const name=sauberName(g.name);if(!name||![1,0,-1].includes(g.erg))continue;
      const k=schluessel(name), f=Object.hasOwn(p.freunde,k)?p.freunde[k]:p.freunde[k]={name,spiele:{}}, z=f.spiele[spiel]||={n:0,w:0,l:0,u:0};
      f.name=name;z.n++;z[g.erg>0?'w':g.erg<0?'l':'u']++;                          // Schreibweise vom letzten Mal merken
    }
    Erfolge.partie({spiel,level,erg});save();
    return {muenzen:n+bonus,bonus};                                                // muenzen = alles zusammen, bonus = der Teil davon für den ersten Sieg
  }
  const lohnHtml=e=>e&&e.muenzen>0?`<p class="pf-lohn">${muenze}<b>+${mz(e.muenzen)}</b>${e.bonus>0?'<small>Erster Sieg heute, doppelt</small>':''}</p>`:'';

  /* ---------- Bild und Rahmen als ein Zeichen (für online) ---------- */
  const zuCode=(a,r)=>a||r?String.fromCharCode(CODE0+(a?a.nr:0)*32+(r?r.nr:0)):'';
  const code=()=>{const p=P();return zuCode(finde(AV,p.avatar),finde(RA,p.rahmen))};
  const ausCode=z=>{const n=typeof z==='string'&&z?z.charCodeAt(0)-CODE0:0;return n>0&&n<6400?{a:AV.find(x=>x.nr===n>>5),r:RA.find(x=>x.nr===(n&31))}:{}};
  function lies(text){
    const t=String(text??''), z=t.match(/[\uE000-\uF8FF]$/), {a,r}=ausCode(z?.[0]);
    return {name:t.replace(/[\uE000-\uF8FF]/g,''),zeichen:zuCode(a,r)};            // Unbekanntes fällt weg
  }
  const ohne=text=>lies(text).name;

  /* ---------- Plakette ----------
     Aufbau wie robo() in effekte.js, damit das CSS der Spiele (.robo, .lamp, .rand, .thinking) auch hier gilt.
     Mit Rahmen gibt es keinen farbigen Rand, und das Leuchten liegt außen um den Rahmen herum */
  function bild(a,r,{dran,hut,farbe='#e9b949',buchstabe='',cls=''}={}){
    const f=esc(farbe), [r1,r2]=r?[41.5,45]:[34,37];
    return `<svg class="robo ${dran?'thinking':''} ${cls}" viewBox="${hut?'-2 -14 84 98':'0 0 80 80'}" aria-hidden="true"><g${hut?' transform="translate(0 5)"':''} fill="none" stroke="${f}">
    <g class="lamp"><circle cx="40" cy="40" r="${r2}" stroke-width="5" opacity=".28"/><circle cx="40" cy="40" r="${r1}" stroke-width="5" opacity=".6"/></g>
    <circle cx="40" cy="40" r="32" fill="#1a1c1f" stroke-width="2.500"/>${a?`<use href="#pf-a-${a.id}" width="80" height="80" stroke="none"/>`
      :`<path d="M14 33a27 27 0 0 1 52 0q-26 11-52 0Z" fill="#fff" stroke="none" opacity=".09"/><text x="40" y="41" dy=".35em" text-anchor="middle" fill="${f}" stroke="none">${esc(buchstabe)}</text>`}${r?`<use href="#pf-r-${r.id}" width="80" height="80" stroke="none"/>`
      :a?'<circle cx="40" cy="40" r="32" class="rand" stroke-width="3"/>':''}</g>${hut?HAT:''}</svg>`;
  }
  const plakette=({zeichen='',...o}={})=>{const {a,r}=ausCode(zeichen);return bild(a,r,o)};
  const meins=(o={})=>{const p=P();return bild(finde(AV,o.avatar??p.avatar),finde(RA,o.rahmen??p.rahmen),{buchstabe:'Du',...o})};   // dein Bild, zum Ausprobieren mit anderem Avatar oder Rahmen

  const karte=()=>`<a class="card play-card pf-karte" href="#profil">${meins()}<span class="g-txt"><b>Dein Profil</b><span class="pf-geld">${muenze}${mz(P().muenzen)}</span></span><span class="go" aria-hidden="true">→</span></a>`;

  /* ---------- Seiten ---------- */
  const kopf=(titel,text)=>`<div class="pf-kopf"><div><h2>${titel}</h2><p>${text}</p></div><span class="pf-geld pf-pille">${muenze}<b>${P().muenzen.toLocaleString('de-DE')}</b></span></div>`;
  const kachel=(art,x,unten,an)=>`<button type="button" class="pf-kachel${an?' pf-an':''}" data-art="${art}" data-id="${x?x.id:''}"${an===undefined?'':` aria-pressed="${an}"`}>${art==='blatt'?`<i class="pf-edel">Legendär</i>${blattProbe(x.blatt)}`:art==='wuerfel'?wuerfelProbe(x.wuerfel):meins({[art]:x?x.id:''})}<b>${x?x.name:'Ohne'}</b>${unten}</button>`;
  const liste=art=>art==='avatar'?AV:({blatt:BL,wuerfel:WU})[art]||RA;
  const traegt=(art,x)=>art==='blatt'?blatt()===x.blatt:art==='wuerfel'?wuerfelDesign()===x.wuerfel:P()[art]===x.id;
  // Kartendesign: mitten im Spiel sofort umschalten (casino.js), sonst nur merken
  const nimmBlatt=d=>{if(typeof blattWechsel==='function'&&BLATT_SPIELE.includes(document.body.dataset.spiel))blattWechsel(d);else{store.blatt=d;save()}};
  const tragen=(art,id)=>{if(art==='blatt')return nimmBlatt(finde(BL,id)?.blatt||'fr');if(art==='wuerfel')return wuerfelNimm(finde(WU,id)?.wuerfel||'bein');const p=P(), x=finde(liste(art),id);if(id&&!(x&&frei(p,x)))return;p[art]=id;save();ichNeu()};

  function seiteProfil(){
    const p=P(), f=p.leute.filter(x=>x.da).length, n=Object.values(p.freunde).reduce((s,x)=>s+summe(x).n,0);
    const wahl=art=>`<div class="pf-gitter pf-klein">${kachel(art,null,'',!p[art])}${liste(art).filter(x=>frei(p,x)).map(x=>kachel(art,x,'',p[art]===x.id)).join('')}</div>`;
    return `<div class="pf-seite pf-profil"><div class="pf-ich">${meins({cls:'pf-gross'})}<h2>Dein Profil</h2><p class="pf-geld">${muenze}<b>${mz(p.muenzen)}</b></p></div>
      <div class="pf-wege"><a class="card play-card" href="#profil/shop"><span class="g-txt"><b>Shop</b><span>Bilder, Rahmen, Karten und Würfel</span></span><span class="go" aria-hidden="true">→</span></a>
        <a class="card play-card" href="#profil/freunde"><span class="g-txt"><b>Freunde</b><span>${f||n?[f&&(f===1?'1 Freund':`${f} Freunde`),n&&partien(n)].filter(Boolean).join(', '):'Hinzufügen, einladen und Siege zählen'}</span></span><span class="go" aria-hidden="true">→</span></a>
        <a class="card play-card" href="#profil/erfolge"><span class="g-txt"><b>Erfolge</b><span>${Erfolge.stand()} von ${Erfolge.anzahl} Medaillen</span></span><span class="go" aria-hidden="true">→</span></a>
        <a class="card play-card" href="#profil/statistik"><span class="g-txt"><b>Statistik</b><span>Partien, Siege und deine Spiele</span></span><span class="go" aria-hidden="true">→</span></a></div>
      <div class="card pf-wahl"><h3>Dein Bild</h3>${wahl('avatar')}<h3>Dein Rahmen</h3>${wahl('rahmen')}<p class="hint">Online sehen dich deine Freunde mit diesem Bild und Rahmen.</p></div>
      <div class="card pf-info"><h3>So bekommst du Münzen</h3><p>Für jeden Sieg:</p><ul>${[['Übungsspiel',LOHN.uebung],['Leicht',LOHN.leicht],['Mittel',LOHN.mittel],['Schwer',LOHN.schwer],['Online mit Freunden',LOHN.online]].map(([t,m])=>`<li><span>${t}</span><span class="pf-geld">${muenze}<b>${m}</b></span></li>`).join('')}</ul>
        <p class="hint">Dein erster Sieg am Tag zählt in jedem Spiel doppelt. Bei Unentschieden gibt es die Hälfte.</p></div></div>`;
  }

  let reiter='avatar';                                                             // welcher Teil im Shop offen ist
  function seiteShop(){
    const p=P();
    const unten=x=>traegt(reiter,x)?`<small class="pf-da">${reiter==='blatt'||reiter==='wuerfel'?'Ausgewählt':'Trägst du'}</small>`:frei(p,x)?'<small class="pf-da">Gehört dir</small>':`<small class="pf-geld${x.preis>p.muenzen?' pf-zu':''}">${muenze}${x.preis.toLocaleString('de-DE')}</small>`;
    return `<div class="pf-seite pf-shop">${kopf('Shop','Tipp etwas an, um es zu sehen.')}
      <div class="pf-reiter"><button type="button" data-reiter="avatar" aria-pressed="${reiter==='avatar'}">Bilder</button><button type="button" data-reiter="rahmen" aria-pressed="${reiter==='rahmen'}">Rahmen</button><button type="button" data-reiter="blatt" aria-pressed="${reiter==='blatt'}">Karten</button><button type="button" data-reiter="wuerfel" aria-pressed="${reiter==='wuerfel'}">Würfel</button></div>
      <div class="pf-gitter${reiter==='blatt'?' pf-blaetter':reiter==='wuerfel'?' pf-blaetter pf-wuerfel':''}">${liste(reiter).map(x=>kachel(reiter,x,unten(x))).join('')}</div>${reiter==='blatt'?'<p class="hint pf-mitte">Gilt für Durak, Poker, Blackjack und Rommé. Die anderen Kartendesigns gehören dir schon, du findest sie im Spiel unter „⋯“.</p>':reiter==='wuerfel'?'<p class="hint pf-mitte">Gilt für Liar’s Dice. Wechseln kannst du dort jederzeit unter „⋯“.</p>':''}
      <p class="hint pf-mitte">Das sind reine Spiel-Münzen. Du bekommst sie fürs Gewinnen, echtes Geld gibt es hier nicht.</p></div>`;
  }

  /* Die Freundesliste steht in freunde.js und wird erst hier geholt */
  const ladeFreunde=()=>ladeDateien(['online.js','freunde.js']);
  function zeigeFreunde(rest){
    let zu=null, weg=false;
    const los=()=>{if(!weg)zu=Freunde.seite(rest)};
    if(typeof Freunde!=='undefined')los();
    else{
      main.innerHTML='<div class="card laedt"><h2>Freunde</h2><p>Wird geladen …</p></div>';
      ladeFreunde().then(los).catch(()=>{if(!weg)main.innerHTML='<div class="card laedt"><h2>Freunde</h2><p>Die Seite konnte nicht geladen werden. Hast du gerade Internet?</p></div>'});
    }
    return ()=>{weg=true;zu?.()};
  }
  const start=()=>{if(P().ich)setTimeout(()=>ladeFreunde().catch(()=>{}),700)};       // erst die Startseite zeigen, dann nach Einladungen schauen

  /* ---------- Fenster im Shop: ansehen, kaufen, tragen ---------- */
  function fenster(art,x,neu=false){
    const p=P(), da=frei(p,x), an=traegt(art,x), fehlt=x.preis-p.muenzen, was={avatar:'Bild',rahmen:'Rahmen',blatt:'Kartendesign',wuerfel:'Würfeldesign'}[art], karten=art==='blatt', wurf=art==='wuerfel', der=art==='rahmen'?'er':'as';
    openDlg(`<div class="sheet-head"><h2>${x.name}</h2><button type="button" class="btn ghost" data-close>${neu?'Fertig':'Zurück'}</button></div>
      <div class="pf-probe${karten?' pf-karten':wurf?' pf-tisch':''}">${wurf?`<div class="pf-gross">${wuerfelProbe(x.wuerfel,[1,2,3])}${wuerfelProbe(x.wuerfel,[4,5,6])}</div>`:karten?`<div class="pf-gross">${blattProbe(x.blatt,['H12','S14','C13'])}${blattProbe(x.blatt,['D13','H14','S11'])}</div>`:`${meins({[art]:x.id,cls:'pf-gross'})}<div class="pf-probe-k">${meins({[art]:x.id})}<small>So klein ist es am Tisch</small></div>`}</div>${karten?'<p class="pf-mitte">52 Karten mit Goldfolie: Der Glanz wandert, wenn du eine Karte bewegst. Dazu gibt es einen eigenen Tisch.</p>':wurf?'<p class="pf-mitte">Schwarzes Schiffsholz mit Eisenecken, die Augen sind Golddublonen. Die Eins ist der Totenkopf.</p>':''}
      ${da?`<p class="pf-mitte">${an?karten?'Mit diesen Karten spielst du gerade.':wurf?'Mit diesen Würfeln spielst du gerade.':'Diesen Look trägst du gerade.':neu?`<b>Gekauft!</b> D${der} ${was} gehört jetzt dir.`:`Dies${der==='er'?'er':'es'} ${was} gehört dir.`}</p><button type="button" class="btn wide" id="pfTragen">${an?karten?'Wieder die klassischen Karten':wurf?'Wieder die Würfel aus Elfenbein':'Ablegen':karten||wurf?neu?'Gleich damit spielen':'Damit spielen':neu?'Gleich tragen':'Tragen'}</button>`
        :`<p class="pf-mitte pf-rechnung"><span>Preis <span class="pf-geld">${muenze}<b>${x.preis.toLocaleString('de-DE')}</b></span></span><span>Du hast <span class="pf-geld">${muenze}<b>${p.muenzen.toLocaleString('de-DE')}</b></span></span></p>
          <button type="button" class="btn wide" id="pfKauf"${fehlt>0?' disabled':''}>${fehlt>0?`Dir fehlen noch ${mz(fehlt)}`:`Für ${mz(x.preis)} kaufen`}</button>${fehlt>0?'<p class="hint pf-mitte">Gewinne ein paar Spiele, dann reicht es.</p>':`<p class="hint pf-mitte">Danach hast du noch ${mz(-fehlt)}.</p>`}`}`);
    if($('pfKauf'))$('pfKauf').onclick=()=>{
      const q=P();if(frei(q,x)||q.muenzen<x.preis)return;                          // noch einmal prüfen: Ein Doppeltipp darf nicht zweimal zahlen
      q.muenzen-=x.preis;q.besitz.push(x.id);save();neuZeichnen?.();fenster(art,x,true);setTimeout(Erfolge.pruefe,900);
      const g=$('dlg').querySelector('.pf-gross');anim(g,[{transform:'scale(.8)'},{transform:'scale(1.1)',offset:.5},{transform:'none'}],600);zFunken($('dlg').querySelector('.pf-probe'),g,22);schimmern($('dlg').querySelectorAll('.bp-k'),300);
    };
    if($('pfTragen'))$('pfTragen').onclick=()=>{tragen(art,an?'':x.id);neuZeichnen?.();closeDlg()};
  }

  const blattFenster=d=>fenster('blatt',finde(BL,'blatt-'+d));                       // aus der Auswahl im Spiel (casino.js)

  const wuerfelFenster=d=>fenster('wuerfel',finde(WU,'wuerfel-'+d));                  // ebenso in Liar’s Dice

  let neuZeichnen=null;                                                            // zeichnet die offene Seite neu, ohne dass sie nach oben springt
  function zeige(rest=[]){
    if(rest[0]==='freunde')return zeigeFreunde(rest.slice(1));
    const seite={shop:seiteShop,erfolge:Erfolge.seite,statistik:Erfolge.statistik}[rest[0]]||seiteProfil;Erfolge.pruefe();
    main.innerHTML=seite();
    neuZeichnen=()=>umbau(seite());
    main.onclick=e=>{
      const r=e.target.closest('[data-reiter]'), k=e.target.closest('.pf-kachel');
      if(r&&r.dataset.reiter!==reiter){reiter=r.dataset.reiter;neuZeichnen();anim(main.querySelector('.pf-gitter'),[{opacity:0},{opacity:1}],300)}
      if(!k)return;
      const {art,id}=k.dataset;
      if(seite===seiteShop)fenster(art,finde(liste(art),id));
      else{tragen(art,id);neuZeichnen();anim(main.querySelector('.pf-gross'),[{transform:'scale(.92)'},{transform:'none'}],350)}
    };
    rise(main.firstElementChild.children);
    return ()=>{main.onclick=null;neuZeichnen=null};
  }

  return {muenze,blattFenster,wuerfelFenster,partie,lohnHtml,code,lies,ohne,plakette,karte,zeige,pruefen,laden,start,name,setName,stand:P,sauber:sauberName,schluessel,summe,partien,umbenennen};
})();
