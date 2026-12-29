/* Liar’s Dice: nur Regeln und Computer-Gegner, keine Anzeige. Läuft auch im Hintergrund (denker.js) und lässt sich einzeln testen.
   Eine Runde:  neu(…) würfelt → bieten(g,a,z) oder luegner(g), solange g.phase==='bieten' → 'auf' (alle Würfel offen, g.erg = wer verliert einen)
                → weiter(g) nimmt den Würfel weg und würfelt neu → … → 'ende' (g.sieger = Platz, der gewonnen hat)
   Ein Gebot „a, z“ heißt: Unter allen Bechern zusammen zeigen mindestens a Würfel die Zahl z.
   Platz 0 = du. Der Computer bekommt nie g, sondern nur sicht(g,p): ohne die Würfel der anderen. */
const Liars=(()=>{
const WUERFEL=5, WER={2:[0,2],3:[0,1,2],4:[0,1,2,3]};                        // Figuren: 0 Du, 1 Brack, 2 Marisol, 3 Pepe, 4 Juna (nur online)
let zufall=Math.random;
const saat=s=>{zufall=s==null?Math.random:folge(s)};                         // fester Zufall für Tests
const folge=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
const klemm=(x,a,b)=>x<a?a:x>b?b:x;

/* ---------- Regeln ---------- (alle, darf, mindest, warumNicht gehen mit g und mit einer sicht) */
const wurf=(n,r)=>Array.from({length:n},()=>1+Math.floor(r()*6));
function neu(o={},r=Math.random){
  const n=klemm(o.n||(o.wer?o.wer.length:2),2,4), anf=Math.floor(r()*n);
  return {n,joker:!!o.joker,wer:(o.wer&&o.wer.length===n?o.wer:WER[n]).slice(),w:Array.from({length:n},()=>wurf(WUERFEL,r)),
    dran:anf,anf,runde:1,gebot:null,verlauf:[],phase:'bieten',erg:null,raus:[],sieger:null};
}
const alle=g=>g.w?g.w.reduce((s,l)=>s+l.length,0):g.zahl.reduce((s,k)=>s+k,0);
const haben=(l,z,joker)=>{let k=0;for(const x of l)if(x===z||joker&&x===1)k++;return k};
const zaehle=(g,z)=>g.w.reduce((s,l)=>s+haben(l,z,g.joker),0);
const naechster=(g,p)=>{do p=(p+1)%g.n;while(!g.w[p].length);return p};      // der Nächste im Uhrzeigersinn, der noch Würfel hat

function darf(g,a,z){
  if(g.phase&&g.phase!=='bieten'||!Number.isInteger(a)||!Number.isInteger(z)||z<(g.joker?2:1)||z>6||a<1||a>alle(g))return false;
  const b=g.gebot;return !b||a>b.a||a===b.a&&z>b.z;
}
// Kleinste Anzahl, die man für die Zahl z bieten darf (null = geht nicht mehr)
function mindest(g,z){
  if(z<(g.joker?2:1)||z>6)return null;
  const b=g.gebot, a=!b?1:z>b.z?b.a:b.a+1;return a>alle(g)?null:a;
}
function warumNicht(g,a,z){
  if(darf(g,a,z))return '';
  if(g.phase&&g.phase!=='bieten')return 'Gerade wird nicht geboten.';
  if(z===1&&g.joker)return 'Einsen sind Joker. Auf sie darf man nicht bieten.';
  if(!Number.isInteger(z)||z<1||z>6)return 'Wähle eine Zahl von 1 bis 6.';
  if(!Number.isInteger(a)||a<1)return 'Biete mindestens einen Würfel.';
  const N=alle(g);if(a>N)return `Es sind nur ${N} Würfel im Spiel.`;
  const m=mindest(g,z);
  if(m===null)return 'Mit dieser Zahl geht es nicht mehr höher.';
  return a===g.gebot.a?'Bei gleich vielen Würfeln muss die Zahl höher sein.':`Zu niedrig. Mit dieser Zahl brauchst du mindestens ${m} Würfel.`;
}
function bieten(g,a,z){
  if(g.phase!=='bieten'||!darf(g,a,z))return false;
  g.gebot={a,z,von:g.dran};g.verlauf.push({p:g.dran,a,z});g.dran=naechster(g,g.dran);
  return true;
}
function luegner(g){
  if(g.phase!=='bieten'||!g.gebot)return false;
  const {a,z,von}=g.gebot, ist=zaehle(g,z), wahr=ist>=a;
  g.erg={rufer:g.dran,bieter:von,a,z,ist,wahr,verliert:wahr?g.dran:von};g.phase='auf';
  return true;
}
/* Verlierer gibt einen Würfel ab, danach wird neu gewürfelt. Bist du (Platz 0) raus, ist sofort Schluss:
   sieger bleibt dann null, wenn noch mehrere andere übrig sind. „durch“ = trotzdem zu Ende spielen (online und für Tests) */
function weiter(g,r=Math.random,durch=false){
  if(g.phase!=='auf')return false;
  const p=g.erg.verliert;g.w[p].pop();
  if(!g.w[p].length)g.raus.push(p);
  const da=g.w.map((l,i)=>l.length?i:-1).filter(i=>i>=0);
  if(da.length===1||!g.w[0].length&&!durch){g.phase='ende';g.sieger=da.length===1?da[0]:null;return true}
  g.w=g.w.map(l=>wurf(l.length,r));
  g.anf=g.dran=g.w[p].length?p:naechster(g,p);
  g.runde++;g.gebot=null;g.verlauf=[];g.erg=null;g.phase='bieten';
  return true;
}
const sicht=(g,p)=>({p,n:g.n,joker:g.joker,wer:g.wer.slice(),eigen:g.w[p].slice(),zahl:g.w.map(l=>l.length),dran:g.dran,
  gebot:g.gebot&&{...g.gebot},verlauf:g.verlauf.map(x=>({...x}))});

/* ---------- Wahrscheinlichkeit ----------
   MIND[j][U][k] = Chance, dass von U verdeckten Würfeln mindestens k passen (j = 1: mit Joker, dann passt jeder dritte statt jeder sechste) */
const MIND=[1/6,1/3].map(q=>{
  const T=[];
  for(let U=0;U<=20;U++){
    const t=new Float64Array(24);let b=Math.pow(1-q,U);const e=[];
    for(let k=0;k<=U;k++){e[k]=b;b*=(U-k)/(k+1)*q/(1-q)}
    for(let k=U,s=0;k>=0;k--)t[k]=s+=e[k];
    t[0]=1;T.push(t);
  }
  return T;
});
const fremd=v=>alle(v)-v.eigen.length;
const chance=(v,a,z)=>{const k=a-haben(v.eigen,z,v.joker);return k<=0?1:k>fremd(v)?0:MIND[v.joker?1:0][fremd(v)][k]};

/* ---------- Was die anderen wohl haben ----------
   pv: Chance wie in MIND, aber auch für halbe Würfel (x = so viele fehlen noch), weil Gebote anderer nur ein Hinweis sind */
const pv=(T,U,x)=>{if(x<=0)return 1;if(x>U)return 0;const i=x|0,f=x-i,t=T[U];return f?t[i]*(1-f)+t[i+1]*f:t[i]};
/* Figuren: bluff = wie gern geblufft wird, ruf = wie schnell „Lügner!“ kommt (+ schneller), hoch = treibt das Gebot hoch,
   echt = wie sehr „Schwer“ ihren Geboten glaubt */
const FIG=[
  {bluff:1,ruf:0,hoch:.1,echt:.75},                                         // Du
  {bluff:.35,ruf:.03,hoch:0,echt:.8},                                       // Brack: vorsichtig, sagt meist die Wahrheit
  {bluff:2,ruf:.01,hoch:.35,echt:.65},                                      // Marisol: blufft gern, treibt hoch
  {bluff:.8,ruf:-.08,hoch:.1,echt:.75},                                     // Pepe: glaubt den anderen, ruft selten
  {bluff:1,ruf:0,hoch:.1,echt:.75}];                                        // Juna: ausgeglichen, genau wie „Du“
const JA=z=>z*z*z;
/* Zieht K mögliche Hände für Platz q und gewichtet sie: Passt die Hand zu dem, was q in dieser Runde geboten hat?
   Rückgabe: Liste von Händen (je 7 Zahlen, [z] = so viele Würfel passen auf z), gute Hände kommen öfter vor */
function haende(v,q,K,r){
  const j=v.joker?1:0, T=MIND[j], m=v.zahl[q], U=alle(v)-m, z0=1+j, echt=FIG[v.wer[q]].echt, zuege=[];
  v.verlauf.forEach((x,i)=>{if(x.p===q)zuege.push([x,v.verlauf[i-1]])});
  const L=[],G=[];let S=0;
  const M=zuege.length?K*2:K;
  for(let i=0;i<M;i++){
    const c=new Int8Array(7);
    for(let k=0;k<m;k++)c[1+(r()*6|0)]++;
    if(j)for(let z=2;z<7;z++)c[z]+=c[1];
    let g=1;
    for(const [x,vor] of zuege){
      let s=.02;for(let z=z0;z<7;z++)s+=JA(pv(T,U,(vor?z>vor.z?vor.a:vor.a+1:Math.max(1,x.a-1))-c[z]));
      g*=(1-echt)*.17+echt*JA(pv(T,U,x.a-c[x.z]))/s;
      if(vor)g*=.35+pv(T,U,vor.a-c[vor.z]);                                 // hat das Gebot davor nicht angezweifelt
    }
    L.push(c);G.push(S+=g);
  }
  if(M===K)return L;
  const A=[];for(let i=0,k=0;i<K;i++){const x=(i+r())/K*S;while(k<M-1&&G[k]<x)k++;A.push(L[k])}
  for(let i=K-1;i>0;i--){const k=r()*(i+1)|0,x=A[i];A[i]=A[k];A[k]=x}
  return A;
}
/* Spielt eine Runde im Kopf zu Ende. H[p] = Hand von Platz p in dieser Vorstellung. Gibt zurück, wer den Würfel verliert.
   Die Mitspieler sind dabei mal misstrauisch, mal gutgläubig (Zufall in „wahr“): Hält man sie für zu gutgläubig, blufft „Schwer“ viel zu oft */
function zuende(v,H,N,a,z,von,r,sag){
  const j=v.joker?1:0, T=MIND[j], z0=1+j, n=v.n;
  sag.fill(0);for(const x of v.verlauf)sag[x.p*7+x.z]=1;sag[von*7+z]=1;
  for(let p=von;;){
    do p=(p+1)%n;while(!v.zahl[p]);
    const h=H[p], U=N-v.zahl[p];let best=-1,bz=0,ba=0;
    for(let y=z0;y<7;y++){
      const b=y>z?a:a+1;if(b>N)continue;
      let gl=0;for(let q=0;q<n;q++)if(q!==p)gl+=sag[q*7+y];
      const c=pv(T,U,b-h[y]-.15*gl)+r()*.14;if(c>best){best=c;bz=y;ba=b}
    }
    const wahr=pv(T,U,a-h[z]+.2-.7*r());
    if(!bz||1-wahr>best+(1-best)*(.05+.3*r())){
      let k=0;for(let q=0;q<n;q++)if(v.zahl[q])k+=H[q][z];
      return k>=a?p:von;
    }
    if(best>1&&ba<N&&r()<.3)ba++;
    a=ba;z=bz;von=p;sag[p*7+z]=1;
  }
}
/* „Schwer“ und Karlos Rat: jeden sinnvollen Zug viele Male zu Ende spielen. ev = was er im Schnitt bringt (1 = sicher gut, -1 = Würfel weg) */
function denke(v,K,r){
  const N=alle(v), j=v.joker?1:0, U=fremd(v), da=v.zahl.filter(x=>x).length-1, sag=new Int8Array(28), gut=1/da;
  const ich=new Int8Array(7);for(let z=1+j;z<7;z++)ich[z]=haben(v.eigen,z,v.joker);
  const P=v.zahl.map((m,q)=>q===v.p||!m?null:haende(v,q,K,r)), H=v.zahl.map(()=>ich);
  const lage=i=>{for(let q=0;q<v.n;q++)if(P[q])H[q]=P[q][i]};
  const kand=[];
  if(v.gebot){
    const b=v.gebot;let w=0;
    for(let i=0;i<K;i++){lage(i);let k=ich[b.z];for(let q=0;q<v.n;q++)if(P[q])k+=H[q][b.z];if(k>=b.a)w++}
    kand.push({luegner:true,ev:(1-w/K)*gut-w/K,p:1-chance(v,b.a,b.z)});
  }
  for(let z=1+j;z<7;z++){
    const m=mindest(v,z);if(m===null)continue;
    for(let a=m;a<=N;a++){
      const p=chance(v,a,z);if(a>m&&(p<.12||a>m+4))break;
      let s=0;for(let i=0;i<K;i++){lage(i);s+=zuende(v,H,N,a,z,v.p,r,sag)===v.p?-1:gut}
      kand.push({a,z,ev:s/K,p});
    }
  }
  return kand;
}

/* ---------- Computer ---------- */
const BLUFF=.35;                                                            // darunter gilt ein Gebot als Bluff (nach den eigenen Würfeln)
const grenze=b=>BLUFF-.23*Math.min(1,b);                                     // so unsicher darf ein Gebot bei Leicht und Mittel höchstens sein (b = Figur mal Einstellung)
const zieh=(l,w)=>{let s=0;const g=l.map(x=>s+=w(x)), r=zufall()*s;return l[g.findIndex(y=>y>r)]||l[l.length-1]};
const moeglich=v=>[1,2,3,4,5,6].map(z=>({z,a:mindest(v,z)})).filter(x=>x.a!==null).map(x=>({...x,p:chance(v,x.a,x.z)}));

/* „Leicht“ schätzt nur grob, springt gern einfach eins höher, vergisst oft, dass Einsen Joker sind, und achtet nicht darauf, was die anderen bieten */
function leicht(v,t,bl){
  const l=moeglich(v), g=v.gebot, U=fremd(v), joker=v.joker&&zufall()<.6, q=joker?1/3:1/6, eigen=z=>haben(v.eigen,z,joker);
  if(g){
    const pg=chance(v,g.a,g.z), luft=eigen(g.z)+U*q*(.75+zufall()*.7)+(zufall()-.5)*1.2+.3-t.ruf*(v.joker?2.5:6)-g.a;   // so viele sind es „nach Gefühl“ mehr als geboten
    if(!l.length||pg<.04||luft<-.9||luft<-.2&&zufall()<.45)return {luegner:true};
  }
  const ok=l.filter(x=>x.p>=grenze(t.bluff*bl));
  if(!ok.length)return g?{luegner:true}:l.sort((x,y)=>y.p-x.p)[0];
  let m=zufall()<Math.min(.5,.1*t.bluff*bl)?zieh(ok,x=>1):zieh(ok,x=>Math.pow(eigen(x.z)+.25,1.4)*(x.p+.1));
  const n=m.a+1;
  if(zufall()<.25+t.hoch*.25&&darf(v,n,m.z)&&chance(v,n,m.z)>=(bl?.3:BLUFF))return {a:n,z:m.z};
  return m;
}
/* „Mittel“ rechnet mit den eigenen Würfeln richtig, glaubt den Geboten der anderen aber nur ein bisschen */
function mittel(v,t,bl){
  const l=moeglich(v), g=v.gebot, da=v.zahl.filter(x=>x).length, T=MIND[v.joker?1:0], U=fremd(v), eigen=z=>haben(v.eigen,z,v.joker);
  const ok=l.filter(x=>x.p>=grenze(t.bluff*bl));
  for(const x of ok)x.w=x.p+(1-x.p)*(da>2?.38:.3)+(zufall()-.5)*.1;
  ok.sort((x,y)=>y.w-x.w);
  if(g){
    const pg=pv(T,U,g.a-eigen(g.z)-.35);
    if(!ok.length||1-pg+t.ruf+(zufall()-.5)*.1>ok[0].w)return {luegner:true};
  }
  let m=ok[0]||l.sort((x,y)=>y.p-x.p)[0];
  if(zufall()<Math.min(.5,.09*t.bluff*bl)){const k=ok.filter(x=>x.p<.6);if(k.length)m=zieh(k,x=>x.p)}     // Bluff: eine Zahl, die er kaum hat
  else if(zufall()<.2+t.hoch*.6&&darf(v,m.a+1,m.z)&&chance(v,m.a+1,m.z)>=.55)return {a:m.a+1,z:m.z};
  return m;
}
/* „Schwer“ liest aus den Geboten, spielt im Kopf zu Ende und wechselt fast gleich gute Züge ab, damit man ihn nicht durchschaut */
function schwer(v,t,bl){
  const l=denke(v,220,zufall);
  for(const x of l){
    if(x.luegner)x.w=x.ev+t.ruf*3;
    else if(x.p<BLUFF)x.w=bl?x.ev+.06*Math.log(bl)+.04*(t.bluff-1):-9;
    else x.w=x.ev+(x.a>mindest(v,x.z)?(t.hoch-.1)*.12:0);
  }
  const b=Math.max(...l.map(x=>x.w));
  return zieh(l.filter(x=>x.w>b-.09&&x.w>-5),x=>Math.exp((x.w-b)/.03));
}
/* Zug für die Sicht v. bluff: 0 = nie, 0.4 selten, 1 normal, 2.5 oft */
function computer(v,stufe,bluff=1){
  const t=FIG[v.wer[v.p]]||FIG[0], m=(stufe==='leicht'?leicht:stufe==='mittel'?mittel:schwer)(v,t,bluff);
  return m.luegner?{luegner:true}:{a:m.a,z:m.z};
}

/* ---------- Karlos Rat ----------
   Rechnet wie „Schwer“, bleibt aber vorsichtig: Gewagtes nur, wenn nichts Sichereres da ist, und alles lässt sich mit einfachen Zahlen erklären.
   p = Chance, dass der Rat aufgeht (Gebot stimmt / „Lügner!“ hat recht). Bei luegner sind a,z das angezweifelte Gebot.
   Gleiche Lage = gleicher Rat (fester Zufall aus der Sicht), damit Karlo beim zweiten Antippen nichts anderes sagt */
const WORT=['null','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn','zwanzig'];
const AUGEN=['','Einser','Zweier','Dreier','Vierer','Fünfer','Sechser'];
const vieleN=(n,w)=>(n===1?'einen':WORT[n])+' '+w;                           // „einen Fünfer“, „drei Fünfer“ (wen oder was?)
const faelle=p=>p>=.95?'fast immer':p<.05?'fast nie':`in etwa ${Math.round(p*10)} von 10 Fällen`;
function rat(v){
  const s=JSON.stringify([v.eigen.slice().sort(),v.zahl,v.verlauf,v.joker]);let h=7;for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;
  const l=denke({...v,wer:v.wer.map(()=>0)},300,folge(h)), ruf=l.find(x=>x.luegner), geb=l.filter(x=>!x.luegner);
  const top=Math.max(0,...geb.map(x=>x.p)), lp=ruf?ruf.p:0;
  const gut=l.filter(x=>x.luegner?x.p>=.5||x.p>=top:x.p>=Math.min(.45,top-.1)||x.p>=lp&&x.p>=top-.05);
  for(const x of gut)x.w=x.ev+(x.luegner?0:.03*x.p);
  const m=gut.sort((x,y)=>y.w-x.w)[0], b=m.luegner?v.gebot:m;
  return {...(m.luegner?{luegner:true}:{}),a:b.a,z:b.z,p:m.p,grund:grund(v,m,b,!geb.length,lp)};
}
function grund(v,m,{a,z},voll,lp){
  const U=fremd(v), E=U*(v.joker?1/3:1/6), k=haben(v.eigen,z,v.joker), echt=haben(v.eigen,z,false), jo=k-echt, f=a-k, A=AUGEN[z], einer=v.zahl.filter(x=>x).length===2;
  const hab=k?[echt?vieleN(echt,A):'',jo?vieleN(jo,'Joker'):''].filter(Boolean).join(' und '):v.joker?`weder ${A} noch Joker`:`keinen ${A}`;
  if(m.luegner){
    if(f>U)return `Das Gebot kann nicht stimmen: Du hast ${hab}, und ${einer?'dein Gegner hat':'die anderen haben zusammen'} nur ${vieleN(U,'Würfel')}.`;
    if(voll)return 'Höher bieten geht nicht mehr. Da bleibt nur „Lügner!“.';
    if(m.p<.5)return 'Das Gebot könnte stimmen, aber noch höher zu bieten ist riskanter.';
    return `Du hast ${hab}. ${einer?'Dein Gegner müsste':'Die anderen müssten zusammen'} ${k?'noch ':''}${f===1?'einen':WORT[f]} haben. Das kommt ${m.p>.55&&m.p<=.95?'nur ':''}${faelle(1-m.p)} vor.`;
  }
  if(f<0)return `Du hast selbst ${hab}. ${WORT[a][0].toUpperCase()+WORT[a].slice(1)} ${A} zu bieten ist also ganz sicher.`;
  if(!f)return `Du hast selbst ${hab}. Dein Gebot stimmt also auf jeden Fall.`;
  const n=Math.floor(E), rest=E-n, zahl=rest<.2?'etwa '+WORT[n]:rest>.8?'etwa '+WORT[n+1]:`${WORT[n]} bis ${WORT[n+1]}`, mehr=zahl!=='etwa ein';
  if(E>=f&&m.p>=.5){                                                        // im Schnitt liegen genug da: so erklärt es sich am leichtesten
    const wo=`bei ${U} fremden Würfeln ${mehr?'liegen':'liegt'} im Schnitt`, pass=mehr?'passende':'passender';
    return k?`Du hast ${hab}, und ${wo} noch ${zahl} ${v.joker?pass:mehr?'weitere':'weiterer'}.`:`Du hast zwar ${hab}, aber ${wo} ${zahl} ${v.joker?pass:A} da.`;
  }
  const kern=`Du hast ${hab}. ${k?(f===1?'Es fehlt noch einer':`Es fehlen noch ${WORT[f]}`):(f===1?'Es reicht einer bei den anderen':`Bei den anderen müssen ${WORT[f]} liegen`)}, das klappt ${faelle(m.p)}.`;
  if(m.p>=.5)return kern;
  if(v.gebot&&lp<m.p)return kern+' „Lügner!“ zu rufen ist noch riskanter.';
  return kern+' Etwas gewagt, aber vielleicht glaubt man dir.';
}
return {neu,alle,zaehle,darf,mindest,warumNicht,bieten,luegner,weiter,sicht,chance,computer,rat,saat};
})();
