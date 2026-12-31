/* Alles fürs Auge: Karlo (die Karten-Figur), die Spielerplaketten, Konfetti und fliegende Karten.
   Bewegt werden nur Position/Drehung und Durchsichtigkeit – das läuft auch am iPhone flüssig. */

const HAT='<g class="hat"><path d="M18 17Q8 14 6 1q14-1 21 9Q32-2 40-6q8 4 13 16 7-10 21-9-2 13-12 16Z" fill="#ff6f59" stroke="#17251f" stroke-width="2" stroke-linejoin="round"/><path d="M27 10Q32-2 40-6q8 4 13 16l-3 7H30Z" fill="#ffc93c" stroke="#17251f" stroke-width="2" stroke-linejoin="round"/><g fill="#fff3d0" stroke="#17251f" stroke-width="1.800"><circle cx="6" cy="2" r="3.500"/><circle cx="40" cy="-7" r="3.500"/><circle cx="74" cy="2" r="3.500"/></g></g>';

/* Karlo. mood: happy · think · oops · cheer · sad      hat = Narrenkappe (für den Durak) */
function karlo(mood='happy',hat=false){
  const mouth={happy:'<path d="M32 55q8 8 16 0" fill="none"/>',think:'<path d="M35 57h9" fill="none"/>',oops:'<ellipse cx="40" cy="58" rx="4" ry="5" fill="#17251f"/>',
    cheer:'<path d="M30 53h20q-1 12-10 12T30 53Z" fill="#c8362b"/>',sad:'<path d="M33 60q7-7 14 0" fill="none"/>'}[mood];
  const arms={happy:'M14 52Q5 55 5 64M66 52q9-3 10-12',think:'M14 52Q5 55 5 64M66 56q8 6-9 9',oops:'M14 50Q4 46 5 36M66 50q10-4 9-14',cheer:'M14 48Q3 42 5 27M66 48q11-6 9-21',sad:'M14 54Q7 60 9 70M66 54q7 6 5 16'}[mood];
  const dy=mood==='think'?-3:mood==='sad'?2:0;
  return `<svg class="karlo m-${mood}" viewBox="-2 -14 84 112" aria-hidden="true"><ellipse class="shadow" cx="40" cy="94" rx="24" ry="3" fill="#000" opacity=".22"/>
    <g class="k-body" stroke="#17251f" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path class="limb" d="M31 80v12h-6M49 80v12h6" fill="none"/><path class="limb" d="${arms}" fill="none"/>
      <rect x="14" y="14" width="52" height="68" rx="11" fill="#fff8ea"/>
      <g stroke="none"><use href="#s-H" x="19" y="19" width="11" height="11" fill="#e2483b"/><use href="#s-H" x="50" y="66" width="11" height="11" fill="#e2483b"/>
        <ellipse cx="25" cy="53" rx="4.500" ry="3" fill="#ffb3a0"/><ellipse cx="55" cy="53" rx="4.500" ry="3" fill="#ffb3a0"/>
        <g class="eyes"><ellipse cx="31" cy="43" rx="5" ry="6.500" fill="#17251f"/><ellipse cx="49" cy="43" rx="5" ry="6.500" fill="#17251f"/><circle cx="32.500" cy="${41+dy}" r="1.900" fill="#fff"/><circle cx="50.500" cy="${41+dy}" r="1.900" fill="#fff"/></g></g>
      ${mouth}${hat?HAT:''}</g></svg>`;
}
/* Spielerplakette für jeden Gegner: runde Scheibe mit farbigem Rand und seinem Porträt (avatare.js, Schlüssel = Zeichen).
   Gibt es zum Zeichen kein Porträt (Stufen I, II, III), steht es als Schrift auf dunklem Glas.
   thinking = ist dran (Rand leuchtet sanft) · hat = Narrenkappe für den Verlierer */
