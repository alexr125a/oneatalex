/* Poker (Texas Hold’em, No Limit): nur Regeln und Computer-Gegner, keine Anzeige. Läuft auch im Hintergrund (denker.js) und lässt sich einzeln testen.
   Eine Hand:  naechste(g) teilt aus → apply(g, Zug) solange g.phase==='setzen' → weiter(g) solange 'karten' (Einsätze einsammeln, nächste Karten)
               → 'ende' (g.erg = wer wie viel bekommt) → naechste(g)
   Zug: {act:'fold'|'check'|'call'} oder {act:'raise',to} („to“ = so viel liegt danach in dieser Setzrunde insgesamt vor dir)
   Platz 0 = du. Der Computer bekommt nie g, sondern nur sicht(g,p): ohne fremde Karten und ohne Reststapel. */
const Poker=(()=>{
const EINHEIT=5;                                                            // kleinster Chip: alle Beträge sind durch 5 teilbar
const BLINDS=[10,15,25,50,75,100,150,200,300,500,750,1000,1500,2500,4000,6000,10000];   // Small Blind je Stufe, Big Blind = doppelt
let zufall=()=>Math.random();                                               // jedes Mal frisch nachsehen: online ist Math.random beim Mischen auf allen Handys gleich
const saat=s=>{zufall=s==null?()=>Math.random():()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};   // fester Zufall für Tests
const klemm=(x,a,b)=>x<a?a:x>b?b:x;

/* ---------- Karten als Bits ----------
   Pro Farbe 13 Bits (2 = Bit 0 … Ass = Bit 12). Zwei Farben passen in eine Zahl: a = Pik + Herz, b = Karo + Kreuz.
   Karten zusammenlegen heißt dann nur a|a2 und b|b2, und die Bewertung kommt ohne Schleifen aus. */
const FARBEN='SHDC';
const nr=c=>FARBEN.indexOf(c[0])*13+ +c.slice(1)-2, karte=n=>FARBEN[n/13|0]+(n%13+2);
const KA=new Int32Array(52), KB=new Int32Array(52);
for(let i=0;i<52;i++){const f=i/13|0,b=1<<(i%13);if(f<2)KA[i]=b<<13*f;else KB[i]=b<<13*(f-2)}
const ANZ=new Uint8Array(8192), HOCH=new Uint16Array(8192), OBEN5=new Uint16Array(8192), STR=new Uint8Array(8192);
for(let m=1;m<8192;m++){
  ANZ[m]=ANZ[m>>1]+(m&1);
  HOCH[m]=1<<(31-Math.clz32(m));
  let x=m;for(let n=ANZ[m];n>5;n--)x&=x-1;                                  // niedrigste Bits weg, bis fünf übrig sind
  OBEN5[m]=x;
  for(let t=12;t>3;t--)if((m>>(t-4)&31)===31){STR[m]=t+1;break}
  if(!STR[m]&&(m&0x100F)===0x100F)STR[m]=4;                                  // Ass zählt hier als 1: A 2 3 4 5
}
const oben=(m,n)=>{let r=0;while(n--&&m){const h=HOCH[m];r|=h;m^=h}return r};
/* Wert einer Hand (5 bis 7 Karten). Größer = besser, gleich = geteilt.
   Aufbau: Art (0 bis 8) · 2^26 + Hauptwerte · 2^13 + Beikarten (jeweils als Bits) */
function wert(a,b){
  const w=a&8191,x=a>>13,y=b&8191,z=b>>13, f=ANZ[w]>4?w:ANZ[x]>4?x:ANZ[y]>4?y:ANZ[z]>4?z:0;
  if(f){const s=STR[f];return s?8*67108864+s:5*67108864+OBEN5[f]}
  const alle=w|x|y|z, zwei=(w&x)|(y&z)|((w|x)&(y|z));
  if(!zwei){const s=STR[alle];return s?4*67108864+s:OBEN5[alle]}
  const vier=w&x&y&z;
  if(vier)return 7*67108864+vier*8192+HOCH[alle^vier];
  const drei=(w&x&(y|z))|(y&z&(w|x));
  if(drei){const d=HOCH[drei], p=HOCH[zwei&~d];if(p)return 6*67108864+d*8192+p}
  const s=STR[alle];if(s)return 4*67108864+s;
  if(drei)return 3*67108864+drei*8192+oben(alle^drei,2);
  if(ANZ[zwei]>1){const p=oben(zwei,2);return 2*67108864+p*8192+HOCH[alle&~p]}
  return 67108864+zwei*8192+oben(alle^zwei,3);
}
const bits=l=>{let a=0,b=0;for(const c of l){const n=typeof c==='string'?nr(c):c;a|=KA[n];b|=KB[n]}return [a,b]};
const bewerten=l=>wert(...bits(l));
const artVon=s=>s===8*67108864+13?9:Math.floor(s/67108864);                // 9 = Royal Flush
// Die fünf Karten, die zählen
function beste5(l){
  let best=-1,r=null;const n=l.length, h=[];
  const geh=(i,k)=>{if(k===5){const w=bewerten(h);if(w>best){best=w;r=h.slice()}return}for(let j=i;j<=n-5+k;j++){h[k]=l[j];geh(j+1,k+1)}};
  geh(0,0);return r;
}

/* Namen auf Deutsch */
const EINZ=['Zwei','Drei','Vier','Fünf','Sechs','Sieben','Acht','Neun','Zehn','Bube','Dame','König','Ass'];
const MEHR=['Zweier','Dreier','Vierer','Fünfer','Sechser','Siebener','Achter','Neuner','Zehner','Buben','Damen','Könige','Asse'];
const DAT=['Zweiern','Dreiern','Vierern','Fünfern','Sechsern','Siebenern','Achtern','Neunern','Zehnern','Buben','Damen','Königen','Assen'];
const ARTEN=['Höchste Karte','Ein Paar','Zwei Paare','Drilling','Straße','Flush','Full House','Vierling','Straight Flush','Royal Flush'];
const bit=m=>31-Math.clz32(m);
function handName(s){
  const a=artVon(s), rest=s%67108864, h=Math.floor(rest/8192), k=rest%8192;
  if(a===0)return `Höchste Karte ${EINZ[bit(k)]}`;
  if(a===1)return `Paar ${MEHR[bit(h)]}`;
  if(a===2)return `Zwei Paare, ${MEHR[bit(h)]} und ${MEHR[bit(h&~HOCH[h])]}`;
  if(a===3)return `Drilling ${MEHR[bit(h)]}`;
  if(a===4)return `Straße bis ${EINZ[k-1]}`;
  if(a===5)return `Flush mit ${EINZ[bit(k)]}`;
  if(a===6)return `Full House, ${MEHR[bit(h)]} mit ${DAT[bit(k)]}`;
  if(a===7)return `Vierling ${MEHR[bit(h)]}`;
  return a===8?`Straight Flush bis ${EINZ[k-1]}`:'Royal Flush';
}

/* ---------- Ablauf ---------- */
// o: {n: Spieler mit dir (2 bis 6), frei: freies Spiel, tempo: Hände bis zur nächsten Blind-Stufe, start: Chips}
// Nur online: netz: true, w = erster Geber, max = so viele Hände dauert ein freies Spiel. Dann sitzt auf jedem Platz immer dieselbe Figur (typ 0 = der Fuchs, spielt ausgeglichen)
function create(o){
  const n=klemm(o.n|0,2,6), start=o.start||(o.frei?2000:1000);
  const typen=[1,2,3,4,5].map(t=>[zufall(),t]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]).slice(0,n-1);
  const g={v:1,n,frei:!!o.frei,tempo:o.tempo||8,start,typ:[0,...typen],stacks:Array(n).fill(start),geladen:Array(n).fill(start),raus:Array(n).fill(false),platz:Array(n).fill(0),
    btn:Math.floor(zufall()*n),bbP:-1,hand:0,stufe:0,st:Array.from({length:n},()=>({h:0,v:0,r:0,a:0,c:0,f:0})),verlauf:[start],vorher:null,phase:'ende',erg:null};
  if(o.netz)Object.assign(g,{netz:true,max:o.max||0,typ:[0,1,2,3,4,5].slice(0,n),btn:(o.w+n-1)%n,verlauf:null});
  naechste(g);
  return g;
}
const nach=(g,p,ok)=>{for(let i=1;i<=g.n;i++){const q=(p+i)%g.n;if(ok(q))return q}return -1};
const lebt=g=>q=>!g.raus[q];
const kleinerBlind=g=>BLINDS[Math.min(g.stufe,BLINDS.length-1)];
// Neue Hand austeilen
function naechste(g){
  if(g.phase!=='ende')return false;
  if(g.frei)for(let p=g.netz?0:1;p<g.n;p++)if(g.stacks[p]<g.start/10){g.geladen[p]+=g.start-g.stacks[p];g.stacks[p]=g.start}      // Computer laden selbst nach (online alle)
  const da=[];for(let p=0;p<g.n;p++){g.raus[p]=g.stacks[p]<=0;if(!g.raus[p])da.push(p)}
  if(da.length<2)return false;
  if(g.hand)g.vorher=rueckschau(g);
  g.hand++;g.stufe=g.frei?0:Math.floor((g.hand-1)/g.tempo);
  g.sb=kleinerBlind(g);g.bb=2*g.sb;
  // Der Knopf wandert. Zu zweit hat der Geber den kleinen Blind, und keiner zahlt zweimal hintereinander den großen
  if(da.length===2&&g.bbP>=0){const bb=nach(g,g.bbP,lebt(g));g.btn=da.find(p=>p!==bb)}else g.btn=nach(g,g.btn,lebt(g));
  const sb=da.length===2?g.btn:nach(g,g.btn,lebt(g)), bb=nach(g,sb,lebt(g));
  g.sbP=sb;g.bbP=bb;
  const d=Array.from({length:52},(_,i)=>i);for(let i=51;i>0;i--){const j=Math.floor(zufall()*(i+1));[d[i],d[j]]=[d[j],d[i]]}
  g.deck=d.map(karte);g.board=[];g.hands=Array.from({length:g.n},()=>[]);
  for(let r=0;r<2;r++){let p=g.btn;for(let i=0;i<da.length;i++){p=nach(g,p,lebt(g));g.hands[p].push(g.deck.pop())}}
  g.vor=g.stacks.slice();
  g.bets=Array(g.n).fill(0);g.total=Array(g.n).fill(0);g.fold=g.raus.slice();g.sah=Array(g.n).fill(-1);g.log=[];
  g.street=0;g.cur=g.bb;g.min=g.bb;g.offen=false;g.erg=null;g.zurueck=null;g.phase='setzen';
  da.forEach(p=>g.st[p].h++);
  lege(g,sb,Math.min(g.sb,g.stacks[sb]),'sb');lege(g,bb,Math.min(g.bb,g.stacks[bb]),'bb');
  g.turn=bb;rueck(g);
  return true;
}
const topf=g=>g.total.reduce((s,x)=>s+x,0);
function lege(g,p,z,act){
  g.log.push({p,s:g.street,act,z,to:g.bets[p]+z,cur:act==='sb'||act==='bb'?0:g.cur,topf:topf(g),all:z>0&&z===g.stacks[p]});
  g.stacks[p]-=z;g.bets[p]+=z;g.total[p]+=z;
}
const eigen=l=>l.act!=='sb'&&l.act!=='bb';                                  // Blinds zahlt man nicht freiwillig
// Kann außer p noch jemand setzen?
const andere=(g,p)=>g.stacks.some((s,q)=>q!==p&&!g.fold[q]&&s>0);
// So viel muss vor p liegen, um dabei zu bleiben. Sind alle anderen all-in, reicht der höchste Einsatz, der wirklich da ist
const soll=(g,p)=>andere(g,p)?g.cur:Math.max(...g.bets.map((b,q)=>q===p?0:b));
const muss=(g,p)=>!g.fold[p]&&g.stacks[p]>0&&(g.bets[p]<soll(g,p)||g.sah[p]<0&&andere(g,p));
// Wer ist als Nächster dran? Keiner mehr: Setzrunde vorbei. Nur noch einer übrig: Hand vorbei
function rueck(g){
  if(g.fold.filter(f=>!f).length===1){g.turn=-1;return abrechnen(g)}
  g.turn=nach(g,g.turn,p=>muss(g,p));
  if(g.turn<0){g.phase='karten';g.offen=g.fold.filter((f,p)=>!f&&g.stacks[p]>0).length<2}      // offen: keiner kann mehr setzen, alle decken auf
}
// Was darf der Spieler am Zug? call = so viel kostet Mitgehen (0 = Schieben geht), min/max = Erhöhen auf … (max 0 = geht nicht)
function legal(g,p=g.turn){
  const s=g.stacks[p], call=Math.min(Math.max(0,soll(g,p)-g.bets[p]),s), max=g.bets[p]+s;
  // Ein zu kleines All-in öffnet das Setzen nicht neu: Wer schon dran war, darf nur erhöhen, wenn seitdem mindestens eine volle Erhöhung dazukam
  const darf=andere(g,p)&&max>g.cur&&(g.sah[p]<0||g.cur-g.sah[p]>=g.min);
  return {call,min:darf?Math.min(max,g.cur+g.min):0,max:darf?max:0};
}
function apply(g,m){
  if(g.phase!=='setzen')return false;
  const p=g.turn, L=legal(g), st=g.st[p], vor=g.street===0, erst=vor&&!g.log.some(l=>l.p===p&&eigen(l));
  if(m.act==='fold'){lege(g,p,0,'fold');g.fold[p]=true;if(!vor&&L.call)st.f++}
  else if(m.act==='check'){if(L.call)return false;lege(g,p,0,'check')}
  else if(m.act==='call'){
    if(!L.call)return false;
    lege(g,p,L.call,'call');
    if(erst)st.v++;else if(!vor)st.c++;
  }else if(m.act==='raise'){
    const to=m.to;
    if(!L.max||!Number.isInteger(to)||to>L.max||to<L.min||to<L.max&&to%EINHEIT)return false;
    lege(g,p,to-g.bets[p],g.cur?'raise':'bet');
    if(to-g.cur>=g.min)g.min=to-g.cur;
    g.cur=to;
    if(erst){st.v++;st.r++}else if(!vor)st.a++;
  }else return false;
  g.sah[p]=g.cur;
  rueck(g);
  return true;
}
// Setzrunde ist vorbei: Einsätze einsammeln. Einsatz, bei dem keiner mitgegangen ist, kommt zurück
function einsammeln(g){
  const s=[...g.bets].sort((x,y)=>y-x), zu=s[0]-s[1];
  if(zu>0){const p=g.bets.indexOf(s[0]);g.stacks[p]+=zu;g.total[p]-=zu;g.zurueck={p,z:zu}}
  g.bets.fill(0);
}
// … dann nächste Karten oder Aufdecken
function weiter(g){
  if(g.phase!=='karten')return false;
  if(g.street===3){abrechnen(g);return true}
  einsammeln(g);
  g.street++;g.deck.pop();                                                  // wie im echten Spiel: eine Karte kommt verdeckt weg
  for(let i=g.street===1?3:1;i--;)g.board.push(g.deck.pop());
  g.cur=0;g.min=g.bb;g.sah.fill(-1);
  if(!g.offen){g.phase='setzen';g.turn=g.btn;rueck(g)}
  return true;
}
/* Topf und Nebentöpfe: Jede Einsatzhöhe eines Spielers, der noch dabei ist, bildet eine Schicht. Gleiche Mitspieler = ein Topf */
function toepfe(total,fold){
  const st=[...new Set(total.filter((t,p)=>!fold[p]&&t>0))].sort((a,b)=>a-b), out=[];let von=0;
  st.forEach((h,i)=>{
    const letzte=i===st.length-1, summe=total.reduce((s,t)=>s+Math.max(0,(letzte?t:Math.min(t,h))-von),0), wer=total.flatMap((t,p)=>!fold[p]&&t>=h?[p]:[]);
    out.push({summe,wer});von=h;
  });
  return out;
}
function abrechnen(g){
  einsammeln(g);
  const da=g.fold.flatMap((f,p)=>f?[]:[p]), auf=da.length>1, w=g.hands.map((h,p)=>auf&&!g.fold[p]?bewerten([...h,...g.board]):0);
  const gewinn=Array(g.n).fill(0), t=auf?toepfe(g.total,g.fold):[{summe:topf(g),wer:da}];
  for(const x of t){
    const best=Math.max(...x.wer.map(p=>w[p]));
    x.sieger=x.wer.filter(p=>w[p]===best);
    // gerecht teilen; bleibt ein Rest, geht er Chip für Chip an die Sieger links vom Geber
    const k=x.sieger.length, teil=Math.floor(x.summe/k/EINHEIT)*EINHEIT;let rest=x.summe-teil*k;
    const folge=[...x.sieger].sort((a,b)=>(a-g.btn-1+g.n)%g.n-(b-g.btn-1+g.n)%g.n);
    for(const p of folge){const e=Math.min(EINHEIT,rest);rest-=e;gewinn[p]+=teil+e}
  }
  g.gesamt=topf(g);
  gewinn.forEach((x,p)=>g.stacks[p]+=x);
  g.erg={toepfe:t,gewinn,auf,wert:w};
  // Ausgeschieden: Wer mit mehr Chips in die Hand ging, bekommt den besseren Platz
  const tot=g.stacks.flatMap((s,p)=>!g.raus[p]&&s<=0?[p]:[]), noch=g.stacks.filter(s=>s>0).length;
  tot.forEach(p=>g.platz[p]=noch+1+tot.filter(q=>g.vor[q]>g.vor[p]).length);
  if(!g.netz)g.verlauf.push(g.stacks[0]-g.geladen[0]+g.start);if(g.verlauf?.length>240)g.verlauf=g.verlauf.filter((x,i,a)=>i%2===0||i===a.length-1);
  g.turn=-1;g.phase='ende';
}
// Turnier entschieden? 1 = gewonnen, -1 = verloren, 0 = geht weiter
const stand=g=>g.frei||g.phase!=='ende'?0:g.stacks[0]<=0?-1:g.stacks.every((s,p)=>!p||s<=0)?1:0;
// Nachladen im freien Spiel (nur zwischen zwei Händen)
function laden(g){if(!g.frei||g.phase!=='ende'||g.stacks[0]>=g.start)return false;g.geladen[0]+=g.start-g.stacks[0];g.stacks[0]=g.start;return true}
// Eine fertige Hand zum Nachlesen: nur, was am Tisch wirklich zu sehen war (und deine eigenen Karten). Online stehen alle Karten da, zu = verdeckt geblieben, nie zeigen
const rueckschau=g=>({hand:g.hand,btn:g.btn,sb:g.sb,bb:g.bb,board:g.board.slice(),log:g.log.map(({p,s,act,z,to,all})=>({p,s,act,z,to,all})),hands:g.hands.map((h,p)=>!p||g.netz||g.erg.auf&&!g.fold[p]?h.slice():null),...(g.netz&&{zu:g.fold.map(f=>f||!g.erg.auf)}),gewinn:g.erg.gewinn.slice(),wert:g.erg.wert.slice(),gesamt:g.gesamt,zurueck:g.zurueck});
/* ---------- Online mit Freunden (online-runde.js) ---------- */
// Ist die ganze Partie entschieden? Turnier: nur einer hat noch Chips. Freies Spiel: alle Hände sind gespielt
const vorbei=g=>g.phase==='ende'&&(g.frei?g.hand>=g.max:g.stacks.filter(s=>s>0).length<2);
// Rangliste am Ende: [{p, platz, d: Gewinn oder Verlust}, …]
function rangliste(g){
  const d=g.stacks.map((s,p)=>s-g.geladen[p]);
  return d.map((x,p)=>({p,platz:g.frei?1+d.filter(y=>y>x).length:g.platz[p]||1,d:x})).sort((a,b)=>a.platz-b.platz||a.p-b.p);
}
// Derselbe Stand aus Sicht von Platz k (k wird 0). Alles mit Platznummern muss hier mitgedreht werden
function drehen(g,k,n){
  const r=l=>[...l.slice(k),...l.slice(0,k)], s=p=>p<0?p:(p-k+n)%n, viele=l=>l.map(s).sort((a,b)=>a-b), wer=x=>x&&{...x,p:s(x.p)}, dreh=(x,listen,plaetze)=>{const y={...x};for(const f of listen)y[f]=r(x[f]);for(const f of plaetze)y[f]=s(x[f]);return y};
  const h=x=>({...dreh(x,[],['btn']),log:x.log.map(wer),zurueck:wer(x.zurueck)});
  return {...h(dreh(g,['typ','stacks','geladen','raus','platz','st','vor','hands','bets','total','fold','sah'],['bbP','sbP','turn'])),
    erg:g.erg&&{...dreh(g.erg,['gewinn','wert'],[]),toepfe:g.erg.toepfe.map(t=>({...t,wer:viele(t.wer),sieger:viele(t.sieger)}))},
    vorher:g.vorher&&h(dreh(g.vorher,['hands','zu','gewinn','wert'],[]))};
}
// Gespeicherter Stand (auch aus einer Datei): passt alles zusammen? Sonst lieber neu anfangen
function pruef(g){
  try{
    if(!g||g.v!==1||!(g.n>=2&&g.n<=6)||!['setzen','karten','ende'].includes(g.phase)||!(g.street>=0&&g.street<4))return null;
    const zahl=x=>Array.isArray(x)&&x.length===g.n&&x.every(v=>Number.isFinite(v)&&v>=0);
    if(![g.stacks,g.bets,g.total,g.geladen,g.vor].every(zahl)||[g.hands,g.fold,g.raus,g.sah,g.typ,g.st,g.platz].some(x=>!Array.isArray(x)||x.length!==g.n))return null;
    if(!g.typ.every((t,p)=>p?t>=1&&t<=5:t===0)||!Array.isArray(g.log)||!Array.isArray(g.verlauf)||!g.verlauf.every(Number.isFinite)||![g.cur,g.min,g.sb,g.bb,g.hand,g.tempo,g.start,g.btn].every(Number.isFinite))return null;
    const k=[...g.deck,...g.board,...g.hands.flat()];
    if(new Set(k).size!==k.length||k.some(c=>!/^[SHDC]([2-9]|1[0-4])$/.test(c))||g.hands.some((h,p)=>h.length!==(g.raus[p]?0:2)))return null;
    if(g.phase==='setzen'&&(!(g.turn>=0&&g.turn<g.n)||g.fold[g.turn]))return null;
    if(g.phase==='ende'&&!g.erg)return null;
    const s=g.stacks.reduce((a,b)=>a+b,0)+(g.phase==='ende'?0:topf(g));
    return s===g.geladen.reduce((a,b)=>a+b,0)?g:null;
  }catch(e){return null}
}
// Was Spieler p sehen darf. Nur das bekommt der Computer
function sicht(g,p=g.turn){
  return {p,n:g.n,typ:g.typ[p],karten:g.hands[p].slice(),board:g.board.slice(),street:g.street,btn:g.btn,sb:g.sb,bb:g.bb,stacks:g.stacks.slice(),bets:g.bets.slice(),total:g.total.slice(),
    fold:g.fold.slice(),raus:g.raus.slice(),cur:g.cur,min:g.min,legal:legal(g,p),topf:topf(g),log:g.log.map(l=>({...l})),st:g.st.map(s=>({...s})),
    danach:g.fold.flatMap((f,q)=>q!==p&&!f&&g.stacks[q]>0&&g.sah[q]<0?[q]:[])};              // danach = wer in dieser Runde noch nicht dran war
}
/* ---------- Starthände ----------
   Alle 169 Arten von der besten zur schlechtesten (s = gleiche Farbe, o = verschieden, - = Paar), ausgezählt mit je 80.000 Zufallsspielen gegen eine und vier Hände */
const REIHE='AA-KK-QQ-JJ-TT-AKsAQsAKo99-AJsAQoATs88-KQsAJoA9sKJsATo77-A8sKTsKQoQJs66-A7sKJoQTsA9oA5sA6sJTsK9sA4sA3sKToA8oQJo55-A2sQ9sA7oJ9sK8sT9sQToK7s44-A5oA6oQ8sJToK6sA4oK9oJ8sK5sT8s98s33-K4sK3sA3oQ7sJ7sA2oT9oK2s97sQ9oK8o87sJ9oQ6sT7s22-Q5sK7oQ4s76sQ8oJ6s86sK6oT6sQ3sT8oJ5s96sQ2sJ8oK5o98oJ4s75s65sT5sJ3sK4oQ7o85sJ2sJ7o54s97o64s95sQ6oK3o87oT4sT7oT3sK2oQ5o74sT2s84sQ4o53s93s86o76o94sJ6o43sT6o92s63sQ3o83s96oJ5o65o73s52s82sJ4oQ2o42s75oJ3o62s85oT5oJ2o32s72s54o95oT4o64oT3o74o53oT2o84o94o93o63o43o73o92o83o52o82o42o62o72o32o';
const ZEICHEN='23456789TJQKA', RANG=new Float32Array(338);                  // Index: höhere*13+niedrigere (+169 bei gleicher Farbe) → 0 = beste, 1 = schlechteste Hand
{let k=0;for(let i=0;i<REIHE.length;i+=3){const h=ZEICHEN.indexOf(REIHE[i]),l=ZEICHEN.indexOf(REIHE[i+1]),s=REIHE[i+2],n=s==='-'?6:s==='s'?4:12;RANG[h*13+l+(s==='s'?169:0)]=(k+n/2)/1326;k+=n}}
const artNr=(c,d)=>{const x=c%13,y=d%13;return Math.max(x,y)*13+Math.min(x,y)+((c/13|0)===(d/13|0)?169:0)};
const rang=h=>RANG[artNr(nr(h[0]),nr(h[1]))];
// alle 1326 möglichen Handkarten
const C1=new Uint8Array(1326), C2=new Uint8Array(1326), HA=new Int32Array(1326), HB=new Int32Array(1326), VORNE=new Float32Array(1326);
{let i=0;for(let c=0;c<52;c++)for(let d=0;d<c;d++){C1[i]=c;C2[i]=d;HA[i]=KA[c]|KA[d];HB[i]=KB[c]|KB[d];VORNE[i++]=RANG[artNr(c,d)]}}
const wieviele=v=>v.raus.filter(x=>!x).length;                              // so viele sind noch im Spiel
const glatt=x=>1/(1+Math.exp(-x));
const wuerfel=n=>Math.floor(zufall()*n);

/* Wie stark ist jede mögliche Hand auf diesem Tisch? 0 = beste, 1 = schlechteste. Karten, denen nur noch eine fehlt, zählen etwas mehr */
function staerke(board,weg){
  const [ba,bb]=bits(board), l=[], w=new Float64Array(1326), out=new Float32Array(1326).fill(2);
  for(let i=0;i<1326;i++){if(weg[C1[i]]||weg[C2[i]])continue;w[i]=wert(ba|HA[i],bb|HB[i]);l.push(i)}
  l.sort((a,b)=>w[b]-w[a]);
  for(let k=0;k<l.length;){let e=k;while(e<l.length&&w[l[e]]===w[l[k]])e++;const r=(k+e)/2/l.length;for(;k<e;k++)out[l[k]]=r}
  if(board.length<5){
    const f=board.length===3?1:.6;
    for(const i of l){if(out[i]<.2)continue;const d=zieht(ba|HA[i],bb|HB[i],ba,bb);if(d)out[i]*=1-f*Math.min(.6,d*.055)}
  }
  return out;
}
// Karten, die eine Straße oder einen Flush fertig machen (ungefähr: Flush 9, offene Straße 8, Loch 4)
function zieht(a,b,ba,bb){
  let n=0;
  const w=a&8191,x=a>>13,y=b&8191,z=b>>13;
  if(ANZ[w]===4&&ANZ[ba&8191]<4||ANZ[x]===4&&ANZ[ba>>13]<4||ANZ[y]===4&&ANZ[bb&8191]<4||ANZ[z]===4&&ANZ[bb>>13]<4)n=9;
  const m=w|x|y|z, bm=(ba|ba>>13|bb|bb>>13)&8191;
  if(!STR[m])for(let r=0,k=1;r<13;r++,k<<=1)if(!(m&k)&&STR[m|k]&&!STR[bm|k])n+=n>=9?3:4;
  return n;
}
/* Welche Karten hat ein Gegner wohl? Aus dem, was er in dieser Hand gesetzt hat (und wie locker er bisher gespielt hat), bekommt jede mögliche Hand ein Gewicht */
function bereich(v,q,weg,st){
  const w=new Float32Array(1326), s=v.st[q], lock=klemm((s.v+3.4)/(s.h+12)/.285,.5,2), mut=klemm((s.r+1.9)/(s.h+12)/.16,.5,2.4), scharf=klemm((s.a+4)/(s.a+s.c+10)/.4,.6,1.6);
  for(let i=0;i<1326;i++)w[i]=weg[C1[i]]||weg[C2[i]]?0:1;
  let erh=0;const breit=[1,1,2,1.4][wieviele(v)]||1;                         // je weniger Spieler, desto mehr Hände werden gespielt
  for(const l of v.log){
    if(!eigen(l))continue;
    if(l.p!==q){if(!l.s&&l.act==='raise')erh++;continue}
    if(l.act==='fold')continue;
    if(!l.s){
      let bis=1,ab=0;const kurz=l.all&&l.to<=12*v.bb;
      if(l.act==='raise'){bis=(erh?erh>1?.045:.085:.24)*mut*breit;if(kurz)bis=Math.max(bis,.26);erh++}
      else if(l.act==='call'){bis=(erh?erh>1?.12:.32:.55)*lock*Math.sqrt(breit);ab=l.all?0:erh?.025:.09}
      else ab=.12;
      bis=Math.min(bis,.95);
      for(let i=0;i<1326;i++)if(w[i])w[i]*=.02+glatt((bis-VORNE[i])/(.03+bis*.1))*(ab?.25+.75*glatt((VORNE[i]-ab)/.02):1);
    }else{
      const t=st[l.s], preis=l.z/Math.max(1,l.topf);
      if(l.act==='bet'||l.act==='raise'){const g=(l.act==='bet'?.37:.2)*scharf/(1+preis*.25);for(let i=0;i<1326;i++)if(w[i])w[i]*=.17*scharf+glatt((g-t[i])/.06)}
      else if(l.act==='call'){const g=klemm(.78/(1+1.1*preis)*Math.sqrt(lock),.15,.85);for(let i=0;i<1326;i++)if(w[i])w[i]*=(.04+glatt((g-t[i])/.07))*(t[i]<.05?.6:1)}
      else for(let i=0;i<1326;i++)if(w[i])w[i]*=1-.5*glatt((.2-t[i])/.05);
    }
  }
  return w;
}
/* Rechnen: viele Male die Karten der Gegner (passend zu ihrem Setzen) und die restlichen Karten auslosen.
   → e: Gewinnchance, ev: was jeder mögliche Zug im Schnitt bringt (Passen = 0) */
function rechnen(v,ziele,N,blind){
  const ich=v.karten.map(nr), weg=new Uint8Array(52);[...ich,...v.board.map(nr)].forEach(c=>weg[c]=1);
  const st=[];for(let s=1;s<=v.street;s++)st[s]=staerke(v.board.slice(0,s+2),weg);
  const geg=[];
  for(let q=0;q<v.n;q++){
    if(q===v.p||v.fold[q])continue;
    const w=blind?Float32Array.from({length:1326},(_,i)=>weg[C1[i]]||weg[C2[i]]?0:1):bereich(v,q,weg,st), sum=new Float64Array(1326);let s=0;
    for(let i=0;i<1326;i++){s+=w[i];sum[i]=s}
    // Platz jeder Hand im Bereich des Gegners: 0 = seine beste
    const t=st[v.street]||VORNE, o=Array.from({length:1326},(_,i)=>i).filter(i=>w[i]>0).sort((a,b)=>t[a]-t[b]), pl=new Float32Array(1326);let k=0;
    for(const i of o){pl[i]=(k+w[i]/2)/s;k+=w[i]}
    const z=v.st[q];
    geg.push({q,sum,s,pl,hand:0,klebt:klemm((z.c+6)/(z.c+z.f+9)/.667,.7,1.3),hat:v.log.some(l=>l.p===q&&l.s===v.street&&(l.act==='bet'||l.act==='raise'))});
  }
  const [ba,bb]=bits(v.board), ha=KA[ich[0]]|KA[ich[1]], hb=KB[ich[0]]|KB[ich[1]], rest=5-v.board.length, mein=v.total[v.p], L=v.legal;
  // Topf, um den ich bei Einsatz T spielen kann (Nebentöpfe, die ich nicht erreichen kann, zählen nicht)
  const um=T=>v.total.reduce((s,t,q)=>s+(q===v.p?0:Math.min(t,T)),0)+mein;
  const T0=mein+L.call, topf0=um(T0), P=v.topf;
  const zug=ziele.map(to=>{
    const kosten=to-v.bets[v.p], T=mein+kosten, m=geg.filter(x=>v.stacks[x.q]>0).length||1;
    // geht = welcher Anteil seiner Hände macht weiter? Je teurer, desto weniger. Wer selbst gesetzt hat, lässt sich kaum noch vertreiben (Werte aus Testspielen)
    return {to,T,kosten,ev:0,alle:0,all:to===L.max,geht:geg.map(x=>{
      if(!v.stacks[x.q])return 1;                                            // schon all-in: bleibt immer dabei
      const zahlt=Math.min(T-v.total[x.q],v.stacks[x.q]), preis=zahlt/(P+kosten+zahlt);
      return klemm((x.hat?1-.5*preis:Math.pow(1-1.15*preis,1+.2*(m-1)))*x.klebt,.15,.97)})};
  });
  const seen=new Uint8Array(52);let sieg=0, zahl=0;
  for(let it=0;it<N;it++){
    seen.set(weg);let gut=true;
    for(const x of geg){
      let i=-1;
      for(let k=0;k<14;k++){const r=zufall()*x.s;let a=0,b=1325;while(a<b){const h=a+b>>1;if(x.sum[h]>r)b=h;else a=h+1}if(!seen[C1[a]]&&!seen[C2[a]]){i=a;break}}
      if(i<0){gut=false;break}
      x.hand=i;seen[C1[i]]=seen[C2[i]]=1;
    }
    if(!gut)continue;                                                        // passt nicht zusammen (gleiche Karte zweimal): diese Runde zählt nicht
    zahl++;
    let a=ba,b=bb;for(let k=0;k<rest;k++){let c;do c=wuerfel(52);while(seen[c]);seen[c]=1;a|=KA[c];b|=KB[c]}
    const w=wert(a|ha,b|hb);let best=0,gl=1;
    for(const x of geg){x.w=wert(a|HA[x.hand],b|HB[x.hand]);if(x.w>best){best=x.w}}
    if(best<w)sieg++;else if(best===w){for(const x of geg)if(x.w===w)gl++;sieg+=1/gl}
    for(const z of zug){
      let mit=0,top=0,g=1,haupt=mein,vorn=false;
      for(let j=0;j<geg.length;j++){
        const x=geg[j], q=x.q;
        if(x.pl[x.hand]<=z.geht[j]){mit++;haupt+=Math.min(z.T,v.total[q]+v.stacks[q]);if(x.pl[x.hand]<.13)vorn=true;if(x.w>top){top=x.w;g=1}else if(x.w===top)g++}
        else haupt+=Math.min(z.T,v.total[q]);
      }
      for(let q=0;q<v.n;q++)if(q!==v.p&&v.fold[q])haupt+=Math.min(z.T,v.total[q]);
      if(!mit){z.ev+=P;z.alle++;continue}
      const an=w>top?1:w===top?1/(g+1):0;
      z.ev+=an*(haupt+z.kosten)-z.kosten;
      if(!z.all&&v.street<3)z.ev+=an===1?.12*z.kosten:vorn?-.22*z.kosten:0;   // starke Gegner erhöhen später noch, gute eigene Hände verdienen später noch
    }
  }
  if(!zahl)return {e:.5,topf0,need:L.call?L.call/(topf0+L.call):0,zug:[]};
  const e=sieg/zahl;
  return {e,topf0,need:L.call?L.call/(topf0+L.call):0,zug:zug.map(z=>({act:'raise',to:z.to,ev:z.ev/zahl,alle:z.alle/zahl}))};
}
// Wie viel ist von der Gewinnchance übrig, wenn noch gesetzt wird? In guter Position mehr als vorne
function real(v){
  if(v.street===3||v.stacks[v.p]<=v.legal.call||!v.stacks.some((s,q)=>q!==v.p&&!v.fold[q]&&s>0))return 1;
  let hinten=0;for(let i=1;i<v.n;i++){const q=(v.p+i)%v.n;if(!v.fold[q]&&v.stacks[q]>0&&(q-v.btn-1+v.n)%v.n>(v.p-v.btn-1+v.n)%v.n)hinten++}
  return (hinten?.86:.96)-(v.street===0?.04:0);
}
const rund=(v,x)=>klemm(Math.round(x/EINHEIT)*EINHEIT,v.legal.min,v.legal.max);
/* Spielweisen: eng = wie viele Hände (1 = normal), mut = wie oft er setzt und erhöht, klebt = wie gern er mitgeht, bluff = wie oft er blufft */
const TYP=[null,{eng:.62,mut:.8,klebt:.8,bluff:.3},{eng:1.35,mut:1.5,klebt:1,bluff:1.2},{eng:1.45,mut:.5,klebt:1.4,bluff:.35},{eng:1.15,mut:1.15,klebt:.9,bluff:2.4},{eng:1,mut:1,klebt:1,bluff:1}];

const erhoehungen=v=>v.log.filter(l=>!l.s&&l.act==='raise');
const effektiv=v=>Math.min(v.stacks[v.p]+v.bets[v.p],Math.max(...v.stacks.map((s,q)=>q===v.p||v.fold[q]?0:s+v.bets[q])))/v.bb;
// Vor dem Flop: Mit wie viel Prozent der Hände eröffnet man, wenn noch k Spieler nach einem dran sind?
const OEFFNEN=[1,.62,.46,.31,.22,.17], SCHIEBEN=[1,.5,.36,.27,.21,.17];
function vorFlop(v,t,N,fest){
  const L=v.legal, r=rang(v.karten), e=erhoehungen(v), M=effektiv(v), k=v.danach.length, mit=v.log.filter(l=>!l.s&&l.act==='call').length, zu=x=>fest?0:(zufall()-.5)*x;
  const zwei=wieviele(v)===2, max=L.max, auf=x=>({act:'raise',to:x>=max*.45?max:rund(v,x)}), dabei={act:L.call?'call':'check'}, weg={act:L.call?'fold':'check'};
  const erg=(m,grund,x={})=>({...m,grund,rang:r,...x});
  if(!e.length){
    if(!L.call)return max&&r<.13*t.eng+zu(.04)?erg(auf(v.bb*(3+mit)),'wert'):erg(dabei,'umsonst');
    if(M<=11){const w=klemm(SCHIEBEN[Math.min(k,5)]*Math.pow(11/M,.45)*t.eng*(mit?.6:1),0,.95);return max&&r<w?erg({act:'raise',to:max},'kurz'):erg(weg,'schwach')}
    let w=OEFFNEN[Math.min(k,5)]*t.eng*(mit?.62:1)*(zwei?1.3:1);
    if(max&&r<w+zu(.05))return erg(auf(v.bb*(zwei?2.3:2.5)+mit*v.bb),r<.08?'stark':'position');
    if(k<=1&&L.call<=v.sb&&r<.72*Math.max(1,t.klebt))return erg(dabei,'billig');
    if(mit&&r<w*2.1&&L.call<=v.bb)return erg(dabei,'billig');
    return erg(weg,'schwach');
  }
  // Es wurde schon erhöht: gegen die wahrscheinlichen Hände rechnen
  const a=rechnen(v,[],N), h=v.karten.map(nr), paar=h[0]%13===h[1]%13, farbe=(h[0]/13|0)===(h[1]/13|0), tief=L.call<v.stacks[v.p]*.08;
  const R=real(v)-(paar||farbe?0:.05)+(tief&&(paar||farbe)?.1:0), viel=L.call>=v.stacks[v.p]*.4, letzte=e[e.length-1];
  const x={e:a.e,need:a.need}, eng=e.length>1?.028:.075*(k?1:1.15);
  const top=eng*Math.sqrt(t.mut*t.eng)*(wieviele(v)<4?1.5:1);
  if(max&&(r<top+zu(.015)||!fest&&e.length===1&&!viel&&farbe&&r>.2&&r<.45&&zufall()<.07*t.bluff))return a.e>a.need+.05||r>.2?erg(auf(letzte.to*(e.length>1?2.3:3)+mit*v.bb),'wert',x):erg(dabei,'wert',x);
  if(viel&&max&&a.e>a.need+.03&&a.e>.5)return erg({act:'raise',to:max},'wert',x);
  const brauch=a.need/R+(viel?.01:.035)/t.klebt-(t.klebt-1)*.05;
  return a.e>brauch+zu(.02)?erg(dabei,'preis',x):erg(weg,'teuer',x);
}
/* „Schwer“ und Karlos Rechnung: für jeden sinnvollen Zug ausrechnen, was er im Schnitt bringt */
function denke(v,t,N,fest){
  if(!v.street)return vorFlop(v,t,N,fest);
  const L=v.legal, P=v.topf, ziele=new Set();
  if(L.max){
    const basis=v.cur, nachCall=P+L.call;
    for(const f of basis?[.55,.9]:[.33,.6,1])ziele.add(rund(v,basis+nachCall*f));
    if(L.max<=basis+nachCall*1.6)ziele.add(L.max);
    for(const z of [...ziele])if(z>L.max*.72){ziele.delete(z);ziele.add(L.max)}
  }
  const a=rechnen(v,[...ziele],N), R=real(v), x={e:a.e,need:a.need};
  const ruhig=L.call?a.e*R*(a.topf0+L.call)-L.call:a.e*R*P;
  // Reserve gegen Selbstüberschätzung: Setzen muss sich spürbar lohnen; Spielweise verschiebt die Grenze
  const kand=[{act:L.call?'call':'check',ev:ruhig+(L.call?P*.05*(t.klebt-1)-P*.01:0),wahr:ruhig}];
  if(L.call)kand.push({act:'fold',ev:0,wahr:0});
  const ehrlich=t.bluff<=0&&a.e<.9/v.fold.filter(f=>!f).length;                             // „Bluffen: nie“: mit einer schwachen Hand wird gar nicht erst gesetzt
  for(const z of ehrlich?[]:a.zug){const luft=a.e<.45;kand.push({...z,wahr:z.ev,ev:z.ev*(luft?.86:1)-P*(.03-.05*(t.mut-1)-(luft?.035*(t.bluff-1):0))})}
  kand.sort((p,q)=>q.ev-p.ev);
  let m=kand[0];
  if(!fest){                                                                 // fast gleich gute Züge abwechseln, damit man ihn nicht durchschaut
    const nah=kand.filter(k=>k.ev>kand[0].ev-P*.045&&!(k.act==='fold'&&kand[0].act!=='fold'&&kand[0].ev>P*.02));let s=0;const g=nah.map(k=>s+=Math.exp((k.ev-kand[0].ev)/(P*.02)));const r=zufall()*s;m=nah[g.findIndex(y=>y>r)]||m;
  }
  const grund=m.act==='raise'?a.e>.55?'wert':zieher(v)>=8?'halb':'bluff':m.act==='check'?a.e>.6?'falle':'umsonst':m.act==='call'?'preis':'teuer';
  return {act:m.act,to:m.to,grund,...x,kand:kand.map(k=>({act:k.act,to:k.to,ev:k.wahr})),alle:m.alle};
}
const zieher=v=>v.street&&v.street<3?zieht(...bits([...v.karten,...v.board]),...bits(v.board)):0;

/* „Mittel“: Starthände und Position, danach Gewinnchance gegen ZUFÄLLIGE Hände und Topfchancen. Merkt also nicht, wenn ein großer Einsatz Stärke zeigt */
function mittel(v,t){
  const L=v.legal, P=v.topf, z=zufall();
  if(!v.street){
    const r=rang(v.karten)+(zufall()-.5)*.05, e=erhoehungen(v).length, k=Math.min(v.danach.length,5), M=effektiv(v), zwei=wieviele(v)===2?1.6:1, auf=x=>({act:'raise',to:x>=L.max*.6?L.max:rund(v,x)}), weg={act:L.call?'fold':'check'};
    if(!e){
      if(M<8)return L.max&&r<.2*zwei*t.eng*(k<3?1.5:1)?{act:'raise',to:L.max}:weg;
      if(L.max&&r<(L.call?[.4,.42,.33,.24,.18,.14][k]:.1)*zwei*t.eng*Math.sqrt(t.mut))return auf(v.bb*3);
      return r<.42*t.eng&&k<3||r<.3*t.eng?{act:L.call?'call':'check'}:weg;
    }
    const preis=L.call/(P+L.call), gross=L.call>v.stacks[v.p]*.3;
    if(L.max&&r<(e>1?.02:.045)*t.mut)return auf(v.cur*3);
    return r<(gross?.07:e>1?.09:.2)*zwei*Math.sqrt(t.eng)*t.klebt+(preis<.25?.13:0)?{act:'call'}:weg;
  }
  const a=rechnen(v,[],260,true), m=v.fold.filter(f=>!f).length-1, fair=1/(m+1), e=a.e+(zufall()-.5)*.06, ueber=(e-fair)/(1-fair);
  if(!L.call){
    if(L.max&&(ueber>.36/Math.sqrt(t.mut)&&z<.85||z<.1*t.bluff&&m<3))return {act:'raise',to:rund(v,P*(.45+zufall()*.3))};
    return {act:'check'};
  }
  if(L.max&&(ueber>.68/Math.pow(t.mut,.3)&&z<.8||z<.025*t.bluff))return {act:'raise',to:rund(v,v.cur+(P+L.call)*.7)};
  return e>a.need+(.09+.12*L.call/P)/t.klebt?{act:'call'}:{act:'fold'};
}
/* „Leicht“ macht typische Anfängerfehler: spielt zu viele Hände, geht mit jedem Paar mit, achtet nicht auf den Preis, setzt komische Beträge */
function leicht(v,t){
  const L=v.legal, P=v.topf, z=zufall(), klein=()=>({act:'raise',to:z<.5?L.min:rund(v,v.cur+P*.35)}), mit={act:L.call?'call':'check'}, weg={act:L.call?'fold':'check'};
  if(!v.street){
    const r=rang(v.karten)+(zufall()-.5)*.3, preis=L.call/v.bb, gross=L.call>v.stacks[v.p]*.35;
    if(L.max&&r<.05*t.mut)return {act:'raise',to:rund(v,v.cur*2+v.bb*wuerfel(3))};
    return r<(gross?.16:preis>1.1?.42:.62)*t.eng*Math.sqrt(t.klebt)?mit:weg;
  }
  const w=bewerten([...v.karten,...v.board]), b=v.board.length>4?bewerten(v.board):-1, a=artVon(w)-(b>=0?artVon(b):paarTisch(v.board)), zug=zieher(v), teuer=L.call/Math.max(1,v.stacks[v.p]);
  if(!L.call){
    if(L.max&&(a>1&&z<.75*t.mut||a===1&&z<.3*t.mut||a<1&&z<.07*t.bluff))return klein();
    return mit;
  }
  if(a>2)return L.max&&z<.45*t.mut?{act:'raise',to:zufall()<.25?L.max:rund(v,v.cur*2.2)}:mit;
  if(a===2)return L.max&&z<.2*t.mut?klein():mit;
  if(a===1)return z<(teuer>.5?.5:.85)*t.klebt?mit:weg;                        // „Ich habe doch ein Paar!“
  if(zug>=4)return z<.75*t.klebt?mit:weg;                                    // „Vielleicht kommt ja noch was“
  return z<.2*t.klebt*(teuer>.3?.4:1)?mit:weg;
}
const paarTisch=b=>{const s=new Set(b.map(c=>c.slice(1)));return s.size===b.length?0:b.length-s.size===1?1:2};

// Der Zug des Computers. v = sicht(g), stufe = 'leicht' | 'mittel' | 'schwer', bluff = wie oft geblufft wird (0 = nie, 1 = normal, 2,5 = oft)
function computer(v,stufe,bluff=1){
  const T=TYP[v.typ]||TYP[5], t={...T,bluff:T.bluff*bluff}, s=x=>1+(x-1)*.55;                              // auf „Schwer“ ist die Eigenart da, aber gemäßigt
  const m=stufe==='leicht'?leicht(v,t):stufe==='mittel'?mittel(v,t):denke(v,{eng:s(t.eng),mut:s(t.mut),klebt:s(t.klebt),bluff:s(T.bluff)*bluff},3000);
  return erlaubt(v,m);
}
// Notbremse: aus jedem Zug einen machen, den die Regeln erlauben
function erlaubt(v,m){
  const L=v.legal;
  if(m.act==='raise'&&L.max)return {act:'raise',to:klemm(m.to||L.min,L.min,L.max)};
  if(m.act==='fold')return {act:L.call?'fold':'check'};
  return {act:L.call?'call':'check'};
}
/* Für Karlo: Gewinnchance, bester Zug und warum. Er sieht auch nur, was du siehst */
function rat(v){
  const m=denke(v,TYP[5],4000,true), a=m.e==null?rechnen(v,[],3000):m;
  return {...erlaubt(v,m),grund:m.grund,e:a.e,need:a.need,rang:rang(v.karten),outs:zieher(v),kand:m.kand||null,call:v.legal.call,topf:v.topf};
}
/* Karlos Meinung zu deinem Zug: 'top' = genau so, 'ok' = geht auch, 'lasch' / 'teuer' / 'schade' / 'wild' = kleiner Fehler */
function meinung(v,r,m){
  const wie=m.act;
  if(wie===r.act&&(wie!=='raise'||m.to<=r.to*1.8||m.to<=v.cur+v.topf*1.2))return 'top';
  if(!r.kand){                                                               // vor dem Flop
    if(wie==='fold')return r.act==='raise'?'schade':r.act==='check'?'umsonst':r.e>r.need+.08?'schade':'ok';
    if(wie==='raise')return m.to>=v.legal.max&&v.legal.max>v.bb*14&&r.rang>.05?'wild':r.act==='fold'?(r.rang>.45?'wild':'ok'):'ok';
    if(wie==='call')return r.act==='fold'?(r.rang>.5||r.e<r.need-.02?'teuer':'ok'):r.act==='raise'&&r.rang<.06?'lasch':'ok';
    return r.act==='raise'&&r.rang<.07?'lasch':'ok';
  }
  const best=r.kand[0].ev, k=wie==='raise'?r.kand.filter(k=>k.act==='raise').sort((a,b)=>Math.abs(a.to-m.to)-Math.abs(b.to-m.to))[0]:r.kand.find(k=>k.act===wie);
  if(wie==='fold'&&!v.legal.call)return 'umsonst';
  if(!k)return 'ok';
  const minus=(best-k.ev)/v.topf;
  if(wie==='raise'&&m.to>k.to*2.2&&m.to>v.topf*1.5)return 'wild';
  if(minus<.1)return 'ok';
  return wie==='fold'?'schade':wie==='raise'?'wild':wie==='call'&&r.act==='fold'?'teuer':'lasch';
}
// Gewinnchance gegen n zufällige Hände (für Lektionen und Tests); hand2 = gegen genau diese Karten
function chance(karten,board=[],n=1,hand2=null,N=8000){
  const ich=karten.map(nr), weg=new Uint8Array(52), geg=(hand2||[]).map(h=>h.map(nr));[...ich,...board.map(nr),...geg.flat()].forEach(c=>weg[c]=1);
  const [ba,bb]=bits(board);let s=0;const seen=new Uint8Array(52), zieh=()=>{let c;do c=wuerfel(52);while(seen[c]);seen[c]=1;return c}, m=hand2?geg.length:n;
  for(let i=0;i<N;i++){
    seen.set(weg);const h=hand2?geg:Array.from({length:m},()=>[zieh(),zieh()]);let a=ba,b=bb;
    for(let k=board.length;k<5;k++){const c=zieh();a|=KA[c];b|=KB[c]}
    const w=wert(a|KA[ich[0]]|KA[ich[1]],b|KB[ich[0]]|KB[ich[1]]);let gl=1,vor=true;
    for(const [c,d] of h){const x=wert(a|KA[c]|KA[d],b|KB[c]|KB[d]);if(x>w){vor=false;break}if(x===w)gl++}
    if(vor)s+=1/gl;
  }
  return s/N;
}
// „Runde überspringen“: Die Computer spielen die Hand sofort zu Ende (jeder sieht dabei nur seine eigene Sicht)
function zuEnde(g,stufe,bluff){
  for(let i=0;i<500&&g.phase!=='ende';i++){
    if(g.phase==='karten')weiter(g);
    else if(g.turn===0)break;                                                // du bist noch dabei: nichts für dich entscheiden
    else apply(g,computer(sicht(g),stufe,bluff));
  }
  return g;
}
return {computer,rat,meinung,chance,zuEnde,rang,RANG,ZEICHEN,EINHEIT,BLINDS,ARTEN,EINZ,MEHR,create,naechste,apply,weiter,legal,topf,toepfe,stand,laden,vorbei,rangliste,drehen,pruef,sicht,rueckschau,wert,bits,bewerten,beste5,artVon,handName,nr,karte,saat};
})();
