/* Alex’ Spielesammlung – der Rahmen für alle Spiele:
   Speichern, Seitenwechsel, Karten zeichnen, Fenster. Jedes Spiel meldet sich mit addGame({...}) an.
   Neues Spiel: Regeln-Datei und Anzeige-Datei anlegen (Vorbild: durak-regeln.js, durak.js) und in liste.js eintragen. */
const $=id=>document.getElementById(id), main=$('main');

/* ---------- Speichern (nur auf diesem Gerät) ---------- */
const KEY='spiele-v1';
let store={};
try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(ok=>ok||navigator.storage.persist()).catch(()=>{});

/* ---------- Kleine Helfer ---------- */
const SOFT='cubic-bezier(.22,1,.36,1)', calm=matchMedia('(prefers-reduced-motion: reduce)');
const anim=(el,frames,ms=350,delay=0)=>{if(el&&!calm.matches)return el.animate(frames,{duration:ms,delay,easing:SOFT,fill:'backwards'})};
const rise=els=>[...els].forEach((el,i)=>anim(el,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],480,i*45));
// Figur springt fröhlich ins Bild
const hop=el=>anim(el,[{transform:'translateY(50px) scale(.6)',opacity:0},{transform:'translateY(-22px) rotate(8deg)',opacity:1,offset:.5},{transform:'translateY(4px) scale(1.08,.9)',offset:.78},{transform:'none'}],800,150);
// Kleiner Hüpfer (ok) oder Kopfschütteln (nicht ok), und Sprechblase aufploppen
const hopSmall=(el,ok)=>ok?anim(el,[{transform:'none'},{transform:'translateY(-18px) rotate(7deg)',offset:.4},{transform:'scale(1.08,.92)',offset:.8},{transform:'none'}],520):shake(el);
const pop=el=>anim(el,[{transform:'scale(.7)',opacity:0},{transform:'scale(1.04)',opacity:1,offset:.6},{transform:'none'}],380);
const shake=el=>anim(el,[{transform:'none'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'none'}],320);

/* ---------- Karten ---------- */
// Französische Karten: großer Buchstabe + Zahl („H7“). Deutsche Karten (Schafkopf): kleiner Buchstabe + Zeichen („eO“ = Eichel-Ober, Z = 10, A = Sau)
const SUIT_NAME={S:'Pik',H:'Herz',D:'Karo',C:'Kreuz',e:'Eichel',g:'Gras',h:'Herz',s:'Schellen'}, RANK_NAME={11:'Bube',12:'Dame',13:'König',14:'Ass',A:'Sau',K:'König',O:'Ober',U:'Unter',Z:'10'}, RANK_SHORT={11:'B',12:'D',13:'K',14:'A',Z:'10'};
const german=c=>c[0]>'a';
const rankName=r=>RANK_NAME[r]||String(r);
const cardName=c=>c==='J'?'Joker':SUIT_NAME[c[0]]+(german(c)&&'AKOU'.includes(c[1])?'-':' ')+rankName(c.slice(1));
const suitCls=s=>german(s)?'c-'+s:s==='H'||s==='D'?'red':'';
const ico=s=>`<svg class="su ${suitCls(s)}" aria-hidden="true"><use href="#s-${s}"/></svg>`;
const suitTxt=s=>`<b class="ct">${ico(s)}${SUIT_NAME[s]}</b>`;     // Farbe im Text
const cardTxt=c=>`<b class="ct">${ico(c[0])}${cardName(c)}</b>`;     // Karte im Text
// Schafkopf-Karten gibt es als bayerisches Bild (Ordner karten/) oder einfach (großer Buchstabe). Umschalten: „⋯“ im Übungsspiel
const bildKarte=c=>german(c)&&store.schafkopf?.cards!=='einfach';
// Gezeichnetes französisches Blatt für diese Spiele
const BLATT_SPIELE=['durak','poker','blackjack','romme'];
// Kartendesigns zum Auswählen: Ordnername in karten/ → Anzeigename. Das gewählte steht in store.blatt und gilt für alle Spiele in BLATT_SPIELE
const BLAETTER={fr:'Klassisch',tradition:'Traditionell',sage:'Dunkle Sage',dracula:'Dracula',kranich:'Goldener Kranich'};   // „Goldener Kranich“ gibt es im Shop, siehe folie.js
const blatt=()=>Object.hasOwn(BLAETTER,store.blatt)&&blattFrei(store.blatt)?store.blatt:'fr';
// Bild einer Karte. Bube bis Ass sind außer bei „Klassisch“ fertige Bilder (PNG): Als SVG ruckelten die vielen Linien beim Austeilen
// Der Joker heißt überall nur „J“ (Rommé)
const kartenBild=(c,d=blatt())=>`karten/${d}/${c}.${d==='kranich'||d!=='fr'&&(c==='J'||c.slice(1)>10)?'png':'svg'}`;
// Bilder vorab laden und festhalten, damit eine Karte sofort da ist, wenn sie erscheint. Klappt eins nicht, wird es beim nächsten Mal neu versucht
const bildVorrat=new Map();
const bilderLaden=l=>l.forEach(n=>{if(bildVorrat.has(n))return;const b=new Image();bildVorrat.set(n,b);b.onerror=()=>bildVorrat.delete(n);b.src=n});
// Spiele mit den bayerischen Karten: Bilder schon beim Öffnen holen (route), denn auch die Lektionen brauchen sie
const BAYERISCH=['schafkopf','watten'];
const bayerischLaden=()=>bilderLaden([...'eghs'].flatMap(s=>[...'AZKOU987'].map(r=>`karten/${s}${r}.svg`)));
const blattKarte=c=>!german(c)&&BLATT_SPIELE.includes(document.body.dataset.spiel);
// Eine Karte. o: {trump: Trumpf-Farbe oder Funktion „ist Trumpf?“ (→ Stern), cls, btn: antippbar, off: gedimmt, id: eigene Kennung, falls es die Karte zweimal gibt}
function card(c,o={}){
  const r=c.slice(1), tr=typeof o.trump==='function'?o.trump(c):o.trump===c[0], tag=o.btn?'button':'span', bild=bildKarte(c), fr=blattKarte(c), id=o.id||c;
  return `<${tag}${o.btn?` type="button" data-card="${id}"`:' role="img"'} data-id="${id}" class="pc ${bild?'bild':fr?'fr':''} ${suitCls(c[0])} ${o.cls||''}" aria-label="${cardName(c)}${tr?' (Trumpf)':''}">
    ${bild?`<img src="karten/${c}.svg" alt="" draggable="false" decoding="sync">`:fr?`${folieHtml(c)}<img src="${kartenBild(c)}" alt="" draggable="false" decoding="sync">${c==='J'?'':`<span class="r r${r}">${RANK_SHORT[r]||r}</span><svg class="eck" aria-hidden="true"><use href="#s-${c[0]}"/></svg>`}`:`<span class="r">${RANK_SHORT[r]||r}</span><svg class="eck" aria-hidden="true"><use href="#s-${c[0]}"/></svg><svg aria-hidden="true"><use href="#s-${c[0]}"/></svg>`}${tr?'<i class="tr" aria-hidden="true">★</i>':''}</${tag}>`;
}
const back=(cls='')=>`<span class="pc back ${cls}" aria-hidden="true"></span>`;

