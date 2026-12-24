/* Alles fürs Auge: Karlo (die Karten-Figur), der Roboter, Konfetti und fliegende Karten.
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
/* Der Computer-Gegner */
function robo(thinking=false,hat=false,color='#6cb9e6'){
  return `<svg class="robo ${thinking?'thinking':''}" viewBox="-2 -14 84 98" aria-hidden="true"><g stroke="#17251f" stroke-width="2.600" stroke-linejoin="round">
    ${hat?'':'<path d="M40 16V4" fill="none"/><circle class="lamp" cx="40" cy="1" r="5" fill="#ffc93c"/>'}
    <rect x="3" y="36" width="10" height="20" rx="4" fill="#3b7fb0"/><rect x="67" y="36" width="10" height="20" rx="4" fill="#3b7fb0"/>
    <rect x="11" y="16" width="58" height="60" rx="16" fill="${color}"/><rect x="19" y="28" width="42" height="24" rx="12" fill="#17354a"/>
    <g class="eyes" stroke="none" fill="#ffe08a"><circle cx="31" cy="40" r="5"/><circle cx="49" cy="40" r="5"/></g><path d="${hat?'M31 67q9-7 18 0':'M31 62q9 6 18 0'}" fill="none" stroke-linecap="round"/>${hat?HAT:''}</g></svg>`;
}
// Karlo antippen → er hüpft
document.addEventListener('click',e=>{
  const k=e.target.closest('.karlo,.robo');
  if(k)anim(k,[{transform:'none'},{transform:'translateY(4px) scale(1.08,.88)',offset:.2},{transform:'translateY(-26px) rotate(-10deg) scale(.95,1.07)',offset:.5},{transform:'scale(1.08,.92)',offset:.8},{transform:'none'}],650);
});
// Gesichtsausdruck wechseln
function mood(box,m){const k=box&&box.querySelector('.karlo');if(k)k.outerHTML=karlo(m)}

/* ---------- Konfetti ---------- */
const PARTY=['#ffc93c','#ff6f59','#6cb9e6','#7ddc9a','#fff3d0'];
// Kleiner Knall aus der Mitte eines Elements. big = großer Regen über den ganzen Bildschirm
function confetti(el,big){
  if(calm.matches)return;
  const r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0}, box=document.createElement('div'), n=big?70:22;
  box.className='confetti';document.body.append(box);
  for(let i=0;i<n;i++){
    const p=document.createElement('i'), col=PARTY[i%PARTY.length];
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

/* ---------- Fliegende Karten ---------- */
// Wo liegt gerade welche Karte? Vor dem Neuzeichnen merken …
const spots=box=>new Map([...box.querySelectorAll('.pc[data-id]')].map(el=>{const r=el.getBoundingClientRect();r.off=el.classList.contains('off');return [el.dataset.id,r]}));
/* … und danach jede Karte von der alten Stelle an ihre neue fliegen lassen.
   flip = Karte kommt verdeckt und dreht sich im Flug um. Ziel ist immer der normale Platz aus dem CSS. */
function flyFrom(el,from,{ms=460,delay=0,flip=false,lift=0}={}){
  if(calm.matches||!from||!from.width)return;
  if(from.off===false&&el.classList.contains('off'))el.animate([{opacity:0},{opacity:1}],{duration:220,pseudoElement:'::after'});   // Karte wird gesperrt: weich abdunkeln
  const to=el.getBoundingClientRect(), dx=from.left+from.width/2-to.left-to.width/2, dy=from.top+from.height/2-to.top-to.height/2;
  if(!flip&&Math.abs(dx)<3&&Math.abs(dy)<7)return;
  const s=from.width/to.width, tilt=lift?(dx>0?9:-9):0;
  const kf=[{transform:`translate(${dx}px,${dy}px) rotate(${-tilt}deg) scale(${s})`,zIndex:5}];
  if(flip||lift)kf.push({transform:`translate(${dx*.4}px,${dy*.4-lift}px) rotate(${tilt}deg) scale(${flip?.04:1.15},1.15)`,offset:.5,zIndex:5});
  el.animate(kf,{duration:ms,delay,easing:flip?'ease-in-out':SOFT,fill:'backwards'});
  if(flip){
    const b=document.createElement('span');b.className='cover';el.append(b);
    b.animate([{opacity:1},{opacity:1,offset:.5},{opacity:0,offset:.501},{opacity:0}],{duration:ms,delay,easing:'ease-in-out',fill:'both'}).onfinish=()=>b.remove();
  }
}
