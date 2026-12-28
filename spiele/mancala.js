/* Mancala beibringen: Brett und Steine zeichnen, Lektionen, Übungsspiel, Spickzettel.
   Regeln und Computer stehen in mancala-regeln.js, der Lektions-Baukasten in lernen.js. Aufbau wie dame.js. */
{
const D=store.mancala=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,game:null},store.mancala);
const S=Mancala;
const viele=n=>n===1?'1 Stein':n+' Steine', WO=['oberste','zweite','dritte','vierte','fünfte','unterste'];
const dieMulde=p=>`deine ${WO[p]} Mulde${p>0&&p<5?' von oben':''}`;

/* ---------- Brett ----------
   Das Brett steht hochkant, damit die Mulden am Handy groß genug sind: links deine Mulden (0 oben … 5 unten), unten deine Kalaha (6),
   rechts die Mulden des Gegners (12 oben … 7 unten), oben seine Kalaha (13). Verteilt wird links hinunter und rechts wieder hinauf.
   st = 14 Listen mit Stein-Nummern (nicht nur Anzahlen). So behält jeder Stein seine Farbe, wenn er wandert. */
const stapel=s=>{let id=0;return s.b.map(n=>Array.from({length:n},()=>id++))};
// Feste Plätze in einer Mulde (x, y von 0 bis 1). Sind alle belegt, geht es leicht verschoben von vorne los
const PLATZ=[[.38,.08],[.62,.95],[.24,.6],[.78,.4],[.52,.5],[.14,.3],[.86,.75],[.4,1],[.6,0],[.02,.55],[.98,.45],[.2,.95],[.8,.05]];
function platz(i,k,id){
  if(i===6||i===13)return [Math.floor(k/3)/15,((k%3)*.5+(id%3)*.06)*.9];          // Kalaha: ordentlich in Dreier-Spalten
  const [x,y]=PLATZ[k%13], v=Math.floor(k/13)*.09;return [Math.min(1,x+v+(id%3)*.02),Math.min(1,Math.abs(y-v*2))];
}
/* o: live = antippbar, can = darf ich nehmen, von = gewählte Mulde, vor = Vorschau (Mulden, in denen Steine landen), warn = in Gefahr,
      hl = hervorgehoben, last = letzter Zug, tip = Tipp, dran = wer ist dran (0 du, 1 Gegner), wer = Name des Gegners,
      ich = dein Name (nur zu zweit) */
function brett(st,o={}){
  const tag=o.live?'button':'span', wer=o.wer||'Gegner';
  const zahl={};(o.vor||[]).forEach(i=>zahl[i]=(zahl[i]||0)+1);
  const ziel=o.vor&&o.vor[o.vor.length-1];
  const feld=i=>{
    const ka=i===6||i===13, my=i<7, n=st[i].length, r=my?i+1:13-i;
    const cls=[ka?'mc-ka':'mc-mu',my?'mc-my':'mc-op',o.can&&o.can.includes(i)&&'mc-can',o.von===i&&'mc-von',o.tip===i&&'mc-tipp',ziel===i&&'mc-ziel',
      ...['warn','hl','last'].map(k=>o[k]&&o[k].includes(i)&&'mc-'+k)].filter(Boolean).join(' ');
    const name=ka?(my?'Deine Kalaha':`Kalaha vom ${wer}`):my?`Deine Mulde ${r}`:`Mulde ${r} vom ${wer}`;
    const mark=o.warn&&o.warn.includes(i)?'<em class="mc-tag mc-achtung">!</em>':zahl[i]?`<em class="mc-tag">+${zahl[i]}</em>`:'';
    return `<${tag}${o.live?' type="button"':' role="img"'} data-mu="${i}" class="mc-feld ${cls}" aria-label="${name}, ${n?viele(n):'leer'}${o.von===i?', gewählt':''}${o.warn&&o.warn.includes(i)?', in Gefahr':''}">
      <span class="mc-z">${ka?`<small>${my?o.ich||'Du':wer}</small>`:''}<b class="mc-n">${n}</b></span>
      <span class="mc-loch"><span class="mc-st-box">${st[i].map((id,k)=>{const [x,y]=platz(i,k,id);
        return `<i class="mc-st mc-c${id%5}" data-st="${id}" style="left:${(x*100).toFixed(1)}%;top:${(y*100).toFixed(1)}%"></i>`}).join('')}</span></span>${mark}</${tag}>`};
  return `<div class="mc-brett" ${o.dran===undefined?'':`data-dran="${o.dran}"`}><i class="mc-holz" aria-hidden="true"></i>${feld(13)}${[0,1,2,3,4,5].map(r=>feld(r)+feld(12-r)).join('')}${feld(6)}
    <svg class="mc-weg" viewBox="0 0 18 200" preserveAspectRatio="none" aria-hidden="true"><path d="M5 6v186M1.500 184l3.500 9 3.500-9M13 194V8M9.500 16 13 7l3.500 9"/></svg></div>`;
}
const feldEl=(root,i)=>root.querySelector(`[data-mu="${i}"]`);

/* ---------- Bewegung ---------- */
// Dieselben Steine wie in S.play, nur als Listen: r = Ergebnis von S.play
function verteilen(st,p,r){
  const n=st.map(a=>a.slice()), hand=n[p].splice(0);
  r.path.forEach((i,k)=>n[i].push(hand[k]));
  if(r.cap){const h=r.cap.at<6?6:13;n[h].push(...n[r.cap.at].splice(0),...n[r.cap.from].splice(0))}
  r.rest.forEach(i=>n[i<6?6:13].push(...n[i].splice(0)));
  return n;
}
// Wo liegt gerade welcher Stein? Gemessen ab der Brett-Ecke, damit Scrollen nichts durcheinanderbringt
function orte(root){
  const b=kasten(root.querySelector('.mc-brett'));
  return new Map([...root.querySelectorAll('[data-st]')].map(e=>{const r=kasten(e);return [+e.dataset.st,[r.left-b.left,r.top-b.top]]}));
}
/* Nach dem Neuzeichnen: Alle Steine aus Mulde p wandern zusammen los, und in jeder Mulde bleibt einer liegen. Danach fliegt ein Fang
   in die Kalaha, und am Spielende der Rest. alt = Orte vorher, st = Listen vorher. Die Zahlen zählen dabei mit.
   Rückgabe: Dauer in Millisekunden (0, wenn das Gerät „Bewegung reduzieren“ eingestellt hat) */