/* ---------- Fenster ---------- */
function openDlg(html){
  const d=$('dlg');d.innerHTML=html;d.classList.remove('out','zz-kopf');
  if(!d.open){d.showModal();d.tabIndex=-1;d.focus()}                          // sonst wählt das iPhone den ersten Knopf aus und malt einen Rahmen darum
  d.scrollTop=0;
}
function closeDlg(){
  const d=$('dlg');if(!d.open)return;
  if(calm.matches){d.close();return}
  d.classList.add('out');setTimeout(()=>{if(d.classList.contains('out')){d.close();d.classList.remove('out')}},180);   // ohne „out“ hat sich inzwischen ein neues Fenster geöffnet
}
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg')||e.target.closest('[data-close]'))closeDlg()});
$('dlg').addEventListener('cancel',e=>{e.preventDefault();closeDlg()});

/* ---------- Spiele und Seitenwechsel ----------
   Adresse: #start = Auswahl, #durak = Übersicht eines Spiels, #durak/… = Lektion oder Partie */
const games={};                                                                           // nur die Spiele, die schon geladen sind
const eintrag=id=>SPIELE_LISTE.find(s=>s.id===id);                                        // Name, Symbol und Dateien stehen in liste.js
function addGame(g){games[g.id]={...eintrag(g.id),...g};if(g.progress().all!==games[g.id].lektionen)console.warn(`liste.js: ${g.id} hat ${g.progress().all} Lektionen`)}
/* Dateien eines Spiels holen, jede nur einmal. Erst wenn alle da sind, werden die Skripte der Reihe nach gestartet:
   Bricht das Internet mittendrin ab, ist nichts halb geladen und „Nochmal versuchen“ klappt.
   CSS kommt vor desktop.css, damit die gemeinsamen Regeln am Schluss gelten */
const geholt=new Map(), gestartet=new Set();
function hole(datei){
  if(!geholt.has(datei))geholt.set(datei,(datei.endsWith('.css')?new Promise((ok,nein)=>{
    const el=document.createElement('link');el.rel='stylesheet';el.href=datei;el.onload=ok;el.onerror=()=>{el.remove();nein(Error(datei))};
    document.querySelector('link[href$="desktop.css"]').before(el);
  }):fetch(datei).then(r=>{if(!r.ok)throw Error(datei);return r.text()})).catch(e=>{geholt.delete(datei);throw e}));
  return geholt.get(datei);
}
const ladeSpiel=async id=>{if(!games[id])await ladeDateien(eintrag(id).dateien)};
async function ladeDateien(l){                                              // auch für die Freundesliste (profil.js)
  const inhalt=await Promise.all(l.map(hole));
  l.forEach((datei,i)=>{
    if(datei.endsWith('.css')||gestartet.has(datei))return;
    gestartet.add(datei);const el=document.createElement('script');el.textContent=inhalt[i]+'\n//# sourceURL='+datei;document.body.append(el);
  });
}

