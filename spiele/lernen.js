/* Der Baukasten für jedes Spiel: Übersicht mit Lernpfad, Lektionen und Spiel-Einstellungen.
   Ein Spiel ruft course({...}) auf und bekommt alles fertig zurück (siehe Ende von durak.js).

   Schritte einer Lektion:
     info   = kurz erklären (title, text)
     pick   = Karte(n) antippen (hand, ok: richtige Karten; mehrere = alle finden)
     choice = Frage mit Antworten (opts, ok: Nummer der richtigen)
     dazu passend Karten zeigen: show (Reihe) · pairs [unten, oben] · attack (Angriff) · table (Karten auf dem Tisch, cap = Überschrift)
   Weitere Arten bringt ein Spiel selbst mit (kinds), z. B. Schach: move = Zug machen.

   Nur wenn ein Spiel es braucht (bisher Schach):
     etappen   = [{name, text}], jede Lektion sagt mit etappe: 0, 1, …, wohin sie gehört
     Lektion mit seite() = eigene Seite im Lernpfad statt Schritten (z. B. ein Mini-Spiel) · nr / zeichen = was in der runden Station steht
     freunde() = Zeilen „Mit Freunden spielen“ ganz oben · zusatz() = eigene Zeilen unten in der Übersicht und bei der Stufenwahl
     vorPfad() = HTML vor dem Lernpfad · empfohlen() = Stufe, die in der Auswahl ein Schild bekommt */
const pairHtml=(p,trump)=>`<span class="pair">${card(p[0],{trump})}${p[1]?card(p[1],{trump,cls:'on'}):''}</span>`;
/* Zwei Arten zu spielen, beide mit derselben Funktion game(P):
     #spiel/spiel  = Übungsspiel mit Karlo   (P = D, der Speicher des Spiels)
     #spiel/partie = normales Spiel ohne Hilfe (P = D.partie, mit P.real = true). Die Stufe wählt man unter #spiel/stufen */
const LEVELS=[['leicht','Leicht'],['mittel','Mittel'],['schwer','Schwer']], LEVEL_NAME={anfang:'Sehr leicht',...Object.fromEntries(LEVELS),elo:'Mitwachsend',online:'Online'}, LEVEL_COLOR={anfang:'#6cb9e6',leicht:'#7ddc9a',mittel:'#ffc93c',schwer:'#ff6f59',elo:'#b79cff',online:'var(--accent)'};   // anfang und elo: Zusatz-Stufen, bisher nur bei Schach
const roboCol=P=>P.real?LEVEL_COLOR[P.level]:undefined;                    // Plakette des Computers in der Farbe der Stufe
const ROW=112;   // Höhe einer Station im Lernpfad (gleicher Wert in style.css)

