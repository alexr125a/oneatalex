/* Durak beibringen: Übersicht, Lektionen zum Mitmachen, Übungsspiel und Spickzettel.
   Die Regeln selbst stehen in durak-regeln.js. In einem Block { }, damit sich spätere Spiele nicht in die Quere kommen. */
{
const D=store.durak=Object.assign({done:{},help:true,level:'leicht',played:0,safe:0,game:null},store.durak);
const {beats,suit,rank}=Durak;

// Warum schlägt Karte c die Karte a nicht? (Erklärung bei einem falschen Tipp)
function whyNotBeat(c,a,trump){
  if(suit(a)===trump&&suit(c)!==trump)return `${cardTxt(a)} ist Trumpf. Dagegen hilft nur ein höherer Trumpf.`;
  if(suit(c)===suit(a))return `Die Farbe stimmt, aber ${cardTxt(c)} ist niedriger als ${cardTxt(a)}. Du brauchst eine höhere Karte.`;
  return `${cardTxt(c)} hat eine andere Farbe als ${cardTxt(a)}${trump?` und ist kein Trumpf (Trumpf ist ${suitTxt(trump)})`:''}. So geht es nicht.`;
}

/* ---------- Lektionen (Aufbau der Schritte: siehe lernen.js) ---------- */
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Das Ziel des Spiels',steps:[
  {info:1,title:'Es gibt keinen Gewinner …',text:'… nur einen Verlierer! „Durak“ ist russisch und heißt <b>Dummkopf</b>. Wer am Ende als Letzter noch Karten hat, ist der Durak.',show:['H7','S11','D14']},
  {info:1,title:'Einer greift an, einer wehrt ab',text:'Der <b>Angreifer</b> legt eine Karte auf den Tisch. Der <b>Verteidiger</b> muss sie schlagen. Schafft er das nicht, bekommt er die Karten auf die Hand. Und genau das willst du vermeiden.',pairs:[['C8','C10']]},
  {choice:1,q:'Wann bist du der Durak?',opts:['Wenn ich zuerst keine Karten mehr habe','Wenn ich am Ende noch Karten habe'],ok:1,good:'Genau. Also: Karten loswerden!',bad:'Andersherum: Keine Karten mehr zu haben ist gut. Wer am Ende noch welche hat, verliert.'}]},
 {id:'karten',name:'Die Karten',sub:'Welche Karte ist höher?',steps:[
  {info:1,title:'36 Karten, 4 Farben',text:`Es gibt ${suitTxt('S')}, ${suitTxt('C')}, ${suitTxt('H')} und ${suitTxt('D')}. Mit „Farbe“ meint man beim Kartenspielen dieses Zeichen, nicht Rot oder Schwarz.`,show:['S9','C9','H9','D9']},
  {info:1,title:'Von der 6 bis zum Ass',text:'Die 6 ist am schwächsten, das Ass am stärksten: <b>6 · 7 · 8 · 9 · 10 · Bube · Dame · König · Ass</b>. Auf den Karten steht kurz B, D, K und A.',show:['H6','H10','H11','H12','H13','H14']},
  {pick:1,q:'Tipp auf die <b>höchste</b> Karte.',hand:['S10','S12','S7','S11'],ok:['S12'],good:'Richtig, die Dame schlägt Bube, 10 und 7.',bad:'Noch nicht. Denk an die Reihenfolge: … 10, Bube, Dame, König, Ass.'},
  {pick:1,q:'Und jetzt auf die <b>niedrigste</b>.',hand:['D14','D9','D13','D8'],ok:['D8'],good:'Genau, die 8.',bad:'Es gibt noch eine niedrigere. Das Ass ist übrigens die höchste Karte, nicht die niedrigste.'}]},
 {id:'schlagen',name:'Karten schlagen',sub:'So wehrst du dich',steps:[
  {info:1,title:'Gleiche Farbe, höherer Wert',text:`Um eine Karte zu schlagen, legst du eine <b>höhere Karte der gleichen Farbe</b> darauf. Hier schlägt ${cardTxt('C10')} die ${cardTxt('C8')}.`,pairs:[['C8','C10']]},
  {pick:1,q:'Du wirst angegriffen. Welche Karte schlägt sie?',attack:'S8',hand:['S6','H12','S11','D9'],ok:['S11'],good:'Perfekt: gleiche Farbe und höher.'},
  {pick:1,q:'Und hier?',attack:'D10',hand:['D7','C14','H11','D13'],ok:['D13'],good:'Richtig! Das Kreuz Ass ist zwar hoch, hat aber die falsche Farbe.'},
  {choice:1,q:`Schlägt ${cardTxt('H13')} die ${cardTxt('S7')}?`,opts:['Ja, der König ist höher','Nein, andere Farbe'],ok:1,good:'Stimmt. Außer … Herz wäre Trumpf! Das kommt als Nächstes.',bad:'Leider nein. Die Farbe muss gleich sein. Ein hoher Wert allein reicht nicht.'}]},
 {id:'trumpf',name:'Der Trumpf',sub:'Die stärkste Farbe',steps:[
  {info:1,title:'Eine Farbe ist stärker als alle anderen',text:'Am Anfang wird eine Karte aufgedeckt. Ihre Farbe ist für das ganze Spiel <b>Trumpf</b>. Trümpfe erkennst du hier am orangen Stern ★.',show:['H9'],trump:'H'},
  {info:1,title:'Trumpf schlägt alles andere',text:`Selbst der kleinste Trumpf schlägt das höchste Ass einer anderen Farbe. Hier ist ${suitTxt('H')} Trumpf.`,pairs:[['S14','H6']],trump:'H'},
  {pick:1,q:`Trumpf ist ${suitTxt('H')}. Womit schlägst du das Ass?`,attack:'C14',trump:'H',hand:['C13','S14','H7','D12'],ok:['H7'],good:'Ja! Die kleine Herz 7 schlägt sogar ein Ass.'},
  {pick:1,q:'Achtung, jetzt wirst du mit einem Trumpf angegriffen!',attack:'H9',trump:'H',hand:['H7','S14','H11','C13'],ok:['H11'],good:'Genau. Gegen Trumpf hilft nur ein höherer Trumpf.'},
  {pick:1,q:'Hier gehen zwei Karten. Welche ist <b>schlauer</b>?',attack:'S7',trump:'H',hand:['S9','H6','D8','C10'],ok:['S9'],good:'Clever! Trümpfe sind wertvoll. Heb sie auf, solange es auch ohne geht.',badMap:{H6:'Das wäre erlaubt, aber schade um den Trumpf. Es geht auch ohne!'}}]},
 {id:'nachlegen',name:'Angreifen und nachlegen',sub:'Mehr Druck machen',steps:[
  {info:1,title:'Angreifen',text:'Als Angreifer legst du zuerst <b>irgendeine</b> Karte. Die erste Karte darfst du frei wählen.',show:['D7']},
  {info:1,title:'Nachlegen',text:'Wurde deine Karte geschlagen, darfst du weitermachen. Aber nur mit einem <b>Wert, der schon auf dem Tisch liegt</b>. Hier liegen eine 7 und eine 9, also darfst du jede 7 und jede 9 nachlegen.',pairs:[['D7','D9']]},
  {pick:1,q:'Welche <b>zwei</b> Karten darfst du nachlegen?',pairs:[['D7','D9']],hand:['S7','C13','H9','D8'],ok:['S7','H9'],good:'Beide gefunden! Die Farbe ist beim Nachlegen egal.',bad:'Dieser Wert liegt nicht auf dem Tisch. Erlaubt sind nur 7 und 9.'},
  {info:1,title:'Wann ist Schluss?',text:'Höchstens <b>6 Angriffe</b> pro Runde, und nie mehr, als der Verteidiger Karten hat. Du kannst jederzeit aufhören. Sind alle Karten geschlagen, kommen sie weg und sind aus dem Spiel.'}]},
 {id:'aufnehmen',name:'Aufnehmen',sub:'Wenn nichts mehr geht',steps:[
  {info:1,title:'Nicht schlimm!',text:'Kannst oder willst du eine Karte nicht schlagen, <b>nimmst du auf</b>: Alle Karten auf dem Tisch kommen auf deine Hand, auch die schon geschlagenen.',pairs:[['C7','C11'],['S11',null]]},
  {choice:1,q:`Trumpf ist ${suitTxt('H')}. Du hast nur noch diese Karten. Was tust du?`,attack:'S12',trump:'H',show:['S9','D13','C10'],opts:['Karo König legen','Aufnehmen'],ok:1,good:'Richtig, nichts davon schlägt die Dame.',bad:'Karo passt nicht zu Pik und ist hier auch kein Trumpf. Es bleibt nur Aufnehmen.'},
  {info:1,title:'Zwei Nachteile',text:'Nach dem Aufnehmen hast du mehr Karten, und der Angreifer <b>greift gleich noch einmal an</b>. Du bist also erst später dran. Außerdem darf er dir vorher noch passende Karten dazulegen.'}]},
 {id:'nachziehen',name:'Nachziehen und Wechsel',sub:'Was nach jeder Runde passiert',steps:[
  {info:1,title:'Wieder auf 6 Karten',text:'Nach jeder Runde zieht jeder vom Stapel, bis er wieder <b>6 Karten</b> hat. Zuerst der Angreifer, dann der Verteidiger. Wer schon 6 oder mehr hat, zieht nicht.'},
  {choice:1,q:'Du hast alles erfolgreich abgewehrt. Wer greift als Nächstes an?',opts:['Ich','Nochmal der andere'],ok:0,good:'Ja! Gute Verteidigung wird belohnt: Jetzt greifst du an.',bad:'Doch, du darfst! Wer alles abwehrt, greift als Nächster an.'},
  {info:1,title:'Das Ende',text:'Irgendwann ist der Stapel leer. Ab dann zieht niemand mehr nach, und es zählt: <b>Karten loswerden!</b> Wer übrig bleibt, ist der Durak. Haben beide gleichzeitig keine Karten mehr, ist es unentschieden.'}]},
 {id:'tipps',name:'Drei einfache Tipps',sub:'So spielst du gleich besser',steps:[
  {info:1,title:'Die drei Tipps',text:'<b>1.</b> Greif mit <b>niedrigen</b> Karten an.<br><b>2.</b> Spar dir <b>Trümpfe</b> und Asse für das Ende auf.<br><b>3.</b> Wehre mit der <b>kleinsten</b> Karte ab, die reicht.'},
  {pick:1,q:`Trumpf ist ${suitTxt('D')}. Mit welcher Karte greifst du am besten an?`,trump:'D',hand:['S14','D6','C7','H13'],ok:['C7'],good:'Genau. Niedrig und kein Trumpf.',bad:'Erlaubt wäre es, aber es ist schade um die gute Karte. Such die niedrigste ohne Stern.',badMap:{D6:'Die 6 ist niedrig, aber ein Trumpf ★. Heb sie dir lieber auf.'}},
  {pick:1,q:'Und womit wehrst du am besten ab?',attack:'H8',trump:'D',hand:['H14','H10','D7','S9'],ok:['H10'],good:'Sehr gut! Du bist bereit für dein erstes Spiel.',badMap:{H14:'Geht, aber die 10 reicht auch. Das Ass kannst du später gut brauchen.',D7:'Geht, aber es klappt auch ohne Trumpf.'}}]}
];

