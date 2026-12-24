/* Zu zweit an einem Handy: der gemeinsame Rahmen für Schach, Dame und Mancala. Ohne Computer, ohne Internet.
   Hier: Startseite mit Namen, Spielstand, Ansicht, „Zug zurück“, Aufgeben, Schluss-Seite. Brett und Regeln steuert jedes Spiel selbst bei.
   Zwei Ansichten: „drehen“ = Handy weitergeben, das Brett dreht sich nach jedem Zug zu dem, der dran ist
                   „tisch“  = Handy liegt zwischen euch, Figuren und Texte des Gegenübers stehen auf dem Kopf
   Gespeichert in D.zuzweit: {namen: [Spieler 1, Spieler 2], weiss: 0 | 1 | 'z' (Zufall), ansicht, st: [Siege 1, Siege 2, unentschieden],
     game: {moves: Liste der Züge, w: welcher Spieler anfängt (0 oder 1)}}
   „Seite“ heißt hier: 0 = wer anfängt (Weiß), 1 = der andere (Schwarz).

   zuZweit({id, D, farben: gibt es Weiß und Schwarz?, start: Hinweis vor dem ersten Zug, steine: CSS-Auswahl der Figuren, partie(k)}) → {zeile, seite}
   partie(k) gibt zurück, was das Spiel kann:
     nachspielen(züge)  Stellung aus der Zugliste aufbauen        dran()     welche Seite ist am Zug
     brett()            HTML vom Brett (k.unten() = Seite unten)  bild(seite), beute(seite)  für die Zeile mit dem Namen
     hinweis()          Text für den, der dran ist                tipp(element)  jemand hat aufs Brett getippt
     ende()             null oder [Sieger-Seite oder null, Text]  mitten()/abbrechen()  Zug halb fertig (nur Dame)
     warten: true       erst nach der Bewegung geht es weiter (nur Mancala)
   k: unten() · kopf(seite) steht sie auf dem Kopf? · name(seite) · gesperrt() · neu(text) neu zeichnen · nein(text) geht nicht, weil …
      gezogen(zug, zeigen) Zug ist gemacht; zeigen() startet die Bewegung und gibt ihre Dauer in ms zurück */