function course(o){
  const {id,name,D,lessons}=o;
  if(D.level==='normal')D.level='mittel';                                 // hieß früher so
  const P=D.partie=Object.assign({id,real:true,help:false,level:'leicht',me:'w',dealer:null,game:null,stats:{}},D.partie);
  const href=i=>i<lessons.length?`#${id}/${lessons[i].id}`:`#${id}/spiel`;

  /* ---------- Übersicht: oben spielen (allein, mit Freunden), darunter lernen, zuletzt das Übungsspiel ---------- */
  // Lernpfad: Spielchips links und rechts, dazwischen eine gestrichelte Schlangenlinie. von = Nummer der ersten Station in lessons
  const pfad=(ls,von,next)=>`<svg class="trail" viewBox="0 0 100 ${ls.length*ROW}" preserveAspectRatio="none" aria-hidden="true">${ls.slice(1).map((l,i)=>{
          const y=i*ROW+ROW/2, a=i%2?86:14, b=100-a;return `<path class="${D.done[ls[i].id]?'done':''}" d="M${a} ${y}C${a} ${y+ROW*.75} ${b} ${y+ROW*.25} ${b} ${y+ROW}"/>`}).join('')}</svg>
      <ol class="path">${ls.map((l,j)=>{const i=von+j;return `<li><a class="step ${D.done[l.id]?'done':i===next?'next':''}" href="${href(i)}">
          <span class="chip-no"><span>${D.done[l.id]?'✓':l.zeichen||(l.nr??i+1)}</span></span><span class="g-txt"><b>${l.name}</b><span>${l.sub}</span></span>${i===next?`<span class="here">${karlo()}</span>`:''}</a></li>`}).join('')}</ol>`;
  // In Etappen: auf- und zuklappbar, offen ist die, in der es weitergeht
  const etappen=next=>o.etappen.map((e,k)=>{
    const ls=lessons.filter(l=>l.etappe===k), von=lessons.indexOf(ls[0]), n=ls.filter(l=>D.done[l.id]).length;
    return `<details class="card sc-etappe" name="etappe" ${lessons[next]?.etappe===k?'open':''}><summary><span class="g-txt"><b>${k+1}. ${e.name}</b><span>${e.text}</span></span><small>${n===ls.length?'✓ geschafft':`${n} von ${ls.length}`}</small></summary>
      <div class="sc-weg">${pfad(ls,von,next)}</div></details>`}).join('');
  const pfadBox=next=>`<div class="pfad">${pfad(lessons,0,next)}</div>`;
  function overview(){
    const next=lessons.findIndex(l=>!D.done[l.id]), n=lessons.filter(l=>D.done[l.id]).length;
    const spielKarte=`<a class="card play-card" href="#${id}/spiel"><span class="g-txt"><b>${D.game?'Übungsspiel fortsetzen':o.spielName||'Übungsspiel mit Karlo'}</b>
        <span>${D.played?`${D.played===1?'1 Spiel':D.played+' Spiele'} gespielt, ${o.score()}`:o.spielText||'Mit Coach, der dir jeden Schritt erklärt.'}</span></span><span class="go" aria-hidden="true">→</span></a>`;
    main.innerHTML=`<div class="hero-d"><div class="fan" aria-hidden="true">${o.hero}</div>
        <h2>${name}</h2><p>${o.intro}</p>
        <a class="btn wide" href="#${id}/${P.game?'partie':'stufen'}">${P.game?`Partie fortsetzen (${LEVEL_NAME[P.level]})`:'Spielen'}</a>${o.freunde?o.freunde():''}</div>
      <div class="path-box"><div class="lern-h"><h3>Lernen</h3><span>${next<0?'Alles geschafft':n?`${n} von ${lessons.length} geschafft`:'Schritt für Schritt, ohne Vorwissen'}</span>${next<0?'':`<a class="btn" href="${href(next)}">${n?'Weiterlernen':'Los geht’s'}</a>`}</div>
        ${o.vorPfad?o.vorPfad():''}${o.etappen?etappen(next):pfadBox(next)}${spielKarte}</div>
      <button type="button" class="btn ghost wide" data-rules>Spickzettel: alle Regeln auf einen Blick</button>${o.zusatz?o.zusatz():''}`;
    main.querySelector('[data-rules]').onclick=o.rules;
    rise([main.firstElementChild,...main.querySelectorAll('.play-card,.btn.ghost')]);
    // Karten fächern auf, dann ploppen die Stationen nacheinander herein
    main.querySelectorAll('.fan>*').forEach((el,i)=>anim(el,[{transform:'translateX('+(1-i)*46+'px) translateY(-60px) rotate(0deg)',opacity:0},{transform:'translateX('+(1-i)*46+'px)',opacity:1,offset:.45}],850,100));
    main.querySelectorAll('.chip-no').forEach((el,i)=>anim(el,[{transform:'scale(0) rotate(-160deg)'},{transform:'scale(1.15) rotate(10deg)',offset:.7},{transform:'none'}],560,250+i*70));
    main.querySelectorAll('.step .g-txt,.trail path').forEach((el,i)=>anim(el,[{opacity:0},{}],400,350+i*50));
    hop(main.querySelector('.here .karlo'));
  }

  /* ---------- Normales Spiel: Stufe wählen ---------- */
  function stufen(){
    main.innerHTML=`<div class="hero-d"><h2>Spielen</h2><p>${o.frage||'Ohne Tipps und ohne Karlo. Wie stark soll der Computer sein?'}</p></div>
      ${o.farbe?`<label class="set-row farbe"><span>Deine Farbe</span><select id="pMe"><option value="w">Weiß</option><option value="b">Schwarz</option><option value="z">Zufall</option></select></label>`:''}
      ${o.zusatz?o.zusatz():''}
      ${Object.keys(LEVEL_NAME).filter(v=>o.stufen[v]).map((v,i)=>{const n=LEVEL_NAME[v], s=P.stats[v];return `<button type="button" class="card stufe" data-level="${v}"><span class="st-fig">${robo(false,false,LEVEL_COLOR[v],v==='elo'?'↗':['I','II','III','IV'][i])}</span>
        <span class="g-txt"><b>${n}${o.empfohlen?.()===v?' <i class="sc-tipp">Empfohlen</i>':''}</b><span>${typeof o.stufen[v]==='function'?o.stufen[v]():o.stufen[v]}</span><small>${s?`${s.w} von ${s.n} gewonnen${s.u?`, ${s.u} unentschieden`:''}`:'Noch nicht gespielt'}</small></span>${s&&s.w&&v!=='elo'?'<i class="st-star" role="img" aria-label="schon geschafft">★</i>':'<span class="go" aria-hidden="true">→</span>'}</button>`}).join('')}
      ${o.fair?`<p class="hint">${o.fair}</p>`:''}`;
    if(o.farbe){$('pMe').value=P.me;$('pMe').onchange=e=>{P.me=e.target.value;save()}}
    const los=v=>{P.level=v;P.game=null;save();location.hash=`#${id}/partie`};
    main.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{
      if(!P.game)return los(b.dataset.level);
      openDlg(`<div class="sheet-head"><h2>Du hast noch eine Partie offen</h2></div><p>Stufe ${LEVEL_NAME[P.level]}. Fängst du neu an, ${o.begonnen(P.game)?'zählt sie als verloren':'ist sie weg'}.</p>
        <a class="btn wide" href="#${id}/partie">Weiterspielen</a><button type="button" class="btn ghost wide" id="pNeu">Aufgeben und neu anfangen</button>`);
      $('pNeu').onclick=()=>{if(!P.game)return;if(o.begonnen(P.game))zaehle(P,-1);closeDlg();los(b.dataset.level)};
    });
    rise(main.children);main.querySelectorAll('.st-fig svg').forEach(hop);
  }

  /* ---------- Eine Lektion ---------- */
  // X = Übung statt Lektion: {name, steps, kopf(at), falsch(at), geloest(at), fertig({box,fb,talk})} (Schach: tägliche Kurzübung)
  function lesson(i,X){
    const L=X||lessons[i];let at=0;
    main.innerHTML=`<div class="l-head"><b>${X?X.name:`${L.nr??i+1}. ${L.name}`}</b><span class="bar"><i></i></span></div><div class="card l-card" id="step"></div><div class="talk l-talk"><button type="button" class="buddy" aria-label="Karlo">${karlo()}</button><div class="fb" id="fb" aria-live="polite"></div></div>`;
    const box=$('step'), fb=$('fb'), talk=main.querySelector('.l-talk');
    const bar=n=>main.querySelector('.l-head i').style.transform=`scaleX(${n/L.steps.length})`;
    const nextBtn=()=>`<button type="button" class="btn wide" data-next>${at<L.steps.length-1?'Weiter':X?'Fertig':'Lektion abschließen'}</button>`;
    // more: bei „richtig“ = es fehlt noch etwas, bei „falsch“ = nur ein Hinweis, zählt nicht als Fehler
    const say=(ok,txt,more)=>{if(!ok&&!more)X?.falsch?.(at);fb.innerHTML=`<div class="bubble say ${ok?'good':'bad'}"><p>${txt}</p></div>${ok&&!more?nextBtn():''}`;
      mood(talk,ok?'cheer':'oops');pop(fb.firstChild);hopSmall(talk.querySelector('.karlo'),ok);
      if(ok&&!more){bar(at+1);fb.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})}};
    const solve=txt=>{X?.geloest?.(at);box.firstElementChild.classList.add('solved');say(true,txt)};
    const api={box,say,solve};
    const kind=s=>o.kinds&&Object.keys(o.kinds).find(k=>s[k]);
    function draw(){
      const s=L.steps[at], t=s.trump??o.trump, k=kind(s);bar(at);if(X?.kopf)main.querySelector('.l-head b').textContent=X.kopf(at);
      const cards=a=>a.map(c=>card(c,{trump:t})).join('');
      const table=(o.view?o.view(s):'')+(s.attack?`<div class="l-row"><span class="cap">Angriff</span>${card(s.attack,{trump:t})}</div>`:s.pairs?`<div class="l-row">${s.pairs.map(p=>pairHtml(p,t)).join('')}</div>`
        :s.table?`<div class="l-row"><span class="cap">${s.cap||'Auf dem Tisch'}</span>${cards(s.table)}</div>`:'');
      const show=s.show?`<div class="l-row small">${s.attack||s.table?'<span class="cap">Deine Karten</span>':''}${cards(s.show)}</div>`:'';
      if(k)box.innerHTML=`<p class="q">${s.q}</p>${o.kinds[k].html(s)}`;
      else if(s.info)box.innerHTML=`${table}${show}<h2>${s.title}</h2><p>${s.text}</p>`;
      else if(s.pick)box.innerHTML=`<p class="q">${s.q}</p>${table}<div class="l-row hand"><span class="cap">${s.handCap||'Deine Karten'}</span>${s.hand.map(c=>card(c,{trump:t,btn:1})).join('')}</div>`;
      else box.innerHTML=`<p class="q">${s.q}</p>${table}${show}<div class="opts${s.neben?' neben':''}">${s.opts.map((x,n)=>`<button type="button" class="opt" data-opt="${n}">${x}</button>`).join('')}</div>`;
      mood(talk,s.info?'happy':'think');
      fb.innerHTML=s.info?nextBtn():`<div class="bubble say">${k?o.kinds[k].hint:s.pick?'Tipp auf eine Karte!':'Was meinst du?'}</div>`;
      // Neue Seite wird wie eine Karte hereingelegt, danach werden die Karten darin ausgeteilt
      anim(box,[{opacity:0,transform:'translateX(70%) rotate(9deg)'},{opacity:1,transform:'none'}],520);
      box.querySelectorAll('.pc').forEach((el,n)=>anim(el,el.classList.contains('on')
        ?[{opacity:0,transform:'translate(50px,-90px) rotate(30deg) scale(1.5)'},{opacity:1,transform:'scale(1.12)',offset:.75},{}]
        :[{opacity:0,transform:'translateY(-40px) rotate(-14deg) scale(.7)'},{opacity:1}],el.classList.contains('on')?620:420,el.classList.contains('on')?650:220+n*70));
      if(k&&o.kinds[k].start)o.kinds[k].start(s,api);
    }
    box.onclick=e=>{
      const s=L.steps[at], k=kind(s), c=e.target.closest('[data-card]'), a=e.target.closest('[data-opt]');
      if(box.querySelector('.solved'))return;                       // schon gelöst
      if(k)return o.kinds[k].click(e,s,api);
      if(c&&s.pick&&!c.classList.contains('right')){
        const cid=c.dataset.card;
        if(!s.ok.includes(cid)){shake(c);say(false,s.badMap?.[cid]||s.bad||o.whyNot(cid,s));return}
        c.classList.add('right');
        const target=s.attack&&box.querySelector('.l-row .pc');
        if(target){                                                  // Verteidigen: deine Karte fliegt auf den Angriff
          const dx=target.offsetLeft-c.offsetLeft, dy=target.offsetTop-c.offsetTop, end=`translate(${dx+18}px,${dy+16}px) rotate(5deg)`;
          c.style.zIndex=3;c.style.transform=end;
          anim(c,[{transform:'none'},{transform:`translate(${dx/2}px,${dy/2-30}px) rotate(-12deg) scale(1.3)`,offset:.5},{transform:end}],560);
          setTimeout(()=>confetti(target),calm.matches?0:420);
        }else{anim(c,[{transform:'none'},{transform:'translateY(-22px) rotate(-6deg) scale(1.15)',offset:.4},{transform:'none'}],480);confetti(c)}
        const left=s.ok.length-box.querySelectorAll('.right').length;
        if(left){say(true,`Richtig! ${left===1?'Eine fehlt':`${left} fehlen`} noch.`,true);return}
        solve(s.good);
      }
      if(a&&s.choice){
        if(+a.dataset.opt!==s.ok){a.classList.add('wrong');shake(a);say(false,s.badMap?.[a.dataset.opt]||s.bad);return}
        a.classList.add('right');confetti(a);solve(s.good);
      }
    };
    fb.onclick=e=>{
      if(!e.target.closest('[data-next]'))return;
      if(++at<L.steps.length){draw();scrollTo(0,0);return}
      if(X)return X.fertig({box,fb,talk});
      D.done[L.id]=true;save();setTimeout(Erfolge.pruefe,1200);
      const last=i===lessons.length-1;
      main.querySelector('.l-head i').style.transform='none';
      box.innerHTML=`<div class="stars" aria-hidden="true"><i>★</i><i>★</i><i>★</i></div><div class="big">${karlo('cheer')}</div><h2>${last?'Du kennst jetzt alle Regeln!':'Geschafft!'}</h2>
        <p>${last?'Zeit für dein erstes Spiel. Der Coach hilft dir bei jedem Zug.':`Als Nächstes: <b>${lessons[i+1].name}</b>`}</p>`;
      fb.innerHTML=`<a class="btn wide" href="${href(i+1)}">${last?'Übungsspiel starten':lessons[i+1].seite?'Zum Mini-Spiel':'Nächste Lektion'}</a><a class="btn ghost wide" href="#${id}">Zur Übersicht</a>`;
      talk.classList.add('end');confetti(null,true);scrollTo(0,0);hop(box.querySelector('.karlo'));
      box.querySelectorAll('.stars i').forEach((el,n)=>anim(el,[{transform:'scale(0) rotate(-180deg)',opacity:0},{transform:'scale(1.5) rotate(12deg)',opacity:1,offset:.6},{}],600,350+n*200));
    };
    draw();
  }

  return {begonnen:o.begonnen,gezaehlt:o.gezaehlt,beendet:o.beendet,progress:()=>({done:lessons.filter(l=>D.done[l.id]).length,all:lessons.length}),
    show([sub]){
      const i=lessons.findIndex(l=>l.id===sub);
      if(sub==='spiel')return o.game(D);
      if(sub==='partie')return o.game(P);
      if(sub==='stufen')return stufen();
      if(o.seiten?.[sub])return o.seiten[sub](X=>lesson(-1,X));                            // eigene Seite eines Spiels, z. B. #schach/elo
      if(i>=0)return lessons[i].seite?lessons[i].seite():lesson(i);
      overview();
    }};
}

