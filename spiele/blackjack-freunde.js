/* Blackjack mit Freunden: 2 bis 5 Spieler an einem Tisch, alle gegen denselben Geber. Wer nach der letzten Runde am meisten dazugewonnen hat, gewinnt.
   Die Regeln stehen in blackjack-regeln.js (Blackjack.Tisch), Raum und Verbindung in online-runde.js, Tisch und Knöpfe kommen vom normalen Blackjack (blackjack.css).
   Platz 0 bist immer du. Gesetzt wird der Reihe nach, den eigenen Einsatz darf man aber schon vorher festlegen (bereit). Dann wartet keiner lange. */
const blackjackFreunde=({D,NAME,plus,zeigt,rules})=>{
const B=Blackjack, T=B.Tisch;
const FARBE=['#e9b949','#d6a3ba','#93c5a3','#9cbbe0','#dcab7c'];
const ERG={ueber:'Überkauft',blackjack:'Gewonnen',verloren:'Verloren',gewonnen:'Gewonnen',gleich:'Gleichstand'};
const summe=B.summe;

function game(P){
  const K=P.netz;
  let g=P.game, alive=true, timer=null, zug=0, chips=[], bereit=false, fertig=false, seit=0, lastHead='', vorAlles=null;   // chips = was du gerade in den Kreis gelegt hast, vorAlles = was vor „Alles“ dalag
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const nm=p=>p?K.name(p):'Du', ich=()=>g.sitze[0], karten=k=>k.map(i=>g.schuh[i]);
  const vorn=()=>g.schuh[g.geber[0]];
  // Chips, die zum Setzen bereitliegen, und ein Betrag aus genau diesen Chips
  const kann=()=>B.hoechst({R:g.R,chips:ich().chips+(T.gesetzt(g,0)?ich().bet:0)});      // auch wenn der Einsatz schon liegt, sonst wechseln die Chips beim Warten
  const wahl=()=>B.auswahl(g.R,kann()), zerlege=n=>B.zerlege(n,wahl()), hoch=()=>!g.R.max||g.R.max>1000;   // hoch = es gibt den Knopf „Alles“
  const vorschlag=()=>{chips=zerlege(Math.max(g.R.min,Math.min(T.grenze(g,0),ich().bet||100)));bereit=false;vorAlles=null};

  /* ---------- Texte ---------- */
  function coach(){
    const dran=g.turn===0, wer=g.turn>0?nm(g.turn):'';
    if(g.phase==='setzen'){
      if(T.gesetzt(g,0))return [`${wer} setzt gerade`,`Dein Einsatz: ${betrag(ich().bet)}`];
      if(bereit)return [`${betrag(summe(chips))} sind festgelegt`,`${wer} setzt gerade, dann kommst du.`];
      return ['Dein Einsatz',ich().neu?'Deine Chips waren weg, du hast 1.000 neue bekommen.':dran?g.R.max?`Mindestens ${betrag(g.R.min)}, höchstens ${betrag(T.grenze(g,0))}.`:`Mindestens ${betrag(g.R.min)}, nach oben kein Limit.`:`${wer} setzt gerade. Leg deinen schon fest.`];
    }
    if(g.phase==='geber')return ['Der Geber ist dran',g.offen?'Bis 16 muss er ziehen, ab 17 stehen.':'Er deckt seine zweite Karte auf.'];
    if(g.phase==='ende'){
      const n=T.plus(g,0), d=B.zaehl(karten(g.geber)).n, bj=B.istBJ(karten(g.geber));
      return [n>0?'Gewonnen!':n<0?'Verloren':'Unentschieden',bj?'Der Geber hat Blackjack.':d>21?`Der Geber hat sich mit ${d} überkauft.`:`Der Geber hat ${d}.`];
    }
    if(!dran)return [`${wer} ist dran`,`Der Geber zeigt ${zeigt(vorn())}.`];
    const h=ich().hands, {n,weich}=B.zaehl(karten(h[g.akt].k));
    return [`${h.length>1?`Hand ${g.akt+1} von ${h.length}: `:'Du hast '}${weich?'weiche ':''}${n}`,`Der Geber zeigt ${zeigt(vorn())}.`];
  }

  /* ---------- Zeichnen ---------- */
  const karte=i=>card(g.schuh[i]).replace(/data-id="[^"]*"/,`data-id="k${i}"`);      // jede Karte gibt es sechsmal, deshalb zählt ihre Nummer im Schuh
  const blatt=(k,mehr='')=>`<span class="bj-reihe" style="--k:${k.length+(mehr?1:0)}">${k.map(karte).join('')}${mehr}</span>`;
  const zahl=(s,h)=>{const n=B.zaehl(karten(h.k)).n, bj=B.natur({hands:s.hands,schuh:g.schuh},h);return `<b class="bj-zahl ${n>21?'bj-zu':bj?'bj-nat':''}">${bj?'BJ':n}</b>`};
  const ergHtml=(h,lang,kurz)=>`<span class="bj-erg ${h.erg.plus>0?'bj-plus':h.erg.plus<0?'bj-minus':''}">${lang?ERG[h.erg.art]+' ':''}<b>${h.erg.plus?plus(h.erg.plus,kurz):lang?'':'±0'}</b></span>`;
  const geld=(n,kurz)=>`<span class="bj-geld">${stapel(n,4)}<b>${kurz?kurzBetrag(n,kurz):betrag(n)}</b></span>`;   // kurz = ab diesem Betrag kurz schreiben (12,5k)
  const zustand=h=>B.zaehl(karten(h.k)).n>21?'bj-aus':h.erg?.art==='verloren'?'bj-verl':'';
  function handHtml(h,i){
    const s=ich(), dran=g.phase==='spielen'&&g.turn===0&&i===g.akt;
    return `<div class="bj-hand ${dran?'bj-dran':g.phase==='spielen'&&g.turn===0?'bj-ruht':''} ${zustand(h)}" role="group" aria-label="Deine Hand">${blatt(h.k)}${zahl(s,h)}<span class="bj-fuss">${h.erg?ergHtml(h,s.hands.length<2||s.hands.length<3&&Math.abs(h.erg.plus)<10000,s.hands.length>2&&1000):geld(h.bet,s.hands.length>2&&1000)}</span></div>`;
  }
  // Ein Mitspieler: Bild, Name und Chips, darunter seine Karten. Bei mehreren Händen liegt nur die offen da, die gerade dran ist
  function gast(p){
    const s=g.sitze[p], dran=g.turn===p, viele=s.hands.length>1, offen=dran?g.akt:-1;
    const unten=!s.hands.length?T.gesetzt(g,p)?geld(s.bet,10000):`<small>${dran?'setzt …':''}</small>`
      :`<span class="bj-gh">${s.hands.map((h,i)=>viele&&i!==offen?zahl(s,h):`<span class="bj-gk ${zustand(h)}">${blatt(h.k)}${zahl(s,h)}</span>`).join('')}</span>
        <span class="bj-gf">${g.phase==='ende'?ergHtml({erg:{plus:T.plus(g,p)}},false,10000):kurzBetrag(s.hands.reduce((a,h)=>a+h.bet,0))}</span>`;
    return `<div class="bj-gast ${dran?'bj-gdran':''}" data-platz="${p}" role="group" aria-label="${nm(p)}, ${betrag(s.chips)} Chips"><div class="bj-gw">${robo(dran,false,FARBE[p],K.zeichen(p))}<span><b>${nm(p)}</b><small>${kurzBetrag(s.chips)}</small></span></div>${unten}</div>`;
  }
  function tisch(){
    const G=karten(g.geber), n=g.offen?B.zaehl(G).n:G.length?B.wert(G[0]):0, s=ich(), da=T.gesetzt(g,0), e=da?s.bet:summe(chips);
    return `<div class="ca-tisch bj-tisch bj-real bj-freunde" data-phase="${g.phase}">
      <div class="bj-geber"><span class="bj-wer">${robo(g.phase==='geber',false,'#e9b949','G')}<small>Geber</small></span>
        <div class="bj-oben ${n>21?'bj-aus':''}" role="group" aria-label="Karten vom Geber${n?': '+n:''}">${G.length?`${g.offen?blatt(g.geber):blatt(g.geber.slice(0,1),back())}<b class="bj-zahl ${n>21?'bj-zu':''}">${g.offen&&B.istBJ(G)?'Blackjack':n}</b>`:'<p class="bj-satz">Blackjack zahlt 3 zu 2</p>'}</div>
        <span class="bj-schuh" aria-hidden="true"><span class="bj-kiste">${back()}<i></i></span><small>${g.schuh.length-g.pos}</small></span></div>
      <div class="bj-gaeste">${g.sitze.map((_,p)=>p?gast(p):'').join('')}</div>
      ${s.hands.length?`<div class="bj-haende" data-n="${s.hands.length}" style="--sp:${s.hands.map((_,i)=>s.hands.length>2&&g.turn===0&&i===g.akt?'1.5fr':'1fr').join(' ')}">${s.hands.map(handHtml).join('')}</div>`
        :`<div class="bj-kreis ${da||bereit?'bj-da':''}" role="img" aria-label="Dein Einsatz: ${betrag(e)}">${e?`${stapel(e)}<b>${betrag(e)}</b>`:'<span>Einsatz</span>'}</div>`}</div>`;
  }
  function knoepfe(){
    if(g.phase==='setzen'){
      const zu=T.gesetzt(g,0)||bereit;
      return `<div class="bj-chips">${wahl().map(w=>`<button type="button" class="bj-chip" data-chip="${w}" ${zu?'disabled':''} aria-label="${betrag(w)} Chips dazulegen">${chip(w)}</button>`).join('')}${hoch()?`<button type="button" class="bj-chip bj-alles" data-act="alles" ${zu?'disabled':''}>${kann()===g.R.max?'Max':'Alles'}</button>`:''}</div>
        ${bereit?'<button type="button" class="btn ghost" data-act="aendern">Ändern</button>':`<button type="button" class="btn ghost" data-act="weg" ${zu||!chips.length?'disabled':''}>Zurücknehmen</button>`}
        <button type="button" class="btn" data-act="los" ${zu?'disabled':''}>${zu?'Warte …':g.turn===0?'Setzen':'Festlegen'}</button>`;
    }
    if(g.phase==='ende'){const n=T.plus(g,0);return `<p class="bj-bilanz">Diese Runde <b class="${n>0?'bj-gut':''}">${n?plus(n):'±0'}</b></p><button type="button" class="btn bj-weiter" data-act="weiter">${g.over?'Zum Ergebnis':'Nächste Runde'}</button>`}
    const d=T.erlaubt(g,0);
    return ['ziehen','stehen','doppel','teilen'].map(z=>`<button type="button" class="btn ghost" data-zug="${z}" ${d[z]?'':'disabled'}>${NAME[z]}</button>`).join('');
  }
  function kopf(){
    const c=ich().chips-(T.gesetzt(g,0)?0:summe(chips)), r=T.rang(g).find(x=>!x.p), text=`Runde ${g.runde} von ${g.R.runden}`;
    return `<div class="g-top"><div class="bj-kasse" role="img" aria-label="Du hast ${betrag(c)} Chips. ${text}"><span class="bj-vorrat">${stapel(Math.max(5,c),5)}</span><span class="bj-stand"><b>${betrag(c)}</b><small>${text}</small></span></div>
      <span class="bj-platz"><small>Bilanz ${r.d?plus(r.d):'±0'}</small><b>Platz ${r.platz}</b></span></div>`;
  }
  // Zeichnet den Stand und lässt neue Karten aus dem Schuh fliegen. Rückgabe: wann die letzte liegt (ms)
  function draw(erst){
    leiste();
    const alt=erst?new Map():spots(main), loch=!erst&&!!main.querySelector('.bj-oben .back'), [head,txt]=coach();
    const html=`${kopf()}${tisch()}${coachHtml({real:P.level,mine:g.turn===0||g.phase==='ende',head,txt})}<div class="bj-acts" data-phase="${g.phase}">${knoepfe()}</div>`;
    if(erst)main.innerHTML=html;else umbau(html);
    if(head!==lastHead){if(!erst)pop(main.querySelector('.coach .bubble'));lastHead=head}
    if(erst||calm.matches)return 0;
    let t=0;const schuh=kasten(main.querySelector('.bj-schuh .pc')), G=[...main.querySelectorAll('.bj-oben .pc')], mein=[...main.querySelectorAll('.bj-haende .pc')], gaeste=[...main.querySelectorAll('.bj-gast')].map(e=>[...e.querySelectorAll('.pc')]);
    const plaetze=[mein,...gaeste], neu=[];
    // Austeilen reihum wie am echten Tisch, sonst einfach der Reihe nach
    const folge=alt.size?[...plaetze.flat(),...G]:[0,1].flatMap(i=>[...plaetze.map((_,k)=>plaetze[(g.anf+k)%g.n][i]),G[i]]).filter(Boolean);
    for(const el of folge){
      const o=alt.get(el.dataset.id), zu=el.classList.contains('back');
      if(o)flyFrom(el,o);
      else if(zu&&loch)continue;
      else if(loch&&el===G[1]){anim(el,[{transform:'perspective(500px) rotateY(90deg) scale(1.1)'},{transform:'none'}],420);t+=300}
      else{neu.push(el);flyFrom(el,schuh,zu?{lift:6,ms:430,delay:t}:{flip:true,ms:430,delay:t});t+=alt.size?170:95}
    }
    if(neu.length)t+=335;
    // Zahlen erst zeigen, wenn die Karte liegt
    new Set(neu.map(e=>e.closest('.bj-hand,.bj-gk,.bj-oben'))).forEach(b=>anim(b?.querySelector('.bj-zahl'),[{opacity:0},{opacity:0,offset:.99},{opacity:1}],Math.max(200,t-60)));
    return t;
  }
  // Chips fliegen von a nach b (nur Schmuck). Gemessen wird sofort, der Rest läuft von selbst
  function flug(a,b,n,wann=0){
    if(calm.matches||!a||!b)return;
    const m=kasten(main), x=kasten(a), y=kasten(b), e=document.createElement('span'), p=(r,w)=>`translate(${r.left+r.width/2-m.left-12}px,${r.top+r.height/2-m.top-12+w}px)`;
    e.className='zug bj-fx bj-flug';e.innerHTML=stapel(n,4);main.append(e);
    e.animate([{transform:p(x,0),opacity:1},{transform:p({left:(x.left+y.left)/2,top:(x.top+y.top)/2,width:(x.width+y.width)/2,height:(x.height+y.height)/2},-22)+' scale(1.12)',opacity:1,offset:.5},{transform:p(y,0),opacity:1,offset:.92},{transform:p(y,0),opacity:0}],{duration:520,delay:wann,easing:'ease-in-out',fill:'backwards'}).onfinish=()=>e.remove();
  }
  const bild=p=>main.querySelector(p?`.bj-gast[data-platz="${p}"] .robo`:'.bj-vorrat'), feld=p=>main.querySelector(p?`.bj-gast[data-platz="${p}"]`:'.bj-haende,.bj-kreis');

  /* ---------- Ablauf ---------- */
  // Stand weiterschalten und zeigen. fn gibt den neuen Stand zurück oder null (nicht erlaubt)
  function wandel(fn){
    const alt=g, neu=fn();if(!neu)return null;
    g=neu;zug++;
    if(g.phase==='setzen'&&g.runde!==alt.runde)vorschlag();
    const t=draw();
    if(alt.phase==='setzen'&&alt.turn>=0)flug(bild(alt.turn),feld(alt.turn),g.sitze[alt.turn].bet);
    if(alt.phase==='setzen'&&g.phase!=='setzen'){                              // Blackjack auf die ersten zwei Karten
      const s=ich();if(B.natur({hands:s.hands,schuh:g.schuh},s.hands[0]))later2(()=>{const r=main.querySelector('.bj-haende .bj-reihe');if(!r)return;zGlanz([...r.children]);zFunken(main.querySelector('.bj-tisch'),r,16);zRuf(main.querySelector('.bj-tisch'),'Blackjack',60,1100)},t);
    }
    if(g.phase==='ende'&&alt.phase==='geber')g.sitze.forEach((s,p)=>{
      const n=T.plus(g,p);if(!n)return;
      n>0?flug(main.querySelector('.bj-wer .robo'),bild(p),n,250+p*70):flug(feld(p),main.querySelector('.bj-wer .robo'),-n,120+p*70);
      if(!p&&n>0)zGlanz([...main.querySelectorAll('.bj-haende .pc')],200);
    });
    schritt(t);return g;
  }
  const uhren=new Set(), later2=(fn,ms)=>{const u=setTimeout(()=>{uhren.delete(u);if(alive)fn()},ms);uhren.add(u)};
  function schritt(t=0){
    seit=Date.now();
    if(g.phase==='ende')return g.over?later(schluss,t+4200):later(naechste,t+7000);      // keiner wartet auf den, der nicht weitertippt
    if(g.phase==='geber')return later(()=>wandel(()=>K.weiter()),t+650);
    if(g.turn===0){if(g.phase==='setzen'&&bereit)later(setze,Math.max(t,200));else clearTimeout(timer);return}
    const bei=zug, z=K.zugVon();                                                          // Mitspieler oder Computer
    later(async()=>{const m=await z;if(alive&&zug===bei)wandel(()=>K.tu(m))},t+(g.phase==='setzen'?300:550)*(K.mensch(g.turn)?.4:1));
  }
  const naechste=()=>wandel(()=>K.weiter());
  const passt=()=>{const s=summe(chips);return s>=g.R.min&&s<=T.grenze(g,0)};
  function setze(){if(g.phase==='setzen'&&g.turn===0&&passt())wandel(()=>K.tu({setz:summe(chips)}))}
  function schluss(){
    if(fertig)return;fertig=true;
    const l=T.rang(g), ich=l.find(x=>!x.p), erste=l.filter(x=>x.platz===1), win=ich.platz===1;
    K.ende({win,punkte:erste.map(x=>x.p),title:win?erste.length>1?'Geteilter Sieg!':'Gewonnen!':`Platz ${ich.platz} von ${g.n}`,
      pics:karlo(win?'cheer':'sad')+l.filter(x=>x.p).slice(0,win?0:1).map(x=>robo(false,false,FARBE[x.p],K.zeichen(x.p))).join(''),
      text:`Nach ${g.runde} Runden:<br>${l.map(x=>`${x.platz}. ${x.p?nm(x.p):'<b>Du</b>'} ${x.d?plus(x.d):'±0'}`).join('<br>')}`});
  }
  function opts(){
    if(fertig)return;
    gameOpts({D:P,extra:`<p class="hint">Alle spielen gegen den Geber. Wer nach ${g.R.runden} Runden am meisten dazugewonnen hat, gewinnt. Höchster Einsatz: ${g.R.max?betrag(g.R.max):'kein Limit'}. Gehen dir die Chips aus, bekommst du 1.000 neue, sie zählen aber gegen dich.</p><h3>Kartendesign</h3>${blattWahl()}`,redraw:()=>{if(alive&&!fertig)draw()}});
  }
  main.onclick=e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const a=b.dataset.act;
    if(a==='rules')return rules();
    if(a==='opts')return opts();
    if(fertig)return;
    if(a==='weiter'&&g.phase==='ende'&&Date.now()-seit>350)return g.over?schluss():naechste();
    if(g.phase==='setzen'&&!T.gesetzt(g,0)){
      if(a==='aendern'){bereit=false;if(!g.turn)clearTimeout(timer);return draw()}
      if(bereit)return;
      const w=+b.dataset.chip;
      if(w){
        if(summe(chips)+w>T.grenze(g,0)){shake(b);return hinweis(`Mehr als ${betrag(T.grenze(g,0))} gehen hier nicht.`)}
        chips.push(w);vorAlles=null;draw();return huepf();
      }
      if(a==='alles'){if(summe(chips)<T.grenze(g,0)){vorAlles=chips;chips=zerlege(T.grenze(g,0));draw();huepf()}return}
      if(a==='weg'){if(vorAlles){chips=vorAlles;vorAlles=null}else chips.pop();return draw()}        // „Alles“ lässt sich in einem Schritt zurücknehmen
      if(a==='los'){
        if(!passt())return hinweis(`Leg mindestens ${betrag(g.R.min)} Chips in den Kreis.`);
        if(g.turn===0)return setze();
        bereit=true;draw();
      }
      return;
    }
    if(b.dataset.zug&&g.turn===0&&Date.now()-seit>250)wandel(()=>K.tu({zug:b.dataset.zug}));
  };
  const hinweis=t=>{const p=main.querySelector('.coach p');if(p){p.textContent=t;shake(main.querySelector('.coach .bubble'))}};
  const huepf=()=>anim(main.querySelector('.bj-kreis .ca-stapel'),[{transform:'translateY(-10px)'},{transform:'none'}],220);

  if(T.gesetzt(g,0))chips=[];else vorschlag();
  if(g.over)schluss();
  else{draw(true);schritt(K.frisch?500:300)}
  return ()=>{alive=false;clearTimeout(timer);uhren.forEach(clearTimeout);main.onclick=null};
}

