/* Durak – nur die Regeln und die Computer-Gegner. Hier wird nichts angezeigt (das macht durak.js).
   Eine Karte ist ein kurzer Text: Farbe + Wert, z. B. „H7“ = Herz 7, „S14“ = Pik Ass.
   Farben: S Pik · H Herz · D Karo · C Kreuz     Werte: 6–10, 11 Bube, 12 Dame, 13 König, 14 Ass
   Spieler 0 = du, 1 bis 3 = Computer. Gespielt wird im Uhrzeigersinn: 0 → 1 → 2 → 3 → 0.

   Regelwerk R (einstellbar): n = Spieler (2–4) · wer = 'alle' oder 'nachbarn' (wer darf angreifen und nachlegen?)
     · schieben = Angriff weitergeben erlaubt · erst5 = in der ersten Runde höchstens 5 Angriffe */
const Durak=(()=>{
  const SUITS=['S','H','D','C'], suit=c=>c[0], rank=c=>+c.slice(1);
  const REGELN={n:2,wer:'alle',schieben:false,erst5:false};
  const ALL=SUITS.flatMap(s=>[6,7,8,9,10,11,12,13,14].map(r=>s+r));

  // Schlägt Karte d die Karte a? Gleiche Farbe und höher – oder Trumpf gegen Nicht-Trumpf
  const beats=(d,a,trump)=>suit(d)===suit(a)?rank(d)>rank(a):suit(d)===trump;

  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

  /* Neues Spiel. deck[0] ist die unterste Karte = der offene Trumpf, gezogen wird von hinten.
     phase: 'attack' (jemand greift an oder legt nach) · 'defend' (Verteidiger ist dran) · 'ende' (Runde vorbei, Tisch abräumen mit raeum)
     attacker = Hauptangreifer · def = Verteidiger · dran = wer gerade handelt · fertig = wer nicht mehr nachlegen will
     table: a = Angriffskarte von Spieler ap, d = Abwehrkarte. taking = Verteidiger nimmt auf
     gone = Karten, die aus dem Spiel sind · known = Karten, von denen jeder weiß, wer sie hat (z. B. aufgenommen) */
  function create(regeln){
    const R={...REGELN,...regeln}, deck=shuffle([...ALL]), alle=[...Array(R.n).keys()];
    const g={R,deck,trumpCard:deck[0],trump:suit(deck[0]),hands:alle.map(()=>[]),table:[],attacker:0,def:1,dran:0,fertig:[],phase:'attack',taking:false,out:0,runde:0,gone:[],known:alle.map(()=>[]),limit:6,over:false,loser:null};
    for(let i=0;i<6;i++)for(const p of alle)g.hands[p].push(deck.pop());
    // Wer den niedrigsten Trumpf hat, fängt an. Hat keiner einen, fängst du an.
    const low=g.hands.map(h=>Math.min(99,...h.filter(c=>suit(c)===g.trump).map(rank))), min=Math.min(...low);
    g.firstTrump=min<99?g.trump+min:null;
    beginne(g,min<99?low.indexOf(min):0);
    return g;
  }
  // Spielstand von früher (nur zu zweit, ohne Regelwerk) weiterspielen können
  function alt(g){
    if(g&&!g.R)Object.assign(g,{R:{...REGELN},def:1-g.attacker,dran:g.phase==='attack'?g.attacker:1-g.attacker,fertig:[],runde:1,gone:g.gone||[],known:g.known||[[],[]]});
    return g;
  }

  /* ---------- Reihenfolge am Tisch ---------- */
  const raus=(g,p)=>!g.deck.length&&!g.hands[p].length;       // keine Karten mehr und nichts nachzuziehen
  function nach(g,p){let q=p;do q=(q+1)%g.R.n;while(q!==p&&raus(g,q));return q}      // der Nächste, der noch mitspielt
  function vor(g,p){let q=p;do q=(q+g.R.n-1)%g.R.n;while(q!==p&&raus(g,q));return q}
  function beginne(g,p){g.attacker=g.dran=p;g.def=nach(g,p);g.phase='attack';g.fertig=[];g.taking=false}
  // Wer darf in dieser Runde Karten dazulegen? Hauptangreifer zuerst, dann reihum
  function werfer(g){
    const l=[];for(let i=0;i<g.R.n;i++){const p=(g.attacker+i)%g.R.n;if(p!==g.def&&!raus(g,p))l.push(p)}
    if(g.R.wer==='alle')return l;
    const nb=[vor(g,g.def),nach(g,g.def)];return l.filter(p=>nb.includes(p));
  }

  const defender=g=>g.def;
  const turn=g=>g.over||g.phase==='ende'?-1:g.dran;
  const open=g=>g.table.find(t=>!t.d);                       // Karte, die noch geschlagen werden muss
  const tableRanks=g=>[...new Set(g.table.flatMap(t=>t.d?[rank(t.a),rank(t.d)]:[rank(t.a)]))].sort((a,b)=>a-b);
  const most=g=>g.R.erst5&&!g.runde?5:6;                      // so viele Angriffe sind höchstens erlaubt …
  const full=g=>g.table.length>=g.limit;                      // … und nie mehr, als der Verteidiger Karten hatte

  // Welche Karten darf Spieler p gerade legen?
  function darf(g,p){
    const h=g.hands[p];
    if(g.phase==='defend')return p===g.def?h.filter(c=>g.table.some(t=>!t.d&&beats(c,t.a,g.trump))):[];
    if(!g.table.length)return p===g.attacker?[...h]:[];
    if(full(g))return [];
    const r=tableRanks(g);return h.filter(c=>r.includes(rank(c)));
  }
  const legal=g=>turn(g)<0?[]:darf(g,g.dran);
  /* Schieben: Mit einer Karte vom gleichen Wert den Angriff an den Nächsten weitergeben.
     Nur solange noch nichts abgewehrt ist und der Nächste genug Karten auf der Hand hat */
  function schiebbar(g){
    if(!g.R.schieben||g.over||g.phase!=='defend'||g.table.some(t=>t.d))return [];
    const n=g.table.length+1, z=nach(g,g.def);
    if(z===g.def||n>most(g)||g.hands[z].length<n)return [];
    return g.hands[g.def].filter(c=>rank(c)===rank(g.table[0].a));
  }

  // Nach einer Karte oder einem „Fertig“: Wer darf jetzt nachlegen? Niemand mehr → Runde vorbei
  function weiter(g){
    g.phase='attack';
    for(const p of werfer(g)){
      if(g.fertig.includes(p))continue;
      if(g.R.n>2&&!darf(g,p).length)continue;                 // in der Runde wird übersprungen, wer nichts Passendes hat
      g.dran=p;return;
    }
    g.phase='ende';
  }
  function weg(g,p,c){g.hands[p]=g.hands[p].filter(x=>x!==c);if(g.known)g.known[p]=g.known[p].filter(x=>x!==c)}

  function play(g,c){
    if(!legal(g).includes(c))return false;
    const p=g.dran;
    if(g.phase==='attack'){
      if(!g.table.length)g.limit=Math.min(most(g),g.hands[g.def].length);
      g.table.push({a:c,d:null,ap:p});weg(g,p,c);
      if(g.taking)weiter(g);else{g.phase='defend';g.dran=g.def}   // nimmt der andere schon auf, darf man einfach weiter nachlegen
    }else{
      g.table.find(t=>!t.d&&beats(c,t.a,g.trump)).d=c;weg(g,p,c);
      if(!open(g)){g.fertig=[];weiter(g)}                      // neue Werte auf dem Tisch: alle dürfen wieder
    }
    return true;
  }
  function schieb(g,c){
    if(!schiebbar(g).includes(c))return false;
    const p=g.def;
    g.table.push({a:c,d:null,ap:p});weg(g,p,c);
    g.attacker=p;g.def=g.dran=nach(g,p);g.limit=Math.min(most(g),g.hands[g.def].length);
    return true;
  }
  function take(g){
    if(g.over||g.phase!=='defend')return false;
    g.taking=true;g.fertig=[];weiter(g);return true;
  }
  const canDone=g=>!g.over&&g.phase==='attack'&&g.table.length>0;
  function done(g){                                            // „Ich lege nicht mehr nach“
    if(!canDone(g))return false;
    g.fertig.push(g.dran);weiter(g);return true;
  }

  /* Runde vorbei: Karten weg oder zum Verteidiger, alle ziehen nach (Angreifer zuerst, Verteidiger zuletzt), dann greift der Nächste an.
     g.zog = wer wie viele Karten gezogen hat, für die Animation */
  function raeum(g){
    if(g.over||g.phase!=='ende')return null;
    const cards=g.table.flatMap(t=>t.d?[t.a,t.d]:[t.a]), d=g.def, took=g.taking, folge=[];
    if(took){g.hands[d].push(...cards);if(g.known)g.known[d].push(...cards)}else{g.out+=cards.length;if(g.gone)g.gone.push(...cards)}
    for(let i=0;i<g.R.n;i++){const p=(g.attacker+i)%g.R.n;if(p!==d)folge.push(p)}
    folge.push(d);g.table=[];g.zog=[];g.runde++;
    for(const p of folge){
      let k=0;
      while(g.hands[p].length<6&&g.deck.length){const c=g.deck.pop();g.hands[p].push(c);k++;if(!g.deck.length&&g.known)g.known[p].push(c)}   // die letzte Karte ist der offene Trumpf
      if(k)g.zog.push([p,k]);
    }
    const da=g.hands.map((h,p)=>p).filter(p=>!raus(g,p));
    if(da.length<2){g.over=true;g.loser=da.length?da[0]:null}  // null = unentschieden
    else beginne(g,took||raus(g,d)?nach(g,d):d);
    return took?'took':'beaten';
  }

  /* Guter Zug für den Spieler, der dran ist – für den Computer UND für deinen „Tipp“-Knopf.
     Schaut nur auf die eigenen Karten und den Tisch, nie in die Karten der anderen. why = Begründung */
  function advise(g){
    if(g.phase==='ende')return {act:'raeum'};
    const T=c=>suit(c)===g.trump, cost=c=>rank(c)+(T(c)?20:0), billig=(a,b)=>cost(a)-cost(b);
    const early=g.deck.length>0;
    if(g.phase==='defend'){
      // Für jede offene Karte die billigste Antwort suchen. Fehlt eine, wird aufgenommen
      const h=[...g.hands[g.dran]].sort(billig), plan=[];
      for(const t of g.table.filter(t=>!t.d)){const i=h.findIndex(c=>beats(c,t.a,g.trump));if(i<0){plan.length=0;break}plan.push(h.splice(i,1)[0])}
      const c=plan[0], s=schiebbar(g).sort(billig)[0];
      if(s&&(!T(s)||!c))return {act:'schieb',card:s,why:'schieb'};
      if(!c)return {act:'take',why:'none'};
      if(early&&T(c)&&rank(c)>=12&&!T(open(g).a)&&g.table.length<=2&&g.deck.length>6)return {act:'take',why:'saveTrump'};
      return {act:'play',card:c,why:T(c)?'mustTrump':'cheapest'};
    }
    const l=legal(g).sort(billig), c=l[0], isT=c&&T(c);
    if(!g.table.length)return {act:'play',card:c,why:isT?'onlyTrump':'lowest'};
    if(!c)return {act:'done',why:full(g)?'full':'nothing'};
    if(early&&(isT||rank(c)>=13))return {act:'done',why:'keep'};
    if(early&&g.taking&&rank(c)>=12)return {act:'done',why:'keep'};
    return {act:'play',card:c,why:g.taking?'giveMore':'pressure'};
  }
  /* ---------- Stufe „schwer“ ----------
     Der Computer schummelt nicht: Er merkt sich nur, was jeder am Tisch sehen konnte. Die unbekannten Karten verteilt er
     zufällig, spielt die Runde im Kopf viele Male zu Ende und nimmt den Zug, der am häufigsten gut ausgeht.
     Zu zweit kann er sich bei leerem Stapel deine Karten ausrechnen (alles, was noch fehlt) und rechnet genau durch. */
  const moves=g=>g.phase==='ende'?[{act:'raeum'}]:[...legal(g).map(card=>({act:'play',card})),...schiebbar(g).map(card=>({act:'schieb',card})),...(g.phase==='defend'?[{act:'take'}]:canDone(g)?[{act:'done'}]:[])];
  const copy=g=>({...g,deck:[...g.deck],hands:g.hands.map(h=>[...h]),table:g.table.map(t=>({...t})),fertig:[...g.fertig],gone:null,known:null});
  function guess(g,p){                                         // eine mögliche Verteilung der unbekannten Karten
    const andere=g.hands.map((h,i)=>i).filter(i=>i!==p);
    const seen=new Set([...g.hands[p],...g.gone,...andere.flatMap(o=>g.known[o]),...g.table.flatMap(t=>[t.a,t.d]),...(g.deck.length?[g.trumpCard]:[])]);
    const rest=shuffle(ALL.filter(c=>!seen.has(c))), s=copy(g);
    for(const o of andere)s.hands[o]=[...g.known[o],...rest.splice(0,g.hands[o].length-g.known[o].length)];
    s.deck=g.deck.length?[g.trumpCard,...rest]:[];
    return s;
  }
  const value=(g,p)=>g.loser===null?.5:g.loser===p?0:1;
  function solve(g,p,stop,memo){                               // Ende genau durchrechnen: 1 gewonnen, 0.5 unentschieden, 0 verloren
    if(g.over)return value(g,p);
    if(g.phase==='ende'){const n=copy(g);raeum(n);return solve(n,p,stop,memo)}
    if(performance.now()>stop)throw solve;
    const k=g.hands.map(h=>[...h].sort().join('')).join('|')+g.table.map(t=>t.a+t.d).join()+g.phase+g.attacker+g.dran+g.taking+g.limit;
    if(memo.has(k))return memo.get(k);
    const mine=g.dran===p;let v=mine?0:1;
    for(const m of moves(g)){
      const n=copy(g);apply(n,m);const r=solve(n,p,stop,memo);
      v=mine?Math.max(v,r):Math.min(v,r);
      if(v===(mine?1:0))break;
    }
    memo.set(k,v);return v;
  }
  function think(g,ms){
    const l=moves(g), p=turn(g), good=advise(g), same=m=>m.act===good.act&&m.card===good.card;
    if(l.length<2||!g.known)return l.length<2&&l[0]||good;
    l.sort((a,b)=>same(b)-same(a));                            // bei Gleichstand gilt die Faustregel
    const pick=v=>l[v.indexOf(Math.max(...v))];
    if(!g.deck.length&&g.R.n===2)try{
      const memo=new Map(), stop=performance.now()+ms, s=guess(g,p), v=[];
      for(const m of l){const n=copy(s);apply(n,m);v.push(solve(n,p,stop,memo));if(v[v.length-1]===1)break}
      return pick(v);
    }catch(e){if(e!==solve)throw e}
    const sum=l.map((m,i)=>i?0:.01), stop=performance.now()+ms;
    do{
      const s=guess(g,p);
      l.forEach((m,i)=>{const n=copy(s);apply(n,m);for(let k=0;k<600&&!n.over&&!(raus(n,p)&&n.phase!=='ende');k++)apply(n,advise(n));sum[i]+=n.over?value(n,p):raus(n,p)?1:.5});
    }while(performance.now()<stop);
    return pick(sum);
  }

  // Zug des Computers. „leicht“ macht öfter mal einen unüberlegten (aber erlaubten) Zug, „mittel“ spielt nach Faustregeln
  function computer(g,level,ms=250){
    if(level==='schwer')return think(g,ms);
    if(level==='leicht'&&Math.random()<.35){
      const l=legal(g);
      if(g.phase==='defend'&&l.length)return {act:'play',card:l[Math.floor(Math.random()*l.length)]};
      if(g.phase==='attack'&&g.table.length)return {act:'done'};
      if(g.phase==='attack')return {act:'play',card:l[Math.floor(Math.random()*l.length)]};
    }
    return advise(g);
  }
  function apply(g,m){return {play,schieb,take,done,raeum}[m.act](g,m.card)}

  return {SUITS,REGELN,suit,rank,beats,create,alt,raus,nach,werfer,defender,turn,open,tableRanks,full,legal,schiebbar,play,schieb,take,done,raeum,canDone,advise,computer,apply};
})();