function wandern(root,alt,st,p,r,ruf){
  const n=r.path.length, T=Math.min(210,2000/n), t0=n*T, tCap=t0+320, tRest=(r.cap?tCap+700:t0)+350, FALL=130;
  const still=calm.matches, ende=r.rest.length?tRest+650:r.cap?tCap+650:t0+(r.again?250:0);
  const box=root.querySelector('.mc-brett');
  if(ruf&&(r.cap||(r.over?r.rest.length||still:r.again)))setTimeout(()=>{if(box.isConnected)rufen(box,r,ruf)},still?0:r.cap?tCap+300:t0);
  if(ruf&&r.over&&!still)setTimeout(()=>{if(box.isConnected)rufen(box,r,ruf,true)},ende);
  if(still)return 0;
  const neu=orte(root), b=kasten(box), wege=new Map();
  const mitte=(i,id)=>{const l=kasten(feldEl(root,i).querySelector('.mc-st-box'));return [l.left-b.left+l.width*(.3+(id%3)*.2),l.top-b.top+l.height*.5]};
  st[p].forEach((id,k)=>wege.set(id,[[0,alt.get(id)],...r.path.slice(0,k+1).map((i,j)=>[(j+1)*T,mitte(i,id),1])]));
  const spaeter=(ids,t)=>ids.forEach((id,k)=>{                                   // Stein bleibt bis t liegen und fliegt dann an seinen neuen Platz
    const w=wege.get(id)||[[0,alt.get(id)]], [,wo]=w[w.length-1];
    t+=Math.min(k*24,170);                                                    // einer nach dem anderen, wie eine Perlenkette
    if(w[w.length-1][0]<t)w.push([t,wo]);
    w.push([t+480,neu.get(id),2]);wege.set(id,w);
  });
  if(r.cap)spaeter([st[p][n-1],...st[r.cap.from],...r.path.flatMap((i,k)=>i===r.cap.from&&k<n-1?[st[p][k]]:[])],tCap);
  if(r.rest.length){const drin=verteilen(st,p,{...r,rest:[]});spaeter(r.rest.flatMap(i=>drin[i]),tRest)}
  wege.forEach((w,id)=>{
    const el=root.querySelector(`[data-st="${id}"]`), [zx,zy]=neu.get(id);
    if(!w[w.length-1][2]||w[w.length-1][2]===1)w[w.length-1][1]=neu.get(id);     // letzter Halt = der richtige Platz in der Mulde
    const an=w[w.length-1][0], dauer=an+FALL, kf=[];                          // an = Ankunft, danach federt der Stein noch kurz nach
    w.forEach(([t,[x,y],art],k)=>{
      if(art){
        const [u,v]=w[k-1][1], von=w[k-1][0], hoch=art===2?34:13;               // im Bogen: 1 = von Mulde zu Mulde, 2 = weiter Flug in die Kalaha
        for(const q of art===2?[.25,.5,.75]:[.5]){const b=4*q*(1-q);kf.push({transform:`translate(${u+(x-u)*q-zx}px,${v+(y-v)*q-zy-hoch*b}px) scale(${1+(art===2?.45:.24)*b})`,offset:(von+(t-von)*q)/dauer})}
      }
      kf.push({transform:`translate(${x-zx}px,${y-zy}px)`,offset:t/dauer});
    });
    kf.push({transform:'translate(0,1px) scale(1.12,.84)',offset:(an+FALL*.4)/dauer},{transform:'none',offset:1});
    el.style.zIndex=5;el.animate(kf,{duration:dauer,fill:'backwards'}).onfinish=()=>{el.style.zIndex=''};
  });
  // Aufprall: Die Mulde leuchtet kurz auf, wenn ein Stein hineinfällt
  r.path.forEach((i,k)=>feldEl(box,i).querySelector('.mc-loch').animate([{opacity:0},{opacity:1,offset:.25},{opacity:0}],{duration:340,delay:(k+1)*T-30,easing:'ease-out',pseudoElement:'::after'}));
  // Zahlen: erst der alte Stand, dann wird bei jedem Stein mitgezählt
  const z=st.map(a=>a.length), zeig=i=>{feldEl(box,i).querySelector('.mc-n').textContent=z[i]}, um=(t,fn)=>setTimeout(fn,t);
  z[p]=0;z.forEach((_,i)=>zeig(i));
  r.path.forEach((i,k)=>um((k+1)*T,()=>{z[i]++;zeig(i);if(k===n-1||i===6||i===13)anim(feldEl(box,i).querySelector('.mc-n'),[{transform:'scale(1.5)'},{}],260)}));
  const holen=(l,h,t)=>{um(t,()=>l.forEach(i=>{h.n=(h.n||0)+z[i];z[i]=0;zeig(i)}));if(r.over){                                                                // Schluss: die Steine in der Kalaha werden sichtbar gezählt
    for(let k=1;k<=10;k++)um(t+430+k*42,()=>{if(k===1)h.von=z[h.i];z[h.i]=h.von+Math.round(h.n*k/10);zeig(h.i)});
  }else um(t+430,()=>{z[h.i]+=h.n;zeig(h.i);anim(feldEl(box,h.i).querySelector('.mc-n'),[{transform:'scale(1.45)'},{}],420)})};
  if(r.cap)holen([r.cap.at,r.cap.from],{i:r.cap.at<6?6:13},tCap);
  [[0,6],[7,13]].forEach(([a,h])=>{const l=r.rest.filter(i=>i>=a&&i<h);if(l.length)holen(l,{i:h},tRest)});
  return ende;
}
/* Schriftzug auf dem Brett, dazu Ring und Funken: Extrazug (klein, an der Kalaha), Fang oder Schluss. wer: 0 du, 1 Gegner.
   stand = am Ende noch einmal mit dem Ergebnis. (Vorleser bekommen dasselbe als Text vom Coach) */
function rufen(box,r,{wer,name='Gegner',kopf,neutral},stand){
  const e=document.createElement('div'), [a,b]=[r.s.b[6],r.s.b[13]], nur=r.again&&!r.over, ka=r.cap?r.cap.at<6?6:13:r.last;
  e.className='zug mc-ruf'+(nur?' mc-klein':'')+(wer?' mc-ruf-op':'')+(kopf?' zz-kopf':'');e.setAttribute('aria-hidden','true');
  e.innerHTML=stand?`<b>${a===b?'Unentschieden':neutral?'Endstand':a>b?'Gewonnen!':'Endstand'}</b><span>${neutral?`${Math.max(a,b)} zu ${Math.min(a,b)}`:`${a} zu ${b}`}</span>`
    :r.cap?`<b>${wer?`${name} fängt`:'Gefangen!'}</b><span>${viele(r.cap.n)}</span>`:r.over?'<b>Schluss!</b><span>Eine Seite ist leer</span>':`<b>${wer?`${name}: nochmal`:'Nochmal!'}</b>`;
  box.append(e);
  anim(e,[{transform:'scaleX(.6)',opacity:0},{opacity:1,offset:.6},{transform:'none'}],320);
  setTimeout(()=>{const a=anim(e,[{opacity:1},{opacity:0}],220);if(a)a.onfinish=()=>e.remove();else e.remove()},1150);
  if(stand){box.querySelectorAll('.mc-ruf').forEach(x=>x!==e&&x.remove());if(a!==b&&(neutral||a>b))zRegen(box,32);return}
  const el=feldEl(box,r.cap?r.cap.at:r.last);
  if(nur)zRing(box,feldEl(box,ka).querySelector('.mc-n'),0,2.6);
  if(r.cap){zRing(box,feldEl(box,ka).querySelector('.mc-n'),0,2.6);if(!wer)zFunken(box,feldEl(box,ka).querySelector('.mc-loch'),18,150)}
  if(!r.over||r.cap){el.classList.add('mc-treffer');setTimeout(()=>el.classList.remove('mc-treffer'),1150)}
}

