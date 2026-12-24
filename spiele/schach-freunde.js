/* Schach gegen Freunde: jeder am eigenen Handy. Die Verbindung macht online.js, Brett und Figuren kommen aus schach.js.
   Beide Handys haben die ganze Partie gespeichert (Liste der Züge). Nach jedem Zug und nach jedem Verbinden schicken sie sich ihren Stand.
   Wer weniger Züge hat, holt auf. So geht nichts verloren, auch wenn die Verbindung mal weg ist.
   Gespeichert in store.schach.freund: {code, host, platz, schluessel, nr: wievielte Partie, gast: Farbe des Gastes, moves, auf: wer aufgegeben hat,
     will/er: möchte ich/er eine Revanche, st: [ich, er, unentschieden], fertig: Partie schon gezählt} */
{
const S=Schach, {D,PNAME,HOW,piece,dein,board,at,slide,lost,umwandeln,noTxt,rules}=S.zeigen;
const VERSION=1, FARBE={w:'Weiß',b:'Schwarz'}, andere=c=>c==='w'?'b':'w';
const ich=f=>f.host?andere(f.gast):f.gast;                                  // meine Farbe

S.freundeZeile=()=>`<a class="card el-link" href="#schach/freunde"><span class="g-txt"><b>Gegen Freunde</b><span>${D.freund?`Raum ${D.freund.code} ist noch offen`:'Jeder am eigenen Handy. Neu, noch im Test'}</span></span><span class="go" aria-hidden="true">→</span></a>`;

S.freunde=link=>{
  let f=D.freund, raum=null, netz='laden', alive=true, s, seen, last, sel=null, note='', weg=false, wach=null, timer=null;
  const me=()=>ich(f)==='w'?1:-1;
  const ende=()=>f.auf?'auf':S.status(s,seen);
  const mine=()=>!weg&&!ende()&&s.w===me();
  const bereit=()=>f&&f.nr&&f.schluessel;                                   // beide waren schon einmal da

  /* ---------- Raum öffnen oder beitreten ---------- */
  function start(fehler=''){
    const code=raumLesen(link);
    main.innerHTML=`<div class="hero-d"><h2>Gegen Freunde</h2><p>Jeder spielt am eigenen Handy. Einer öffnet einen Raum, der andere gibt den Code ein.</p></div>
      ${fehler?`<p class="fr-fehler" role="alert">${fehler}</p>`:''}
      <div class="card el-card"><h3>Raum öffnen</h3><label class="set-row farbe"><span>Deine Farbe</span><select id="fFarbe"><option value="z">Zufall</option><option value="w">Weiß</option><option value="b">Schwarz</option></select></label>
        <button type="button" class="btn wide ${code?'ghost':''}" data-act="oeffnen">Raum öffnen</button></div>
      <form class="card el-card" id="fForm"><h3><label for="fCode">Raum beitreten</label></h3>
        <input class="fr-in" id="fCode" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" value="${code}">
        <button type="submit" class="btn wide ${code?'':'ghost'}">Beitreten</button></form>
      <p class="hint">Ihr braucht beide Internet. Zum Verbinden sehen der kostenlose Dienst PeerJS und ein Google-Server kurz eure Internet-Adressen (IP), aber nicht eure Züge. Die gehen direkt von Handy zu Handy, dabei erfährt auch dein Mitspieler deine IP-Adresse.</p>`;
    $('fForm').onsubmit=e=>{
      e.preventDefault();const c=raumLesen($('fCode').value);
      if(c.length<RAUM_LANG){shake($('fCode'));$('fCode').focus();return}
      neu({code:c,host:false,schluessel:raumSchluessel(),nr:0,gast:'b'});
    };
    rise(main.children);
  }
  function neu(x){
    f=D.freund=Object.assign({moves:[],auf:null,will:false,er:false,st:[0,0,0],fertig:false},x);save();
    weg=false;note='';nachspielen();verbinden();zeigen();
  }
  function verbinden(){
    if(raum)raum.zu();
    netz='laden';
    raum=raumVerbinden({spiel:'schach',code:f.code,host:f.host,platz:f.platz,schluessel:f.schluessel,
      merken:k=>{f.schluessel=k;save()},
      hallo:()=>{if(f.nr)schicken()},
      post,
      zustand(z){
        if(z==='voll')return raus(`Im Raum ${f.code} wird schon gespielt.`);
        if(z===netz)return;
        netz=z;if(z==='da'||!bereit())bildschirm();
        if(bereit()&&main.querySelector('.fr-wer')){if(ende())leiste();else zeichnen()}else if(!main.querySelector('.end'))zeigen();
      }});
  }
  // Raum aufgeben und zurück zur ersten Seite
  function raus(fehler){
    const r=raum;raum=null;if(r){r.senden({t:'tschuess'});setTimeout(r.zu,400)}
    f=null;delete D.freund;save();netz='laden';if(alive)start(fehler);
  }
  // Bildschirm anlassen: Geht er aus, trennt das iPhone die Verbindung
  async function bildschirm(){
    if(!navigator.wakeLock||document.hidden||wach&&!wach.released)return;
    try{const w=await navigator.wakeLock.request('screen');if(alive)wach=w;else w.release()}catch(e){}
  }

  /* ---------- Stand schicken und empfangen ---------- */
  const schicken=()=>raum&&raum.senden({t:'stand',v:VERSION,nr:f.nr,gast:f.gast,moves:f.moves,auf:f.auf,will:f.will});
  // Alles vom anderen Handy wird geprüft: Es zählen nur erlaubte Züge, und jeder darf nur für sich selbst ziehen oder aufgeben
  function post(m){
    if(!alive||!f)return;
    if(m.t==='tschuess'){weg=true;closeDlg();if(!main.querySelector('.end'))zeigen();else endeKnoepfe();return}
    if(m.t!=='stand')return;
    if(m.v!==VERSION){note='Ihr habt verschiedene Versionen der App. Schließt sie beide ganz und öffnet sie neu.';return bereit()?zeichnen():zeigen()}
    if(!Number.isInteger(m.nr)||m.nr<1||!FARBE[m.gast]||!Array.isArray(m.moves)||m.moves.length>1000||!m.moves.every(x=>typeof x==='string'&&x.length<6))return;
    let frisch=false;
    if(!f.host&&m.nr>f.nr){                                                 // neue Partie: Das bestimmt immer der, der den Raum geöffnet hat
      Object.assign(f,{nr:m.nr,gast:m.gast,moves:[],auf:null,will:false,er:false,fertig:false});nachspielen();frisch=true;
      note=`Du spielst ${FARBE[ich(f)]}.`;closeDlg();
    }
    if(m.nr!==f.nr)return f.host&&m.nr<f.nr?schicken():undefined;
    if(m.moves.length<f.moves.length)schicken();                            // er hat meinen letzten Zug noch nicht
    const er=andere(ich(f));let zug=null, vorher=null;
    for(const id of m.moves.slice(f.moves.length)){
      if(ende()||!frisch&&(zug||s.w===me()))break;                          // im laufenden Spiel höchstens ein Zug, und nur seiner
      const x=S.find(s,id);if(!x)break;
      vorher=s;zug=x;ziehen(x);
    }
    if(m.auf===er&&!f.auf&&!S.status(s,seen))f.auf=er;
    f.er=!!m.will&&!!ende();
    if(zug)note=`Dein Freund: ${wasWar(zug,vorher)}`;
    save();
    if(revanche())return;
    if(frisch)return zeigen(true);
    if(zug||f.auf&&!f.fertig){closeDlg();sel=null;zeichnen(zug,vorher);return schluss()}
    if(main.querySelector('.end'))endeKnoepfe();
  }
  const wasWar=(m,v)=>m.ca?'Rochade':`${PNAME[S.up(v.b[m.f])]} nach ${S.nm(m.t)}${m.ep||v.b[m.t]!=='.'?`, schlägt ${dein(m.ep?'p':v.b[m.t],true)}`:''}`;
  // Beide wollen noch einmal? Dann startet der Gastgeber die nächste Partie, die Farben werden getauscht
  function revanche(){
    if(!f.host||!f.will||!f.er)return false;
    Object.assign(f,{nr:f.nr+1,gast:andere(f.gast),moves:[],auf:null,will:false,er:false,fertig:false});save();
    nachspielen();note=`Neue Partie! Du spielst jetzt ${FARBE[ich(f)]}.`;schicken();zeigen(true);return true;
  }

  /* ---------- Partie ---------- */
  function nachspielen(){
    s=S.parse(S.START);seen=[S.key(s)];last=null;sel=null;
    const alle=f.moves;f.moves=[];
    for(const id of alle){const m=S.find(s,id);if(!m)break;ziehen(m)}
  }
  function ziehen(m){f.moves.push(S.id(m));s=S.make(s,m);seen.push(S.key(s));last=m}
  function ziehe(m){
    const v=s;ziehen(m);sel=null;note='';save();schicken();zeichnen(m,v);
    if(v.b[m.t]!=='.'&&!ende())setTimeout(()=>{const q=alive&&at(main,m.t);if(q)confetti(q)},calm.matches?0:420);
    schluss();
  }
  const netzText=()=>({da:'verbunden',netz:'kein Internet, versuche es weiter'}[netz]||(weg?'hat den Raum verlassen':'nicht verbunden, suche …'));
  function leiste(){const x=main.querySelector('.fr-wer small');x.textContent=weg?'hat den Raum verlassen':netzText();x.className=netz==='da'&&!weg?'da':''}

  function zeigen(austeilen){
    if(!f)return start();
    if(!bereit()){                                                          // Warteraum
      const text={laden:f.host?'Raum wird geöffnet …':'Verbinde …',sucht:'Suche den Raum …',
        fehlt:`<b>Raum ${f.code} noch nicht gefunden.</b> Ich suche weiter. Dein Freund muss die App mit dem Raum gerade offen auf dem Bildschirm haben. Stimmt der Code?`,
        direkt:'<b>Raum gefunden,</b> aber eure Handys kommen noch nicht direkt zueinander. Ich versuche es weiter. Tipp: Geht beide ins selbe WLAN.',
        netz:'Ich komme gerade nicht ins Netz und versuche es weiter. Hast du Internet?'}[netz]||'<b>Raum ist offen.</b> Lass diese Seite auf dem Bildschirm, bis dein Freund da ist. Musst du kurz raus, z. B. um den Code zu verschicken, komm danach hierher zurück.';
      main.innerHTML=`<div class="hero-d"><h2>${f.host?'Dein Raum':'Einen Moment'}</h2><p>${f.host?'Gib diesen Code deinem Freund:':`Raum ${f.code}`}</p></div>
        ${f.host?`<div class="fr-code" role="img" aria-label="Code ${[...f.code].join(' ')}">${[...f.code].map(c=>`<b>${c}</b>`).join('')}</div><button type="button" class="btn wide" data-act="teilen">Code teilen</button>
          <p class="hint" style="text-align:center">Oder er öffnet hier selbst Schach, „Gegen Freunde“ und tippt den Code ein.</p>`:''}
        <div class="card el-card"><p aria-live="polite">${note||text}</p></div>
        <button type="button" class="btn ghost wide" data-act="raus">${f.host?'Raum schließen':'Abbrechen'}</button>`;
      return;
    }
    zeichnen();
    if(austeilen)main.querySelectorAll('.brett .fig').forEach((el,i)=>anim(el,[{transform:'translateY(-60px) scale(.6)',opacity:0},{transform:'translateY(0) scale(1.15,.85)',opacity:1,offset:.7},{}],460,i*14));
    schluss();
  }
  function zeichnen(m,vorher){
    const my=mine(), e=ende(), c=me();
    const [kopf,txt]=e?['Partie vorbei','']:weg?['Dein Freund ist gegangen','Du kannst den Raum über „⋯“ schließen.']:sel!==null?[PNAME[S.up(s.b[sel])],HOW[S.up(s.b[sel])]]
      :my?[S.inCheck(s)?'Schach! Du bist dran':'Du bist dran',note]:['Dein Freund ist dran',note||(netz==='da'?'':'Dein Zug ist gespeichert. Er bekommt ihn, sobald ihr wieder verbunden seid.')];
    main.innerHTML=`<div class="g-top"><div class="opp"><span class="fr-gg">${piece(c>0?'k':'K')}</span><span class="fr-wer"><b>Dein Freund</b><small></small></span></div>
        <div class="g-tools"><button type="button" class="chip" data-act="rules">Regeln</button><button type="button" class="chip" data-act="opts" aria-label="Raum und Aufgeben">⋯</button></div></div>
      <div class="lost">${lost(s,c)}</div>
      ${board(s,{live:1,flip:c<0,sel,dots:sel===null?[]:S.legal(s).filter(x=>x.f===sel).map(x=>x.t),last:last&&[last.f,last.t]})}
      <div class="lost mine">${lost(s,-c)}</div>
      <div class="coach schmal ${my?'you':''}"><div class="bubble" aria-live="polite"><b>${kopf}</b>${txt?`<p>${txt}</p>`:''}</div></div>`;
    leiste();
    if(m)slide(main,m,vorher);
  }
  // Partie zu Ende? Einmal zählen, dann die Schluss-Seite zeigen
  function schluss(){
    const e=ende();if(!e)return;
    const gewonnen=e==='auf'?f.auf!==ich(f):e==='matt'&&s.w!==me(), remis=e!=='auf'&&e!=='matt';
    if(!f.fertig){f.fertig=true;f.st[remis?2:gewonnen?0:1]++;save()}
    clearTimeout(timer);timer=setTimeout(()=>{
      if(!alive||!f||!ende())return;
      endScreen('schach',{win:gewonnen,pics:piece(me()>0?'K':'k')+piece(me()>0?'k':'K'),
        title:remis?'Unentschieden!':gewonnen?'Du gewinnst!':'Diesmal gewinnt dein Freund',
        text:e==='auf'?(gewonnen?'Dein Freund hat aufgegeben.':'Du hast aufgegeben.'):e==='matt'?'Schachmatt!':{patt:'Patt: kein Zug mehr möglich, aber auch kein Schach.',wiederholung:'Dreimal dieselbe Stellung.',fuenfzig:'50 Züge ohne Schlagen und ohne Bauernzug.',material:'Mit so wenigen Figuren kann niemand mehr matt setzen.'}[e],
        extra:`<p class="st-erg">Stand: <b>${f.st[0]}</b> für dich, <b>${f.st[1]}</b> für deinen Freund${f.st[2]?`, ${f.st[2]} unentschieden`:''}</p><p class="hint" id="fHint" aria-live="polite"></p>`});
      endeKnoepfe();
    },calm.matches?300:e==='auf'?500:1700);
  }
  function endeKnoepfe(){
    const b=main.querySelector('[data-act=again]');if(!b)return;
    b.disabled=f.will||weg;b.textContent=f.will?'Warte auf deinen Freund …':'Revanche';
    $('fHint').textContent=weg?'Dein Freund hat den Raum verlassen.':f.er&&!f.will?'Dein Freund möchte eine Revanche!':'Bei einer Revanche tauscht ihr die Farben.';
    if(!main.querySelector('[data-act=raus]'))main.insertAdjacentHTML('beforeend','<button type="button" class="btn ghost wide" data-act="raus">Raum schließen</button>');
  }

  function optionen(){
    const laeuft=!ende()&&!weg&&f.moves.length>1;
    openDlg(`<div class="sheet-head"><h2>Raum ${f.code}</h2><button type="button" class="btn ghost" data-close>Weiterspielen</button></div>
      ${laeuft?'<button type="button" class="btn ghost wide" id="fAuf">Partie aufgeben</button>':''}<button type="button" class="btn ghost wide" id="fZu">Raum schließen</button><p class="hint" id="fSure" hidden></p>`);
    let sicher='';
    const zweimal=(id,text,fn)=>{if($(id))$(id).onclick=()=>{if(sicher!==id){sicher=id;$('fSure').hidden=false;$('fSure').textContent=text+' Zum Bestätigen noch einmal tippen.';return}closeDlg();fn()}};
    zweimal('fAuf','Dein Freund gewinnt dann.',()=>{if(ende())return;f.auf=ich(f);save();schicken();zeichnen();schluss()});
    zweimal('fZu','Die Partie und euer Spielstand sind dann weg.',()=>raus());
  }
  async function teilen(){
    const url=`${location.origin}${location.pathname}#schach/freunde/${f.code}`, text=`Spiel Schach mit mir! Raum-Code: ${f.code}`;
    try{
      if(navigator.share)await navigator.share({text,url});
      else{await navigator.clipboard.writeText(`${text}\n${url}`);const b=main.querySelector('[data-act=teilen]');if(b)b.textContent='Kopiert!'}
    }catch(e){}                                                             // Teilen abgebrochen: nichts tun
  }

  main.onclick=e=>{
    const a=e.target.closest('[data-act]')?.dataset.act, q=e.target.closest('.brett [data-sq]');
    if(a==='oeffnen'){const w=$('fFarbe').value;return neu({code:raumCode(),host:true,platz:raumSchluessel(),schluessel:null,nr:1,gast:w==='z'?Math.random()<.5?'w':'b':andere(w)})}
    if(a==='teilen')return teilen();
    if(a==='raus')return raus();
    if(a==='rules')return rules();
    if(a==='opts')return optionen();
    if(a==='again'){f.will=true;save();if(!revanche()){schicken();endeKnoepfe()}return}
    if(!q||ende()||weg)return;
    const i=+q.dataset.sq;
    if(!mine()){shake(q.querySelector('.fig'));return coachNo('Einen Moment, dein Freund ist gerade dran.')}
    if(S.col(s.b[i])===me()){sel=sel===i?null:i;zeichnen();if(sel!==null)anim(at(main,i).querySelector('.fig'),[{transform:'none'},{transform:'translateY(-8px) scale(1.12)',offset:.4},{}],320);return}
    if(sel===null)return coachNo(s.b[i]==='.'?'Tipp zuerst auf eine deiner Figuren.':'Das ist eine Figur deines Freundes. Tipp zuerst auf eine von deinen.');
    const von=sel, l=S.legal(s).filter(m=>m.f===von&&m.t===i);
    if(!l.length){shake(q);return coachNo(noTxt(s,von,i))}
    if(l[0].pr)return umwandeln(me(),pr=>{const m=alive&&f&&mine()&&S.legal(s).find(m=>m.f===von&&m.t===i&&m.pr===pr);if(m)ziehe(m)});
    ziehe(l[0]);
  };
  const sichtbar=()=>{if(!document.hidden&&f&&(netz==='da'||!bereit()))bildschirm()};
  document.addEventListener('visibilitychange',sichtbar);

  // Noch ein Raum offen? Dann gleich wieder verbinden. Ein Link zu einem anderen Raum fragt erst nach
  if(f&&(!link||raumLesen(link)===f.code)){nachspielen();note=bereit()&&f.moves.length?'Weiter geht’s, wo ihr aufgehört habt.':'';verbinden();zeigen()}
  else start(f?`Dein Raum ${f.code} ist noch offen. Trittst du hier bei, wird er geschlossen.`:'');
  return ()=>{alive=false;if(weg&&f&&D.freund===f){delete D.freund;save()}   // der andere ist gegangen: Raum nicht mehr anbieten
    clearTimeout(timer);main.onclick=null;document.removeEventListener('visibilitychange',sichtbar);if(raum)raum.zu();if(wach)wach.release().catch(()=>{})};
};
}
