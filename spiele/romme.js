/* Rommé: Übungsspiel mit Karlo, normales Spiel, „Tisch und Regeln“ und Online mit Freunden.
   Regeln und Computer stehen in romme-regeln.js (Romme), Lektionen und Spickzettel in romme-lernen.js (RommeLernen).
   Alles in einem Block { }, damit sich die Spiele nicht in die Quere kommen. */
{
const D=store.romme=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,game:null},store.romme);
// Dein Tisch für neue Spiele: n = Spieler mit dir · runden · erst = Punkte für die erste Auslage · ablage: 'immer' | 'nach' (erst nach der ersten Auslage) · tempo der Computer
const T=D.tisch=Object.assign({n:3,runden:3,erst:40,ablage:'immer',tempo:'normal'},D.tisch);
const NAME=['Du','Sepp','Resi','Vroni'], COLOR=['#e4bd72','#93c5a3','#d6a3ba','#dcab7c'];
const TEMPO={ruhig:['Gemütlich',1.6],normal:['Normal',1],schnell:['Schnell',.5]};
const {karte,gruppe:gruppenBild,kartenTxt}=RommeLernen;
const passtZu=(l,x,sonst)=>l.includes(x)?x:sonst;
const regelwerk=()=>({n:passtZu([2,3,4],+T.n,3),erst:passtZu([30,40],+T.erst,40),ablage:T.ablage==='nach'?'nach':'immer',runden:passtZu([1,3,5],+T.runden,3)});
const rundenTxt=n=>n===1?'eine Runde':`${n} Runden`;

/* ---------- Tisch und Regeln ---------- */
const zusatz=()=>{const R=regelwerk();return `<a class="card el-link" href="#romme/tisch"><span class="g-txt"><b>Tisch und Regeln</b><span>${R.n} Spieler, ${rundenTxt(R.runden)}, erste Auslage ab ${R.erst} Punkten</span></span><span class="go" aria-hidden="true">→</span></a>${blattZeile()}`};
function tischSeite(){
  const R=regelwerk(), wahl=(id,l,w)=>`<select id="${id}">${l.map(([v,n])=>`<option value="${v}" ${String(v)===String(w)?'selected':''}>${n}</option>`).join('')}</select>`;
  main.innerHTML=`<div class="hero-d"><h2>Tisch und Regeln</h2><p>Gilt für jedes neue Spiel.${D.game||D.partie.game?' Dein laufendes Spiel geht unverändert weiter.':''}</p></div>
    <div class="card rg"><label class="set-row"><span>Spieler<small>mit dir zusammen</small></span>${wahl('roN',[[2,'2'],[3,'3'],[4,'4']],R.n)}</label>
      <label class="set-row"><span>Runden<small>Am Ende gewinnt, wer die wenigsten Minuspunkte hat.</small></span>${wahl('roRunden',[[1,'1'],[3,'3'],[5,'5']],R.runden)}</label>
      <label class="set-row"><span>Tempo<small>So schnell spielen die Computer.</small></span>${wahl('roTempo',Object.entries(TEMPO).map(([v,[n]])=>[v,n]),T.tempo)}</label></div>
    <div class="card rg"><label class="set-row"><span>Erste Auslage<small>So viele Punkte brauchst du mindestens.</small></span>${wahl('roErst',[[40,'40 Punkte'],[30,'30 Punkte']],R.erst)}</label>
      <label class="set-row"><span>Ablage nehmen<small>Ab wann du die offene Karte nehmen darfst.</small></span>${wahl('roAblage',[['immer','Immer'],['nach','Nach Auslage']],R.ablage)}</label></div>
    <a class="btn wide" href="#romme/${D.partie.game?'partie':'stufen'}">${D.partie.game?'Partie fortsetzen':'Spielen'}</a><a class="btn ghost wide" href="#romme/spiel">${D.game?'Übungsspiel fortsetzen':'Übungsspiel mit Karlo'}</a>`;
  for(const [id,k,zahl] of [['roN','n',1],['roRunden','runden',1],['roErst','erst',1],['roAblage','ablage'],['roTempo','tempo']])$(id).onchange=e=>{T[k]=zahl?+e.target.value:e.target.value;save()};
  rise(main.children);
}

