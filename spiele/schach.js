/* Schach beibringen: Brett und Figuren zeichnen, Lektionen, Übungsspiel, Spickzettel.
   Regeln und Computer stehen in schach-regeln.js, der Lektions-Baukasten in lernen.js. */
{
const D=store.schach=Object.assign({done:{},help:true,level:'leicht',me:'w',played:0,won:0,game:null},store.schach);
delete D.freund;                                                            // Reste vom Online-Test, den es nicht mehr gibt
const S=Schach;
const PNAME={P:'Bauer',N:'Springer',B:'Läufer',R:'Turm',Q:'Dame',K:'König'};
const art=(p,akk)=>S.up(p)==='Q'?'die Dame':(akk?'den ':'der ')+PNAME[S.up(p)]+(akk&&S.up(p)==='P'?'n':'');   // „der Turm“ / „den Bauern“
const dein=(p,akk)=>S.up(p)==='Q'?'deine Dame':(akk?'deinen ':'dein ')+PNAME[S.up(p)]+(akk&&S.up(p)==='P'?'n':'');
const cap=t=>t[0].toUpperCase()+t.slice(1);
// So zieht jede Figur – steht beim Antippen in Karlos Sprechblase
const HOW={P:'Der Bauer geht ein Feld nach vorne, von seinem Startfeld aus auch zwei. Schlagen darf er nur schräg nach vorne.',N:'Der Springer springt im L: zwei Felder gerade, dann eins zur Seite. Er darf über andere springen.',
  B:'Der Läufer zieht schräg, so weit frei ist.',R:'Der Turm zieht gerade, so weit frei ist.',Q:'Die Dame zieht gerade und schräg, so weit frei ist.',K:'Der König geht in jede Richtung, aber nur ein Feld weit.'};

/* ---------- Figuren (selbst gezeichnet, mit Gesicht) ---------- */
const FORM={
  P:['<path d="M19 24h10l5 15H14Z"/><circle cx="24" cy="17" r="9"/>',17],
  R:['<path d="M11 8h7v5h3V8h6v5h3V8h7v10l-4 4v17H15V22l-4-4Z"/>',27],
  B:['<path d="M18 28h12l4 11H14Z"/><path d="M24 7c8 6 11 13 7 22H17c-4-9-1-16 7-22Z"/><circle cx="24" cy="6" r="3"/><path d="M29 11l-5 6" fill="none"/>',22],
  N:['<path d="M14 39c0-8 4-11 7-15l-7 3q-5 0-4-5l7-9 1-8 6 4c10 1 15 11 12 30Z"/><path d="M29 13q5 6 4 16" fill="none"/>',17],
  Q:['<path d="M9 15l7 8 2-13 6 10 6-10 2 13 7-8-4 24H13Z"/><g><circle cx="9" cy="13" r="2.600"/><circle cx="18" cy="8" r="2.600"/><circle cx="30" cy="8" r="2.600"/><circle cx="39" cy="13" r="2.600"/></g>',29],
  K:['<path d="M24 2v9M20 5.500h8" fill="none"/><path d="M11 20q0-8 7-7 4 0 6 4 2-4 6-4 7-1 7 7 0 7-4 19H15q-4-12-4-19Z"/>',26]};
function piece(p){
  const T=S.up(p), [d,y]=FORM[T], w=S.col(p)>0, x=T==='N'?20:24, g=T==='N'?0:4.500;
  const eyes=T==='N'?`<circle cx="21" cy="17" r="2.200"/>`:`<ellipse cx="${x-g}" cy="${y}" rx="1.700" ry="2.400"/><ellipse cx="${x+g}" cy="${y}" rx="1.700" ry="2.400"/><path d="M${x-2.5} ${y+4.500}q2.500 2 5 0" fill="none" class="pm"/>`;
  return `<svg class="fig ${w?'w':'b'}" viewBox="0 0 48 48" aria-hidden="true"><g class="pf">${d}<rect x="10" y="37.500" width="28" height="6.500" rx="3"/></g><g class="pe">${eyes}</g></svg>`;
}

/* ---------- Brett ----------
   o: dots = mögliche Felder, sel = gewählt, last = letzter Zug, hl = hervorgehoben, warn = in Gefahr, tip = Tipp-Felder, flip = Schwarz unten, live = antippbar */
function board(s,o={}){
  const has=(l,i)=>l&&l.includes(i), chk=S.inCheck(s)?S.king(s.b,s.w):-1, tag=o.live?'button':'span';
  return `<div class="brett">${[...Array(64).keys()].map(n=>{
    const i=o.flip?63-n:n, p=s.b[i], x=n%8, y=n>>3;
    return `<${tag}${o.live?' type="button"':''} data-sq="${i}" class="sq ${(i%8+(i>>3))%2?'dk':'lt'}${o.sel===i?' sel':''}${has(o.last,i)?' last':''}${has(o.hl,i)?' hl':''}${has(o.warn,i)?' warn':''}${has(o.tip,i)?' tp':''}${i===chk?' chk':''}${has(o.dots,i)?p==='.'?' dot':' hit':''}" aria-label="${S.nm(i)}${p==='.'?'':`, ${PNAME[S.up(p)]} ${S.col(p)>0?'Weiß':'Schwarz'}`}">
      ${x?'':`<i class="cy">${S.nm(i)[1]}</i>`}${y<7?'':`<i class="cx">${S.nm(i)[0]}</i>`}${p==='.'?'':piece(p)}</${tag}>`}).join('')}</div>`;
}
const at=(root,i)=>root.querySelector(`[data-sq="${i}"]`);
// Nach dem Neuzeichnen: gezogene Figur gleitet (Springer hüpft) vom alten Feld, geschlagene wirbelt davon
function slide(root,m,before){
  const go=(f,t,jump)=>{
    const a=at(root,f), b=at(root,t), el=b&&b.querySelector('.fig');if(!el||calm.matches)return;
    const x=a.offsetLeft-b.offsetLeft, y=a.offsetTop-b.offsetTop;b.style.zIndex=4;
    const an=el.animate([{transform:`translate(${x}px,${y}px)`},...(jump?[{transform:`translate(${x/2}px,${y/2-22}px) scale(1.25)`,offset:.5}]:[]),{transform:'none',offset:.85},{transform:'scale(1.1,.88)',offset:.92},{transform:'none'}],{duration:jump?520:430,easing:SOFT});
    an.onfinish=()=>b.style.zIndex='';
  };
  const gone=m.ep?m.t+8*before.w:m.t, p=before.b[gone];
  if(p!=='.'&&!calm.matches){
    const c=at(root,gone), g=document.createElement('span');g.className='flug';g.innerHTML=piece(p);c.append(g);
    g.animate([{transform:'none',opacity:1},{transform:'none',opacity:1,offset:.35},{transform:`translate(${gone%8>3?60:-60}px,-70px) rotate(300deg) scale(.5)`,opacity:0}],{duration:850,easing:'ease-out'}).onfinish=()=>g.remove();
  }
  go(m.f,m.t,S.up(before.b[m.f])==='N');
  if(m.ca)m.t>m.f?go(m.f+3,m.t-1):go(m.f-4,m.t+1);
}
// Geschlagene Figuren der Farbe c
function lost(s,c){
  const all=c>0?'QRRBBNNPPPPPPPP':'qrrbbnnpppppppp', left=s.b.join('');let o='';
  for(const p of new Set(all)){const n=all.split(p).length-left.split(p).length;for(let i=0;i<n;i++)o+=piece(p)}
  return o;
}
// Bauer kommt hinten an: fragen, was er werden soll, dann(„Q“, „R“, „B“ oder „N“)
function umwandeln(farbe,dann){
  openDlg(`<div class="sheet-head"><h2>Dein Bauer verwandelt sich!</h2></div><p>Was soll er werden? Meistens ist die Dame die beste Wahl.</p>
    <div class="promo">${['Q','R','B','N'].map(p=>`<button type="button" class="opt" data-pr="${p}">${piece(farbe>0?p:p.toLowerCase())}${PNAME[p]}</button>`).join('')}</div>`);
  $('dlg').querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{closeDlg();dann(b.dataset.pr)});
}
// Zug in Worten („Den Turm von a1 nach a8“) und warum er gut ist – für Tipp und Rückblick
const wohin=(s,m)=>`${cap(art(s.b[m.f],true))} von ${S.nm(m.f)} nach ${S.nm(m.t)}`;
function grund(s,m,anfang){
  const p=s.b[m.f], T=S.up(p), n=S.make(s,m), hit=m.ep?'p':s.b[m.t], x=m.t%8, home=S.col(p)>0?m.f>55:m.f<8, my=S.col(p);
  return S.status(n)==='matt'?'Das ist Schachmatt!':m.pr?'Dein Bauer verwandelt sich in eine Dame.':hit!=='.'?`So schlägst du ${art(hit,true)}.`:S.inCheck(s)?'So kommst du aus dem Schach.'
    :S.hanging(s,my).includes(m.f)?'Dort ist die Figur in Sicherheit.':m.ca?'Die Rochade bringt deinen König in Sicherheit.':S.hanging(s,my).length&&!S.hanging(n,my).length?'Damit beschützt du deine Figur in Gefahr.':S.inCheck(n)?'Du gibst Schach und machst Druck.'
    :(T==='N'||T==='B')&&home?'Damit kommt eine neue Figur ins Spiel.':T==='P'&&x>1&&x<6&&anfang?'Das stärkt deine Mitte.':S.hanging(n,-my).length?'Damit greifst du etwas an.':'Dort steht die Figur besser.';
}
// Erklärung, warum ein Zug nicht geht
function noTxt(s,f,t){
  const p=s.b[f], T=S.up(p);
  return {eigene:`Auf ${S.nm(t)} steht schon eine eigene Figur.`,schach:'Du stehst im Schach! Danach wäre dein König immer noch angegriffen.',offen:'Das geht nicht: Danach stünde dein König im Schach.',
    weg:`Da steht etwas im Weg. ${cap(art(p))} kann nicht über andere Figuren springen.`,bauerzu:'Der Weg ist versperrt. Geradeaus darf ein Bauer nicht schlagen.',bauerschraeg:'Schräg darf ein Bauer nur ziehen, wenn er dabei etwas schlägt.',
    rochade:'Die Rochade geht hier nicht. König und Turm dürfen noch nicht gezogen haben, dazwischen muss alles frei sein, und der König darf nicht durchs Schach.',art:HOW[T]}[S.whyNot(s,f,t)];
}