/* ---------- Erklärungen (Lektion und Spiel) ---------- */
// Warum kann man hier nichts nehmen? (null = man kann)
function nichtNehmen(s,i,wer='Gegner'){
  if(i===6)return 'Das ist deine Kalaha. Was dort liegt, ist sicher und wird nie wieder herausgenommen.';
  if(i===13)return `Das ist die Kalaha vom ${wer}. Tipp auf eine von deinen Mulden links.`;
  if(i>6)return `Diese Mulde gehört dem ${wer}. Deine Mulden sind die sechs auf der linken Seite.`;
  return s.b[i]?null:'Diese Mulde ist leer. Such dir eine mit Steinen aus.';
}
const hier=n=>n===1?'Hier liegt nur 1 Stein':`Hier liegen ${n} Steine`;
// Warum gibt das keinen Extrazug?
function keinNochmal(s,p){
  const n=s.b[p], weg=6-p;
  return n<weg?`${hier(n)}. Bis zu deiner Kalaha sind es aber ${weg} Schritte, der letzte Stein kommt also nicht ganz hin.`
    :`${hier(n)}. Bis zu deiner Kalaha ${weg===1?'ist es aber nur 1 Schritt':`sind es aber nur ${weg} Schritte`}, der letzte Stein schießt also übers Ziel hinaus.`;
}
// Warum fängt das nichts (oder zu wenig)?
function keinFang(s,p){
  const r=S.play(s,p);
  return r.cap?`Das sind ${r.cap.n} Steine, gar nicht schlecht. Es gibt aber einen größeren Fang!`
    :r.last===6?'Der letzte Stein landet in deiner Kalaha. Das gibt einen Extrazug, aber keinen Fang.'
    :r.last>6?'Der letzte Stein landet beim Gegner. Fangen kannst du nur, wenn er auf <b>deiner</b> Seite liegen bleibt.'
    :s.b[r.last]?'Dort, wo der letzte Stein landet, liegen schon Steine. Zum Fangen muss diese Mulde <b>leer</b> sein.'
    :'Die Mulde ist leer, sehr gut. Aber direkt daneben beim Gegner liegt nichts zum Fangen.';
}

/* ---------- Lektionen ----------
   Zusätzlich zu lernen.js:  my / opp = Steine in deinen Mulden und denen des Gegners, beide von oben nach unten (gleiche Stelle = gegenüber),
     ka = [deine Kalaha, seine Kalaha], start:1 = Anfangsstellung   (von: Mulde, deren Weg gezeigt wird · hl / warn: Mulden markieren)
     sow  = Mulde leeren. ok: richtige Mulden oder 'alle', seq: mehrere Züge hintereinander, ziel: 'nochmal' | 'fangen' | 'sicher' (für die Erklärung bei Fehlern)
     land = antippen, wo der letzte Stein aus „von“ landet
     find = alle passenden Mulden antippen. ziel: 'nochmal' | 'gefahr' | 'kalaha' */