/* ---------- Ein Spiel ---------- P: siehe Kopf von lernen.js */
function game(P){
  const K=P.netz;                                                     // K = Online-Runde (online-runde.js), dann sitzen dort Freunde
  let g=P.game, timer=null, alive=true, zug=0, seit=0;                // zug zählt jede Änderung: nach dem Rechnen klar, ob der Stand noch derselbe ist
  let mk=new Set();                                                   // markierte Karten
  let ord=P.ord||[], art='passend';                                   // Reihenfolge deiner Karten auf dem Bildschirm, art = wie „Sortieren“ zuletzt sortiert hat
  let tip=null, rat=null, note='', lastHead='', mass=null;            // mass = Größe der freien Fläche auf dem Tisch
  const nm=p=>K&&p?K.name(p):NAME[p], bild=(p,dran)=>K?robo(dran,false,COLOR[p],K.zeichen(p)):robo(dran,false,COLOR[p],NAME[p][0]);
  const dran=()=>g.dran===0&&(g.phase==='zieh'||g.phase==='spiel'), aus=()=>g.phase==='runde'||g.phase==='ende', hilfe=()=>P.help&&!P.real;
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms*(K?1:(TEMPO[T.tempo]||TEMPO.normal)[1]))};
  const sichern=()=>{if(!K)P.ord=ord;save()};

  function start(){
    clearTimeout(timer);zLeer();g=P.game=Romme.neu(regelwerk());frisch();note='';sichern();
    draw('neu');schritt(1500);
  }
  function frisch(){mk.clear();tip=rat=null;ord=[];sortieren('passend')}

  /* ----- Deine Karten sortieren ----- „passend“: fertige Gruppen zuerst, der Rest nach Farbe. „wert“: nach dem Wert, dann sieht man Sätze besser */
  function sortieren(wie=art==='passend'?'wert':'passend'){
    art=wie;const h=g.hand[0], F='SHCD', w=c=>Romme.joker(c)?99:Romme.wert(c), f=c=>F.indexOf(Romme.farbe(c));
    if(wie==='wert'){ord=[...h].sort((a,b)=>w(a)-w(b)||f(a)-f(b));return}
    const r=Romme.teile(h,Romme.NACH.strafe,[]);
    ord=[...r.aus.flat(),...r.rest.sort((a,b)=>(Romme.joker(a)-Romme.joker(b))||f(a)-f(b)||w(a)-w(b))];
  }
  // Nach jedem Zug: was weg ist, fliegt raus, neue Karten kommen hinten dran
  const hand=()=>{const h=g.hand[0];ord=ord.filter(c=>h.includes(c));for(const c of h)if(!ord.includes(c))ord.push(c);for(const c of mk)if(!h.includes(c))mk.delete(c);return ord};

  /* ----- Was ist gerade markiert? ----- */
  const markiert=()=>ord.filter(c=>mk.has(c));
  // Passen alle markierten Karten an diese Gruppe? → Züge der Reihe nach oder null. seite 'u' | 'o': welche Hälfte angetippt wurde
  function anlegen(i,karten,seite){
    const zuege=[];let k=[...g.tisch[i].k], rest=[...karten];
    if(rest.length===1&&Romme.tauschbar(k,rest[0])>=0)return [{t:'tausch',c:rest[0],i}];
    while(rest.length){
      const da=rest.map(c=>({c,s:Romme.passt(k,c)})).filter(x=>x.s.length);if(!da.length)return null;
      const x=da.find(x=>!Romme.joker(x.c))||da[0], s=x.s.includes(seite)?seite:x.s[0];   // Joker zuletzt, sie passen fast überall
      zuege.push({t:'an',c:x.c,i,s});k=s==='u'?[x.c,...k]:[...k,x.c];rest=rest.filter(c=>c!==x.c);
    }
    return zuege;
  }

  /* ----- Texte ----- */
  function coach(){
    if(aus())return g.erg.sieger<0?['Der Stapel ist leer','Niemand wurde fertig. Alle zählen, was sie noch auf der Hand haben.']:g.erg.sieger?[`${nm(g.erg.sieger)} ist fertig`,'Deine restlichen Karten zählen als Minuspunkte.']:['Du bist fertig!','Alle anderen bekommen Minuspunkte für ihre Karten.'];
    if(!dran())return [`${nm(g.dran)} ist dran`,g.offen[g.dran]?'':'Hat noch nichts ausgelegt.'];
    const nach=g.R.ablage==='nach'&&!g.offen[0];
    if(g.phase==='zieh')return ['Zieh eine Karte',note?'':nach?'Die Ablage geht erst nach deiner ersten Auslage.':'Vom Stapel, oder offen von der Ablage.'];
    if(g.muss)return ['Joker ausspielen','Leg ihn an eine Gruppe oder mit zwei Karten neu aus.'];
    if(!g.offen[0]){
      const r=Romme.teile(g.hand[0],Romme.NACH.punkte), p=r.aus.reduce((s,k)=>s+Romme.gruppe(k).punkte,0);
      return p>=g.R.erst?['Du kannst auslegen!',`Deine Gruppen zählen ${p} Punkte: markieren und auslegen.`]
        :['Wirf eine Karte ab',p?`${p} von ${g.R.erst} Punkten. Leg ab, was zu nichts passt.`:'Noch hast du keine Gruppe. Leg ab, was zu nichts passt.'];
    }
    return ['Dein Zug','Karte antippen, dann eine passende Gruppe. Oder ablegen.'];
  }
  // Zeile zwischen Stapel und Ablage: was bringen die markierten Karten?
  function info(){
    const l=markiert(), r=l.length>2?Romme.gruppen(l):null, erst=!g.offen[0]&&dran()&&g.phase==='spiel';
    if(aus()||!dran())return P.real?'':`<small>${aus()?`Runde ${g.runde} von ${g.R.runden}`:`${nm(g.dran)} ist dran`}</small>`;
    if(g.phase==='zieh')return `<small>${g.R.ablage==='nach'&&!g.offen[0]?'Ablage erst nach deiner ersten Auslage':'Stapel oder Ablage?'}</small>`;
    const p=r?.punkte||0, txt=!l.length?erst?`Erste Auslage ab <b>${g.R.erst}</b> Punkten`:'Tipp auf deine Karten':r?erst?`<b>${p}</b> von ${g.R.erst} Punkten`:`Passt: <b>${p}</b> Punkte`:l.length===1?karteWort(l[0]):`${l.length} Karten markiert`;
    return `${erst?`<span class="ro-bal"><i style="transform:scaleX(${Math.min(1,p/g.R.erst)})"></i></span>`:''}<small>${txt}</small>`;
  }
  const karteWort=c=>Romme.joker(c)?'Joker':kartenTxt(c);
  const stand=()=>g.R.runden===1?'Eine Runde':`Runde ${g.runde}/${g.R.runden}${g.liste.length?' · '+g.punkte.map((x,p)=>`${nm(p)} <b>${x}</b>`).join(' · '):''}`;

  /* ----- Anzeige ----- */
  function gegner(p){
    const n=g.hand[p].length, an=!aus()&&g.dran===p;
    return `<div class="ro-g ${an?'ro-dran':''}" data-p="${p}">${bild(p,an)}<span><b>${nm(p)}</b><small class="${n<4&&!aus()?'ro-wenig':''}">${n===1?'1 Karte':n+' Karten'}</small></span></div>`;
  }
  // Größe der Karten auf dem Tisch: so groß, dass alle Gruppen Platz haben
  function weite(){
    if(!mass)return [40,15];
    const [b,h]=mass, gross=b>560?62:46, l=g.tisch.map(t=>t.k.length);
    for(let w=gross;w>=22;w-=2){
      let reihen=1,x=0;for(const n of l){const m=w*(1+(n-1)*.48);if(x&&x+m>b){reihen++;x=0}x+=m+(b>560?16:11)}
      if(reihen*(w*1.42+15)<=h+1)return [w,15];
    }
    for(let w=30;w>20;w-=2){                                          // sehr voll: ohne Namen und dichter zusammen
      let reihen=1,x=0;for(const n of l){const m=w*(1+(n-1)*.48);if(x&&x+m>b){reihen++;x=0}x+=m+11}
      if(reihen*(w*1.42+4)<=h+4)return [w,4];
    }
    return [20,3];                                                   // passt gar nicht mehr: scrollen
  }
  function abrechnung(){
    const e=g.erg, best=Romme.sieger(g), zeig=g.R.runden>1, l=g.punkte.map((_,p)=>p).sort((a,b)=>g.punkte[a]-g.punkte[b]||a-b);
    return `<div class="ro-erg"><h3>${e.sieger<0?'Stapel leer':e.hand?'Hand-Rommé!':e.sieger?`${nm(e.sieger)} ist fertig`:'Du bist fertig!'}</h3>${e.hand?`<p>${e.sieger?`${nm(e.sieger)} hat`:'Du hast'} alles auf einmal ausgelegt, die Punkte zählen doppelt.</p>`:''}
      <table><tr><th></th><th>${zeig?'diese Runde':'Minuspunkte'}</th>${zeig?'<th>gesamt</th>':''}</tr>${l.map(p=>`<tr class="${best.includes(p)?'ro-best':''}"><td>${nm(p)}</td><td>${e.pkt[p]}</td>${zeig?`<td>${g.punkte[p]}</td>`:''}</tr>`).join('')}</table></div>`;
  }
  function knoepfe(){
    if(aus())return `<div class="ro-kn ro-eins"><button type="button" class="btn" data-act="next">${g.phase==='ende'?'Ergebnis ansehen':'Nächste Runde'}</button></div>`;
    const an=dran()&&g.phase==='spiel', l=markiert(), r=an&&l.length>2&&Romme.gruppen(l), kann=r&&!Romme.pruefe(g,{t:'aus',m:r.m});
    return `<div class="ro-kn">${P.real?'':`<button type="button" class="btn ghost" data-act="tip" aria-label="Tipp von Karlo" ${dran()?'':'disabled'}>💡</button>`}<button type="button" class="btn ghost" data-act="sort">Sortieren</button>
      <button type="button" class="btn ${kann?'':'ghost'}" data-act="aus" ${an&&l.length?'':'disabled'}>Auslegen</button><button type="button" class="btn ${an&&l.length===1&&!g.muss?'':'ghost'}" data-act="ab" ${an&&l.length===1?'':'disabled'}>Ablegen</button></div>`;
  }
  function draw(wie){                                                 // wie: 'neu' = erste Anzeige mit Austeilen, 'laden' = erste Anzeige mitten im Spiel
    leiste();
    const old=wie?new Map():spots(main), h=hand(), mein=dran(), [head,txt]=coach(), l=markiert(), spielt=mein&&g.phase==='spiel';
    const fertig=hilfe()&&spielt?new Set(Romme.teile(g.hand[0],g.offen[0]?Romme.NACH.strafe:Romme.NACH.punkte,[]).aus.flat()):new Set();
    const geht=spielt&&l.length&&g.offen[0]?g.tisch.map((_,i)=>{const z=anlegen(i,l);return !!z&&!Romme.pruefe(g,z[0])}):[], [w,rz]=weite(), oben=g.ablage.slice(-2);
    const nehm=mein&&g.phase==='zieh', darfAb=nehm&&!Romme.pruefe(g,{t:'a'});
    const html=`<div class="ro-spiel ${P.real?'ro-real':'ro-ueb'}">
      <div class="ro-geg">${g.hand.map((_,p)=>p?gegner(p):'').join('')}</div>
      <div class="ro-tisch"><div class="ro-platte"></div>${aus()?abrechnung():`<div class="ro-aus ${geht.some(Boolean)?'ro-wahl':''} ${rz<9?'ro-dicht':''} ${rz<4?'ro-roll':''}" style="--w:${w}px;--rz:${rz}px">${g.tisch.map((t,i)=>gruppenBild(t.k,{knopf:i,unten:nm(t.v),cls:geht[i]?'ro-geht':''})).join('')}</div>${g.tisch.length?'':`<p class="ro-leer">${g.stapel.length+14>110-13*g.n&&!P.real?'Hier legen alle ihre Gruppen aus.':'Noch hat niemand ausgelegt.'}</p>`}<div class="ro-stand">${stand()}</div>`}</div>
      ${P.real?'':`<div class="ro-karlo">${coachHtml({mine:mein,tip,note:note,head,txt:hilfe()||!mein?txt:'',face:aus()?g.erg.sieger?'oops':'cheer':undefined})}</div>`}
      <div class="ro-mitte"><button type="button" class="ro-st ${nehm?'ro-an':''}" data-act="stapel" aria-label="Karte vom Stapel ziehen, noch ${g.stapel.length}" ${nehm?'':'disabled'}><span class="ro-stapel">${g.stapel.length>1?back('ro-u'):''}${g.stapel.length?back():''}</span>Stapel</button>
        <div class="ro-info">${P.real?coachHtml({real:P.level,mine:mein,note:'',head,txt:spielt&&!g.muss?'':note||(nehm||mein?'':txt)}):''}${info()}</div>
        <button type="button" class="ro-st ${darfAb?'ro-an':''}" data-act="ablage" aria-label="Ablage${oben.length?', oben liegt '+(Romme.joker(oben.at(-1))?'Joker':cardName(Romme.art(oben.at(-1)))):''}" ${darfAb||spielt&&l.length===1?'':'disabled'}><span class="ro-ablage">${oben.length?oben.map((c,i)=>karte(c,{cls:i<oben.length-1?'ro-u':''})).join(''):'<i class="ro-frei"></i>'}</span>Ablage</button></div>
      <div class="hand ro-hand">${[h.slice(0,7),h.slice(7)].map(r=>`<div class="ro-reihe">${r.map(c=>karte(c,{btn:1,cls:`${mk.has(c)?'ro-mk':''} ${c===g.neu&&mein?'ro-neu':''} ${fertig.has(c)?'ro-fertig':''}`})).join('')}</div>`).join('')}</div>
      ${knoepfe()}</div>`;
    if(wie){main.innerHTML=html;if(messen()&&g.tisch.length&&!aus())return draw(wie)}else umbau(html);   // siehe effekte.js
    if(head!==lastHead){if(!P.real)pop(main.querySelector('.ro-karlo .bubble'));lastHead=head}
    if(wie==='laden')return void main.querySelectorAll('.ro-spiel>*').forEach(e=>anim(e,[{opacity:0},{opacity:1}],400));
    if(wie)return austeilen();
    main.querySelectorAll('.ro-spiel .pc[data-id]').forEach(el=>{const o=old.get(el.dataset.id);if(!o)return;if(o.el!==el)vorn(el);flyFrom(el,o,{lift:o.el!==el?26:0})});
    if(tip)hopSmall(main.querySelector('.ro-karlo .karlo'),true);
  }
  // Freie Fläche auf dem Tisch messen. → true, wenn sie sich geändert hat
  function messen(){
    const t=main.querySelector('.ro-tisch');if(!t)return false;
    const gross=innerWidth>=1000&&innerHeight>=600, klein=!gross&&innerHeight<=700, neu=[t.clientWidth-(gross?44:klein?26:30),t.clientHeight-(gross?54:klein?36:42)], anders=String(neu)!==String(mass);
    mass=neu;return anders;
  }
  const groesse=()=>{if(main.querySelector('.ro-spiel')&&messen()&&!aus())draw()};

  /* ----- Bewegung (reiner Schmuck) ----- */
  const q=s=>main.querySelector(s), tischEl=()=>q('.ro-tisch'), platz=p=>q(`.ro-g[data-p="${p}"] .robo`);
  // Eine Gruppe, zu der gerade eine Karte fliegt, liegt so lange über den anderen (jede Gruppe ist eine eigene Ebene)
  const vorn=el=>el?.closest('.ro-m')?.animate([{zIndex:5},{zIndex:5}],{duration:900});
  function austeilen(){
    const st=q('.ro-stapel');
    main.querySelectorAll('.ro-hand .pc').forEach((el,i)=>ziehen(st,el,i,{flip:true,takt:60}));
    for(let p=1;p<g.n;p++)for(let i=0;i<4;i++)ziehen(st,platz(p),i*3+p,{takt:60,zu:true});
  }
  // Karten, die ein anderer gerade gespielt hat, kommen verdeckt von seinem Platz und drehen sich um
  const vonGegner=(p,l)=>{const r=kasten(platz(p));l.forEach(c=>vorn(q(`.ro-spiel .pc[data-id="${c}"]`)));l.forEach((c,i)=>flyFrom(q(`.ro-spiel .pc[data-id="${c}"]`),{left:r.left+6,top:r.top+4,width:24,height:34},{flip:true,ms:560,delay:i*55}))};
  function bewege(m,p,karte){
    if(m.t==='s'){if(p)ziehen(q('.ro-stapel'),platz(p),0,{zu:true});else ziehen(q('.ro-stapel'),q(`.ro-hand [data-id="${karte}"]`),0,{flip:true})}
    else if(p&&m.t!=='a')vonGegner(p,m.t==='aus'?m.m.flat():[m.c]);
    if(m.t==='aus'){const l=[...main.querySelectorAll('.ro-m')].slice(-m.m.length);zGlanz(l,p?620:420);if(!p&&m.erste){zRuf(tischEl(),'Ausgelegt',150,1100);l.forEach(e=>zFunken(tischEl(),e,8,350))}}
    if(m.t==='tausch')zRing(tischEl(),main.querySelectorAll('.ro-m')[m.i],250,1.4);
  }
  // Wer die Ablage nimmt: Die Karte fliegt offen zu ihm
  function nimmtAblage(p){
    if(calm.matches)return;
    const el=q('.ro-ablage .pc:last-child'), z=platz(p);if(!el||!z)return;
    const a=kasten(el), b=kasten(z), k=el.cloneNode(true);k.classList.add('zug');k.removeAttribute('data-id');k.style.zIndex=6;q('.ro-ablage').append(k);
    k.animate([{transform:'none',opacity:1},{opacity:1,offset:.8},{transform:`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.45)`,opacity:0}],{duration:560,easing:'ease-in-out',fill:'both'}).onfinish=()=>k.remove();
  }

  /* ----- Ablauf ----- */
  // Einen Zug ausführen, egal ob von dir oder vom Computer. Online verschickt ihn die Runde
  function tu(m){
    const p=g.dran, vorher=g.phase==='zieh'?(m.t==='a'?g.ablage.at(-1):null):null, erste=m.t==='aus'&&!g.offen[p];
    if(K){const neu=K.tu(m);if(!neu)return false;g=neu}else if(!Romme.zug(g,m))return false;
    zug++;seit=Date.now();tip=rat=null;
    const wer=nm(p), n=p?wer:'Du';
    if(p)note=m.t==='s'?`${wer} zieht vom Stapel.`:m.t==='a'?`${wer} nimmt ${karteWort(vorher)} von der Ablage.`:m.t==='aus'?`${wer} legt ${m.m.length===1?'eine Gruppe':m.m.length+' Gruppen'} aus.`:m.t==='an'?`${wer} legt ${karteWort(m.c)} an.`:m.t==='tausch'?`${wer} holt sich den Joker.`:`${wer} wirft ${karteWort(m.c)} ab.`;
    else note='';
    if(aus()&&!K)zaehlen();
    if(p&&m.t==='a')nimmtAblage(p);
    sichern();draw();bewege({...m,erste},p,g.dran===p?g.neu:null);
    if(aus())rundenEnde(p);
    return true;
  }
  function rundenEnde(p){
    mk.clear();const f=tischEl();
    if(g.erg.sieger===0){zRuf(f,g.erg.hand?'Hand-Rommé!':'Rommé!',250,1400);zRegen(f,26,250)}
    else if(g.erg.sieger>0){zRing(f.parentElement,platz(p),150,1.8);if(g.erg.hand)zRuf(f,'Hand-Rommé!',250,1400)}
  }
  // Ist die ganze Partie vorbei, zählt sie sofort (egal, ob man die Seite danach verlässt)
  const ergebnis=()=>{const s=Romme.sieger(g);return s.includes(0)?s.length>1?0:1:-1};
  function zaehlen(){if(g.phase==='ende')zaehle(P,ergebnis())}
  function schritt(extra=0){
    if(aus()){if(K){clearTimeout(timer);timer=setTimeout(()=>{if(alive)next()},g.phase==='ende'?5000:9000)}return}   // online geht es von selbst weiter, damit niemand alle aufhält
    const bei=zug;
    if(dran()){seit=Date.now();if(!P.real)rat=denken('Romme','rat',Romme.sicht(g,0));return}
    const m=K?K.zugVon():denken('Romme','computer',Romme.sicht(g,g.dran),P.level);          // rechnet schon während der Pause
    later(async()=>{
      const x=await m;
      if(!alive||zug!==bei)return;
      if(!tu(x)&&!K)tu(g.phase==='zieh'?{t:'s'}:{t:'ab',c:g.hand[g.dran].find(c=>!Romme.joker(c))||g.hand[g.dran][0]});      // dürfte nie nötig sein
      schritt();
    },({zieh:800,spiel:900})[g.phase]+extra);
  }
  function next(){
    if(!aus())return;
    clearTimeout(timer);zLeer();
    if(g.phase==='ende')return schluss();
    if(K)g=K.weiter();else Romme.weiter(g);
    zug++;note='';frisch();sichern();draw('neu');schritt(1500);
  }
  function schluss(){
    const s=Romme.sieger(g), erg=ergebnis(), wer=s.map(nm), ich=g.punkte[0], pkt=n=>n===1?'1 Minuspunkt':`${n} Minuspunkte`, mal=g.R.runden===1?'':` nach ${g.R.runden} Runden`;
    const text=erg>0?`Du hast${mal} die wenigsten Minuspunkte: ${ich}. Stark gespielt!`:erg===0?`Du und ${wer.filter(x=>x!==nm(0)).join(' und ')} habt beide ${pkt(ich)}.`:`${wer.join(' und ')} ${s.length>1?'haben':'hat'}${mal} nur ${pkt(g.punkte[s[0]])}, du hast ${ich}.`;
    const seite={win:erg>0,pics:(erg>0?karlo('cheer'):erg?karlo('sad'):karlo('happy'))+(erg>0?'':bild(s.find(p=>p)??1,false)),title:erg>0?'Du hast gewonnen!':erg?`${wer.join(' und ')} ${s.length>1?'haben':'hat'} gewonnen`:'Unentschieden!',text};
    if(K)return K.ende({...seite,punkte:s});
    P.ord=[];endScreen('romme',{...seite,hint:erg<0?'Tipp: Wirf hohe Karten, die zu nichts passen, früh ab. Sie zählen am Ende am meisten.':''},P);
  }

  /* ----- Karlos Tipp ----- markiert gleich die passenden Karten */
  async function showTip(){
    if(!rat||tip)return;
    const bei=zug, r=await rat;
    if(!alive||zug!==bei||!dran())return;
    const {m}=r;mk=new Set(m.t==='aus'?m.m.flat():m.c?[m.c]:[]);
    tip=m.t==='s'?'Zieh vom Stapel. Die Karte auf der Ablage bringt dir gerade nichts.':m.t==='a'?`Nimm ${karteWort(g.ablage.at(-1))} von der Ablage. Damit wird eine Gruppe fertig oder länger.`
      :r.why==='muss'?m.t==='an'?'Leg den Joker gleich wieder an: Tipp auf die leuchtende Gruppe.':'Leg den Joker mit den markierten Karten wieder aus.'
      :m.t==='aus'?r.why==='erste'?`Leg die markierten Karten aus. Sie zählen ${r.punkte} Punkte.`:'Leg die markierten Karten aus.'
      :m.t==='an'?`${karteWort(m.c)} passt an eine Gruppe auf dem Tisch. Tipp auf die leuchtende Gruppe.`:m.t==='tausch'?`Tausch ${karteWort(m.c)} gegen den Joker: Tipp auf die leuchtende Gruppe.`
      :g.hand[0].length===1?'Leg deine letzte Karte ab. Dann hast du die Runde gewonnen!':`Wirf ${karteWort(m.c)} ab. Diese Karte hilft dir am wenigsten.`;
    draw();
  }

  /* ----- Warum geht das nicht? ----- */
  function warum(grund,l=markiert()){
    if(grund==='punkte')return `Das sind ${Romme.gruppen(l).punkte} Punkte. Für deine erste Auslage brauchst du ${g.R.erst}.`;
    if(grund==='gruppe'){
      if(l.length<3)return 'Eine Gruppe hat mindestens drei Karten.';
      const jo=l.filter(Romme.joker).length;if(jo*2>l.length)return 'Zu viele Joker. In einer Gruppe dürfen sie nie in der Überzahl sein.';
      return 'Diese Karten ergeben zusammen keine Gruppen. Du brauchst gleiche Werte in verschiedenen Farben oder eine Reihe in einer Farbe.';
    }
    return {letzte:'Eine Karte musst du behalten. Mit ihr beendest du deinen Zug auf der Ablage.',offen:`Anlegen darfst du erst, wenn du selbst ausgelegt hast, mit mindestens ${g.R.erst} Punkten.`,passt:l.length>1?'Diese Karten passen nicht alle an diese Gruppe.':'Diese Karte passt nicht an diese Gruppe.',
      joker:'Den Joker darfst du nicht wegwerfen. Er ist die beste Karte im Spiel.',muss:'Zuerst muss der Joker wieder auf den Tisch.',jokerfest:'Den Joker darfst du nur holen, wenn du ihn gleich wieder ausspielen kannst.',erstauslage:'Die Ablage darfst du erst nach deiner ersten Auslage benutzen.'}[grund]||'Das geht gerade nicht.';
  }
  function nein(grund,el){shake(el);tip=null;coachNo(warum(grund))}
  // Deinen Zug prüfen und ausführen
  function mach(m,el){
    const grund=Romme.pruefe(g,m);if(grund)return nein(grund,el);
    if(m.t!=='s'&&m.t!=='a')mk.clear();
    if(!tu(m))return;
    if(g.muss&&dran()){mk=new Set([g.muss]);draw()}                    // geholter Joker ist gleich markiert
    if(aus()||!dran()||m.t==='ab')schritt(aus()?0:300);else if(!P.real)rat=denken('Romme','rat',Romme.sicht(g,0));
  }

  function opts(){
    if(!main.querySelector('.ro-spiel'))return;
    const tempo=`<label class="set-row"><span>Tempo der Computer</span><select id="roTempo2">${Object.entries(TEMPO).map(([v,[n]])=>`<option value="${v}" ${v===T.tempo?'selected':''}>${n}</option>`).join('')}</select></label>`;
    gameOpts({D:P,levelHint:'„Leicht“ übersieht oft etwas',start,redraw:()=>{if(!aus())draw()},bind:()=>{if($('roTempo2'))$('roTempo2').onchange=e=>{T.tempo=e.target.value;save()}},
      extra:`<p class="hint">${g.n} Spieler, ${rundenTxt(g.R.runden)}, erste Auslage ab ${g.R.erst} Punkten${g.R.ablage==='nach'?', Ablage erst danach':''}.</p>${K?'':tempo}<h3>Kartendesign</h3>${blattWahl()}${P.real?'':'<a class="btn ghost wide" href="#romme/tisch">Tisch und Regeln für neue Spiele</a>'}`});
  }

  ordnen('.ro-hand',l=>{ord=l;sichern()});                              // selbst sortieren (ordnen.js)
  main.onclick=e=>{
    const t=e.target.closest('[data-act]'), was=t?.dataset.act, k=e.target.closest('.ro-hand [data-card]'), m=e.target.closest('[data-m]');
    if(was==='again')return start();
    if(was==='rules')return RommeLernen.regeln();
    if(!main.querySelector('.ro-spiel'))return;                       // Schluss-Seite
    if(was==='opts')return opts();
    if(was==='next')return Date.now()-seit>400&&next();
    if(aus())return;
    if(k){const c=k.dataset.card;if(!mk.delete(c))mk.add(c);tip=null;return draw()}
    if(was==='sort'){sortieren();sichern();return draw()}
    if(!dran()||t?.disabled)return;
    if(was==='tip')return showTip();
    if(Date.now()-seit<250)return;                                    // Doppeltipp löst nichts zweimal aus
    const l=markiert();
    if(was==='stapel')return mach({t:'s'},t);
    if(was==='ablage'&&g.phase==='zieh')return mach({t:'a'},t);
    if(g.phase!=='spiel')return m&&coachNo('Zieh zuerst eine Karte.');
    if((was==='ablage'||was==='ab')&&l.length===1)return mach({t:'ab',c:l[0]},k||q(`.ro-hand [data-id="${l[0]}"]`));
    if(was==='aus'){const r=Romme.gruppen(l);return r?mach({t:'aus',m:r.m},t):nein('gruppe',t)}
    if(m&&l.length){
      if(!g.offen[0])return nein('offen',m);
      const r=kasten(m), x=e.clientX/lupe(main), z=anlegen(+m.dataset.m,l,e.clientX&&x<r.left+r.width/2?'u':'o');   // linke Hälfte = unten anlegen
      if(!z)return nein('passt',m);
      for(const zu of z){const grund=Romme.pruefe(g,zu);if(grund)return nein(grund,m);mach(zu,m)}
    }
  };
  addEventListener('resize',groesse);
  if(K){
    ord=[];sortieren('passend');
    if(g.phase==='ende'){schluss()}else{draw(K.frisch?'neu':'laden');schritt(K.frisch?1500:400)}
  }else if(g&&g.phase!=='ende'){note=P.real?'':'Weiter geht’s, wo du aufgehört hast.';draw('laden');schritt(500)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null;removeEventListener('resize',groesse)};
}

