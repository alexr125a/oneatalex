/* Schafkopf – nur die Regeln und die Computer-Mitspieler, keine Anzeige (das macht schafkopf.js).
   Karten: Farbe (e Eichel · g Gras · h Herz · s Schellen) + Wert (A Sau · Z Zehn · K König · O Ober · U Unter · 9 8 7).
   Spieler 0 = du, danach im Uhrzeigersinn 1 (links), 2 (gegenüber), 3 (rechts).
   Spielarten: {type:'sau', by, suit} Sauspiel · {type:'wenz', by} · {type:'solo', by, suit} */
const Schafkopf=(()=>{
  const SUITS='eghs', PTS={A:11,Z:10,K:4,O:3,U:2,9:0,8:0,7:0}, val=c=>PTS[c[1]];
  const DECK=[...SUITS].flatMap(s=>[...'AZKOU987'].map(r=>s+r));
  const RANG={sau:1,wenz:2,solo:3};                                       // welches Spiel sticht welches beim Ansagen

  const trumpSuit=G=>G.type==='solo'?G.suit:G.type==='wenz'?'':'h';
  const isTrump=(G,c)=>c[1]==='U'||c[1]==='O'&&G.type!=='wenz'||c[0]===trumpSuit(G);
  const suitOf=(G,c)=>isTrump(G,c)?'T':c[0];                              // „T“ = Trumpf zählt wie eine eigene Farbe
  // Stärke einer Karte: Trümpfe ab 100, sonst Reihenfolge innerhalb der Farbe
  function power(G,c){
    const plain=(G.type==='wenz'?'789OKZA':'789KZA').indexOf(c[1]);
    if(!isTrump(G,c))return plain;
    const s=3-SUITS.indexOf(c[0]);
    return c[1]==='O'&&G.type!=='wenz'?130+s:c[1]==='U'?120+s:100+plain;
  }
  const beats=(G,c,best)=>suitOf(G,c)===suitOf(G,best)?power(G,c)>power(G,best):isTrump(G,c);
  const winner=(G,t)=>t.reduce((b,x)=>beats(G,x.c,b.c)?x:b);

  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  /* phase: 'bid' (ansagen) → 'play' (Karte legen) → 'trick' (Stich liegt fertig da) → … → 'end', oder 'pass' (keiner spielt) */
  function create(dealer=Math.floor(Math.random()*4)){
    const d=shuffle([...DECK]), lead=(dealer+1)%4;
    return {hands:[0,1,2,3].map(p=>d.slice(p*8,p*8+8)),dealer,lead,turn:lead,phase:'bid',bids:[null,null,null,null],G:null,partner:null,
      trick:[],tricks:0,pts:[0,0,0,0],won:[0,0,0,0],played:[],leer:['','','',''],led:'',sought:false,sauOut:false};
  }

  /* ---------- Ansagen ---------- */
  // Auf welche Sauen darf man rufen? Man braucht eine Karte der Farbe (kein Ober/Unter), aber nicht die Sau selbst
  const TEST={type:'sau'};
  const callable=h=>[...'egs'].filter(s=>!h.includes(s+'A')&&h.some(c=>c[0]===s&&!isTrump(TEST,c)));
  const bestBid=g=>g.bids.reduce((b,x)=>x&&x.type&&(!b||RANG[x.type]>RANG[b.type])?x:b,null);
  const canBid=(g,type)=>RANG[type]>(bestBid(g)?RANG[bestBid(g).type]:0)&&(type!=='sau'||callable(g.hands[g.turn]).length>0);
  function bid(g,b){                                                     // b = null (weiter) oder {type, suit}
    if(g.phase!=='bid'||b&&(!canBid(g,b.type)||b.type==='sau'&&!callable(g.hands[g.turn]).includes(b.suit)))return false;
    g.bids[g.turn]=b?{...b,by:g.turn}:{};
    g.turn=(g.turn+1)%4;
    if(g.bids.every(x=>x)){
      const G=bestBid(g);
      if(!G){g.phase='pass';return true}
      g.G=G;g.phase='play';g.turn=g.lead;
      if(G.type==='sau')g.partner=g.hands.findIndex(h=>h.includes(G.suit+'A'));
    }
    return true;
  }

  /* ---------- Karten legen ---------- */
  const rufsau=g=>g.G.type==='sau'?g.G.suit+'A':null;
  function legal(g,p=g.turn){
    const h=g.hands[p], G=g.G, R=rufsau(g), holds=R&&h.includes(R)&&!g.sought;
    if(!g.trick.length){
      // Wer die Rufsau hat, darf ihre Farbe nur mit der Sau selbst anspielen – außer er hat mindestens 4 davon („davonlaufen“)
      if(holds&&h.filter(c=>suitOf(G,c)===G.suit).length<4)return h.filter(c=>suitOf(G,c)!==G.suit||c===R);
      return [...h];
    }
    const led=suitOf(G,g.trick[0].c), same=h.filter(c=>suitOf(G,c)===led);
    if(same.length)return holds&&led===G.suit?[R]:same;
    return holds&&h.length>1?h.filter(c=>c!==R):[...h];
  }
  // Warum geht diese Karte nicht? → Kürzel
  function whyNot(g,c,p=g.turn){
    const G=g.G, R=rufsau(g), h=g.hands[p];
    if(!g.trick.length)return 'davon';
    const led=suitOf(G,g.trick[0].c);
    if(led===G.suit&&h.includes(R)&&!g.sought)return 'gesucht';
    if(h.some(x=>suitOf(G,x)===led))return led==='T'?'trumpf':'farbe';
    return 'rufsau';
  }
  function play(g,c){
    if(g.phase!=='play'||!legal(g).includes(c))return false;
    const p=g.turn, led=g.trick.length?suitOf(g.G,g.trick[0].c):null;
    if(led&&suitOf(g.G,c)!==led&&g.leer)g.leer[p]+=led;                    // nicht bedient: Das merkt sich jeder am Tisch
    g.hands[p]=g.hands[p].filter(x=>x!==c);g.trick.push({p,c});g.played.push(c);
    if(c===rufsau(g))g.sauOut=true;
    if(g.trick.length===4)g.phase='trick';else g.turn=(p+1)%4;
    return true;
  }
  const trickPts=g=>g.trick.reduce((n,x)=>n+val(x.c),0);
  function collect(g){                                                   // fertigen Stich einsammeln
    if(g.phase!=='trick')return null;
    const w=winner(g.G,g.trick), led=suitOf(g.G,g.trick[0].c), n=trickPts(g);
    if(led===g.G.suit&&g.G.type==='sau')g.sought=true;
    if(led!=='T'&&!g.led.includes(led))g.led+=led;
    g.pts[w.p]+=n;g.won[w.p]++;g.tricks++;g.trick=[];g.turn=w.p;
    g.phase=g.tricks===8?'end':'play';
    return {p:w.p,c:w.c,n};
  }
  const team=(g,p)=>p===g.G.by||p===g.partner;                            // gehört p zur Spieler-Partei?
  function result(g){
    const s=[0,1,2,3].filter(p=>team(g,p)), pts=s.reduce((n,p)=>n+g.pts[p],0), won=s.reduce((n,p)=>n+g.won[p],0);
    return {players:s,pts,win:pts>=61,schneider:pts>=91||pts<=30,schwarz:won===8||won===0};
  }

  /* ---------- Was weiß Spieler p? ---------- */
  // true = Mitspieler, false = Gegner, null = noch unklar
  function friend(g,p,q){
    if(p===q)return true;
    if(g.G.type!=='sau')return p!==g.G.by&&q!==g.G.by;
    if(g.sauOut||p===g.partner)return team(g,p)===team(g,q);
    if(p!==g.G.by&&q===g.G.by)return false;
    return null;
  }
  // Gibt es noch eine Karte, die p nicht kennt und die „best“ schlägt?
  const higherOut=(g,p,best)=>DECK.some(c=>!g.played.includes(c)&&!g.hands[p].includes(c)&&beats(g.G,c,best));

  /* ---------- Ansagen der Computer (und Karlos Rat) ---------- */
  function bidAdvice(h,bold=false){                                      // bold = Computer trauen sich etwas mehr, als Karlo Anfängern rät
    const n=c=>h.includes(c)?1:0, U=h.filter(c=>c[1]==='U'), O=h.filter(c=>c[1]==='O'), A=h.filter(c=>c[1]==='A');
    // Solo: sehr viele und sehr hohe Trümpfe
    for(const s of SUITS){
      const T=h.filter(c=>isTrump({type:'solo',suit:s},c)), side=h.filter(c=>!isTrump({type:'solo',suit:s},c)), weak=side.filter(c=>c[1]!=='A').length;
      if(T.length>=6&&O.length+U.length>=4&&n('eO')+n('gO')>=1&&weak<=1&&O.length>=2)return {type:'solo',suit:s,why:'solo'};
    }
    // Wenz: Unter und Sauen
    if(U.length>=2&&(n('eU')||U.length>2)&&A.length+U.length>=5&&h.filter(c=>!'AUZ'.includes(c[1])).length<=2)return {type:'wenz',why:'wenz'};
    // Sauspiel: mindestens 5 Trümpfe, davon gute
    const T=h.filter(c=>isTrump(TEST,c)), high=O.length*1.2+U.length*.7+n('eO')*.8+n('gO')*.4, call=callable(h);
    if((T.length>=5&&O.length&&high+T.length>=6.7||bold&&(T.length>=5&&high>=1.4||T.length===4&&O.length>=2&&A.length))&&call.length){
      const len=s=>h.filter(c=>c[0]===s&&!isTrump(TEST,c)).length;
      return {type:'sau',suit:call.sort((a,b)=>len(a)-len(b))[0],why:'sau',trumps:T.length};
    }
    return {type:null,why:!call.length&&T.length>=5?'gesperrt':'schwach',trumps:T.length};
  }

  /* ---------- Guter Zug mit Begründung (Computer und „Tipp“-Knopf) ----------
     Schaut nur auf die eigene Hand, den Tisch und schon gespielte Karten – nie in fremde Blätter. */
  function advise(g,p=g.turn){
    const L=legal(g,p), G=g.G, T=c=>isTrump(G,c), mine=team(g,p);
    if(L.length===1)return {card:L[0],why:'only'};
    const cost=c=>val(c)*2+(T(c)?8+(power(G,c)-100)/2:power(G,c)/4), cheap=[...L].sort((a,b)=>cost(a)-cost(b)), strong=[...L].sort((a,b)=>power(G,b)-power(G,a));
    if(!g.trick.length){
      const tr=L.filter(T), top=strong.find(T), aces=L.filter(c=>c[1]==='A'&&!T(c)&&!g.led.includes(c[0])&&c!==rufsau(g));
      if(mine){
        const restTrump=DECK.some(c=>T(c)&&!g.played.includes(c)&&!g.hands[p].includes(c));
        if(top&&restTrump&&!higherOut(g,p,top))return {card:top,why:'topTrump'};
        if(G.type==='wenz'&&aces.length)return {card:aces[0],why:'ace'};
        if(tr.length&&restTrump&&(tr.length>2||p!==G.by&&G.type==='sau')){const m=tr.filter(c=>val(c)<10).sort((a,b)=>power(G,a)-power(G,b));if(m.length)return {card:p===G.by?m[Math.floor(m.length/2)]:m[m.length-1],why:'drawTrump'}}
      }else if(G.type==='sau'&&!g.sought){
        const s=cheap.find(c=>suitOf(G,c)===G.suit);if(s)return {card:s,why:'search'};
      }
      if(aces.length)return {card:aces[0],why:'ace'};
      return {card:cheap.find(c=>!T(c))||cheap[0],why:'low'};
    }
    const best=winner(G,g.trick), fr=friend(g,p,best.p), last=g.trick.length===3, n=trickPts(g), led=suitOf(G,g.trick[0].c);
    const wins=L.filter(c=>beats(G,c,best.c));
    if(fr===true&&(last||!higherOut(g,p,best.c))){
      const fat=[...L].sort((a,b)=>val(b)-val(a)||cost(a)-cost(b))[0];
      if(val(fat)>=4)return {card:fat,why:'smear'};
      return {card:cheap[0],why:'low'};
    }
    if(wins.length&&fr!==true){
      if(last){
        const w=wins.sort((a,b)=>(val(b)-(T(b)?(power(G,b)-100)/3:0))-(val(a)-(T(a)?(power(G,a)-100)/3:0)))[0];
        if(n+val(w)>=6||!T(w))return {card:w,why:'winLast'};
      }else if(led!=='T'){
        const a=wins.find(c=>c===led+'A');
        if(a&&!g.led.includes(led))return {card:a,why:'aceFollow'};
        const t=wins.filter(T).sort((a,b)=>cost(a)-cost(b));
        if(t.length&&n>=9)return {card:t.find(c=>val(c)>=10)&&g.trick.length===2&&!g.led.includes(led)?t.find(c=>val(c)>=10):t[0],why:'ruff'};
      }else{
        const w=wins.sort((a,b)=>power(G,a)-power(G,b)), sure=w.find(c=>!higherOut(g,p,c));
        if(n>=10&&sure)return {card:sure,why:'winBig'};
        if(n>=4){const m=w.find(c=>val(c)<10);if(m)return {card:m,why:'winTrump'}}
      }
    }
    return {card:cheap[0],why:fr===true?'unsure':'lowFollow'};
  }
  /* ---------- Stufe „schwer“ ----------
     Schummelt nicht: Unbekannte Karten werden zufällig auf die anderen verteilt (passend zu allem, was man am Tisch gesehen hat),
     dann wird die Runde im Kopf zu Ende gespielt. Das passiert viele Male, die im Schnitt beste Karte gewinnt. */
  function guess(g,p){
    const G=g.G, R=rufsau(g), rest=DECK.filter(c=>!g.played.includes(c)&&!g.hands[p].includes(c)), others=[0,1,2,3].filter(q=>q!==p);
    const can=(q,c)=>!g.leer[q].includes(suitOf(G,c))&&!(c===R&&q===G.by);
    for(let k=0;;k++){
      const hands=[[],[],[],[]], free=q=>g.hands[q].length-hands[q].length;hands[p]=[...g.hands[p]];
      const ok=shuffle([...rest]).map(c=>[c,others.filter(q=>k>30||can(q,c))]).sort((a,b)=>a[1].length-b[1].length).every(([c,l])=>{
        const slots=l.flatMap(q=>Array(free(q)).fill(q));if(!slots.length)return false;
        hands[slots[Math.floor(Math.random()*slots.length)]].push(c);return true});
      if(ok)return {...g,hands,partner:R&&rest.includes(R)?hands.findIndex(h=>h.includes(R)):g.partner};
    }
  }
  function think(g,ms){
    const l=legal(g), p=g.turn, good=advise(g).card;
    if(l.length<2||!g.leer)return good;
    const sum=l.map(c=>c===good?.01:0), stop=performance.now()+ms;
    do{
      const s=guess(g,p);
      l.forEach((c,i)=>{
        const n={...s,hands:s.hands.map(h=>[...h]),trick:[...s.trick],played:[...s.played],pts:[...s.pts],won:[...s.won],leer:null};
        play(n,c);
        while(n.phase!=='end')if(n.phase==='trick')collect(n);else play(n,advise(n).card);
        const r=result(n), me=team(n,p);sum[i]+=(me===r.win?1:0)+(me?r.pts:120-r.pts)/300;
      });
    }while(performance.now()<stop);
    return l[sum.indexOf(Math.max(...sum))];
  }
  function computer(g,level,ms=200){
    if(level==='schwer')return think(g,ms);
    if(level==='leicht'&&Math.random()<.5){const l=legal(g);return l[Math.floor(Math.random()*l.length)]}
    return advise(g).card;
  }

  /* ---------- Online mit Freunden: mehrere Runden an einem Tisch (Anzeige: onlineRunde in schafkopf.js) ----------
     g bekommt dazu: runden (so viele werden gespielt), runde (welche läuft, ab 1), konto (Punkte pro Platz, zusammen immer 0).
     Sagen alle „Weiter“, gibt der Nächste, und die Runde zählt nicht */
  const tisch=(runden,dealer,runde=1,konto=[0,0,0,0])=>({...create(dealer),runden,runde,konto});
  const vorbei=g=>g.phase==='end'&&g.runde>=g.runden;                    // letzte Runde fertig
  const wartet=g=>['trick','pass','end'].includes(g.phase)&&!vorbei(g);  // es geht weiter, ohne dass jemand etwas entscheidet
  // Punkte der fertigen Runde: Sauspiel 1 für jeden, wer allein spielt 3 (von jedem Gegner 1)
  function punkte(g){const r=result(g), s=r.win?1:-1;return [0,1,2,3].map(p=>r.players.includes(p)?s*(g.G.type==='sau'?1:3):-s)}
  function weiter(g){
    if(g.phase==='trick'){collect(g);if(g.phase==='end'){const n=punkte(g);g.konto=g.konto.map((x,p)=>x+n[p])}}
    else if(wartet(g))Object.assign(g,tisch(g.runden,(g.dealer+1)%4,g.runde+(g.phase==='end'?1:0),g.konto));
  }
  // Zug: {c:Karte} oder {b:Ansage} (null = Weiter). Kommt vielleicht von einem anderen Handy, deshalb genau prüfen
  const zug=(g,m)=>m.c?play(g,m.c):bid(g,m.b&&(m.b.type==='wenz'?{type:'wenz'}:[...SUITS].includes(m.b.suit)?m.b:{}));
  // Nur das, was Platz p wissen darf: fremde Karten sind leer, der Partner steht erst fest, wenn die Rufsau liegt
  const sicht=(g,p)=>({...g,hands:g.hands.map((h,q)=>q===p?h:h.map(()=>'')),partner:g.sauOut||g.partner===p?g.partner:null});
  const ansage=(g,p)=>{const a=bidAdvice(g.hands[p],true);return a.type&&canBid(g,a.type)?{type:a.type,suit:a.suit}:null};
  // Derselbe Stand aus Sicht von Platz k
  function drehen(g,k){
    const s=p=>p==null||p<0?p:(p-k+4)%4, l=a=>[...a.slice(k),...a.slice(0,k)], by=b=>b&&b.type?{...b,by:s(b.by)}:b;
    return {...g,hands:l(g.hands),dealer:s(g.dealer),lead:s(g.lead),turn:s(g.turn),bids:l(g.bids).map(by),G:by(g.G),partner:s(g.partner),
      trick:g.trick.map(x=>({...x,p:s(x.p)})),pts:l(g.pts),won:l(g.won),leer:l(g.leer),konto:l(g.konto)};
  }
  return {tisch,vorbei,wartet,punkte,weiter,zug,sicht,ansage,drehen,SUITS,DECK,PTS,RANG,val,isTrump,suitOf,power,beats,winner,create,callable,canBid,bestBid,bid,legal,whyNot,play,collect,trickPts,team,result,friend,rufsau,bidAdvice,advise,computer};
})();
