/* Durak beibringen: Übersicht, Lektionen zum Mitmachen, Übungsspiel und Spickzettel.
   Die Regeln selbst stehen in durak-regeln.js. In einem Block { }, damit sich spätere Spiele nicht in die Quere kommen. */
{
const D=store.durak=Object.assign({done:{},help:true,level:'leicht',played:0,safe:0,game:null},store.durak);
const {beats,suit,rank}=Durak;
// Dein Regelwerk für neue Spiele (Bedeutung: siehe Kopf von durak-regeln.js). n = Spieler, du mitgezählt
const R=D.regeln=Object.assign({...Durak.REGELN},D.regeln);
const NAME=['Du','Sepp','Resi','Vroni'], COLOR=['','#93c5a3','#d6a3ba','#dcab7c'];

// Warum schlägt Karte c die Karte a nicht? (Erklärung bei einem falschen Tipp)
function whyNotBeat(c,a,trump){
  if(suit(a)===trump&&suit(c)!==trump)return `${cardTxt(a)} ist Trumpf. Dagegen hilft nur ein höherer Trumpf.`;
  if(suit(c)===suit(a))return `Die Farbe stimmt, aber ${cardTxt(c)} ist niedriger als ${cardTxt(a)}. Du brauchst eine höhere Karte.`;
  return `${cardTxt(c)} hat eine andere Farbe als ${cardTxt(a)}${trump?` und ist kein Trumpf (Trumpf ist ${suitTxt(trump)})`:''}. So geht es nicht.`;
}

/* ---------- Lektionen (Aufbau der Schritte: siehe lernen.js) ---------- */
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Das Ziel des Spiels',steps:[
  {info:1,title:'Es gibt keinen Gewinner …',text:'… nur einen Verlierer! „Durak“ ist russisch und heißt <b>Dummkopf</b>. Wer am Ende als Letzter noch Karten hat, ist der Durak.',show:['H7','S11','D14']},
  {info:1,title:'Einer greift an, einer wehrt ab',text:'Der <b>Angreifer</b> legt eine Karte auf den Tisch. Der <b>Verteidiger</b> muss sie schlagen. Schafft er das nicht, bekommt er die Karten auf die Hand. Und genau das willst du vermeiden.',pairs:[['C8','C10']]},
  {choice:1,q:'Wann bist du der Durak?',opts:['Wenn ich zuerst keine Karten mehr habe','Wenn ich am Ende noch Karten habe'],ok:1,good:'Genau. Also: Karten loswerden!',bad:'Andersherum: Keine Karten mehr zu haben ist gut. Wer am Ende noch welche hat, verliert.'}]},
 {id:'karten',name:'Die Karten',sub:'Welche Karte ist höher?',steps:[
  {info:1,title:'36 Karten, 4 Farben',text:`Es gibt ${suitTxt('S')}, ${suitTxt('C')}, ${suitTxt('H')} und ${suitTxt('D')}. Mit „Farbe“ meint man beim Kartenspielen dieses Zeichen, nicht Rot oder Schwarz.`,show:['S9','C9','H9','D9']},
  {info:1,title:'Von der 6 bis zum Ass',text:'Die 6 ist am schwächsten, das Ass am stärksten: <b>6 · 7 · 8 · 9 · 10 · Bube · Dame · König · Ass</b>. Auf den Karten steht kurz B, D, K und A.',show:['H6','H10','H11','H12','H13','H14']},
  {pick:1,q:'Tipp auf die <b>höchste</b> Karte.',hand:['S10','S12','S7','S11'],ok:['S12'],good:'Richtig, die Dame schlägt Bube, 10 und 7.',bad:'Noch nicht. Denk an die Reihenfolge: … 10, Bube, Dame, König, Ass.'},
  {pick:1,q:'Und jetzt auf die <b>niedrigste</b>.',hand:['D14','D9','D13','D8'],ok:['D8'],good:'Genau, die 8.',bad:'Es gibt noch eine niedrigere. Das Ass ist übrigens die höchste Karte, nicht die niedrigste.'}]},
 {id:'schlagen',name:'Karten schlagen',sub:'So wehrst du dich',steps:[
  {info:1,title:'Gleiche Farbe, höherer Wert',text:`Um eine Karte zu schlagen, legst du eine <b>höhere Karte der gleichen Farbe</b> darauf. Hier schlägt ${cardTxt('C10')} die ${cardTxt('C8')}.`,pairs:[['C8','C10']]},
  {pick:1,q:'Du wirst angegriffen. Welche Karte schlägt sie?',attack:'S8',hand:['S6','H12','S11','D9'],ok:['S11'],good:'Perfekt: gleiche Farbe und höher.'},
  {pick:1,q:'Und hier?',attack:'D10',hand:['D7','C14','H11','D13'],ok:['D13'],good:'Richtig! Das Kreuz Ass ist zwar hoch, hat aber die falsche Farbe.'},
  {choice:1,q:`Schlägt ${cardTxt('H13')} die ${cardTxt('S7')}?`,opts:['Ja, der König ist höher','Nein, andere Farbe'],ok:1,good:'Stimmt. Außer … Herz wäre Trumpf! Das kommt als Nächstes.',bad:'Leider nein. Die Farbe muss gleich sein. Ein hoher Wert allein reicht nicht.'}]},
 {id:'trumpf',name:'Der Trumpf',sub:'Die stärkste Farbe',steps:[
  {info:1,title:'Eine Farbe ist stärker als alle anderen',text:'Am Anfang wird eine Karte aufgedeckt. Ihre Farbe ist für das ganze Spiel <b>Trumpf</b>. Trümpfe erkennst du hier am orangen Stern ★.',show:['H9'],trump:'H'},
  {info:1,title:'Trumpf schlägt alles andere',text:`Selbst der kleinste Trumpf schlägt das höchste Ass einer anderen Farbe. Hier ist ${suitTxt('H')} Trumpf.`,pairs:[['S14','H6']],trump:'H'},
  {pick:1,q:`Trumpf ist ${suitTxt('H')}. Womit schlägst du das Ass?`,attack:'C14',trump:'H',hand:['C13','S14','H7','D12'],ok:['H7'],good:'Ja! Die kleine Herz 7 schlägt sogar ein Ass.'},
  {pick:1,q:'Achtung, jetzt wirst du mit einem Trumpf angegriffen!',attack:'H9',trump:'H',hand:['H7','S14','H11','C13'],ok:['H11'],good:'Genau. Gegen Trumpf hilft nur ein höherer Trumpf.'},
  {pick:1,q:'Hier gehen zwei Karten. Welche ist <b>schlauer</b>?',attack:'S7',trump:'H',hand:['S9','H6','D8','C10'],ok:['S9'],good:'Clever! Trümpfe sind wertvoll. Heb sie auf, solange es auch ohne geht.',badMap:{H6:'Das wäre erlaubt, aber schade um den Trumpf. Es geht auch ohne!'}}]},
 {id:'nachlegen',name:'Angreifen und nachlegen',sub:'Mehr Druck machen',steps:[
  {info:1,title:'Angreifen',text:'Als Angreifer legst du zuerst <b>irgendeine</b> Karte. Die erste Karte darfst du frei wählen.',show:['D7']},
  {info:1,title:'Nachlegen',text:'Wurde deine Karte geschlagen, darfst du weitermachen. Aber nur mit einem <b>Wert, der schon auf dem Tisch liegt</b>. Hier liegen eine 7 und eine 9, also darfst du jede 7 und jede 9 nachlegen.',pairs:[['D7','D9']]},
  {pick:1,q:'Welche <b>zwei</b> Karten darfst du nachlegen?',pairs:[['D7','D9']],hand:['S7','C13','H9','D8'],ok:['S7','H9'],good:'Beide gefunden! Die Farbe ist beim Nachlegen egal.',bad:'Dieser Wert liegt nicht auf dem Tisch. Erlaubt sind nur 7 und 9.'},
  {info:1,title:'Wann ist Schluss?',text:'Höchstens <b>6 Angriffe</b> pro Runde, und nie mehr, als der Verteidiger Karten hat. Du kannst jederzeit aufhören. Sind alle Karten geschlagen, kommen sie weg und sind aus dem Spiel.'}]},
 {id:'aufnehmen',name:'Aufnehmen',sub:'Wenn nichts mehr geht',steps:[
  {info:1,title:'Nicht schlimm!',text:'Kannst oder willst du eine Karte nicht schlagen, <b>nimmst du auf</b>: Alle Karten auf dem Tisch kommen auf deine Hand, auch die schon geschlagenen.',pairs:[['C7','C11'],['S11',null]]},
  {choice:1,q:`Trumpf ist ${suitTxt('H')}. Du hast nur noch diese Karten. Was tust du?`,attack:'S12',trump:'H',show:['S9','D13','C10'],opts:['Karo König legen','Aufnehmen'],ok:1,good:'Richtig, nichts davon schlägt die Dame.',bad:'Karo passt nicht zu Pik und ist hier auch kein Trumpf. Es bleibt nur Aufnehmen.'},
  {info:1,title:'Zwei Nachteile',text:'Nach dem Aufnehmen hast du mehr Karten, und der Angreifer <b>greift gleich noch einmal an</b>. Du bist also erst später dran. Außerdem darf er dir vorher noch passende Karten dazulegen.'}]},
 {id:'nachziehen',name:'Nachziehen und Wechsel',sub:'Was nach jeder Runde passiert',steps:[
  {info:1,title:'Wieder auf 6 Karten',text:'Nach jeder Runde zieht jeder vom Stapel, bis er wieder <b>6 Karten</b> hat. Zuerst der Angreifer, dann der Verteidiger. Wer schon 6 oder mehr hat, zieht nicht.'},
  {choice:1,q:'Du hast alles erfolgreich abgewehrt. Wer greift als Nächstes an?',opts:['Ich','Nochmal der andere'],ok:0,good:'Ja! Gute Verteidigung wird belohnt: Jetzt greifst du an.',bad:'Doch, du darfst! Wer alles abwehrt, greift als Nächster an.'},
  {info:1,title:'Das Ende',text:'Irgendwann ist der Stapel leer. Ab dann zieht niemand mehr nach, und es zählt: <b>Karten loswerden!</b> Wer übrig bleibt, ist der Durak. Haben beide gleichzeitig keine Karten mehr, ist es unentschieden.'}]},
 {id:'runde',name:'Zu dritt und zu viert',sub:'Mehr Spieler am Tisch',steps:[
  {info:1,kreis:{att:0,def:1},title:'Immer der Nächste',text:'Durak geht auch mit mehr Leuten. Gespielt wird im Uhrzeigersinn, und du greifst immer den <b>Nächsten</b> an. Hier ist das Sepp.'},
  {choice:1,kreis:{att:1},q:'Sepp greift an. Wer muss abwehren?',opts:['Resi','Vroni','Ich'],ok:0,good:'Genau, Resi sitzt als Nächste in der Runde.',bad:'Schau auf den Kreis: Nach Sepp kommt im Uhrzeigersinn Resi.'},
  {info:1,kreis:{att:1,def:2},title:'Wer greift danach an?',text:'Hat Resi alles <b>abgewehrt</b>, greift sie selbst an. Musste sie <b>aufnehmen</b>, setzt sie aus. Dann ist der Nächste nach ihr dran, hier Vroni.'},
  {choice:1,kreis:{att:3,def:0},q:'Vroni greift dich an, und du nimmst auf. Wer greift als Nächstes an?',opts:['Ich','Sepp','Nochmal Vroni'],ok:1,good:'Richtig. Du setzt aus, und nach dir kommt Sepp.',bad:'Wer aufnimmt, setzt aus. Dran ist dann der Spieler nach dir.'},
  {info:1,title:'Wer fertig ist, ist sicher',text:'Nach jeder Runde ziehen alle nach: zuerst der Angreifer, dann reihum, der Verteidiger zuletzt. Ist der Stapel leer und hast du keine Karten mehr, bist du <b>raus</b>. Der Letzte mit Karten ist der Durak.'}]},
 {id:'helfer',name:'Wer darf nachlegen?',sub:'Alle oder nur die Nachbarn',steps:[
  {info:1,kreis:{att:0,def:1,mit:[2,3]},title:'Die anderen machen mit',text:'Den Angriff beginnt immer nur <b>einer</b>. Danach dürfen auch die anderen passende Karten nachlegen. Der Hauptangreifer darf zuerst.'},
  {info:1,kreis:{att:0,def:1,mit:[2]},title:'Zwei Regeln sind üblich',text:'<b>Alle:</b> Jeder außer dem Verteidiger darf nachlegen.<br><b>Nur die Nachbarn:</b> Nur wer direkt neben dem Verteidiger sitzt. Sepps Nachbarn sind du und Resi, Vroni hat Pause. Zu dritt macht das keinen Unterschied.'},
  {choice:1,kreis:{att:1,def:2},q:'Es gilt „Nur die Nachbarn“. Sepp greift Resi an. Darfst du nachlegen?',opts:['Ja','Nein'],ok:1,good:'Stimmt. Du sitzt Resi gegenüber, nicht neben ihr.',bad:'Resis Nachbarn sind Sepp und Vroni. Du sitzt ihr gegenüber.'},
  {pick:1,q:'Es gilt „Alle“. Sepp greift Resi an, sie hat abgewehrt. Welche Karte darfst <b>du</b> nachlegen?',pairs:[['C8','C12']],hand:['H13','S12','D9','C7'],ok:['S12'],good:'Ja! Die Dame liegt schon auf dem Tisch.',bad:'Auch hier zählt nur, welche Werte auf dem Tisch liegen: 8 und Dame.'},
  {info:1,title:'Die Grenze bleibt',text:'Alle zusammen dürfen höchstens <b>6 Karten</b> legen, und nie mehr, als der Verteidiger auf der Hand hatte. Manche spielen in der allerersten Runde nur bis 5.'}]},
 {id:'schieben',name:'Schieben',sub:'Den Angriff weitergeben',steps:[
  {info:1,title:'Weitergeben statt abwehren',text:'Hast du eine Karte vom <b>gleichen Wert</b>, darfst du sie danebenlegen. Damit schiebst du den Angriff an den Nächsten weiter. Er muss jetzt <b>beide</b> Karten schlagen.',pairs:[['C7',null],['D7',null]]},
  {pick:1,q:'Du wirst angegriffen und willst <b>schieben</b>. Mit welcher Karte?',table:['C9'],cap:'Angriff',hand:['C11','H6','S9','D12'],ok:['S9'],good:'Genau, 9 auf 9. Jetzt hat der Nächste das Problem.',bad:'Zum Schieben brauchst du den gleichen Wert, also eine 9.',badMap:{C11:'Damit würdest du abwehren. Zum Schieben brauchst du eine 9.'}},
  {info:1,title:'Wann geht es nicht?',text:'Sobald du <b>eine Karte abgewehrt</b> hast, ist Schieben vorbei. Und der Nächste muss mindestens so viele Karten auf der Hand haben, wie dann auf dem Tisch liegen.'},
  {choice:1,q:`Die 9 hast du schon geschlagen, jetzt kommt ${cardTxt('H11')} dazu. Darfst du mit ${cardTxt('D11')} schieben?`,pairs:[['C9','C11'],['H11',null]],opts:['Ja, Bube auf Bube','Nein, zu spät'],ok:1,good:'Richtig. Du hast schon abgewehrt, also musst du weiter abwehren oder aufnehmen.',bad:'Der Wert würde passen. Aber du hast schon eine Karte abgewehrt, und dann geht Schieben nicht mehr.'},
  {info:1,title:'Du entscheidest',text:'Schieben ist eine <b>Hausregel</b>. Unter „Gegner und Regeln“ stellst du ein, wie du spielen willst. Frag vor einer echten Runde kurz, was gilt.'}]},
 {id:'tipps',name:'Drei einfache Tipps',sub:'So spielst du gleich besser',steps:[
  {info:1,title:'Die drei Tipps',text:'<b>1.</b> Greif mit <b>niedrigen</b> Karten an.<br><b>2.</b> Spar dir <b>Trümpfe</b> und Asse für das Ende auf.<br><b>3.</b> Wehre mit der <b>kleinsten</b> Karte ab, die reicht.'},
  {pick:1,q:`Trumpf ist ${suitTxt('D')}. Mit welcher Karte greifst du am besten an?`,trump:'D',hand:['S14','D6','C7','H13'],ok:['C7'],good:'Genau. Niedrig und kein Trumpf.',bad:'Erlaubt wäre es, aber es ist schade um die gute Karte. Such die niedrigste ohne Stern.',badMap:{D6:'Die 6 ist niedrig, aber ein Trumpf ★. Heb sie dir lieber auf.'}},
  {pick:1,q:'Und womit wehrst du am besten ab?',attack:'H8',trump:'D',hand:['H14','H10','D7','S9'],ok:['H10'],good:'Sehr gut! Du bist bereit für dein erstes Spiel.',badMap:{H14:'Geht, aber die 10 reicht auch. Das Ass kannst du später gut brauchen.',D7:'Geht, aber es klappt auch ohne Trumpf.'}}]}
];
/* ---------- Der runde Tisch (Aussehen: durak.css) ----------
   Von oben gesehen: du unten, dann im Uhrzeigersinn Sepp, Resi, Vroni. Der Pfeil am Tischrand zeigt vom Angreifer zum Verteidiger.
   HOCH = in welcher Höhe die Plätze links und rechts am Tisch sitzen (0 oben bis 1 unten), zu dritt etwas weiter oben */
