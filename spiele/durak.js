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

/* ---------- Lektionen ----------
   Schritte:  info  = kurz erklären (title, text, show: Karten oder pairs: [unten, oben])
              pick  = Karte(n) antippen (hand, ok: richtige Karten; mehrere = alle finden)
              choice= Frage mit Antworten (opts, ok: Nummer der richtigen) */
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
const lessonHref=i=>i<LESSONS.length?'#durak/'+LESSONS[i].id:'#durak/spiel';

/* ---------- Übersicht ---------- */
const ROW=112;   // Höhe einer Station im Lernpfad (gleicher Wert in style.css)
function overview(){
  const next=LESSONS.findIndex(l=>!D.done[l.id]), n=LESSONS.filter(l=>D.done[l.id]).length;
  main.innerHTML=`<div class="hero-d"><div class="fan" aria-hidden="true">${card('S11')}${card('H14')}${card('D7')}</div>
      <h2>Durak</h2><p>Das beliebte russische Kartenspiel. In etwa 5 Minuten kennst du die Regeln.</p>
      <a class="btn wide" href="${lessonHref(next<0?99:next)}">${next<0?'Übungsspiel starten':n?'Weiterlernen':'Los geht’s'}</a></div>
    <!-- Lernpfad: Spielchips links und rechts, dazwischen eine gestrichelte Schlangenlinie -->
    <div class="path-box"><svg class="trail" viewBox="0 0 100 ${LESSONS.length*ROW}" preserveAspectRatio="none" aria-hidden="true">${LESSONS.slice(1).map((l,i)=>{
        const y=i*ROW+ROW/2, a=i%2?86:14, b=100-a;return `<path class="${D.done[LESSONS[i].id]?'done':''}" d="M${a} ${y}C${a} ${y+ROW*.75} ${b} ${y+ROW*.25} ${b} ${y+ROW}"/>`}).join('')}</svg>
    <ol class="path">${LESSONS.map((l,i)=>`<li><a class="step ${D.done[l.id]?'done':i===next?'next':''}" href="${lessonHref(i)}">
        <span class="chip-no"><span>${D.done[l.id]?'✓':i+1}</span></span><span class="g-txt"><b>${l.name}</b><span>${l.sub}</span></span>${i===next?`<span class="here">${karlo()}</span>`:''}</a></li>`).join('')}</ol></div>
    <a class="card play-card" href="#durak/spiel"><span class="g-txt"><b>${D.game?'Spiel fortsetzen':'Übungsspiel gegen den Computer'}</b>
      <span>${D.played?`${D.played===1?'1 Spiel':D.played+' Spiele'} gespielt, ${D.safe}-mal nicht der Durak`:'Mit Coach, der dir jeden Schritt erklärt.'}</span></span><span class="go" aria-hidden="true">→</span></a>
    <button type="button" class="btn ghost wide" data-rules>Spickzettel: alle Regeln auf einen Blick</button>`;
  main.querySelector('[data-rules]').onclick=rules;
  rise([main.firstElementChild,...main.querySelectorAll('.play-card,.btn.ghost')]);
  // Karten fächern auf, dann ploppen die Stationen nacheinander herein
  main.querySelectorAll('.fan .pc').forEach((el,i)=>anim(el,[{transform:'translateX('+(1-i)*46+'px) translateY(-60px) rotate(0deg)',opacity:0},{transform:'translateX('+(1-i)*46+'px)',opacity:1,offset:.45}],850,100));
  main.querySelectorAll('.chip-no').forEach((el,i)=>anim(el,[{transform:'scale(0) rotate(-160deg)'},{transform:'scale(1.15) rotate(10deg)',offset:.7},{transform:'none'}],560,250+i*70));
  main.querySelectorAll('.step .g-txt,.trail path').forEach((el,i)=>anim(el,[{opacity:0},{}],400,350+i*50));
  hop(main.querySelector('.here .karlo'));
}