function renderStart(){
  main.innerHTML=`<div class="talk lead">${karlo('cheer')}<div class="bubble"><b>Hallo, ich bin Karlo!</b><p>Such dir ein Spiel aus. Du brauchst kein Vorwissen, wir fangen ganz von vorne an.</p></div></div>
    <div class="g-list">${SPIELE_LISTE.map(g=>{
      const all=g.lektionen, p={all,done:Math.min(all,Object.keys(store[g.id]?.done||{}).length)};
      return `<a class="card g-card" data-thema="${g.id}" href="#${g.id}"><span class="g-ico" aria-hidden="true">${g.icon}</span>
        <span class="g-txt"><b>${g.name}</b><span>${g.text}</span>
          <span class="bar" role="img" aria-label="${p.done} von ${p.all} Lektionen geschafft"><i style="transform:scaleX(${p.done/p.all})"></i></span>
          <small>${p.done?`${p.done} von ${p.all} Lektionen geschafft`:g.umfang||`${p.all} kurze Lektionen, Übungsspiel und 3 Stufen`}</small></span>
        <span class="go" aria-hidden="true">→</span></a>`}).join('')}
    </div>`;
  main.querySelector('.lead').insertAdjacentHTML('afterend',Profil.karte());
  leave=()=>{main.onpointerdown=null};
  main.onpointerdown=e=>{const k=e.target.closest('.g-card');if(k)ladeSpiel(k.dataset.thema).catch(()=>{})};   // schon beim Berühren anfangen zu laden
  rise(main.querySelectorAll('.lead,.pf-karte,.g-card'));
  hop(main.querySelector('.karlo'));
}

let seite=0;      // zählt die Seitenwechsel: Hat man inzwischen woanders hingetippt, wird das fertig geladene Spiel nicht mehr gezeigt
let leave=null;   // räumt die alte Ansicht auf (z. B. wartende Computer-Züge)
// Kopfzeile: Startseite = One@Alex · Übersicht eines Spiels = ‹ Alle Spiele und One@Alex · alles darunter (Lektion, Partie, …) = nur ‹ Spiel.
// So kann man mitten im Spiel nicht aus Versehen ganz zu One@Alex zurück (Aussehen: style.css unter „Kopf“)
async function route(){
  const [id,...rest]=location.hash.slice(1).split('/'), nr=++seite, info=eintrag(id);
  const raus=()=>{handZug=handZiehen=null;if(leave){leave();leave=null}document.querySelectorAll('.confetti').forEach(c=>c.remove())};
  if(info&&!games[id]){                                                   // beim ersten Mal: Dateien des Spiels holen, solange bleibt die alte Seite stehen
    const zeig=(t,knopf='')=>{raus();document.body.dataset.spiel=id;document.body.dataset.view='laden';leiste(false);const up=$('upLink');up.hidden=false;up.href='#start';up.textContent='‹ Alle Spiele';main.innerHTML=`<div class="card laedt"><h2>${info.name}</h2><p>${t}</p>${knopf}</div>`};
    const uhr=setTimeout(()=>{if(nr===seite)zeig('Wird geladen …')},400);
    try{await ladeSpiel(id)}catch(e){}
    clearTimeout(uhr);
    if(nr!==seite)return;
    if(!games[id]){zeig('Das Spiel konnte nicht geladen werden. Hast du gerade Internet?','<button type="button" class="btn wide" id="nochmal">Nochmal versuchen</button>');$('nochmal').onclick=route;return}
  }
  raus();
  const g=games[id]||(id==='profil'?{name:'Profil',show:Profil.zeige}:null);   // #profil ist kein Spiel, benutzt aber dieselbe Kopfzeile
  document.body.dataset.spiel=g?id:'';if(id==='liarsdice')wuerfelSetzen();if(BLATT_SPIELE.includes(id))blattSetzen();else delete document.body.dataset.blatt;if(BAYERISCH.includes(id))bayerischLaden();   // Kartendesign, siehe casino.js
  document.body.dataset.view=g?(rest[0]||'uebersicht'):'start';
  const up=$('upLink');
  up.hidden=!g;leiste(false);                                             // das Spiel schaltet sie beim Zeichnen selbst ein
  if(g){up.href=rest.length?'#'+id:'#start';up.textContent=rest.length?'‹ '+g.name:'‹ Alle Spiele'}
  if(g)leave=g.show(rest)||null;else renderStart();
  scrollTo(0,0);
}
addEventListener('hashchange',()=>{closeDlg();route()});

/* iPhone-App: Hintergrund-Helfer von One@Alex anmelden (../sw.js) – damit alles auch offline startet */
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
