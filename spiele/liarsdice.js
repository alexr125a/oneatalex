/* Liar’s Dice: Übungsspiel mit Karlo, normales Spiel und die Seite „Deine Mannschaft“.
   Regeln und Computer stehen in liarsdice-regeln.js (Liars), Zeichnungen in liarsdice-bilder.js (LiarsBild), Lektionen und Spickzettel in liarsdice-lernen.js (LiarsLernen).
   Alles in einem Block { }, damit sich die Spiele nicht in die Quere kommen. */
{
const D=store.liarsdice=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,game:null},store.liarsdice);
// Deine Mannschaft für neue Spiele: n = Spieler mit dir · joker = Einsen zählen als jede Zahl · tempo der Computer · bluff = wie oft sie bluffen
const T=D.tisch=Object.assign({n:3,joker:false,tempo:'normal',bluff:'normal'},D.tisch);
const Z=D.zahlen=Object.assign({rufe:0,treffer:0},D.zahlen);          // wie oft du „Lügner!“ gerufen hast und wie oft das stimmte
const {NAME,KURZ,wuerfel,becher,pirat}=LiarsBild;
// Zeichnungen gleich holen, damit beim ersten Wurf schon alles da ist
const BILDER=['wuerfel','becher','planken','windrose','rahmen'].map(n=>{const b=new Image();b.src=`karten/liarsdice/${n}.png`;return b});
const WESEN=['','Brack ist ein alter Kapitän und vorsichtig. Was er bietet, hat er meistens auch.','Marisol schmuggelt seit Jahren und blufft gern. Glaub ihr nicht jedes Gebot.','Pepe ist der Schiffskoch und gutgläubig. Er ruft nur selten „Lügner!“.','Juna steht am Steuer und bleibt immer ruhig. Mal stimmt ihr Gebot, mal nicht, ansehen kann man es ihr nicht.'];
const TEMPO={ruhig:['Gemütlich',1.6],normal:['Normal',1],schnell:['Schnell',.45]};
const BLUFF={nie:['Nie',0],selten:['Selten',.4],normal:['Normal',1],oft:['Oft',2.5]}, bluffen=(b=T.bluff)=>(BLUFF[b]||BLUFF.normal)[1];
const pz=x=>x>=1?'ganz sicher':x>.99?'fast sicher':x<.01?'fast nie':`etwa ${Math.round(x*20)*5||Math.round(x*100)} %`;
const wen=(a,z)=>LiarsBild.text(a,z).replace(/^ein /,'einen ');            // „Biete einen Fünfer“
const nZahl=()=>Math.min(4,Math.max(2,T.n|0)), CREW={2:[0,2],3:[0,1,2],4:[0,1,2,3]};
const PLATZ={2:['','o'],3:['','l','r'],4:['','l','o','r']};           // wo sitzt wer: links, oben, rechts (im Uhrzeigersinn, du unten)

/* ---------- Deine Mannschaft (#liarsdice/tisch) ---------- */
const wahl=(id,l)=>`<select id="${id}">${Object.entries(l).map(([v,[n]])=>`<option value="${v}">${n}</option>`).join('')}</select>`;
const waehle=()=>[['ldTempo','tempo',TEMPO],['ldBluff','bluff',BLUFF]].forEach(([id,k,l])=>{if(!$(id))return;$(id).value=l[T[k]]?T[k]:'normal';$(id).onchange=e=>{T[k]=e.target.value;save()}});
const crewTxt=()=>`Gegen ${CREW[nZahl()].slice(1).map(w=>NAME[w]).join(', ').replace(/, ([^,]*)$/,' und $1')}${T.joker?', mit Joker':''}`;
const zusatz=()=>`<a class="card el-link" href="#liarsdice/tisch"><span class="g-txt"><b>Deine Mannschaft</b><span>${crewTxt()}</span></span><span class="go" aria-hidden="true">→</span></a>
  ${Z.rufe?`<p class="hint ld-zahlen">${Z.treffer} von ${Z.rufe} Mal zu Recht „Lügner!“ gerufen</p>`:''}`;