const Z=t=>t.split(' ').map(Number);
const setup=s=>s.start?S.start():S.set(Z(s.my),Z(s.opp),s.ka,s.w);
const LESSONS=[
 {id:'brett',name:'Worum geht’s?',sub:'Mulden, Kalaha, Ziel',steps:[
  {info:1,start:1,title:'Sechs Mulden für jeden',text:'Die Mulden <b>links</b> gehören dir, die rechts dem Gegner. In jeder liegen am Anfang vier Steine. Die Farben sind nur Schmuck, jeder Stein zählt gleich viel.'},
  {find:1,ziel:'kalaha',q:'Das lange Feld ganz unten ist deine <b>Kalaha</b>, deine Schatzkammer. Tipp sie an!',start:1,good:'Genau die! Was dort liegt, gehört dir und kommt nie wieder heraus.'},
  {choice:1,q:'Und wer gewinnt am Ende?',opts:['Wer als Erster keine Steine mehr hat','Wer die meisten Steine in seiner Kalaha hat'],ok:1,good:'Richtig! Du sammelst also Steine. Je mehr, desto besser.',bad:'Andersherum! Steine sind hier wertvoll, du willst möglichst viele in deine Kalaha bringen.'},
  {info:1,my:'4 4 4 4 4 4',opp:'4 4 4 4 4 4',title:'Mancala oder Kalaha?',text:'<b>Mancala</b> heißt eine ganze Familie von Spielen mit Mulden und Steinen. Du lernst hier die Art, die bei uns am bekanntesten ist: <b>Kalaha</b>. Am echten Brett liegt deine Reihe quer vor dir und deine Kalaha rechts.'}]},
 {id:'saeen',name:'Steine verteilen',sub:'Reihum, immer einer',steps:[
  {info:1,start:1,von:1,title:'Eine Mulde, alle Steine',text:'Du nimmst <b>alle</b> Steine aus einer deiner Mulden. Dann legst du sie einzeln in die nächsten Mulden, immer in Pfeilrichtung: links hinunter, rechts wieder hinauf.'},
  {sow:1,q:'Probier es aus! Tipp auf irgendeine deiner Mulden.',start:1,ok:'alle',good:'Super! Die Mulde ist jetzt leer, und jede danach hat einen Stein mehr.'},
  {land:1,q:'Aus der markierten Mulde wird verteilt. Wo landet der <b>letzte</b> Stein?',my:'0 3 1 0 2 1',opp:'2 1 3 2 1 2',von:1,good:'Genau, drei Steine, drei Schritte weiter.'},
  {land:1,q:'Vier Steine, und deine Kalaha liegt auf dem Weg. Wo landet der letzte?',my:'1 0 2 1 4 2',opp:'3 1 2 0 2 1',von:4,good:'Richtig! Deine Kalaha bekommt auch einen Stein ab, danach geht es beim Gegner weiter.'},
  {info:1,my:'0 2 1 0 3 9',opp:'2 1 3 1 2 1',von:5,hl:[13],title:'Eine Ausnahme',text:'Kommst du ganz herum, lässt du die Kalaha vom <b>Gegner</b> aus. Dem schenken wir nichts! Danach geht es oben bei deinen Mulden weiter.'}]},
 {id:'nochmal',name:'Nochmal dran!',sub:'Genau in die Kalaha',steps:[
  {info:1,my:'2 0 1 3 1 2',opp:'1 3 2 0 2 1',von:3,title:'Der Extrazug',text:'Landet dein <b>letzter</b> Stein genau in deiner Kalaha, darfst du sofort <b>noch einmal</b> ziehen. So oft es klappt!'},
  {sow:1,ziel:'nochmal',q:'Welche Mulde trifft genau? Hol dir den Extrazug!',my:'4 2 4 1 3 0',opp:'2 3 1 2 4 1',ok:[2],good:'Volltreffer! Von hier sind es vier Schritte, und es lagen vier Steine darin.'},
  {find:1,ziel:'nochmal',q:'Kleiner Trick: Ganz unten passt <b>1</b> Stein genau, darüber <b>2</b>, dann <b>3</b> und so weiter. Tipp <b>alle</b> Mulden an, die passen!',my:'6 1 4 2 2 3',opp:'2 1 3 2 1 2',good:'Alle gefunden! Diesen Blick brauchst du in jedem Zug.'},
  {sow:1,ziel:'nochmal',q:'Meisterstück: Hol dir <b>drei</b> Extrazüge hintereinander!',my:'3 0 2 1 2 1',opp:'1 3 2 2 1 3',seq:[5,4,5],mehr:['Einer! Und jetzt gleich weiter.','Zwei! Einer geht noch.'],good:'Drei am Stück, fantastisch! Merk dir: Fang unten an, dann bleibt der Weg frei.',
    badMap:{4:'Das wäre auch ein Extrazug. Aber dann liegen unten zwei Steine, und dort passt nur einer. Fang <b>ganz unten</b> an!'}}]},
 {id:'fangen',name:'Steine fangen',sub:'Letzter Stein, leere Mulde',steps:[
  {info:1,my:'1 2 1 0 3 2',opp:'2 1 3 5 0 2',von:1,hl:[9],title:'Leere Mulde? Beute!',text:'Landet dein letzter Stein in einer <b>leeren</b> Mulde auf <b>deiner</b> Seite, fängst du alle Steine gegenüber. Sie kommen mit deinem Stein zusammen in die Kalaha.'},
  {sow:1,ziel:'fangen',q:'Jetzt du: Triff eine deiner leeren Mulden und fang die Steine daneben!',my:'3 0 2 4 0 2',opp:'1 4 2 3 6 2',ok:[2],good:'Sieben auf einen Schlag! Sechs vom Gegner und dein eigener Stein.'},
  {sow:1,ziel:'fangen',q:'Hier gibt es zwei Möglichkeiten zum Fangen. Welche bringt <b>mehr</b>?',my:'2 4 0 1 0 3',opp:'1 2 2 3 5 1',ok:[3],good:'Sehr gut, sechs statt drei. Schau immer, was gegenüber liegt.'},
  {choice:1,q:'Dein letzter Stein landet in einer leeren Mulde, aber <b>gegenüber liegt nichts</b>. Was passiert?',my:'0 2 1 0 4 1',opp:'3 1 2 0 2 4',von:1,opts:['Ich fange trotzdem meinen eigenen Stein','Nichts, mein Stein bleibt einfach liegen'],ok:1,good:'Stimmt. Ohne Beute bleibt alles, wie es ist, und der Gegner ist dran.',bad:'Manche spielen das so. Bei uns gilt: Liegt gegenüber nichts, wird auch nichts eingesammelt.'}]},
 {id:'schutz',name:'Steine beschützen',sub:'Was plant der Gegner?',steps:[
  {info:1,my:'1 0 6 2 1 3',opp:'3 1 0 4 2 1',w:1,von:8,warn:[2],title:'Der Gegner fängt auch!',text:'Mit zwei Steinen trifft er genau seine leere Mulde. Direkt daneben liegen <b>sechs</b> von dir, die wären dann weg. Das <b>!</b> zeigt dir: Hier droht Gefahr.'},
  {find:1,ziel:'gefahr',q:'Welche deiner Mulden ist in Gefahr? Such zuerst die <b>leere</b> Mulde beim Gegner.',my:'2 5 1 1 3 2',opp:'2 0 3 1 3 2',good:'Gut gesehen! Aus seiner zweiten Mulde von unten trifft er mit drei Steinen genau die leere Mulde neben deinen fünf.'},
  {sow:1,ziel:'sicher',q:'Deine fünf Steine sind in Gefahr. <b>Rette</b> sie mit einem Zug!',my:'0 0 1 5 0 2',opp:'1 2 3 0 3 2',warn:[3],ok:[3,5],good:'Gerettet! Zwei Wege helfen: mit den Steinen weglaufen, oder dem Gegner einen Stein dazulegen. Dann verfehlt er die leere Mulde.'}]},
 {id:'ende',name:'Das Ende',sub:'Wer hat mehr gesammelt?',steps:[
  {info:1,my:'0 0 0 0 0 0',opp:'0 3 0 2 1 4',ka:[20,18],title:'Eine Seite leer? Schluss!',text:'Sobald bei <b>einem</b> Spieler alle sechs Mulden leer sind, ist das Spiel vorbei. Die übrigen Steine gehören dem, auf dessen Seite sie liegen.'},
  {sow:1,q:'Mach den letzten Zug und schau, was passiert.',my:'0 0 0 0 0 1',opp:'2 0 1 0 2 0',ka:[25,17],ok:[5],good:'Schluss! Der Gegner bekommt seine fünf Reststeine. Trotzdem gewinnst du mit 26 zu 22.'},
  {choice:1,q:'Deine Mulden sind leer, du hast 22 Steine. Der Gegner hat 20 und noch 6 in seinen Mulden. Wer gewinnt?',my:'0 0 0 0 0 0',opp:'0 2 0 1 0 3',ka:[22,20],opts:['Ich, mit 22 zu 20','Der Gegner, mit 26 zu 22'],ok:1,good:'Richtig, die Reststeine zählen mit. Mach deine Seite also nicht zu früh leer!',bad:'Vorsicht, die 6 Steine in seinen Mulden bekommt er noch dazu. Zähl noch einmal.'},
  {info:1,my:'1 0 2 0 0 1',opp:'0 1 0 2 0 1',ka:[25,15],title:'25 ist die magische Zahl',text:'Es gibt immer 48 Steine. Hast du <b>25</b> in deiner Kalaha, kann dich niemand mehr einholen. Bei 24 zu 24 ist es unentschieden.'}]},
 {id:'plan',name:'Guter Plan',sub:'Drei goldene Fragen',steps:[
  {info:1,start:1,title:'Drei goldene Fragen',text:'<b>1.</b> Kann ich noch einmal dran sein?<br><b>2.</b> Kann ich etwas fangen?<br><b>3.</b> Was kann der Gegner <b>danach</b> fangen?'},
  {sow:1,ziel:'nochmal',q:'Ein starker Anfang: Mit welcher Mulde bist du gleich noch einmal dran?',start:1,ok:[2],good:'Genau, die dritte von oben. Vier Steine, vier Schritte. So kannst du jede Partie eröffnen, wenn du anfängst.'},
  {sow:1,q:'Jetzt beides! Erst ein <b>Extrazug</b>, der eine Mulde leer macht, und dann ein <b>Fang</b> genau dort.',my:'3 0 1 2 3 1',opp:'2 3 1 2 1 4',seq:[5,3],mehr:['Extrazug! Unten ist jetzt eine leere Mulde. Triff sie!'],good:'Wow, erst Platz gemacht und dann zugeschnappt. So spielen Profis!',
    badMap:{3:'Gute Idee, aber dort unten liegt noch ein Stein. Mach diese Mulde zuerst mit einem Extrazug leer.'},bad:'Fast. Welche Mulde trifft genau die Kalaha und ist danach leer? Und wer kommt dann dorthin?'},
  {choice:1,q:'Kein Extrazug und kein Fang in Sicht. Worauf achtest du?',opts:['Dass der Gegner danach nichts Großes fangen kann','Dass ich schnell alle Steine loswerde'],ok:0,good:'Perfekt! Mit diesen drei Fragen spielst du schon richtig gut.',bad:'Lieber nicht. Steine auf deiner Seite gehören am Ende dir. Schau lieber, was der Gegner fangen könnte.'}]}
];