return onlineRunde({id:'blackjack',version:2,D,plaetze:[2,3,4,5],game,
  figuren:[{name:'Fuchs',zeichen:'C'},{name:'Resi',zeichen:'R'},{name:'Sepp',zeichen:'S'},{name:'Xaver',zeichen:'X'},{name:'Vroni',zeichen:'V'}],
  einst:[{k:'runden',text:'Runden',werte:[5,10,20].map(n=>[String(n),`${n} Runden`]),std:'10'},
    {k:'max',text:'Höchster Einsatz',klein:'Mehr heißt: spannender bis zum Schluss',werte:[...[200,500,1000].map(n=>[String(n),betrag(n)]),['0','Kein Limit']],std:'500',
      frei:{name:'Eigenes Limit',klein:`${T.MIN} bis ${betrag(B.LIMIT_MAX)}, in Zehnerschritten`,sauber:n=>B.limit(n,T.MIN),text:betrag}}],
  neu:(e,n,w,rnd)=>T.create({n,w,runden:+e.runden,max:+e.max},rnd),
  dran:g=>g.phase==='setzen'||g.phase==='spielen'?g.turn:-1,auto:T.auto,weiter:T.schritt,zug:T.apply,
  code:m=>m.setz?'setz '+m.setz:m.zug,lies:t=>t.startsWith('setz ')?{setz:+t.slice(5)}:{zug:t},
  bot:async(g,p,e)=>T.computer(g,p,e.stufe),drehen:T.drehen});
};
