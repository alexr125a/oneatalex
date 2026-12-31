/* Gemeinsames für Blackjack und Poker: Kartendesign (unten, auch für Durak und Rommé) und Spiel-Chips (nur zum Spielen, kein echtes Geld).
   chip(100)      = ein Chip von oben, mit Zahl
   stapel(345)    = Chip-Stapel in Schrägansicht für einen Betrag (höchstens 8 Chips, große Werte unten)
   betrag(12500)  = Zahl schön geschrieben: 12.500
   kurzBetrag(12500) = kurz, wo wenig Platz ist: 12,5k (ab 10.000, mit ab=1000 schon früher) */
const CHIP_ART=[[1000,'#e9b949','#1d1503'],[500,'#7d2433','#fff'],[100,'#4a5560','#fff'],[25,'#ff6b00','#1d1503'],[5,'#e8e2d4','#1d2023']];
const chipArt=v=>CHIP_ART.find(a=>v>=a[0])||CHIP_ART[4];
const betrag=n=>Math.round(n).toLocaleString('de-DE');
const kurzBetrag=(n,ab=10000)=>{
  const a=Math.abs(n);if(a<ab)return betrag(n);
  const [t,z]=a<999500?[1000,'k']:[1e6,'M'], x=n/t;
  return x.toLocaleString('de-DE',{maximumFractionDigits:Math.abs(x)<10?2:Math.abs(x)<100?1:0})+z};
const chip=(v,cls='')=>{const [,f,t]=chipArt(v);
  return `<span class="ca-chip ${cls}" style="--cf:${f};--ct:${t}"><b>${v>=10000?Math.round(v/1000)+'k':betrag(v)}</b></span>`};
function stapel(n,max=8){
  const l=[];let r=Math.max(0,Math.round(n));
  for(const [w] of CHIP_ART)while(r>=w&&l.length<max){l.push(w);r-=w}
  if(!l.length&&n>0)l.push(5);
  return `<span class="ca-stapel" style="--n:${l.length}" aria-hidden="true">${l.map((w,i)=>`<i style="--cf:${chipArt(w)[1]};--i:${i}"></i>`).join('')}</span>`;
}
/* ---------- Kartendesign ---------- */
// Kartenbilder vorab laden, sonst ruckelt das erste Austeilen
function blattLaden(){
  const d=blatt();
  bilderLaden([`karten/${d}/back.png`,...(document.body.dataset.spiel==='romme'?[kartenBild('J',d)]:[]),...[...'SHDC'].flatMap(s=>Array.from({length:13},(_,i)=>kartenBild(s+(i+2),d)))]);
}
// Das gewählte Design an der Seite eintragen (casino.css holt sich daraus Papier und Rückseite). Ruft route() in app.js auf
function blattSetzen(){document.body.dataset.blatt=blatt();blattLaden()}
// Auswahl: pro Design eine Kachel mit König, Dame und Rückseite. Steht in den Spiel-Einstellungen (⋯) und im Fenster aus der Übersicht
const blattWahl=()=>`<div class="bl-wahl" role="group" aria-label="Kartendesign">${Object.entries(BLAETTER).map(([d,name])=>{const zu=!blattFrei(d);return `<button type="button" class="bl${BLATT_PREIS[d]?' bl-edel':''}${zu?' bl-zu':''}" data-blatt="${d}" aria-pressed="${d===blatt()}">
  ${BLATT_PREIS[d]?blattProbe(d):`<span class="bl-karten" aria-hidden="true">${back()}${['H12','S13'].map(c=>card(c).replace(kartenBild(c),kartenBild(c,d))).join('')}</span>`}<b>${name}</b>${zu?`<span class="bl-preis">${Profil.muenze}${BLATT_PREIS[d].toLocaleString('de-DE')}</span>`:''}</button>`}).join('')}</div>`;
const blattZeile=()=>`<button type="button" class="card el-link bl-zeile" data-blattfenster><span class="g-txt"><b>Kartendesign</b><span>${BLAETTER[blatt()]}</span></span><span class="go" aria-hidden="true">→</span></button>`;
// Umschalten tauscht nur die Bilder der sichtbaren Karten aus, das laufende Spiel merkt davon nichts
function blattWechsel(d){
  store.blatt=d;save();blattSetzen();
  document.querySelectorAll('.pc.fr img').forEach(b=>{if(!b.closest('.bl'))b.src=kartenBild(b.getAttribute('src').match(/([SHDC]\d+|J)\.\w+$/)[1],d)});
  document.querySelectorAll('.bl').forEach(b=>b.setAttribute('aria-pressed',b.dataset.blatt===d));
  document.querySelectorAll('.bl-zeile .g-txt span').forEach(s=>{s.textContent=BLAETTER[d]});
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.bl');
  if(b){if(!blattFrei(b.dataset.blatt))Profil.blattFenster(b.dataset.blatt);else if(b.dataset.blatt!==blatt()){blattWechsel(b.dataset.blatt);hopSmall(b.querySelector('.bl-karten,.bp'),true)}return}
  if(e.target.closest('[data-blattfenster]'))openDlg(`<div class="sheet-head"><h2>Kartendesign</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <p>Gilt für Durak, Poker, Blackjack und Rommé. Du kannst auch mitten im Spiel wechseln, über „⋯“.</p>${blattWahl()}`);
});