// Aufgaben auf dem Brett
let L=null;                       // Zustand der laufenden Aufgabe
const weg=s=>s.von===undefined?undefined:S.play(setup(s),s.von).path;
const gefahr=s=>[...new Set(S.danger(s,0).map(d=>d.at))];
const GESUCHT={nochmal:S.extras,gefahr,kalaha:()=>[6]};
const NEIN={
  nochmal:(s,i)=>nichtNehmen(s,i)||keinNochmal(s,i),
  gefahr:(s,i)=>i>5?'Gesucht ist eine von <b>deinen</b> Mulden, also links. Sie liegt direkt neben einer leeren Mulde des Gegners.':!s.b[i]?'Hier liegt nichts, also kann er auch nichts fangen.':'Diese Steine sind sicher, denn die Mulde daneben ist nicht leer. Fangen geht nur über eine leere Mulde.',
  kalaha:(s,i)=>i===13?'Das ist die Kalaha vom Gegner. Deine liegt auf der anderen Seite, ganz unten bei dir.':'Das ist eine Mulde. Die Kalaha ist das lange Feld ganz unten.'};
function falsch(s,q,p){                                                          // Erklärung zu einem erlaubten, aber falschen Zug
  if(q.badMap?.[p])return q.badMap[p];
  if(q.ziel==='nochmal')return keinNochmal(s,p);
  if(q.ziel==='fangen')return keinFang(s,p);
  if(q.ziel==='sicher'){const d=S.danger(S.make(s,p),0)[0];return `Danach kann der Gegner immer noch ${d.n} deiner Steine fangen. Lauf weg oder leg ihm einen Stein dazu.`}
  return q.bad;
}
const kinds={
  sow:{hint:'Tipp auf eine deiner Mulden!',
    html:q=>brett(stapel(setup(q)),{live:1,warn:q.warn,dran:0}),
    start:q=>{const s=setup(q);L={s,st:stapel(s),k:0}},
    click(e,q,{box,say,solve}){
      const f=e.target.closest('[data-mu]');if(!f||L.wait)return;
      const p=+f.dataset.mu, me=L, no=nichtNehmen(L.s,p);
      if(no){shake(f);say(false,no);return}
      const {s,st}=L, r=S.play(s,p), n=verteilen(st,p,r), ok=q.seq?p===q.seq[L.k]:q.ok==='alle'||q.ok.includes(p);
      const alt=orte(box), mal=(st,o)=>{box.querySelector('.mc-brett').outerHTML=brett(st,{live:1,dran:0,...o})};
      const later=(fn,ms)=>{L.wait=true;setTimeout(()=>{if(L===me&&box.isConnected){L.wait=false;fn()}},ms)};
      mal(n,{last:r.cap||r.over?[]:[r.last]});
      later(()=>{
        if(!ok){                                                                 // erlaubt, aber nicht die Lösung: anschauen, dann zurücklegen
          say(false,falsch(s,q,p));later(()=>mal(st,{warn:L.k?[]:q.warn}),calm.matches?700:1300);return;
        }
        L.s=r.s;L.st=n;L.k++;confetti(feldEl(box,r.cap||r.over?6:r.last));
        if(q.seq&&L.k<q.seq.length)say(true,q.mehr[L.k-1],true);else solve(q.good);
      },wandern(box,alt,st,p,r,{wer:0})+60);
    }},
  land:{hint:'Zähl mit und tipp auf das Feld!',
    html:q=>brett(stapel(setup(q)),{live:1,von:q.von}),
    start:q=>{const s=setup(q);L={s,st:stapel(s)}},
    click(e,q,{box,say,solve}){
      const f=e.target.closest('[data-mu]');if(!f||L.wait)return;
      const i=+f.dataset.mu, r=S.play(L.s,q.von), n=r.path.length, me=L, k=r.path.indexOf(i)+1;
      if(i!==r.last){
        shake(f);say(false,i===q.von?'Aus dieser Mulde nimmst du die Steine gerade heraus. Der erste Stein kommt in die <b>nächste</b>.'
          :k===n-1?'Fast, einer zu früh! Die Mulde, aus der du nimmst, zählt nicht mit.':k?`Dort landet schon Stein Nummer ${k}. Es sind aber ${n}.`
          :i===(r.last+1)%14?`Einer zu weit! Es sind nur ${n} Steine.`:`Leg im Kopf in jede Mulde einen Stein, bis alle ${n} weg sind. Achte auf die Pfeile.`);return;
      }
      const alt=orte(box), nst=verteilen(L.st,q.von,r);L.wait=true;                // richtig: zum Beweis wird wirklich verteilt
      box.querySelector('.mc-brett').outerHTML=brett(nst,{live:1,last:[r.last]});
      setTimeout(()=>{if(L===me&&box.isConnected){confetti(feldEl(box,r.last));solve(q.good)}},wandern(box,alt,L.st,q.von,r)+60);
    }},
  find:{hint:'Tipp auf das Brett!',
    html:q=>brett(stapel(setup(q)),{live:1}),
    start:q=>{L={s:setup(q)};L.todo=GESUCHT[q.ziel](L.s)},
    click(e,q,{say,solve}){
      const f=e.target.closest('[data-mu]');if(!f||f.classList.contains('mc-found'))return;
      const i=+f.dataset.mu;
      if(!L.todo.includes(i)){shake(f);say(false,NEIN[q.ziel](L.s,i));return}
      L.todo=L.todo.filter(x=>x!==i);f.classList.add('mc-found');f.setAttribute('aria-label',f.getAttribute('aria-label')+', richtig');confetti(f);
      if(L.todo.length)say(true,`Richtig! ${L.todo.length===1?'Eine fehlt':`${L.todo.length} fehlen`} noch.`,true);else solve(q.good);
    }}
};
const view=q=>q.start||q.my?brett(stapel(setup(q)),{von:q.von,vor:weg(q),hl:q.hl,warn:q.warn}):'';