function robo(thinking=false,hat=false,color='#a9b4bd',zeichen='C'){
  // '@A' = echter Mitspieler (online): sein Bild aus dem Shop, sonst der Buchstabe. Sein Bild steckt im Zeichen dahinter (profil.js)
  if(zeichen[0]==='@'){const [,b,...rest]=zeichen;return Profil.plakette({dran:thinking,hut:hat,farbe:color,buchstabe:b,zeichen:rest.join('')})}
  return `<svg class="robo ${thinking?'thinking':''}" viewBox="${hat?'-2 -14 84 98':'0 0 80 80'}" aria-hidden="true"><g${hat?' transform="translate(0 5)"':''} fill="none" stroke="${color}">
    <g class="lamp"><circle cx="40" cy="40" r="37" stroke-width="5" opacity=".28"/><circle cx="40" cy="40" r="34" stroke-width="5" opacity=".6"/></g>
    <circle cx="40" cy="40" r="32" fill="#1a1c1f" stroke-width="2.500"/>${AVATAR[zeichen]?`<use href="#av-${zeichen}" width="80" height="80" stroke="none"/><circle cx="40" cy="40" r="32" class="rand" stroke-width="3"/>`
      :`<path d="M14 33a27 27 0 0 1 52 0q-26 11-52 0Z" fill="#fff" stroke="none" opacity=".09"/><text x="40" y="41" dy=".35em" text-anchor="middle" fill="${color}" stroke="none">${zeichen}</text>`}</g>${hat?HAT:''}</svg>`;
}
// Karlo antippen → er hüpft
document.addEventListener('click',e=>{
  const k=e.target.closest('.karlo');
  if(k)anim(k,[{transform:'none'},{transform:'translateY(4px) scale(1.08,.88)',offset:.2},{transform:'translateY(-26px) rotate(-10deg) scale(.95,1.07)',offset:.5},{transform:'scale(1.08,.92)',offset:.8},{transform:'none'}],650);
});
// Karlo blinzelt alle paar Sekunden kurz. Als Dauer-Animation im CSS würde das iPhone ständig neu zeichnen (siehe .karlo in style.css)
setInterval(()=>{if(!document.hidden)document.querySelectorAll('.eyes').forEach(e=>anim(e,[{transform:'none'},{transform:'scaleY(.1)'},{transform:'none'}],250))},4200);
// Gesichtsausdruck wechseln
function mood(box,m){const k=box&&box.querySelector('.karlo');if(k)k.outerHTML=karlo(m)}

