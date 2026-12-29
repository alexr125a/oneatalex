/* Watten beibringen: Lektionen, Übungsspiel zu viert, Spickzettel.
   Regeln und Computer-Mitspieler stehen in watten-regeln.js, der Lektions-Baukasten in lernen.js.
   Die Karten sind dieselben wie beim Schafkopf (Ordner karten/). */
{
const D=store.watten=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,dealer:null,game:null},store.watten);
const K=Watten, NONE=()=>false;                                               // NONE = keine Sterne zeigen (sonst wäre die Lösung verraten)
const NAME=['Du','Sepp','Resi','Vroni'], COLOR=['','#a9dcb4','#f0b9cf','#f2c48f'];
const WERT={A:'Sau',K:'König',O:'Ober',U:'Unter',Z:'Zehn',9:'Neun',8:'Acht',7:'Sieben'};
const KRITNAME={hK:'Maxi',s7:'Belli',e7:'Spitz'};
const punkte=n=>n===1?'1 Punkt':`${n} Punkte`;
// Strichliste wie auf der Schiefertafel: immer vier Striche und einer quer
const striche=n=>`<span class="wt-striche" aria-hidden="true">${[0,5,10].filter(i=>i<n).map(i=>`<span>${'<i></i>'.repeat(Math.min(5,n-i))}</span>`).join('')}</span>`;
const tafel=(s,rest)=>`<div class="wt-tafel"><span><b>Ihr ${s[0]}</b>${striche(s[0])}</span><span><b>Gegner ${s[1]}</b>${striche(s[1])}</span><span>${rest}</span></div>`;
// Kartenbild: gemeinsame Einstellung mit Schafkopf, damit beide Spiele immer gleich aussehen
const einfach=()=>store.schafkopf?.cards==='einfach';
const setBild=v=>{(store.schafkopf=store.schafkopf||{}).cards=v;save()};

/* Karte mit Rang-Abzeichen: 1 Maxi · 2 Belli · 3 Spitz · 4 Hauptschlag · 5 Blinde · ★ Trumpf. So sieht man sofort, was stark ist */
function rang(G,c){
  if(KRITNAME[c])return [{hK:1,s7:2,e7:3}[c],KRITNAME[c],'wt-krit'];
  if(c===K.haupt(G))return [4,'Hauptschlag','wt-schlag'];
  if(c[1]===G.schlag)return [5,G.trumpf?'Blinder':'Schlag','wt-schlag'];
  return c[0]===G.trumpf?['★','Trumpf','']:null;
}
function wkarte(c,G,o={}){
  const r=rang(G,c);
  if(!r)return card(c,o);
  return card(c,{...o,trump:()=>true,cls:`${r[2]} ${o.cls||''}`}).replace('★</i>',r[0]+'</i>').replace('(Trumpf)',`(${r[1]})`);
}

/* ---------- Lektionen (Aufbau der Schritte: siehe lernen.js) ----------
   A('U','g') = „Schlag Unter, Trumpf Gras“: zeigt die Ansage über den Karten und passt die Sterne an */
