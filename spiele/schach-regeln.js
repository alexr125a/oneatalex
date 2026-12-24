/* Schach – nur die Regeln und der Computer-Gegner, keine Anzeige (das macht schach.js).
   Das Brett ist eine Liste mit 64 Feldern: 0 = a8 (oben links) … 63 = h1 (unten rechts).
   Figuren als Buchstabe wie international üblich: P Bauer · N Springer · B Läufer · R Turm · Q Dame · K König.
   GROSS = Weiß, klein = Schwarz, „.“ = leer. Ein Zug: {f: von, t: nach, pr: Umwandlung, ca: Rochade, ep: en passant} */
const Schach=(()=>{
  const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
  const VAL={P:100,N:320,B:330,R:500,Q:900,K:0};
  const col=p=>p==='.'?0:p<'a'?1:-1, up=p=>p.toUpperCase();
  const sq=n=>'abcdefgh'.indexOf(n[0])+(8-n[1])*8, nm=i=>'abcdefgh'[i%8]+(8-(i>>3));

  // Für jedes Feld vorab ausrechnen: Strahlen (gerade 0–3, schräg 4–7), Springer- und Königsfelder
  const DIR=[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]], on=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
  const RAY=[],KN=[],KG=[];
  for(let i=0;i<64;i++){
    const x=i%8,y=i>>3;
    RAY[i]=DIR.map(([a,b])=>{const r=[];for(let n=1;on(x+a*n,y+b*n);n++)r.push(i+a*n+b*n*8);return r});
    KG[i]=RAY[i].filter(r=>r.length).map(r=>r[0]);
    KN[i]=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].filter(([a,b])=>on(x+a,y+b)).map(([a,b])=>i+a+b*8);
  }

  // Stellung aus der üblichen Kurzschrift (FEN) lesen
  function parse(fen){
    const [b,w='w',c='-',ep='-']=fen.split(' ');
    return {b:[...b.replace(/\//g,'').replace(/\d/g,n=>'.'.repeat(n))],w:w==='w'?1:-1,c:c==='-'?'':c,ep:ep==='-'?-1:sq(ep),h:0};
  }
  const key=s=>s.b.join('')+s.w+s.c+s.ep;

  // Wird Feld q von Farbe c (1 weiß, -1 schwarz) angegriffen?
  function attacked(b,q,c){
    const P=c>0?p=>p:p=>p.toLowerCase(), x=q%8, r=q+(c>0?8:-8);
    if(r>=0&&r<64&&(x>0&&b[r-1]===P('P')||x<7&&b[r+1]===P('P')))return true;
    for(const i of KN[q])if(b[i]===P('N'))return true;
    for(const i of KG[q])if(b[i]===P('K'))return true;
    for(let d=0;d<8;d++)for(const i of RAY[q][d]){const p=b[i];if(p==='.')continue;if(p===P('Q')||p===P(d<4?'R':'B'))return true;break}
    return false;
  }
  const king=(b,c)=>b.indexOf(c>0?'K':'k');
  const inCheck=(s,c=s.w)=>{const k=king(s.b,c);return k>=0&&attacked(s.b,k,-c)};

  // Alle Züge nach Figuren-Art (ohne zu prüfen, ob der eigene König danach im Schach steht)
  function pseudo(s,capsOnly){
    const {b,w}=s, m=[];
    for(let f=0;f<64;f++){
      const p=b[f];if(col(p)!==w)continue;
      const T=up(p);
      if(T==='P'){
        const d=-8*w, row=f>>3, x=f%8, home=w>0?6:1, last=w>0?1:6;
        const add=(t,o)=>row===last?['Q','N','R','B'].forEach(pr=>m.push({f,t,pr,...o})):m.push({f,t,...o});
        if(b[f+d]==='.'&&(!capsOnly||row===last)){add(f+d);if(row===home&&b[f+2*d]==='.'&&!capsOnly)m.push({f,t:f+2*d})}
        for(const a of [-1,1]){if(x+a<0||x+a>7)continue;const t=f+d+a;if(col(b[t])===-w)add(t);else if(t===s.ep&&b[t]==='.')m.push({f,t,ep:1})}
      }else if(T==='N'||T==='K'){
        for(const t of (T==='N'?KN:KG)[f])if(col(b[t])!==w&&(!capsOnly||b[t]!=='.'))m.push({f,t});
        if(T==='K'&&!capsOnly&&s.c){
          const h=w>0?60:4, [k,q]=w>0?['K','Q']:['k','q'], R=w>0?'R':'r';
          if(f===h&&!attacked(b,h,-w)){
            if(s.c.includes(k)&&b[h+3]===R&&b[h+1]==='.'&&b[h+2]==='.'&&!attacked(b,h+1,-w))m.push({f,t:h+2,ca:1});
            if(s.c.includes(q)&&b[h-4]===R&&b[h-1]==='.'&&b[h-2]==='.'&&b[h-3]==='.'&&!attacked(b,h-1,-w))m.push({f,t:h-2,ca:1});
          }
        }
      }else for(let d=T==='B'?4:0;d<(T==='R'?4:8);d++)for(const t of RAY[f][d]){
        const c=col(b[t]);if(c===w)break;
        if(c||!capsOnly)m.push({f,t});
        if(c)break;
      }
    }
    return m;
  }
  const RIGHT={60:'KQ',63:'K',56:'Q',4:'kq',7:'k',0:'q'};
  // Zug ausführen → neue Stellung (die alte bleibt unverändert)
  function make(s,m){
    const b=s.b.slice(), p=b[m.f], w=s.w, n={b,w:-w,c:s.c,ep:-1,h:up(p)==='P'||b[m.t]!=='.'?0:s.h+1};
    b[m.t]=m.pr?(w>0?m.pr:m.pr.toLowerCase()):p;b[m.f]='.';
    if(m.ep)b[m.t+8*w]='.';
    if(m.ca){const r=m.t>m.f;b[r?m.t-1:m.t+1]=b[r?m.f+3:m.f-4];b[r?m.f+3:m.f-4]='.'}
    if(up(p)==='P'&&Math.abs(m.t-m.f)===16){                     // en passant nur merken, wenn wirklich ein Bauer daneben steht
      const x=m.t%8, e=w>0?'p':'P';if(x>0&&b[m.t-1]===e||x<7&&b[m.t+1]===e)n.ep=(m.f+m.t)/2;
    }
    if(n.c)for(const q of [m.f,m.t])if(RIGHT[q])for(const z of RIGHT[q])n.c=n.c.replace(z,'');
    return n;
  }
  const legal=s=>pseudo(s).filter(m=>!inCheck(make(s,m),s.w));

  // Spielende? seen = Schlüssel aller bisherigen Stellungen (für die Wiederholung)
  function status(s,seen=[]){
    if(!legal(s).length)return inCheck(s)?'matt':'patt';
    if(s.h>=100)return 'fuenfzig';
    if(seen.filter(k=>k===key(s)).length>=3)return 'wiederholung';
    const rest=s.b.filter(p=>p!=='.'&&up(p)!=='K').map(up);
    if(!rest.length||rest.length===1&&'NB'.includes(rest[0]))return 'material';
    return null;
  }
  const id=m=>nm(m.f)+nm(m.t)+(m.pr||'');
  const find=(s,str)=>legal(s).find(m=>id(m)===str);

  /* ---------- Bewertung und Suche ---------- */
  const mid=i=>3.5-Math.max(Math.abs(i%8-3.5),Math.abs((i>>3)-3.5));     // 0 am Rand … 3 in der Mitte
  function score(s){                                                      // aus Sicht dessen, der dran ist
    const {b}=s;let v=0,heavy=0;
    for(const p of b)if('QRBNqrbn'.includes(p))heavy+=VAL[up(p)];
    const end=heavy<2600;
    for(let i=0;i<64;i++){
      const p=b[i];if(p==='.')continue;
      const c=col(p), T=up(p), row=c>0?7-(i>>3):i>>3, x=i%8;let q=VAL[T];
      if(T==='P')q+=(end?12:4)*row+(x>2&&x<5?9*Math.min(row,4)-10:0);
      else if(T==='N')q+=mid(i)*12;
      else if(T==='B')q+=mid(i)*7+(row?6:0);
      else if(T==='R')q+=(row===6?18:0)+(x>2&&x<5?6:0);
      else if(T==='Q')q+=mid(i)*2;
      else q+=end?mid(i)*14:(row?-28*row:0)+(x<3||x>5?24:0);
      v+=c*q;
    }
    // Endspiel: den gegnerischen König an den Rand drängen
    if(end&&Math.abs(v)>350){const c=v>0?1:-1, k=king(b,-c), o=king(b,c);if(k>=0&&o>=0)v+=c*((3-mid(k))*18-(Math.abs(k%8-o%8)+Math.abs((k>>3)-(o>>3)))*5)}
    return v*s.w;
  }
  const order=(s,l)=>l.map(m=>[m,s.b[m.t]!=='.'?VAL[up(s.b[m.t])]*10-VAL[up(s.b[m.f])]+1000:m.pr?900:0]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  let stop=0,nodes=0;
  const LATE={};
  function quiet(s,a,b){                                                  // Schlagabtausch bis zum Ende rechnen
    if(!(++nodes&255)&&performance.now()>stop)throw LATE;
    const v=score(s);if(v>=b)return v;if(v>a)a=v;
    for(const m of order(s,pseudo(s,true))){const n=make(s,m);if(inCheck(n,s.w))continue;const r=-quiet(n,-b,-a);if(r>=b)return r;if(r>a)a=r}
    return a;
  }
  function search(s,d,a,b,ply){
    if(d<=0)return quiet(s,a,b);
    if(!(++nodes&255)&&performance.now()>stop)throw LATE;
    let any=false;
    for(const m of order(s,pseudo(s))){
      const n=make(s,m);if(inCheck(n,s.w))continue;any=true;
      const r=-search(n,d-1,-b,-a,ply+1);if(r>=b)return r;if(r>a)a=r;
    }
    if(!any)return inCheck(s)?-99999+ply:0;
    return a;
  }
  // Besten Zug suchen: erst flach, dann immer tiefer, bis die Zeit um ist
  function best(s,{ms=450,depth=8,noise=0,seen=[]}={}){
    let l=order(s,legal(s)), top=l[0];
    if(l.length<2)return top;
    stop=performance.now()+ms;nodes=0;
    try{for(let d=1;d<=depth;d++){
      const res=[];let a=-1e6;
      for(const m of l){
        const n=make(s,m), rep=seen.filter(k=>k===key(n)).length>=1;
        let v=rep?0:-search(n,d-1,-1e6,noise?1e6:-a,1);
        if(noise)v+=(Math.random()-.5)*2*noise;
        res.push([m,v]);if(v>a)a=v;
      }
      res.sort((x,y)=>y[1]-x[1]);l=res.map(x=>x[0]);top=l[0];
      if(res[0][1]>90000)break;                                           // Matt gefunden
    }}catch(e){if(e!==LATE)throw e}
    return top;
  }
  function computer(s,level,seen){                                        // level: Stufe oder eine Elo-Zahl (mitwachsender Computer)
    if(typeof level==='number')return nachElo(s,level,seen);
    const l=legal(s);
    if(level==='leicht'){
      if(Math.random()<.3)return l[Math.floor(Math.random()*l.length)];
      return l.map(m=>[m,-score(make(s,m))+(Math.random()-.5)*160]).sort((a,b)=>b[1]-a[1])[0][0];   // schaut nur einen Zug weit
    }
    return level==='mittel'?best(s,{depth:2,noise:35,ms:600,seen}):best(s,{ms:500,seen});
  }

  /* Mitwachsend: je höher die Elo e, desto seltener macht er einen Zug der schwächeren Stufe.
     500 = Leicht, 1000 = Mittel, 1500 = Schwer, darunter mehr Zufall, darüber mehr Bedenkzeit.
     Die 1.5 ist gemessen (Computer gegen Computer): So fühlt sich jeder Schritt ungefähr gleich groß an. */
  const ELO_MAX=1700;
  function nachElo(s,e,seen){
    const z=Math.random();
    if(e<500){const l=legal(s);return z<(500-e)/500?l[Math.floor(Math.random()*l.length)]:computer(s,'leicht',seen)}
    if(e<1000)return computer(s,z<((1000-e)/500)**1.5?'leicht':'mittel',seen);
    if(e<1500)return computer(s,z<(1500-e)/500?'mittel':'schwer',seen);
    return best(s,{ms:500*2**((Math.min(e,ELO_MAX)-1500)/100),seen});     // alle 100 Punkte doppelt so viel Zeit, höchstens 2 Sekunden
  }

  /* ---------- Rückblick nach der Partie ----------
     Wie gut war der gespielte Zug (str, z. B. „e2e4“)? Rechnet ihn und alle anderen gleich tief durch, immer tiefer, bis die Zeit um ist.
     → {best: bester Zug, v: Wert des besten, w: Wert des gespielten, reply: beste Antwort darauf}. Werte in Hundertstel-Bauern aus Sicht des Spielers */
  function urteil(s,str,{ms=150,depth=8,seen=[]}={}){
    let l=order(s,legal(s));
    const mine=l.find(m=>id(m)===str), n=make(s,mine);
    const wert=(x,d,a)=>seen.filter(k=>k===key(x)).length>=2?0:-search(x,d-1,-1e6,-a,1);     // dritte Wiederholung = unentschieden
    let out={best:str,v:0,w:0};
    stop=performance.now()+ms;nodes=0;
    try{for(let d=1;d<=depth;d++){
      const w=wert(n,d,-1e6);let a=w,top=mine;
      for(const m of l){if(m===mine)continue;const v=wert(make(s,m),d,a);if(v>a){a=v;top=m}}
      out={best:id(top),v:a,w,tief:d};
      l=[top,...l.filter(m=>m!==top)];
      if(w>90000)break;                                                   // der gespielte Zug setzt selbst matt
    }}catch(e){if(e!==LATE)throw e}
    if(ms>300&&legal(n).length)out.reply=id(best(n,{ms:ms/3}));
    return out;
  }

  /* ---------- Hilfen für den Coach ---------- */
  // Figuren der Farbe c, die der Gegner gerade günstig schlagen könnte (ungeschützt oder von etwas Billigerem angegriffen)
  function hanging(s,c){
    const e={...s,w:-c,ep:-1}, out=new Map();
    for(const m of legal(e)){
      const p=s.b[m.t];if(p==='.'||up(p)==='K')continue;
      const n=make(e,m), safe=!attacked(n.b,m.t,c), a=up(s.b[m.f]), gain=safe||VAL[a]<VAL[up(p)]-40;
      if(gain)out.set(m.t,Math.max(out.get(m.t)||0,VAL[up(p)]-(safe?0:VAL[a])));
    }
    return [...out].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  }
  // Warum darf die Figur von f nicht nach t? → Kürzel für die Erklärung
  function whyNot(s,f,t){
    const p=s.b[f], T=up(p), dx=Math.abs(f%8-t%8), dy=Math.abs((f>>3)-(t>>3));
    if(col(s.b[t])===s.w)return 'eigene';
    if(pseudo(s).some(m=>m.f===f&&m.t===t))return inCheck(s)?'schach':'offen';
    if(T==='K'&&dy===0&&dx===2)return 'rochade';
    if(T==='R'&&!(dx&&dy)||T==='B'&&dx===dy||T==='Q'&&(!(dx&&dy)||dx===dy))return 'weg';
    if(T==='P'&&!dx&&(f-t)*s.w>0&&(dy===1||dy===2&&(f>>3)===(s.w>0?6:1)))return 'bauerzu';
    if(T==='P'&&dx===1&&dy===1&&(f-t)*s.w>0)return 'bauerschraeg';
    return 'art';
  }
  function perft(s,d){if(!d)return 1;let n=0;for(const m of legal(s))n+=d>1?perft(make(s,m),d-1):1;return n}

  return {START,VAL,parse,key,sq,nm,col,up,legal,make,inCheck,king,attacked,status,id,find,best,urteil,computer,hanging,whyNot,perft,score,ELO_MAX};
})();