const HOCH={2:.5,3:.4,4:.44}, platz=(n,p)=>n===2&&p?2:n===3&&p===2?3:p;          // Platz am Tisch: 0 unten, 1 links, 2 oben, 3 rechts
// Bahn des Pfeils: einmal um den Tisch, im Uhrzeigersinn ab unten Mitte. b, h = Tischgröße, r = Rundung, rand = Abstand vom Tischrand
function pfeil(n,att,def,b,h,r,rand=24,luecke=[52,46,b>500?150:96]){
  if(!b||att==null||def==null||att===def)return '';
  const x=rand,y=rand,X=b-rand,Y=h-rand,k=r-rand, bahn=document.createElementNS('http://www.w3.org/2000/svg','path');
  const d=`M${b/2} ${Y}H${x+k}A${k} ${k} 0 0 1 ${x} ${Y-k}V${y+k}A${k} ${k} 0 0 1 ${x+k} ${y}H${X-k}A${k} ${k} 0 0 1 ${X} ${y+k}V${Y-k}A${k} ${k} 0 0 1 ${X-k} ${Y}Z`;
  bahn.setAttribute('d',d);
  const ganz=bahn.getTotalLength(), links=b/2-x-k+Math.PI*k/2+Y-k-h*HOCH[n], ort=[0,links,ganz/2,ganz-links];   // Weg von dir bis zu jedem Platz
  const quer=p=>platz(n,p)%2?luecke[1]:luecke[0];                            // Abstand zu den Plaketten: oben und unten sind sie breiter, rechts neben der oberen liegen Karten
  let a=ort[platz(n,att)], z=ort[platz(n,def)];if(z<=a)z+=ganz;
  a+=platz(n,att)===2?luecke[2]:quer(att);z-=quer(def)+(def||b<300?0:26);if(z-a<14)return '';
  const punkt=l=>bahn.getPointAtLength((l+ganz)%ganz), e=punkt(z), v=punkt(z-5), w=Math.atan2(e.y-v.y,e.x-v.x)*180/Math.PI, teile=Math.max(2,Math.round((z-a)/5));
  const weg=Array.from({length:teile+1},(_,i)=>punkt(a+(z-7-a)*i/teile)).map(q=>`${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L');
  return `<path d="M${weg}" fill="none"/><path class="spitze" d="M2 0L-11 -8L-7 0L-11 8Z" transform="translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${w.toFixed(1)})"/>`;
}
// Bemalter Rand: rote Beeren und goldene Blätter, als zwei gestrichelte Linien rundherum
function zier(b,h,r,m=7){
  if(!b)return '';
  const k=2*(b+h-4*m)-8*(r-m)+2*Math.PI*(r-m), t=k/Math.round(k/26), q=`x="${m}" y="${m}" width="${b-2*m}" height="${h-2*m}" rx="${r-m}" fill="none"`;
  return `<rect class="blatt" ${q} stroke-dasharray="7 ${(t-7).toFixed(2)}" stroke-dashoffset="${(-t/2+3.5).toFixed(2)}"/><rect class="beere" ${q} stroke-dasharray=".1 ${(t-.1).toFixed(2)}"/>`;
}
const zierSvg=(...a)=>`<svg class="du-zier" aria-hidden="true">${zier(...a)}</svg>`;
const pfeilSvg=(...a)=>`<svg class="du-pfeil" aria-hidden="true">${pfeil(...a)}</svg>`;
// Kleiner Tisch für die Lektionen. att = greift an, def = wehrt ab, mit = darf nachlegen
const kreis=k=>`<div class="du-buehne du-klein" role="img" aria-label="${k.att!=null?`${NAME[k.att]}: Angreifer. `:''}${k.def!=null?`${NAME[k.def]}: Verteidiger.`:''}"><div class="du-tisch">${zierSvg(252,168,76,5)}${pfeilSvg(4,k.att,k.def,252,168,76,19,[42,44,44])}</div>${NAME.map((n,p)=>`<span class="geg du-p${p} ${p===k.att?'att':p===k.def?'def':''} ${k.mit&&p!==k.att&&p!==k.def&&!k.mit.includes(p)?'pause':''}">${robo(false,false,p?COLOR[p]:'#e9b949',n[0])}<span class="du-schild"><b>${n}</b><small>${p===k.att?'greift an':p===k.def?'wehrt ab':k.mit?k.mit.includes(p)?'legt nach':'Pause':''}</small></span></span>`).join('')}</div>`;

/* ---------- Spickzettel ---------- */
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Durak</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Karten loswerden. Wer am Ende noch welche hat, ist der Durak.</p>
    <h3>Reihenfolge</h3><p>6 · 7 · 8 · 9 · 10 · Bube · Dame · König · Ass</p>
    <h3>Wer fängt an?</h3><p>Wer den niedrigsten Trumpf auf der Hand hat.</p>
    <h3>Abwehren</h3><p>Höhere Karte der gleichen Farbe. Oder ein Trumpf ★. Gegen Trumpf hilft nur ein höherer Trumpf.</p>
    <h3>Nachlegen</h3><p>Nur Werte, die schon auf dem Tisch liegen. Höchstens 6 Angriffe und nie mehr, als der Verteidiger zu Beginn der Runde Karten hatte.</p>
    <h3>Nach der Runde</h3><p>Alles abgewehrt: Karten kommen weg, der Verteidiger greift als Nächster an.<br>Aufgenommen: Alle Karten auf die Hand, der Verteidiger setzt aus und der Nächste greift an.<br>Danach ziehen alle auf 6 Karten nach, der Angreifer zuerst, der Verteidiger zuletzt.</p>
    <h3>Zu dritt und zu viert</h3><p>Man greift immer den Nächsten im Uhrzeigersinn an. Den Angriff beginnt einer, danach dürfen die anderen nachlegen (alle oder nur die Nachbarn des Verteidigers).</p>
    <h3>Schieben</h3><p>Karte vom gleichen Wert danebenlegen, dann muss der Nächste alles abwehren. Geht nur, solange noch nichts abgewehrt ist und der Nächste genug Karten hat.</p>
    <h3>Gerade eingestellt</h3><p>${regelTxt(R)}. Ändern kannst du das unter „Gegner und Regeln“.</p>
    <h3>Gut zu wissen</h3><p>Durak hat viele Hausregeln. Frag vor einer echten Runde kurz, welche gelten.</p>`);
}

