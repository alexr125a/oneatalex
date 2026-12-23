/* Durak – nur die Regeln und der Computer-Gegner. Hier wird nichts angezeigt (das macht durak.js).
   Eine Karte ist ein kurzer Text: Farbe + Wert, z. B. „H7“ = Herz 7, „S14“ = Pik Ass.
   Farben: S Pik · H Herz · D Karo · C Kreuz     Werte: 6–10, 11 Bube, 12 Dame, 13 König, 14 Ass
   Spieler 0 = du, Spieler 1 = Computer. Gespielt wird die einfache Grundversion zu zweit. */
const Durak=(()=>{
  const SUITS=['S','H','D','C'], suit=c=>c[0], rank=c=>+c.slice(1);

  // Schlägt Karte d die Karte a? Gleiche Farbe und höher – oder Trumpf gegen Nicht-Trumpf
  const beats=(d,a,trump)=>suit(d)===suit(a)?rank(d)>rank(a):suit(d)===trump;

  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

  /* Neues Spiel. deck[0] ist die unterste Karte = der offene Trumpf, gezogen wird von hinten.
     phase: 'attack' (Angreifer ist dran) · 'defend' (Verteidiger ist dran). taking = Verteidiger nimmt auf */
  function create(){
    const deck=shuffle(SUITS.flatMap(s=>[6,7,8,9,10,11,12,13,14].map(r=>s+r)));
    const g={deck,trumpCard:deck[0],trump:suit(deck[0]),hands:[[],[]],table:[],attacker:0,phase:'attack',taking:false,out:0,limit:6,over:false,loser:null};
    for(let i=0;i<6;i++)for(const p of [0,1])g.hands[p].push(deck.pop());
    // Wer den niedrigsten Trumpf hat, fängt an. Hat keiner einen, fängst du an.
    const low=g.hands.map(h=>Math.min(99,...h.filter(c=>suit(c)===g.trump).map(rank)));
    g.attacker=low[1]<low[0]?1:0;
    g.firstTrump=Math.min(...low)<99?g.trump+Math.min(...low):null;
    return g;
  }

  const defender=g=>1-g.attacker;
  const turn=g=>g.phase==='attack'?g.attacker:defender(g);
  const open=g=>g.table.find(t=>!t.d);                       // Karte, die noch geschlagen werden muss
  const tableRanks=g=>[...new Set(g.table.flatMap(t=>t.d?[rank(t.a),rank(t.d)]:[rank(t.a)]))].sort((a,b)=>a-b);
  const full=g=>g.table.length>=g.limit;                      // höchstens 6 – und nie mehr, als der Verteidiger Karten hatte

  // Welche Karten darf der Spieler, der dran ist, gerade legen?
  function legal(g){
    if(g.over)return [];
    const h=g.hands[turn(g)];
    if(g.phase==='defend')return h.filter(c=>beats(c,open(g).a,g.trump));
    if(!g.table.length)return [...h];
    if(full(g))return [];
    const r=tableRanks(g);return h.filter(c=>r.includes(rank(c)));
  }

  function play(g,c){
    if(!legal(g).includes(c))return false;
    const p=turn(g);
    if(g.phase==='attack'){
      if(!g.table.length)g.limit=Math.min(6,g.hands[defender(g)].length);
      g.table.push({a:c,d:null});
      if(!g.taking)g.phase='defend';                          // nimmt der andere schon auf, darf man einfach weiter nachlegen
    }else{open(g).d=c;g.phase='attack'}
    g.hands[p]=g.hands[p].filter(x=>x!==c);
    return true;
  }
  function take(g){
    if(g.over||g.phase!=='defend')return false;
    g.taking=true;g.phase='attack';return true;
  }
  const canDone=g=>!g.over&&g.phase==='attack'&&g.table.length>0;

  // Angreifer ist fertig: Karten weg oder zum Verteidiger, beide ziehen nach (Angreifer zuerst), Rollen wechseln evtl.
  function done(g){
    if(!canDone(g))return null;
    const cards=g.table.flatMap(t=>t.d?[t.a,t.d]:[t.a]), a=g.attacker, d=defender(g), took=g.taking;
    if(took)g.hands[d].push(...cards);else g.out+=cards.length;
    g.table=[];g.taking=false;
    for(const p of [a,d])while(g.hands[p].length<6&&g.deck.length)g.hands[p].push(g.deck.pop());
    if(!took)g.attacker=d;
    if(!g.deck.length&&g.hands.some(h=>!h.length)){
      g.over=true;
      g.loser=g.hands[0].length?0:g.hands[1].length?1:null;   // null = unentschieden
    }
    return took?'took':'beaten';
  }

  /* Guter Zug für den Spieler, der dran ist – für den Computer UND für deinen „Tipp“-Knopf.
     Schaut nur auf die eigenen Karten und den Tisch, nie in die Karten des anderen. why = Begründung */
  function advise(g){
    const cost=c=>rank(c)+(suit(c)===g.trump?20:0), l=legal(g).sort((a,b)=>cost(a)-cost(b)), c=l[0], isT=c&&suit(c)===g.trump;
    const early=g.deck.length>0;
    if(g.phase==='defend'){
      if(!c)return {act:'take',why:'none'};
      if(early&&isT&&rank(c)>=12&&suit(open(g).a)!==g.trump&&g.table.length<=2&&g.deck.length>6)return {act:'take',why:'saveTrump'};
      return {act:'play',card:c,why:isT?'mustTrump':'cheapest'};
    }
    if(!g.table.length)return {act:'play',card:c,why:isT?'onlyTrump':'lowest'};
    if(!c)return {act:'done',why:full(g)?'full':'nothing'};
    if(early&&(isT||rank(c)>=13))return {act:'done',why:'keep'};
    if(early&&g.taking&&rank(c)>=12)return {act:'done',why:'keep'};
    return {act:'play',card:c,why:g.taking?'giveMore':'pressure'};
  }
  // Zug des Computers. „leicht“ macht öfter mal einen unüberlegten (aber erlaubten) Zug
  function computer(g,level){
    if(level==='leicht'&&Math.random()<.35){
      const l=legal(g);
      if(g.phase==='defend'&&l.length)return {act:'play',card:l[Math.floor(Math.random()*l.length)]};
      if(g.phase==='attack'&&g.table.length)return {act:'done'};
      if(g.phase==='attack')return {act:'play',card:l[Math.floor(Math.random()*l.length)]};
    }
    return advise(g);
  }
  function apply(g,m){return m.act==='play'?play(g,m.card):m.act==='take'?take(g):done(g)}

  return {SUITS,suit,rank,beats,create,defender,turn,open,tableRanks,full,legal,play,take,done,canDone,advise,computer,apply};
})();