/* ---------- Computer im Hintergrund nachdenken lassen (denker.js) ----------
   denken('Schach','computer',…) → Versprechen auf den Zug. Klappt der Hintergrund-Prozess nicht oder antwortet er 6 Sekunden nicht,
   wird wie früher direkt hier gerechnet. Wichtig beim Aufrufer: danach prüfen, ob die Stellung noch dieselbe ist */
const DENKER={Durak:()=>Durak,Schach:()=>Schach,Schafkopf:()=>Schafkopf,Watten:()=>Watten,Dame:()=>Dame,Mancala:()=>Mancala,Poker:()=>Poker,DreiReihen:()=>DreiReihen,Liars:()=>Liars,Romme:()=>Romme};   // Funktionen, weil nur geladene Spiele da sind
let denker=null, denkNr=0;
const denkWartet=new Map();
function denken(spiel,was,...werte){
  const hier=()=>DENKER[spiel]()[was](...werte);
  const aus=()=>{if(denker)denker.terminate();denker=null;[...denkWartet.values()].forEach(f=>f({fehler:1}))};
  return new Promise(ok=>{
    const nr=++denkNr, uhr=setTimeout(aus,6000);
    denkWartet.set(nr,a=>{denkWartet.delete(nr);clearTimeout(uhr);ok('zug' in a?a.zug:hier())});
    try{
      if(!denker){denker=new Worker('denker.js');denker.onmessage=e=>denkWartet.get(e.data.nr)?.(e.data);denker.onerror=aus}
      denker.postMessage({nr,spiel,was,werte});
    }catch(e){aus()}
  });
}

