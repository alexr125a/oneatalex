/* Mancala (Kalaha) – nur die Regeln und der Computer-Gegner, keine Anzeige (das macht mancala.js).
   Das Brett ist eine Liste mit 14 Zahlen (= wie viele Steine liegen wo), in der Reihenfolge, in der verteilt wird:
     0–5  = deine Mulden, 6  = deine Kalaha,     w = 0: du bist dran
     7–12 = Mulden des Gegners, 13 = seine Kalaha,  w = 1: der Gegner ist dran
   Die Mulde gegenüber von i ist immer 12-i.
   Regeln: 4 Steine pro Mulde. Der letzte Stein in der eigenen Kalaha = noch ein Zug. Der letzte Stein in einer eigenen leeren Mulde
   = er und alle Steine gegenüber kommen in die Kalaha (nur wenn gegenüber etwas liegt). Ist eine Seite leer, ist Schluss,
   und die restlichen Steine gehören dem, auf dessen Seite sie liegen. */
const Mancala=(()=>{
  const home=w=>w?13:6, own=(i,w)=>w?i>6&&i<13:i<6, MINE=[0,1,2,3,4,5], THEIRS=[7,8,9,10,11,12], pits=w=>w?THEIRS:MINE;
  const start=(w=0)=>({b:[4,4,4,4,4,4,0,4,4,4,4,4,4,0],w});
  // Stellung aufbauen. Beide Listen Zeile für Zeile von oben nach unten: my[0] liegt also genau gegenüber von opp[0]
  const set=(my,opp,ka=[0,0],w=0)=>({b:[...my,ka[0],...opp.slice().reverse(),ka[1]],w});
  const sum=(b,w)=>pits(w).reduce((n,i)=>n+b[i],0);

  /* Das Herz des Spiels: Mulde p leeren und verteilen. Verändert die Liste b direkt (schnell, für die Suche des Computers).
     log (falls angegeben) merkt sich für die Anzeige, was passiert ist. Rückgabe: true = derselbe Spieler ist noch einmal dran */
  function sow(b,w,p,log){
    const h=home(w), skip=home(1-w);
    let n=b[p], i=p;b[p]=0;
    while(n--){
      i=(i+1)%14;if(i===skip)i=(i+1)%14;                 // die Kalaha des Gegners wird übersprungen
      b[i]++;if(log)log.path.push(i);
    }
    const o=12-i;
    if(own(i,w)&&b[i]===1&&b[o]){                         // genau 1 Stein = die Mulde war vorher leer
      if(log)log.cap={at:i,from:o,n:b[o]+1};
      b[h]+=b[o]+1;b[i]=b[o]=0;
    }
    const a=sum(b,0), c=sum(b,1);
    if(!a||!c){                                           // eine Seite leer: Rest einsammeln
      if(log){log.over=true;log.rest=[...MINE,...THEIRS].filter(x=>b[x])}
      b[6]+=a;b[13]+=c;for(const x of MINE)b[x]=b[x+7]=0;
      return false;
    }
    return i===h;
  }
  const legal=s=>pits(s.w).filter(i=>s.b[i]);              // nach Spielende sind alle Mulden leer, also gibt es keinen Zug mehr
  /* Zug ausführen → {s: neue Stellung, path: wo die Steine nacheinander landen, last: letzte Mulde, again: noch ein Zug,
     cap: {at, from, n} gefangen, rest: Mulden, die am Ende eingesammelt werden, over: Spiel vorbei}. Die alte Stellung bleibt unverändert */
  function play(s,p){
    const b=s.b.slice(), r={path:[],cap:null,rest:[],over:false};
    r.again=sow(b,s.w,p,r);r.last=r.path[r.path.length-1];r.s={b,w:r.again?s.w:1-s.w};
    return r;
  }
  const make=(s,p)=>play(s,p).s, over=s=>!sum(s.b,0)&&!sum(s.b,1);

  /* ---------- Bewertung und Suche ---------- */
  // Aus Sicht von w: Steine in der Kalaha zählen voll, Steine auf der eigenen Seite ein bisschen (sie gehören einem am Ende oft auch)
  const score=(b,w)=>((b[6]-b[13])*10+(sum(b,0)-sum(b,1)))*(w?-1:1);
  let stop=0, nodes=0, cut=false;                          // cut: Suche musste irgendwo abbrechen, das Ergebnis ist also noch nicht sicher
  const LATE={};
  const ORDER=[5,4,3,2,1,0];                               // Mulden nah an der Kalaha zuerst: dort sind Extrazüge am häufigsten
  function search(b,w,d,a,z){
    if(!(++nodes&255)&&performance.now()>stop)throw LATE;
    if(!sum(b,w))return (b[6]-b[13])*(w?-1:1)*1000;        // vorbei: wirklicher Endstand
    if(d<=0){cut=true;return score(b,w)}
    let top=-1e9;
    for(const k of ORDER){
      const p=w?k+7:k;if(!b[p])continue;
      const n=b.slice(), again=sow(n,w,p);
      const v=again?search(n,w,d-1,a,z):-search(n,1-w,d-1,-z,-a);
      if(v>top)top=v;if(v>a)a=v;if(a>=z)break;
    }
    return top;
  }
  // Besten Zug suchen: erst flach, dann immer tiefer, bis die Zeit um ist. noise = absichtliche Fehler (in Zehntel-Steinen)
  function best(s,{ms=350,depth=40,noise=0}={}){
    let l=legal(s).map(m=>[m,Math.random()]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]), top=l[0];   // gemischt, damit nicht jede Partie gleich läuft
    if(l.length<2)return top;
    stop=performance.now()+ms;nodes=0;
    try{for(let d=1;d<=depth;d++){
      const res=[];let a=-1e9;cut=false;
      for(const p of l){
        const n=s.b.slice(), again=sow(n,s.w,p), lo=noise?-1e9:a;
        let v=again?search(n,s.w,d-1,lo,1e9):-search(n,1-s.w,d-1,-1e9,-lo);
        if(noise)v+=(Math.random()-.5)*2*noise;
        res.push([p,v]);if(v>a)a=v;
      }
      res.sort((x,y)=>y[1]-x[1]);l=res.map(x=>x[0]);top=l[0];
      if(!cut)break;                                        // bis zum Ende durchgerechnet
    }}catch(e){if(e!==LATE)throw e}
    return top;
  }
  /* Die drei Stufen sind so abgestimmt, dass jede die darunter ungefähr in 9 von 10 Partien schlägt (Computer gegen Computer gemessen).
     Ohne Tiefen-Grenze wäre „Schwer“ fast unschlagbar. Am Ende, wenn nur noch wenige Steine in den Mulden liegen, rechnet es trotzdem ganz genau */
  function computer(s,level){
    const l=legal(s);
    if(level==='leicht'){                                   // jeder fünfte Zug ist einfach geraten, sonst ein kurzer, ungenauer Blick
      if(Math.random()<.2)return l[Math.floor(Math.random()*l.length)];
      return best(s,{depth:2,noise:15});
    }
    return level==='mittel'?best(s,{depth:4,noise:11}):best(s,{depth:sum(s.b,0)+sum(s.b,1)>14?7:40});
  }

  /* ---------- Hilfen für den Coach ---------- */
  const extras=s=>legal(s).filter(p=>play(s,p).again);      // Mulden, die genau in der eigenen Kalaha enden
  const catches=s=>legal(s).map(p=>({p,cap:play(s,p).cap})).filter(x=>x.cap);
  // Was könnte der andere Spieler mit einem Zug von Spieler w fangen? → [{p, at: gefährdete Mulde, n: Steine darin, die w verliert}]
  const danger=(s,w)=>catches({b:s.b,w:1-w}).map(({p,cap})=>({p,at:cap.from,n:cap.n-1})).sort((x,y)=>y.n-x.n);

  return {start,set,home,own,legal,play,make,over,score,best,computer,extras,catches,danger};
})();