/* ---------- Gegner und Regeln (#durak/regeln) ---------- */
// Fertige Regelwerke: Name, Erklärung, Werte
const WERKE=[
  ['Grundregeln','Alle dürfen nachlegen, kein Schieben. Am besten zum Einsteigen.',{wer:'alle',schieben:false,erst5:false}],
  ['Nur die Nachbarn','Nachlegen darf nur, wer direkt neben dem Verteidiger sitzt. Abwehren wird leichter.',{wer:'nachbarn',schieben:false,erst5:false}],
  ['Mit Schieben','Angriffe kann man weitergeben. In der ersten Runde liegen höchstens 5 Karten.',{wer:'alle',schieben:true,erst5:true}]];
const werk=r=>WERKE.find(([,,w])=>Object.keys(w).every(k=>w[k]===r[k]));
const regelTxt=r=>`${r.n-1} Gegner, ${werk(r)?.[0]||'eigene Regeln'}`;
const regelLink=()=>`<a class="card el-link" href="#durak/regeln"><span class="g-txt"><b>Gegner und Regeln</b><span>${regelTxt(R)}</span></span><span class="go" aria-hidden="true">→</span></a>`;
function regelSeite(){
  const offen=D.game||D.partie.game;
  main.innerHTML=`<div class="hero-d"><h2>Gegner und Regeln</h2><p>Gilt für jedes neue Spiel.${offen?' Dein laufendes Spiel geht mit den alten Regeln weiter.':''}</p></div>
    <div class="card rg"><h3>Wie viele Computer-Gegner?</h3><div class="rg-n">${[2,3,4].map(n=>`<button type="button" class="btn" data-n="${n}">${n-1}</button>`).join('')}</div><p class="hint" id="rgN"></p></div>
    <h3 class="rg-h">Fertige Regelwerke</h3>
    ${WERKE.map(([n,t],i)=>`<button type="button" class="card rg-werk" data-werk="${i}"><i aria-hidden="true"></i><span class="g-txt"><b>${n}</b><span>${t}</span></span></button>`).join('')}
    <h3 class="rg-h">Oder einzeln einstellen</h3>
    <div class="card rg">
      <label class="set-row"><span>Wer darf nachlegen?<small>Den Angriff beginnt immer einer. Danach dürfen andere passende Karten dazulegen. Ein Unterschied ist es nur bei 3 Gegnern.</small></span><select id="rgWer"><option value="alle">Alle</option><option value="nachbarn">Nachbarn</option></select></label>
      <label class="set-row"><span>Schieben<small>Mit einer Karte vom gleichen Wert gibst du den Angriff weiter, statt abzuwehren.</small></span><input type="checkbox" id="rgSch"></label>
      <div class="rg-bsp"><span>${card('C7')}${card('D7')}</span><small>Angriff mit Kreuz 7, du legst Karo 7 daneben. Der Nächste muss jetzt beide schlagen.</small></div>
      <label class="set-row"><span>Sanfter Start<small>In der allerersten Runde höchstens 5 Angriffskarten statt 6.</small></span><input type="checkbox" id="rgE5"></label></div>
    <a class="btn wide" href="#durak/${D.partie.game?'partie':'stufen'}">${D.partie.game?'Partie fortsetzen':'Spielen'}</a><a class="btn ghost wide" href="#durak/spiel">${D.game?'Übungsspiel fortsetzen':'Übungsspiel mit Karlo'}</a>`;
  const zeig=()=>{
    main.querySelectorAll('[data-n]').forEach(b=>{const an=+b.dataset.n===R.n;b.classList.toggle('ghost',!an);b.setAttribute('aria-pressed',an)});
    $('rgN').textContent=R.n===2?'Du gegen den Computer. So lernst du es am leichtesten.':`Du gegen ${NAME.slice(1,R.n).join(', ').replace(/, ([^,]*)$/,' und $1')}. Jeder spielt für sich.`;
    main.querySelectorAll('[data-werk]').forEach(b=>{const an=WERKE[b.dataset.werk]===werk(R);b.classList.toggle('an',an);b.setAttribute('aria-pressed',an)});
    $('rgWer').value=R.wer;$('rgSch').checked=R.schieben;$('rgE5').checked=R.erst5;
  };
  const setz=w=>{Object.assign(R,w);save();zeig()};
  main.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>setz({n:+b.dataset.n}));
  main.querySelectorAll('[data-werk]').forEach(b=>b.onclick=()=>setz(WERKE[b.dataset.werk][2]));
  $('rgWer').onchange=e=>setz({wer:e.target.value});$('rgSch').onchange=e=>setz({schieben:e.target.checked});$('rgE5').onchange=e=>setz({erst5:e.target.checked});
  zeig();rise(main.children);
}