/* ---------- Bausteine für beide Spielarten ---------- */
// Ergebnis einer Partie zählen: 1 gewonnen, 0 unentschieden, -1 verloren
let lohn=null;                                                              // Münzen für die letzte Partie, endScreen zeigt sie einmal an
function zaehle(P,erg){
  if(P.netz)return;                                                      // Online-Runde: zählt dort selbst (online-runde.js)
  games[P.id]?.beendet?.(P.game,erg);                                   // beendet: Spiel darf sich die Partie merken, auch beim Aufgeben (Schach: Rückblick)
  P.game=null;
  if(P.real){const s=P.stats[P.level]=P.stats[P.level]||{n:0,w:0,u:0};s.n++;if(erg>0)s.w++;if(!erg)s.u++;games[P.id].gezaehlt?.(P,erg)}   // gezaehlt: Spiel darf mitrechnen (Schach: Elo)
  else{P.played++;if(erg>0)P.won=(P.won||0)+1}
  lohn={id:P.id,...Profil.partie({spiel:P.id,level:P.real?P.level:'uebung',erg})};
  save();
}
// Einstellungen (⋯). levels: [[wert,name],…], extra: weitere Zeilen, redraw: neu zeichnen, start: neues Spiel
function gameOpts({D,levels=LEVELS,levelHint,extra='',redraw,start,bind,hand}){
  if(hand){                                                                  // Handkarten selbst sortieren, siehe ordnen.js
    const b=bind;extra=`<div class="set-row"><span>Handkarten sortieren<small>Zieh eine Karte an die Stelle, wo du sie haben willst.</small></span><button type="button" class="btn ghost" id="oOrd" ${D.ord?'':'disabled'}>Automatisch</button></div>${extra}`;
    bind=()=>{b?.();$('oOrd').onclick=()=>{D.ord=null;save();$('oOrd').disabled=true;redraw()}};
  }
  if(D.netz)return D.netz.optionen(extra,bind);                            // Online-Runde: Fenster mit Raum, Mitspielern und Verlassen
  if(D.real){                                                                // normales Spiel: Stufe steht fest, nur Aufgeben geht
    const zaehlt=games[D.id].begonnen(D.game);
    openDlg(`<div class="sheet-head"><h2>Stufe ${LEVEL_NAME[D.level]}</h2><button type="button" class="btn ghost" data-close>Weiterspielen</button></div>${extra}
      <button type="button" class="btn ghost wide" id="oAuf">Partie ${zaehlt?'aufgeben':'beenden'}</button><p class="hint" id="oSure" hidden>${zaehlt?'Sie zählt dann als verloren. ':''}Zum Bestätigen noch einmal tippen.</p>`);
    $('oAuf').onclick=()=>{if($('oSure').hidden){$('oSure').hidden=false;return}
      if(!D.game)return closeDlg();                                          // inzwischen schon zu Ende gespielt
      if(zaehlt)zaehle(D,-1);D.game=null;save();location.hash=`#${D.id}/stufen`};
    if(bind)bind();
    return;
  }
  openDlg(`<div class="sheet-head"><h2>Übungsspiel</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <label class="set-row"><span>Hilfe vom Coach<small>zeigt, was erlaubt ist, und erklärt jeden Schritt</small></span><input type="checkbox" id="oHelp" ${D.help?'checked':''}></label>
    <label class="set-row"><span>Computer<small>${levelHint}</small></span><select id="oLevel">${levels.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>${extra}
    <button type="button" class="btn ghost wide" id="oNew">Neues Spiel beginnen</button><p class="hint" id="oSure" hidden>Das laufende Spiel wird beendet. Zum Bestätigen noch einmal tippen.</p>`);
  $('oLevel').value=D.level;
  $('oHelp').onchange=e=>{D.help=e.target.checked;save();redraw()};
  $('oLevel').onchange=e=>{D.level=e.target.value;save()};
  $('oNew').onclick=()=>{if($('oSure').hidden){$('oSure').hidden=false;return}closeDlg();start()};
  if(bind)bind();
}
// Karlo mit Sprechblase im Spiel
// (im normalen Spiel ohne Karlo: nur eine schmale Zeile mit dem Stand)
const coachHtml=({mine,tip,note,head,txt,face,real})=>real?`<div class="coach schmal ${mine?'you':''}"><div class="bubble" aria-live="polite"><b>${head}</b>${note||txt?`<p>${note||txt}</p>`:''}</div><span class="st-chip" style="--st:${LEVEL_COLOR[real]}">${LEVEL_NAME[real]}</span></div>`:`<div class="talk coach ${mine?'you':''}"><button type="button" class="buddy" aria-label="Karlo">${karlo(face||(tip?'cheer':mine?'happy':'think'))}</button>
  <div class="bubble" aria-live="polite">${note?`<p class="note">${note}</p>`:''}<b>${head}</b>${txt?`<p>${txt}</p>`:''}${tip?`<p class="tip">💡 ${tip}</p>`:''}</div></div>`;
