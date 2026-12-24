/* Dame beibringen: Brett und Steine zeichnen, Lektionen, Übungsspiel, Spickzettel.
   Regeln und Computer stehen in dame-regeln.js, der Lektions-Baukasten in lernen.js. Aufbau wie schach.js. */
{
const D=store.dame=Object.assign({done:{},help:true,level:'leicht',me:'w',played:0,won:0,game:null},store.dame);
const S=Dame;
const what=p=>S.isK(p)?'Dame':'Stein', dein=p=>S.isK(p)?'deine Dame':'deinen Stein';
const HOW={Stein:'Ein Stein geht ein Feld schräg nach vorne. Zum Schlagen springt er über einen Gegner auf das freie Feld dahinter.',
  Dame:'Die Dame zieht schräg in alle Richtungen, so weit frei ist. Beim Schlagen landet sie direkt hinter dem Gegner.'};

/* ---------- Steine (selbst gezeichnet, mit Gesicht) ---------- */
// Stein = dicke Scheibe. Dame = zwei Scheiben übereinander mit Krone
function piece(p){
  const w=S.col(p)>0, k=S.isK(p), y=k?25:21;
  const disc=y=>`<path d="M5 ${y}v7c0 8 8.500 13.500 19 13.500S43 ${y+15} 43 ${y+7}v-7Z"/><ellipse cx="24" cy="${y}" rx="19" ry="14"/>`;
  return `<svg class="fig ${w?'w':'b'}" viewBox="0 0 48 48" aria-hidden="true"><g><g class="pf">${k?disc(y+1).replace(/v7c0 8/,'v6c0 8'):''}${disc(k?y-3:y)}</g>
    <ellipse class="dm-rim" cx="24" cy="${k?22:21}" rx="14.500" ry="10"/>
    <g class="pe"><ellipse cx="19" cy="${k?22:19}" rx="1.900" ry="2.700"/><ellipse cx="29" cy="${k?22:19}" rx="1.900" ry="2.700"/><path class="pm" d="M20.500 ${k?26.500:24}q3.500 3 7 0" fill="none"/></g>
    ${k?'<path class="dm-crown" d="M13 15 9.500 3.500l8 4.500L24 .8l6.500 7.200 8-4.500L35 15q-11 4-22 0Z"/>':''}</g></svg>`;
}

/* ---------- Brett ----------
   o: dots = mögliche Felder, risk = davon gefährlich, hit = Steine, die man schlagen würde, sel = gewählt, last = letzter Zug,
      hl = hervorgehoben, must = muss schlagen, warn = in Gefahr, tip = Tipp-Felder, out = schon übersprungen, flip = Schwarz unten, live = antippbar */
function board(s,o={}){
  const tag=o.live?'button':'span', CLS={last:'last',hl:'hl',must:'dm-must',warn:'warn',tip:'tp dm-tipp',dots:'dot',risk:'dm-risk',hit:'hit',out:'dm-out'};
  return `<div class="brett">${[...Array(64).keys()].map(n=>{
    const i=o.flip?63-n:n, p=s.b[i], x=n%8, y=n>>3;
    return `<${tag}${o.live?' type="button"':''} data-sq="${i}" class="sq ${S.dark(i)?'dk':'lt'}${o.sel===i?' sel':''}${Object.keys(CLS).filter(k=>o[k]&&o[k].includes(i)).map(k=>' '+CLS[k]).join('')}" aria-label="${S.nm(i)}${p==='.'?'':`, ${what(p)} ${S.col(p)>0?'Weiß':'Schwarz'}`}">
      ${x?'':`<i class="cy">${S.nm(i)[1]}</i>`}${y<7?'':`<i class="cx">${S.nm(i)[0]}</i>`}${p==='.'?'':piece(p)}</${tag}>`}).join('')}</div>`;
}
const at=(root,i)=>root.querySelector(`[data-sq="${i}"]`);
const HOP=380;                                          // Dauer eines Sprungs in Millisekunden
/* Nach dem Neuzeichnen: Figur gleitet von f über alle Landefelder, geschlagene Steine wirbeln der Reihe nach davon.
   gone: [[Feld, Figur], …]   crown: wird gerade zur Dame, die Krone ploppt am Ende auf */
function slide(root,f,path,{gone=[],crown,jump=gone.length>0}={}){
  if(calm.matches)return;
  const end=at(root,path[path.length-1]), el=end.querySelector('.fig'), n=path.length, kf=[];
  const pos=i=>{const a=at(root,i);return [a.offsetLeft-end.offsetLeft,a.offsetTop-end.offsetTop]};
  [f,...path].forEach((i,k,l)=>{
    const [x,y]=pos(i);kf.push({transform:`translate(${x}px,${y}px)`,offset:k/n,easing:'ease-out'});
    if(jump&&k<n){const [u,v]=pos(l[k+1]);kf.push({transform:`translate(${(x+u)/2}px,${(y+v)/2-16}px) scale(1.22)`,offset:(k+.5)/n,easing:'ease-in'})}
  });
  end.style.zIndex=4;
  el.animate(kf,{duration:n*HOP}).onfinish=()=>{end.style.zIndex='';anim(el,[{transform:'none'},{transform:'scale(1.1,.86)',offset:.4},{}],220)};
  gone.forEach(([i,p],k)=>{
    const c=at(root,i), g=document.createElement('span');g.className='flug';g.innerHTML=piece(p);c.append(g);
    g.animate([{transform:'none',opacity:1},{transform:`translate(${k%2?60:-60}px,-70px) rotate(300deg) scale(.5)`,opacity:0}],{duration:560,delay:Math.min(k+.5,n-.5)*HOP,easing:'ease-out',fill:'both'}).onfinish=()=>g.remove();
  });
  if(crown)anim(el.querySelector('.dm-crown'),[{transform:'translateY(-26px) scale(0)',opacity:0},{transform:'translateY(-6px) scale(1.5)',opacity:1,offset:.6},{}],620,n*HOP);
}

/* ---------- Ziehen in Schritten (Lektion und Spiel) ----------
   Ein Mehrfachsprung wird Feld für Feld angetippt. f = Startfeld, path = schon angesprungene Felder */
const options=(s,f,path)=>S.legal(s).filter(m=>m.f===f&&path.every((t,k)=>m.p[k]===t));
// Was ist gerade zu sehen? → Stellung + Angaben für board()
function look(s,f,path=[]){
  if(f===null)return {s};
  const l=options(s,f,path), n=path.length, cur=n?path[n-1]:f;
  return {s:n?S.part(s,f,cur):s,sel:cur,dots:l.map(m=>m.p[n]),hit:l.map(m=>m.x[n]),out:n?l[0].x.slice(0,n):[]};
}
// Warum darf dieser Stein gerade gar nicht ziehen? (null = er darf)
function stuck(s,i){
  if(S.legal(s).some(m=>m.f===i))return null;
  if(S.jumps(s).length)return `<b>Schlagzwang:</b> Du kannst gerade schlagen, also musst du es auch. ${S.isK(s.b[i])?'Diese Dame':'Dieser Stein'} kann nichts schlagen, nimm einen anderen Stein.`;
  return S.isK(s.b[i])?'Diese Dame ist eingesperrt. Sie kann gerade nirgendwohin.':'Dieser Stein steckt fest. Vor ihm ist auf beiden Schrägen kein Feld frei.';
}
// Erklärung, warum ein Zug nicht geht
function noTxt(s,f,t){
  const k=S.isK(s.b[f]);
  return {eigene:`Auf ${S.nm(t)} steht schon eine eigene Figur.`,hell:'Das ist ein helles Feld. Dame spielt man nur auf den <b>dunklen</b> Feldern.',
    drueber:'Fast! Du landest nicht auf dem Gegner, sondern springst über ihn auf das freie Feld <b>dahinter</b>.',
    besetzt:'Diesen Gegner kannst du von hier aus nicht schlagen. Er muss schräg vor dir liegen, und das Feld direkt dahinter muss frei sein.',
    zwang:'<b>Schlagzwang:</b> Du kannst gerade schlagen, also musst du es auch.',schritt:'Spring Schritt für Schritt. Tipp zuerst auf das nächste markierte Feld.',
    schraeg:k?'Auch die Dame zieht nur schräg, nie gerade.':'Steine ziehen nur schräg, nie gerade oder um die Ecke.',zurueck:'Ein einfacher Stein geht nie rückwärts. Das darf nur die Dame.',
    ueber:'Über eigene Figuren darfst du nicht springen.',weit:'Das ist zu weit. Ein Stein geht nur <b>ein</b> Feld, außer er springt über einen Gegner.',
    doppelt:'Da liegen zwei Steine direkt hintereinander. Darüber kommt auch die Dame nicht.',dahinter:'Die Dame landet immer <b>direkt hinter</b> dem geschlagenen Stein, nicht weiter weg.'}[S.whyNot(s,f,t)];
}

/* ---------- Lektionen ----------
   Zusätzlich zu lernen.js:  weiss / schwarz = Stellung zeigen ('c3 Dd4': Stein c3, Dame d4), start:1 = Anfangsstellung
     (dots: Figur, deren Züge gezeigt werden · hl: Felder hervorheben)
     move    = Zug machen. ok: Lösungen ['c3-d4'] oder 'alle' (jeder erlaubte Zug). then = {reply: Antwort von Schwarz, say, ok}: danach folgt noch ein Zug
     squares = alle Felder antippen, auf die die Figur auf „from“ darf
     men     = alle Steine antippen, die schlagen können */
const N=l=>l&&l.map(S.sq);
const setup=s=>s.start?S.start():S.set(s.weiss,s.schwarz);
const LESSONS=[
 {id:'brett',name:'Worum geht’s?',sub:'Brett, Steine, Ziel',steps:[
  {info:1,start:1,title:'Zwölf gegen zwölf',text:'Weiß und Schwarz ziehen <b>abwechselnd</b>, immer mit einem Stein. Weiß fängt an. Alle Steine stehen auf den <b>dunklen</b> Feldern, und dort bleiben sie auch.'},
  {info:1,start:1,hl:['a1'],title:'So liegt das Brett richtig',text:'Links unten ist vor jedem Spieler ein <b>dunkles</b> Feld. Die ersten drei Reihen sind voll, die zwei in der Mitte bleiben frei.'},
  {choice:1,q:'Du gewinnst, wenn der Gegner <b>nicht mehr ziehen kann</b>. Wann ist das so?',opts:['Wenn er keine Steine mehr hat oder alle feststecken','Wenn ich als Erster drüben ankomme'],ok:0,good:'Genau! Meistens sind alle Steine geschlagen, manchmal stecken die letzten einfach fest.',bad:'Drüben anzukommen lohnt sich sehr, aber gewonnen ist damit noch nicht. Der Gegner darf keinen Zug mehr haben.'}]},
 {id:'ziehen',name:'Steine ziehen',sub:'Schräg nach vorne',steps:[
  {info:1,weiss:'d4',dots:'d4',title:'Ein Feld, schräg nach vorne',text:'Mehr kann ein einfacher Stein nicht. Die Punkte zeigen dir immer, wohin er darf. <b>Zurück</b> geht er nie.'},
  {squares:1,q:'Tipp <b>alle</b> Felder an, auf die der markierte Stein darf.',weiss:'f2',from:'f2',good:'Richtig, schräg links und schräg rechts.'},
  {squares:1,q:'Und jetzt? Schau genau hin, was im Weg steht.',weiss:'c3 d4',from:'c3',good:'Genau. Auf d4 steht dein eigener Stein, also bleibt nur b4.'},
  {move:1,q:'Mach deinen ersten Zug! Such dir einen Stein aus.',start:1,ok:'alle',good:'Super! Am Anfang kommt nur die vorderste Reihe heraus. Die anderen warten, bis Platz ist.'}]},
 {id:'schlagen',name:'Schlagen',sub:'Drüberspringen und weg damit',steps:[
  {info:1,weiss:'c3',schwarz:'d4',dots:'c3',title:'Spring über den Gegner',text:'Liegt ein Gegner <b>schräg vor dir</b> und ist das Feld <b>dahinter frei</b>, springst du drüber. Sein Stein kommt vom Brett.'},
  {move:1,q:'Jetzt du: Schlag den schwarzen Stein!',weiss:'e3',schwarz:'d4',ok:['e3xc5'],good:'Hopp und weg! Du landest immer auf dem Feld dahinter.'},
  {move:1,q:'Nur einer deiner Steine kann schlagen. Welcher?',weiss:'c3 g3',schwarz:'b4 a5 f4',ok:['g3xe5'],good:'Richtig! Der andere kann nicht, denn hinter b4 ist besetzt.'},
  {choice:1,q:'Der schwarze Stein liegt <b>hinter</b> deinem. Darfst du ihn schlagen?',weiss:'d4',schwarz:'e3',opts:['Ja, Schlagen geht überallhin','Nein, Steine schlagen nur nach vorne'],ok:1,good:'Stimmt. Rückwärts schlagen darf nur die Dame.',bad:'Leider nein. Einfache Steine ziehen und schlagen nur nach vorne.'}]},
 {id:'zwang',name:'Schlagzwang',sub:'Wer schlagen kann, muss',steps:[
  {info:1,weiss:'a3 e3 g1',schwarz:'d4 g7',hl:['e3'],title:'Schlagen ist Pflicht!',text:'Kannst du schlagen, <b>musst</b> du es tun, auch wenn du lieber etwas anderes ziehen würdest. Das ist die wichtigste Regel bei Dame.'},
  {men:1,q:'Welche weißen Steine können schlagen? Tipp <b>alle</b> an.',weiss:'a1 c3 e3 g3',schwarz:'d4 h4',good:'Beide gefunden! Über h4 springt niemand, denn dahinter ist das Brett zu Ende.'},
  {move:1,q:'Dein Stein auf b6 ist fast am Ziel und möchte weiter. Welchen Zug <b>musst</b> du machen?',weiss:'b6 e3',schwarz:'d4 h8',ok:['e3xc5'],good:'Genau. Erst schlagen, der Stein auf b6 muss warten.'},
  {move:1,q:'Hier gibt es zwei Möglichkeiten zum Schlagen. Du darfst <b>frei wählen</b>!',weiss:'c3',schwarz:'b4 d4',ok:'alle',good:'Beides war richtig. Du musst schlagen, aber welchen Stein, entscheidest du.'}]},
 {id:'mehrfach',name:'Mehrfachsprung',sub:'Zwei auf einen Streich',steps:[
  {info:1,weiss:'c3',schwarz:'d4 f6',hl:['e5','g7'],title:'Weiter geht’s!',text:'Kann derselbe Stein nach dem Sprung <b>noch einmal</b> schlagen, springt er sofort weiter. Alles zählt als ein Zug, und du musst bis zum Ende springen.'},
  {move:1,q:'Probier es aus. Tipp <b>nacheinander</b> auf die Felder, auf denen du landest.',weiss:'c3',schwarz:'d4 f6',ok:['c3xe5xg7'],good:'Zwei auf einen Streich!'},
  {move:1,q:'Auch im Zickzack! Wie viele erwischst du?',weiss:'e1',schwarz:'d2 d4 f6',ok:['e1xc3xe5xg7'],good:'Drei Steine in einem einzigen Zug! So kippt eine Partie.'},
  {move:1,q:'Links oder rechts? Such den Weg, der <b>mehr</b> bringt.',weiss:'c3',schwarz:'b4 d4 f6',ok:['c3xe5xg7'],good:'Sehr gut, zwei statt einem. Schau immer erst alle Wege an.',bad:'Das ist erlaubt, bringt aber nur einen Stein. Auf der anderen Seite geht es noch weiter.'}]},
 {id:'krone',name:'Die Dame',sub:'Dein Stein bekommt eine Krone',steps:[
  {move:1,q:'Der große Traum: Bring deinen Stein in die <b>letzte Reihe</b>!',weiss:'d7',ok:'alle',good:'Er wird zur <b>Dame</b>! Am echten Brett legt man dafür einen zweiten Stein obendrauf.'},
  {info:1,weiss:'Dd4',dots:'d4',title:'Die Dame fegt übers Brett',text:'Sie zieht schräg, <b>so weit frei ist</b>, vorwärts und rückwärts. Eine Dame ist etwa so viel wert wie drei Steine.'},
  {squares:1,q:'Tipp <b>alle</b> Felder an, auf die diese Dame darf.',weiss:'Dc1 e3',from:'c1',good:'Alle gefunden! Hinter dem eigenen Stein ist Schluss.'},
  {move:1,q:'Die Dame schlägt aus der Ferne. Hol dir den schwarzen Stein!',weiss:'Da1',schwarz:'e5',ok:['a1xf6'],good:'Zack! Sie landet immer <b>direkt hinter</b> dem geschlagenen Stein.'},
  {move:1,q:'Nach jedem Sprung darf sie <b>abbiegen</b>. Schlag beide Steine!',weiss:'Dh2',schwarz:'e5 b4',ok:['h2xd6xa3'],good:'Einmal um die Ecke, beide weg. Darum wollen alle eine Dame!'},
  {choice:1,q:'Dein Stein landet beim Schlagen in der letzten Reihe und bekommt die Krone. Darf er gleich weiterspringen?',opts:['Ja, er ist ja jetzt eine Dame','Nein, der Zug ist damit vorbei'],ok:1,good:'Richtig. Krone auf, kurz ausruhen, im nächsten Zug geht es los.',bad:'Noch nicht. Mit der Krone endet der Zug. Erst beim nächsten Mal zieht er als Dame.'}]},
 {id:'fallen',name:'Fallen stellen',sub:'Einen geben, zwei nehmen',steps:[
  {move:1,q:'Vorsicht: Welcher Zug ist <b>sicher</b>?',weiss:'c3',schwarz:'e5',ok:['c3-b4'],good:'Gut gesehen! Am Rand und mit Abstand passiert dir nichts.',bad:'Autsch! Schwarz springt von e5 über d4 und schlägt dich. Schau vor dem Ziehen, wer dir danach gegenübersteht.'},
  {move:1,q:'Dein Stein auf d4 ist in Gefahr! <b>Beschütze</b> ihn: Mach das Feld hinter ihm zu.',weiss:'b2 d4 h2',schwarz:'d6 e5 f6',ok:['b2-c3'],good:'Perfekt! Wo besetzt ist, kann niemand landen. Zusammen seid ihr stark.',badMap:{'d4-c5':'Weglaufen ist eine gute Idee, aber auf c5 schlägt dich der Stein von d6. Bleib stehen und lass einen Freund helfen.'},bad:'Schwarz kann danach trotzdem schlagen. Er will auf c3 landen. Wer kann dort hin?'},
  {info:1,weiss:'d4 e3 f2',schwarz:'b6 f6',hl:['e5'],title:'Die Falle',text:'Auch dein Gegner <b>muss</b> schlagen! Du kannst ihm also einen Stein hinhalten und ihn dorthin locken, wo du ihn haben willst.'},
  {move:1,q:'Stell die Falle: Biete einen Stein an und schlag danach <b>zwei</b> zurück.',weiss:'d4 e3 f2',schwarz:'b6 f6',ok:['d4-e5'],then:{reply:'f6xd4',say:'Schwarz musste schlagen und steht jetzt genau richtig. Schnapp zu!',ok:['e3xc5xa7']},good:'Einen gegeben, zwei bekommen. Du bist ein Fallensteller!',bad:'Hier schnappt die Falle nicht richtig zu. Biete den vordersten Stein auf dem Feld an, das Schwarz von f6 aus schlagen muss.'}]},
 {id:'tipps',name:'Guter Plan',sub:'Drei goldene Regeln',steps:[
  {info:1,start:1,hl:['a1','c1','e1','g1'],title:'Drei goldene Regeln',text:'<b>1.</b> Bleib mit deinen Steinen <b>zusammen</b>.<br><b>2.</b> Lass die <b>hinterste Reihe</b> lange stehen.<br><b>3.</b> Schau vor jedem Zug, was der Gegner <b>danach schlagen</b> kann.'},
  {choice:1,q:'Warum sollen die Steine ganz hinten lange stehen bleiben?',weiss:'c1 e1 g1 d4',schwarz:'f4 b8 h8',opts:['Sie versperren dem Gegner den Weg zur Dame','Sie sind müde'],ok:0,good:'Genau. Solange dort jemand steht, bekommt der Gegner kaum eine Krone.',bad:'Ein bisschen vielleicht. Vor allem versperren sie dem Gegner den Weg in deine letzte Reihe.'},
  {move:1,q:'Zieh, ohne deine hinterste Reihe aufzumachen. Und pass auf, dass nichts geschlagen wird!',weiss:'c1 e1 g1 d4',schwarz:'f6 b8 h8',ok:['d4-c5'],good:'Sehr schön. Hinten bleibt alles zu, und vorne bist du sicher.',badMap:{'d4-e5':'Autsch! Von f6 aus springt Schwarz über deinen Stein. Es gibt einen sicheren Zug mit demselben Stein.'},bad:'Lass die hinterste Reihe lieber stehen und zieh mit dem Stein weiter vorne.'},
  {move:1,q:'Freie Bahn! Welcher Stein wird <b>jetzt gleich</b> zur Dame?',weiss:'a3 c1 g7',schwarz:'b6 d8',ok:['g7-h8','g7-f8'],good:'Krone auf! Mit einer Dame gewinnt es sich viel leichter.',bad:'Geht auch, aber einer deiner Steine steht schon ganz kurz vor dem Ziel.'}]}
];

// Aufgaben auf dem Brett
let L=null;                       // Zustand der laufenden Aufgabe
const wrongMan=(s,i)=>s.b[i]==='.'?(S.dark(i)?'Das Feld ist leer. Tipp auf einen deiner weißen Steine.':'Das ist ein helles, leeres Feld. Die Steine stehen auf den dunklen Feldern.'):'Der gehört dem Gegner. Du spielst Weiß.';
// Baustein „alles finden“: todo = Liste der richtigen Felder, no = Erklärung bei einem falschen
const findAll=(hint,todo,no,sel)=>({hint,
  html:s=>board(setup(s),{live:1,sel:sel&&sel(s)}),
  start:s=>{L={s:setup(s)};L.todo=[...new Set(todo(L.s,s))]},
  click(e,s,{say,solve}){
    const q=e.target.closest('[data-sq]');if(!q||q.classList.contains('found')||q.classList.contains('sel'))return;
    const i=+q.dataset.sq;
    if(!L.todo.includes(i)){shake(q);say(false,no(L.s,s,i));return}
    L.todo=L.todo.filter(x=>x!==i);q.classList.add('found');confetti(q);
    if(L.todo.length)say(true,`Richtig! ${L.todo.length===1?'Eins fehlt':`${L.todo.length} fehlen`} noch.`,true);else solve(s.good);
  }});
const kinds={
  squares:findAll('Tipp auf die Felder!',(st,s)=>options(st,S.sq(s.from),[]).map(m=>m.t),(st,s,i)=>noTxt(st,S.sq(s.from),i),s=>S.sq(s.from)),
  men:findAll('Tipp auf die Steine!',st=>S.jumps(st).map(m=>m.f),(st,s,i)=>S.col(st.b[i])===st.w?'Dieser Stein kann nichts schlagen. Es braucht einen Gegner schräg davor und ein freies Feld direkt dahinter.':wrongMan(st,i)),
  move:{hint:'Tipp auf einen deiner Steine!',
    html:s=>board(setup(s),{live:1,hl:N(s.hl)}),
    start:s=>{L={s:setup(s),sel:null,path:[],ok:s.ok,then:s.then}},
    click(e,s,{box,say,solve}){
      const q=e.target.closest('[data-sq]');if(!q||L.wait)return;
      const i=+q.dataset.sq, me=L, st=L.s, paint=(s2,o)=>{box.querySelector('.brett').outerHTML=board(s2,{live:1,...o})};
      const show=()=>{const v=look(st,L.sel,L.path);paint(v.s,v)}, no=t=>{shake(at(box,i));say(false,t)};
      const later=(fn,ms)=>{L.wait=true;setTimeout(()=>{if(L===me&&box.isConnected){L.wait=false;fn()}},ms)};
      if(!L.path.length&&S.col(st.b[i])===st.w){                       // eigenen Stein wählen
        const t=stuck(st,i);if(t)return no(t);
        L.sel=L.sel===i?null:i;show();return;
      }
      if(L.sel===null)return no(wrongMan(st,i));
      const v=look(st,L.sel,L.path);if(i===v.sel)return;
      if(!v.dots.includes(i))return no(L.path.length?'Du bist mitten im Sprung! Tipp auf das nächste markierte Feld.':noTxt(st,L.sel,i));
      L.path.push(i);
      const m=options(st,L.sel,L.path).find(m=>m.p.length===L.path.length);
      if(!m){show();slide(box,v.sel,[i],{jump:true});say(true,'Weiter! Dieser Stein kann noch einmal schlagen.',true);return}   // Sprung geht weiter
      const n=S.make(st,m), id=S.id(m), gone=m.x.map(x=>[x,st.b[x]]);
      L.sel=null;L.path=[];paint(n,{last:[m.f,...m.p]});slide(box,v.sel,[i],{gone,crown:m.pr});
      if(L.ok!=='alle'&&!L.ok.includes(id)){                          // erlaubt, aber nicht die Lösung: Zug zurücknehmen
        say(false,s.badMap?.[id]||s.bad);
        later(()=>{paint(st,{hl:N(s.hl)});slide(box,m.t,[m.f])},calm.matches?600:1500);return;
      }
      if(L.then){                                                     // Schwarz antwortet, danach bist du noch einmal dran
        const {reply,say:txt,ok}=L.then;say(true,'Guter Köder! Mal sehen, was Schwarz macht …',true);
        later(()=>{
          const r=S.find(n,reply);L.s=S.make(n,r);L.ok=ok;L.then=null;
          paint(L.s,{last:[r.f,...r.p]});slide(box,r.f,r.p,{gone:r.x.map(x=>[x,n.b[x]])});say(true,txt,true);
        },calm.matches?500:1300);return;
      }
      solve(s.good);L.wait=true;setTimeout(()=>{if(box.isConnected)confetti(at(box,m.t))},calm.matches?0:HOP);
    }}
};
function view(s){
  if(!s.start&&!s.weiss)return '';
  const st=setup(s), v=look(st,s.dots?S.sq(s.dots):null);
  return board(st,{...v,hl:N(s.hl)});
}

/* ---------- Spickzettel ---------- */
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Dame</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Der Gegner kann nicht mehr ziehen: Er hat keine Steine mehr, oder alle stecken fest.</p>
    <h3>Die Figuren</h3><div class="p-list"><div>${piece('w')}<p>${HOW.Stein} Rückwärts geht er nie.</p></div><div>${piece('W')}<p>${HOW.Dame}</p></div></div>
    <h3>Schlagzwang</h3><p>Wer schlagen kann, muss schlagen. Gibt es mehrere Möglichkeiten, darfst du frei wählen.</p>
    <h3>Mehrfachsprung</h3><p>Kann derselbe Stein nach dem Sprung noch einmal schlagen, springt er sofort weiter, bis nichts mehr geht. Die geschlagenen Steine kommen erst am Ende vom Brett. Über denselben Stein springt man nie zweimal.</p>
    <h3>Zur Dame werden</h3><p>Kommt ein Stein in der letzten Reihe an, wird er zur Dame. Damit ist der Zug vorbei, auch wenn sie gleich weiterschlagen könnte.</p>
    <h3>Unentschieden</h3><p>Dreimal dieselbe Stellung, 25 Züge von jeder Seite nur mit Damen und ohne Schlagen, oder wenn beide nur noch eine Dame haben und keine die andere schlagen kann.</p>
    <h3>Gut zu wissen</h3><p>Dame wird nicht überall gleich gespielt. Manche lassen die Dame nur ein Feld weit ziehen oder nach dem Schlagen weiter hinten landen. Macht das am besten vor dem Spiel aus.</p>`);
}

/* ---------- Übungsspiel ---------- */
function game(P){                                     // P: siehe Kopf von lernen.js
  let g=P.game, s, seen, last, sel=null, path=[], tip=null, note='', timer=null, alive=true, over=false, lastHead='';
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const me=()=>g.me==='w'?1:-1, mine=()=>!over&&s.w===me();
  // Gespeichert werden nur die Züge – die Stellung wird daraus nachgespielt
  function replay(){
    s=S.start();seen=[S.key(s)];last=null;
    for(let k=0;k<g.moves.length;k++){
      const m=S.find(s,g.moves[k]);if(!m){g.moves.length=k;save();break}      // unlesbarer Zug: ab hier neu weiterspielen
      last=m;s=S.make(s,m);seen.push(S.key(s));
    }
  }
  function start(){
    clearTimeout(timer);
    g=P.game={moves:[],me:P.me==='z'?Math.random()<.5?'w':'b':P.me};save();over=false;sel=tip=null;path=[];lastHead='';replay();
    note=g.me==='w'?'Du spielst Weiß und fängst an.':'Du spielst Schwarz. Der Computer fängt an.';
    draw();main.querySelectorAll('.brett .fig').forEach((el,i)=>anim(el,[{transform:'translateY(-60px) scale(.6)',opacity:0},{transform:'translateY(0) scale(1.15,.85)',opacity:1,offset:.7},{}],460,i*18));step(700);
  }
  // Gefährliche Zielfelder des gewählten Steins (dort verlierst du etwas)
  const risks=()=>sel===null||!P.help?[]:options(s,sel,path).filter(m=>m.p.length===path.length+1&&S.risky(s,m)).map(m=>m.t);
  const musts=()=>[...new Set(S.jumps(s).map(m=>m.f))];

  function coach(){
    if(!mine())return ['Der Computer überlegt …','Schau dir das Brett in Ruhe an. Was könnte er vorhaben?'];
    if(path.length)return ['Weiter springen!','Du kannst noch mehr schlagen. Tipp auf das nächste markierte Feld.'];
    const j=musts(), k=sel!==null&&what(s.b[sel]);
    if(k)return [k,(j.length?'Du musst schlagen. Spring auf ein Feld mit Punkt.':HOW[k])+(risks().length?' <b>Roter Rand: Dort wirst du geschlagen!</b>':'')];
    if(j.length)return ['Schlagzwang!',j.length===1?`Du kannst schlagen, also musst du es auch. Nimm ${dein(s.b[j[0]])} auf ${S.nm(j[0])}.`:'Du kannst schlagen, also musst du es auch. Such dir eine der markierten Figuren aus.'];
    const d=S.danger(s,me());
    if(d.length)return ['Pass auf!',d.length===1?`Der Computer will ${dein(s.b[d[0]])} auf ${S.nm(d[0])} schlagen. Zieh ihn weg oder mach das Feld dahinter zu.`.replace('Zieh ihn',S.isK(s.b[d[0]])?'Zieh sie':'Zieh ihn'):'Der Computer kann gleich etwas schlagen. Schau dir die markierten Steine an.'];
    if(S.steps(s).some(m=>m.pr))return ['Gleich hast du eine Dame!','Einer deiner Steine steht kurz vor der letzten Reihe.'];
    const n=g.moves.length;
    return ['Du bist dran',n<2?'Tipp auf einen Stein aus der vordersten Reihe, dann siehst du, wohin er darf.':n<14?'Bleib mit deinen Steinen zusammen und lass die hinterste Reihe stehen.':'Kann der Gegner nach deinem Zug etwas schlagen? Prüf das vor jedem Zug.'];
  }
  // Geschlagene Steine der Farbe c
  const lost=c=>piece(c>0?'w':'b').repeat(12-S.count(s,c));
  function draw(){
    const my=mine(), v=look(s,sel,path), [head,txt]=coach(), free=my&&P.help&&sel===null;
    main.innerHTML=`<div class="g-top"><div class="opp">${robo(!my&&!over,false,roboCol(P))}<span class="lost dm-lost">${lost(me())}</span></div>${toolsHtml}</div>
      ${board(v.s,{...v,live:1,flip:me()<0,risk:risks(),last:last&&[last.f,...last.p],must:free?musts():[],warn:free&&!musts().length?S.danger(s,me()):[],tip:tip&&[tip.m.f,...tip.m.p]})}
      <div class="lost mine dm-lost">${lost(-me())}</div>
      ${coachHtml({real:P.real&&P.level,mine:my,tip:tip?.txt,note,head:P.help||!my||path.length?head:'Du bist dran',txt:!tip&&(P.help||!my)?txt:''})}
      ${P.real?path.length?'<div class="acts eins"><button type="button" class="btn ghost" data-act="undo">↩ Sprung neu wählen</button></div>':'':`<div class="acts"><button type="button" class="btn ghost" data-act="tip" ${my&&!path.length?'':'disabled'}>💡 Tipp</button><button type="button" class="btn ghost" data-act="undo" ${my&&(path.length||g.moves.length>1)?'':'disabled'}>↩ Zug zurück</button></div>`}`;
    if(head!==lastHead){pop(main.querySelector('.bubble'));lastHead=head}
    if(tip)hopSmall(main.querySelector('.karlo'),true);
  }

  // Zug ausführen. from/way = was davon noch zu sehen sein soll (dein letzter Sprung oder der ganze Zug des Computers)
  function move(m,from=m.f,way=m.p){
    const b=s, his=s.w!==me(), n=m.x.length;
    g.moves.push(S.id(m));s=S.make(s,m);seen.push(S.key(s));last=m;sel=tip=null;path=[];
    note=his?`${n?`Der Computer schlägt ${n===1?dein(b.b[m.x[0]]):n+' deiner Steine'}`:`Computer: ${what(b.b[m.f])} nach ${S.nm(m.t)}`}${m.pr?' und bekommt eine Dame':''}.`:'';
    const end=S.status(s,seen), won=(end==='weg'||end==='fest')&&!his;
    if(end){over=true;zaehle(P,won?1:end==='weg'||end==='fest'?-1:0)}else save();
    draw();slide(main,from,way,{gone:m.x.map(x=>[x,b.b[x]]),crown:m.pr});
    const ms=calm.matches?0:way.length*HOP;
    if(!his&&(n||m.pr)&&!end)setTimeout(()=>alive&&at(main,m.t)&&confetti(at(main,m.t)),ms);
    if(end)later(()=>finish(end,won),calm.matches?300:1300+ms);else step();
  }
  function step(extra=0){if(!over&&s.w!==me()){
    const bei=s, zug=denken('Dame','computer',s,P.level,seen);               // rechnet schon während der Pause
    later(async()=>{const m=await zug;if(alive&&s===bei)move(m)},900+extra);
  }}

  function finish(end,won){
    const draw=!['weg','fest'].includes(end), stuck=end==='fest';
    endScreen('dame',won?{pics:karlo('cheer')+robo(false,true,roboCol(P)),title:'Du hast gewonnen!',text:stuck?'Der Computer kann keinen Stein mehr bewegen. Clever eingesperrt!':'Du hast alle Steine des Computers geschlagen. Fantastisch!',win:true}
      :!draw?{pics:karlo('sad')+robo(),title:'Diesmal verloren',text:stuck?'Deine Steine stecken alle fest. Damit gewinnt der Computer.':'Der Computer hat alle deine Steine geschlagen. Aus jeder verlorenen Partie lernt man etwas.',hint:'Tipp: Schau vor jedem Zug, ob der Gegner danach über deinen Stein springen kann.'}
      :{pics:karlo('happy')+robo(),title:'Unentschieden!',text:{damen:'Jeder hat nur noch eine Dame, und keine kann die andere fangen.',ruhe:'25 Züge lang sind nur Damen gezogen, und niemand hat geschlagen.',wiederholung:'Dreimal dieselbe Stellung, das zählt als Unentschieden.'}[end]},P);
  }

  // Tipp: guten Zug suchen und in einfachen Worten begründen
  async function showTip(){
    const bei=s, m=await denken('Dame','best',s,{seen});if(!alive||s!==bei||path.length)return;
    const p=s.b[m.f], k=S.isK(p), n=S.make(s,m), hits=m.x.length, y=me()>0?m.t>>3:7-(m.t>>3), was=S.danger(s,me());
    const gain=-S.trade(n)-S.lead(s.b,me()), hitBack=S.jumps(n).length>0;                  // was bleibt nach dem Schlagabtausch übrig?
    const why=['weg','fest'].includes(S.status(n))?'Damit gewinnst du!':hits>1?`So schlägst du ${hits} Steine auf einmal.`:m.pr?'Dein Stein wird zur Dame!'
      :hits?(S.jumps(s).length===1?'Du musst schlagen, und das ist der einzige Weg.':'Von allen Möglichkeiten zum Schlagen ist das die beste.')
      :hitBack&&gain>0?'Eine Falle! Der Computer muss schlagen, und du holst danach mehr zurück.':hitBack&&gain===0?'Ein Tausch: Er muss schlagen, danach schlägst du zurück.'
      :gain<0?'Ganz verhindern lässt sich der Verlust nicht, aber so kommst du am besten weg.':was.includes(m.f)?`Dort ist ${k?'deine Dame':'dein Stein'} in Sicherheit.`:was.length?'Damit beschützt du deinen Stein in Gefahr.'
      :!k&&y<3?'Damit kommst du der letzten Reihe näher.':!k&&(m.t%8===0||m.t%8===7)?'Am Rand kann dich niemand schlagen.':k?'Dort steht deine Dame gut und sicher.':'Dort steht dein Stein sicher.';
    tip={m,txt:`${k?'Dame':'Stein'} von ${S.nm(m.f)} nach ${m.p.map(S.nm).join(', dann ')}. ${why}`};sel=null;note='';draw();
  }
  function undo(){
    if(path.length)note='Sprung abgebrochen. Du kannst neu wählen.';
    else{g.moves.splice(-2);save();replay();note='Zug zurückgenommen. Probier etwas anderes!'}   // eigenen und Computer-Zug zurücknehmen
    sel=tip=null;path=[];draw();
  }
  function opts(){
    gameOpts({D:P,levelHint:'„Leicht“ übersieht absichtlich vieles',redraw:()=>{if(!over)draw()},start,
      extra:P.real?'':'<label class="set-row"><span>Deine Farbe<small>gilt ab dem nächsten Spiel</small></span><select id="oMe"><option value="w">Weiß</option><option value="b">Schwarz</option></select></label>',
      bind(){if(P.real)return;$('oMe').value=D.me;$('oMe').onchange=e=>{D.me=e.target.value;save()}}});
  }
  main.onclick=e=>{
    const a=e.target.closest('[data-act]')?.dataset.act, q=e.target.closest('.brett [data-sq]');
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(a==='opts')return over||opts();
    if(!mine()){if(q&&!over){shake(q.querySelector('.fig'));coachNo('Einen Moment, der Computer ist gerade dran.')}return}
    if(a==='tip')return path.length||showTip();
    if(a==='undo')return (path.length||g.moves.length>1)&&undo();
    if(!q)return;
    const i=+q.dataset.sq, no=t=>{shake(q.querySelector('.fig')||q);coachNo(t)};
    if(!path.length&&S.col(s.b[i])===me()){                            // eigenen Stein wählen
      const t=stuck(s,i);if(t)return no(t);
      sel=sel===i?null:i;draw();if(sel!==null)anim(at(main,i).querySelector('.fig'),[{transform:'none'},{transform:'translateY(-8px) scale(1.12)',offset:.4},{}],320);return;
    }
    if(sel===null)return no(s.b[i]==='.'?'Tipp zuerst auf einen deiner Steine.':'Der gehört dem Computer. Tipp zuerst auf einen von deinen.');
    const v=look(s,sel,path);if(i===v.sel)return;
    if(!v.dots.includes(i))return no(path.length?'Du bist mitten im Sprung und musst ihn zu Ende bringen. Tipp auf das nächste markierte Feld.':noTxt(s,sel,i));
    path.push(i);tip=null;
    const m=options(s,sel,path).find(m=>m.p.length===path.length);
    if(m)return move(m,v.sel,[i]);
    note='';draw();slide(main,v.sel,[i],{jump:true});                   // Mehrfachsprung: erst ein Stück, dann geht es weiter
  };
  if(g){replay();note='Weiter geht’s, wo du aufgehört hast.';draw();step(700)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

/* ---------- Zu zweit an einem Handy (Rahmen: zuzweit.js) ---------- */
const zuzweit=zuZweit({id:'dame',D,farben:true,start:'Du fängst an. Tipp auf einen Stein aus der vordersten Reihe.',steine:'.brett .fig',partie(k){
  let s, seen, last, sel=null, path=[];
  const seite=()=>s.w>0?0:1, musts=()=>[...new Set(S.jumps(s).map(m=>m.f))];
  function ziehe(m,von,weg){                                                // von/weg = was vom Zug noch zu sehen sein soll (der letzte Sprung)
    const b=s;s=S.make(s,m);seen.push(S.key(s));last=m;sel=null;path=[];
    k.gezogen(S.id(m),()=>{slide(main,von,weg,{gone:m.x.map(x=>[x,b.b[x]]),crown:m.pr});return weg.length*HOP+(m.pr?400:0)});
  }
  return {dran:seite,regeln:rules,mitten:()=>path.length>0,abbrechen(){sel=null;path=[]},
    nachspielen(l){
      s=S.start();seen=[S.key(s)];last=sel=null;path=[];
      for(const id of l){last=S.find(s,id);s=S.make(s,last);seen.push(S.key(s))}
    },
    brett(){const v=look(s,sel,path);return board(v.s,{...v,live:1,flip:!!k.unten(),last:last&&[last.f,...last.p],must:sel===null&&!k.gesperrt()?musts():[]})},
    bild:x=>piece(x?'b':'w'),beute:x=>`<span class="lost dm-lost">${piece(x?'w':'b').repeat(12-S.count(s,x?1:-1))}</span>`,
    hinweis:()=>path.length?'<b>Weiter springen!</b> Tipp auf das nächste markierte Feld.':sel===null&&musts().length?'<b>Schlagzwang!</b> Nimm eine der markierten Figuren.':'',
    ende(){
      const e=S.status(s,seen);
      return e&&(e==='weg'?[1-seite(),'Alle gegnerischen Steine sind geschlagen.']:e==='fest'?[1-seite(),`${k.name(seite())} kann keinen Stein mehr bewegen.`]
        :[null,{damen:'Jeder hat nur noch eine Dame, und keine kann die andere fangen.',ruhe:'25 Züge lang sind nur Damen gezogen, und niemand hat geschlagen.',wiederholung:'Dreimal dieselbe Stellung.'}[e]]);
    },
    tipp(el){
      const q=el.closest('[data-sq]');if(!q)return;
      const i=+q.dataset.sq;
      if(!path.length&&S.col(s.b[i])===s.w){                                // eigenen Stein wählen
        const t=stuck(s,i);if(t){sel=null;return k.nein(t)}
        sel=sel===i?null:i;k.neu();if(sel!==null)anim(at(main,i).querySelector('.fig'),[{transform:'none'},{transform:'translateY(-8px) scale(1.12)',offset:.4},{}],320);return;
      }
      if(sel===null)return k.nein(s.b[i]==='.'?'Tipp zuerst auf einen deiner Steine.':`Der gehört ${k.name(1-seite())}.`);
      const v=look(s,sel,path);if(i===v.sel)return;
      if(!v.dots.includes(i))return k.nein(path.length?'Du bist mitten im Sprung. Tipp auf das nächste markierte Feld.':noTxt(s,sel,i));
      path.push(i);
      const m=options(s,sel,path).find(m=>m.p.length===path.length);
      if(m)return ziehe(m,v.sel,[i]);
      k.neu();slide(main,v.sel,[i],{jump:true});                            // Mehrfachsprung: erst ein Stück, dann geht es weiter
    }};
}});

addGame({id:'dame',name:'Dame',text:'Überspring deine Gegner und hol dir die Krone.',
  icon:'<svg viewBox="0 0 48 48"><g fill="currentColor"><path d="M13 19 8 4l9.500 6L24 1l6.500 9L40 4l-5 15q-11 4-22 0Z"/><path d="M4 26c6 8 34 8 40 0v7c0 7-9 12-20 12S4 40 4 33Z"/></g></svg>',
  ...course({id:'dame',name:'Dame',D,lessons:LESSONS,hero:piece('w')+piece('W')+piece('b'),intro:'Schnell gelernt und voller Fallen. In etwa 10 Minuten kennst du alle Regeln.',
    score:()=>`${D.won}-mal gewonnen`,rules,game,view,kinds,farbe:true,zusatz:zuzweit.zeile,seiten:{zuzweit:zuzweit.seite},begonnen:g=>g.moves.length>1,
    stufen:{leicht:'Übersieht vieles und zieht auch mal einfach drauflos.',mittel:'Sieht einfache Fallen, macht aber noch Fehler.',schwer:'Rechnet viele Züge voraus und stellt selbst Fallen.'}})});
}