const A=(schlag,trumpf,stern=true)=>({sagt:{schlag,trumpf},trump:stern?c=>K.strong({schlag,trumpf},c):NONE});
const ansage=G=>`<div class="wt-ansage"><span>Schlag <b>${G.schlag?WERT[G.schlag]:'?'}</b></span><span>Trumpf <b>${G.trumpf?ico(G.trumpf)+SUIT_NAME[G.trumpf]:'?'}</b></span></div>`;
const NACH='Von links nach rechts gelegt';
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Zwei gegen zwei, drei Stiche',steps:[
  {info:1,title:'Servus!',text:'Watten ist ein schnelles Kartenspiel aus Bayern und Tirol. Ihr seid zu viert und spielt <b>zwei gegen zwei</b>. Dein Partner sitzt dir <b>gegenüber</b>.',show:['hK','eU','g9','sA'],trump:NONE},
  {info:1,title:'Fünf Karten, fünf Stiche',text:'Jeder bekommt <b>5 Karten</b>. Reihum legt jeder eine, die stärkste gewinnt. Diese vier Karten zusammen heißen <b>Stich</b>. Wer ihn gewinnt, legt danach die erste Karte.',table:['g9','gK','gA','g8'],cap:'Ein Stich',trump:NONE},
  {info:1,title:'Drei Stiche reichen',text:'Holt ihr als Mannschaft <b>3 der 5 Stiche</b>, gewinnt ihr die Runde und bekommt <b>2 Punkte</b>. Wer zuerst <b>11 Punkte</b> hat, gewinnt die Partie.'},
  {choice:1,q:'Du hast 1 Stich, dein Partner hat 2. Was heißt das?',opts:['Wir haben die Runde gewonnen','Wir brauchen noch einen Stich','Nur mein Partner bekommt Punkte'],ok:0,good:'Genau, eure Stiche zählen zusammen. 1 und 2 macht 3!',badMap:{1:'Zähl noch einmal: Eure Stiche werden zusammengezählt.',2:'Ihr seid eine Mannschaft. Stiche und Punkte gehören euch beiden.'}}]},
 {id:'kritische',name:'Die Kritischen',sub:'Maxi, Belli und Spitz',steps:[
  {info:1,title:'Die Karten',text:`Es gibt vier Farben: ${suitTxt('e')}, ${suitTxt('g')}, ${suitTxt('h')} und ${suitTxt('s')}. Von stark nach schwach: Sau (A), König (K), Ober (O), Unter (U), Zehn, 9, 8, 7.`,show:['gA','gK','gO','gU','gZ','g9','g8','g7'],trump:NONE},
  {info:1,title:'Drei Karten schlagen alles',text:`Sie heißen <b>Kritische</b> und sind <b>immer</b> die höchsten:<br><b>1. Maxi</b>, der ${cardTxt('hK')}<br><b>2. Belli</b>, die ${cardTxt('s7')}<br><b>3. Spitz</b>, die ${cardTxt('e7')}`,show:['hK','s7','e7'],trump:NONE},
  {pick:1,q:'Finde <b>alle drei</b> Kritischen.',hand:['eK','s7','hK','g7','e7'],trump:NONE,ok:['hK','s7','e7'],good:'Alle da: Maxi, Belli und Spitz.',badMap:{eK:'Fast! Nur der <b>Herz</b>-König ist ein Kritischer.',g7:'Nur die Sieben von <b>Schellen</b> und die von <b>Eichel</b> sind Kritische.'}},
  {pick:1,q:'Welche ist die <b>stärkste</b>?',hand:['e7','gA','s7'],trump:NONE,ok:['s7'],good:'Richtig, der Belli. Nur der Maxi wäre noch höher.',badMap:{e7:'Der Spitz ist stark, aber nur die Nummer drei.',gA:'Die Sau sieht mächtig aus, aber jeder Kritische schlägt sie.'}}]},
 {id:'ansagen',name:'Schlag und Trumpf',sub:'Zwei Leute, zwei Ansagen',steps:[
  {info:1,title:'Zuerst der Schlag',text:'Der Spieler links vom Geber heißt <b>Vorhand</b>. Er nennt einen <b>Wert</b>, zum Beispiel „Unter“. Das ist der <b>Schlag</b>: Alle Unter werden in dieser Runde richtig stark.',show:['eU','gU','hU','sU'],trump:NONE},
  {info:1,title:'Dann der Trumpf',text:'Der <b>Geber</b> (er hat die Karten verteilt) nennt danach eine <b>Farbe</b>, zum Beispiel Gras. Das ist der <b>Trumpf</b>: Gras schlägt jetzt die anderen Farben.',...A('U','g',false),show:['gA','gK','g8']},
  {info:1,title:'Jede Mannschaft sagt etwas',text:'Vorhand und Geber sitzen nebeneinander, sind also <b>immer Gegner</b>. In jeder Runde bestimmt deshalb eine Mannschaft den Schlag und die andere den Trumpf.'},
  {choice:1,q:'Wer nennt den <b>Trumpf</b>?',opts:['Die Vorhand','Der Geber','Wer die besten Karten hat'],ok:1,good:'Ja, der Geber. Und die Vorhand nennt vorher den Schlag.',badMap:{0:'Die Vorhand nennt den Schlag, also den Wert.',2:'Das geht nach dem Sitzplatz, nicht nach den Karten.'}},
  {pick:1,q:'Welche <b>zwei</b> Karten sind Schläge?',hand:['eO','gU','sU','eA'],...A('U','e',false),ok:['gU','sU'],good:'Genau, beide Unter. Die Farbe ist dabei egal.',badMap:{eO:'Eichel ist zwar Trumpf, aber der Schlag ist der <b>Unter</b>.',eA:'Das ist ein Trumpf. Gesucht sind die Karten mit dem Wert <b>Unter</b>.'}}]},
 {id:'reihenfolge',name:'Wer schlägt wen?',sub:'Die Rangliste von oben nach unten',steps:[
  {info:1,title:'Nummer 4: der Hauptschlag',text:'Eine Karte ist Schlag <b>und</b> Trumpf zugleich, hier der Gras-Unter. Sie heißt <b>Hauptschlag</b> (auch „Rechter“) und kommt direkt nach den drei Kritischen.',...A('U','g'),show:['hK','s7','e7','gU']},
  {info:1,title:'Dann die Blinden',text:'Die übrigen Schläge heißen <b>Blinde</b>. Sie sind untereinander <b>gleich stark</b>. Liegen zwei im selben Stich, gewinnt der, der <b>zuerst</b> gelegt wurde.',...A('U','g'),show:['eU','hU','sU']},
  {info:1,title:'Dann Trumpf, dann der Rest',text:'Nach den Blinden kommen die Trümpfe: Sau, König, Ober, Unter, Zehn, 9, 8, 7. Alles andere ist schwach. Ein Stern ★ zeigt dir Trumpf und alles, was noch höher ist.',...A('U','g'),show:['gA','gK','gO','gZ','g9','eA','hO']},
  {info:1,title:'Die kleinen Zahlen',text:`Im Spiel tragen starke Karten eine <b>Zahl</b>. Die 1 ist die beste. Blinde haben alle eine 5, weil sie gleich stark sind. Danach kommt Trumpf mit dem Stern.<span class="mini wt-mitte">${['hK','s7','e7','gU','eU','gA'].map(c=>wkarte(c,{schlag:'U',trumpf:'g'})).join('')}</span>`,...A('U','g')},
  {pick:1,q:'Welche Karte ist die <b>stärkste</b>?',hand:['gA','sU','gU','e7'],...A('U','g',false),ok:['e7'],good:'Ja! Der Spitz ist ein Kritischer, und die sind immer ganz oben.',badMap:{gA:'Die Trumpf-Sau ist gut, aber alle Schläge und Kritischen sind höher.',sU:'Ein Blinder ist stark. Hier liegen aber noch zwei höhere Karten.',gU:'Der Hauptschlag ist die Nummer 4. Siehst du irgendwo einen Kritischen?'}},
  {pick:1,q:'Und hier?',hand:['gA','hU','hA','gK'],...A('U','g',false),ok:['hU'],good:'Richtig. Jeder Schlag ist stärker als jeder normale Trumpf.',badMap:{gA:'Das ist der höchste normale Trumpf. Aber ein Schlag ist noch stärker!',hA:'Herz ist hier weder Trumpf noch Schlag, also schwach.',gK:'Die Gras-Sau wäre höher. Und noch höher ist ein Schlag.'}},
  {pick:1,q:'Finde die <b>drei</b> Karten, die Trumpf sind oder noch höher.',hand:['sU','hO','g8','s7','eA'],...A('U','g',false),ok:['sU','g8','s7'],good:'Perfekt: ein Blinder, ein Trumpf und der Belli.',badMap:{hO:'Der Schlag ist Unter, nicht Ober. Und Herz ist kein Trumpf.',eA:'Eine Sau sieht stark aus, aber Eichel ist hier kein Trumpf.'}}]},
 {id:'stich',name:'Wer kriegt den Stich?',sub:'Fünf kleine Rätsel',steps:[
  {info:1,title:'Leg, was du willst',text:'Beim Watten musst du die ausgespielte Farbe <b>nicht</b> bedienen. Du darfst fast immer jede Karte legen. Liegt nichts Starkes im Stich, gewinnt die höchste Karte der <b>zuerst gelegten Farbe</b>.'},
  {pick:1,q:'Tipp auf die Karte, die <b>gewinnt</b>.',handCap:NACH,hand:['eK','gA','e9','eA'],...A('O','h',false),ok:['eA'],good:'Genau. Eichel wurde zuerst gelegt, und die Sau ist die höchste.',badMap:{eK:'Der König ist gut, aber da liegt noch etwas Höheres in Eichel.',gA:'Falsche Farbe! Zuerst lag Eichel, und Gras ist kein Trumpf.',e9:'Die Farbe stimmt, aber es liegen höhere Eichel-Karten da.'}},
  {pick:1,q:'Und hier?',handCap:NACH,hand:['gA','h8','gK','e8'],...A('O','h',false),ok:['h8'],good:'Ja, der kleine Trumpf schlägt sogar die Sau.',badMap:{gA:'Schau auf den Trumpf: Liegt da irgendwo Herz?',gK:'Die Gras-Sau wäre höher. Und irgendwo liegt noch ein Trumpf.',e8:'Eichel ist weder zuerst gelegt noch Trumpf.'}},
  {pick:1,q:'Jetzt mit zwei Schlägen. Wer gewinnt?',handCap:NACH,hand:['eA','g9','s9','h8'],...A('9','e',false),ok:['g9'],good:'Sehr gut! Beide Neuner sind Blinde und gleich stark. Der erste gewinnt.',badMap:{eA:'Das ist die Trumpf-Sau, aber Schläge sind höher.',s9:'Fast! Beide Neuner sind gleich stark. Dann zählt, wer <b>zuerst</b> da war.',h8:'Die Herz 8 ist hier ganz schwach.'}},
  {pick:1,q:'Lauter dicke Brocken! Wer gewinnt?',handCap:NACH,hand:['g9','e9','eA','s7'],...A('9','e',false),ok:['s7'],good:'Der Belli! Nur der Maxi hätte ihn geschlagen.',badMap:{g9:'Ein Blinder, aber es liegt auch der Hauptschlag da. Und noch etwas Höheres.',e9:'Der Hauptschlag ist die Nummer 4. Liegt da vielleicht ein Kritischer?',eA:'Die Trumpf-Sau ist hier nur die schwächste der vier.'}},
  {pick:1,q:'Die Schellen 8 ist von deinem <b>Partner</b>. Du legst als Letzter. Was gibst du dazu?',table:['eO','s8','gK'],cap:'Im Stich',hand:['sA','g9','e8'],...A('8','s'),ok:['g9'],good:'Klug gespart! Der Stich gehört euch schon, also gib deine schwächste Karte her.',bad:'Dein Partner gewinnt schon mit dem Hauptschlag. Heb dir deine starken Karten auf!'}]},
 {id:'hauptschlag',name:'Trumpf oder Kritisch!',sub:'Die eine Pflicht beim Watten',steps:[
  {info:1,title:'Die einzige Ausnahme',text:'Ist die <b>allererste Karte</b> der Runde der <b>Hauptschlag</b>, ruft man „<b>Trumpf oder Kritisch!</b>“. Jeder muss dann einen Trumpf oder einen Kritischen legen, wenn er einen hat.',...A('Z','g'),table:['gZ'],cap:'Erste Karte der Runde'},
  {pick:1,q:'Der Hauptschlag liegt als erste Karte. Was <b>musst</b> du legen?',hand:['eA','g8','hO','sZ'],table:['gZ'],cap:'Erste Karte der Runde',...A('Z','g',false),ok:['g8'],good:'Genau, Gras ist Trumpf. So zieht man den anderen die Trümpfe aus der Hand.',badMap:{eA:'Du hast noch einen Trumpf auf der Hand. Der muss raus.',hO:'Du hast noch einen Trumpf auf der Hand. Der muss raus.',sZ:'Ein Blinder zählt hier nicht. Gefragt ist die <b>Trumpffarbe</b> oder ein Kritischer.'}},
  {choice:1,q:'Auf den Hauptschlag hat jemand den Belli gelegt. Musst du noch Trumpf zugeben?',table:['gZ','s7'],cap:'Im ersten Stich',show:['gK','hO','e8'],...A('Z','g'),opts:['Nein, ich darf legen, was ich will','Ja, unbedingt'],ok:0,good:'Richtig. Sobald ein Kritischer den Hauptschlag schlägt, ist die Pflicht vorbei.',bad:'Der Belli hat den Hauptschlag geschlagen. Damit ist die Pflicht vorbei.'},
  {info:1,title:'Wenn es keinen gibt',text:'Bei Schlag <b>König</b> und Trumpf <b>Herz</b> wäre der Herz-König der Hauptschlag. Der ist aber schon der <b>Maxi</b> und bleibt es. In so einer Runde gibt es <b>keinen Hauptschlag</b>, nur die drei anderen Könige als Blinde.',...A('K','h'),show:['hK','eK','gK','sK']},
  {choice:1,q:'Gibt es hier einen Hauptschlag?',show:['e7','g7','h7'],...A('7','e'),opts:['Ja, die Eichel 7','Nein'],ok:1,good:'Stimmt. Die Eichel 7 ist schon der Spitz, die Schellen 7 der Belli. Als Blinde bleiben nur zwei Siebener: Gras und Herz.',bad:'Die Eichel 7 ist schon der Spitz. Ein Kritischer bleibt immer ein Kritischer.'}]},
 {id:'waehlen',name:'Clever ansagen',sub:'Welcher Schlag, welcher Trumpf?',steps:[
  {choice:1,q:'Du bist Vorhand. Welcher <b>Schlag</b> passt am besten?',show:['eU','sU','hA','g9','gK'],trump:NONE,opts:['Sau','König','Unter'],ok:2,good:'Genau! Du hast zwei Unter. Beide werden jetzt richtig stark.',badMap:{0:'Davon hast du nur eine. Schau, was du <b>doppelt</b> hast.',1:'Davon hast du nur einen. Außerdem ist ein König schon der Maxi.'}},
  {info:1,title:'Nichts doppelt?',text:'Dann nimm am besten einen <b>kleinen</b> Wert, den du hast. Eine Acht ist sonst wertlos, als Schlag wird sie stark. Sauen und Könige sind auch ohne Hilfe nützlich.',show:['g8','eA','hO','sK','gU'],trump:NONE},
  {choice:1,q:'Du bist Geber, der Schlag ist <b>Neun</b>. Welchen <b>Trumpf</b> nennst du?',show:['g9','gK','eA','h8','sU'],trump:NONE,opts:['Eichel','Gras','Herz'],ok:1,good:'Stark! Deine Gras 9 wird zum Hauptschlag, und der Gras-König ist auch noch Trumpf.',badMap:{0:'Dann hättest du nur einen Trumpf. Welche Farbe hat deine Neun?',2:'Deine Herz 8 wäre ein sehr kleiner Trumpf. Welche Farbe hat deine Neun?'}},
  {info:1,title:'Drei Faustregeln',text:'<b>1.</b> Schlag: ein Wert, den du doppelt hast.<br><b>2.</b> Trumpf: am liebsten die Farbe deines eigenen Schlags, sonst deine längste Farbe.<br><b>3.</b> Liegt dein Partner sicher vorne, gib etwas Kleines dazu.'}]},
 {id:'erhoehen',name:'Erhöhen und Schluss',sub:'Mut, Bluff und 11 Punkte',steps:[
  {info:1,title:'Traust du dich?',text:'Normal zählt eine Runde 2 Punkte. Bist du am Zug, darfst du <b>erhöhen</b>, zuerst auf 3. Am Wirtshaustisch fragt man „<b>Gehst?</b>“, und das Ganze heißt „<b>ausschaffen</b>“.'},
  {info:1,title:'Halten oder aufgeben',text:'Die anderen entscheiden: <b>Halten</b> heißt, die Runde zählt jetzt 3. <b>Aufgeben</b> heißt, ihr bekommt sofort die Punkte von vorher. Danach dürfen nur <b>die anderen</b> weiter erhöhen, auf 4 und so fort.'},
  {choice:1,q:'Die Runde zählt 2. Die Gegner erhöhen auf 3, und du gibst auf. Was bekommen sie?',opts:['2 Punkte','3 Punkte','Nichts'],ok:0,good:'Genau. Wer aufgibt, verliert nur, was vor dem Erhöhen gegolten hat.',badMap:{1:'3 wären es nur gewesen, wenn du gehalten und dann verloren hättest.',2:'Ganz umsonst ist es nicht. Sie bekommen, was vorher gegolten hat.'}},
  {choice:1,q:'Die Gegner erhöhen auf 3. Du hast mittelmäßige Karten. Was ist meistens klüger?',opts:['Halten','Aufgeben'],ok:0,good:'Ja. Aufgeben kostet sicher 2, Verlieren kostet 3, und gewinnen kannst du auch noch. Gib nur auf, wenn du fast keine Chance siehst.',bad:'Rechne mal: Aufgeben kostet sicher 2 Punkte. Halten kostet höchstens 3, und vielleicht gewinnst du ja.'},
  {info:1,title:'Gespannt',text:'Mit <b>9 oder 10 Punkten</b> seid ihr „<b>gespannt</b>“: Eine normale Runde reicht euch zum Sieg. Dafür zählt jede Runde <b>3 Punkte</b>, und niemand darf erhöhen. Nach der Ansage dürft ihr aber für 2 Punkte aussteigen. Sind <b>beide</b> Seiten gespannt, wird normal ausgespielt.'},
  {choice:1,q:'Ihr habt 10 Punkte, die Gegner 6. Dürft ihr erhöhen?',opts:['Ja, immer','Nein, wir sind gespannt'],ok:1,good:'Richtig. Jetzt zählt jede Runde 3 Punkte. Wer zuerst 11 hat, gewinnt.',bad:'Mit 9 oder 10 Punkten ist man gespannt. Dann ist Erhöhen verboten.'}]}
];

