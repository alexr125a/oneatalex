/* Handkarten selbst sortieren: Karte nehmen, an eine andere Stelle ziehen, loslassen. Für Durak, Schafkopf, Watten, Drei Reihen und Rommé.
   Kurzes Antippen bleibt, was es war: Gezogen wird erst ab ein paar Pixeln Bewegung, der Klick danach wird geschluckt.
     ordnen('.hand', P)                     im Spiel einmal anmelden (oder statt P eine Funktion, sie bekommt die neue Reihenfolge)
     ordne(P, karten, sortiert, dazu)       beim Zeichnen: Karten in deiner Reihenfolge, ohne eigene Reihenfolge so, wie sortiert() sie legt.
                                            dazu = es kommen Karten nach (sie landen hinten). Sonst heißt eine fremde Karte: neu ausgeteilt, wieder automatisch
   Gespeichert in P.ord (Liste der Karten, null = automatisch). Zurück auf automatisch: „⋯“ (gameOpts in lernen.js, hand:true).
   Bewegt wird über „translate“ statt „transform“, damit herausgezogene und fliegende Karten (effekte.js) ungestört bleiben. */
let handZiehen=null, handZug=null, schluckBis=0;
const ordnen=(sel,ziel)=>{handZiehen={sel,fn:typeof ziel==='function'?ziel:l=>{ziel.ord=l;save()}}};
function ordne(P,karten,sortiert,dazu=false){
  if(Array.isArray(P.ord)){
    const da=P.ord.filter(c=>karten.includes(c)), neu=karten.filter(c=>!P.ord.includes(c));
    if(da.length&&(dazu||!neu.length))return P.ord=[...da,...neu];
    if(karten.length)P.ord=null;
  }
  return sortiert(karten);
}
const handKarten=()=>[...main.querySelectorAll(`${handZiehen.sel} .pc[data-id]`)].filter(e=>!e.classList.contains('zug'));

main.addEventListener('pointerdown',e=>{
  schluckBis=0;
  if(!handZiehen||handZug||!e.isPrimary||e.button)return;
  const el=e.target.closest('.pc[data-id]');if(!el||!el.closest(handZiehen.sel))return;
  handZug={el,nr:e.pointerId,x:e.clientX,y:e.clientY,los:false};
});
main.addEventListener('dragstart',e=>{if(e.target.closest?.('.pc'))e.preventDefault()});   // Browser am PC wollen sonst das Bild mitnehmen
addEventListener('pointermove',e=>{
  const Z=handZug;if(!Z||e.pointerId!==Z.nr)return;
  if(!Z.los){
    if(Math.hypot(e.clientX-Z.x,e.clientY-Z.y)<9)return;
    const l=handKarten();if(!Z.el.isConnected||l.length<2){handZug=null;return}
    Object.assign(Z,{los:true,l,ids:l.map(k=>k.dataset.id).join(),platz:l.map(mitteVon),von:l.indexOf(Z.el),z:lupe(main),h:Z.el.offsetHeight});Z.nach=Z.von;
    try{Z.el.setPointerCapture(Z.nr)}catch(x){}
  }
  Z.dx=(e.clientX-Z.x)/Z.z;Z.dy=(e.clientY-Z.y)/Z.z;
  const a=Z.platz[Z.von], x=a.x+Z.dx, y=a.y+Z.dy, ys=Z.platz.map(p=>p.y);
  // Weit weg von der Hand losgelassen heißt: doch nicht. Sonst zählt der nächste Platz
  if(y<Math.min(...ys)-Z.h*1.4||y>Math.max(...ys)+Z.h*1.4)Z.nach=Z.von;
  else{let b=1/0;Z.platz.forEach((p,i)=>{const d=Math.hypot(p.x-x,p.y-y);if(d<b){b=d;Z.nach=i}})}
  zeigZug();
});
// Die genommene Karte folgt dem Finger, die anderen rücken auf den Platz, den sie danach hätten
function zeigZug(){
  const Z=handZug;
  Z.l.forEach((k,i)=>{
    if(i===Z.von){Object.assign(k.style,{translate:`${Z.dx}px ${Z.dy}px`,scale:'1.08',zIndex:20,transition:'scale .15s'});k.querySelector('.folie')?.style.setProperty('--sch',`${-Z.dx*.6}px`);return}
    const j=i>Z.von&&i<=Z.nach?i-1:i<Z.von&&i>=Z.nach?i+1:i, p=Z.platz[i], n=Z.platz[j];
    k.style.transition=calm.matches?'none':'translate .2s cubic-bezier(.22,1,.36,1)';k.style.translate=`${n.x-p.x}px ${n.y-p.y}px`;
  });
}
// Das Spiel hat neu gezeichnet, während du eine Karte hältst (umbau in effekte.js): weitermachen, außer die Hand ist jetzt eine andere
function zugNach(){
  const Z=handZug;if(!Z?.los)return;
  if(handZiehen&&Z.el.isConnected&&handKarten().map(k=>k.dataset.id).join()===Z.ids)zeigZug();else zugWeg();
}
function zugWeg(){
  const Z=handZug;handZug=null;if(!Z?.los)return;
  schluckBis=Date.now()+400;for(const k of Z.l)for(const s of ['translate','scale','zIndex','transition'])k.style[s]='';
  Z.el.querySelector('.folie')?.style.removeProperty('--sch');
}
function handLos(e){
  const Z=handZug;if(!Z||e.pointerId!==Z.nr)return;
  if(!Z.los){handZug=null;return}
  if(e.type==='pointercancel')Z.nach=Z.von;
  const {l,el,von,nach}=Z, vor=l.map(kasten);
  if(nach!==von){
    // Nur die eine Karte umhängen, die anderen bleiben liegen. Bei zwei Reihen danach auffüllen, damit jede so viele Karten behält wie vorher
    const neu=l.filter(k=>k!==el), reihen=[...new Set(l.map(k=>k.parentNode))], zahl=reihen.map(r=>l.filter(k=>k.parentNode===r).length), in_=r=>l.filter(k=>k.parentNode===r).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1);
    neu[nach]?neu[nach].before(el):neu.at(-1).after(el);
    neu.splice(nach,0,el);
    for(let i=0;i<reihen.length-1;i++){
      let r=in_(reihen[i]), n=in_(reihen[i+1]);
      while(r.length>zahl[i]){const k=r.pop();n[0]?n[0].before(k):reihen[i+1].append(k);n.unshift(k)}
      while(r.length<zahl[i]&&n.length){const k=n.shift();r.at(-1)?r.at(-1).after(k):reihen[i].append(k);r.push(k)}
    }
    handZiehen?.fn(neu.map(k=>k.dataset.id));
  }
  zugWeg();
  const da=l.map(kasten);                                                   // erst alles messen, dann alles bewegen
  if(!calm.matches)l.forEach((k,i)=>{
    const dx=vor[i].left+vor[i].width/2-da[i].left-da[i].width/2, dy=vor[i].top+vor[i].height/2-da[i].top-da[i].height/2;
    if(Math.abs(dx)+Math.abs(dy)>1)k.animate([{offset:0,translate:`${dx}px ${dy}px`,...(k===el?{scale:1.08,zIndex:20}:{})},{translate:'0px 0px',...(k===el?{scale:1,zIndex:20}:{})}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
  });
}
addEventListener('pointerup',handLos);addEventListener('pointercancel',handLos);
addEventListener('click',e=>{if(Date.now()<schluckBis&&main.contains(e.target)){schluckBis=0;e.stopPropagation();e.preventDefault()}},true);