function tischSeite(){
  main.innerHTML=`<div class="hero-d"><h2>Deine Mannschaft</h2><p>Gilt für jedes neue Spiel.${D.game||D.partie.game?' Dein laufendes Spiel geht unverändert weiter.':''}</p></div>
    <div class="card rg"><h3>Wie viele Computer-Gegner?</h3><div class="rg-n ld-anz">${[2,3,4].map(n=>`<button type="button" class="btn" data-n="${n}">${n-1}</button>`).join('')}</div>
      <div class="ld-crew">${[1,2,3].map(w=>`<span data-w="${w}">${pirat(w)}<b>${NAME[w]}</b></span>`).join('')}</div><p class="hint" id="ldN"></p></div>
    <div class="card rg"><label class="set-row"><span>Einsen sind Joker<small>Sie zählen als jede Zahl mit. Auf Einsen bieten darf man dann nicht.</small></span><input type="checkbox" id="ldJoker" ${T.joker?'checked':''}></label>
      <label class="set-row"><span>Tempo<small>So schnell spielen die anderen.</small></span>${wahl('ldTempo',TEMPO)}</label>
      <label class="set-row"><span>So oft bluffen die Computer<small>Je höher die Stufe, desto geschickter.</small></span>${wahl('ldBluff',BLUFF)}</label></div>
    <div class="card rg"><h3>Deine Würfel</h3>${wuerfelWahl()}</div>
    <a class="btn wide" href="#liarsdice/${D.partie.game?'partie':'stufen'}">${D.partie.game?'Partie fortsetzen':'Spielen'}</a><a class="btn ghost wide" href="#liarsdice/spiel">${D.game?'Übungsspiel fortsetzen':'Übungsspiel mit Karlo'}</a>`;
  const zeig=()=>{
    main.querySelectorAll('[data-n]').forEach(b=>{const an=+b.dataset.n===nZahl();b.classList.toggle('ghost',!an);b.setAttribute('aria-pressed',an)});
    main.querySelectorAll('[data-w]').forEach(s=>s.classList.toggle('ld-fehlt',!CREW[nZahl()].includes(+s.dataset.w)));
    $('ldN').textContent=['Zu zweit geht es schnell. Du kennst fast die Hälfte aller Würfel.','Ein guter Tisch zum Üben, mit 15 Würfeln.','Volle Mannschaft: 20 Würfel, viel Ungewissheit.'][nZahl()-2];
  };
  main.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{T.n=+b.dataset.n;save();zeig()});
  $('ldJoker').onchange=e=>{T.joker=e.target.checked;save()};waehle();
  zeig();rise(main.children);
}