/* ---------- Spickzettel ---------- */
const mini=(a,G)=>`<div class="mini">${a.map(c=>wkarte(c,G)).join('')}</div>`;
// Rangliste für die laufende Runde. meine = eigene Karten, die werden mit angezeigt
function orderHtml(G,meine){
  const H=K.haupt(G), rest=s=>[...K.RANKS].map(r=>s+r).filter(c=>!K.isKrit(c)&&c[1]!==G.schlag);
  return `<h3>1 bis 3: Kritische</h3><p>Maxi, Belli, Spitz. Immer die höchsten Karten.</p>${mini(['hK','s7','e7'],G)}
    ${!G.schlag?'<p>Der Schlag wird noch angesagt.</p>':`${G.trumpf?`<h3>4: Hauptschlag</h3>${H?mini([H],G):`<p>Gibt es diesmal nicht. ${cardTxt(G.trumpf+G.schlag)} ist schon ein Kritischer.</p>`}`:''}
    <h3>5: ${G.trumpf?'Blinde':'Schläge'}</h3><p>Alle gleich stark. Der zuerst gelegte gewinnt.</p>${mini([...K.SUITS].map(s=>s+G.schlag).filter(c=>!K.isKrit(c)&&c!==H),G)}`}
    ${G.trumpf?`<h3>★ Trumpf</h3>${mini(rest(G.trumpf),G)}<h3>Der Rest</h3><p>Gewinnt nur in der zuerst gelegten Farbe: Sau, König, Ober, Unter, Zehn, 9, 8, 7.</p>`:''}
    ${meine&&meine.length?`<h3>Deine Karten, von stark nach schwach</h3>${mini(meine,G)}`:''}`;
}
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Watten</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Zwei gegen zwei, der Partner sitzt gegenüber. Jeder hat 5 Karten. 3 Stiche gewinnen die Runde und bringen 2 Punkte. Wer zuerst 11 Punkte hat, gewinnt.</p>
    <h3>Ansagen</h3><p>Links vom Geber sitzt die Vorhand. Sie nennt den <b>Schlag</b> (einen Wert). Danach nennt der Geber den <b>Trumpf</b> (eine Farbe). Die Vorhand spielt aus.</p>
    <h3>Reihenfolge</h3><p>Beispiel: Schlag Unter, Trumpf Gras</p>${mini(['hK','s7','e7','gU','eU','gA'],{schlag:'U',trumpf:'g'})}
    <p>1 Maxi, 2 Belli, 3 Spitz, 4 Hauptschlag, 5 Blinde (gleich stark, der erste gewinnt), dann Trumpf ★. Zum Schluss die zuerst gelegte Farbe. Überall gilt: Sau, König, Ober, Unter, Zehn, 9, 8, 7.</p>
    <h3>Schlag König oder Sieben</h3><p>Maxi, Belli und Spitz bleiben immer Kritische. Wären sie der Hauptschlag, gibt es in dieser Runde keinen.</p>
    <h3>Was darf ich legen?</h3><p>Alles. Nur wenn der Hauptschlag die allererste Karte der Runde ist, heißt es „Trumpf oder Kritisch“: Wer so eine Karte hat, muss sie legen, bis ein Kritischer den Hauptschlag schlägt.</p>
    <h3>Erhöhen („ausschaffen“)</h3><p>Wer am Zug ist, darf um 1 Punkt erhöhen. Halten: Die Runde zählt mehr. Aufgeben: Die anderen bekommen die Punkte von vorher. Danach ist erst wieder die andere Mannschaft mit Erhöhen dran.</p>
    <h3>Gespannt</h3><p>Hat eine Mannschaft 9 oder 10 Punkte, darf niemand erhöhen, und die Runde zählt 3. Die gespannte Mannschaft darf nach der Ansage für 2 Punkte aussteigen. Sind beide gespannt, entscheidet die nächste Runde.</p>
    <h3>Hausregeln unterscheiden sich</h3><p>Manche spielen bis 15 und sind dann ab 13 gespannt. Mancherorts darf man Schlag und Trumpf tauschen, neue Karten verlangen („Schönere“) oder beim Abheben einen Kritischen behalten. Auch „Trumpf oder Kritisch“ gilt nicht überall gleich.</p>
    <p>Am echten Tisch ist sogar das <b>Deuten</b> üblich: Partner verraten sich mit Zwinkern und kleinen Zeichen ihre Karten. Das alles lassen wir hier weg. Frag vorher kurz nach, was am Tisch gilt.</p>`);
}

/* ---------- Übungsspiel und normales Spiel ---------- */
// Alle Kartenbilder einmal vorladen, damit beim Austeilen nichts nachlädt
const bilder=[];
const ladeBilder=()=>{if(!einfach()&&!bilder.length)for(const c of K.DECK){const i=new Image();i.src=`karten/${c}.svg`;bilder.push(i)}};
// Wer muss gerade etwas entscheiden? (−1 = niemand, der Stich oder die Runde ist fertig)
const amZug=g=>g.phase==='ask'||g.phase==='gespannt'?K.answerer(g):g.phase==='trick'||g.phase==='rund'||g.phase==='end'?-1:g.turn;
function game(P){                                     // P: siehe Kopf von lernen.js
  ladeBilder();
  const N=P.netz, nm=p=>N?N.name(p):NAME[p], bildZu=p=>N?N.zeichen(p):NAME[p][0];   // N = Online-Runde (online-runde.js), dann sitzen dort Freunde
  let g=P.game, timer=null, alive=true, tip=null, note='', busy=false, lastHead='';
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const actor=()=>amZug(g);
  const mine=()=>!busy&&actor()===0;
  const sorted=h=>[...h].sort((a,b)=>K.power(g,b)-K.power(g,a)||K.SUITS.indexOf(a[0])-K.SUITS.indexOf(b[0]));
  const sagtName=(p,a,b)=>p?`${nm(p)} ${a}`:`Du ${b}`;

  function start(){
    clearTimeout(timer);
    P.dealer=P.dealer===null?3:(P.dealer+1)%4;                       // beim ersten Spiel bist du gleich Vorhand
    g=P.game=K.create(P.dealer);save();neu();
  }
  function neu(){
    tip=null;busy=false;lastHead='';
    note=`${sagtName(g.dealer,'hat','hast')} gegeben, ${g.lead?`${nm(g.lead)} ist`:'du bist'} Vorhand.`;
    draw(true);step(900);
  }

  /* Karlos Rat für Ansage, Halten und Aufgeben */
  function rat(){
    const h=g.hands[0];
    if(g.phase==='schlag'){
      const a=K.pickSchlag(h);
      return {wahl:a.r,txt:a.n>1?`Von ${WERT[a.r]} hast du ${a.n}. Als Schlag werden sie richtig stark.`:`Du hast nichts doppelt. Mein Tipp: ${WERT[a.r]}. So wird eine kleine Karte stark.`};
    }
    if(g.phase==='trumpf'){
      const a=K.pickTrumpf(h,g.schlag);
      return {wahl:a.s,txt:a.haupt?`Nimm ${suitTxt(a.s)}! Dann hast du den Hauptschlag, die vierthöchste Karte.`:`${suitTxt(a.s)} passt am besten zu deinen Karten.`};
    }
    const halt=K.wantHold(g,0,K.chance(g,0)*(g.phase==='ask'?.75:1));
    return {wahl:halt,txt:halt?'Ich würde <b>halten</b>. Ihr habt noch Chancen.':'Das sieht mau aus. Ich würde <b>aufgeben</b>.'};
  }
  function coach(){
    const p=g.turn, hilfe=P.help?rat:()=>({txt:''});
    if(g.phase==='rund'){
      const r=g.res, wir=r.t===0;
      return [!wir?'Runde verloren':N?'Runde gewonnen!':`Runde gewonnen! +${r.n}`,`${r.fold?`${wir?'Die Gegner haben':'Ihr habt'} aufgegeben.`:`${wir?'Ihr habt':'Die Gegner haben'} 3 Stiche geholt.`} Es steht ${g.score[0]} zu ${g.score[1]}.`];
    }
    if(g.phase==='schlag')return p?[`${nm(p)} überlegt …`,'Die Vorhand nennt den Schlag, also einen Wert.']:['Dein Schlag?',hilfe().txt];
    if(g.phase==='trumpf')return p?[`${nm(p)} überlegt …`,'Der Geber nennt jetzt den Trumpf, also eine Farbe.']:['Dein Trumpf?',hilfe().txt];
    const q=g.ask?K.answerer(g):0;                                      // online kann auch dein Partner für euch antworten
    if(g.phase==='gespannt'){
      if(g.ask.team)return ['Die Gegner sind gespannt',`Sie überlegen, ob sie für 2 Punkte aussteigen. Sonst zählt die Runde 3.`];
      if(q)return ['Ihr seid gespannt!',`${nm(q)} entscheidet: um 3 Punkte mitspielen oder für 2 aussteigen.`];
      return ['Ihr seid gespannt!',`Die Runde zählt 3. Steigst du jetzt aus, bekommen die Gegner nur 2. ${hilfe().txt}`];
    }
    if(g.phase==='ask'){
      if(g.ask.team)return [`${nm(q)} überlegt …`,N?`Halten: Die Runde zählt ${g.ask.to}. Aufgeben: ${punkte(g.ask.lose)} für euch.`:`Halten die Gegner, zählt die Runde ${g.ask.to}. Geben sie auf, bekommt ihr ${punkte(g.ask.lose)}.`];
      return [`${nm(g.ask.by)} erhöht auf ${g.ask.to}!`,q?`${nm(q)} entscheidet für euch. Aufgeben kostet ${punkte(g.ask.lose)}.`:`Gibst du auf, bekommen die Gegner ${punkte(g.ask.lose)}. ${hilfe().txt}`];
    }
    if(g.phase==='trick'){
      const w=K.winner(g,g.trick), r=rang(g,w.c), gleich=r&&r[0]===5&&g.trick.filter(x=>x.c!==w.c&&rang(g,x.c)?.[0]===5).length;
      const why=!r?'die höchste Karte der ersten Farbe':r[0]==='★'?'der höchste Trumpf':gleich?'der erste Blinde gewinnt':r[0]===5?'ein Blinder':`der ${r[1]}`;
      return [w.p?`${nm(w.p)} gewinnt den Stich`:'Dein Stich!',`${cardTxt(w.c)}: ${why}.${w.p===2?N?' Zählt für euch!':' Der zählt auch für dich!':''}`];
    }
    if(p)return [`${nm(p)} ist dran`,g.trick.length?'Schau, was dazugelegt wird.':`${nm(p)} spielt aus.`];
    if(K.forced(g)){
      const l=K.legal(g), muss=l.every(c=>c[0]===g.trumpf||K.isKrit(c));
      return ['Trumpf oder Kritisch!',muss?`Der Hauptschlag liegt. Du musst ${suitTxt(g.trumpf)} oder einen Kritischen legen.`:'Der Hauptschlag liegt. Du hast weder Trumpf noch einen Kritischen, also leg irgendetwas.'];
    }
    if(!g.trick.length)return ['Du spielst aus',g.tricks===0&&g.hands[0].includes(K.haupt(g))?'Du hast den Hauptschlag. Spielst du ihn gleich aus, müssen alle Trumpf zugeben!':'Du darfst jede Karte legen.'];
    const w=K.winner(g,g.trick), r=rang(g,w.c);
    return ['Du bist dran',`${w.p===2&&!N?'Dein Partner':nm(w.p)} liegt mit ${cardTxt(w.c)}${r?` (${r[1]})`:''} vorne.`];
  }

  /* ---------- Zeichnen ---------- */
  function seat(p){
    const on=actor()===p, a=g.ask;
    const says=g.phase==='trumpf'&&g.lead===p?`${WERT[g.schlag]}!`:g.phase==='ask'&&a.by===p?`Ich erhöhe: ${a.to}!`:'';
    return `<div class="seat s${p} ${on?'on':''}">${robo(on&&!busy,false,COLOR[p],bildZu(p))}<span class="nm ${nm(p).length>8?'lang':''}">${nm(p)}</span>${p===2?'<b class="role">Partner</b>':''}${says?`<b class="says">${says}</b>`:''}</div>`;
  }
  const dots=(t,name)=>`<div class="wt-st ${t?'r':'l'}" role="img" aria-label="${name}: ${g.won[t]} von 3 Stichen"><small>${name}</small><span>${[0,1,2].map(i=>`<i class="${i<g.won[t]?'an':''}"></i>`).join('')}</span></div>`;
  function acts(my){
    const b=(attr,txt,hell,off)=>`<button type="button" class="btn ${hell?'':'ghost'}" ${attr} ${off?'disabled':''}>${txt}</button>`;
    if(g.phase==='trick')return '<button type="button" class="btn wide" data-act="next">Weiter</button>';
    if(g.phase==='rund')return '<button type="button" class="btn wide" data-act="runde">Nächste Runde</button>';
    const w=my&&P.help&&g.phase!=='play'?rat().wahl:null;
    if(g.phase==='schlag'&&my)return `<div class="acts wt-vier">${[...K.RANKS].map(r=>b(`data-rank="${r}" aria-label="Schlag ${WERT[r]}"`,WERT[r],w===r)).join('')}</div>`;
    if(g.phase==='trumpf'&&my)return `<div class="acts wt-vier">${[...K.SUITS].map(s=>b(`data-suit="${s}" aria-label="Trumpf ${SUIT_NAME[s]}"`,`${ico(s)}<span>${SUIT_NAME[s]}</span>`,w===s)).join('')}</div>`;
    if((g.phase==='ask'||g.phase==='gespannt')&&my)return `<div class="acts">${b('data-hold="1"',g.phase==='ask'?`Halten (${g.ask.to})`:'Mitspielen',w!==false)}${b('data-hold="0"',`Aufgeben (${g.ask.lose})`,w===false)}</div>`;
    const hoch=my&&K.canRaise(g,0);
    return `<div class="acts ${P.real?'':'wt-drei'}">${P.real?'':b('data-act="tip"','💡 Tipp',false,!my)}${b('data-act="raise"',`Erhöhen${hoch?` auf ${g.stake+1}`:''}`,false,!hoch)}${b('data-act="order"',P.real?'★ Reihenfolge':'★ Rang')}</div>`;
  }
  const tisch=()=>main.querySelector('.tisch'), platz=p=>main.querySelector(p?`.seat.s${p} .robo`:'.hand');
  // Schriftzug: solange Karten liegen, oben über dem Tisch, sonst in der Mitte
  const ruf=(text,wann,ms)=>zRuf(tisch(),text,wann,ms,g.trick.length?32:undefined);
  function draw(first){
    leiste();
    const old=first?new Map():spots(main), my=mine(), spiel=my&&g.phase==='play', l=spiel?K.legal(g):[], [head,txt]=coach();
    const w=g.phase==='trick'?K.winner(g,g.trick).p:-1, laut=['trick','rund','ask','gespannt'].includes(g.phase);
    const html=`<div class="g-top">${tafel(g.score,`zählt <b>${g.stake}</b><br>bis 11`)}</div>
      <div class="table tisch wt-tisch ${g.phase==='schlag'&&my?'wt-kurz':''}"><i class="sk-platte" aria-hidden="true"></i>
        <div class="wt-schild l"><small>Schlag</small><b>${g.schlag?WERT[g.schlag]:'?'}</b></div><div class="wt-schild r"><small>Trumpf</small><b>${g.trumpf?ico(g.trumpf)+SUIT_NAME[g.trumpf]:'?'}</b></div>
        ${[1,2,3].map(seat).join('')}${dots(0,'Ihr')}${dots(1,'Gegner')}
        ${g.trick.map(x=>`<span class="slot p${x.p} ${x.p===w?'win':''}">${wkarte(x.c,g)}</span>`).join('')}
        ${g.phase==='trumpf'&&!g.lead?`<b class="says mine">${WERT[g.schlag]}!</b>`:g.phase==='ask'&&g.ask.by===0?`<b class="says mine">Ich erhöhe: ${g.ask.to}!</b>`:''}
        ${g.phase==='rund'?`<div class="wt-res ${g.res.t?'':'gut'}"><b>+${g.res.n}</b><span>${g.res.t?'für die Gegner':'für euch'}</span></div>`:''}</div>
      ${coachHtml({real:P.real&&P.level,mine:my||g.phase==='trick'||g.phase==='rund',tip:tip?.txt,note:P.real&&laut?txt:note,head,txt:!tip&&(P.help||!my||laut)?txt:''})}
      ${acts(my)}
      <div aria-label="Deine Karten" role="group" class="hand acht wt-hand ${einfach()?'':'gross'}" style="--k:${g.hands[0].length};--n:5">${sorted(g.hands[0]).map(c=>wkarte(c,g,{btn:1,cls:(P.help&&spiel?(l.includes(c)?'can':'off'):'')+(tip?.card===c?' tipped':'')})).join('')}</div>`;
    if(first)main.innerHTML=html;else umbau(html);                       // siehe effekte.js
    // Karten bewegen: Der Geber teilt die Hand aus, Karten der anderen fliegen verdeckt von ihrem Platz herein
    const box=kasten(g.dealer?platz(g.dealer):tisch()), mid={left:box.left+box.width/2-23,top:box.top+box.height/2-32,width:46,height:65};
    let n=0;
    main.querySelectorAll('.hand .pc').forEach(el=>{const o=old.get(el.dataset.id);o?flyFrom(el,o):flyFrom(el,mid,{flip:true,ms:520,delay:n++*90})});
    g.trick.forEach(x=>{
      const el=main.querySelector(`.slot.p${x.p} .pc`), o=old.get(x.c);
      if(o)flyFrom(el,o,{lift:Math.abs(o.top-kasten(el).top)>80?40:0});
      else if(x.p){const r=kasten(platz(x.p));flyFrom(el,{left:r.left+10,top:r.top+8,width:26,height:37},{flip:true,ms:560})}
      if(o?o.el!==el:x.p)skSetzen(el.parentNode,o?460:560);                // gerade erst gelegt (skSetzen steht in schafkopf.js)
    });
    if(head!==lastHead){pop(main.querySelector('.coach .bubble'));lastHead=head}
    if(tip)hopSmall(main.querySelector('.karlo'),true);
  }

  /* ---------- Züge ---------- */
  // Einen Zug ausführen, egal ob von dir oder vom Computer: {rank} · {suit} · {hold} · {raise} · {card}
  function zug(a){
    const p=actor(), phase=g.phase;
    if(p<0)return;
    if(N){const neu=N.tu(p?a:antwort(g,0,a,N.mensch));if(!neu)return;g=neu}else if(!K.act(g,a))return;
    tip=null;note='';
    if(a.rank)note=`${sagtName(p,'nennt','nennst')} den Schlag: <b>${WERT[a.rank]}</b>.`;
    else if(a.suit)note=`${sagtName(p,'nennt','nennst')} den Trumpf: ${suitTxt(a.suit)}.`;
    else if(a.hold)note=phase==='ask'?`${sagtName(p,'hält','hältst')}. Die Runde zählt jetzt ${g.stake}.`:`${sagtName(p,'spielt','spielst')} mit. Die Runde zählt 3.`;
    else if(a.card&&p)note=`${nm(p)}: ${cardTxt(a.card)}`;
    if(a.card&&g.trick.length===1&&K.forced(g))note=`${sagtName(p,'ruft','rufst')}: <b>Trumpf oder Kritisch!</b>`;
    if(g.phase==='end')return finish();
    save();draw();
    if(a.rank)pop(main.querySelector(p?`.seat.s${p} .says`:'.says.mine'));
    if(a.rank||a.suit)pop(main.querySelector(a.rank?'.wt-schild.l':'.wt-schild.r'));
    if(a.raise)pop(main.querySelector('.says'));
    schmuck(a,p,phase);rundeAus();step(a.suit||'hold' in a?700:0);
  }
  // Besondere Momente: Kritische und Hauptschlag, Erhöhen, Gespannt. Alles nur Schmuck, der Zug ist schon gespeichert
  function schmuck(a,p,vorher){
    const T=tisch();
    if(a.card){
      const el=main.querySelector(`.slot.p${p} .pc`), wann=p?520:430, erste=g.trick.length===1&&K.forced(g), name=KRITNAME[a.card];
      if(name){zGlanz([el],wann);skPlus(T,el,name,wann);if(name==='Maxi'){zSchein(T,el,wann);zFunken(T,el,12,wann)}}
      if(erste){ruf('Trumpf oder Kritisch!',wann,1500);zGlanz([el],wann)}
    }
    else if(a.raise){ruf(`Erhöht auf ${g.ask.to}!`,80,1200);zSchein(T,p?platz(p):T.querySelector('.says.mine'),60)}
    else if(a.hold&&vorher==='ask'){const b=main.querySelector('.wt-tafel>span:last-child');pop(b.querySelector('b'));zRing(T,p?platz(p):null)}
    if(g.phase==='gespannt'&&vorher!=='gespannt'){ruf('Gespannt!',500,1400);zGlanz(main.querySelectorAll('.wt-schild'),500)}
  }
  // Runde vorbei: Die Tafel mit den Punkten ploppt auf, neue Striche kommen dazu, bei Gewinn sprühen Funken
  function rundeAus(){
    if(g.phase!=='rund')return;
    const el=main.querySelector('.wt-res'), {t,n}=g.res;pop(el);
    [...main.querySelectorAll('.wt-tafel>span')[t].querySelectorAll('i')].slice(-n).forEach((s,i)=>anim(s,[{opacity:0,transform:'translateY(-6px) scaleY(.2)'},{opacity:1,transform:'none'}],260,300+i*170));
    if(!t){zSchein(tisch(),el);zFunken(tisch(),el,22,120)}
  }
  // Stich einsammeln: Karten fliegen zum Gewinner
  function next(){
    if(busy||g.phase!=='trick')return;
    busy=true;clearTimeout(timer);
    const w=K.winner(g,g.trick).p;
    skSammeln(tisch(),platz(w));
    later(()=>{
      if(N)g=N.weiter();else K.collect(g);
      busy=false;note=`${sagtName(w,'hat','hast')} den Stich geholt.`;
      if(g.phase==='end')return finish();
      if(g.phase==='rund')note='';
      save();draw();
      if(w)zRing(tisch(),platz(w),0,1.35);                             // Platz des Gewinners leuchtet kurz, sein Knopf wird angenäht
      pop([...main.querySelectorAll(`.wt-st.${w%2?'r':'l'} .an`)].pop());
      rundeAus();step();
    },calm.matches?60:560);
  }
  // Wer ist dran? Computer warten kurz, damit man mitkommt
  function step(extra=0){
    if(actor()>0){
      const bei=g, z=N?N.zugVon():denken('Watten','computer',g,P.level);                  // rechnet schon während der Pause
      later(async()=>{const m=await z;if(alive&&g===bei)zug(m)},1150+extra);
    }
    else if(g.phase==='trick'&&!P.help)later(next,2200);              // ohne Coach geht es von allein weiter
    else if(N&&g.phase==='rund')later(naechsteRunde,8000);              // online tippt jeder für sich weiter, damit hält niemand die anderen auf
  }

  function naechsteRunde(){
    if(N)g=N.weiter();else if(!K.nextRound(g))return;
    save();neu();
  }

  function finish(){
    const [a,b]=g.score, won=a>b, r=g.res;
    zaehle(P,won?1:-1);lastHead='';
    const seite=N?x=>N.ende({...x,punkte:won?[0,2]:[1,3]}):x=>endScreen('watten',x,P);
    seite({win:won,pics:karlo(won?'cheer':'sad')+robo(false,false,COLOR[won?2:1],bildZu(won?2:1)),
      title:won?'Gewonnen!':'Diesmal leider nicht',
      text:`${won?`Du und ${nm(2)} gewinnt`:`${nm(1)} und ${nm(3)} gewinnen`}<br><b>${Math.max(a,b)} zu ${Math.min(a,b)}</b> nach ${g.runde} Runden.${r.fold?`<br>In der letzten Runde ${r.t?'habt ihr':'haben die Gegner'} aufgegeben.`:''}`,extra:tafel(g.score,`Runden <b>${g.runde}</b>`),
      hint:won?'':'Watten hat viel mit Glück zu tun. Nenne einen Schlag, den du doppelt hast, und spar dir starke Karten, wenn Resi schon vorne liegt.'});
  }

  const WHY={only:c=>`Du hast keine Wahl: Nur ${c} ist erlaubt.`,last:c=>`Das ist deine letzte Karte: ${c}.`,haupt:c=>`Spiel ${c}, deinen Hauptschlag! Alle müssen Trumpf oder einen Kritischen zugeben.`,
    sure:c=>`Spiel ${c}. Dagegen haben die Gegner wahrscheinlich nichts.`,strong:c=>`Spiel ${c}, deine stärkste Karte.`,wait:c=>`Spiel ${c}. Heb dir die starken Karten auf und schau, was dein Partner kann.`,
    partner:c=>`Leg ${c}. Dein Partner liegt vorne, also spar deine starken Karten.`,help:c=>`Nimm ${c}. Dein Partner liegt zwar vorne, aber mit einer schwachen Karte.`,lose:c=>`Leg ${c}. Diesen Stich kannst du nicht gewinnen, also gib die schwächste Karte her.`,
    cheap:c=>`Nimm ${c}. Das reicht gerade so für den Stich.`,take:c=>`Nimm ${c}. Da kommt wahrscheinlich keiner mehr drüber.`,fight:c=>`Nimm ${c}. Einen Versuch ist es wert.`,save:c=>`Leg ${c}. Hier würdest du wahrscheinlich noch überstochen, spar dir die guten Karten.`};
  // Karte aus dem Blatt ziehen (el = null: zurückstecken). canLay: auf dem Tisch erscheint der Platz zum Ablegen
  function pull(el,canLay){
    main.querySelectorAll('.hand .raus').forEach(x=>x.classList.remove('raus'));
    main.querySelector('.ablage')?.remove();
    if(!el)return;
    el.classList.add('raus');
    if(canLay){main.querySelector('.tisch').insertAdjacentHTML('beforeend','<button type="button" class="ablage" data-act="lay">Hier ablegen</button>');pop(main.querySelector('.ablage'))}
  }
  const darf=c=>mine()&&g.phase==='play'&&K.legal(g).includes(c);
  function refuse(el){
    shake(el);
    const my=mine();
    coachNo(g.phase==='trick'?'Der Stich ist fertig. Tipp auf „Weiter“.':g.phase==='rund'?'Die Runde ist vorbei. Tipp auf „Nächste Runde“.'
      :my&&g.phase==='schlag'?'Nenne zuerst den Schlag.':my&&g.phase==='trumpf'?'Nenne zuerst den Trumpf.':my&&g.phase!=='play'?'Entscheide zuerst: weiterspielen oder aufgeben?'
      :my?`Der Hauptschlag wurde als erste Karte ausgespielt. Du musst ${suitTxt(g.trumpf)} oder einen Kritischen legen, weil du so eine Karte hast.${el.dataset.card[1]===g.schlag?' Ein Blinder zählt hier nicht.':''}`:'Einen Moment, du bist noch nicht dran.');
  }

  main.onclick=e=>{
    const t=e.target.closest('button'), a=e.target.closest('[data-act]')?.dataset.act, c=e.target.closest('.hand [data-card]');
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(a==='order')return openDlg(`<div class="sheet-head"><h2>Wer schlägt wen?</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>${ansage(g)}${orderHtml(g,sorted(g.hands[0]))}`);
    if(a==='opts'){
      const redraw=()=>{if(!busy&&P.game){draw();step()}};
      return gameOpts({D:P,levelHint:'„Leicht“ macht absichtlich Fehler',redraw,start,
        extra:`<label class="set-row"><span>Kartenbild<small>gilt auch für Schafkopf</small></span><select id="oCards"><option value="bild">Bayerisch</option><option value="einfach">Einfach</option></select></label>`,
        bind(){$('oCards').value=einfach()?'einfach':'bild';$('oCards').onchange=e=>{setBild(e.target.value);ladeBilder();redraw()}}});
    }
    if(a==='next')return next();
    if(a==='runde')return naechsteRunde();
    if(a==='lay'){const el=main.querySelector('.hand .raus');if(el&&darf(el.dataset.card))zug({card:el.dataset.card});return}
    if(c){
      const my=mine()&&g.phase==='play', ok=darf(c.dataset.card);
      if(einfach()||my&&!ok){pull(null);return ok?zug({card:c.dataset.card}):refuse(c)}
      if(!c.classList.contains('raus'))pull(c,ok);     // 1. Tipp: aus dem Blatt ziehen
      else if(ok)zug({card:c.dataset.card});           // 2. Tipp: legen
      else pull(null);                                 // gerade nicht dran: nur angeschaut, zurückstecken
      return;
    }
    pull(null);
    if(!mine()||!t||t.disabled)return;
    if(t.dataset.rank)return zug({rank:t.dataset.rank});
    if(t.dataset.suit)return zug({suit:t.dataset.suit});
    if(t.dataset.hold)return zug({hold:t.dataset.hold==='1'});
    if(a==='raise')return zug({raise:true});
    if(a==='tip'){
      const m=K.advise(g), mut=K.wantRaise(g,0,K.chance(g,0),.72);
      tip={card:m.card,txt:WHY[m.why](cardTxt(m.card))+(mut?' Eure Chancen stehen gut: Du könntest vorher <b>erhöhen</b>.':'')};draw();
    }
  };
  if(N&&g.phase==='end')finish();
  else if(N?.frisch)neu();
  else if(g){note='Weiter geht’s, wo du aufgehört hast.';draw(true);step(900)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

/* ---------- Online mit Freunden (online-runde.js) ---------- */
// Wer antwortet auf Erhöhen und bei „Gespannt“? Normal der Nächste. Ist das ein Computer und sein Partner ein Mensch, entscheidet der Mensch. an = so viele Plätze weiter
function antwort(g,p,m,mensch){
  const t=m.raise?1-K.team(p):m.suit?K.tense(g):null;if(t===null)return m;
  const q=m.raise?(p+1)%4:K.team(g.lead)===t?g.lead:g.dealer, partner=(q+2)%4;
  return {...m,an:((!mensch(q)&&mensch(partner)?partner:q)-p+4)%4};
}
const runde=onlineRunde({id:'watten',D,plaetze:[4],game,figuren:[{name:'Leni',zeichen:'L'},...[1,2,3].map(p=>({name:NAME[p],zeichen:NAME[p][0]}))],
  platzText:i=>`Mannschaft ${K.team(i)+1}`,
  neu:(e,n,w)=>Object.assign(K.create(w),{online:true}),
  dran:amZug,auto:g=>g.phase==='trick'||g.phase==='rund',weiter:g=>g.phase==='trick'?K.collect(g):K.nextRound(g),
  zug:K.act,
  code:m=>m.rank?'r '+m.rank:m.suit?'s '+m.suit+(m.an===undefined?'':' '+m.an):m.raise?'e '+m.an:m.card?'k '+m.card:'h '+ +m.hold,
  lies(t){                                                              // kommt vom anderen Handy: nur genau diese Formen gelten
    if(!/^(r [AKOUZ987]|s [eghs]( [0-3])?|e [0-3]|h [01]|k [eghs][AKOUZ987])$/.test(t))return {};
    const [a,x,y]=t.split(' ');
    return a==='r'?{rank:x}:a==='s'?{suit:x,an:y&&+y}:a==='e'?{raise:true,an:+x}:a==='h'?{hold:x==='1'}:{card:x};
  },
  bot:(g,p,e)=>{
    const da=q=>typeof D.online.raum?.n?.[q]==='string';
    return denken('Watten','computer',{...g,hands:g.hands.map((h,q)=>q===p?h:h.map(()=>null))},e.stufe).then(m=>antwort(g,p,m,da));   // fremde Karten bekommt er nicht
  },
  drehen:K.drehen});

addGame({id:'watten',...course({id:'watten',name:'Watten',D,lessons:LESSONS,trump:K.isKrit,view:s=>s.sagt?ansage(s.sagt):'',hero:card('s7')+card('hK')+card('e7'),intro:'Das schnelle Spiel aus dem Wirtshaus. In etwa 10 Minuten kannst du mitspielen.',
    score:()=>`${D.won}-mal gewonnen`,rules,game,freunde:runde.zeile,seiten:{online:runde.seite},begonnen:g=>g.runde>1||g.gelegt.flat().length>0,
    stufen:{leicht:'Alle drei machen oft Fehler, auch deine Partnerin Resi.',mittel:'Alle drei spielen nach den üblichen Faustregeln.',schwer:'Alle drei merken sich jede Karte und rechnen voraus.'},fair:'Eine Partie geht bis 11 Punkte. Keiner schaut in fremde Karten, aber Glück gehört immer dazu.'})});
}
