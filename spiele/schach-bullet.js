/* Bullet: Schach mit sehr wenig Zeit gegen den Computer (#schach/bullet). Wer keine Zeit mehr hat, verliert.
   Brett, Antippen und Vorab-Zug kommen aus derselben partie(k) wie „Zu zweit“ und online (freunde in schach.js), hier ist nur die Uhr und der Ablauf.
   Online gibt es dieselben Zeiten, dort führt online.js die Uhr. UHREN: 'Sekunden-Zuschlag pro Zug'.
   Gespeichert in D.bullet = {zeit, level, me, game:{zeit, level, me, moves, rest:[Weiß, Schwarz in ms]}, stats:{level:{n,w,u}}}
   Zählt nicht für die Elo, weil dort niemand nach der Uhr spielt. Verlässt man die Seite, steht die Uhr. */
const UHREN=[['60-0','1 Minute'],['120-1','2 Minuten + 1 Sekunde pro Zug'],['180-0','3 Minuten'],['300-0','5 Minuten']];
const schachBullet=({D,freunde,STUFEN,merken})=>{
  const S=Schach, B=D.bullet=Object.assign({zeit:'180-0',level:'leicht',me:'z',game:null,stats:{}},D.bullet);
  const kurz=z=>{const [s,p]=z.split('-').map(Number);return `${s/60} Min${p?` + ${p} s`:''}`};
  const summe=()=>Object.values(B.stats).reduce((a,x)=>({n:a.n+x.n,w:a.w+x.w}),{n:0,w:0});
  const zeile=()=>{const s=summe();return `<a class="card el-link" href="#schach/bullet"><span class="g-txt"><b>Bullet</b><span>${B.game?'Partie läuft noch, die Uhr steht':s.n?`${s.w} von ${s.n} gewonnen`:'Schnelles Schach mit Uhr'}</span></span><span class="go" aria-hidden="true">→</span></a>`};

  function wahl(){
    leiste(false);
    main.innerHTML=`<div class="hero-d"><h2>Bullet</h2><p>Schach mit Uhr. Ist deine Zeit um, hast du verloren, egal wie gut du stehst.</p></div>
      <div class="card el-card"><div class="bu-wahl" role="group" aria-label="Zeit pro Spieler">${UHREN.map(([w])=>{const [s,p]=w.split('-').map(Number);return `<button type="button" data-zeit="${w}" aria-pressed="${B.zeit===w}"><b>${s/60}</b><span>${s===60?'Minute':'Minuten'}</span>${p?`<small>+${p} s pro Zug</small>`:''}</button>`}).join('')}</div>
        <label class="set-row"><span>Computer</span><select id="bLevel">${STUFEN.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>
        <label class="set-row"><span>Deine Farbe</span><select id="bMe"><option value="z">Zufall</option><option value="w">Weiß</option><option value="b">Schwarz</option></select></label>
        ${B.game?`<button type="button" class="btn wide" data-act="weiter">Partie fortsetzen (${kurz(B.game.zeit)})</button><button type="button" class="btn ghost wide" data-act="los">Neu anfangen</button>`:'<button type="button" class="btn wide" data-act="los">Los geht’s</button>'}</div>
      <div class="card el-card"><h3>So geht es</h3><p>Die Uhr läuft, sobald beide einmal gezogen haben. Während der Computer überlegt, kannst du deinen nächsten Zug schon antippen: Er wird sofort gespielt und kostet fast keine Zeit.</p>
        <p class="hint">Neu hier? Fang mit 5 Minuten an. Bullet zählt nicht für deine Elo. Mit Freunden geht es auch: „Mit Freunden spielen“, Raum öffnen, Uhr wählen.</p></div>
      ${Object.keys(B.stats).length?`<div class="card el-card"><h3>Deine Partien</h3><ul class="el-list">${STUFEN.filter(([v])=>B.stats[v]).map(([v,n])=>`<li><span>${n}</span><b>${B.stats[v].w} von ${B.stats[v].n} gewonnen</b></li>`).join('')}</ul></div>`:''}`;
    $('bLevel').value=B.level;$('bMe').value=B.me;
    $('bLevel').onchange=e=>{B.level=e.target.value;save()};$('bMe').onchange=e=>{B.me=e.target.value;save()};
    rise(main.children);
  }

  function seite(){
    let g=null, p=null, s, txt='', aus=true, steht=false, ab=0, takt=null, uhr=null, alive=true, kommt=false;   // steht = Uhr angehalten · ab = seit wann der Spieler am Zug überlegt
    const later=(fn,ms)=>{clearTimeout(uhr);uhr=setTimeout(()=>{if(alive)fn()},ms)};
    const meine=()=>g.me==='w'?0:1, dran=()=>!aus&&p.dran()===meine(), wach=Online.wachbleiben(()=>!aus&&!steht);
    const laeuft=()=>!aus&&!steht&&g.moves.length>1;
    const rest=i=>g.rest[i]-(laeuft()&&p.dran()===i?performance.now()-ab:0);
    const k={unten:()=>meine(),kopf:()=>false,name:i=>i===meine()?'Du':'Computer',gesperrt:()=>!dran()||steht,neu(t=''){txt=t;zeichnen()},nein(t){txt=t;zeichnen();shake(main.querySelector('.zz-p.dran'))},sanft(){txt='';zeichnen()},gezogen};
    const uhrHtml=i=>`<span class="uhr${!aus&&p.dran()===i?' an':''}${rest(i)<10000?' knapp':''}" data-uhr="${i}" role="timer">${Online.uhrText(rest(i))}</span>`;
    function zeileVon(i){
      const ist=!aus&&p.dran()===i, ich=i===meine(), h=ist&&ich&&(txt||p.hinweis());
      return `<div class="zz-p ${ist?'dran':''}"><span class="zz-k">${p.bild(i)}</span><div><b><span class="nm">${k.name(i)}</span></b>${h?`<p aria-live="polite">${h}</p>`:p.beute(i)}</div>${uhrHtml(i)}</div>`;
    }
    const stand=()=>steht?'<button type="button" class="btn" data-act="weiter">Weiter, die Uhr steht</button>':`<span>${g.moves.length<2?'Die Uhr läuft, sobald beide einmal gezogen haben.':!dran()&&!aus?p.vorab.stand()||'Der Computer überlegt …':''}</span>${!dran()&&!aus&&p.vorab.geplant()?'<button type="button" class="btn ghost" data-act="vorabweg">Abbrechen</button>':''}`;
    let gebaut=false;
    function zeichnen(){
      leiste();
      const html=`<div class="zz zz-schach">${zeileVon(1-meine())}<div class="zz-brett">${p.brett()}</div>${zeileVon(meine())}<div class="zz-acts"><div class="on-stand" aria-live="polite">${stand()}</div></div></div>`;
      if(gebaut)umbau(html);else{main.innerHTML=html;gebaut=true}
    }
    function anfangen(neu){
      clearTimeout(uhr);
      if(neu||!B.game){const ms=+B.zeit.split('-')[0]*1000;B.game={zeit:B.zeit,level:B.level,me:B.me==='z'?Math.random()<.5?'w':'b':B.me,moves:[],rest:[ms,ms]};save()}
      g=B.game;p=freunde.partie(k);aus=false;steht=!neu&&g.moves.length>1;gebaut=false;txt=g.me==='w'&&!g.moves.length?'Du fängst an.':'';
      s=S.parse(S.START);for(const id of g.moves)s=S.make(s,S.find(s,id));
      p.nachspielen(g.moves);ab=performance.now();zeichnen();scrollTo(0,0);wach.an();
      if(neu)main.querySelectorAll('.brett .fig').forEach((el,i)=>anim(el,[{transform:'translateY(-40px) scale(.7)',opacity:0},{transform:'none',opacity:1}],340,i*9));
      clearInterval(takt);takt=setInterval(ticken,100);
      if(!steht)computer(500);
    }
    function ticken(){
      if(!laeuft())return;
      main.querySelectorAll('[data-uhr]').forEach(el=>{const r=rest(+el.dataset.uhr), t=Online.uhrText(r);if(el.textContent!==t)el.textContent=t;el.classList.toggle('knapp',r<10000)});
      const i=p.dran();if(rest(i)>0)return;
      g.rest[i]=0;                                                          // Zeit um. Hat der andere nur noch den König, ist es unentschieden
      schluss(p.kannMatt(1-i)?1-i:null,`${i===meine()?'Deine Zeit':'Die Zeit des Computers'} ist abgelaufen${p.kannMatt(1-i)?'.':', aber mit dem König allein kann niemand gewinnen.'}`,200);
    }
    function halt(){                                                        // Seite verlassen oder App im Hintergrund: Uhr anhalten
      if(aus||steht)return;
      const i=p.dran();g.rest[i]=Math.max(100,rest(i));steht=true;save();clearTimeout(uhr);
    }
    function weiter(){if(!steht)return;steht=false;ab=performance.now();zeichnen();wach.an();computer(200)}
    const versteckt=()=>{if(document.hidden&&!aus){halt();zeichnen()}};
    document.addEventListener('visibilitychange',versteckt);

    function gezogen(zug,zeigen){
      const i=g.moves.length%2, plus=+g.zeit.split('-')[1]*1000;
      if(g.moves.length>1)g.rest[i]=Math.max(100,g.rest[i]-(performance.now()-ab))+plus;
      g.moves.push(zug);s=S.make(s,S.find(s,zug));ab=performance.now();txt='';save();
      const e=p.ende();if(e)aus=true;
      zeichnen();zeigen();
      if(e)return schluss(e[0],e[1],1500);
      if(!dran())computer();
      else if(p.vorab.geplant())later(()=>{if(dran()&&!steht&&p.vorab.geplant())p.vorab.los()},120);   // erst nach dem Zeichnen, sonst sieht man seinen Zug nicht
    }
    /* Der Computer teilt sich seine Zeit ein: etwa ein Vierzigstel vom Rest pro Zug, mal mehr, mal weniger. In Zeitnot zieht er schnell und wird ungenauer */
    async function computer(extra=0){
      if(aus||steht||dran())return;
      const bei=g.moves.length, partie=g, r=rest(1-meine()), da=performance.now(), denkzeit=bei<4?500:Math.min(2600,Math.max(160,r/40*(.4+Math.random()*1.3)));
      const zug=await denken('Schach','computer',s,r<6000&&g.level!=='anfang'?'leicht':g.level,seen());
      if(!alive||partie!==g||bei!==g.moves.length||aus||steht)return;
      later(()=>{if(!aus&&!steht&&g===partie&&bei===g.moves.length)p.fremd(S.id(zug))},Math.max(0,denkzeit+extra-(performance.now()-da)));
    }
    const seen=()=>{let x=S.parse(S.START);const l=[S.key(x)];for(const id of g.moves){x=S.make(x,S.find(x,id));l.push(S.key(x))}return l};

    function schluss(sieg,text,ms){
      aus=true;clearTimeout(uhr);clearInterval(takt);closeDlg();
      const erg=sieg===null?0:sieg===meine()?1:-1, partie=g, z=B.stats[g.level]=B.stats[g.level]||{n:0,w:0,u:0};
      z.n++;if(erg>0)z.w++;if(!erg)z.u++;
      merken({moves:g.moves,me:g.me},erg);B.game=null;save();
      lohn={id:'schach',...Profil.partie({spiel:'schach',level:g.level,erg})};
      zeichnen();
      later(()=>endScreen('schach',{win:erg>0,pics:erg>0?karlo('cheer')+robo(false,true,LEVEL_COLOR[partie.level]):karlo(erg?'sad':'happy')+robo(false,false,LEVEL_COLOR[partie.level]),title:erg>0?'Gewonnen!':erg?'Verloren':'Unentschieden!',text,
        extra:`<p class="st-erg"><b>Bullet, ${LEVEL_NAME[partie.level]}</b> ${z.w} von ${z.n} gewonnen</p><p class="hint">Übrig: du ${Online.uhrText(partie.rest[partie.me==='w'?0:1])}, Computer ${Online.uhrText(partie.rest[partie.me==='w'?1:0])}</p>${partie.moves.length>3?'<a class="btn ghost wide" href="#schach/rueckblick">Rückblick: Was ging besser?</a>':''}<button type="button" class="btn ghost wide" data-act="wahl">Andere Zeit oder Stufe</button>`}),ms);
    }
    function optionen(){
      halt();
      openDlg(`<div class="sheet-head"><h2>Bullet, ${kurz(g.zeit)}</h2><button type="button" class="btn ghost" data-close>Zurück</button></div><p>Die Uhr steht. Computer: ${LEVEL_NAME[g.level]}.</p><button type="button" class="btn ghost wide" id="bAuf">Aufgeben</button><p class="hint" id="bSure" hidden>Die Partie zählt dann als verloren. Zum Bestätigen noch einmal tippen.</p>`);
      zeichnen();
      $('bAuf').onclick=()=>{if($('bSure').hidden){$('bSure').hidden=false;return}if(!aus){steht=false;schluss(1-meine(),'Du hast aufgegeben.',250)}};
    }
    main.onclick=e=>{
      const z=e.target.closest('[data-zeit]'), a=e.target.closest('[data-act]')?.dataset.act;
      if(z){B.zeit=z.dataset.zeit;save();main.querySelectorAll('[data-zeit]').forEach(b=>b.setAttribute('aria-pressed',b===z));return}
      if(a==='los'||a==='again')return anfangen(true);
      if(a==='wahl'){aus=true;wahl();return scrollTo(0,0)}
      if(a==='weiter')return p&&steht?weiter():(anfangen(false),weiter());
      if(aus)return;
      if(a==='rules'){halt();p.regeln();return zeichnen()}
      if(a==='opts')return optionen();
      if(a==='vorabweg'){if(p.vorab.geplant())p.vorab.weg('Vorab-Zug aufgehoben.');return zeichnen()}
      if(!e.target.closest('.zz-brett'))return;
      if(steht)return weiter();
      dran()?p.tipp(e.target):p.vorab.tipp(e.target);
    };
    wahl();
    return ()=>{halt();alive=false;clearTimeout(uhr);clearInterval(takt);document.removeEventListener('visibilitychange',versteckt);wach.zu();main.onclick=null};
  }
  return {zeile,seite};
};