/* ---------- Ein Spiel ---------- P: siehe Kopf von lernen.js */
function game(P){
  const K=P.netz;                                                     // K = Online-Runde (online-runde.js), dann sitzen dort Freunde
  let g=P.game, timer=null, alive=true, fertig=false, zug=0;           // zug zählt jede Änderung: nach dem Rechnen klar, ob der Stand noch derselbe ist
  let a=1, z=2, gewaehlt='';                                                       // was du gerade eingestellt hast: a Würfel mit der Zahl z
  let stufe=2, gez=0;                                                 // Aufdecken: 0 = „Lügner!“ wird gerufen, 1 = Becher sind oben und es wird gezählt (gez), 2 = Ergebnis
  let rat=null, tip=null, note='', lastHead='', vor=null, seit=0;
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms*(TEMPO[T.tempo]||TEMPO.normal)[1])};
  const nm=p=>p?K?K.name(p):NAME[g.wer[p]]:'Du', bild=(p,denkt)=>pirat(g.wer[p],denkt,false,K?K.zeichen(p):undefined), dran=()=>g.phase==='bieten'&&g.dran===0, auf=()=>g.phase==='auf';
  const passt=(w,zahl)=>w===zahl||g.joker&&w===1;                      // zählt dieser Würfel für die Zahl?
  const kleinste=()=>g.joker?2:1;

  function start(){
    clearTimeout(timer);const n=nZahl();
    g=P.game=Liars.neu({n,joker:!!T.joker,wer:CREW[n]});zug++;fertig=false;vor=null;gewaehlt='';frisch();save();zLeer();
    draw('neu');schritt(1100);
  }
  const frisch=()=>{tip=rat=null;note='';stufe=2;gez=0};
  // Vorschlag für dein Gebot: die Zahl, von der du am meisten hast, so niedrig wie erlaubt
  function vorwahl(){
    const eig=g.w[0], zahl=x=>eig.filter(w=>passt(w,x)).length;
    const l=[1,2,3,4,5,6].filter(x=>x>=kleinste()&&Liars.mindest(g,x)).sort((x,y)=>zahl(y)-Liars.mindest(g,y)-zahl(x)+Liars.mindest(g,x)||y-x);
    if(l.length){z=l[0];a=Liars.mindest(g,z)}
  }

  /* ----- Texte ----- */
  function coach(){
    if(auf())return ergebnis();
    const b=g.gebot;
    if(!dran())return [`${nm(g.dran)} überlegt …`,b?`${b.von?nm(b.von)+' behauptet':'Du behauptest'}: ${LiarsBild.text(b.a,b.z)}.`:`${nm(g.dran)} fängt die Runde an.`];
    if(!b)return ['Du fängst an','Wie viele Würfel mit einer Zahl liegen wohl unter allen Bechern zusammen?'];
    if(!hoeher())return ['Höher geht es nicht','Du kannst nur noch „Lügner!“ rufen.'];
    if(P.real||!P.help)return ['Du bist dran',`${nm(b.von)} behauptet: ${LiarsBild.text(b.a,b.z)}. Glaubst du das?`];
    const h=g.w[0].filter(w=>passt(w,b.z)).length, fehlt=b.a-h, rest=Liars.alle(g)-g.w[0].length;
    return ['Glaubst du das?',fehlt>0?`Du hast ${['keinen','einen'][h]||h} davon. Es ${fehlt===1?'müsste noch einer':`müssten noch ${fehlt}`} unter den ${rest} fremden Würfeln liegen.`:'Du hast selbst schon genug davon. Das Gebot stimmt sicher!'];
  }
  function ergebnis(){
    const e=g.erg, rufer=e.rufer?nm(e.rufer):'Du', wer=e.verliert?nm(e.verliert)+' verliert':'Du verlierst';
    if(stufe<2)return [`${rufer} ${e.rufer?'ruft':'rufst'}: Lügner!`,stufe?'Alle Becher hoch. Wir zählen nach.':`${e.bieter?nm(e.bieter)+' hat':'Du hast'} ${wen(e.a,e.z)} geboten.`];
    const raus=g.w[e.verliert].length===1;
    return [e.wahr?'Das Gebot stimmt':'Gelogen!',`${e.ist?`Es ${e.ist===1?'liegt':'liegen'} ${LiarsBild.text(e.ist,e.z)}`:'Es liegt kein einziger'} da, geboten ${e.a===1?'war einer':`waren ${LiarsBild.text(e.a,e.z).split(' ')[0]}`}. ${wer} ${raus?'den letzten Würfel.':'einen Würfel.'}`];
  }
  const hoeher=()=>[1,2,3,4,5,6].some(x=>x>=kleinste()&&Liars.mindest(g,x));

  /* ----- Anzeige ----- */
  // Der wievielte passende Würfel ist das? Gezählt wird reihum ab dir. So leuchtet beim Aufdecken einer nach dem anderen auf
  const stand=()=>{const l=[];let n=0;g.w.forEach((w,p)=>l[p]=w.map(x=>auf()&&passt(x,g.erg.z)?++n:0));return l};
  const lichtKl=n=>stufe<1?'':n&&n<=(stufe>1?99:gez)?'ld-hell':stufe>1?'ld-aus':'';
  function sitz(p,st){
    const w=g.w[p], raus=!w.length&&g.raus.includes(p), denkt=g.phase==='bieten'&&g.dran===p, letztes=[...g.verlauf].reverse().find(v=>v.p===p), offen=auf()&&stufe>0;
    const ruf=auf()&&g.erg.rufer===p?'<b>Lügner!</b>':letztes&&!offen?LiarsBild.gebot(letztes.a,letztes.z):'', alt=letztes&&!(g.gebot&&g.gebot.von===p);
    return `<button type="button" class="ld-sitz ld-${PLATZ[g.n][p]} ${raus?'ld-raus':''} ${denkt?'ld-dran':''} ${auf()&&stufe>1&&g.erg.verliert===p?'ld-verliert':''}" data-sitz="${p}" aria-label="${nm(p)}, ${raus?'raus':w.length===1?'1 Würfel':w.length+' Würfel'}">
      <span class="ld-figur">${bild(p,denkt)}</span>
      <span class="ld-schild"><b class="${nm(p).length>9?'ld-lang':''}">${nm(p)}</b><span class="ld-leben" aria-hidden="true">${raus?'<small>über Bord</small>':[0,1,2,3,4].map(i=>`<i class="${i<w.length?'':'ld-weg'}"></i>`).join('')}</span></span>
      <span class="ld-ablage">${raus?'':offen?w.map((x,i)=>wuerfel(x,{cls:lichtKl(st[p][i])})).join(''):becher()}</span>
      <span class="ld-ruft ${ruf?'':'ld-leer'} ${auf()&&g.erg.rufer===p?'ld-luegner':alt?'ld-alt':''}">${ruf}</span></button>`;
  }
  function mitte(){
    const b=g.gebot, n=Liars.alle(g);
    if(auf()&&stufe>0)return `<small>${stufe>1?'Es liegen':'Gezählt'}</small><b class="ld-gross ${stufe>1?g.erg.wahr?'ld-gut':'ld-rot':''}"><span class="ld-zahl">${stufe>1?g.erg.ist:gez}</span> × ${wuerfel(g.erg.z)}</b><small>geboten: ${g.erg.a}</small>`;
    if(!b)return `<small>Runde ${g.runde}</small><b class="ld-gross ld-still">Noch kein Gebot</b><small>${n} Würfel im Spiel</small>`;
    const c=!P.real&&P.help&&b.von&&!auf()?`stimmt ${/fast|ganz/.test(pz(ch()))?pz(ch()):'zu '+pz(ch())}`:`von ${n} Würfeln`;
    return `<small>${b.von?nm(b.von)+(nm(b.von).length>8?':':' bietet'):'Du bietest'}</small><b class="ld-gross"><span class="ld-zahl">${b.a}</span> × ${wuerfel(b.z)}</b><small>${c}</small>`;
  }
  const ch=()=>Liars.chance(Liars.sicht(g,0),g.gebot.a,g.gebot.z);
  function knoepfe(){
    if(auf())return `<div class="ld-wahl ld-eins">${stufe>1?`<button type="button" class="btn wide" data-act="next">${fertig?'Ergebnis ansehen':'Neu würfeln'}</button>`:'<button type="button" class="btn ghost wide" data-act="flott">Gleich zum Ergebnis</button>'}</div>`;
    const an=dran(), kann=an&&hoeher(), aus=an?'':'disabled', min=an?Liars.mindest(g,z):0;
    return `<div class="ld-wahl ${an?'':'ld-warten'}"><div class="ld-stell"><button type="button" class="chip" data-act="minus" aria-label="Ein Würfel weniger" ${kann&&a>min?'':'disabled'}>−</button><output aria-label="Anzahl">${a}</output><button type="button" class="chip" data-act="plus" aria-label="Ein Würfel mehr" ${kann&&a<Liars.alle(g)?'':'disabled'}>+</button></div>
      <div class="ld-zahlen-w">${[1,2,3,4,5,6].map(x=>`<button type="button" class="ld-z ${an&&x===z?'ld-an':''}" data-z="${x}" aria-label="Zahl ${x}" aria-pressed="${an&&x===z}" ${an&&x>=kleinste()&&Liars.mindest(g,x)?'':'disabled'}>${wuerfel(x)}</button>`).join('')}</div>
      <div class="ld-acts ${P.real?'ld-zwei':''}">${P.real?'':`<button type="button" class="btn ghost ld-tipp" data-act="tip" aria-label="Tipp von Karlo" ${aus}>💡</button>`}
        <button type="button" class="btn ${an&&g.gebot?'ld-warn':'ghost'}" data-act="luegner" ${an&&g.gebot?'':'disabled'}>Lügner!</button><button type="button" class="btn ${kann?'':'ghost'}" data-act="bieten" ${kann?'':'disabled'}>Bieten</button></div></div>`;
  }
  function draw(wie){                                                 // wie: 'neu' = erste Anzeige, 'laden' = erste Anzeige mitten im Spiel
    leiste();
    if(dran()&&gewaehlt!==g.runde+'/'+g.verlauf.length){gewaehlt=g.runde+'/'+g.verlauf.length;vorwahl()}   // einmal pro Zug vorschlagen, danach gilt deine Einstellung
    const [head,txt]=coach(), st=stand(), b=g.gebot, zeig=auf()?stufe>0:b&&dran()&&P.help&&!P.real;
    const html=`<div class="ld-spiel ${P.real?'ld-real':''} ${K?'ld-on':''} ld-n${g.n}">
      <div class="ld-buehne"><div class="ld-platte"></div>
        ${g.wer.map((_,p)=>p?sitz(p,st):'').join('')}
        <div class="ld-mitte">${mitte()}</div>
        <div class="ld-ich ${dran()?'ld-dran':''} ${auf()&&stufe>1&&!g.erg.verliert?'ld-verliert':''}"><small>${!g.w[0].length?'Du bist über Bord':auf()&&!g.erg.rufer?'Du rufst: Lügner!':`Deine Würfel${g.joker?', Einsen sind Joker':''}`}</small>
          <span class="ld-hand">${g.w[0].map((x,i)=>wuerfel(x,{cls:auf()?lichtKl(st[0][i]):zeig&&passt(x,b.z)?'ld-hell':''})).join('')||'<small>Du schaust jetzt zu</small>'}</span></div></div>
      <div class="ld-feld">${coachHtml({real:P.real&&P.level,mine:dran(),tip,note:auf()?'':note,head,txt:P.real&&note?'':txt,face:auf()&&stufe>1?(g.erg.verliert?'cheer':'oops'):undefined})}</div>
      ${knoepfe()}
      <div class="ld-log" aria-hidden="true"><h3>Runde ${g.runde}</h3><ol>${g.verlauf.slice(-9).map(v=>`<li><b>${nm(v.p)}</b> ${LiarsBild.gebot(v.a,v.z)}</li>`).join('')||'<li>Noch kein Gebot</li>'}${auf()?`<li class="ld-ls"><b>${nm(g.erg.rufer)}</b> Lügner!</li>`:''}</ol></div></div>`;
    if(wie)main.innerHTML=html;else umbau(html);                      // siehe effekte.js
    const alt=vor;vor={runde:g.runde,geb:g.verlauf.length,stufe:auf()?stufe:-1,gez};
    if(head!==lastHead){if(!P.real)pop(main.querySelector('.ld-feld .bubble'));lastHead=head}
    if(calm.matches)return;
    if(wie==='laden')return void main.querySelectorAll('.ld-spiel>*').forEach(e=>anim(e,[{opacity:0},{opacity:1}],400));
    bewege(alt);
  }

  /* ----- Bewegung und Effekte (reiner Schmuck, das Spiel wartet nie darauf) ----- */
  const q=s=>main.querySelector(s), feld=()=>q('.ld-buehne'), sitzVon=p=>p?q(`[data-sitz="${p}"]`):q('.ld-ich');
  function bewege(alt){
    if(!alt||alt.runde!==g.runde)return mischen(!alt);
    if(alt.geb<g.verlauf.length){                                     // neues Gebot: es wandert vom Spieler in die Mitte
      const m=q('.ld-gross'), v=g.gebot.von, s=sitzVon(v), r=kasten(s), t=kasten(m), dx=(r.left+r.width/2-t.left-t.width/2)*.8, dy=(r.top+r.height/2-t.top-t.height/2)*.8;
      anim(m,[{opacity:0,transform:`translate(${dx}px,${dy}px) scale(.5)`},{opacity:1,transform:'scale(1.12)',offset:.65},{transform:'none'}],560);
      if(v)pop(s.querySelector('.ld-ruft'));
    }
    if(!auf())return;
    if(stufe===0&&alt.stufe<0){zRuf(feld(),'Lügner!',0,950);if(g.erg.rufer){const s=sitzVon(g.erg.rufer);pop(s.querySelector('.ld-ruft'));zRing(feld(),s.querySelector('.ld-figur'),80)}}
    if(stufe>0&&alt.stufe<1)heben();
    if(stufe===1&&gez>alt.gez){const w=letzter();anim(w,[{transform:'none'},{transform:'translateY(-9px) scale(1.18)',offset:.4},{transform:'none'}],420);zRing(feld(),w,0,1.7);anim(q('.ld-gross .ld-zahl'),[{transform:'scale(1.5)'},{transform:'none'}],300)}
    if(stufe===2&&alt.stufe<2){
      const e=g.erg, s=sitzVon(e.verliert), m=q('.ld-gross');
      anim(m,[{transform:'scale(1.45)'},{transform:'none'}],480);shake(e.verliert?s.querySelector('.ld-figur'):s.querySelector('.ld-hand'));
      if(e.verliert&&(!e.rufer||!e.bieter)){zFunken(feld(),m,18);zSchein(feld(),m)}
      if((e.verliert||K)&&g.w[e.verliert].length===1)zRuf(feld(),'Über Bord!',250,1400);
    }
  }
  // Der Würfel, der gerade mitgezählt wurde (gez), steht reihum ab dir
  const letzter=()=>{const st=stand(), p=st.findIndex(l=>l.includes(gez));return gez&&p>=0?sitzVon(p).querySelectorAll('.ld-w')[st[p].indexOf(gez)]:null};
  // Alle Becher gehen hoch, darunter liegen die Würfel
  function heben(){
    main.querySelectorAll('.ld-sitz:not(.ld-raus) .ld-ablage').forEach((e,i)=>{
      const t=document.createElement('span');t.className='zug ld-hoch';t.innerHTML=becher();e.append(t);
      t.animate([{opacity:1,transform:'none'},{opacity:1,transform:'translateY(-26px) rotate(-14deg)',offset:.55},{opacity:0,transform:'translateY(-44px) rotate(-22deg)'}],{duration:620,delay:i*110,easing:'ease-in-out',fill:'both'}).onfinish=()=>t.remove();
    });
  }
  // Neue Runde: Becher schütteln, bei dir hebt er sich danach und zeigt deine Würfel
  function mischen(){
    const ruettel=[{transform:'none'},{transform:'translate(-5px,-7px) rotate(-9deg)'},{transform:'translate(5px,-3px) rotate(8deg)'},{transform:'translate(-4px,-6px) rotate(-7deg)'},{transform:'translate(4px,-2px) rotate(6deg)'},{transform:'none'}];
    main.querySelectorAll('.ld-ablage .ld-becher').forEach((e,i)=>anim(e,ruettel,620,i*90));
    if(!g.w[0].length)return;
    const h=q('.ld-hand'), t=document.createElement('span');t.className='zug ld-mix';t.innerHTML=becher();h.append(t);
    t.animate([{opacity:0,transform:'translateY(-40px)'},{opacity:1,transform:'none',offset:.16},{transform:'translate(-9px,-8px) rotate(-10deg)',offset:.28},{transform:'translate(9px,-3px) rotate(9deg)',offset:.4},{transform:'translate(-7px,-6px) rotate(-7deg)',offset:.52},{opacity:1,transform:'none',offset:.66},{opacity:0,transform:'translateY(-58px) rotate(-16deg)'}],{duration:1050,easing:'ease-in-out',fill:'both'}).onfinish=()=>t.remove();
    h.querySelectorAll('.ld-w').forEach((e,i,l)=>anim(e,[{opacity:0,transform:`translateX(${((l.length-1)/2-i)*34}px) rotate(${i%2?-160:160}deg) scale(.6)`},{opacity:1,transform:'none'}],480,690+i*35));
  }

  /* ----- Ablauf ----- */
  function wandel(tu){
    if(tu()===false)return false;
    zug++;seit=Date.now();tip=rat=null;save();draw();return true;
  }
  function schritt(extra=0){
    if(auf())return aufdecken();
    const bei=zug;
    if(dran()){seit=Date.now();if(!P.real)rat=denken('Liars','rat',Liars.sicht(g,0));return}
    const m=K?K.zugVon():denken('Liars','computer',Liars.sicht(g,g.dran),P.level,bluffen());      // rechnet schon während der Pause
    later(async()=>{
      const x=await m;
      if(!alive||zug!==bei)return;
      if(x.luegner)return ruft();
      wandel(()=>{if(setz(x)===false){if(K)return false;const y=notgebot();return y?Liars.bieten(g,y.a,y.z):Liars.luegner(g)}})&&schritt();
    },1000+Math.random()*600+extra);
  }
  const notgebot=()=>{const x=[2,3,4,5,6].map(z=>({z,a:Liars.mindest(g,z)})).filter(x=>x.a).sort((x,y)=>x.a-y.a);return x[0]};   // dürfte nie nötig sein
  // Einen Zug nach den Regeln ausführen, online über die Runde (verschickt ihn, wenn er von dir ist)
  function setz(m){
    if(K){const neu=K.tu(m);if(!neu)return false;g=neu;return true}
    return m.luegner?Liars.luegner(g):Liars.bieten(g,m.a,m.z);
  }
  // Ist die Partie mit diesem Aufdecken entschieden? Online erst, wenn nur noch einer Würfel hat
  function vorbei(){
    const v=g.erg.verliert, raus=g.w[v].length===1, uebrig=g.w.filter(w=>w.length).length-(raus?1:0);
    return raus&&(!K&&!v||uebrig===1);
  }
  function ruft(){
    if(setz({luegner:true})===false)return;
    stufe=0;gez=0;note='';
    const e=g.erg;
    if(!K&&!e.rufer){Z.rufe++;if(!e.wahr)Z.treffer++}
    if(vorbei()){fertig=true;zaehle(P,e.verliert?1:-1)}                // gleich zählen, dann ist es egal, ob man die Seite verlässt
    wandel(()=>{});schritt();
  }
  // Schritt für Schritt: rufen → Becher hoch → jeden passenden Würfel zählen → Ergebnis
  function aufdecken(){
    if(stufe===0)return later(()=>{stufe=1;draw();aufdecken()},1150);
    if(stufe===1)return later(()=>{if(gez<g.erg.ist){gez++;draw()}else{stufe=2;draw()}aufdecken()},gez?gez<g.erg.ist?330:620:850);
    if(K){clearTimeout(timer);timer=setTimeout(()=>{if(alive)next()},8000)}   // online geht es von selbst weiter, damit niemand alle aufhält
  }
  function next(){
    if(!auf()||stufe<2)return;
    clearTimeout(timer);
    if(fertig){if(K)g=K.weiter();return schluss()}
    frisch();
    wandel(()=>{if(K)g=K.weiter();else Liars.weiter(g)});schritt(900);
  }
  function schluss(){
    if(K){
      const s=g.sieger, n=g.w[s].length, rest=n===1?'einen Würfel':n+' Würfel';
      return K.ende({win:!s,punkte:[s],pics:s?karlo('sad')+bild(s):karlo('cheer'),title:s?`${nm(s)} hat gewonnen`:'Du hast gewonnen!',
        text:s?`${nm(s)} hat nach ${g.runde} Runden noch ${rest}.${g.n>2?` Du bist auf Platz ${g.n-g.raus.indexOf(0)} von ${g.n}.`:''}`:`Alle anderen sind über Bord, und du hast noch ${rest}. Stark gespielt nach ${g.runde} Runden!`});
    }
    const sieg=g.erg.verliert!==0, uebrig=g.w[0].length, platz=g.w.filter(w=>w.length).length;
    endScreen('liarsdice',sieg?{pics:karlo('cheer'),title:'Du hast gewonnen!',text:`Alle anderen sind über Bord, und du hast noch ${uebrig===1?'einen Würfel':uebrig+' Würfel'}. Stark gespielt nach ${g.runde} Runden!`,win:true}
      :{pics:karlo('sad'),title:g.n===2?`${nm(1)} hat gewonnen`:`Platz ${platz} von ${g.n}`,text:`Nach ${g.runde} Runden war dein letzter Würfel weg. ${platz===2&&g.n>2?'Knapp vorbei!':'Beim nächsten Mal durchschaust du sie.'}`,hint:'Tipp: Biete am liebsten die Zahl, von der du selbst am meisten hast.'},P);
  }
  // Karlos kurze Meinung zu deinem Gebot
  function meint(){
    const v=Liars.sicht(g,0), c=Liars.chance(v,a,z);
    return c>.75?'Sicheres Gebot.':c>.45?'Gutes Gebot.':c>.25?'Mutig, aber gut möglich.':c>.1?'Ein Bluff! Mal sehen, ob sie dir glauben.':'Sehr gewagt!';
  }
  async function showTip(){
    if(!rat||tip)return;
    const bei=zug, r=await rat;
    if(!alive||zug!==bei||!dran())return;
    if(!r.luegner){a=r.a;z=r.z}
    tip=`${r.luegner?'Ruf „Lügner!“.':`Biete ${wen(r.a,r.z)}.`} ${r.grund}`;draw();hopSmall(main.querySelector('.ld-feld .karlo'),true);
  }

  /* ----- Fenster ----- */
  function opts(){
    if(fertig&&!K)return;
    gameOpts({D:P,levelHint:'„Leicht“ macht Anfängerfehler',start,redraw:()=>{if(!fertig)draw()},bind:waehle,
      extra:`<p class="hint">${g.n} Spieler${g.joker?', Einsen sind Joker':''}.</p>${wuerfelWahl()}<label class="set-row"><span>Tempo der Computer</span>${wahl('ldTempo',TEMPO)}</label>
        ${K?'':`<label class="set-row"><span>Computer bluffen<small>gilt ab dem nächsten Zug</small></span>${wahl('ldBluff',BLUFF)}</label>`}${P.real?'':'<a class="btn ghost wide" href="#liarsdice/tisch">Mannschaft und Joker für neue Spiele</a>'}`});
  }
  const werIst=p=>openDlg(`<div class="sheet-head"><h2>${nm(p)}</h2><button type="button" class="btn ghost" data-close>Fertig</button></div><div class="ld-wer">${bild(p)}<p>${WESEN[g.wer[p]]}${bluffen(K?K.e.bluff:T.bluff)?'':' Bluffen ist gerade ausgeschaltet.'}</p></div>`);

  /* ----- Bedienung ----- */
  main.onclick=e=>{
    const t=e.target.closest('[data-act],.ld-z'), was=t?.dataset.act, sitz=e.target.closest('[data-sitz]');
    if(was==='again')return start();
    if(was==='rules')return LiarsLernen.regeln();
    if(!main.querySelector('.ld-spiel'))return;                       // Schluss-Seite
    if(was==='opts')return opts();
    if(was==='next')return Date.now()-seit>250&&next();
    if(auf()&&stufe<2&&(was==='flott'||e.target.closest('.ld-buehne'))&&Date.now()-seit>350){clearTimeout(timer);zLeer();gez=g.erg.ist;stufe=2;seit=Date.now();draw();return aufdecken()}
    if(sitz)return K&&K.mensch(+sitz.dataset.sitz)?undefined:werIst(+sitz.dataset.sitz);
    if(!dran()||!t||t.disabled)return;
    const x=!was&&+t.dataset.z;
    if(x){z=x;a=Math.max(tip?1:a,Liars.mindest(g,z));tip=null;return draw()}
    if(was==='plus'||was==='minus'){const n=a+(was==='plus'?1:-1);if(Liars.darf(g,n,z)){a=n;tip=null;draw()}return}
    if(was==='tip')return showTip();
    if(Date.now()-seit<300)return;                                    // Doppeltipp löst nichts zweimal aus
    if(was==='luegner'&&g.gebot)return ruft();
    if(was==='bieten'){const m=!P.real&&P.help?meint():'';if(wandel(()=>{note=m;return setz({a,z})}))schritt()}
  };
  if(K&&g.phase==='ende')schluss();
  else if(K){if(auf())fertig=vorbei();draw(K.frisch?'neu':'laden');schritt(K.frisch?1100:500)}
  else if(g&&g.phase!=='ende'){note=P.real?'':'Weiter geht’s, wo du aufgehört hast.';draw('laden');schritt(500)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

/* ---------- Online mit Freunden (online-runde.js) ---------- Platz 0 am Tisch bekommt online Juna, falls dort der Computer spielt */
const FIGUREN=[4,1,2,3];
const runde=onlineRunde({id:'liarsdice',D,plaetze:[2,3,4],game,figuren:FIGUREN.map(w=>({name:NAME[w],zeichen:KURZ[w]})),
  einst:[{k:'joker',text:'Einsen sind Joker',klein:'Auf Einsen bieten darf man dann nicht',werte:[['nein','Nein'],['ja','Ja']],std:'nein'},{k:'bluff',text:'Computer bluffen',werte:Object.entries(BLUFF).map(([k,[n]])=>[k,n]),std:'normal'}],
  neu(e,n,w,rnd){const g=Liars.neu({n,joker:e.joker==='ja',wer:FIGUREN.slice(0,n)},rnd);g.dran=g.anf=w;return g},
  dran:g=>g.phase==='bieten'?g.dran:-1,auto:g=>g.phase==='auf',weiter:(g,rnd)=>Liars.weiter(g,rnd,true),
  zug:(g,m)=>m.luegner?Liars.luegner(g):Liars.bieten(g,m.a,m.z),
  code:m=>m.luegner?'L':m.a+'-'+m.z,lies:t=>{const [a,z]=t.split('-');return t==='L'?{luegner:true}:{a:+a,z:+z}},
  bot(g,p,e){const v=Liars.sicht(g,p);v.wer=v.wer.map((w,i)=>i===p?w:0);return denken('Liars','computer',v,e.stufe,bluffen(e.bluff))},   // wer = 0: der Computer weiß nicht, wer Mensch ist, und schätzt alle gleich ein
  drehen(g,k,n){
    const s=p=>onlineRunde.sitz(p,k,n), l=x=>onlineRunde.rolle(x,k), e=g.erg;
    return {...g,wer:l(g.wer),w:l(g.w),dran:s(g.dran),anf:s(g.anf),gebot:g.gebot&&{...g.gebot,von:s(g.gebot.von)},verlauf:g.verlauf.map(v=>({...v,p:s(v.p)})),
      erg:e&&{...e,rufer:s(e.rufer),bieter:s(e.bieter),verliert:s(e.verliert)},raus:g.raus.map(s),sieger:s(g.sieger)};
  }});

addGame({id:'liarsdice',...course({id:'liarsdice',name:'Liar’s Dice',D,lessons:LiarsLernen.LESSONS,kinds:LiarsLernen.kinds,view:LiarsLernen.view,hero:LiarsBild.held,
    intro:'Das alte Würfelspiel der Seeleute: würfeln, bluffen, Lügner entlarven. Schritt für Schritt erklärt.',
    score:()=>`${D.won||0} gewonnen`,rules:LiarsLernen.regeln,game,freunde:runde.zeile,zusatz,seiten:{tisch:tischSeite,online:runde.seite},begonnen:g=>!!g&&(g.runde>1||g.verlauf.some(v=>!v.p)||g.phase==='auf'),
    stufen:{leicht:'Schätzt nur grob und liegt oft daneben.',mittel:'Rechnet mit, wie wahrscheinlich ein Gebot ist, und blufft ab und zu.',schwer:'Liest aus deinen Geboten, was du wohl hast, und blufft geschickt.'},
    fair:'Fair gespielt: Die Computer schauen nie unter deinen Becher.',whyNot:()=>'Schau noch einmal genau hin.'})});
}
