/* Gemeinsame Effekte für alle Spiele (Farben: --fx1, --fx2, --fx3 aus themen.css). Bewegt werden nur Position, Größe und Durchsichtigkeit.
   Alles hier ist nur Schmuck: Der fertige Zustand steht schon in der Anzeige, das Spiel wartet auf keinen dieser Effekte.
   feld = der Tisch oder das Brett (braucht position:relative) · aus = Element, um das es geht · wann = Verzögerung in ms
     zFunken(feld, aus, n, wann)   Funken sprühen aus einem Element · zRegen(feld, n, wann)  Funken fallen über das ganze Feld
     zRuf(feld, 'Text', wann, ms)  großer Schriftzug quer über das Feld · zSchein(feld, aus, wann)  weiches Licht hinter einem Element
     zGlanz([elemente], wann)      Lichtstreif wandert darüber (Element braucht position:relative) · zRing(feld, aus, wann)  ein Ring läuft auseinander
     zLeer()                       alles sofort wegräumen (z. B. wenn man weitertippt)
   Kurzlebige Teile tragen „zug z-fx“: umbau() lässt sie in Ruhe, und sie entfernen sich selbst */
const zTeil=(cls,html='')=>{const e=document.createElement('span');e.className=`zug z-fx ${cls}`;e.setAttribute('aria-hidden','true');e.innerHTML=html;return e};
const zLeer=()=>document.querySelectorAll('.z-fx').forEach(e=>e.remove());
const zZufall=(a,b)=>a+Math.random()*(b-a);
// Platz eines Elements, gemessen ab der Innenkante des Feldes
function zPlatz(feld,el){const t=kasten(feld),r=kasten(el);return {x:r.left-t.left-feld.clientLeft,y:r.top-t.top-feld.clientTop,w:r.width,h:r.height}}
function zStreu(feld,cls,n,bahn){
  const e=zTeil('z-feld z-funken '+cls,'<i></i>'.repeat(n));let spaet=0,letzte;
  feld.append(e);
  for(const p of e.children){
    const {kf,duration,delay,easing}=bahn(), a=p.animate(kf,{duration,delay,easing,fill:'both'});
    if(duration+delay>spaet){spaet=duration+delay;letzte=a}
  }
  letzte.onfinish=()=>e.remove();
}
function zFunken(feld,aus,n=16,wann=0){
  if(calm.matches||!feld||!aus)return;
  const b=zPlatz(feld,aus), z=zZufall;
  zStreu(feld,'',Math.min(n,40),()=>{
    const x=b.x+z(0,b.w), y=b.y+z(0,b.h*.5), dx=z(-70,70), d=z(-160,160);
    return {duration:z(650,1100),delay:wann+z(0,140),easing:'ease-out',kf:[{opacity:0,transform:`translate(${x}px,${y}px) rotate(0deg) scale(.2)`},{opacity:1,transform:`translate(${x+dx*.7}px,${y-z(22,80)}px) rotate(${d}deg) scale(${z(.6,1.2)})`,offset:.4,easing:'ease-in'},{opacity:0,transform:`translate(${x+dx}px,${y+z(0,60)}px) rotate(${d*2}deg) scale(.5)`}]};
  });
}
function zRegen(feld,n=30,wann=0){
  if(calm.matches||!feld)return;
  const z=zZufall, w=feld.clientWidth, h=feld.clientHeight;
  zStreu(feld,'z-regen',Math.min(n,40),()=>{
    const x=z(0,w), dx=z(-24,24), d=z(-160,160), f=`scale(${z(.6,1.2)})`;
    return {duration:z(1100,1900),delay:wann+z(0,900),easing:'linear',kf:[{opacity:0,transform:`translate(${x}px,-20px) rotate(0deg) ${f}`},{opacity:1,offset:.12},{opacity:1,offset:.7},{opacity:0,transform:`translate(${x+dx}px,${h*z(.7,1)}px) rotate(${d*3}deg) ${f}`}]};
  });
}
function zRuf(feld,text,wann=0,ms=1250,oben){
  if(calm.matches||!feld)return;
  const e=zTeil('z-ruf'+(text.length>11?' lang':''),[...text].map(c=>`<b>${c===' '?'&nbsp;':c}</b>`).join(''));
  if(oben!=null)e.style.top=oben+'px';
  feld.append(e);
  e.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.82},{opacity:0}],{duration:ms,delay:wann,fill:'both'}).onfinish=()=>e.remove();
  [...e.children].forEach((b,i)=>anim(b,[{opacity:0,transform:'translateY(14px) scale(1.5)'},{opacity:1,transform:'none'}],460,wann+60+i*32));
}
function zSchein(feld,aus,wann=0){
  if(calm.matches||!feld||!aus)return;
  const b=zPlatz(feld,aus), e=zTeil('z-feld z-schein','<i></i>');
  e.style.setProperty('--x',b.x+b.w/2+'px');e.style.setProperty('--y',b.y+b.h/2+'px');e.style.setProperty('--d',Math.max(b.w,b.h)*2.6+'px');
  feld.prepend(e);
  e.firstChild.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'none',offset:.3},{opacity:.75,offset:.7},{opacity:0,transform:'scale(1.15)'}],{duration:1400,delay:wann,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove();
}
function zGlanz(els,wann=0){
  if(calm.matches)return;
  [...els].forEach((k,i)=>{const e=zTeil('z-glanz','<i></i>');k.append(e);
    e.firstChild.animate([{transform:'translateX(-100%)'},{transform:'translateX(100%)'}],{duration:620,delay:wann+i*110,easing:'ease-in-out',fill:'both'}).onfinish=()=>e.remove()});
}
function zRing(feld,aus,wann=0,gross=1.5){
  if(calm.matches||!feld||!aus)return;
  const b=zPlatz(feld,aus), d=Math.max(b.w,b.h), e=zTeil('z-ring');
  Object.assign(e.style,{left:b.x+b.w/2-d/2+'px',top:b.y+b.h/2-d/2+'px',width:d+'px',height:d+'px'});feld.append(e);
  e.animate([{opacity:.9,transform:'scale(.55)'},{opacity:0,transform:`scale(${gross})`}],{duration:520,delay:wann,easing:'ease-out',fill:'forwards'}).onfinish=()=>e.remove();
}