/* ---------- Spickzettel ---------- */
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Mancala</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Am Ende mehr Steine in der eigenen Kalaha haben als der Gegner. Es gibt 48 Steine, mit 25 hast du sicher gewonnen.</p>
    <h3>Aufbau</h3><p>Jeder hat sechs Mulden mit je vier Steinen und eine leere Kalaha. Deine Mulden sind links, deine Kalaha ist unten. Die Farben der Steine bedeuten nichts.</p>
    <h3>Ein Zug</h3><p>Nimm alle Steine aus einer deiner Mulden und verteile sie einzeln in Pfeilrichtung. Deine eigene Kalaha bekommt auch einen Stein, die vom Gegner wird ausgelassen.</p>
    <h3>★ Nochmal dran</h3><p>Landet der letzte Stein in deiner Kalaha, ziehst du sofort noch einmal.</p>
    <h3>★ Fangen</h3><p>Landet der letzte Stein in einer leeren Mulde auf deiner Seite, kommt er mit allen Steinen von gegenüber in deine Kalaha. Liegt gegenüber nichts, bleibt er liegen.</p>
    <h3>So triffst du genau</h3><p>Von unten nach oben gezählt braucht jede Mulde 1, 2, 3, 4, 5 oder 6 Steine, damit der letzte in deiner Kalaha landet.</p>
    <h3>Ende</h3><p>Ist bei einem Spieler alles leer, ist Schluss. Der andere bekommt die Steine, die noch auf seiner Seite liegen. Bei 24 zu 24 ist es unentschieden.</p>
    <h3>Gut zu wissen</h3><p>Mancala ist der Name einer ganzen Spielefamilie, diese Art heißt Kalaha. Es gibt viele Hausregeln: Manche spielen mit drei oder sechs Steinen pro Mulde, andere geben die Reststeine dem, der zuerst leer ist, oder fangen auch ohne Steine gegenüber. Macht das am besten vor dem Spiel aus.</p>`);
}

/* ---------- Übungsspiel und normales Spiel ---------- */
function game(P){                                     // P: siehe Kopf von lernen.js
  // busy: gerade wandern Steine (1 = deine, 2 = die vom Computer), solange ist das Brett gesperrt. wahl: angetippte Mulde (Vorschau)
  let g=P.game, s, st, wer, last=[], wahl=null, tip=null, note='', timer=null, alive=true, over=false, busy=0, lastHead='';
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const mine=()=>!over&&!busy&&s.w===0;
  // Gespeichert werden nur die Züge (Nummern der Mulden) und wer angefangen hat – die Stellung wird daraus nachgespielt
  function replay(){
    s=S.start(g.first);st=stapel(s);wer=[];last=[];
    for(let k=0;k<g.moves.length;k++){
      const p=g.moves[k];if(!S.legal(s).includes(p)){g.moves.length=k;save();break}   // unlesbarer Zug: ab hier neu weiterspielen
      const r=S.play(s,p);st=verteilen(st,p,r);wer.push(s.w);last=s.w?[p]:[];s=r.s;
    }
  }
  function start(){
    clearTimeout(timer);
    // Mancala hat keine Farben. Fair ist: Ihr fangt abwechselnd an (jede Spielart merkt sich das selbst)
    const first=P.first?1:0;P.first=1-first;
    g=P.game={moves:[],first};save();over=false;busy=0;wahl=tip=null;lastHead='';replay();
    note=first?'Diesmal fängt der Computer an, beim nächsten Mal wieder du.':'Du fängst an, beim nächsten Mal der Computer.';
    draw();main.querySelectorAll('.mc-st').forEach((el,i)=>anim(el,[{transform:'translateY(-34px) scale(1.2)',opacity:0},{transform:'translateY(0) scale(1.12,.86)',opacity:1,offset:.7},{}],420,i*14));step(900);
  }
  const drohung=()=>S.danger(s,0).filter(d=>d.n>2);                    // kleine Verluste sind normal, davor warnt Karlo nicht

  function coach(){
    if(busy===1)return ['Deine Steine wandern …','Zähl mit: In jede Mulde kommt einer.'];
    if(busy)return ['Der Computer verteilt …','Schau, wo sein letzter Stein landet.'];
    if(!mine())return ['Der Computer überlegt …','Schau dir seine leeren Mulden an. Welche könnte er gleich treffen?'];
    if(wahl!==null){
      const r=S.play(s,wahl), d=r.again||r.over?null:S.danger(r.s,0).find(d=>d.n>2);
      return [`${viele(s.b[wahl])}`,(r.over?'Damit ist eine Seite leer, und das Spiel ist zu Ende.':r.again?'Der letzte landet genau in deiner <b>Kalaha</b>. Du bist dann noch einmal dran!':r.cap?`Der letzte trifft deine leere Mulde. Du fängst und bekommst <b>${viele(r.cap.n)}</b>!`
        :r.last>6?'Der letzte landet beim Computer, danach ist er dran.':'Der letzte bleibt auf deiner Seite, danach ist der Computer dran.')
        +(d?` <b>Vorsicht:</b> Danach kann er ${d.n} deiner Steine fangen.`:'')+' Noch einmal tippen, dann geht’s los.'];
    }
    const x=S.extras(s), c=S.catches(s), d=drohung();
    const droht=d.length?` Aber pass auf deine Steine mit dem <b>!</b> auf.`:'';
    if(x.length)return ['Ein Extrazug ist drin!',(x.length===1?'Eine deiner Mulden trifft genau deine Kalaha. Findest du sie?':`${x.length} deiner Mulden treffen genau deine Kalaha. Nimm zuerst die unterste davon.`)+droht];
    if(d.length)return ['Pass auf!',`Der Computer kann gleich ${d[0].n} Steine aus der Mulde mit <b>!</b> fangen. ${c.length?'Du kannst aber auch selbst etwas fangen.':'Zieh sie weg oder leg ihm einen Stein dazu.'}`];
    if(c.length)return ['Da gibt es was zu fangen!','Such eine leere Mulde auf deiner Seite. Mit welchem Zug triffst du sie genau?'];
    return ['Du bist dran',g.moves.length<4?'Tipp auf eine deiner Mulden links, dann siehst du, wo die Steine landen.':'Kein Extrazug und kein Fang möglich. Zieh so, dass der Computer danach wenig fangen kann.'];
  }
  const seite={};
  function draw(){
    leiste();
    const my=mine(), [head,txt]=coach(), frei=my&&P.help, w=my?wahl:null;
    zeichne(seite,`<div class="g-top"><div class="opp">${robo(!my&&!over,false,roboCol(P))}<span class="who">${over?'':my?'wartet auf dich':'ist dran'}</span></div></div>
      ${brett(st,{live:1,wer:'Computer',dran:over?undefined:busy?busy-1:s.w,can:my?S.legal(s):[],von:w??undefined,vor:w===null?undefined:S.play(s,w).path,tip:tip?tip.p:undefined,last:my?last:[],warn:frei&&w===null?drohung().map(d=>d.at):[]})}
      ${coachHtml({real:P.real&&P.level,mine:my||busy===1,tip:tip?.txt,note,head:P.help||!my?head:'Du bist dran',txt:!tip&&(P.help||!my)?txt:''})}
      ${P.real?'':`<div class="acts"><button type="button" class="btn ghost" data-act="tip" ${my?'':'disabled'}>💡 Tipp</button><button type="button" class="btn ghost" data-act="undo" ${my&&wer.includes(0)?'':'disabled'}>↩ Zug zurück</button></div>`}`);
    if(head!==lastHead){pop(main.querySelector('.bubble'));lastHead=head}
    if(tip)hopSmall(main.querySelector('.karlo'),true);
  }

  // Zug ausführen: Stand sofort speichern, dann in Ruhe zeigen
  function move(p){
    const his=s.w, n=s.b[p], r=S.play(s,p), vor=st, alt=orte(main);
    g.moves.push(p);wer.push(his);s=r.s;st=verteilen(st,p,r);wahl=tip=null;last=his?[p]:[];
    note='';busy=his+1;
    const diff=s.b[6]-s.b[13];
    if(r.over){over=true;zaehle(P,Math.sign(diff))}else save();
    draw();
    const ms=wandern(main,alt,vor,p,r,{wer:his,name:'Computer'});
    later(()=>{
      if(r.over)return finish(s.b[6],s.b[13]);
      busy=0;
      note=his?`Der Computer hat ${viele(n)} verteilt${r.cap?` und <b>${r.cap.n} geholt</b>`:''}.${r.again?' Er ist noch einmal dran!':''}`
        :r.again?'<b>Nochmal!</b> Du bist gleich wieder dran.':r.cap?`<b>Gefangen!</b> ${viele(r.cap.n)} für deine Kalaha.`:'';
      draw();step();
    },(r.over?1300:r.cap||his&&r.again?450:120)+ms);
  }
  function step(extra=0){if(!over&&!busy&&s.w===1){
    const bei=s, zug=denken('Mancala','computer',s,P.level);                 // rechnet schon während der Pause
    later(async()=>{const p=await zug;if(alive&&s===bei)move(p)},800+extra);
  }}

  function finish(a,b){
    const stand=`<b>${a} zu ${b}</b>`;
    endScreen('mancala',a>b?{pics:karlo('cheer')+robo(false,true,roboCol(P)),title:'Du hast gewonnen!',text:`${stand} für dich. Deine Kalaha ist prall gefüllt!`,win:true}
      :a<b?{pics:karlo('sad')+robo(),title:'Diesmal verloren',text:`${stand}. Der Computer hat mehr Steine gesammelt. Aus jeder Partie lernt man etwas.`,hint:'Tipp: Such in jedem Zug zuerst nach einem Extrazug, dann nach einem Fang.'}
      :{pics:karlo('happy')+robo(),title:'Unentschieden!',text:`${stand}. Genau gerecht geteilt, das ist richtig selten.`},P);
  }

  // Tipp: guten Zug suchen und in einfachen Worten begründen
  async function showTip(){
    const bei=s, p=await denken('Mancala','best',s,{ms:300});if(!alive||s!==bei)return;
    const r=S.play(s,p), vorher=S.danger(s,0)[0]?.n||0, nachher=S.danger(r.s,0)[0]?.n||0;
    const why=r.over?(r.s.b[6]>r.s.b[13]?'Damit ist Schluss, und du gewinnst!':'Damit geht das Spiel zu Ende.')
      :r.again?'Der letzte Stein landet genau in deiner Kalaha, und du bist noch einmal dran.':r.cap?`So bekommst du ${viele(r.cap.n)} auf einmal.`
      :vorher>2&&nachher<vorher?(nachher?`Ganz sicher ist es danach nicht, aber statt ${vorher} kann er höchstens ${nachher} fangen.`:'Damit bringst du deine Steine in Sicherheit.')
      :S.legal(s).length===1?'Das ist gerade dein einziger Zug.':nachher?'Alles hat hier einen Haken, aber so kommst du auf Dauer am besten weg.':'Danach kann der Computer mit seinem nächsten Zug nichts fangen.';
    tip={p,txt:`Nimm ${dieMulde(p)} mit ${s.b[p]===1?'1 Stein':s.b[p]+' Steinen'}. ${why}`};wahl=p;note='';draw();
  }
  function undo(){
    g.moves.length=wer.lastIndexOf(0);save();replay();                 // bis vor deinen letzten Zug, auch wenn der Computer danach mehrmals dran war
    wahl=tip=null;last=[];note='Zug zurückgenommen. Probier etwas anderes!';draw();
  }
  const opts=()=>gameOpts({D:P,levelHint:'„Leicht“ übersieht absichtlich vieles',redraw:()=>{if(!over&&!busy){wahl=tip=null;draw()}},start});
  main.onclick=e=>{
    const a=e.target.closest('[data-act]')?.dataset.act, f=e.target.closest('.mc-brett [data-mu]');
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(a==='opts')return over||opts();
    if(!mine()){if(f&&!over&&!busy){shake(f);coachNo('Einen Moment, der Computer ist gerade dran.')}return}
    if(a==='tip')return showTip();
    if(a==='undo')return wer.includes(0)&&undo();
    if(!f)return;
    const i=+f.dataset.mu, no=nichtNehmen(s,i,'Computer');
    if(no){shake(f);coachNo(no);return}
    if(!P.help||wahl===i)return move(i);                                // mit Hilfe: 1. Tipp zeigt den Weg, 2. Tipp zieht
    wahl=i;tip=null;note='';draw();
  };
  if(g){replay();note='Weiter geht’s, wo du aufgehört hast.';draw();step(700)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

/* ---------- Zu zweit an einem Handy (Rahmen: zuzweit.js) ----------
   Das Brett wird immer so gezeichnet, dass die Seite unten ihre Mulden links hat (0–5). Sitzt Seite 1 unten, sind alle Nummern um 7 verschoben */
const zuzweit=zuZweit({id:'mancala',D,farben:false,start:'Du fängst an. Tipp auf eine deiner Mulden, dann siehst du, wo die Steine landen.',steine:'.mc-st',partie(k){
  let s, st, last=null, wahl=null, zieht=0;                                 // wahl: angetippte Mulde (Vorschau) · zieht: wer zuletzt gezogen hat
  const um=(i,seite)=>seite?(i+7)%14:i, dreh=(l,seite)=>l.map((_,i)=>l[um(i,seite)]);
  const aus=seite=>({b:dreh(s.b,seite),w:seite?1-s.w:s.w});                 // Stellung aus Sicht dieser Seite
  function ziehe(p){
    const u=k.unten(), r=S.play(s,p), alt=orte(main), vor=dreh(st,u), rs=S.play(aus(u),um(p,u));
    zieht=s.w;s=r.s;st=verteilen(st,p,r);last=p;wahl=null;
    k.gezogen(p,()=>wandern(main,alt,vor,um(p,u),rs,{wer:0,neutral:true,kopf:k.kopf(zieht)})+(r.again||r.cap?450:0));
  }
  return {warten:true,dran:()=>s.w,regeln:rules,
    nachspielen(l){s=S.start(0);st=stapel(s);last=wahl=null;for(const p of l){const r=S.play(s,p);st=verteilen(st,p,r);s=r.s;last=p}},
    brett(){
      const u=k.unten(), v=aus(u), frei=!k.gesperrt()&&!S.over(s), w=wahl===null?undefined:um(wahl,u);
      return brett(dreh(st,u),{live:1,ich:k.name(u),wer:k.name(1-u),dran:um((frei?s.w:zieht)*7,u)/7,can:frei?S.legal(v):[],von:w,vor:w===undefined?undefined:S.play(v,w).path,last:frei&&last!==null?[um(last,u)]:[]});
    },
    bild:x=>`<i class="mc-st mc-c${x?2:1}"></i>`,beute:x=>`<p>${viele(s.b[S.home(x)])} in der Kalaha</p>`,
    hinweis(){
      if(wahl===null)return '';
      const r=S.play(s,wahl);
      return `${r.over?'Damit ist Schluss.':r.again?'<b>Extrazug!</b> Du bist danach noch einmal dran.':r.cap?`<b>Fang!</b> Du bekommst ${viele(r.cap.n)}.`:`${viele(s.b[wahl])}.`} Noch einmal tippen, dann geht’s los.`;
    },
    ende(){
      if(!S.over(s))return null;
      const [a,b]=[s.b[6],s.b[13]];return [a>b?0:b>a?1:null,`${Math.max(a,b)} zu ${Math.min(a,b)} Steine.`];
    },
    tipp(el){
      const f=el.closest('[data-mu]');if(!f)return;
      const i=um(+f.dataset.mu,k.unten()), no=nichtNehmen(aus(s.w),um(i,s.w),k.name(1-s.w));   // Erklärung aus Sicht dessen, der dran ist
      if(no){wahl=null;return k.nein(no)}
      if(wahl===i)return ziehe(i);                                          // 1. Tipp zeigt den Weg, 2. Tipp zieht
      wahl=i;k.neu();
    }};
}});

/* ---------- Bilder für die Übersicht ---------- */
// Glasstein: Grundfarbe, dunkler Rand, Lichtfleck. Dieselben Farben wie --c/--d in mancala.css
const GLAS=[['#f3a63e','#8a4708'],['#e64c46','#6d0f17'],['#4f9fe6','#123f7a'],['#43bf94','#0a5241'],['#f6ecd6','#a48f69']];
const kiesel=(x,y,c,r=0,g=8)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${g/10})"><ellipse rx="10" ry="8.800" fill="${GLAS[c][0]}" stroke="${GLAS[c][1]}" stroke-width="1.800"/><path d="M-9 2a9.500 8.300 0 0 0 18.300-1.500q-3 5-9 5T-9 2Z" fill="${GLAS[c][1]}" opacity=".55"/><ellipse cx="2.500" cy="4.600" rx="4.500" ry="1.700" fill="#fff" opacity=".45"/><ellipse cx="-3.500" cy="-3.800" rx="3.200" ry="2" fill="#fff" opacity=".95" transform="rotate(-24 -3.500 -3.800)"/></g>`;
const stein=(c,r)=>`<svg class="mc-bild" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="25" cy="41" rx="15" ry="3" fill="#000" opacity=".3"/>${kiesel(24,26,c,r,17)}</svg>`;
const zacken=[...Array(9)].map((_,i)=>`${i?'L':'M'}${7+i*4.25} ${i%2?31:27}`).join('');
const schale=`<svg class="mc-bild" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="44" rx="17" ry="2.500" fill="#000" opacity=".3"/><ellipse cx="24" cy="20" rx="21" ry="6.500" fill="#26150a" stroke="#8a5a34" stroke-width="1.600"/>${kiesel(14,17,2,-12,6.4)}${kiesel(34,17,1,14,6.4)}${kiesel(24,11,3,0,6.4)}${kiesel(24,18,0,4,6.8)}
  <path d="M3 20c3 6 39 6 42 0 0 14-7 23-21 23S3 34 3 20Z" fill="#7a4a2a" stroke="#321c0e" stroke-width="1.600" stroke-linejoin="round"/><path d="M5 27c2 8 8 13 15 14" fill="none" stroke="#b9794a" stroke-width="1.600" stroke-linecap="round" opacity=".8"/><path d="${zacken}" fill="none" stroke="#321c0e" stroke-width="2" stroke-linejoin="round"/><path d="${zacken}" transform="translate(0 1.100)" fill="none" stroke="#c98d5c" stroke-width=".7" stroke-linejoin="round"/></svg>`;