/* ---------- Lektionen ----------
   Zusätzlich zu lernen.js:  fen = Stellung zeigen (dots: Figur, deren Züge gezeigt werden · hl: Felder hervorheben)
     move    = Zug machen. ok: erlaubte Lösungen ['e2e4'], 'matt' (jeder Mattzug) oder 'alle' (jeder erlaubte Zug)
     squares = alle Felder antippen, auf die die Figur auf „from“ darf */
const N=(...a)=>a.map(S.sq);
const LESSONS=[
 {id:'brett',name:'Worum geht’s?',sub:'Brett, Figuren, Ziel',steps:[
  {info:1,fen:S.START,title:'Zwei Armeen, ein Ziel',text:'Weiß und Schwarz ziehen <b>abwechselnd</b>, immer eine Figur. Weiß fängt an. Wer den gegnerischen <b>König</b> so angreift, dass er nicht mehr entkommt, gewinnt. Das heißt <b>Schachmatt</b>.'},
  {info:1,fen:S.START,hl:['h1','d1','d8'],title:'So steht alles richtig',text:'Rechts unten ist immer ein <b>helles</b> Feld. Und die Dame liebt ihre Farbe: Die weiße Dame steht auf einem hellen Feld, die schwarze auf einem dunklen.'},
  {choice:1,q:'Wann hast du gewonnen?',opts:['Wenn ich alle Figuren geschlagen habe','Wenn der gegnerische König nicht mehr entkommt'],ok:1,good:'Genau. Der König wird dabei nie wirklich geschlagen, das Spiel endet vorher.',bad:'So lange dauert es zum Glück nicht. Es geht nur um den König.'},
  {move:1,q:'Mach deinen ersten Zug! Bring den Bauern vor deinem König <b>zwei Felder nach vorne</b>.',fen:S.START,hl:['e2','e4'],ok:['e2e4'],good:'Super! Das ist einer der beliebtesten ersten Züge überhaupt.',bad:'Das wäre erlaubt, aber nimm bitte den Bauern auf dem markierten Feld und zieh ihn zum anderen markierten Feld.'}]},
 {id:'turm',name:'Turm und Läufer',sub:'Gerade und schräg',steps:[
  {info:1,fen:'8/8/8/3R4/8/8/8/8 w',dots:'d5',title:'Der Turm zieht gerade',text:'Nach vorne, hinten, links und rechts, <b>so weit er will</b>. Punkte zeigen dir immer, wohin eine Figur darf.'},
  {move:1,q:'Schlag den schwarzen Bauern! Dazu ziehst du <b>auf sein Feld</b>.',fen:'8/8/3p4/8/8/8/3R4/8 w',ok:['d2d6'],good:'Geschlagen! Die Figur ist weg, und dein Turm steht jetzt auf ihrem Feld.',bad:'Der Turm darf dorthin, aber der Bauer steht woanders.'},
  {info:1,fen:'8/8/8/8/3B4/8/8/8 w',dots:'d4',title:'Der Läufer zieht schräg',text:'Auch er darf so weit, wie er will. Ein Läufer bleibt deshalb immer auf <b>derselben Feldfarbe</b>.'},
  {move:1,q:'Welchen Bauern erwischt dein Läufer?',fen:'8/p5p1/8/8/8/2B5/8/8 w',ok:['c3g7'],good:'Richtig, quer übers ganze Brett!',bad:'Dorthin darf er, aber da ist nichts zu schlagen. Schau alle Schrägen entlang.'},
  {choice:1,q:'Der eigene Bauer steht im Weg. Darf der Turm den schwarzen Bauern schlagen?',fen:'8/8/3p4/8/3P4/8/3R4/8 w',opts:['Ja, er springt drüber','Nein, der Weg ist versperrt'],ok:1,good:'Stimmt. Springen darf nur eine einzige Figur. Die lernst du gleich kennen!',bad:'Leider nein. Turm, Läufer und Dame können nicht über andere Figuren springen.'}]},
 {id:'dame',name:'Dame und König',sub:'Die Stärkste und der Wichtigste',steps:[
  {info:1,fen:'8/8/8/8/3Q4/8/8/8 w',dots:'d4',title:'Die Dame kann fast alles',text:'Sie zieht gerade <b>und</b> schräg, so weit sie will. Turm und Läufer in einem! Damit ist sie deine stärkste Figur.'},
  {move:1,q:'Schlag den Turm mit deiner Dame.',fen:'8/8/8/7r/8/8/8/3Q4 w',ok:['d1h5'],good:'Zack! Schräg über das halbe Brett.',bad:'Der Turm steht woanders. Schau die Schräge entlang.'},
  {info:1,fen:'8/8/8/8/3K4/8/8/8 w',dots:'d4',title:'Der König macht kleine Schritte',text:'Jede Richtung, aber immer nur <b>ein Feld</b>. Er darf nie auf ein Feld ziehen, auf dem er geschlagen werden könnte.'},
  {squares:1,q:'Tipp <b>alle</b> Felder an, auf die der König darf. Achtung, der Turm bewacht eine ganze Reihe!',fen:'1r6/8/8/8/8/8/8/K7 w',from:'a1',good:'Genau, nur a2. Die Felder b1 und b2 bewacht der Turm.',badSq:'Dort würde der Turm deinen König schlagen. Verboten!'}]},
 {id:'springer',name:'Der Springer',sub:'Die Figur, die hüpft',steps:[
  {info:1,fen:'8/8/8/3N4/8/8/8/8 w',dots:'d5',title:'Er springt im L',text:'<b>Zwei Felder gerade, dann eins zur Seite.</b> Er landet immer auf der anderen Feldfarbe. Das braucht etwas Übung, und das ist normal.'},
  {squares:1,q:'Tipp <b>alle</b> Felder an, auf die der Springer darf.',fen:'8/8/8/8/8/8/8/1N6 w',from:'b1',good:'Alle gefunden!',badSq:'Dahin kommt er nicht. Zwei gerade, eins zur Seite!'},
  {move:1,q:'Rundherum eingesperrt? Kein Problem! Schlag den schwarzen Bauern.',fen:'8/8/8/3p4/1PPP4/1PNP4/1PPP4/8 w',ok:['c3d5'],good:'Hopp! Der Springer darf als Einziger über andere Figuren springen.',bad:'Dorthin darf er springen, aber der Bauer steht woanders.'}]},
 {id:'bauer',name:'Der Bauer',sub:'Klein, aber mit großem Traum',steps:[
  {info:1,fen:'8/8/8/8/8/4P3/2P5/8 w',dots:'c2',title:'Immer nur vorwärts',text:'Ein Bauer geht <b>ein</b> Feld nach vorne. Nur von seinem Startfeld aus darf er auch <b>zwei</b>. Zurück geht er nie.'},
  {info:1,fen:'8/8/8/2ppp3/3P4/8/8/8 w',dots:'d4',title:'Schlagen geht schräg',text:'Der Bauer schlägt anders, als er zieht: nur <b>ein Feld schräg nach vorne</b>. Steht etwas direkt vor ihm, steckt er fest.'},
  {move:1,q:'Welchen Bauern kannst du schlagen?',fen:'8/8/8/3pp3/3P4/8/8/8 w',ok:['d4e5'],good:'Richtig, schräg nach vorne.',bad:'Such den Bauern schräg vor dir.'},
  {move:1,q:'Der große Traum: Bring den Bauern <b>ganz ans andere Ende</b>!',fen:'8/3P4/8/8/8/8/8/8 w',ok:['d7d8Q'],good:'Er verwandelt sich! Meistens nimmt man eine <b>neue Dame</b>. Turm, Läufer oder Springer gehen auch.'}]},
 {id:'wert',name:'Wer ist wie viel wert?',sub:'Clever schlagen',steps:[
  {info:1,fen:'8/8/8/1P1N1B2/3R1Q2/8/8/8 w',title:'Merk dir diese Werte',text:'Bauer <b>1</b> · Springer <b>3</b> · Läufer <b>3</b> · Turm <b>5</b> · Dame <b>9</b>. Der König ist unbezahlbar. Die Zahlen helfen dir nur beim Tauschen, Punkte gibt es dafür nicht.'},
  {move:1,q:'Dein Turm kann zwei Figuren schlagen. Welche ist <b>mehr wert</b>?',fen:'3q4/8/8/8/p2R4/8/8/8 w',ok:['d4d8'],good:'Klar, die Dame! 9 ist viel mehr als 1.',bad:'Es gibt etwas Besseres zu holen. Vergleiche die Werte.'},
  {move:1,q:'Vorsicht, Falle! Eine der beiden Figuren wird <b>beschützt</b>. Welche holst du dir?',fen:'8/2p5/3n4/8/8/8/3Q3r/8 w',ok:['d2h2'],good:'Sehr gut! Der Turm stand ganz ungeschützt.',badMap:{d2d6:'Autsch: Der Bauer auf c7 beschützt den Springer und schlägt danach deine Dame. 9 gegen 3 ist ein schlechter Tausch.'},bad:'Du kannst hier etwas gewinnen. Schau dir beide schwarzen Figuren an.'},
  {choice:1,q:'Du gibst einen Springer her und bekommst dafür einen Turm. Guter Tausch?',opts:['Ja','Nein'],ok:0,good:'Ja! 3 hergeben und 5 bekommen lohnt sich.',bad:'Doch: Der Springer ist 3 wert, der Turm 5.'}]},
 {id:'schach',name:'Schach!',sub:'Der König wird angegriffen',steps:[
  {info:1,fen:'4r2k/8/8/8/8/8/8/4K3 w',title:'„Schach“ heißt: Achtung, König!',text:'Der Turm könnte deinen König schlagen. Darauf <b>musst</b> du sofort reagieren. Dafür gibt es drei Wege: <b>weglaufen</b>, den Angreifer <b>schlagen</b> oder etwas <b>dazwischenstellen</b>.'},
  {move:1,q:'Weg 1: Lauf mit dem König weg.',fen:'4r2k/8/8/8/8/8/8/4K3 w',ok:'alle',good:'In Sicherheit!'},
  {move:1,q:'Weg 2: Schlag den Angreifer!',fen:'4r2k/8/8/8/B7/8/8/4K3 w',ok:['a4e8'],good:'Problem gelöst, und einen Turm gewonnen.',bad:'Das rettet den König auch. Aber schau, dein Läufer kann den Turm sogar schlagen!'},
  {move:1,q:'Weg 3: Stell den Läufer dazwischen.',fen:'4r2k/8/8/8/8/3B4/8/4K3 w',ok:['d3e4','d3e2'],good:'Genau. Der Läufer schirmt den König ab.',bad:'Weglaufen geht auch, aber nimm diesmal den Läufer als Schutzschild.'}]},
 {id:'matt',name:'Schachmatt',sub:'So gewinnst du',steps:[
  {info:1,fen:'4R1k1/5ppp/8/8/8/8/8/6K1 b',title:'Kein Ausweg = Matt',text:'Schwarz steht im Schach. Weglaufen? Die eigenen Bauern versperren den Weg. Schlagen oder dazwischenstellen geht auch nicht. <b>Schachmatt, Weiß gewinnt!</b>'},
  {move:1,q:'Jetzt du: Setz <b>in einem Zug matt</b>.',fen:'6k1/5ppp/8/8/8/8/8/R5K1 w',ok:'matt',good:'Schachmatt! Dieser Trick heißt Grundreihenmatt und klappt erstaunlich oft.',bad:'Noch kein Matt. Der König sitzt hinter seinen Bauern fest. Wie greifst du ihn von der Seite an?'},
  {move:1,q:'Zwei Türme sind ein tolles Team. Matt in einem Zug!',fen:'3k4/7R/8/8/8/8/8/K5R1 w',ok:'matt',good:'Perfekt! Ein Turm bewacht die vorletzte Reihe, der andere gibt Schach.',bad:'Noch kein Matt. Ein Turm bewacht schon die vorletzte Reihe. Lass ihn stehen und nimm den anderen.'},
  {move:1,q:'Dame und König zusammen: Matt in einem Zug!',fen:'7k/8/5K2/8/8/8/6Q1/8 w',ok:'matt',good:'Ja! Der König beschützt die Dame, darum darf Schwarz sie nicht schlagen.',bad:'Noch kein Matt. Stell die Dame ganz nah an den König, dorthin, wo dein König sie beschützt.'},
  {info:1,fen:'7k/5Q2/6K1/8/8/8/8/8 b',title:'Vorsicht, Patt!',text:'Schwarz ist am Zug, steht <b>nicht</b> im Schach, kann aber nirgendwohin. Das heißt <b>Patt</b> und ist <b>unentschieden</b>. Lass dem Gegner also immer einen Zug, solange du nicht matt setzt.'}]},
 {id:'besonders',name:'Besondere Züge',sub:'Rochade und en passant',steps:[
  {info:1,fen:'4k3/8/8/8/8/8/5PPP/4K2R w K',dots:'e1',title:'Die Rochade',text:'Einmal pro Spiel dürfen König und Turm zusammen ziehen: Der König geht <b>zwei Felder</b> zum Turm, der Turm springt über ihn. So steht dein König sicher in der Ecke.'},
  {move:1,q:'Rochiere! Zieh den <b>König zwei Felder</b> nach rechts.',fen:'4k3/8/8/8/8/8/5PPP/4K2R w K',ok:['e1g1'],good:'Dein König ist jetzt schön eingemauert.',bad:'Für die Rochade nimmst du den König und ziehst ihn zwei Felder nach rechts.'},
  {info:1,fen:'4k3/8/8/8/8/8/5PPP/4K2R w K',hl:['e1','f1','g1','h1'],title:'Wann ist sie erlaubt?',text:'König und Turm haben sich <b>noch nie bewegt</b>, dazwischen ist <b>alles frei</b>, und der König steht nicht im Schach und zieht auch nicht durch ein angegriffenes Feld.'},
  {move:1,q:'Der seltenste Zug heißt <b>en passant</b>. Der schwarze Bauer ist gerade zwei Felder vorgerückt, direkt neben deinen. Du darfst ihn schlagen, als wäre er nur eins gegangen!',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6',ok:['e5d6'],good:'Verrückt, oder? Das geht nur sofort im nächsten Zug. Wenn du es wieder vergisst: Ich erinnere dich mit den Punkten.',bad:'Zieh deinen Bauern schräg auf das Feld, das der schwarze übersprungen hat.'}]},
 {id:'tipps',name:'Guter Start',sub:'Drei goldene Regeln',steps:[
  {info:1,fen:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq',title:'Drei goldene Regeln',text:'<b>1.</b> Stell einen Bauern in die <b>Mitte</b>.<br><b>2.</b> Hol <b>Springer und Läufer</b> heraus.<br><b>3.</b> Bring den König mit der <b>Rochade</b> in Sicherheit.'},
  {move:1,q:'Regel 1: Stell einen Bauern mitten ins Brett.',fen:S.START,ok:['e2e4','d2d4'],good:'Gut! Von der Mitte aus kontrollierst du das Brett.',bad:'Geht, aber ein Bauer vor König oder Dame, zwei Felder vor, bringt mehr.'},
  {move:1,q:'Regel 2: Hol einen Springer heraus, Richtung Mitte.',fen:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq',ok:['g1f3','b1c3'],good:'Sehr schön! Dort steht er aktiv.',bad:'Fast. Nimm einen Springer und stell ihn näher zur Mitte, nicht an den Rand.'},
  {choice:1,q:'Was fragst du dich <b>vor jedem Zug</b>?',opts:['Kann mir der Gegner danach etwas schlagen?','Welche Figur sieht am schönsten aus?'],ok:0,good:'Genau. Diese eine Frage macht dich sofort viel besser!',bad:'Schön sind sie alle. Wichtiger ist, dass keine verloren geht.'}]}
];
// Aufgaben auf dem Brett: Figur antippen, dann Zielfeld
let L=null;                       // Zustand der laufenden Aufgabe
const kinds={
  move:{hint:'Tipp auf eine deiner Figuren!',
    html:s=>board(S.parse(s.fen),{live:1,hl:s.hl&&N(...s.hl)}),
    start:s=>{L={s:S.parse(s.fen),sel:null}},
    click(e,s,{box,say,solve}){
      const q=e.target.closest('[data-sq]');if(!q||L.wait)return;
      const i=+q.dataset.sq, st=L.s, show=o=>{box.querySelector('.brett').outerHTML=board(st,{live:1,hl:s.hl&&N(...s.hl),...o})};
      const dots=f=>S.legal(st).filter(m=>m.f===f).map(m=>m.t);
      if(S.col(st.b[i])===st.w){L.sel=L.sel===i?null:i;show(L.sel===null?{}:{sel:i,dots:dots(i)});return}
      if(L.sel===null){say(false,st.b[i]==='.'?'Das Feld ist leer. Tipp zuerst auf eine deiner weißen Figuren.':'Das ist eine Figur des Gegners. Du spielst Weiß.');return}
      const f=L.sel, m=S.legal(st).find(x=>x.f===f&&x.t===i);
      if(!m){shake(at(box,i));say(false,noTxt(st,f,i));return}
      const id=S.id(m), n=S.make(st,m), ok=s.ok==='alle'||(s.ok==='matt'?S.status(n)==='matt':s.ok.includes(id));
      L.sel=null;
      box.querySelector('.brett').outerHTML=board(n,{live:1,last:[m.f,m.t]});slide(box,m,st);
      if(ok){solve(s.good);const c=at(box,m.t);L.wait=true;setTimeout(()=>confetti(c),calm.matches?0:430);return}
      say(false,s.badMap?.[id]||s.bad);
      L.wait=true;const me=L;setTimeout(()=>{if(L!==me||!box.isConnected)return;me.wait=false;if(box.querySelector('.solved'))return;show({});slide(box,{f:m.t,t:m.f},{...n,b:n.b.map((p,k)=>k===m.f?'.':p)})},calm.matches?600:1300);   // Zug zurücknehmen
    }},
  squares:{hint:'Tipp auf die Felder!',
    html:s=>board(S.parse(s.fen),{live:1,sel:S.sq(s.from)}),
    start:s=>{const st=S.parse(s.fen);L={todo:S.legal(st).filter(m=>m.f===S.sq(s.from)).map(m=>m.t)}},
    click(e,s,{say,solve}){
      const q=e.target.closest('[data-sq]');if(!q||q.classList.contains('found')||q.classList.contains('sel'))return;
      const i=+q.dataset.sq;
      if(!L.todo.includes(i)){shake(q);say(false,s.badSq);return}
      L.todo=L.todo.filter(x=>x!==i);q.classList.add('found');confetti(q);
      if(L.todo.length)say(true,`Richtig! ${L.todo.length===1?'Eins fehlt':`${L.todo.length} fehlen`} noch.`,true);else solve(s.good);
    }}
};
function view(s){
  if(!s.fen)return '';
  const st=S.parse(s.fen);
  return board(st,{hl:s.hl&&N(...s.hl),sel:s.dots&&S.sq(s.dots),dots:s.dots&&S.legal(st).filter(m=>m.f===S.sq(s.dots)).map(m=>m.t)});
}

/* ---------- Spickzettel ---------- */
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Schach</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Den gegnerischen König so angreifen, dass er nicht mehr entkommt: Schachmatt.</p>
    <h3>Die Figuren</h3><div class="p-list">${['P','N','B','R','Q','K'].map(p=>`<div>${piece(p)}<p>${HOW[p]}${p==='K'?'':` <b>Wert ${{P:1,N:3,B:3,R:5,Q:9}[p]}</b>`}</p></div>`).join('')}</div>
    <h3>Schach</h3><p>Dein König wird angegriffen. Du musst sofort weglaufen, den Angreifer schlagen oder etwas dazwischenstellen.</p>
    <h3>Rochade</h3><p>König zwei Felder Richtung Turm, der Turm springt über ihn. Nur wenn beide noch nie gezogen haben, dazwischen alles frei ist und der König weder im Schach steht noch durch ein angegriffenes Feld zieht.</p>
    <h3>Umwandlung</h3><p>Kommt ein Bauer ganz hinten an, wird er zu Dame, Turm, Läufer oder Springer.</p>
    <h3>En passant</h3><p>Zieht ein Bauer zwei Felder vor und landet direkt neben deinem Bauern, darfst du ihn sofort im nächsten Zug schlagen, als wäre er nur eins gegangen.</p>
    <h3>Unentschieden</h3><p>Patt (kein Zug möglich, aber kein Schach), dreimal dieselbe Stellung, 50 Züge ohne Schlagen und ohne Bauernzug, oder zu wenige Figuren zum Mattsetzen.</p>
    <h3>Gut zu wissen</h3><p>In echten Partien gilt oft „berührt, geführt“: Wer eine Figur anfasst, muss sie auch ziehen.</p>`);
}

/* ---------- Elo: Spielstärke als Zahl ----------
   Grundformel: neue Zahl = alte Zahl + K × (Ergebnis − Erwartung). Die Erwartung (0 bis 1) kommt aus dem Unterschied der beiden Zahlen.
   Gespeichert in D.partie.elo = {r: Zahl, n: Partien, last: [{level, erg, d: Änderung}, …]}. Zählt nur im normalen Spiel. */
const ELO_START=800, ELO_COMP={leicht:500,mittel:1000,schwer:1500};         // Stärke der Stufen: von uns geschätzt, nicht offiziell gemessen
const erwartet=(ich,er)=>1/(1+10**((er-ich)/400));
const eloPlus=(ich,er,erg,k)=>Math.round(k*(erg-erwartet(ich,er)));         // erg: 1 gewonnen, 0.5 unentschieden, 0 verloren
const botElo=()=>Math.min(elo().r,S.ELO_MAX);                               // der mitwachsende Computer ist immer so stark wie du
const elo=()=>D.partie.elo||{r:ELO_START,n:0,last:[]};
const eloK=n=>n<30?40:20;                                                   // am Anfang große Schritte, damit die Zahl schnell zu dir passt
const mitZeichen=d=>d>0?'+'+d:d<0?'−'+-d:'±0';
function eloZaehlen(P,erg){                                                 // wird von zaehle() in lernen.js aufgerufen
  const e=elo(), r=Math.max(100,e.r+eloPlus(e.r,ELO_COMP[P.level]||P.bot,(erg+1)/2,eloK(e.n)));
  P.elo={r,n:e.n+1,last:[{level:P.level,erg,d:r-e.r,...(P.level==='elo'&&{bot:P.bot})},...e.last].slice(0,5)};
}
const eloZeile=()=>`<a class="card el-link" href="#schach/elo"><span class="g-txt"><b>Deine Elo: ${elo().r}</b><span>${elo().n?'Ansehen und selbst rechnen':'Startwert. Was ist das?'}</span></span><span class="go" aria-hidden="true">→</span></a>`;
const eloEnde=()=>`<p class="st-erg">Deine Elo: <b>${elo().r}</b> (${mitZeichen(elo().last[0].d)})</p>`;
function eloSeite(){
  const e=elo();
  main.innerHTML=`<div class="hero-d"><h2>Elo</h2><p>Eine Zahl für deine Spielstärke. Je höher, desto stärker.</p></div>
    <div class="card el-card"><h3>Deine Elo hier in der App</h3><p class="el-big">${e.r}</p>
      ${e.n?`<p>Aus ${e.n===1?'1 Partie':`${e.n} Partien`} im normalen Spiel.</p><ul class="el-list">${e.last.map(x=>`<li><span>${x.erg>0?'Gewonnen':x.erg?'Verloren':'Unentschieden'} gegen ${LEVEL_NAME[x.level]}${x.bot?` (${x.bot})`:''}</span><b>${mitZeichen(x.d)}</b></li>`).join('')}</ul>`
        :`<p>Das ist der Startwert. Nach jeder Partie im normalen Spiel ändert er sich. Das Übungsspiel zählt nicht mit.</p><a class="btn wide" href="#schach/stufen">Spielen</a>`}
      <p class="hint">Der Computer zählt als ${LEVELS.map(([v,n])=>`${n} ${ELO_COMP[v]}`).join(', ')}. „Mitwachsend“ hat immer deine Zahl, höchstens ${S.ELO_MAX}. Das ist geschätzt, deine Zahl ist deshalb keine offizielle Elo.</p></div>
    <div class="card el-card"><h3>Elo-Rechner</h3><p>Für echte Partien, zum Beispiel gegen Freunde.</p>
      <label class="set-row"><span>Deine Elo</span><input class="el-in" id="eIch" type="number" inputmode="numeric" min="100" max="3500" value="${e.r}"></label>
      <label class="set-row"><span>Elo des Gegners</span><input class="el-in" id="eEr" type="number" inputmode="numeric" min="100" max="3500" value="1000"></label>
      <label class="set-row"><span>Ergebnis</span><select id="eErg"><option value="1">Gewonnen</option><option value="0.5">Unentschieden</option><option value="0">Verloren</option></select></label>
      <label class="set-row"><span>Schrittgröße (K)<small>wie stark eine Partie zählt</small></span><select id="eK"><option value="40">40 (neu)</option><option value="20">20 (normal)</option><option value="10">10 (Profi)</option></select></label>
      <div class="el-out" id="eOut" aria-live="polite"></div></div>
    <div class="card el-card"><h3>So funktioniert’s</h3><p>Gewinnst du gegen jemand Stärkeren, bekommst du viele Punkte. Gegen jemand Schwächeren nur wenige, denn das hat man erwartet. Verlierst du, ist es umgekehrt.</p>
      <p>Benannt ist die Zahl nach ihrem Erfinder Arpad Elo. Im Verein gibt es in Deutschland zusätzlich die DWZ, sie wird etwas anders berechnet.</p></div>`;
  const zahl=id=>{const v=$(id).valueAsNumber;return v>=100&&v<=3500?Math.round(v):null};
  const rechnen=()=>{
    const ich=zahl('eIch'), er=zahl('eEr');
    if(ich===null||er===null){$('eOut').innerHTML='<p>Gib beide Zahlen ein, jeweils zwischen 100 und 3500.</p>';return}
    const d=eloPlus(ich,er,+$('eErg').value,+$('eK').value), p=Math.round(erwartet(ich,er)*100);
    $('eOut').innerHTML=`<p>Neue Elo</p><p class="el-big">${ich+d} <small>${mitZeichen(d)}</small></p><p class="hint">Erwartet: etwa ${p===1?'1 Punkt':`${p} Punkte`} aus 100 solchen Partien (Sieg 1, Unentschieden ½).</p>`;
  };
  for(const id of ['eIch','eEr'])$(id).oninput=rechnen;
  for(const id of ['eErg','eK'])$(id).onchange=rechnen;
  $('eK').value=eloK(e.n);rechnen();rise(main.children);
}

/* ---------- Rückblick: Was waren in der letzten Partie die teuersten Züge? (#schach/rueckblick) ----------
   D.letzte = {moves, me, erg, funde}. Erst werden alle eigenen Züge kurz geprüft, dann die auffälligen genauer.
   funde = höchstens 3 Züge: {i: Nummer in moves, best, v, w, reply} (siehe urteil in schach-regeln.js) */
const FEHLER=130, deckel=v=>Math.max(-1000,Math.min(1000,v));               // ab 1,3 Bauern zählt es; wer eh haushoch gewinnt oder verliert, wird nicht belehrt
const verlust=f=>Math.max(deckel(f.v)-deckel(f.w),f.v>90000&&f.w<90000?200:0);   // ein verpasstes Matt zählt immer
const merken=(g,erg)=>{if(g&&g.moves.length>1)D.letzte={moves:[...g.moves],me:g.me,erg}};
const rueckZeile=()=>D.letzte?'<a class="card el-link" href="#schach/rueckblick"><span class="g-txt"><b>Rückblick</b><span>Karlo zeigt dir, was in deiner letzten Partie besser gegangen wäre</span></span><span class="go" aria-hidden="true">→</span></a>':'';
function rueckblick(){
  const L=D.letzte;let alive=true, nr=0, lauf=0;
  if(!L){main.innerHTML='<div class="hero-d"><h2>Rückblick</h2><p>Spiel erst eine Partie zu Ende. Danach schaut Karlo sie mit dir an.</p><a class="btn wide" href="#schach/stufen">Spielen</a></div>';return}
  const me=L.me==='w'?1:-1, st=[S.parse(S.START)], keys=[S.key(st[0])];
  for(const id of L.moves){const m=S.find(st[st.length-1],id);if(!m)break;st.push(S.make(st[st.length-1],m));keys.push(S.key(st[st.length-1]))}
  const meine=[...Array(st.length-1).keys()].filter(i=>st[i].w===me);
  const pruefe=(i,ms)=>denken('Schach','urteil',st[i],L.moves[i],{ms,seen:keys.slice(0,i+1)}).then(u=>({i,...u}));

  async function suchen(){
    main.innerHTML=`<div class="talk lead">${karlo('think')}<div class="bubble"><b>Ich schaue mir deine Partie an …</b><p id="rbTxt">Das dauert ein paar Sekunden.</p><span class="bar"><i></i></span></div></div>`;
    const bar=x=>main.querySelector('.bar i').style.transform=`scaleX(${x})`, alle=[];
    for(const i of meine){
      alle.push(await pruefe(i,140));if(!alive)return;
      $('rbTxt').textContent=`Zug ${alle.length} von ${meine.length}`;bar(alle.length/meine.length*.8);
    }
    const top=alle.filter(f=>verlust(f)>=FEHLER*.6).sort((a,b)=>verlust(b)-verlust(a)).slice(0,6), genau=[];
    for(const f of top){genau.push(await pruefe(f.i,700));if(!alive)return;bar(.8+genau.length/top.length*.2)}
    L.funde=genau.filter(f=>f.best!==L.moves[f.i]&&verlust(f)>=FEHLER).sort((a,b)=>verlust(b)-verlust(a)).slice(0,3).sort((a,b)=>a.i-b.i);
    save();zeigen();
  }

  // Was war daran schlecht?
  function warum(f){
    const s=st[f.i], n=st[f.i+1], r=f.reply&&S.find(n,f.reply), hit=r&&(r.ep?'p':n.b[r.t]), b=S.find(s,f.best);
    if(f.v>90000&&f.w<90000)return S.status(S.make(s,b))==='matt'?'Hier hättest du sofort matt setzen können!':'Hier hättest du ein Matt erzwingen können.';
    if(f.w<-90000)return r&&S.status(S.make(n,r))==='matt'?'Danach konnte dich der Computer sofort matt setzen.':'Danach konnte der Computer ein Matt erzwingen.';
    const m=S.find(s,L.moves[f.i]), nahm=m.ep?'p':s.b[m.t];                // hast du mit dem Zug selbst etwas geschlagen?
    if(r&&hit!=='.')return `${nahm==='.'?'Danach':`Du hast zwar ${art(nahm,true)} geschlagen, aber danach`} konnte der Computer ${dein(hit,true)} auf ${S.nm(r.t)} schlagen.`;
    if(r&&r.pr)return 'Danach konnte der Computer einen Bauern in eine Dame verwandeln.';
    const o=b.ep?'p':s.b[b.t];
    return o!=='.'?`Du hättest ${art(o,true)} auf ${S.nm(b.t)} schlagen können.`:'Danach stand der Computer deutlich besser.';
  }
  const preis=f=>{const v=verlust(f);return Math.abs(f.v)>90000||Math.abs(f.w)>90000?'':`Das hat ungefähr so viel gekostet wie ${v<220?'ein Bauer':v<420?'ein Springer':v<750?'ein Turm':'eine Dame'}.`};

  function zeigen(){
    const F=L.funde, ende='<a class="btn wide" href="#schach/stufen">Nächste Partie</a><a class="btn ghost wide" href="#schach">Zur Übersicht</a>';
    if(!F.length){
      main.innerHTML=`<div class="card l-card end"><div class="big">${karlo('cheer')}</div><h2>Keine groben Fehler!</h2><p>Ich habe alle ${meine.length} Züge von dir geprüft und nichts gefunden, was richtig teuer war.${L.erg<0?' Oft entscheiden dann viele kleine Dinge.':''}</p></div>${ende}`;
      rise(main.children);hop(main.querySelector('.karlo'));return;
    }
    const f=F[nr], s=st[f.i], m=S.find(s,L.moves[f.i]), b=S.find(s,f.best), flip=me<0, letzter=nr===F.length-1;
    main.innerHTML=`<div class="l-head rb-kopf"><b>Rückblick: ${F.length===1?'der teuerste Zug':`Stelle ${nr+1} von ${F.length}`}</b><span class="rb-zug">Zug ${(f.i>>1)+1}</span></div>
      <div class="rb-brett"></div>
      <div class="rb-wahl"><button type="button" class="btn ghost" data-rb="dein">Dein Zug</button><button type="button" class="btn ghost" data-rb="besser">Besser</button></div>
      <div class="talk coach rb-coach"><span class="buddy">${karlo('think')}</span><div class="bubble" aria-live="polite"></div></div>
      ${letzter?ende:'<button type="button" class="btn wide" data-rb="weiter">Weiter</button>'}`;
    const brett=main.querySelector('.rb-brett'), blase=main.querySelector('.bubble');
    const male=(x,o)=>{brett.innerHTML=board(x,{flip,...o})};
    const warte=(fn,ms)=>{const l=lauf;setTimeout(()=>{if(alive&&l===lauf)fn()},ms)};
    // Stellung vorher zeigen, dann den Zug vorspielen; bei „Dein Zug“ auch die Antwort des Computers
    function spiel(was){
      lauf++;
      const z=was==='dein'?m:b, n=S.make(s,z), feld=was==='dein'?'last':'tip';
      main.querySelectorAll('.rb-wahl .btn').forEach(x=>{const an=x.dataset.rb===was;x.classList.toggle('an',an);x.setAttribute('aria-pressed',an)});
      blase.innerHTML=was==='dein'?`<b>${wohin(s,m)}</b><p>${warum(f)} ${preis(f)}</p>`:`<b>${wohin(s,b)}</b><p>${grund(s,b,f.i<12)}</p>`;
      mood(main.querySelector('.rb-coach'),was==='dein'?'think':'cheer');
      male(s,{[feld]:[z.f,z.t]});
      warte(()=>{male(n,{[feld]:[z.f,z.t]});slide(brett,z,s);
        const r=was==='dein'&&f.reply&&S.find(n,f.reply);
        if(r)warte(()=>{male(S.make(n,r),{last:[r.f,r.t]});slide(brett,r,n)},1500);
      },900);
    }
    main.onclick=e=>{
      const a=e.target.closest('[data-rb]')?.dataset.rb;
      if(a==='weiter'){lauf++;nr++;zeigen();scrollTo(0,0)}else if(a)spiel(a);
    };
    spiel('dein');rise([main.firstElementChild,brett]);
  }
  L.funde?zeigen():suchen();
  return ()=>{alive=false;main.onclick=null};
}

/* ---------- Übungsspiel ---------- */
function game(P){                                     // P: siehe Kopf von lernen.js
  let g=P.game, s, seen, last, sel=null, tip=null, note='', timer=null, alive=true, over=false, lastHead='';
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const me=()=>g.me==='w'?1:-1, mine=()=>!over&&s.w===me();
  // Gespeichert werden nur die Züge – die Stellung wird daraus nachgespielt
  function replay(){
    s=S.parse(S.START);seen=[S.key(s)];last=null;
    for(const id of g.moves){last=S.find(s,id);s=S.make(s,last);seen.push(S.key(s))}
  }
  function start(){
    clearTimeout(timer);
    g=P.game={moves:[],me:P.me==='z'?Math.random()<.5?'w':'b':P.me};if(P.level==='elo')P.bot=botElo();save();over=false;sel=tip=null;lastHead='';replay();
    note=g.me==='w'?'Du spielst Weiß und fängst an.':'Du spielst Schwarz. Der Computer fängt an.';
    if(P.level==='elo')note+=` Er spielt mit Elo ${P.bot}.`;
    draw();main.querySelectorAll('.brett .fig').forEach((el,i)=>anim(el,[{transform:'translateY(-60px) scale(.6)',opacity:0},{transform:'translateY(0) scale(1.15,.85)',opacity:1,offset:.7},{}],460,i*14));step(700);
  }

  function coach(){
    if(!mine())return ['Der Computer überlegt …','Schau dir das Brett in Ruhe an. Was könnte er vorhaben?'];
    if(sel!==null){
      const p=s.b[sel], n=S.legal(s).some(m=>m.f===sel);
      return [PNAME[S.up(p)],HOW[S.up(p)]+(n?'':' <b>Gerade kann diese Figur nicht ziehen.</b>')];
    }
    if(S.inCheck(s))return ['Schach! Dein König ist in Gefahr','Lauf weg, schlag den Angreifer oder stell etwas dazwischen.'];
    const h=S.hanging(s,me())[0], free=S.hanging(s,-me())[0];
    if(h!==undefined)return ['Pass auf!',`${cap(dein(s.b[h]))} auf ${S.nm(h)} ist in Gefahr. Zieh ${S.up(s.b[h])==='Q'?'sie':'ihn'} weg oder beschütze ${S.up(s.b[h])==='Q'?'sie':'ihn'}.${free!==undefined?' Oder schlag selbst zu!':''}`];
    if(free!==undefined)return ['Schau genau hin!','Du kannst gerade etwas Gutes schlagen. Findest du es?'];
    const n=g.moves.length;
    return ['Du bist dran',n<2?'Tipp auf eine Figur, dann siehst du, wohin sie darf. Gut zum Start: ein Bauer in die Mitte.':n<12?'Hol deine Springer und Läufer heraus und denk an die Rochade.':'Kann der Gegner nach deinem Zug etwas schlagen? Prüf das vor jedem Zug.'];
  }
  function draw(m,before){
    const my=mine(), [head,txt]=coach(), warn=my&&P.help&&sel===null?S.hanging(s,me()).slice(0,1):[];
    main.innerHTML=`<div class="g-top"><div class="opp">${robo(!my&&!over,false,roboCol(P))}<span class="lost">${lost(s,me())}</span></div>${toolsHtml}</div>
      ${board(s,{live:1,flip:me()<0,sel,dots:sel===null?[]:S.legal(s).filter(x=>x.f===sel).map(x=>x.t),last:last&&[last.f,last.t],warn,tip:tip&&[tip.m.f,tip.m.t]})}
      <div class="lost mine">${lost(s,-me())}</div>
      ${coachHtml({real:P.real&&P.level,mine:my,tip:tip?.txt,note,head:P.help||!my||S.inCheck(s)?head:'Du bist dran',txt:P.help||!my?txt:''})}
      ${P.real?'':`<div class="acts"><button type="button" class="btn ghost" data-act="tip" ${my?'':'disabled'}>💡 Tipp</button><button type="button" class="btn ghost" data-act="undo" ${my&&g.moves.length>1?'':'disabled'}>↩ Zug zurück</button></div>`}`;
    if(m)slide(main,m,before);
    if(head!==lastHead){pop(main.querySelector('.bubble'));lastHead=head}
    if(tip)hopSmall(main.querySelector('.karlo'),true);
  }

  function move(m){
    const b=s, his=s.w!==me(), p=s.b[m.f], hit=m.ep?'p':s.b[m.t];
    g.moves.push(S.id(m));s=S.make(s,m);seen.push(S.key(s));last=m;sel=tip=null;save();
    note=his?`Computer: ${m.ca?'Rochade':`${PNAME[S.up(p)]} nach ${S.nm(m.t)}${hit==='.'?'':`, schlägt ${dein(hit,true)}`}`}`:'';
    const end=S.status(s,seen);
    if(end)over=true;
    draw(m,b);
    if(!his&&hit!=='.'&&!end)setTimeout(()=>alive&&at(main,m.t)&&confetti(at(main,m.t)),calm.matches?0:420);
    if(end){const erg=end!=='matt'?0:his?-1:1;if(!P.real)merken(g,erg);zaehle(P,erg);later(()=>finish(end),calm.matches?300:1700);return}
    step();
  }
  function step(extra=0){if(!over&&s.w!==me()){
    const bei=s, zug=denken('Schach','computer',s,P.level==='elo'?P.bot:P.level,seen);   // rechnet schon während der Pause
    later(async()=>{const m=await zug;if(alive&&s===bei)move(m)},900+extra);
  }}

  function finish(end){
    const won=end==='matt'&&s.w!==me(), lostIt=end==='matt'&&!won;
    endScreen('schach',{...(won?{pics:karlo('cheer')+robo(false,true,roboCol(P)),title:'Schachmatt! Du gewinnst!',text:'Der König des Computers kommt nicht mehr weg. Fantastisch!',win:true}
      :lostIt?{pics:karlo('sad')+robo(),title:'Schachmatt',text:'Diesmal hat der Computer deinen König erwischt. Aus jeder verlorenen Partie lernt man etwas.',hint:'Tipp: Frag dich vor jedem Zug, was der Gegner danach schlagen oder angreifen kann.'}
      :{pics:karlo('happy')+robo(),title:'Unentschieden!',text:{patt:'Das ist ein Patt: kein Zug mehr möglich, aber auch kein Schach.',wiederholung:'Dreimal dieselbe Stellung, das zählt als Unentschieden.',fuenfzig:'50 Züge lang wurde nichts geschlagen und kein Bauer bewegt.',material:'Mit so wenigen Figuren kann niemand mehr matt setzen.'}[end]}),...(P.level==='elo'&&{hint:`Beim nächsten Mal spielt der Computer mit Elo ${botElo()}.${elo().r>S.ELO_MAX?' Stärker kann er nicht werden.':''}`}),extra:(P.real?eloEnde():'')+'<a class="btn ghost wide" href="#schach/rueckblick">Rückblick: Was ging besser?</a>'},P);
  }

  // Tipp: guten Zug suchen und in einfachen Worten begründen
  async function showTip(){
    const bei=s, m=await denken('Schach','best',s,{ms:500,seen});if(!alive||s!==bei)return;
    tip={m,txt:`${wohin(s,m)}. ${grund(s,m,g.moves.length<12)}`};sel=null;draw();
  }
  function undo(){                                                  // eigenen und Computer-Zug zurücknehmen
    g.moves.splice(-2);save();replay();sel=tip=null;note='Zug zurückgenommen. Probier etwas anderes!';draw();
  }
  function promote(f,t){
    umwandeln(me(),pr=>{const m=mine()&&S.legal(s).find(m=>m.f===f&&m.t===t&&m.pr===pr);if(m)move(m)});      // „m“ fehlt beim versehentlichen Doppeltipp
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
    if(a==='tip')return showTip();
    if(a==='undo')return g.moves.length>1&&undo();
    if(!q)return;
    const i=+q.dataset.sq;
    if(S.col(s.b[i])===me()){sel=sel===i?null:i;draw();if(sel!==null)anim(at(main,i).querySelector('.fig'),[{transform:'none'},{transform:'translateY(-8px) scale(1.12)',offset:.4},{}],320);return}
    if(sel===null)return coachNo(s.b[i]==='.'?'Tipp zuerst auf eine deiner Figuren.':'Das ist eine Figur des Computers. Tipp zuerst auf eine von deinen.');
    const l=S.legal(s).filter(m=>m.f===sel&&m.t===i);
    if(!l.length){shake(q);return coachNo(noTxt(s,sel,i))}
    if(l[0].pr)return promote(sel,i);
    move(l[0]);
  };
  if(g){replay();note='Weiter geht’s, wo du aufgehört hast.';draw();step(700)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

/* ---------- Zu zweit an einem Handy (Rahmen: zuzweit.js) ---------- */
const zuzweit=zuZweit({id:'schach',D,farben:true,start:'Du fängst an. Tipp auf eine Figur.',steine:'.brett .fig',partie(k){
  let s, seen, last, sel=null;
  const seite=()=>s.w>0?0:1;
  function ziehe(m){const v=s;s=S.make(s,m);seen.push(S.key(s));last=m;sel=null;k.gezogen(S.id(m),()=>{slide(main,m,v);return 450})}
  // Am Tisch steht das Fenster für den Spieler gegenüber auch auf dem Kopf
  function bauer(von,i){
    const d=$('dlg'), alt=s;
    umwandeln(s.w,pr=>{const m=s===alt&&main.querySelector('.zz-brett')&&S.legal(s).find(m=>m.f===von&&m.t===i&&m.pr===pr);if(m)ziehe(m)});
    if(k.kopf(seite())){d.classList.add('zz-kopf');d.addEventListener('close',()=>d.classList.remove('zz-kopf'),{once:true})}
  }
  return {dran:seite,regeln:rules,
    nachspielen(l){s=S.parse(S.START);seen=[S.key(s)];last=sel=null;for(const id of l){last=S.find(s,id);s=S.make(s,last);seen.push(S.key(s))}},
    brett:()=>board(s,{live:1,flip:!!k.unten(),sel,dots:sel===null?[]:S.legal(s).filter(x=>x.f===sel).map(x=>x.t),last:last&&[last.f,last.t]}),
    bild:x=>piece(x?'k':'K'),beute:x=>`<span class="lost">${lost(s,x?1:-1)}</span>`,
    hinweis:()=>S.inCheck(s)?'<b>Schach!</b> Bring deinen König in Sicherheit.':'',
    ende(){
      const e=S.status(s,seen);
      return e&&(e==='matt'?[1-seite(),'Schachmatt!']:[null,{patt:'Patt: kein Zug mehr möglich, aber auch kein Schach.',wiederholung:'Dreimal dieselbe Stellung.',fuenfzig:'50 Züge ohne Schlagen und ohne Bauernzug.',material:'Mit so wenigen Figuren kann niemand mehr matt setzen.'}[e]]);
    },
    tipp(el){
      const q=el.closest('[data-sq]');if(!q)return;
      const i=+q.dataset.sq;
      if(S.col(s.b[i])===s.w){sel=sel===i?null:i;k.neu();if(sel!==null)anim(at(main,i).querySelector('.fig'),[{transform:'none'},{transform:'translateY(-8px) scale(1.12)',offset:.4},{}],320);return}
      if(sel===null)return k.nein(s.b[i]==='.'?'Tipp zuerst auf eine deiner Figuren.':`Das ist eine Figur von ${k.name(1-seite())}.`);
      const l=S.legal(s).filter(m=>m.f===sel&&m.t===i);
      if(!l.length)return k.nein(noTxt(s,sel,i));
      if(l[0].pr)return bauer(sel,i);
      ziehe(l[0]);
    }};
}});

addGame({id:'schach',name:'Schach',text:'Der Klassiker: Fang den gegnerischen König.',
  icon:'<svg viewBox="0 0 48 48"><path fill="currentColor" d="M14 39c0-8 4-11 7-15l-7 3q-5 0-4-5l7-9 1-8 6 4c10 1 15 11 12 30ZM10 41h28v4H10Z"/></svg>',
  ...course({id:'schach',name:'Schach',D,lessons:LESSONS,hero:piece('N')+piece('K')+piece('q'),intro:'Das berühmteste Brettspiel der Welt. In etwa 10 Minuten kennst du alle Züge.',
    score:()=>`${D.won}-mal gewonnen`,rules,game,view,kinds,farbe:true,zusatz:()=>rueckZeile()+zuzweit.zeile()+eloZeile(),beendet:merken,seiten:{elo:eloSeite,rueckblick,zuzweit:zuzweit.seite},gezaehlt:eloZaehlen,begonnen:g=>g.moves.length>1,
    stufen:{leicht:'Übersieht vieles und zieht auch mal einfach drauflos.',mittel:'Sieht einfache Drohungen, macht aber noch Fehler.',schwer:'Rechnet mehrere Züge voraus und verschenkt nichts.',
      elo:()=>`Immer so stark wie du, jetzt mit Elo ${botElo()}. Steigt deine Elo, wird er schwerer.`}})});
}