/* ---------- Online mit Freunden (online-runde.js) ---------- Ein Zug = ein Eintrag: S, A · L Karten:Karten (auslegen) · N Karte Gruppe Seite (anlegen) · T Karte Gruppe (tauschen) · W Karte (abwerfen) */
const runde=onlineRunde({id:'romme',version:2,D,plaetze:[2,3,4],game,figuren:[{name:'Leni',zeichen:'L'},...[1,2,3].map(p=>({name:NAME[p],zeichen:NAME[p][0]}))],
  einst:[{k:'runden',text:'Runden',werte:[['1','1'],['3','3'],['5','5']],std:'3'},{k:'erst',text:'Erste Auslage',werte:[['40','40 Punkte'],['30','30 Punkte']],std:'40'},{k:'ablage',text:'Ablage nehmen',klein:'Darf man die oberste Karte immer nehmen?',werte:[['immer','Immer'],['nach','Nach Auslage']],std:'immer'}],
  neu:(e,n,w)=>Romme.neu({n,runden:+e.runden,erst:+e.erst,ablage:e.ablage},w),
  dran:g=>g.phase==='zieh'||g.phase==='spiel'?g.dran:-1,auto:g=>g.phase==='runde',weiter:g=>Romme.weiter(g),
  zug:(g,m)=>Romme.zug(g,m),
  code:m=>m.t==='s'?'S':m.t==='a'?'A':m.t==='aus'?'L '+m.m.map(k=>k.join(',')).join(':'):m.t==='an'?`N ${m.c} ${m.i} ${m.s}`:m.t==='tausch'?`T ${m.c} ${m.i}`:'W '+m.c,
  lies(t){const [a,c='',i,s]=t.split(' ');return a==='S'?{t:'s'}:a==='A'?{t:'a'}:a==='L'?{t:'aus',m:c.split(':').map(k=>k.split(','))}:a==='N'?{t:'an',c,i:+i,s}:a==='T'?{t:'tausch',c,i:+i}:{t:'ab',c}},
  bot:(g,p,e)=>denken('Romme','computer',Romme.sicht(g,p),e.stufe),
  drehen(g,k,n){
    const s=p=>onlineRunde.sitz(p,k,n), l=x=>onlineRunde.rolle(x,k);
    return {...g,hand:l(g.hand),offen:l(g.offen),weiss:l(g.weiss),punkte:l(g.punkte),liste:g.liste.map(l),tisch:g.tisch.map(t=>({...t,v:s(t.v)})),dran:s(g.dran),anf:s(g.anf),erg:g.erg&&{...g.erg,sieger:s(g.erg.sieger),pkt:l(g.erg.pkt)}};
  }});

addGame({id:'romme',...course({id:'romme',name:'Rommé',D,lessons:RommeLernen.LESSONS,kinds:RommeLernen.kinds,view:RommeLernen.view,get hero(){return card('H12')+card('J')+card('S13')},
    intro:'Der Klassiker für den Küchentisch: Karten sammeln, Gruppen auslegen, als Erster fertig sein.',
    score:()=>`${D.won||0} gewonnen`,rules:RommeLernen.regeln,game,freunde:runde.zeile,zusatz,seiten:{tisch:tischSeite,online:runde.seite},begonnen:g=>!!g&&(g.runde>1||g.tisch.length>0||g.ablage.length>g.n),
    stufen:{leicht:'Übersieht oft, was er auslegen könnte. Gut für die ersten Partien.',mittel:'Spielt ordentlich, wirft aber manchmal die falsche Karte weg.',schwer:'Übersieht nichts, rechnet jede Karte mit und holt sich deine Joker.'},
    fair:'Fair gespielt: Die Computer schauen nie in deine Karten.',whyNot:()=>'Schau noch einmal genau hin.'})});
}