function zuZweit(o){
  const Z=o.D.zuzweit=Object.assign({namen:['',''],weiss:0,ansicht:'drehen',st:[0,0,0],game:null},o.D.zuzweit);
  const esc=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);            // eingetippte Namen nie als HTML anzeigen
  const name=i=>esc(Z.namen[i]||`Spieler ${i+1}`);
  const ANSICHT='<option value="drehen">Handy weitergeben</option><option value="tisch">Handy liegt zwischen euch</option>';
  const standHtml=()=>`<p class="st-erg">${name(0)} <b>${Z.st[0]} : ${Z.st[1]}</b> ${name(1)}${Z.st[2]?`, ${Z.st[2]} unentschieden`:''}</p>`;

  const zeile=()=>`<a class="card el-link" href="#${o.id}/zuzweit"><span class="g-txt"><b>Zu zweit an einem Handy</b><span>${Z.game?`Partie läuft: ${name(0)} gegen ${name(1)}`:'Gegen einen Freund, ohne Internet'}</span></span><span class="go" aria-hidden="true">→</span></a>`;

  function seite(){
    // sicht: welche Seite gerade unten sitzt (Ansicht „drehen“) · sperre: Zug ist gemacht, gleich geht es weiter · aus: Partie vorbei
    let g=Z.game, txt='', timer=null, alive=true, sperre=false, aus=false, sicht=0, wach=null;
    const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
    const wer=s=>s?1-g.w:g.w;                                               // Seite → Spieler
    const tisch=()=>Z.ansicht==='tisch', unten=()=>tisch()?g.w:sicht;       // am Tisch sitzt Spieler 1 immer unten
    const k={unten,kopf:s=>tisch()&&s!==unten(),name:s=>name(wer(s)),gesperrt:()=>sperre,neu(t=''){txt=t;zeichnen()},nein(t){txt=t;zeichnen();shake(main.querySelector('.zz-p.dran'))},gezogen};
    const p=o.partie(k);

    /* ---------- Startseite ---------- */
    function start(){
      main.innerHTML=`<div class="hero-d"><h2>Zu zweit</h2><p>Ihr spielt gegeneinander an diesem Handy, ohne Internet.</p></div>
        <form class="card el-card" id="zForm">
          ${[0,1].map(i=>`<label class="set-row"><span>Spieler ${i+1}</span><input class="el-in zz-name" id="zN${i}" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Name" value="${esc(Z.namen[i])}"></label>`).join('')}
          <label class="set-row"><span>${o.farben?'Weiß hat':'Es beginnt'}</span><select id="zW"><option value="0">Spieler 1</option><option value="1">Spieler 2</option><option value="z">Zufall</option></select></label>
          <label class="set-row"><span>Ansicht</span><select id="zA">${ANSICHT}</select></label>
          ${Z.st.some(x=>x)?standHtml()+'<p class="hint">Mit anderen Namen fängt der Spielstand neu an.</p>':''}
          <button type="submit" class="btn wide">Los geht’s</button></form>`;
      $('zW').value=Z.weiss;$('zA').value=Z.ansicht;
      $('zForm').onsubmit=e=>{
        e.preventDefault();
        const n=[0,1].map(i=>$('zN'+i).value.trim());
        if(n.some((x,i)=>x!==Z.namen[i]))Z.st=[0,0,0];
        Z.namen=n;Z.ansicht=$('zA').value;Z.weiss=$('zW').value==='z'?'z':+$('zW').value;
        neu(Z.weiss==='z'?Math.floor(Math.random()*2):Z.weiss);
      };
      rise(main.children);
    }
    function neu(w){
      g=Z.game={moves:[],w};save();aus=false;stellung();bildschirm();k.neu(o.start);scrollTo(0,0);
      main.querySelectorAll(o.steine).forEach((el,i)=>anim(el,[{transform:'translateY(-60px) scale(.6)',opacity:0},{transform:'translateY(0) scale(1.15,.85)',opacity:1,offset:.7},{}],460,i*14));
    }
    // Gespeichert werden nur die Züge, die Stellung wird daraus nachgespielt
    function stellung(){p.nachspielen(g.moves);sicht=p.dran();sperre=false}

    /* ---------- Partie ---------- */
    function leiste(s){                                                     // Zeile eines Spielers: Name, Beute oder Hinweis
      const dran=!aus&&!sperre&&p.dran()===s, h=dran&&(txt||p.hinweis());
      return `<div class="zz-p ${dran?'dran':''} ${k.kopf(s)?'kopf':''}"><span class="zz-k">${p.bild(s)}</span>
        <div><b><span class="nm">${k.name(s)}</span>${dran?' <small>ist dran</small>':''}</b>${h?`<p aria-live="polite">${h}</p>`:p.beute(s)}</div></div>`;
    }
    function zeichnen(){
      const u=unten();
      main.innerHTML=`<div class="zz zz-${o.id}">${leiste(1-u)}<div class="zz-brett ${tisch()?`zz-tisch ${u?'dreh-w':'dreh-b'}`:''}">${p.brett()}</div>${leiste(u)}
        <div class="zz-acts"><button type="button" class="btn ghost" data-act="undo" ${!aus&&(g.moves.length||p.mitten?.())?'':'disabled'}>↩ Zug zurück</button>
          <button type="button" class="chip" data-act="rules">Regeln</button><button type="button" class="chip" data-act="opts" aria-label="Ansicht und Partie beenden">⋯</button></div></div>`;
    }
    function gezogen(zug,zeigen){
      g.moves.push(zug);txt='';save();
      const e=p.ende(), dreht=!tisch()&&p.dran()!==sicht;
      aus=!!e;sperre=dreht||!!p.warten;zeichnen();
      const ms=calm.matches?0:zeigen()||0;
      if(e)return later(()=>ende(...e),ms+1250);
      if(sperre)later(()=>{                                                 // erst den Zug zeigen, dann das Brett zum anderen drehen
        sperre=false;sicht=p.dran();zeichnen();
        if(dreht)anim(main.querySelector('.zz-brett'),[{transform:'rotate(-180deg)'},{transform:'rotate(-90deg) scale(.72)',offset:.5},{transform:'none'}],620);
      },ms+(dreht?500:100));
    }
    function zurueck(){
      if(p.mitten?.()){p.abbrechen();return k.neu('Zug abgebrochen. Du kannst neu wählen.')}
      if(!g.moves.length)return;
      clearTimeout(timer);g.moves.pop();save();stellung();k.neu('Zug zurückgenommen.');
    }
    // sieg: Seite, die gewonnen hat, oder null für unentschieden
    function ende(sieg,text){
      const w=g.w, i=sieg===null?2:wer(sieg);
      aus=true;clearTimeout(timer);Z.st[i]++;Z.game=null;save();
      endScreen(o.id,{win:sieg!==null,pics:sieg===null?p.bild(0)+p.bild(1):p.bild(sieg),title:sieg===null?'Unentschieden!':`${name(i)} gewinnt!`,text,
        extra:standHtml(),hint:o.farben?'Beim nächsten Mal tauscht ihr die Farben.':'Beim nächsten Mal fängt der andere an.'});
      main.querySelector('[data-act=again]').onclick=e=>{e.stopPropagation();neu(1-w)};
    }
    function optionen(){
      const s=p.dran();
      openDlg(`<div class="sheet-head"><h2>Zu zweit</h2><button type="button" class="btn ghost" data-close>Weiterspielen</button></div>
        <label class="set-row"><span>Ansicht</span><select id="zA">${ANSICHT}</select></label>
        <button type="button" class="btn ghost wide" id="zAuf">${k.name(s)} gibt auf</button><button type="button" class="btn ghost wide" id="zRemis">Unentschieden vereinbaren</button>
        <button type="button" class="btn ghost wide" id="zWeg">Partie abbrechen</button><p class="hint" id="zSure" role="status" hidden></p>`);
      $('zA').value=Z.ansicht;$('zA').onchange=e=>{if(!g||aus)return;Z.ansicht=e.target.value;save();sicht=s;zeichnen()};
      let sicher='';
      const zweimal=(id,t,fn)=>$(id).onclick=()=>{if(!g||aus)return;if(sicher!==id){sicher=id;$('zSure').hidden=false;$('zSure').textContent=t+' Zum Bestätigen noch einmal tippen.';return}closeDlg();fn()};
      zweimal('zAuf','Der andere gewinnt dann.',()=>ende(1-s,`${k.name(s)} hat aufgegeben.`));
      zweimal('zRemis','Die Partie endet dann ohne Sieger.',()=>ende(null,'Ihr habt euch geeinigt.'));
      zweimal('zWeg','Die Partie zählt dann nicht.',()=>{g=Z.game=null;save();start()});
    }
    // Bildschirm anlassen, damit er beim Nachdenken nicht ausgeht
    async function bildschirm(){
      if(!navigator.wakeLock||document.hidden||!Z.game||wach&&!wach.released)return;
      try{const w=await navigator.wakeLock.request('screen');if(alive)wach=w;else w.release()}catch(e){}
    }

    main.onclick=e=>{
      const a=e.target.closest('[data-act]')?.dataset.act;
      if(a==='rules')return p.regeln();
      if(!g||aus)return;
      if(a==='undo')return zurueck();
      if(sperre)return;                                                     // der letzte Zug wird noch gezeigt
      if(a==='opts')return optionen();
      if(e.target.closest('.zz-brett'))p.tipp(e.target);
    };
    document.addEventListener('visibilitychange',bildschirm);
    if(g){stellung();bildschirm();k.neu(g.moves.length?'Weiter geht’s, wo ihr aufgehört habt.':o.start)}else start();
    return ()=>{alive=false;clearTimeout(timer);main.onclick=null;document.removeEventListener('visibilitychange',bildschirm);if(wach)wach.release().catch(()=>{})};
  }
  return {zeile,seite};
}