/* ---------- Spickzettel ---------- */
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Durak</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Karten loswerden. Wer am Ende noch welche hat, ist der Durak.</p>
    <h3>Reihenfolge</h3><p>6 · 7 · 8 · 9 · 10 · Bube · Dame · König · Ass</p>
    <h3>Wer fängt an?</h3><p>Wer den niedrigsten Trumpf auf der Hand hat.</p>
    <h3>Abwehren</h3><p>Höhere Karte der gleichen Farbe. Oder ein Trumpf ★. Gegen Trumpf hilft nur ein höherer Trumpf.</p>
    <h3>Nachlegen</h3><p>Nur Werte, die schon auf dem Tisch liegen. Höchstens 6 Angriffe und nie mehr, als der Verteidiger zu Beginn der Runde Karten hatte.</p>
    <h3>Nach der Runde</h3><p>Alles abgewehrt: Karten kommen weg, der Verteidiger greift als Nächster an.<br>Aufgenommen: Alle Karten auf die Hand, der andere greift noch einmal an.<br>Danach ziehen beide auf 6 Karten nach, der Angreifer zuerst.</p>
    <h3>Gut zu wissen</h3><p>Durak hat viele Hausregeln, zum Beispiel „Schieben“ oder Spiele zu viert. Hier lernst du die einfache Grundversion zu zweit. Frag vor einer echten Runde kurz, welche Regeln gelten.</p>`);
}

/* ---------- Übungsspiel ---------- */
function game(P){                                     // P: siehe Kopf von lernen.js
  let g=P.game, timer=null, note='', tip=null, busy=false, alive=true;
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  // Hand sortieren: nach Farbe und Wert, Trümpfe ganz rechts
  const sorted=h=>[...h].sort((a,b)=>(suit(a)===g.trump)-(suit(b)===g.trump)||'SHCD'.indexOf(suit(a))-'SHCD'.indexOf(suit(b))||rank(a)-rank(b));

  // bis 12 Karten eine Reihe, sonst zwei gleich lange
  const reihen=h=>h.length<13?[h]:[h.slice(0,Math.ceil(h.length/2)),h.slice(Math.ceil(h.length/2))];

  function start(){
    g=Durak.create();P.game=g;save();tip=null;busy=false;
    note=g.firstTrump?`${g.attacker?'Der Computer hat':'Du hast'} den niedrigsten Trumpf (${cardTxt(g.firstTrump)}) und ${g.attacker?'fängt':'fängst'} an.`:'Keiner hat einen Trumpf. Du fängst an.';
    draw(true);step(900);
  }

  // Was sagt der Coach gerade?
  function coach(){
    const mine=Durak.turn(g)===0, l=mine?Durak.legal(g):[], o=Durak.open(g);
    if(!mine)return g.phase==='defend'?['Der Computer überlegt …','Schafft er es, deine Karte zu schlagen?']:g.taking?['Du nimmst auf','Der Computer darf dir noch passende Karten dazulegen.']:g.table.length?['Gut abgewehrt!','Der Computer schaut, ob er nachlegen kann.']:['Der Computer greift an','Gleich siehst du seine Karte.'];
    if(g.phase==='defend')return ['Du musst abwehren',l.length?`Schlag ${cardTxt(o.a)} mit ${suit(o.a)===g.trump?'einem höheren Trumpf':`einer höheren Karte in ${suitTxt(suit(o.a))} oder mit einem Trumpf`}. Oder nimm auf.`:`Keine deiner Karten schlägt ${cardTxt(o.a)}. Tipp auf „Aufnehmen“.`];
    if(!g.table.length)return ['Du greifst an','Leg eine beliebige Karte, am besten eine niedrige.'];
    const r=listOr(Durak.tableRanks(g).map(rankName)), what=g.taking?'Der Computer nimmt auf':'Deine Karte wurde geschlagen';
    if(l.length)return [what,`Du darfst nachlegen: ${r}. Oder tipp auf „Fertig“.`];
    return [what,Durak.full(g)?'Mehr Angriffe sind in dieser Runde nicht erlaubt. Tipp auf „Fertig“.':`Zum Nachlegen bräuchtest du ${r}. Hast du nicht, also tipp auf „Fertig“.`];
  }

  let lastHead='';
  function draw(first){
    const old=first?new Map():spots(main);        // merken, wo jede Karte gerade liegt
    const oppN=first?0:main.querySelectorAll('.backs .pc').length;
    const mine=Durak.turn(g)===0&&!busy, l=mine?Durak.legal(g):[], [head,txt]=coach();
    main.innerHTML=`<div class="g-top"><div class="opp">${robo(Durak.turn(g)===1&&!busy,false,roboCol(P))}<span class="backs">${g.hands[1].slice(0,10).map(()=>back()).join('')}</span><b class="cnt">${g.hands[1].length}</b></div>
        ${toolsHtml}</div>
      <div class="table"><div class="stock"><span class="deck">${g.deck.length?card(g.trumpCard,{trump:g.trump,cls:'tcard'})+(g.deck.length>1?back('top'):''):`<span class="nodeck">${ico(g.trump)}</span>`}</span>
          <small><b>${g.deck.length?`Noch ${g.deck.length}`:'Stapel leer'}</b></small><small>Trumpf ${SUIT_NAME[g.trump]}</small></div>
        <div class="field ${g.table.length>3?'voll':''}">${g.table.length?g.table.map(t=>pairHtml([t.a,t.d],g.trump)).join(''):'<span class="empty">Der Tisch ist leer</span>'}</div></div>
      ${coachHtml({real:P.real&&P.level,mine,tip:tip?.txt,note,head,txt:P.help||!mine?txt:''})}
      <div class="acts ${P.real?'eins':''}">${P.real?'':`<button type="button" class="btn ghost" data-act="tip" ${mine?'':'disabled'}>💡 Tipp</button>`}
        ${mine&&g.phase==='defend'?`<button type="button" class="btn ${l.length?'ghost':''}" data-act="take">Aufnehmen</button>`:`<button type="button" class="btn ${l.length?'ghost':''}" data-act="done" ${mine&&Durak.canDone(g)?'':'disabled'}>Fertig</button>`}</div>
      <div class="hand-h"><span class="who">Deine Karten</span><b class="cnt">${g.hands[0].length}</b></div>
      <div class="hand blatt">${reihen(sorted(g.hands[0])).map(R=>`<div class="reihe" style="--k:${R.length}">${R.map(c=>card(c,{trump:g.trump,btn:1,cls:(P.help&&mine?(l.includes(c)?'can':'off'):'')+(tip?.card===c?' tipped':'')})).join('')}</div>`).join('')}</div>`;
    animate(old,oppN,head);
  }
  /* Karten bewegen: Was schon da war, gleitet an den neuen Platz. Neue Handkarten kommen verdeckt vom Stapel,
     neue Karten auf dem Tisch kommen verdeckt vom Computer und drehen sich um. */
  function animate(old,oppN,head){
    const deck=main.querySelector('.deck').getBoundingClientRect(), opp=main.querySelector('.backs').getBoundingClientRect();
    const from={left:deck.left+14,top:deck.top+12,width:46,height:65}, his={left:opp.left+10,top:opp.top,width:24,height:34};
    let n=0;
    main.querySelectorAll('.hand .pc').forEach(el=>{const o=old.get(el.dataset.id);o?flyFrom(el,o):flyFrom(el,from,{flip:true,ms:520,delay:n++*90})});
    main.querySelectorAll('.field .pc').forEach(el=>{const o=old.get(el.dataset.id);o?flyFrom(el,o,{lift:Math.abs(o.top-el.getBoundingClientRect().top)>80?40:0}):flyFrom(el,his,{flip:true,ms:560})});
    [...main.querySelectorAll('.backs .pc')].slice(oppN).forEach((el,i)=>flyFrom(el,from,{delay:i*90}));
    if(head!==lastHead){pop(main.querySelector('.bubble'));lastHead=head}
    if(tip)hopSmall(main.querySelector('.karlo'),true);
  }

  // Einen Zug ausführen – egal ob von dir oder vom Computer
  function move(m){
    const p=Durak.turn(g);tip=null;
    if(m.act==='done'){
      busy=true;draw();
      // Karten vom Tisch: nimmst DU auf, fliegen sie beim Neuzeichnen in deine Hand. Sonst zum Computer oder seitlich weg.
      const d0=Durak.defender(g), to=main.querySelector('.backs').getBoundingClientRect();
      if(!(g.taking&&d0===0))main.querySelectorAll('.field .pc').forEach((el,i)=>{
        const r=el.getBoundingClientRect();
        const a=anim(el,[{transform:'none',opacity:1},g.taking?{transform:`translate(${to.left-r.left}px,${to.top-r.top}px) rotate(-20deg) scale(.4)`,opacity:.2}:{transform:`translate(${innerWidth-r.left}px,-40px) rotate(${140+i*30}deg)`,opacity:0}],480,i*35);
        if(a)a.effect.updateTiming({fill:'both'})});
      later(()=>{
        const d=Durak.defender(g), res=Durak.done(g);busy=false;
        note=res==='took'?(d?'Der Computer hat aufgenommen. Du greifst noch einmal an.':'Du hast aufgenommen. Der Computer greift noch einmal an.')
          :(d?'Der Computer hat alles abgewehrt. Die Karten sind raus, jetzt greift er an.':'Alles abgewehrt! Die Karten sind raus, jetzt greifst du an.');
        if(g.over){finish();return}
        save();draw();step();
      },calm.matches||g.taking&&Durak.defender(g)===0?60:560);
      return;
    }
    Durak.apply(g,m);
    note=m.act==='take'?'':p?`Computer: ${cardTxt(m.card)}`:'';
    save();draw();step();
  }
  function step(extra=0){if(!g.over&&Durak.turn(g)===1){
    const bei=g, zug=denken('Durak','computer',g,P.level);                   // rechnet schon während der Pause
    later(async()=>{const m=await zug;if(alive&&g===bei&&!g.over)move(m)},1400+extra);
  }}

  function finish(){
    if(!P.real&&g.loser!==0)D.safe++;
    zaehle(P,g.loser===null?0:g.loser?1:-1);
    lastHead='';
    endScreen('durak',g.loser===null?{pics:karlo('happy')+robo(),title:'Unentschieden!',text:'Ihr habt gleichzeitig eure letzten Karten gelegt.'}
      :g.loser?{pics:karlo('cheer')+robo(false,true,roboCol(P)),title:'Der Computer ist der Durak!',text:'Du bist alle Karten losgeworden. Stark gespielt!',win:true}
      :{pics:karlo('sad',true)+robo(),title:'Diesmal bist du der Durak',text:`Dir ${g.hands[0].length===1?'ist 1 Karte':`sind ${g.hands[0].length} Karten`} übrig geblieben. Das passiert jedem, nochmal!`,hint:'Tipp: Heb dir Trümpfe für das Ende auf, wenn der Stapel leer ist.'},P);
  }

  const WHY={none:'Du kannst nicht abwehren. Nimm auf.',saveTrump:'Dafür müsstest du einen starken Trumpf opfern. So früh im Spiel ist Aufnehmen oft besser.',full:'Es geht keine Karte mehr. Tipp auf „Fertig“.',nothing:'Du hast nichts zum Nachlegen. Tipp auf „Fertig“.',keep:'Deine passenden Karten sind zu wertvoll. Heb sie auf und tipp auf „Fertig“.'};
  function showTip(){
    const m=Durak.advise(g), c=m.card&&cardTxt(m.card);
    const txt=m.act!=='play'?WHY[m.why]:{mustTrump:`Nimm ${c}. Das ist die kleinste Karte, die reicht. Ohne Trumpf geht es nicht.`,cheapest:`Nimm ${c}. Das ist die kleinste Karte, die reicht.`,onlyTrump:`Du hast nur Trümpfe. Nimm den kleinsten: ${c}.`,
      lowest:`Greif mit ${c} an. Das ist deine schwächste Karte.`,giveMore:`Leg ${c} dazu. So wirst du eine Karte los und der Computer bekommt eine mehr.`,pressure:`Leg ${c} nach. Du wirst eine Karte los und machst Druck.`}[m.why];
    tip={txt,card:m.card};draw();
  }
  // Tipp auf eine Karte, die nicht geht: erklären, warum
  function refuse(c,el){
    shake(el);
    let txt;
    if(busy||Durak.turn(g)!==0)txt='Einen Moment, der Computer ist gerade dran.';
    else if(g.phase==='defend')txt=whyNotBeat(c,Durak.open(g).a,g.trump);
    else txt=Durak.full(g)?'In dieser Runde sind keine weiteren Angriffe erlaubt. Tipp auf „Fertig“.':`${cardTxt(c)} passt nicht. Zum Nachlegen brauchst du einen Wert vom Tisch: ${listOr(Durak.tableRanks(g).map(rankName))}.`;
    coachNo(txt);
  }
  function opts(){
    gameOpts({D:P,levelHint:'„Leicht“ macht absichtlich Fehler',redraw:()=>{if(!busy&&!g.over)draw()},start:()=>{clearTimeout(timer);start()}});
  }

  main.onclick=e=>{
    const a=e.target.closest('[data-act]')?.dataset.act, c=e.target.closest('.hand [data-card]');
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(a==='opts')return opts();
    if(!a&&!c)return;
    const mine=!g.over&&!busy&&Durak.turn(g)===0;
    if(c){const id=c.dataset.card;if(mine&&Durak.legal(g).includes(id))move({act:'play',card:id});else refuse(id,c);return}
    if(!mine)return;
    if(a==='tip')showTip();
    else if(a==='take'&&g.phase==='defend'||a==='done'&&Durak.canDone(g))move({act:a});
  };
  if(g){note='Weiter geht’s, wo du aufgehört hast.';draw(true);step(900)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

addGame({id:'durak',name:'Durak',text:'Russisches Kartenspiel: Wer zuletzt Karten hat, verliert.',
  icon:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="10" height="15" rx="2" fill="currentColor" opacity=".55" transform="rotate(-12 8 12)"/><rect x="10" y="4.500" width="10" height="15" rx="2" fill="currentColor" transform="rotate(8 15 12)"/></svg>',
  ...course({id:'durak',name:'Durak',D,lessons:LESSONS,hero:card('S11')+card('H14')+card('D7'),intro:'Das beliebte russische Kartenspiel. In etwa 5 Minuten kennst du die Regeln.',
    score:()=>`${D.safe}-mal nicht der Durak`,rules,game,begonnen:g=>g.table.length>0||g.out>0||g.deck.length<24,
    stufen:{leicht:'Macht immer wieder Fehler. Gut für die ersten Partien.',mittel:'Spielt vernünftig und passt auf seine Trümpfe auf.',schwer:'Merkt sich jede Karte und rechnet voraus.'},fair:'Fair gespielt: Der Computer schaut nie in deine Karten.',whyNot:(c,s)=>whyNotBeat(c,s.attack,s.trump)})});
}
