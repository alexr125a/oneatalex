/* Watten – nur die Regeln und die Computer-Mitspieler, keine Anzeige (das macht watten.js).
   Karten wie beim Schafkopf: Farbe (e Eichel · g Gras · h Herz · s Schellen) + Wert (A Sau · K König · O Ober · U Unter · Z Zehn · 9 8 7).
   Spieler 0 = du, danach im Uhrzeigersinn 1 (links), 2 (gegenüber, dein Partner), 3 (rechts).
   Mannschaften: 0 = Spieler 0 und 2, 1 = Spieler 1 und 3.
   Eine Partie geht bis 11 Punkte und besteht aus vielen kurzen Runden mit je 5 Karten.
   Online (g.online ist nur dort gesetzt) heißt 0 am gemeinsamen Tisch nicht „du“, siehe drehen und das Ende von watten.js. */
const Watten=(()=>{
  const SUITS='eghs', RANKS='AKOUZ987', ZIEL=11, STARK='789ZUOKA';          // STARK: von schwach nach stark. Achtung: Die Zehn steht hier unter dem Unter
  const DECK=[...SUITS].flatMap(s=>[...RANKS].map(r=>s+r));
  const KRIT={hK:303,s7:302,e7:301}, isKrit=c=>c in KRIT;                     // Maxi, Belli, Spitz: immer die höchsten drei
  const team=p=>p%2, other=t=>1-t;

  /* ---------- Welche Karte ist wie stark? ----------
     Kritische ab 300 · Hauptschlag 200 · die übrigen Schläge („Blinde“) alle gleich 150 · Trumpf ab 100 · sonst nur der Wert.
     Ist der Hauptschlag selbst ein Kritischer (z. B. Schlag König und Trumpf Herz), gibt es in dieser Runde keinen. */
  function power(G,c){
    if(isKrit(c))return KRIT[c];
    if(c[1]===G.schlag)return c[0]===G.trumpf?200:150;
    return STARK.indexOf(c[1])+(c[0]===G.trumpf?100:0);
  }
  const strong=(G,c)=>power(G,c)>=100;
  // Schlägt c die bisher beste Karte? Gleich starke Blinde: nein, die zuerst gelegte bleibt vorne
  const beats=(G,c,best)=>{const a=power(G,c), b=power(G,best);return a>=100||b>=100?a>b:c[0]===best[0]&&a>b};
  const winner=(G,t)=>t.reduce((b,x)=>beats(G,x.c,b.c)?x:b);
  const haupt=G=>{const c=G.trumpf+G.schlag;return G.trumpf&&G.schlag&&!isKrit(c)?c:null};
  const blinde=G=>[...SUITS].map(s=>s+G.schlag).filter(c=>!isKrit(c)&&c!==haupt(G));

  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

  /* ---------- Ablauf ----------
     phase: 'schlag' (Vorhand nennt den Schlag) → 'trumpf' (Geber nennt den Trumpf) → evtl. 'gespannt' (Mannschaft mit 9/10 Punkten: mitspielen oder aufgeben?)
            → 'play' (Karte legen) ⇄ 'ask' (jemand hat erhöht: halten oder aufgeben?) → 'trick' (Stich liegt fertig da) → … → 'rund' (Runde vorbei) oder 'end' (Partie vorbei) */
  function deal(g){
    const d=shuffle([...DECK]);
    return Object.assign(g,{hands:[0,1,2,3].map(p=>d.slice(p*5,p*5+5)),lead:(g.dealer+1)%4,turn:(g.dealer+1)%4,phase:'schlag',schlag:null,trumpf:null,
      trick:[],tricks:0,won:[0,0],gelegt:[[],[],[],[]],leer:[false,false,false,false],stake:2,raised:null,ask:null,res:null});
  }
  const create=(dealer=Math.floor(Math.random()*4),score=[0,0])=>deal({dealer,score:[...score],runde:1,verlauf:[]});
  function nextRound(g){if(g.phase!=='rund')return false;g.dealer=(g.dealer+1)%4;g.runde++;deal(g);return true}

  const tight=(g,t)=>g.score[t]>=ZIEL-2;                                     // „gespannt“: eine normale Runde reicht schon zum Sieg
  const tense=g=>tight(g,0)!==tight(g,1)?(tight(g,0)?0:1):null;               // genau eine Mannschaft gespannt? Welche?
  function sayRank(g,r){if(g.phase!=='schlag'||!RANKS.includes(r))return false;g.schlag=r;g.turn=g.dealer;g.phase='trumpf';return true}
  // Online steht im Zug, wer antworten soll: an = so viele Plätze weiter. Gegen den Computer reicht {}, siehe answerer. null = nicht erlaubt
  const wem=(g,t,an)=>{const p=(g.turn+an)%4;return !g.online?{}:team(p)===t?{p}:null};
  function saySuit(g,s,an){
    if(g.phase!=='trumpf'||!SUITS.includes(s))return false;
    const t=tense(g), wer=t===null?{}:wem(g,t,an);if(!wer)return false;
    g.trumpf=s;g.turn=g.lead;g.phase='play';
    // Eine Seite gespannt: Die Runde zählt automatisch 3. Die gespannte Seite darf jetzt noch für 2 Punkte aussteigen
    if(t!==null){g.stake=3;g.phase='gespannt';g.ask={team:t,to:3,lose:2,...wer}}
    return true;
  }

  /* ---------- Erhöhen, halten, aufgeben ---------- */
  // Erhöhen darf man, wenn man dran ist. Nie zweimal hintereinander dieselbe Mannschaft, und nie, wenn jemand gespannt ist
  const canRaise=(g,p=g.turn)=>g.phase==='play'&&p===g.turn&&g.raised!==team(p)&&!tight(g,0)&&!tight(g,1);
  function raise(g,an){
    const t=other(team(g.turn)), wer=canRaise(g)&&wem(g,t,an);if(!wer)return false;
    g.ask={team:t,by:g.turn,to:g.stake+1,lose:g.stake,...wer};g.phase='ask';return true;
  }
  function answer(g,hold){
    if(g.phase!=='ask'&&g.phase!=='gespannt')return false;
    const a=g.ask;g.ask=null;
    if(!hold){score(g,other(a.team),a.lose,true);return true}
    if(g.phase==='ask'){g.stake=a.to;g.raised=team(a.by)}
    g.phase='play';return true;
  }
  // Wer antwortet auf eine Erhöhung? Bei deiner Mannschaft immer du, sonst der Nächste nach dem, der erhöht hat
  const answerer=g=>'p' in g.ask?g.ask.p:g.ask.team===0?0:g.phase==='ask'?(g.ask.by+1)%4:team(g.lead)===1?g.lead:g.dealer;
  function score(g,t,n,fold){
    g.score[t]+=n;g.res={t,n,fold};g.verlauf.push([t,n]);g.phase=g.score[t]>=ZIEL?'end':'rund';
  }

  /* ---------- Karten legen ----------
     Man darf immer alles legen, mit einer Ausnahme: Wird der Hauptschlag als allererste Karte der Runde ausgespielt, gilt „Trumpf oder Kritisch“.
     Dann muss jeder Trumpf oder einen Kritischen legen, wenn er kann. Sobald ein Kritischer liegt, ist die Pflicht vorbei. */
  const forced=g=>!g.tricks&&g.trick.length>0&&g.trick[0].c===haupt(g)&&!g.trick.some(x=>isKrit(x.c));
  const fits=(G,c)=>c[0]===G.trumpf||isKrit(c);
  function legal(g,p=g.turn){
    const h=g.hands[p], m=forced(g)?h.filter(c=>fits(g,c)):[];
    return m.length?m:[...h];
  }
  function play(g,c){
    if(g.phase!=='play'||!legal(g).includes(c))return false;
    const p=g.turn;
    if(forced(g)&&!fits(g,c))g.leer[p]=true;                                 // konnte nicht zugeben: Das merkt sich jeder am Tisch
    g.hands[p]=g.hands[p].filter(x=>x!==c);g.trick.push({p,c});g.gelegt[p].push(c);
    if(g.trick.length===4)g.phase='trick';else g.turn=(p+1)%4;
    return true;
  }
  function collect(g){                                                      // fertigen Stich einsammeln
    if(g.phase!=='trick')return null;
    const w=winner(g,g.trick), t=team(w.p);
    g.won[t]++;g.tricks++;g.trick=[];g.turn=w.p;g.phase='play';
    if(g.won[t]===3)score(g,t,g.stake,false);                               // 3 Stiche: Die restlichen Karten werden nicht mehr gespielt
    return w;
  }

  /* ---------- Was weiß Spieler p? Nur die eigene Hand und was schon offen auf dem Tisch lag ---------- */
  const unseen=(g,p)=>{const weg=new Set([...g.hands[p],...g.gelegt.flat()]);return DECK.filter(c=>!weg.has(c))};
  // Wie wahrscheinlich kann einer der Gegner, die in diesem Stich noch kommen, die Karte c schlagen?
  function risk(g,p,c,U=unseen(g,p)){
    let ok=1;
    for(let i=1,q=(p+1)%4;i<4-g.trick.length;i++,q=(q+1)%4){
      if(team(q)===team(p))continue;
      const b=U.filter(x=>beats(g,x,c)&&!(g.leer[q]&&fits(g,x))).length;
      for(let k=0;k<g.hands[q].length;k++)ok*=Math.max(0,(U.length-b-k)/(U.length-k));
    }
    return 1-ok;
  }

  /* ---------- Schlag und Trumpf wählen (Computer und Karlos Rat) ---------- */
  function pickSchlag(h){
    // Am besten ein Wert, den man mehrfach hat. Kritische zählen nicht mit, sie sind sowieso ganz oben
    const v=r=>{const n=h.filter(c=>c[1]===r&&!isKrit(c)).length;return n*10-STARK.indexOf(r)*.5};
    const r=[...RANKS].sort((a,b)=>v(b)-v(a))[0];
    return {r,n:h.filter(c=>c[1]===r&&!isKrit(c)).length};
  }
  function pickTrumpf(h,schlag){
    // Viele Karten einer Farbe sind gut, noch besser ist es, wenn der eigene Schlag dadurch zum Hauptschlag wird
    const v=s=>h.reduce((n,c)=>n+(isKrit(c)||c[0]!==s?0:c[1]===schlag?22:10+STARK.indexOf(c[1])),0);
    const s=[...SUITS].sort((a,b)=>v(b)-v(a))[0];
    return {s,haupt:h.includes(s+schlag)&&!isKrit(s+schlag),n:h.filter(c=>c[0]===s&&!isKrit(c)).length};
  }

  /* ---------- Guter Zug mit Begründung (Stufe „mittel“ und „Tipp“-Knopf) ---------- */
  function advise(g,p=g.turn){
    const L=legal(g,p).sort((a,b)=>power(g,a)-power(g,b)), low=L[0], top=L[L.length-1], t=team(p);
    if(L.length===1)return {card:low,why:g.hands[p].length>1?'only':'last'};
    const U=unseen(g,p), r=c=>risk(g,p,c,U);
    if(!g.trick.length){
      const H=haupt(g);
      if(!g.tricks&&L.includes(H))return {card:H,why:'haupt'};
      const sure=L.find(c=>r(c)<.2);
      if(sure)return {card:sure,why:'sure'};
      if(g.won[t]===2||g.won[1-t]===2||r(top)<.5)return {card:top,why:'strong'};
      return {card:low,why:'wait'};
    }
    const best=winner(g,g.trick), wins=L.filter(c=>beats(g,c,best.c)), last=g.trick.length===3, must=g.won[1-t]===2;
    if(team(best.p)===t){
      if(last)return {card:low,why:'partner'};
      const now=r(best.c), w=wins.find(c=>r(c)<now-.3);
      return w&&(must||now>.5)?{card:w,why:'help'}:{card:low,why:'partner'};
    }
    if(!wins.length)return {card:low,why:'lose'};
    if(last)return {card:wins[0],why:'cheap'};
    const w=wins.find(c=>r(c)<.35);
    if(w)return {card:w,why:'take'};
    return must||r(wins[wins.length-1])<.7?{card:wins[wins.length-1],why:'fight'}:{card:low,why:'save'};
  }
  // Grobe Gewinnchance der Runde aus Sicht von p, nur aus der eigenen Hand geschätzt (Zahlen aus vielen Proberunden ermittelt)
  function features(g,p){
    const U=unseen(g,p), t=team(p), b=g.trick.length?team(winner(g,g.trick).p)===t?1:-1:0;
    let s=0;for(const c of g.hands[p]){const n=U.filter(x=>power(g,x)>power(g,c)).length;s+=Math.pow(1-n/U.length,5)}
    return [1,s,g.won[t]===2?1:0,g.won[1-t]===2?1:0,g.won[t]-g.won[1-t],b,g.hands[p].length];
  }
  const W=[0,1.34,.09,-.07,.73,.87,-.29];
  const chance=(g,p)=>1/(1+Math.exp(-features(g,p).reduce((n,x,i)=>n+x*W[i],0)));

  /* ---------- Was ist ein Punktestand wert? ----------
     V(a,b) = Chance auf den Sieg der Partie bei a eigenen und b fremden Punkten, wenn jede Runde 50:50 ausgeht.
     Damit wissen die Computer, wann Erhöhen oder Aufgeben sich lohnt. */
  const tab={};
  function V(a,b){
    if(a>=ZIEL)return 1;if(b>=ZIEL)return 0;
    const k=a*20+b;if(k in tab)return tab[k];
    const m=(a>=ZIEL-2)!==(b>=ZIEL-2)?[[3,1]]:[[2,.6],[3,.3],[4,.1]];
    return tab[k]=m.reduce((n,[s,w])=>n+w*.5*(V(a+s,b)+V(a,b+s)),0);
  }
  const worth=(g,t,p,n)=>p*V(g.score[t]+n,g.score[1-t])+(1-p)*V(g.score[t],g.score[1-t]+n);
  const wantRaise=(g,p,ch,min)=>canRaise(g,p)&&ch>min&&worth(g,team(p),ch,g.stake+1)>worth(g,team(p),ch,g.stake);
  const wantHold=(g,t,ch)=>worth(g,t,ch,g.ask.to)>=V(g.score[t],g.score[1-t]+g.ask.lose);

  /* ---------- Stufe „schwer“ ----------
     Schummelt nicht: Unbekannte Karten werden zufällig verteilt (passend zu allem, was man am Tisch gesehen und gehört hat; 12 Karten bleiben im Stapel),
     dann wird die Runde im Kopf zu Ende gespielt. Das passiert viele Male, die im Schnitt beste Möglichkeit gewinnt. */
  function guess(g,p,U){
    for(let k=0;;k++){
      const rest=shuffle([...U]), hands=[[],[],[],[]];hands[p]=[...g.hands[p]];
      for(const q of [0,1,2,3].filter(q=>q!==p).sort((a,b)=>g.leer[b]-g.leer[a]))
        for(let i=0;hands[q].length<g.hands[q].length;)if(g.leer[q]&&fits(g,rest[i]))i++;else hands[q].push(...rest.splice(i,1));
      // Wer einen Schlag oder Trumpf ansagt, hat ihn meistens auch selbst. Unwahrscheinliche Verteilungen kommen deshalb seltener vor
      const hat=(q,f)=>q===p||hands[q].some(f)||g.gelegt[q].some(f);
      if(k<20&&(g.schlag&&!hat(g.lead,c=>c[1]===g.schlag&&!isKrit(c))||g.trumpf&&!hat(g.dealer,c=>c[0]===g.trumpf))&&Math.random()<.7)continue;
      return hands;
    }
  }
  // Runde im Kopf zu Ende spielen, mit einfachen schnellen Regeln. Ergebnis: Mannschaft, die gewinnt
  function rollout(g,hands,G,first){
    const pw={}, P=c=>pw[c]??(pw[c]=power(G,c)), H=haupt(G), won=[...g.won], hs=hands.map(h=>[...h]);
    let trick=g.trick.map(x=>({p:x.p,c:x.c})), turn=g.turn, n=g.tricks, f=first;
    if(g.phase==='schlag'||g.phase==='trumpf')turn=g.lead;
    for(;;){
      let best=null;
      for(const x of trick)if(!best||better(P,x.c,best.c))best=x;
      while(trick.length<4){
        let h=hs[turn], c=f;f=null;
        if(!c){
          if(!n&&trick.length&&trick[0].c===H&&best.c===H){const m=h.filter(x=>fits(G,x));if(m.length)h=m}
          let lo=null, hi=null, win=null;
          for(const x of h){
            if(lo===null||P(x)<P(lo))lo=x;if(hi===null||P(x)>P(hi))hi=x;
            if(best&&better(P,x,best.c)&&(win===null||P(x)<P(win)))win=x;
          }
          if(!best)c=!n&&h.includes(H)?H:hi;
          else{
            const left=3-trick.length, mine=best.p%2===turn%2;
            // Partner liegt vorne: nur eingreifen, wenn seine Karte schwach ist. Sonst so billig wie möglich stechen, vor Gegnern lieber etwas höher
            if(mine)c=left&&P(best.c)<100&&win&&P(win)>=100?win:lo;
            else c=win===null?lo:left&&P(win)<100&&P(hi)>=100?hi:win;
          }
        }
        hs[turn].splice(hs[turn].indexOf(c),1);
        const x={p:turn,c};trick.push(x);if(!best||better(P,c,best.c))best=x;
        turn=(turn+1)%4;
      }
      n++;trick=[];turn=best.p;
      if(++won[turn%2]===3)return turn%2;
    }
  }
  const better=(P,c,b)=>{const x=P(c), y=P(b);return x>=100||y>=100?x>y:c[0]===b[0]&&x>y};
  /* Alle Möglichkeiten vergleichen. Ergebnis: {best, p: Gewinnchance der Runde damit}. rounds = feste Anzahl statt Zeit (für Tests) */
  function think(g,p,opts,ms,rounds){
    const U=unseen(g,p), t=team(p), sum=opts.map(()=>0), stop=performance.now()+ms;let n=0;
    do{
      const hands=guess(g,p,U);
      opts.forEach((o,i)=>{
        const G=g.phase==='schlag'?{schlag:o,trumpf:pickTrumpf(hands[g.dealer],o).s}:g.phase==='trumpf'?{schlag:g.schlag,trumpf:o}:g;
        if(rollout(g,hands,G,g.phase==='play'?o:null)===t)sum[i]++;
      });
      n++;
    }while(rounds?n<rounds:performance.now()<stop);
    const m=Math.max(...sum);
    return {best:opts[sum.indexOf(m)],p:m/n,n};
  }

  /* ---------- Was macht ein Computer? ----------
     Ergebnis je nach Phase: {rank} · {suit} · {hold} · {raise:true} · {card} */
  const any=a=>a[Math.floor(Math.random()*a.length)];
  function computer(g,level,ms=200,rounds=0){
    const f=g.phase, hard=level==='schwer', easy=level==='leicht';
    const p=f==='ask'||f==='gespannt'?answerer(g):g.turn, h=g.hands[p];
    if(f==='schlag')return {rank:easy&&Math.random()<.6?any(RANKS):hard?think(g,p,[...RANKS],ms,rounds).best:pickSchlag(h).r};
    if(f==='trumpf')return {suit:easy&&Math.random()<.6?any(SUITS):hard?think(g,p,[...SUITS],ms,rounds).best:pickTrumpf(h,g.schlag).s};
    if(f==='ask'||f==='gespannt'){
      if(easy)return {hold:Math.random()<.65};
      const ch=hard?think(g,p,[null],ms,rounds).p:chance(g,p);
      return {hold:wantHold(g,team(p),f==='ask'?ch*.75:ch)};                // wer erhöht, hat meistens gute Karten, also etwas vorsichtiger rechnen
    }
    if(f!=='play')return null;
    if(easy)return canRaise(g)&&Math.random()<.06?{raise:true}:{card:Math.random()<.5?any(legal(g)):advise(g).card};
    if(!hard)return wantRaise(g,p,chance(g,p),.74)?{raise:true}:{card:advise(g).card};
    const l=legal(g);
    if(l.length<2&&!canRaise(g))return {card:l[0]};
    const r=think(g,p,l,ms,rounds);                                         // im Kopf läuft es immer etwas zu gut, deshalb die Chance vor dem Erhöhen dämpfen (hoch 1,5)
    return wantRaise(g,p,r.p**1.5,.66)?{raise:true}:{card:r.best};
  }
  // Einen Zug ausführen
  const act=(g,a)=>a.rank?sayRank(g,a.rank):a.suit?saySuit(g,a.suit,a.an):'hold' in a?answer(g,a.hold):a.raise?raise(g,a.an):play(g,a.card);

  /* ---------- Online: derselbe Stand, aber du auf Platz 0 ----------
     k = Platz, der nach vorne soll. Dreht sich der Tisch um eine ungerade Zahl, tauschen auch die Mannschaften 0 und 1 */
  function drehen(g,k){
    const s=p=>p==null?p:(p-k+4)%4, t=x=>x==null?x:(x+k)%2, rolle=l=>[...l.slice(k),...l.slice(0,k)], paar=l=>[l[t(0)],l[t(1)]];
    return {...g,dealer:s(g.dealer),lead:s(g.lead),turn:s(g.turn),hands:rolle(g.hands),gelegt:rolle(g.gelegt),leer:rolle(g.leer),
      trick:g.trick.map(x=>({...x,p:s(x.p)})),score:paar(g.score),won:paar(g.won),raised:t(g.raised),verlauf:g.verlauf.map(([x,n])=>[t(x),n]),
      ask:g.ask&&{...g.ask,team:t(g.ask.team),...'by' in g.ask&&{by:s(g.ask.by)},...'p' in g.ask&&{p:s(g.ask.p)}},res:g.res&&{...g.res,t:t(g.res.t)}};
  }
  return {SUITS,RANKS,ZIEL,DECK,KRIT,isKrit,team,power,strong,beats,winner,haupt,blinde,create,nextRound,tight,tense,sayRank,saySuit,canRaise,raise,answer,answerer,forced,legal,play,collect,
    pickSchlag,pickTrumpf,advise,chance,features,risk,V,wantRaise,wantHold,think,computer,act,drehen};
})();