// Karlo erklärt, warum etwas nicht geht
function coachNo(txt){
  const b=main.querySelector('.coach .bubble');mood(main.querySelector('.coach'),'oops');shake(main.querySelector('.karlo'));b.querySelector('.err')?.remove();
  b.insertAdjacentHTML('beforeend',`<p class="err">${txt}</p>`);
}
/* Die Leiste oben: „‹ Spiel“ links, „Regeln“ und „⋯“ rechts. Sie gehört zur Kopfzeile (index.html) und ist nur da, solange gespielt wird.
   leiste() = einschalten (macht jedes Spiel beim Zeichnen), leiste(false) = aus, leiste('Ziel',false) = anderer Text und ohne „⋯“.
   Antippen wird an das Spiel weitergereicht (main.onclick), als stünden die Knöpfe noch mitten im Spiel */
function leiste(text='Regeln',mehr=true){
  const l=$('leiste'), regeln=l.querySelector('[data-act=rules]'), opts=l.querySelector('[data-act=opts]');   // davor steht noch der Knopf für Reaktionen (online.js)
  l.hidden=!text;document.body.classList.toggle('spielt',!!text);
  if(text){if(regeln.textContent!==text)regeln.textContent=text;opts.hidden=!mehr}
}
$('leiste').onclick=e=>{if(e.target.closest('button'))main.onclick?.(e)};
// Schluss-Seite einer Partie
function endScreen(id,{pics,title,text,hint,win,extra=''},P){
  leiste(false);
  if(lohn?.id===id)extra+=Profil.lohnHtml(lohn);lohn=null;
  const s=P&&P.real&&P.stats[P.level], mehr=s&&win&&{anfang:'Leicht',leicht:'Mittel',mittel:'Schwer'}[P.level];
  if(s)hint=P.level==='elo'?hint:mehr?`Zu leicht? Dann probier die Stufe <b>${mehr}</b>.`:win?'Du hast die höchste Stufe geschlagen. Respekt!':'';
  main.innerHTML=`<div class="card l-card end"><div class="big duo">${pics}</div><h2>${title}</h2><p>${text}</p>${s?`<p class="st-erg"><b>${LEVEL_NAME[P.level]}</b> ${s.w} von ${s.n} gewonnen${s.u?`, ${s.u} unentschieden`:''}</p>`:''}${extra}${hint?`<p class="hint">${hint}</p>`:''}</div>
    <button type="button" class="btn wide" data-act="again">Nochmal spielen</button>${s?`<a class="btn ghost wide" href="#${id}/stufen">Andere Stufe</a>`:''}<a class="btn ghost wide" href="#${id}">Zur Übersicht</a>`;
  rise(main.children);main.querySelectorAll('.duo svg').forEach(hop);scrollTo(0,0);
  if(win)confetti(null,true);
}
const listOr=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' oder '+a[a.length-1];