/* ---------- Übungsspiel ---------- */
function game(P){                                     // P: siehe Kopf von lernen.js
  const K=P.netz, nm=p=>K?K.name(p):NAME[p], bildZu=p=>K?K.zeichen(p):NAME[p][0];   // K = Online-Runde (online-runde.js), dann sitzen dort Freunde
  let g=Durak.alt(P.game), timer=null, note='', tip=null, busy=false, alive=true;
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  // Hand sortieren: nach Farbe und Wert, Trümpfe ganz rechts
  const sorted=h=>[...h].sort((a,b)=>(suit(a)===g.trump)-(suit(b)===g.trump)||'SHCD'.indexOf(suit(a))-'SHCD'.indexOf(suit(b))||rank(a)-rank(b));

  // bis 12 Karten eine Reihe, sonst zwei gleich lange
  const reihen=h=>h.length<13?[h]:[h.slice(0,Math.ceil(h.length/2)),h.slice(Math.ceil(h.length/2))];

  // Zu zweit heißt der Gegner „Der Computer“, sonst Sepp, Resi und Vroni
  const viele=()=>K||g.R.n>2;
  const wer=p=>p?viele()?nm(p):'Der Computer':'Du', wen=p=>p?viele()?nm(p):'den Computer':'dich';
  const dran=()=>Durak.turn(g)===0&&!busy;

  function start(){
    clearTimeout(timer);
    g=Durak.create(R);P.game=g;P.ord=null;save();tip=null;busy=false;
    note=erster();
    draw(true);step(viele()?1400:1000);
  }
  const erster=()=>g.firstTrump?`${wer(g.attacker)} ${g.attacker?'hat':'hast'} den niedrigsten Trumpf, ${cardTxt(g.firstTrump)}, und ${g.attacker?'fängt':'fängst'} an.`:g.attacker?`Keiner hat einen Trumpf. ${wer(g.attacker)} fängt an.`:'Keiner hat einen Trumpf. Du fängst an.';

  // Was sagt der Coach gerade?
  function coach(){
    const t=Durak.turn(g), l=t?[]:Durak.legal(g), d=g.def, a=g.attacker, offen=g.table.filter(x=>!x.d), o=offen[0];
    if(t<0)return [g.taking?`${wer(d)} ${d?'nimmt':'nimmst'} auf`:d?`${wer(d)} hat alles abgewehrt`:'Gut abgewehrt!','Die Runde ist vorbei.'];
    if(t&&g.phase==='defend')return [`${wer(t)} überlegt …`,offen.length>1?`${offen.length} Karten muss ${viele()?nm(t):'er'} schlagen.`:viele()?`Klappt die Abwehr gegen ${cardTxt(o.a)}?`:'Schafft er es, deine Karte zu schlagen?'];
    if(t){
      if(g.taking)return [`${wer(d)} ${d?'nimmt':'nimmst'} auf`,`${wer(t)} darf ${d?'':'dir '}noch passende Karten dazulegen.`];
      if(g.table.length)return [d?`${nm(d)} hat abgewehrt`:'Gut abgewehrt!',`${wer(t)} schaut, ob noch etwas zum Nachlegen da ist.`];
      return [`${wer(t)} greift ${viele()?wen(d)+' ':''}an`,d?Durak.raus(g,0)?'Du bist schon fertig und schaust zu.':Durak.werfer(g).includes(0)?'Danach darfst du passende Karten nachlegen.':'Du hast in dieser Runde Pause.':'Gleich siehst du die Karte.'];
    }
    if(g.phase==='defend'){
      const s=Durak.schiebbar(g), n=offen.length, schieb=s.length>0;
      if(schieb)return [n>1?`Wehr ${n} Karten ab`:'Du musst abwehren',`${l.length?`Schlag ${n>1?'alle':cardTxt(o.a)}, nimm auf`:'Nimm auf'} oder schieb:<br>${listOr(s.map(cardTxt))} geht weiter an ${wen(Durak.nach(g,0))}.`];
      if(n>1)return [`Wehr ${n} Karten ab`,`${l.length?'Schlag eine nach der anderen. Oder nimm alle auf.':'Keine deiner Karten passt. Tipp auf „Aufnehmen“.'}`];
      return ['Du musst abwehren',l.length?`Schlag ${cardTxt(o.a)} mit ${suit(o.a)===g.trump?'einem höheren Trumpf':`einer höheren Karte in ${suitTxt(suit(o.a))} oder mit einem Trumpf`}. Oder nimm auf.`:`Keine deiner Karten schlägt ${cardTxt(o.a)}. Tipp auf „Aufnehmen“.`];
    }
    if(!g.table.length)return [viele()?`Du greifst ${nm(d)} an`:'Du greifst an','Leg eine beliebige Karte, am besten eine niedrige.'];
    const r=listOr(Durak.tableRanks(g).map(rankName)), what=g.taking?`${wer(d)} nimmt auf`:viele()?`${nm(d)} hat abgewehrt`:'Deine Karte wurde geschlagen';
    if(l.length)return [what,`Du darfst nachlegen: ${r}. Oder tipp auf „Fertig“.`];
    return [what,Durak.full(g)?'Mehr Angriffe sind in dieser Runde nicht erlaubt. Tipp auf „Fertig“.':`Zum Nachlegen bräuchtest du ${r}. Hast du nicht, also tipp auf „Fertig“.`];
  }

  // Wer spielt gerade welche Rolle? Steht unter jeder Plakette (auch unter deiner)
  function rolle(p){
    if(Durak.raus(g,p)&&p!==g.def&&!g.table.some(x=>x.ap===p))return 'fertig';
    if(p===g.def)return g.taking?p?'nimmt auf':'nimmst auf':p?'wehrt ab':'wehrst ab';
    if(p===g.attacker)return p?'greift an':'greifst an';
    return viele()?!Durak.werfer(g).includes(p)?'Pause':!g.table.length?'':p?'legt nach':'legst nach':'';
  }
  // Ein Gegner am Tisch: Plakette, Schild mit Name und Rolle, davor seine verdeckten Karten (höchstens 6 gezeichnet, die Zahl stimmt immer)
  function gegner(p){
    const n=g.hands[p].length, ro=rolle(p), t=!busy&&Durak.turn(g)===p;
    return `<div class="geg du-p${platz(g.R.n,p)} ${ro==='fertig'?'fort':ro==='Pause'?'pause':p===g.def?'def':p===g.attacker?'att':''}" data-p="${p}">${robo(t,false,viele()?COLOR[p]:roboCol(P),viele()?bildZu(p):undefined)}
      <span class="du-schild"><b>${viele()?nm(p):'Computer'}</b><small>${ro}</small></span>
      <span class="du-blatt" style="--n:${Math.min(n,6)}">${g.hands[p].slice(0,6).map(()=>back()).join('')}</span><b class="cnt" aria-label="${n} Karten">${n}</b></div>`;
  }
  const ort=p=>kasten(main.querySelector(p?`.geg[data-p="${p}"] .robo`:'.du-ich'));
  // Tisch ausmessen (dafür muss er schon auf der Seite sein) und den Pfeil einzeichnen
  let mass=[];
  const pfeilHier=()=>pfeil(g.R.n,g.attacker,g.def,...mass);
  function messen(){
    const t=main.querySelector('.du-tisch');if(!t)return;
    mass=[t.offsetWidth,t.offsetHeight,parseFloat(getComputedStyle(t).borderTopLeftRadius)];
    t.querySelector('.du-zier').innerHTML=zier(...mass);t.querySelector('.du-pfeil').innerHTML=pfeilHier();
  }

  let lastHead='', lastPfeil='';
  // zog: wer nach der Runde wie viele Karten zieht [[Spieler, Anzahl], …]
  function draw(first,zog=[]){
    leiste();
    const old=first?new Map():spots(main);        // merken, wo jede Karte gerade liegt
    const mine=dran(), l=mine?[...Durak.legal(g),...Durak.schiebbar(g)]:[], [head,txt]=coach();
    const ro=rolle(0), html=`<div class="du-buehne du-${g.R.n}" style="--hoch-platz:${HOCH[g.R.n]}">
        <div class="du-tisch">${zierSvg(...mass)}<svg class="du-pfeil" aria-hidden="true">${pfeilHier()}</svg></div>
        ${g.hands.map((h,p)=>p?gegner(p):'').join('')}
        <div class="field ${g.table.length>3?'voll':''}">${g.table.length?g.table.map(t=>pairHtml([t.a,t.d],g.trump)).join(''):'<span class="empty">Der Tisch ist leer</span>'}</div>
        <div class="stock"><span class="deck">${g.deck.length?card(g.trumpCard,{trump:g.trump,cls:'tcard'})+(g.deck.length>1?back('top'):''):''}</span></div>
        <div class="du-info"><small>Trumpf</small><b>${ico(g.trump)}${SUIT_NAME[g.trump]}</b><small>${g.deck.length?`noch ${g.deck.length}`:'Stapel leer'}</small></div>
        <div class="du-ich ${g.def===0?'def':g.attacker===0?'att':''} ${mine?'dran':''}"><b>Du</b>${ro?`<small>${ro}</small>`:''}<i class="cnt" aria-label="${g.hands[0].length} Karten">${g.hands[0].length}</i></div></div>
      ${coachHtml({real:P.real&&P.level,mine,tip:tip?.txt,note,head,txt:P.help||!mine?txt:''})}
      <div class="acts ${P.real?'eins':''}">${P.real?'':`<button type="button" class="btn ghost" data-act="tip" ${mine?'':'disabled'}>💡 Tipp</button>`}
        ${mine&&g.phase==='defend'?`<button type="button" class="btn ${l.length?'ghost':''}" data-act="take">Aufnehmen</button>`:`<button type="button" class="btn ${l.length?'ghost':''}" data-act="done" ${mine&&Durak.canDone(g)?'':'disabled'}>Fertig</button>`}</div>
      <div class="hand blatt">${reihen(ordne(P,g.hands[0],sorted,true)).map(R=>`<div class="reihe" style="--k:${R.length}">${R.map(c=>card(c,{trump:g.trump,btn:1,cls:(P.help&&mine?(l.includes(c)?'can':'off'):'')+(tip?.card===c?' tipped':'')})).join('')}</div>`).join('')}</div>`;
    if(first){main.innerHTML=html;messen()}else umbau(html);                           // siehe effekte.js
    animate(old,first,zog,head);
  }
  const takt=()=>viele()?110:150;                                            // Abstand zwischen zwei gezogenen Karten
  /* Karten bewegen: Was schon da war, gleitet an den neuen Platz. Neue Handkarten kommen verdeckt vom Stapel,
     neue Karten auf dem Tisch kommen verdeckt von dem, der sie gelegt hat, und drehen sich um. */
  function animate(old,first,zog,head){
    const deck=main.querySelector('.deck'), neu=[...main.querySelectorAll('.hand .pc')].filter(el=>{const o=old.get(el.dataset.id);if(o)flyFrom(el,o);return !o});
    const folge=first?[0,1,2,3,4,5].flatMap(i=>g.hands.map((h,p)=>p).filter(p=>g.hands[p].length>i)):zog.flatMap(([p,k])=>Array(k).fill(p));
    const wer0=`${g.attacker}>${g.def}`;if(!first&&wer0!==lastPfeil)anim(main.querySelector('.du-pfeil'),[{opacity:0},{opacity:1}],450,250);lastPfeil=wer0;
    folge.forEach((p,i)=>{
      const t=first?viele()?55:80:takt();
      if(!p)ziehen(deck,neu.shift(),i,{flip:true,takt:t});
      else ziehen(deck,main.querySelector(`.geg[data-p="${p}"] .du-blatt`),i,{takt:t,zu:true});
    });
    const von=new Map(g.table.flatMap(t=>[[t.a,t.ap??g.attacker],[t.d,g.def]]));
    main.querySelectorAll('.field .pc').forEach(el=>{
      const o=old.get(el.dataset.id);
      if(o)return flyFrom(el,o,{lift:o.el!==el?40:0});
      const r=ort(von.get(el.dataset.id));flyFrom(el,{left:r.left+10,top:r.top+4,width:24,height:34},{flip:true,ms:560});
    });
    if(head!==lastHead){pop(main.querySelector('.bubble'));lastHead=head}
    if(first&&g.deck.length)zGlanz([main.querySelector('.tcard')],folge.length*(viele()?55:80)+300);   // Schau her, das ist Trumpf
    if(tip)hopSmall(main.querySelector('.karlo'),true);
  }

  // Einen Zug ausführen – egal ob von dir oder vom Computer
  function move(m){
    const p=Durak.turn(g);
    if(K){const neu=K.tu(m);if(!neu)return;g=neu}else if(!Durak.apply(g,m))return;
    tip=null;
    note=m.act==='schieb'?`${wer(p)} ${p?'schiebt':'schiebst'} mit ${cardTxt(m.card)} weiter an ${wen(g.def)}.`:p&&m.card?`${viele()?nm(p):'Computer'}: ${cardTxt(m.card)}`:'';
    save();draw();step(m.act==='done'?-900:0);
    if(m.card)wirkung(m,p);
  }
  /* Kleine Effekte (zauber.js), wenn die Karte liegt: Ein Trumpf sticht mit Lichtstreif, beim Schieben zeigt ein Ring, wen es jetzt trifft */
  const buehne=()=>main.querySelector('.du-buehne'), sitz=p=>main.querySelector(p?`.geg[data-p="${p}"] .robo`:'.du-ich');
  function wirkung(m,p){
    const t=g.table.find(x=>x.d===m.card), el=main.querySelector(`.field [data-id="${m.card}"]`);
    if(t&&suit(m.card)===g.trump&&suit(t.a)!==g.trump&&el)zGlanz([el],p?520:420);
    if(m.act==='schieb')zRing(buehne(),sitz(g.def),480,1.9);
  }
  // Nach dem Abräumen: war ein Stapel gerade noch da, ist er jetzt leer? Ist jemand fertig geworden? Hast du viel abgewehrt?
  function runde(vorher,wehrte){
    const b=buehne(), neu=g.hands.map((h,p)=>p).filter(p=>p&&!vorher.raus.includes(p)&&Durak.raus(g,p));
    neu.forEach(p=>{zRing(b,sitz(p),200,1.9);zFunken(b,sitz(p),14,220)});
    if(vorher.deck&&!g.deck.length)zRuf(b,'Endspiel',250,1300);
    else if(wehrte>2)zRuf(b,'Abgewehrt',100,1100);
  }
  // Wer ist dran? Computer warten kurz, damit man mitkommt. Ist die Runde vorbei, wird abgeräumt
  function step(extra=0){
    if(g.over)return;
    if(g.phase==='ende')return later(raeumen,Math.max(150,1050+extra));
    if(Durak.turn(g)<1)return;
    const bei=g, zug=K?K.zugVon():denken('Durak','computer',g,P.level);                   // rechnet schon während der Pause
    later(async()=>{const m=await zug;if(alive&&g===bei&&!g.over)move(m)},Math.max(400,(viele()?1200:1400)+extra));
  }
  // Karten vom Tisch: nimmst DU auf, fliegen sie beim Neuzeichnen in deine Hand. Sonst zu dem, der aufnimmt, oder seitlich weg
  function raeumen(){
    const d=g.def, nahm=g.taking, ich=nahm&&!d, bei=g;
    busy=true;
    if(!ich){
      const to=ort(d), felder=[...main.querySelectorAll('.field .pc')], r=felder.map(kasten);
      felder.forEach((el,i)=>{const a=anim(el,[{opacity:1},nahm?{transform:`translate(${to.left+20-r[i].left}px,${to.top-r[i].top}px) rotate(-20deg) scale(.4)`,opacity:.2}:{transform:`translate(${innerWidth/lupe(main)-r[i].left}px,-40px) rotate(${140+i*30}deg)`,opacity:0}],480,i*35);if(a)a.effect.updateTiming({fill:'both'})});
    }
    later(()=>{
      if(g!==bei)return;
      const vorher=Durak.raus(g,0), alt={deck:g.deck.length,raus:g.hands.map((h,p)=>p).filter(p=>Durak.raus(g,p))}, wehrte=!nahm&&!d?g.table.length:0;
      if(K)g=K.weiter();else Durak.raeum(g);
      busy=false;
      if(g.over||!K&&viele()&&Durak.raus(g,0))return finish(vorher||!g.over);   // online schaust du zu, bis der Durak feststeht
      const a=g.attacker, an=viele()?` ${wen(g.def)}`:'';
      note=nahm?viele()?`${wer(d)} ${d?'nimmt':'nimmst'} auf und setzt aus. ${a?`${nm(a)} greift`:'Du greifst'}${an} an.`:d?'Der Computer hat aufgenommen. Du greifst noch einmal an.':'Du hast aufgenommen. Der Computer greift noch einmal an.'
        :`${d?`${wer(d)} hat alles abgewehrt.`:'Alles abgewehrt!'} Die Karten sind raus, jetzt ${a?`greift ${viele()?nm(a):'er'}`:'greifst du'}${an} an.`;
      const zahl=g.zog.reduce((s,[,k])=>s+k,0);
      save();draw(false,g.zog);runde(alt,wehrte);step(Math.max(0,zahl*takt()-500));            // Computer wartet, bis alle Karten gezogen sind
    },calm.matches||ich?60:560);
  }

  // sicher = du warst schon fertig, während andere noch Karten hatten. Den Rest machen die Computer sofort unter sich aus
  function finish(sicher){
    for(let i=0;i<3000&&!g.over;i++)Durak.apply(g,Durak.advise(g));
    const l=g.loser, erg=l===0?-1:l===null&&!sicher?0:1;
    if(!P.real&&erg>=0)D.safe++;
    const seite=K?x=>K.ende({...x,hint:undefined,punkte:l===null?[]:[l]}):x=>endScreen('durak',x,P);
    zaehle(P,erg);
    lastHead='';
    const plak=(p,hut)=>viele()?robo(false,hut,COLOR[p],bildZu(p)):robo(false,hut,roboCol(P));
    seite(!erg?{pics:karlo('happy')+plak(1),title:'Unentschieden!',text:viele()?'Die Letzten haben gleichzeitig ihre letzten Karten gelegt. Es gibt keinen Durak.':'Ihr habt gleichzeitig eure letzten Karten gelegt.'}
      :erg>0?{pics:karlo('cheer')+plak(l??1,l!==null),title:l===null?'Du bist fertig!':`${wer(l)} ist der Durak!`,text:'Du bist alle Karten losgeworden. Stark gespielt!',win:true}
      :{pics:karlo('sad',true)+(viele()?g.hands.map((h,p)=>p?plak(p):'').join(''):plak(1)),title:'Diesmal bist du der Durak',text:`Dir ${g.hands[0].length===1?'ist 1 Karte':`sind ${g.hands[0].length} Karten`} übrig geblieben. Das passiert jedem, nochmal!`,hint:'Tipp: Heb dir Trümpfe für das Ende auf, wenn der Stapel leer ist.'});
  }

  const WHY={none:'Du kannst nicht abwehren. Nimm auf.',saveTrump:'Dafür müsstest du einen starken Trumpf opfern. So früh im Spiel ist Aufnehmen oft besser.',full:'Es geht keine Karte mehr. Tipp auf „Fertig“.',nothing:'Du hast nichts zum Nachlegen. Tipp auf „Fertig“.',keep:'Deine passenden Karten sind zu wertvoll. Heb sie auf und tipp auf „Fertig“.'};
  function showTip(){
    const m=Durak.advise(g), c=m.card&&cardTxt(m.card);
    const txt=!c?WHY[m.why]:{mustTrump:`Nimm ${c}. Das ist die kleinste Karte, die reicht. Ohne Trumpf geht es nicht.`,cheapest:`Nimm ${c}. Das ist die kleinste Karte, die reicht.`,onlyTrump:`Du hast nur Trümpfe. Nimm den kleinsten: ${c}.`,
      schieb:`Schieb mit ${c} weiter. Dann muss sich ${viele()?nm(Durak.nach(g,0)):'der Computer'} darum kümmern.`,
      lowest:`Greif mit ${c} an. Das ist deine schwächste Karte.`,giveMore:`Leg ${c} dazu. So wirst du eine Karte los und ${viele()?nm(g.def):'der Computer'} bekommt eine mehr.`,pressure:`Leg ${c} nach. Du wirst eine Karte los und machst Druck.`}[m.why];
    tip={txt,card:m.card};draw();
  }
  // Tipp auf eine Karte, die nicht geht: erklären, warum
  function refuse(c,el){
    shake(el);
    let txt;
    if(!dran())txt=viele()?'Einen Moment, du bist gerade nicht dran.':'Einen Moment, der Computer ist gerade dran.';
    else if(g.phase==='defend')txt=g.R.schieben&&rank(c)===rank(g.table[0].a)?g.table.some(t=>t.d)?'Schieben geht nicht mehr, du hast schon eine Karte abgewehrt.':'Schieben geht hier nicht: Der Nächste hat zu wenig Karten, oder es liegen schon genug.':whyNotBeat(c,Durak.open(g).a,g.trump);
    else txt=Durak.full(g)?'In dieser Runde sind keine weiteren Angriffe erlaubt. Tipp auf „Fertig“.':`${cardTxt(c)} passt nicht. Zum Nachlegen brauchst du einen Wert vom Tisch: ${listOr(Durak.tableRanks(g).map(rankName))}.`;
    coachNo(txt);
  }
  function opts(){
    gameOpts({D:P,hand:true,levelHint:'„Leicht“ macht absichtlich Fehler',redraw:()=>{if(!busy&&!g.over)draw()},start,
      extra:`<p class="hint">Dieses Spiel: ${regelTxt(g.R)}.</p><h3>Kartendesign</h3>${blattWahl()}${P.real?'':'<a class="btn ghost wide" href="#durak/regeln">Gegner und Regeln ändern</a>'}`});
  }
  // Karte antippen. Kann sie beides (abwehren und schieben), wird kurz gefragt
  function legen(c,el){
    const kann=dran()&&Durak.legal(g).includes(c), sch=dran()&&Durak.schiebbar(g).includes(c);
    if(!kann&&!sch)return refuse(c,el);
    if(kann!==sch)return move({act:kann?'play':'schieb',card:c});
    openDlg(`<div class="sheet-head"><h2>Was machst du mit ${cardTxt(c)}?</h2></div><button type="button" class="btn wide" data-w="schieb">Weiterschieben an ${wen(Durak.nach(g,0))}</button>
      <button type="button" class="btn ghost wide" data-w="play">Damit abwehren</button><button type="button" class="btn ghost wide" data-close>Doch nicht</button>`);
    $('dlg').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{closeDlg();if(alive&&dran()&&g.phase==='defend')move({act:b.dataset.w,card:c})});
  }

  ordnen('.hand',P);
  main.onclick=e=>{
    const a=e.target.closest('[data-act]')?.dataset.act, c=e.target.closest('.hand [data-card]');
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(a==='opts')return opts();
    if(g.over)return;
    if(c)return legen(c.dataset.card,c);
    if(!dran())return;
    if(a==='tip')showTip();
    else if(a==='take'&&g.phase==='defend'||a==='done'&&Durak.canDone(g))move({act:a});
  };
  if(K?.frisch){note=erster();draw(true);step(1400)}
  else if(g){note='Weiter geht’s, wo du aufgehört hast.';draw(true);step(1000)}else start();
  addEventListener('resize',messen);
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null;removeEventListener('resize',messen)};
}

