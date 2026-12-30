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
  // Vorab-Zug: Wohin könnte die Figur auf Feld f nach dem nächsten Zug des Gegners ziehen? Dafür wird jeder seiner Züge einmal ausprobiert.
  // So ist auch das Feld einer eigenen Figur dabei, wenn er sie schlagen kann (dann schlägt man zurück)
  function vorab(s,f){
    const z=new Set();
    for(const m of legal(s)){const n=make(s,m);if(m.t!==f)for(const x of pseudo(n))if(x.f===f&&!z.has(x.t)&&!inCheck(make(n,x),n.w))z.add(x.t)}
    return [...z];
  }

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
    if(level==='anfang')return anfang(s,l);
    if(level==='leicht'){
      if(Math.random()<.3)return l[Math.floor(Math.random()*l.length)];
      return l.map(m=>[m,-score(make(s,m))+(Math.random()-.5)*160]).sort((a,b)=>b[1]-a[1])[0][0];   // schaut nur einen Zug weit
    }
    return level==='mittel'?best(s,{depth:2,noise:35,ms:600,seen}):best(s,{ms:500,seen});
  }

  /* „Sehr leicht“: zieht fast immer irgendetwas Harmloses, übersieht meistens, was es schlagen könnte, und rettet angegriffene Figuren nur selten.
     Damit es nicht albern aussieht, stellt es Turm und Dame nicht einfach so hin und läuft nicht ohne Not mit dem König los. */
  function anfang(s,l){
    const z=Math.random(), aus=a=>a[Math.floor(Math.random()*a.length)], voll=s.b.filter(p=>p!=='.').length>12;
    const gut=l.filter(m=>s.b[m.t]!=='.'&&gewinn(s,m)>=90);
    if(gut.length&&z<.15)return aus(gut);
    const ruhig=l.filter(m=>{
      const p=s.b[m.f], T=up(p);
      if(s.b[m.t]!=='.'&&gewinn(s,m)<0)return false;                      // schlägt nichts, was sich gar nicht lohnt
      if(T==='K'&&voll&&!m.ca&&!inCheck(s))return false;
      if(T==='Q'||T==='R'&&z<.6)return verliert(s,m)<VAL.R-VAL.B;
      return true;
    });
    // Schlagen und Matt übersieht es oft: aus den ruhigen Zügen fliegen sie meistens heraus
    const blind=ruhig.filter(m=>s.b[m.t]==='.'&&(z>.93||!matt(make(s,m))));
    return aus(blind.length?blind:ruhig.length?ruhig:l);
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
  // Abtausch auf einem Feld zu Ende denken: Was bekommt, wer jetzt dran ist, wenn auf Feld t immer weiter geschlagen wird?
  // Es schlägt immer die billigste Figur zuerst, und niemand muss weiterschlagen, wenn es sich nicht lohnt
  function tausch(s,t){
    let m=null;
    for(const x of legal(s))if(x.t===t&&!x.ep&&(!m||VAL[up(s.b[x.f])]<VAL[up(s.b[m.f])]))m=x;
    return m&&s.b[t]!=='.'?Math.max(0,gewinn(s,m)):0;
  }
  // Was bringt dieser Schlagzug unterm Strich (in Hundertstel-Bauern)?  verliert = was kostet es, sich dorthin zu stellen?
  const gewinn=(s,m)=>(m.ep?VAL.P:s.b[m.t]==='.'?0:VAL[up(s.b[m.t])])-tausch(make(s,m),m.t);
  const verliert=(s,m)=>-gewinn(s,m);
  const matt=s=>inCheck(s)&&!legal(s).length;
  // Figuren der Farbe c, die der Gegner gerade günstig schlagen könnte. Gedeckte Figuren und faire Tausche zählen nicht
  function hanging(s,c){
    const e={...s,w:-c,ep:-1}, out=new Map();
    for(const m of legal(e)){
      if(s.b[m.t]==='.'||up(s.b[m.t])==='K'||m.pr&&m.pr!=='Q')continue;
      const v=gewinn(e,m);
      if(v>=90)out.set(m.t,Math.max(out.get(m.t)||0,v));
    }
    return [...out].sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  }
  /* Die Lage vor deinem Zug, für Karlos Hinweise im Übungsspiel (läuft im Hintergrund, etwa eine Viertelsekunde):
       matt   = du kannst sofort matt setzen
       droht  = Zug, mit dem der Gegner matt setzen würde, wenn du nichts tust
       gefahr = [{f: Feld deiner Figur, von: Feld des Angreifers, weg / schutz: rettet Wegziehen, rettet Beschützen?}], nur das Teuerste
       beute  = [{f, t}] Schlagzüge, die sich wirklich lohnen. Geprüft wird mit der Suche: Wer danach selbst etwas verliert, bekommt den Rat nicht */
  function lage(s){
    const out={matt:legal(s).some(m=>matt(make(s,m))),droht:null,gefahr:[],beute:[]}, tief=(x,d)=>{try{return search(x,d,-1e6,1e6,1)}catch(e){if(e!==LATE)throw e;return score(x)}};
    if(!inCheck(s)){
      const e={...s,w:-s.w,ep:-1}, da=new Map();                           // so, als dürfte der Gegner gleich noch einmal ziehen
      for(const m of legal(e)){
        if(matt(make(e,m))){out.droht=out.droht||id(m);continue}
        if(s.b[m.t]==='.'||up(s.b[m.t])==='K'||m.pr&&m.pr!=='Q')continue;
        const v=gewinn(e,m), alt=da.get(m.t);
        if(v>=90&&(!alt||v>alt.v))da.set(m.t,{f:m.t,von:m.f,v});
      }
      const g=[...da.values()].sort((a,b)=>b.v-a.v)[0];
      if(g){                                                              // ausprobieren statt raten: Welche Rettung klappt wirklich?
        const rettet=m=>!hanging(make(s,m),s.w).includes(m.f===g.f?m.t:g.f), l=legal(s);
        out.gefahr=[{f:g.f,von:g.von,weg:l.some(m=>m.f===g.f&&rettet(m)),schutz:l.some(m=>m.f!==g.f&&m.t!==g.von&&!inCheck(make(s,m))&&rettet(m))}];
      }
    }
    const l=legal(s).filter(m=>(s.b[m.t]!=='.'||m.ep)&&(!m.pr||m.pr==='Q')&&gewinn(s,m)>=90).sort((a,b)=>gewinn(s,b)-gewinn(s,a)).slice(0,4);
    if(l.length&&!out.matt){
      stop=performance.now()+250;nodes=0;
      const w=l.map(m=>-tief(make(s,m),2)), top=best(s,{ms:200,depth:3});
      stop=performance.now()+250;
      const ziel=Math.max(...w,-tief(make(s,top),2)), jetzt=score(s);
      out.beute=l.map((m,i)=>({f:m.f,t:m.t,v:w[i]})).filter(x=>x.v>=ziel-60&&x.v>=jetzt+50).sort((a,b)=>b.v-a.v).filter((x,i,a)=>a.findIndex(y=>y.t===x.t)===i).map(({f,t})=>({f,t}));
    }
    return out;
  }

  /* ---------- Mini-Spiele: wenige Figuren, meist ohne König ----------
     Ohne König gibt es kein Schach, kein Matt und kein Patt (inCheck meldet dann immer „nein“). Dafür gilt:
     Gewonnen hat, wer zuerst einen Bauern ans andere Ende bringt oder dem anderen alle Bauern wegnimmt.
     Kann einer nicht ziehen, setzt er aus. Kann keiner mehr ziehen (oder passiert 30 Runden nichts), gewinnt, wer mehr Bauern hat.
     En passant gibt es hier nicht, das käme für Anfänger aus heiterem Himmel. */
  const miniZug=(s,m)=>({...make(s,m),ep:-1});
  const aussetzen=s=>({...s,w:-s.w,ep:-1});
  // Vorbei? m = der letzte Zug → null oder {sieg: 1 Weiß, -1 Schwarz, 0 unentschieden, grund}
  function miniEnde(s,m){
    if(king(s.b,1)>=0){const e=status(s);return e&&{sieg:e==='matt'?-s.w:0,grund:e}}
    if(m&&m.pr)return {sieg:-s.w,grund:'durch'};
    const w=s.b.filter(p=>p==='P').length, b=s.b.filter(p=>p==='p').length;
    if(!w||!b)return {sieg:w?1:-1,grund:'leer'};
    const fest=!legal(s).length&&!legal(aussetzen(s)).length;
    return fest||s.h>=60?{sieg:Math.sign(w-b),grund:fest?'fest':'ruhe'}:null;
  }
  // Der Gegner im Mini-Spiel, absichtlich schwach: schaut nur bei jedem dritten Zug genau hin, sonst zieht er irgendetwas.
  // Simuliert gegen einen unaufmerksamen Anfänger verliert er etwa drei von vier Spielen
  function mini(s){
    const l=legal(s).filter(m=>!m.pr||m.pr==='Q');
    if(king(s.b,1)>=0)return anfang(s,l);
    const durch=l.find(m=>m.pr);if(durch)return durch;
    const wach=Math.random()<.33;
    return l.map(m=>{
      const p=up(s.b[m.f]), n=miniZug(s,m), reihe=s.w>0?7-(m.t>>3):m.t>>3;let v=Math.random()*100;
      if(p==='P')v+=24-reihe*2;                                            // Bauern vor, aber lieber viele ein bisschen als einen ganz schnell
      if(wach){
        v+=gewinn(s,m)*.6;
        if(legal(n).some(x=>x.pr))v-=400;                                  // danach wäre dein Bauer durch
      }else if(s.b[m.t]!=='.')v-=60;
      if(p!=='P'&&verliert(s,m)>=300)v-=200;                               // große Figuren wirft auch er nicht einfach weg
      return [m,v];
    }).sort((a,b)=>b[1]-a[1])[0][0];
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

  return {START,VAL,parse,key,sq,nm,col,up,legal,make,inCheck,king,attacked,status,id,find,vorab,best,urteil,computer,hanging,gewinn,lage,mini,miniZug,miniEnde,aussetzen,whyNot,perft,score,ELO_MAX};
})();