addGame({id:'mancala',name:'Mancala',text:'Verteile Steine, fang Beute und füll deine Schatzkammer.',
  icon:'<svg viewBox="0 0 48 48"><g fill="currentColor"><path fill-rule="evenodd" d="M12 11h24a13 13 0 0 1 0 26H12a13 13 0 0 1 0-26Zm-1 7a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0v-6a3 3 0 0 0-3-3Zm26 0a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0v-6a3 3 0 0 0-3-3ZM20 15a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8.500 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM20 25a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8.500 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/></g></svg>',
  ...course({id:'mancala',name:'Mancala',D,lessons:LESSONS,hero:stein(1,-8)+schale+stein(2,10),intro:'Uralt, schnell erklärt und richtig knifflig. In etwa 10 Minuten kennst du alle Regeln.',
    score:()=>`${D.won}-mal gewonnen`,rules,game,view,kinds,zusatz:zuzweit.zeile,seiten:{zuzweit:zuzweit.seite},begonnen:g=>g.moves.some(p=>p<6),fair:'Ihr fangt abwechselnd an. Im ersten Spiel bist du zuerst dran.',
    stufen:{leicht:'Übersieht vieles und zieht auch mal einfach drauflos.',mittel:'Sieht Extrazüge und Fänge, macht aber noch Fehler.',schwer:'Rechnet viele Züge voraus und übersieht fast nichts.'}})});
}
