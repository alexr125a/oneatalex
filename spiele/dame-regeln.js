/* Dame – nur die Regeln und der Computer-Gegner, keine Anzeige (das macht dame.js).
   Das Brett ist eine Liste mit 64 Feldern wie beim Schach: 0 = a8 (oben links) … 63 = h1 (unten rechts).
   w = weißer Stein, W = weiße Dame, b / B = das Gleiche in Schwarz, „.“ = leer.
   Ein Zug: {f: von, p: [alle Landefelder], t: letztes Feld, x: [geschlagene Felder], pr: wird zur Dame}
   Hausregeln (gebräuchliche deutsche Dame): Schlagzwang mit freier Wahl, Steine schlagen nur nach vorne,
   die Dame zieht beliebig weit und landet direkt hinter dem geschlagenen Stein.
   Geschlagene Steine verschwinden erst am Ende des Zuges und dürfen nicht zweimal übersprungen werden. */
const Dame=(()=>{
  const col=p=>p==='.'?0:p==='w'||p==='W'?1:-1, isK=p=>p==='W'||p==='B';
  const sq=n=>'abcdefgh'.indexOf(n[0])+(8-n[1])*8, nm=i=>'abcdefgh'[i%8]+(8-(i>>3)), dark=i=>(i%8+(i>>3))%2===1;

  // Für jedes Feld vorab die vier Schrägen ausrechnen: 0 und 1 gehen nach oben (Weiß vorwärts), 2 und 3 nach unten
  const RAY=[], ALL=[0,1,2,3], UP=[0,1], DOWN=[2,3];
  for(let i=0;i<64;i++)RAY[i]=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>{
    const r=[];for(let x=i%8+a,y=(i>>3)+b;x>=0&&x<8&&y>=0&&y<8;x+=a,y+=b)r.push(x+y*8);return r});
  const ways=(k,w)=>k?ALL:w>0?UP:DOWN;                 // in welche Richtungen darf die Figur?
  const last=(t,w)=>w>0?t<8:t>55;                       // letzte Reihe = dort wird ein Stein zur Dame

  // Stellung aufbauen: set('c3 Dd4','f6') = weißer Stein c3, weiße Dame d4, schwarzer Stein f6. w: 1 Weiß am Zug, -1 Schwarz
  function set(white,black,w=1){
    const b=Array(64).fill('.');
    [[white,'w'],[black,'b']].forEach(([l,p])=>(l||'').split(' ').filter(Boolean).forEach(n=>{b[sq(n.slice(-2))]=n[0]==='D'?p.toUpperCase():p}));
    return {b,w,h:0};                                   // h = Züge ohne Schlagen und ohne Steinzug (fürs Unentschieden)
  }
  const start=()=>({b:[...Array(64).keys()].map(i=>!dark(i)?'.':i<24?'b':i>39?'w':'.'),w:1,h:0});
  const key=s=>s.b.join('')+s.w;

  // Alle Schlagzüge, Mehrfachsprünge immer bis zum Ende
  function jumps(s){
    const {b,w}=s, out=[];
    for(let f=0;f<64;f++){
      const p=b[f];if(col(p)!==w)continue;
      const k=isK(p), path=[], x=[];
      const hop=q=>{
        let more=false;
        for(const d of ways(k,w)){
          const r=RAY[q][d];let n=0;
          if(k)while(n<r.length&&b[r[n]]==='.')n++;     // die Dame darf Anlauf nehmen
          if(n+1>=r.length)continue;
          const e=r[n], t=r[n+1];
          if(col(b[e])!==-w||b[t]!=='.'||x.includes(e))continue;
          more=true;path.push(t);x.push(e);hop(t);path.pop();x.pop();
        }
        if(!more&&path.length)out.push({f,p:path.slice(),t:q,x:x.slice(),pr:!k&&last(q,w)});
      };
      b[f]='.';hop(f);b[f]=p;                           // das eigene Startfeld ist während des Sprungs frei
    }
    return out;
  }
  // Alle Züge ohne Schlagen
  function steps(s){
    const {b,w}=s, out=[];
    for(let f=0;f<64;f++){
      const p=b[f];if(col(p)!==w)continue;
      const k=isK(p);
      for(const d of ways(k,w))for(const t of RAY[f][d]){
        if(b[t]!=='.')break;
        out.push({f,p:[t],t,x:[],pr:!k&&last(t,w)});
        if(!k)break;
      }
    }
    return out;
  }
  const legal=s=>{const j=jumps(s);return j.length?j:steps(s)};     // Schlagzwang

  // Zug ausführen → neue Stellung (die alte bleibt unverändert)
  function make(s,m){
    const b=s.b.slice(), p=b[m.f];
    b[m.f]='.';for(const e of m.x)b[e]='.';
    b[m.t]=m.pr?p.toUpperCase():p;
    return {b,w:-s.w,h:m.x.length||!isK(p)?0:s.h+1};
  }
  // Mitten im Mehrfachsprung: Figur steht schon auf dem Zwischenfeld, geschlagene Steine liegen noch da
  function part(s,f,t){const b=s.b.slice();b[f]='.';b[t]=s.b[f];return {...s,b}}

  const id=m=>[m.f,...m.p].map(nm).join(m.x.length?'x':'-');         // „c3-d4“ oder „c3xe5xg7“
  const find=(s,str)=>legal(s).find(m=>id(m)===str);
  const count=(s,c)=>s.b.filter(p=>col(p)===c).length;

  /* Spielende? 'weg' = keine Steine mehr, 'fest' = kein Zug möglich (beides: wer dran ist, verliert),
     sonst unentschieden: 'damen', 'ruhe', 'wiederholung'. seen = Schlüssel aller bisherigen Stellungen */
  function status(s,seen=[]){
    if(!count(s,s.w))return 'weg';
    if(!legal(s).length)return 'fest';
    // Eine Dame gegen eine Dame ist unentschieden. Ausnahme: Steht eine in der Ecke der langen Schrägen (a1, h8), kann sie noch gefangen werden
    if(s.b.filter(p=>p!=='.').sort().join('')==='BW'&&s.b[56]==='.'&&s.b[7]==='.'&&!jumps(s).length)return 'damen';
    if(s.h>=50)return 'ruhe';                                        // 25 Züge von jeder Seite
    const k=key(s);
    return seen.filter(x=>x===k).length>=3?'wiederholung':null;
  }

  /* ---------- Bewertung und Suche ---------- */
  function score(s){                                                 // aus Sicht dessen, der dran ist
    const {b}=s;let v=0,men=0,all=0,mat=0;
    for(let i=0;i<64;i++){
      const p=b[i];if(p==='.')continue;
      const c=col(p), x=i%8, y=i>>3;all++;
      if(isK(p)){mat+=c*300;v+=c*(x+y===7?14:x>1&&x<6&&y>1&&y<6?6:0)}   // Damen stehen auf der langen Schrägen am besten
      else{men++;const row=c>0?7-y:y;mat+=c*100;v+=c*(row*4+(row>4?row*4:0)+(row===0?14:0)+(x>1&&x<6?4:0))}
    }
    return (v+mat+mat*(24-all)/60)*s.w;                               // wer vorne liegt, tauscht gern
  }
  let stop=0,nodes=0;
  const LATE={};
  function search(s,d,a,b,ply){
    if(!(++nodes&127)&&performance.now()>stop)throw LATE;
    let l=jumps(s);
    if(l.length)l.sort((x,y)=>y.x.length-x.x.length);
    else{if(d<=0)return steps(s).length?score(s):-99999+ply;l=steps(s)}   // erst bewerten, wenn nichts mehr zu schlagen ist
    if(!l.length)return -99999+ply;
    if(s.h>=50)return 0;
    for(const m of l){const r=-search(make(s,m),d-1,-b,-a,ply+1);if(r>=b)return r;if(r>a)a=r}
    return a;
  }
  // Besten Zug suchen: erst flach, dann immer tiefer, bis die Zeit um ist
  function best(s,{ms=400,depth=30,noise=0,seen=[]}={}){
    let l=legal(s).map(m=>[m,Math.random()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]), top=l[0];   // gemischt, damit nicht jede Partie gleich läuft
    if(l.length<2)return top;
    stop=performance.now()+ms;nodes=0;
    try{for(let d=1;d<=depth;d++){
      const res=[];let a=-1e6;
      for(const m of l){
        const n=make(s,m);
        let v=seen.includes(key(n))?0:-search(n,d-1,-1e6,noise?1e6:-a,1);
        if(noise)v+=(Math.random()-.5)*2*noise;
        res.push([m,v]);if(v>a)a=v;
      }
      res.sort((x,y)=>y[1]-x[1]);l=res.map(x=>x[0]);top=l[0];
      if(Math.abs(res[0][1])>90000)break;                             // Ende der Partie schon sicher
    }}catch(e){if(e!==LATE)throw e}
    return top;
  }
  function computer(s,level,seen){
    const l=legal(s);
    if(level==='leicht'){
      if(Math.random()<.3)return l[Math.floor(Math.random()*l.length)];
      return l.map(m=>[m,-score(make(s,m))+(Math.random()-.5)*60]).sort((a,b)=>b[1]-a[1])[0][0];   // schaut nur einen Zug weit
    }
    return level==='mittel'?best(s,{depth:3,noise:25,seen}):best(s,{seen});
  }

  /* ---------- Hilfen für den Coach ---------- */
  // Vorsprung der Farbe c: Stein = 1, Dame = 3
  const lead=(b,c)=>b.reduce((n,p)=>n+col(p)*c*(isK(p)?3:1),0);
  // Vorsprung dessen, der dran ist, nachdem alle Pflicht-Schläge gespielt sind
  function trade(s){const j=jumps(s);return j.length?Math.max(...j.map(m=>-trade(make(s,m)))):lead(s.b,s.w)}
  // Verliert man durch diesen Zug etwas?
  const risky=(s,m)=>-trade(make(s,m))<lead(s.b,s.w);
  // Steine der Farbe c, die der Gegner gerade günstig schlagen könnte
  function danger(s,c){
    const e={...s,w:-c}, was=lead(s.b,c), out=new Set();
    for(const m of jumps(e))if(trade(make(e,m))<was)m.x.forEach(i=>out.add(i));
    return [...out];
  }
  // Warum darf die Figur von f nicht nach t? → Kürzel für die Erklärung
  function whyNot(s,f,t){
    const {b,w}=s, k=isK(b[f]), dx=t%8-f%8, dy=(t>>3)-(f>>3), far=Math.abs(dx), mine=jumps(s).filter(m=>m.f===f);
    if(col(b[t])===w)return 'eigene';
    if(!dark(t))return 'hell';
    if(b[t]!=='.')return mine.some(m=>m.x[0]===t)?'drueber':'besetzt';
    if(steps(s).some(m=>m.f===f&&m.t===t))return 'zwang';
    if(mine.some(m=>m.p.includes(t)))return 'schritt';
    if(far!==Math.abs(dy))return 'schraeg';
    if(!k&&dy*w>0)return 'zurueck';
    const way=RAY[f][(dy>0?2:0)+(dx>0?1:0)].slice(0,far-1), n=way.findIndex(i=>b[i]!=='.');   // Felder dazwischen
    if(n>=0&&col(b[way[n]])===w)return 'ueber';
    if(!k)return 'weit';
    return n+1<way.length&&b[way[n+1]]!=='.'?'doppelt':'dahinter';
  }
  // Zählt alle Zugfolgen bis Tiefe d (Prüfung der Regeln): 7, 49, 302, 1469, 7361, 36768, 179740
  function perft(s,d){if(!d)return 1;const l=legal(s);if(d===1)return l.length;let n=0;for(const m of l)n+=perft(make(s,m),d-1);return n}

  return {start,set,key,sq,nm,col,isK,dark,jumps,steps,legal,make,part,id,find,count,status,score,best,computer,trade,lead,risky,danger,whyNot,perft};
})();
