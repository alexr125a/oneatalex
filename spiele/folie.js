/* Kartendesigns, die man kaufen kann, und die Goldfolie darauf („Goldener Kranich“).
   So funktioniert die Folie: In den Kartenbildern sind alle goldenen Stellen Löcher. Dahinter liegt .folie, ein Goldverlauf mit Regenbogenschimmer
   (folie.css), breiter als die Karte. Verschiebt man ihn, wandert der Glanz durch die Löcher. Bewegt wird nur „transform“, das ist billig.
     folieHtml(karte)          kommt in jede gezeichnete Karte (card in app.js), sichtbar nur bei diesem Design
     schimmern(karten, wann)   einmal Licht darüberlaufen lassen: beim Legen (effekte.js) und alle paar Sekunden von selbst
     blattProbe(d)             Rückseite und Karten eines Designs zum Ansehen, für Shop und Auswahl
   Preise stehen in BLATT_PREIS. Gekauft wird im Profil (profil.js, art 'blatt'), gemerkt als „blatt-<design>“ in store.profil.besitz */
const BLATT_PREIS={kranich:1000};
const blattFrei=d=>!BLATT_PREIS[d]||Profil.stand().besitz.includes('blatt-'+d);
// Würfeldesigns für Liar’s Dice: Name, Preis, Bild. Das gewählte steht in store.wuerfel, gekauft wird wie bei den Karten („wuerfel-<design>“)
const WUERFEL={bein:{name:'Elfenbein',bild:'wuerfel'},pirat:{name:'Piratengold',bild:'wuerfel-pirat',preis:100}};
const wuerfelFrei=d=>!WUERFEL[d].preis||Profil.stand().besitz.includes('wuerfel-'+d);
const wuerfelDesign=()=>Object.hasOwn(WUERFEL,store.wuerfel)&&wuerfelFrei(store.wuerfel)?store.wuerfel:'bein';
const wuerfelSetzen=()=>{document.body.dataset.wuerfel=wuerfelDesign()};             // den Rest macht liarsdice-bilder.css
const wuerfelProbe=(d,l=[1,5,6])=>`<span class="wp" aria-hidden="true">${l.map(z=>`<i style="background:url(karten/liarsdice/${WUERFEL[d].bild}.png) ${z*100/6}% 0/700% 100%"></i>`).join('')}</span>`;
const wuerfelWahl=()=>`<div class="wu-wahl" role="group" aria-label="Würfel">${Object.entries(WUERFEL).map(([d,w])=>`<button type="button" class="wu" data-wuerfel="${d}" aria-pressed="${d===wuerfelDesign()}">${wuerfelProbe(d)}<b>${w.name}</b>${wuerfelFrei(d)?'':`<span class="bl-preis">${Profil.muenze}${w.preis}</span>`}</button>`).join('')}</div>`;
function wuerfelNimm(d){
  store.wuerfel=d;save();wuerfelSetzen();
  document.querySelectorAll('.wu').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wuerfel===d));
}
document.addEventListener('click',e=>{
  const b=e.target.closest('.wu');if(!b)return;
  const d=b.dataset.wuerfel;
  if(!wuerfelFrei(d))Profil.wuerfelFenster(d);else if(d!==wuerfelDesign()){wuerfelNimm(d);hopSmall(b.querySelector('.wp'),true)}
});
const phase=c=>-([...c].reduce((s,x)=>s*31+x.charCodeAt(0),7)%30);                 // jede Karte glänzt an einer anderen Stelle
const folieHtml=c=>`<i class="folie" style="--ph:${phase(c)}%"></i>`;
const blattProbe=(d,l=['H12','S14','C13'])=>`<span class="bp" data-blatt="${d}" aria-hidden="true"><span class="bp-k">${folieHtml('back')}<img src="karten/${d}/back.png" alt="" draggable="false"></span>${l.map(c=>`<span class="bp-k">${folieHtml(c)}<img src="${kartenBild(c,d)}" alt="" draggable="false"></span>`).join('')}</span>`;

function schimmern(l,wann=0,takt=60){
  if(calm.matches)return;
  [...l].forEach((k,i)=>{
    const f=k.querySelector?.('.folie');if(!f)return;
    const p=parseFloat(f.style.getPropertyValue('--ph'))||0;
    f._licht?.cancel();
    f._licht=f.animate([{transform:`translateX(${p}%)`},{transform:`translateX(${p-100/3}%)`}],{duration:1500,delay:wann+i*takt,easing:'cubic-bezier(.45,0,.35,1)',pseudoElement:'::before'});   // genau eine Wiederholung weiter: Anfang und Ende sehen gleich aus
  });
}
// Von selbst: alle paar Sekunden wandert das Licht über die Karten, die gerade zu sehen sind. Keine Dauer-Animation, sonst zeichnet das iPhone ständig
setInterval(()=>{
  if(document.hidden||calm.matches)return;
  const shop=main.querySelectorAll('.bp-k'), l=shop.length?shop:document.body.dataset.blatt==='kranich'?main.querySelectorAll('.pc.fr'):[];
  schimmern([...l].slice(-14));
  const d=$('dlg');if(d.open)schimmern(d.querySelectorAll('.bp-k'));
},5200);
