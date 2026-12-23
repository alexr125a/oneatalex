/* Alex’ Spielebeibringer – der Rahmen für alle Spiele:
   Speichern, Seitenwechsel, Karten zeichnen, Fenster. Jedes Spiel meldet sich mit addGame({...}) an.
   Neues Spiel (z. B. Schach): eigene Datei schach.js mit addGame(...) anlegen und in index.html einbinden. */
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
const SUIT_NAME={S:'Pik',H:'Herz',D:'Karo',C:'Kreuz'}, RANK_NAME={11:'Bube',12:'Dame',13:'König',14:'Ass'}, RANK_SHORT={11:'B',12:'D',13:'K',14:'A'};
const rankName=r=>RANK_NAME[r]||String(r);
const cardName=c=>SUIT_NAME[c[0]]+' '+rankName(+c.slice(1));
const ico=s=>`<svg class="su ${s==='H'||s==='D'?'red':''}" aria-hidden="true"><use href="#s-${s}"/></svg>`;
const suitTxt=s=>`<b class="ct">${ico(s)}${SUIT_NAME[s]}</b>`;     // Farbe im Text
const cardTxt=c=>`<b class="ct">${ico(c[0])}${cardName(c)}</b>`;     // Karte im Text
// Eine Karte. o: {trump: Trumpf-Farbe (→ Stern), cls, btn: antippbar, off: gedimmt}
function card(c,o={}){
  const r=+c.slice(1), tr=o.trump===c[0], tag=o.btn?'button':'span';
  return `<${tag}${o.btn?` type="button" data-card="${c}"`:' role="img"'} data-id="${c}" class="pc ${c[0]==='H'||c[0]==='D'?'red':''} ${o.cls||''}" aria-label="${cardName(c)}${tr?' (Trumpf)':''}">
    <span class="r">${RANK_SHORT[r]||r}</span><svg aria-hidden="true"><use href="#s-${c[0]}"/></svg>${tr?'<i class="tr" aria-hidden="true">★</i>':''}</${tag}>`;
}
const back=(cls='')=>`<span class="pc back ${cls}" aria-hidden="true"></span>`;

/* ---------- Fenster ---------- */
function openDlg(html){
  const d=$('dlg');d.innerHTML=html;d.classList.remove('out');
  if(!d.open)d.showModal();
  d.scrollTop=0;
}
function closeDlg(){
  const d=$('dlg');if(!d.open)return;
  if(calm.matches){d.close();return}
  d.classList.add('out');setTimeout(()=>{d.close();d.classList.remove('out')},180);
}
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg')||e.target.closest('[data-close]'))closeDlg()});
$('dlg').addEventListener('cancel',e=>{e.preventDefault();closeDlg()});

/* ---------- Spiele und Seitenwechsel ----------
   Adresse: #start = Auswahl, #durak = Übersicht eines Spiels, #durak/… = Lektion oder Partie */
const games={};
function addGame(g){games[g.id]=g}

function renderStart(){
  main.innerHTML=`<div class="talk lead">${karlo('cheer')}<div class="bubble"><b>Hallo, ich bin Karlo!</b><p>Such dir ein Spiel aus. Du brauchst kein Vorwissen, wir fangen ganz von vorne an.</p></div></div>
    <div class="g-list">${Object.values(games).map(g=>{
      const p=g.progress();
      return `<a class="card g-card" href="#${g.id}"><span class="g-ico" aria-hidden="true">${g.icon}</span>
        <span class="g-txt"><b>${g.name}</b><span>${g.text}</span>
          <span class="bar" role="img" aria-label="${p.done} von ${p.all} Lektionen geschafft"><i style="transform:scaleX(${p.done/p.all})"></i></span>
          <small>${p.done?`${p.done} von ${p.all} Lektionen geschafft`:`${p.all} kurze Lektionen, danach ein Übungsspiel`}</small></span>
        <span class="go" aria-hidden="true">→</span></a>`}).join('')}
      <!-- Platzhalter: Schach kommt als Nächstes -->
      <div class="card g-card soon"><span class="g-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3a3.500 3.500 0 0 1 2.200 6.200H16v2h-1.800c.2 3 1 5 2.800 6.800H7c1.800-1.800 2.600-3.800 2.800-6.800H8v-2h1.800A3.500 3.500 0 0 1 12 3ZM6 19h12v2.500H6Z"/></svg></span>
        <span class="g-txt"><b>Schach</b><span>Kommt als Nächstes.</span></span></div>
    </div>`;
  rise(main.querySelectorAll('.lead,.g-card'));
  hop(main.querySelector('.karlo'));
}

let leave=null;   // räumt die alte Ansicht auf (z. B. wartende Computer-Züge)
function route(){
  if(leave){leave();leave=null}
  document.querySelectorAll('.confetti').forEach(c=>c.remove());
  const [id,...rest]=location.hash.slice(1).split('/'), g=games[id];
  document.body.dataset.view=g?(rest[0]||'uebersicht'):'start';
  const up=$('upLink');
  up.hidden=!g;
  if(g){up.href=rest.length?'#'+id:'#start';up.textContent=rest.length?'‹ '+g.name:'‹ Alle Spiele'}
  if(g)leave=g.show(rest)||null;else renderStart();
  scrollTo(0,0);
}
addEventListener('hashchange',()=>{closeDlg();route()});

/* iPhone-App: Hintergrund-Helfer von One@Alex anmelden (../sw.js) – damit alles auch offline startet */
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