/* ---------- Eine Lektion ---------- */
const pairHtml=(p,trump)=>`<span class="pair">${card(p[0],{trump})}${p[1]?card(p[1],{trump,cls:'on'}):''}</span>`;
function lesson(i){
  const L=LESSONS[i];let at=0;
  main.innerHTML=`<div class="l-head"><b>${i+1}. ${L.name}</b><span class="bar"><i></i></span></div><div class="card l-card" id="step"></div><div class="talk l-talk"><button type="button" class="buddy" aria-label="Karlo">${karlo()}</button><div class="fb" id="fb" aria-live="polite"></div></div>`;
  const box=$('step'), fb=$('fb'), talk=main.querySelector('.l-talk');
  const bar=n=>main.querySelector('.l-head i').style.transform=`scaleX(${n/L.steps.length})`;
  const nextBtn=()=>`<button type="button" class="btn wide" data-next>${at<L.steps.length-1?'Weiter':'Lektion abschließen'}</button>`;
  const say=(ok,txt)=>{fb.innerHTML=`<div class="bubble say ${ok?'good':'bad'}"><p>${txt}</p></div>${ok?nextBtn():''}`;
    mood(talk,ok?'cheer':'oops');pop(fb.firstChild);hopSmall(talk.querySelector('.karlo'),ok);
    if(ok){bar(at+1);fb.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}};
  function draw(){
    const s=L.steps[at], t=s.trump;bar(at);
    const table=s.attack?`<div class="l-row"><span class="cap">Angriff</span>${card(s.attack,{trump:t})}</div>`:s.pairs?`<div class="l-row">${s.pairs.map(p=>pairHtml(p,t)).join('')}</div>`:'';
    const show=s.show?`<div class="l-row small">${s.attack?'<span class="cap">Deine Karten</span>':''}${s.show.map(c=>card(c,{trump:t})).join('')}</div>`:'';
    if(s.info)box.innerHTML=`${table}${show}<h2>${s.title}</h2><p>${s.text}</p>`;
    if(s.pick)box.innerHTML=`<p class="q">${s.q}</p>${table}<div class="l-row hand"><span class="cap">Deine Karten</span>${s.hand.map(c=>card(c,{trump:t,btn:1})).join('')}</div>`;
    if(s.choice)box.innerHTML=`<p class="q">${s.q}</p>${table}${show}<div class="opts">${s.opts.map((o,n)=>`<button type="button" class="opt" data-opt="${n}">${o}</button>`).join('')}</div>`;
    mood(talk,s.info?'happy':'think');
    fb.innerHTML=s.info?nextBtn():`<div class="bubble say">${s.pick?'Tipp auf eine Karte!':'Was meinst du?'}</div>`;
    // Neue Seite wird wie eine Karte hereingelegt, danach werden die Karten darin ausgeteilt
    anim(box,[{opacity:0,transform:'translateX(70%) rotate(9deg)'},{opacity:1,transform:'none'}],520);
    box.querySelectorAll('.pc').forEach((el,n)=>anim(el,el.classList.contains('on')
      ?[{opacity:0,transform:'translate(50px,-90px) rotate(30deg) scale(1.5)'},{opacity:1,transform:'scale(1.12)',offset:.75},{}]
      :[{opacity:0,transform:'translateY(-40px) rotate(-14deg) scale(.7)'},{opacity:1}],el.classList.contains('on')?620:420,el.classList.contains('on')?650:220+n*70));
  }
  box.onclick=e=>{
    const s=L.steps[at], c=e.target.closest('[data-card]'), o=e.target.closest('[data-opt]');
    if(box.querySelector('.solved'))return;                       // schon gelöst
    if(c&&s.pick&&!c.classList.contains('right')){
      const id=c.dataset.card;
      if(!s.ok.includes(id)){shake(c);say(false,s.badMap?.[id]||s.bad||whyNotBeat(id,s.attack,s.trump));return}
      c.classList.add('right');
      const target=s.attack&&box.querySelector('.l-row .pc');
      if(target){                                                  // Verteidigen: deine Karte fliegt auf den Angriff
        const dx=target.offsetLeft-c.offsetLeft, dy=target.offsetTop-c.offsetTop, end=`translate(${dx+18}px,${dy+16}px) rotate(5deg)`;
        c.style.zIndex=3;c.style.transform=end;
        anim(c,[{transform:'none'},{transform:`translate(${dx/2}px,${dy/2-30}px) rotate(-12deg) scale(1.3)`,offset:.5},{transform:end}],560);
        setTimeout(()=>confetti(target),calm.matches?0:420);
      }else{anim(c,[{transform:'none'},{transform:'translateY(-22px) rotate(-6deg) scale(1.15)',offset:.4},{transform:'none'}],480);confetti(c)}
      const found=box.querySelectorAll('.right').length;
      if(found<s.ok.length){say(true,'Richtig! Eine fehlt noch.');fb.querySelector('[data-next]').remove();bar(at);return}
      box.firstElementChild.classList.add('solved');say(true,s.good);
    }
    if(o&&s.choice){
      if(+o.dataset.opt!==s.ok){o.classList.add('wrong');shake(o);say(false,s.bad);return}
      o.classList.add('right');confetti(o);box.firstElementChild.classList.add('solved');say(true,s.good);
    }
  };
  fb.onclick=e=>{
    if(!e.target.closest('[data-next]'))return;
    if(++at<L.steps.length){draw();scrollTo(0,0);return}
    D.done[L.id]=true;save();
    const last=i===LESSONS.length-1;
    bar(1e9);main.querySelector('.l-head i').style.transform='none';
    box.innerHTML=`<div class="stars" aria-hidden="true"><i>★</i><i>★</i><i>★</i></div><div class="big">${karlo('cheer')}</div><h2>${last?'Du kennst jetzt alle Regeln!':'Geschafft!'}</h2>
      <p>${last?'Zeit für dein erstes Spiel. Der Coach hilft dir bei jedem Zug.':`Als Nächstes: <b>${LESSONS[i+1].name}</b>`}</p>`;
    fb.innerHTML=`<a class="btn wide" href="${lessonHref(i+1)}">${last?'Übungsspiel starten':'Nächste Lektion'}</a><a class="btn ghost wide" href="#durak">Zur Übersicht</a>`;
    talk.classList.add('end');confetti(null,true);scrollTo(0,0);hop(box.querySelector('.karlo'));
    box.querySelectorAll('.stars i').forEach((el,n)=>anim(el,[{transform:'scale(0) rotate(-180deg)',opacity:0},{transform:'scale(1.5) rotate(12deg)',opacity:1,offset:.6},{}],600,350+n*200));
  };
  draw();
}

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
function game(){
  let g=D.game, timer=null, note='', tip=null, busy=false, alive=true;
  const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' oder '+a[a.length-1];
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  // Hand sortieren: nach Farbe und Wert, Trümpfe ganz rechts
  const sorted=h=>[...h].sort((a,b)=>(suit(a)===g.trump)-(suit(b)===g.trump)||'SHCD'.indexOf(suit(a))-'SHCD'.indexOf(suit(b))||rank(a)-rank(b));

  function start(){
    g=Durak.create();D.game=g;save();tip=null;busy=false;
    note=g.firstTrump?`${g.attacker?'Der Computer hat':'Du hast'} den niedrigsten Trumpf (${cardTxt(g.firstTrump)}) und ${g.attacker?'fängt':'fängst'} an.`:'Keiner hat einen Trumpf. Du fängst an.';
    draw(true);step(900);
  }

  // Was sagt der Coach gerade?
  function coach(){
    const mine=Durak.turn(g)===0, l=mine?Durak.legal(g):[], o=Durak.open(g);
    if(!mine)return g.phase==='defend'?['Der Computer überlegt …','Schafft er es, deine Karte zu schlagen?']:g.taking?['Du nimmst auf','Der Computer darf dir noch passende Karten dazulegen.']:g.table.length?['Gut abgewehrt!','Der Computer schaut, ob er nachlegen kann.']:['Der Computer greift an','Gleich siehst du seine Karte.'];
    if(g.phase==='defend')return ['Du musst abwehren',l.length?`Schlag ${cardTxt(o.a)} mit ${suit(o.a)===g.trump?'einem höheren Trumpf':`einer höheren Karte in ${suitTxt(suit(o.a))} oder mit einem Trumpf`}. Oder nimm auf.`:`Keine deiner Karten schlägt ${cardTxt(o.a)}. Tipp auf „Aufnehmen“.`];
    if(!g.table.length)return ['Du greifst an','Leg eine beliebige Karte, am besten eine niedrige.'];
    const r=lst(Durak.tableRanks(g).map(rankName)), what=g.taking?'Der Computer nimmt auf':'Deine Karte wurde geschlagen';
    if(l.length)return [what,`Du darfst nachlegen: ${r}. Oder tipp auf „Fertig“.`];
    return [what,Durak.full(g)?'Mehr Angriffe sind in dieser Runde nicht erlaubt. Tipp auf „Fertig“.':`Zum Nachlegen bräuchtest du ${r}. Hast du nicht, also tipp auf „Fertig“.`];
  }

  let lastHead='';
  function draw(first){
    const old=first?new Map():spots(main);        // merken, wo jede Karte gerade liegt
    const oppN=first?0:main.querySelectorAll('.backs .pc').length;
    const mine=Durak.turn(g)===0&&!busy, l=mine?Durak.legal(g):[], [head,txt]=coach();
    main.innerHTML=`<div class="g-top"><div class="opp">${robo(Durak.turn(g)===1&&!busy)}<span class="backs">${g.hands[1].slice(0,10).map(()=>back()).join('')}</span><b class="cnt">${g.hands[1].length}</b></div>
        <div class="g-tools"><button type="button" class="chip" data-act="rules">Regeln</button><button type="button" class="chip" data-act="opts" aria-label="Spiel-Einstellungen">⋯</button></div></div>
      <div class="table"><div class="stock"><span class="deck">${g.deck.length?card(g.trumpCard,{trump:g.trump,cls:'tcard'})+(g.deck.length>1?back('top'):''):`<span class="nodeck">${ico(g.trump)}</span>`}</span>
          <small><b>${g.deck.length?`Noch ${g.deck.length}`:'Stapel leer'}</b></small><small>Trumpf ${SUIT_NAME[g.trump]}</small></div>
        <div class="field">${g.table.length?g.table.map(t=>pairHtml([t.a,t.d],g.trump)).join(''):'<span class="empty">Der Tisch ist leer</span>'}</div></div>
      <div class="talk coach ${mine?'you':''}"><button type="button" class="buddy" aria-label="Karlo">${karlo(tip?'cheer':mine?'happy':'think')}</button><div class="bubble" aria-live="polite">${note?`<p class="note">${note}</p>`:''}<b>${head}</b>${D.help||!mine?`<p>${txt}</p>`:''}${tip?`<p class="tip">💡 ${tip.txt}</p>`:''}</div></div>
      <div class="acts"><button type="button" class="btn ghost" data-act="tip" ${mine?'':'disabled'}>💡 Tipp</button>
        ${mine&&g.phase==='defend'?`<button type="button" class="btn ${l.length?'ghost':''}" data-act="take">Aufnehmen</button>`:`<button type="button" class="btn ${l.length?'ghost':''}" data-act="done" ${mine&&Durak.canDone(g)?'':'disabled'}>Fertig</button>`}</div>
      <div class="hand-h"><span class="who">Deine Karten</span><b class="cnt">${g.hands[0].length}</b></div>
      <div class="hand">${sorted(g.hands[0]).map(c=>card(c,{trump:g.trump,btn:1,cls:(D.help&&mine?(l.includes(c)?'can':'off'):'')+(tip?.card===c?' tipped':'')})).join('')}</div>`;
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
  function step(extra=0){if(!g.over&&Durak.turn(g)===1)later(()=>move(Durak.computer(g,D.level)),1400+extra)}

  function finish(){
    D.game=null;D.played++;if(g.loser!==0)D.safe++;save();
    const t=g.loser===null?[karlo('happy')+robo(),'Unentschieden!','Ihr habt gleichzeitig eure letzten Karten gelegt.']:g.loser?[karlo('cheer')+robo(false,true),'Der Computer ist der Durak!','Du bist alle Karten losgeworden. Stark gespielt!']
      :[karlo('sad',true)+robo(),'Diesmal bist du der Durak',`Dir ${g.hands[0].length===1?'ist 1 Karte':`sind ${g.hands[0].length} Karten`} übrig geblieben. Das passiert jedem, nochmal!`];
    main.innerHTML=`<div class="card l-card end"><div class="big duo">${t[0]}</div><h2>${t[1]}</h2><p>${t[2]}</p>${g.loser===0?'<p class="hint">Tipp: Heb dir Trümpfe für das Ende auf, wenn der Stapel leer ist.</p>':''}</div>
      <button type="button" class="btn wide" data-act="again">Nochmal spielen</button><a class="btn ghost wide" href="#durak">Zur Übersicht</a>`;
    rise(main.children);main.querySelectorAll('.duo svg').forEach(hop);lastHead='';
    if(g.loser===1)confetti(null,true);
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
    else txt=Durak.full(g)?'In dieser Runde sind keine weiteren Angriffe erlaubt. Tipp auf „Fertig“.':`${cardTxt(c)} passt nicht. Zum Nachlegen brauchst du einen Wert vom Tisch: ${lst(Durak.tableRanks(g).map(rankName))}.`;
    const co=main.querySelector('.bubble');mood(main.querySelector('.coach'),'oops');shake(main.querySelector('.karlo'));co.querySelector('.err')?.remove();
    co.insertAdjacentHTML('beforeend',`<p class="err">${txt}</p>`);
  }
  function opts(){
    openDlg(`<div class="sheet-head"><h2>Übungsspiel</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
      <label class="set-row"><span>Hilfe vom Coach<small>zeigt spielbare Karten und erklärt jeden Schritt</small></span><input type="checkbox" id="oHelp" ${D.help?'checked':''}></label>
      <label class="set-row"><span>Computer<small>„Leicht“ macht absichtlich Fehler</small></span><select id="oLevel"><option value="leicht">Leicht</option><option value="normal">Normal</option></select></label>
      <button type="button" class="btn ghost wide" id="oNew">Neues Spiel beginnen</button><p class="hint" id="oSure" hidden>Das laufende Spiel wird beendet. Zum Bestätigen noch einmal tippen.</p>`);
    $('oLevel').value=D.level;
    $('oHelp').onchange=e=>{D.help=e.target.checked;save();if(!busy&&!g.over)draw()};
    $('oLevel').onchange=e=>{D.level=e.target.value;save()};
    $('oNew').onclick=()=>{if($('oSure').hidden){$('oSure').hidden=false;return}clearTimeout(timer);closeDlg();start()};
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
  progress:()=>({done:LESSONS.filter(l=>D.done[l.id]).length,all:LESSONS.length}),
  show([sub]){
    const i=LESSONS.findIndex(l=>l.id===sub);
    if(sub==='spiel')return game();
    if(i>=0)return lesson(i);
    overview();
  }});
}