/* ---------- Konfetti ---------- */
// in den Farben des Spiels (themen.css)
const party=()=>{const s=getComputedStyle(document.body);return ['--fx2','--fx3','--fx1','--accent2'].map(v=>s.getPropertyValue(v).trim())};
// Kleiner Knall aus der Mitte eines Elements. big = großer Regen über den ganzen Bildschirm
function confetti(el,big){
  if(calm.matches)return;
  const r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0}, box=document.createElement('div'), n=big?70:22;
  const farben=party();
  box.className='confetti';document.body.append(box);
  for(let i=0;i<n;i++){
    const p=document.createElement('i'), col=farben[i%farben.length];
    if(i%3){p.style.background=col;p.style.borderRadius=i%2?'50%':'2px'}else p.innerHTML=`<svg viewBox="0 0 24 24" fill="${col}"><use href="#s-${'SHDC'[i%4]}"/></svg>`;
    box.append(p);
    const x=big?Math.random()*innerWidth:r.left+r.width/2, y=big?-30:r.top+r.height/2;
    const a=Math.random()*Math.PI*2, d=60+Math.random()*90, dx=big?(Math.random()-.5)*160:Math.cos(a)*d, dy=big?innerHeight+80:Math.sin(a)*d, rot=Math.random()*900-450;
    p.animate(big?[{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x+dx}px,${dy}px) rotate(${rot}deg)`}]
      :[{transform:`translate(${x}px,${y}px) scale(.2)`,opacity:1},{transform:`translate(${x+dx}px,${y+dy-30}px) rotate(${rot/2}deg)`,opacity:1,offset:.55},{transform:`translate(${x+dx*1.1}px,${y+dy+50}px) rotate(${rot}deg) scale(.6)`,opacity:0}],
      {duration:big?2200+Math.random()*1800:800+Math.random()*300,delay:big?Math.random()*900:0,easing:big?'linear':'cubic-bezier(.2,.8,.4,1)',fill:'both'});
  }
  setTimeout(()=>box.remove(),big?5200:1200);
}

/* ---------- Anzeige umbauen statt wegwerfen ----------
   Früher wurde nach jedem Zug alles neu aufgebaut: jede Karte neu erzeugt und neu gemalt, genau in dem Moment, in dem sie losgleiten soll.
   umbau(html) vergleicht die alte Anzeige mit der neuen und ändert nur, was anders ist. Jede Karte bleibt dasselbe Element (erkannt an data-id) */
const bleibt=e=>e.nodeType===1&&e.matches('.cover,.zug');                  // läuft gerade in einer Animation, räumt sich selbst weg
const kartenId=e=>e.nodeType===1&&e.classList.contains('pc')&&e.dataset.id||'';
const art=e=>e.nodeName+(e.nodeType===1?'.'+(e.classList[0]||'')+'#'+kartenId(e):'');
function angleichen(a,n){
  if(a.nodeType!==1){if(a.data!==n.data)a.data=n.data;return}
  if(n.nodeType===1){
    for(const x of [...a.attributes])if(!n.hasAttribute(x.name))a.removeAttribute(x.name);
    for(const x of n.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);
  }
  const alt=[...a.childNodes].filter(e=>!bleibt(e));
  const paare=[...n.childNodes].map(x=>{const i=alt.findIndex(e=>art(e)===art(x));return [i<0?null:alt.splice(i,1)[0],x]});
  alt.forEach(e=>e.remove());                                              // was es nicht mehr gibt, zuerst weg: dann bleibt der Rest an seinem Platz
  let hier=a.firstChild;
  for(const [e,x] of paare){
    while(hier&&bleibt(hier))hier=hier.nextSibling;
    if(e)angleichen(e,x);
    if(e&&e===hier)hier=hier.nextSibling;else a.insertBefore(e||x,hier);
  }
}
function umbau(html){
  const t=document.createElement('template');t.innerHTML=html;angleichen(main,t.content);zugNach();
  const b=main.querySelector('.coach .bubble');if(b)b.scrollTop=0;
}

// Spielseite zeigen: beim ersten Mal ganz aufbauen, danach nur noch ändern (spiel = Merkzettel des laufenden Spiels, ein leeres Objekt)
function zeichne(spiel,html){if(spiel.da&&main.querySelector(':scope>.coach'))umbau(html);else{main.innerHTML=html;spiel.da=true}}

/* ---------- Fliegende Karten ---------- */
// Platz eines Elements in den Maßen, die translate() erwartet (am großen Bildschirm ist die Seite vergrößert, siehe desktop.css)
const kasten=el=>{const r=el.getBoundingClientRect(), z=lupe(main);return {left:r.left/z,top:r.top/z,width:r.width/z,height:r.height/z}};
// Mitte und Breite einer Karte ab der Ecke von #main, so wie sie das CSS hinlegt (laufende Bewegungen zählen nicht mit)
function mitteVon(el){let x=el.offsetWidth/2,y=el.offsetHeight/2;for(let e=el;e&&e!==main;e=e.offsetParent){x+=e.offsetLeft+(e===el?0:e.clientLeft);y+=e.offsetTop+(e===el?0:e.clientTop)}return {x,y,w:el.offsetWidth}}
// Wo ist gerade welche Karte zu sehen (auch mitten im Flug), wie gedreht und wie groß? Vor dem Umbau merken …
const spots=box=>new Map([...box.querySelectorAll('.pc[data-id]')].map(el=>{
  const r=kasten(el), m=new DOMMatrix(getComputedStyle(el).transform);
  return [el.dataset.id,{el,off:el.classList.contains('off'),platz:mitteVon(el),left:r.left,top:r.top,width:r.width,height:r.height,dreh:Math.atan2(m.b,m.a)*180/Math.PI,breit:el.offsetWidth*Math.hypot(m.a,m.b)}];
}));
/* Eine Karte vom Stapel ziehen: Zuerst schiebt sich eine verdeckte Karte HINTER der Trumpfkarte nach oben heraus,
   dann fliegt sie von dort zu ihrem Platz (el). nr = die wievielte Karte, takt = Abstand dazwischen
   zu = nur verdeckt zu einer Plakette fliegen und dort verschwinden (Gegner) */
let zuege=null;
function ziehen(stapel,el,nr,{flip=false,takt=150,zu=false}={}){
  if(calm.matches||!el||!stapel)return;
  if(!zuege){zuege=[];queueMicrotask(loesen)}
  zuege.push({stapel,el,warten:nr*takt,flip,zu});
}
// Auch hier gilt: erst alle Karten hinlegen, dann alles messen, dann alle auf einmal bewegen
function loesen(){
  const l=zuege.filter(z=>z.el.isConnected&&z.stapel.isConnected), raus=200, hoch=40, ms=600;zuege=null;
  for(const z of l){z.k=document.createElement('span');z.k.className='pc back zug';z.stapel.append(z.k)}
  for(const z of l){z.r=kasten(z.k);if(z.zu)z.ziel=kasten(z.el)}
  for(const {k,el,r,ziel,warten,flip,zu} of l){
    const weg=()=>k.remove();
    if(zu){
      const dx=ziel.left+ziel.width/2-r.left-r.width/2, dy=ziel.top+ziel.height/2-r.top-r.height/2;
      k.style.zIndex=6;
      k.animate([{transform:'none',opacity:1,zIndex:0},{transform:`translateY(${-hoch}px)`,opacity:1,zIndex:0,offset:raus/ms,easing:'ease-in-out'},{transform:`translate(${dx*.85}px,${dy*.85}px) scale(.55)`,opacity:1,offset:.88},{transform:`translate(${dx}px,${dy}px) scale(.45)`,opacity:0}],{duration:ms,delay:warten,fill:'both'}).onfinish=weg;
      continue;
    }
    k.animate([{transform:'none'},{transform:`translateY(${-hoch}px)`}],{duration:raus,delay:warten,easing:'ease-in',fill:'both'}).onfinish=weg;
    el._halt=el.animate([{opacity:0},{opacity:0}],{duration:warten+raus});        // am Ziel erst zeigen, wenn sie losfliegt
    flyFrom(el,{left:r.left,top:r.top-hoch,width:r.width,height:r.height},{flip,ms:480,delay:warten+raus});
  }
}
/* … und danach jede Karte von der alten Stelle an ihre neue gleiten lassen.
   flip = Karte kommt verdeckt und dreht sich im Flug um. Ziel ist immer der normale Platz aus dem CSS.
   Gesammelt wird zuerst alles und dann auf einmal gestartet: erst messen, dann bewegen. Abwechselnd wäre es für das Handy viel Arbeit */
let fluege=null;
function flyFrom(el,from,o={}){
  if(calm.matches||!el||!from||!from.width)return;
  if(!fluege){fluege=[];queueMicrotask(losfliegen)}
  fluege.push({el,from,o});
}
function losfliegen(){
  const l=fluege.filter(f=>f.el.isConnected);fluege=null;
  const m=kasten(main);
  for(const f of l)f.z=mitteVon(f.el);
  for(const {el,from,z,o:{ms,delay=0,flip=false,lift=0}} of l){
    if(from.off===false&&el.classList.contains('off'))el.animate([{opacity:0},{opacity:1}],{duration:220,pseudoElement:'::after'});   // Karte wird gesperrt: weich abdunkeln
    // Liegt schon richtig oder ist schon auf dem Weg dorthin: in Ruhe lassen
    if(from.el===el&&Math.abs(from.platz.x-z.x)<1&&Math.abs(from.platz.y-z.y)<1&&Math.abs(from.platz.w-z.w)<1)continue;
    const dx=from.left+from.width/2-m.left-z.x, dy=from.top+from.height/2-m.top-z.y, s=(from.breit||from.width)/z.w, fliegt=flip||lift, tilt=lift?(dx>0?9:-9):0;
    el._flug?.cancel();el._halt&&!flip&&el._halt.cancel();
    // offset:0 ist wichtig: ein einzelner Bewegungspunkt gilt sonst als ENDE, dann springt die Karte vor und zurück
    // nur fliegende Karten liegen obenauf; nachrutschende behalten ihre Reihenfolge, sonst flackern überlappte Karten
    const kf=[{offset:0,transform:`translate(${dx}px,${dy}px) rotate(${(from.dreh||0)-tilt}deg) scale(${s})`,...(fliegt?{zIndex:5}:{})}];
    if(fliegt)kf.push({transform:`translate(${dx*.4}px,${dy*.4-lift}px) rotate(${tilt}deg) scale(${flip?.04:1.15},1.15)`,offset:.5,zIndex:5});
    el._flug=el.animate(kf,{duration:ms||(fliegt?460:400),delay,easing:flip?'ease-in-out':lift?SOFT:GLEITEN,fill:'backwards'});
    if(fliegt&&!el.closest('.hand'))schimmern([el],delay+(ms||460)*.7);                    // Goldfolie: Licht läuft beim Legen darüber (folie.js)
    if(flip){
      const b=document.createElement('span');b.className='cover';el.append(b);
      b.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0,offset:.501},{opacity:0}],{duration:ms||460,delay,easing:'ease-in-out',fill:'both'}).onfinish=()=>b.remove();
    }
  }
}
const GLEITEN='cubic-bezier(.4,0,.2,1)';   // fährt weich an und weich aus: für nachrutschende Karten