/* ---------- Online mit Freunden (online-runde.js) ---------- */
const JN=[['nein','Nein'],['ja','Ja']];
const runde=onlineRunde({id:'durak',D,plaetze:[2,3,4],zaehlt:'So oft Durak',verliert:true,game,figuren:[{name:'Leni',zeichen:'L'},...[1,2,3].map(p=>({name:NAME[p],zeichen:NAME[p][0]}))],
  einst:[{k:'wer',text:'Wer darf nachlegen?',werte:[['alle','Alle'],['nachbarn','Nur Nachbarn']],std:'alle'},{k:'schieben',text:'Schieben erlaubt',werte:JN,std:'nein'},{k:'erst5',text:'Erste Runde nur 5 Angriffe',werte:JN,std:'nein'}],
  neu:(e,n)=>Durak.create({n,wer:e.wer,schieben:e.schieben==='ja',erst5:e.erst5==='ja'}),
  dran:Durak.turn,auto:g=>!g.over&&g.phase==='ende',weiter:Durak.raeum,
  zug:(g,m)=>['play','schieb','take','done'].includes(m.act)&&Durak.apply(g,m),
  code:m=>m.card?m.act+' '+m.card:m.act,lies:t=>{const [act,card]=t.split(' ');return {act,card}},
  bot:(g,p,e)=>denken('Durak','computer',g,e.stufe),
  drehen(g,k,n){
    const s=p=>onlineRunde.sitz(p,k,n);
    return {...g,hands:onlineRunde.rolle(g.hands,k),known:onlineRunde.rolle(g.known,k),attacker:s(g.attacker),def:s(g.def),dran:s(g.dran),loser:s(g.loser),fertig:g.fertig.map(s),table:g.table.map(t=>({...t,ap:s(t.ap)})),zog:g.zog?.map(([p,x])=>[s(p),x])};
  }});

addGame({id:'durak',...course({id:'durak',name:'Durak',D,lessons:LESSONS,get hero(){return card('S11')+card('H14')+card('D7')},intro:'Das beliebte russische Kartenspiel. Du lernst es Schritt für Schritt, in kurzen Lektionen.',
    score:()=>`${D.safe}-mal nicht der Durak`,rules,game,freunde:runde.zeile,zusatz:()=>regelLink()+blattZeile(),seiten:{regeln:regelSeite,online:runde.seite},view:s=>s.kreis?kreis(s.kreis):'',begonnen:g=>g.table.length>0||g.out>0||g.deck.length<36-6*g.hands.length,
    stufen:{leicht:'Macht immer wieder Fehler. Gut für die ersten Partien.',mittel:'Spielt vernünftig und passt auf seine Trümpfe auf.',schwer:'Merkt sich jede Karte und rechnet voraus.'},fair:'Fair gespielt: Der Computer schaut nie in deine Karten.',whyNot:(c,s)=>whyNotBeat(c,s.attack,s.trump)})});
}
