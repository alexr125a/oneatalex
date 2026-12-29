/* Schafkopf beibringen: Lektionen, Übungsspiel zu viert, Spickzettel.
   Regeln und Computer-Mitspieler stehen in schafkopf-regeln.js, der Lektions-Baukasten in lernen.js. */

/* ---------- Karten auf dem Tisch: gemeinsam für Schafkopf und Watten ----------
   Reiner Schmuck wie in zauber.js: Das Spiel wartet nicht darauf, und alles räumt sich selbst weg */
// Karte setzt auf: Der Schatten wird im Anflug dichter, bei der Landung gibt sie kurz nach. wann = Dauer des Flugs
function skSetzen(slot,wann){
  if(calm.matches||!slot)return;
  slot.animate([{opacity:0,transform:'scale(1.25)',offset:0},{opacity:0,transform:'scale(1.25)',offset:.45}],{duration:wann,easing:'ease-in',pseudoElement:'::before'});
  slot.animate([{transform:'scale(.955)',offset:.4}],{duration:230,delay:wann-50,easing:'ease-out'});
}
// Stich einsammeln: Die Karten rutschen auf der Gewinnerkarte zusammen, drehen sich um und wandern verdeckt zum Gewinner (zusammen 540 ms)
function skSammeln(tisch,ziel){
  if(calm.matches)return;
  const z=kasten(ziel), w=kasten(tisch.querySelector('.slot.win .pc')), mitte=r=>[r.left+r.width/2,r.top+r.height/2], [zx,zy]=mitte(z), [wx,wy]=mitte(w);
  [...tisch.querySelectorAll('.slot .pc')].map(el=>[el,mitte(kasten(el)),el.closest('.win')?1.08:1]).forEach(([el,[x,y],s],i)=>{   // die Gewinnerkarte ist schon etwas größer (.win)
    const ort=(a,b,r,g)=>`translate(${(a-x)/s}px,${(b-y)/s}px) rotate(${r}deg) scale(${g})`, um=document.createElement('span');
    um.className='cover';el.append(um);
    el.animate([{transform:'none',easing:'cubic-bezier(.4,0,.2,1)'},{transform:ort(wx+i*2-3,wy+i-2,i*5-8,.94),offset:.42,easing:'cubic-bezier(.5,0,.6,1)'},{transform:ort(zx,zy,i*4-24,.36),opacity:1,offset:.93},{transform:ort(zx,zy,i*4-24,.34),opacity:0}],{duration:540,fill:'both'});
    um.animate([{opacity:0},{opacity:0,offset:.36},{opacity:1,offset:.5},{opacity:1}],{duration:540,fill:'both'});
  });
  // Schatten und goldener Rahmen bleiben nicht zurück
  tisch.querySelectorAll('.slot').forEach(s=>{for(const pseudoElement of s.matches('.win')?['::before','::after']:['::before'])s.animate([{},{opacity:0,offset:.25},{opacity:0}],{duration:560,fill:'forwards',pseudoElement})});
}
// Kleiner Text steigt neben einem Platz oder einer Karte auf („+15“, „Maxi“)
function skPlus(tisch,aus,text,wann=0){
  if(calm.matches||!aus)return;
  const e=zTeil('sk-plus',text), b=zPlatz(tisch,aus);tisch.append(e);
  e.style.left=Math.max(4,Math.min(tisch.clientWidth-e.offsetWidth-4,b.x+b.w/2-e.offsetWidth/2))+'px';e.style.top=b.y-6+'px';
  e.animate([{opacity:0,transform:'translateY(12px) scale(.7)'},{opacity:1,transform:'none',offset:.2},{opacity:1,transform:'translateY(-4px)',offset:.72},{opacity:0,transform:'translateY(-14px)'}],{duration:1150,delay:wann,easing:'ease-out',fill:'both'}).onfinish=()=>e.remove();
}
{
const D=store.schafkopf=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,dealer:null,cards:'bild',game:null},store.schafkopf);
const K=Schafkopf, SAU={type:'sau'}, TR=c=>K.isTrump(SAU,c), NONE=()=>false;     // NONE = keine Sterne zeigen (sonst wäre die Lösung verraten)
const NAME=['Du','Sepp','Resi','Vroni'], COLOR=['','#1f7048','#a03765','#a5530f'];   // kräftig, weil die Bierdeckel hell sind
const FARBE=s=>suitTxt(s), SAUNAME={e:'die Alte',g:'die Blaue',s:'die Bumpl'};
const gameName=G=>G.type==='sau'?`Sauspiel: ${SUIT_NAME[G.suit]}-Sau`:G.type==='wenz'?'Wenz':`${SUIT_NAME[G.suit]}-Solo`;

/* ---------- Lektionen (Aufbau der Schritte: siehe lernen.js) ---------- */
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Vier Spieler, acht Stiche',steps:[
  {info:1,title:'Servus!',text:'Schafkopf ist das Kartenspiel aus Bayern. Ihr seid zu <b>viert</b>, und jeder bekommt <b>8 Karten</b>. Keine Sorge: Es klingt am Anfang kompliziert, aber wir gehen Schritt für Schritt.',show:['eO','gA','hU','sZ']},
  {info:1,title:'Stiche machen',text:'Reihum legt jeder <b>eine Karte</b>. Die stärkste gewinnt alle vier. Das nennt man einen <b>Stich</b>. Wer ihn gewinnt, spielt die nächste Karte aus. Nach 8 Stichen ist Schluss.',table:['e9','eK','eA','e7'],cap:'Ein Stich'},
  {info:1,title:'Meistens 2 gegen 2',text:'Einer sagt „<b>Ich spiele</b>“ und bekommt einen Partner. Das Lustige: Am Anfang weiß nur der Partner selbst, dass er es ist!'},
  {choice:1,q:'Was gewinnst du mit der stärksten Karte?',opts:['Den Stich, also alle vier Karten','Nur meine eigene Karte zurück'],ok:0,good:'Genau. Und in den Karten stecken Punkte!',bad:'Besser: Du bekommst alle vier Karten, die auf dem Tisch liegen.'}]},
 {id:'karten',name:'Die Karten',sub:'Eichel, Gras, Herz, Schellen',steps:[
  {info:1,title:'Vier Farben',text:`${FARBE('e')}, ${FARBE('g')}, ${FARBE('h')} und ${FARBE('s')}. Mit „Farbe“ meint man dieses Zeichen.`,show:['e9','g9','h9','s9'],trump:NONE},
  {info:1,title:'Acht Werte',text:'<b>Sau</b> (A), <b>Zehn</b>, <b>König</b> (K), <b>Ober</b> (O), <b>Unter</b> (U), dann 9, 8 und 7. Die Sau ist das Ass. Warum sie so heißt? Auf alten Karten ist wirklich ein Schwein drauf.',show:['eA','eZ','eK','eO','eU','e9','e8','e7'],trump:NONE},
  {pick:1,q:'Tipp auf die <b>Schellen-Sau</b>.',hand:['sZ','eA','sA','gA'],trump:NONE,ok:['sA'],good:'Richtig! Schellen ist das runde Glöckchen.',bad:'Noch nicht. Die Sau hat das A, und Schellen ist das runde Glöckchen.'},
  {pick:1,q:'Und wo ist der <b>Gras-Ober</b>?',hand:['gU','eO','gO','hO'],trump:NONE,ok:['gO'],good:'Genau, das grüne Blatt mit dem O.',bad:'Such das grüne Blatt mit dem O für Ober.'}]},
 {id:'augen',name:'Augen zählen',sub:'Die Punkte in den Karten',steps:[
  {info:1,title:'Punkte heißen „Augen“',text:'Sau <b>11</b> · Zehn <b>10</b> · König <b>4</b> · Ober <b>3</b> · Unter <b>2</b> · 9, 8 und 7 <b>nichts</b>.',show:['gA','gZ','gK','gO','gU','g9'],trump:NONE},
  {info:1,title:'61 gewinnt',text:'Im ganzen Spiel stecken <b>120 Augen</b>. Wer das Spiel angesagt hat, braucht mit seinem Partner mehr als die Hälfte, also mindestens <b>61</b>. Den Gegnern reichen 60.'},
  {pick:1,q:'Welche Karte bringt die <b>meisten Augen</b>?',hand:['eO','eK','gZ','s9'],trump:NONE,ok:['gZ'],good:'Ja, die Zehn mit 10 Augen. Der Ober ist zwar stark, zählt aber nur 3.',bad:'Stark und wertvoll ist hier nicht dasselbe. Welche Karte hat die meisten Augen?'},
  {choice:1,q:'Wie viele Augen stecken in diesem Stich?',table:['gA','gZ','gK','g7'],cap:'Der Stich',trump:NONE,opts:['21','25','14'],ok:1,good:'Stimmt: 11 + 10 + 4 + 0 = 25. Ein richtig fetter Stich!',bad:'Rechne nach: Sau 11, Zehn 10, König 4, Sieben 0.'}]},
 {id:'trumpf',name:'Die Trümpfe',sub:'Ober, Unter und Herz',steps:[
  {info:1,title:'Trumpf sticht alles',text:'Im normalen Spiel sind <b>alle Ober, alle Unter und alle Herz-Karten</b> Trumpf. Das sind 14 Stück! Du erkennst sie am Stern ★.',show:['eO','sU','hA','h7']},
  {info:1,title:'Zuerst die Ober',text:'Die vier Ober sind die stärksten Karten. Ihre Reihenfolge: <b>Eichel, Gras, Herz, Schellen</b>. Der Eichel-Ober schlägt einfach alles. Man nennt ihn „den Alten“.',show:['eO','gO','hO','sO']},
  {info:1,title:'Dann Unter, dann Herz',text:'Danach kommen die vier Unter, wieder <b>Eichel, Gras, Herz, Schellen</b>. Ganz am Ende das übrige Herz: Sau, Zehn, König, 9, 8, 7.',show:['eU','gU','hU','sU','hA','hZ','hK','h9']},
  {pick:1,q:'Finde <b>alle drei</b> Trümpfe.',hand:['gO','gA','h7','eU','sK'],trump:NONE,ok:['gO','h7','eU'],good:'Alle gefunden: ein Ober, ein Unter und ein Herz.',bad:'Das ist kein Trumpf. Trumpf sind nur Ober, Unter und Herz.'},
  {pick:1,q:'Welcher Trumpf ist der <b>stärkste</b>?',hand:['hA','sO','eU','hZ'],ok:['sO'],good:'Richtig. Selbst der schwächste Ober schlägt jeden Unter und jedes Herz.',bad:'Denk an die Reihenfolge: erst alle Ober, dann alle Unter, dann Herz.'}]},
 {id:'bedienen',name:'Farbe bekennen',sub:'Welche Karte darf ich legen?',steps:[
  {info:1,title:'Die erste Karte bestimmt',text:'Wird Gras ausgespielt, musst du <b>Gras zugeben</b>, wenn du eins hast. Wird Trumpf ausgespielt, musst du <b>Trumpf zugeben</b>. Hast du nichts Passendes, darfst du <b>jede</b> Karte legen.',table:['gK'],cap:'Ausgespielt'},
  {info:1,title:'Die wichtigste Falle',text:`Der Eichel-Unter gehört <b>nicht</b> zu Eichel. Er ist <b>Trumpf</b>! Ober, Unter und Herz zählen immer als Trumpf, egal was sonst drauf ist.`,show:['eU','gO','hK']},
  {pick:1,q:'Gras liegt. Welche <b>zwei</b> Karten darfst du legen?',table:['gK'],cap:'Ausgespielt',hand:['g8','gO','gZ','eA'],ok:['g8','gZ'],good:'Perfekt! Der Gras-Ober zählt nicht, er ist Trumpf.',badMap:{gO:'Reingefallen: Der Gras-Ober ist Trumpf und kein Gras.',eA:'Du hast noch Gras auf der Hand, also musst du Gras zugeben.'}},
  {pick:1,q:'Jetzt liegt die Herz 9, also Trumpf. Was musst du legen?',table:['h9'],cap:'Ausgespielt',hand:['gA','sU','e9','sA'],trump:NONE,ok:['sU'],good:'Genau. Der Schellen-Unter ist dein einziger Trumpf.',bad:'Herz ist Trumpf, und du hast einen Trumpf auf der Hand. Den musst du zugeben.'},
  {choice:1,q:'Eichel liegt, und du hast kein Eichel. Darfst du mit der Herz 8 stechen?',table:['eK'],cap:'Ausgespielt',show:['gA','h8','s7'],opts:['Ja, ich darf jede Karte legen','Nein, das ist verboten'],ok:0,good:'Ja! Und mit Trumpf gewinnst du sogar den Stich, wenn keiner höher sticht.',bad:'Doch! Ohne passende Farbe darfst du alles legen, auch Trumpf.'}]},
 {id:'stich',name:'Wer kriegt den Stich?',sub:'Vier kleine Rätsel',steps:[
  {pick:1,q:'Eichel wurde ausgespielt. Tipp auf die Karte, die <b>gewinnt</b>.',handCap:'Von links nach rechts gelegt',hand:['e9','eK','eA','e7'],ok:['eA'],good:'Ohne Trumpf gewinnt die höchste Karte der ausgespielten Farbe.',bad:'Die Reihenfolge ist Sau, Zehn, König, 9, 8, 7.'},
  {pick:1,q:'Und hier?',handCap:'Von links nach rechts gelegt',hand:['gA','gZ','h7','g8'],ok:['h7'],good:'Autsch für die anderen: Der kleinste Trumpf holt 21 Augen!',bad:'Schau genau: Liegt da irgendwo ein Trumpf?'},
  {pick:1,q:'Lauter Trümpfe! Wer gewinnt?',handCap:'Von links nach rechts gelegt',hand:['sU','hA','gO','sO'],ok:['gO'],good:'Ja, der Gras-Ober. Nur der Eichel-Ober wäre höher.',bad:'Erst die Ober vergleichen: Eichel, Gras, Herz, Schellen.'},
  {pick:1,q:'Vorsicht, knifflig! Wer gewinnt?',handCap:'Von links nach rechts gelegt',hand:['sK','eA','s9','gA'],ok:['sK'],good:'Sehr gut! Schellen wurde ausgespielt. Die beiden Sauen haben die falsche Farbe und sind kein Trumpf.',bad:'Zuerst wurde Schellen gelegt. Eine andere Farbe kann nur gewinnen, wenn sie Trumpf ist.'}]},
 {id:'sauspiel',name:'Ich spiele!',sub:'Eine Sau rufen',steps:[
  {info:1,title:'Reihum wird gefragt',text:'Vor dem Spiel sagt jeder „<b>Weiter</b>“ oder „<b>Ich spiele</b>“. Das häufigste Spiel ist das <b>Sauspiel</b>: Du rufst eine Sau, zum Beispiel die Eichel-Sau. Wer sie hat, ist dein <b>heimlicher Partner</b>.',show:['eA']},
  {info:1,title:'Welche Sau darf ich rufen?',text:'Du brauchst selbst <b>eine Karte dieser Farbe</b> (Ober und Unter zählen nicht), und du darfst die Sau <b>nicht selbst</b> haben. Die Herz-Sau geht nie, sie ist Trumpf.'},
  {choice:1,q:'Auf welche Sau darfst du hier rufen?',show:['eO','gO','gU','hZ','h9','e8','sA','s7'],opts:['Eichel-Sau','Gras-Sau','Schellen-Sau'],ok:0,good:'Richtig! Du hast die Eichel 8 und nicht die Eichel-Sau.',badMap:{1:'Du hast kein echtes Gras. Der Gras-Ober und der Gras-Unter sind Trümpfe.',2:'Die Schellen-Sau hast du ja selbst!'}},
  {choice:1,q:'Wann lohnt sich ein Sauspiel?',opts:['Mit mindestens 5 Trümpfen, davon ein paar hohe','Mit vielen Neunern, Achtern und Siebenern'],ok:0,good:'Genau, das ist eine gute Faustregel. Ober und Unter machen dein Blatt stark.',bad:'Die bringen weder Stiche noch Augen. Trümpfe brauchst du!'}]},
 {id:'rufsau',name:'Die Rufsau',sub:'Drei besondere Regeln',steps:[
  {info:1,title:'Sie wird gesucht',text:'Die gerufene Sau heißt <b>Rufsau</b>. Spielt jemand ihre Farbe aus, <b>muss</b> sie gelegt werden, auch wenn ihr Besitzer noch andere Karten der Farbe hat. Dann wissen alle, wer der Partner ist.',table:['e9'],cap:'Eichel wird gesucht',show:['eA']},
  {pick:1,q:'Die Eichel-Sau wurde gerufen, und <b>du hast sie</b>. Jetzt spielt jemand Eichel. Was musst du legen?',table:['eK'],cap:'Ausgespielt',hand:['eZ','h9','eA','g7'],ok:['eA'],good:'Genau. Ab jetzt wissen alle, dass du der Partner bist.',bad:'Die gerufene Farbe wird gesucht, also muss die Rufsau heraus.'},
  {info:1,title:'Nicht heimlich loswerden',text:'Hast du die Farbe eines Stichs nicht, darfst du sonst alles legen, <b>nur nicht die Rufsau</b>. Und selbst ausspielen darfst du ihre Farbe nur mit der Sau selbst. Ausnahme: Du hast mindestens 4 Karten davon, dann darfst du mit einer kleinen „<b>davonlaufen</b>“.'},
  {pick:1,q:'Gerufen ist die Eichel-Sau. Gras liegt, du hast keins. Welche Karte ist <b>verboten</b>?',table:['gA'],cap:'Ausgespielt',hand:['s9','hU','eA','sZ'],ok:['eA'],good:'Richtig. Die Rufsau bleibt auf der Hand, bis sie gesucht wird.',bad:'Die dürftest du legen. Gesucht ist die eine Karte, die nicht geht.'}]},
 {id:'tipps',name:'Clever spielen',sub:'Schmieren und sparen',steps:[
  {pick:1,q:'Der Eichel-Ober ist von deinem <b>Partner</b>. Er gewinnt sicher! Welche Karte gibst du dazu?',table:['h8','eO','h7'],cap:'Du bist als Letzter dran',hand:['h9','hZ','sU'],ok:['hZ'],good:'Super! 10 Augen für euch. Das heißt <b>schmieren</b>.',bad:'Der Stich gehört euch schon. Leg etwas mit vielen Augen hinein!'},
  {pick:1,q:'Diesmal ist der Eichel-Ober vom <b>Gegner</b>. Was legst du?',table:['h8','eO','h9'],cap:'Du bist als Letzter dran',hand:['hA','h7','hK'],ok:['h7'],good:'Genau. Wenn du nicht gewinnen kannst, gib so wenig wie möglich her.',bad:'Den Stich kannst du nicht gewinnen. Schenk dem Gegner keine Augen!'},
  {info:1,title:'Drei Faustregeln',text:'<b>1.</b> Die <b>Spieler</b> spielen gerne Trumpf aus, um den anderen die Trümpfe zu ziehen.<br><b>2.</b> Die <b>Gegner</b> suchen die Rufsau und spielen kein Trumpf aus.<br><b>3.</b> Augen dem Partner schmieren, dem Gegner nur Kleines geben.'},
  {choice:1,q:'Du bist <b>Gegner</b> des Spielers und kommst raus. Gerufen ist die Gras-Sau. Was ist eine gute Idee?',show:['g8','hU','eK'],opts:['Gras 8, um die Rufsau zu suchen','Herz-Unter, also Trumpf'],ok:0,good:'Ja! So findest du heraus, wer mit wem spielt.',bad:'Trumpf auszuspielen hilft meistens den Spielern. Such lieber die Rufsau!'}]},
 {id:'wenz',name:'Wenz, Solo und Schluss',sub:'Allein gegen drei',steps:[
  {info:1,title:'Der Wenz',text:'Du spielst <b>allein gegen drei</b>, und nur die <b>vier Unter</b> sind Trumpf. Herz ist eine normale Farbe, und der Ober steht brav zwischen König und Neun.',show:['eU','gU','hU','sU']},
  {pick:1,q:'Es wird ein <b>Wenz</b> gespielt. Welche Karte ist Trumpf?',hand:['eO','hA','sU','gO'],trump:NONE,ok:['sU'],good:'Richtig, nur der Unter.',bad:'Beim Wenz sind ausschließlich die Unter Trumpf.'},
  {info:1,title:'Das Solo',text:'Auch hier spielst du <b>allein gegen drei</b>. Alle Ober und Unter sind Trumpf, dazu <b>eine Farbe deiner Wahl</b>. Dafür brauchst du ein richtig starkes Blatt. Solo geht vor Wenz, Wenz geht vor Sauspiel.',show:['eO','gO','eU','sA','sZ','sK'],trump:c=>'OU'.includes(c[1])||c[0]==='s'},
  {info:1,title:'Am Ende wird gezählt',text:'Ab <b>61</b> Augen gewinnen die Spieler. Ab <b>91</b> sind die Gegner sogar „<b>Schneider</b>“. Wer gar keinen Stich macht, ist „<b>schwarz</b>“.'},
  {choice:1,q:'Die Spieler haben genau <b>60 Augen</b>. Wer hat gewonnen?',opts:['Die Spieler','Die Gegner'],ok:1,good:'Richtig, 60 zu 60 geht an die Gegner. Die Spieler brauchen 61.',bad:'Knapp daneben! Die Spieler brauchen mehr als die Hälfte, also 61.'}]}
];

/* ---------- Spickzettel ---------- */
const mini=(a,t)=>`<div class="mini">${a.map(c=>card(c,{trump:t})).join('')}</div>`;
const orderHtml=(G=SAU)=>G.type==='wenz'?`<p>Trumpf sind nur die Unter:</p>${mini(['eU','gU','hU','sU'])}<p>Alle Farben, auch Herz: Sau · 10 · König · Ober · 9 · 8 · 7</p>`
  :`<p>Von stark nach schwach:</p>${mini(['eO','gO','hO','sO','eU','gU','hU','sU'])}<p>Danach ${FARBE(G.type==='solo'?G.suit:'h')}: Sau · 10 · König · 9 · 8 · 7</p><p>Die übrigen Farben sind kein Trumpf: Sau · 10 · König · 9 · 8 · 7</p>`;
const AUGEN='Sau 11 · Zehn 10 · König 4 · Ober 3 · Unter 2 · 9, 8, 7 nichts';
function rules(online=''){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Schafkopf</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>${online}
    <h3>Ziel</h3><p>Die Spieler brauchen 61 von 120 Augen. Den Gegnern reichen 60.</p>
    <h3>Trümpfe im Sauspiel</h3>${orderHtml()}
    <h3>Augen</h3><p>${AUGEN}</p>
    <h3>Farbe bekennen</h3><p>Ausgespielte Farbe zugeben, wenn du sie hast. Trumpf zählt dabei wie eine eigene Farbe. Sonst darfst du jede Karte legen.</p>
    <h3>Sauspiel</h3><p>Du rufst die Sau von Eichel, Gras oder Schellen. Du brauchst eine Karte dieser Farbe (kein Ober oder Unter) und darfst die Sau nicht selbst haben. Wer sie hat, spielt mit dir.</p>
    <h3>Rufsau</h3><p>Wird ihre Farbe ausgespielt, muss sie gelegt werden. Abwerfen darf man sie vorher nicht. Ihre Farbe selbst mit einer kleineren Karte ausspielen darf ihr Besitzer nur mit mindestens 4 Karten davon.</p>
    <h3>Wenz und Solo</h3><p>Einer allein gegen drei. Wenz: nur die Unter sind Trumpf. Solo: Ober, Unter und eine Farbe nach Wahl. Solo geht vor Wenz, Wenz geht vor Sauspiel.</p>
    <h3>Schneider und schwarz</h3><p>Spieler ab 91 Augen: Gegner Schneider. Spieler mit 30 oder weniger: selbst Schneider. Kein einziger Stich: schwarz.</p>
    <h3>So heißen sie am Stammtisch</h3><p>Eichel-Ober „der Alte“, Eichel-Sau „die Alte“, Gras-Sau „die Blaue“, Schellen-Sau „die Bumpl“.</p>
    <h3>Gut zu wissen</h3><p>In jeder Runde gibt es eigene Hausregeln, zum Beispiel Ramsch, Geier oder Klopfen, und oft wird um kleine Beträge gespielt. Hier lernst du die Grundform mit vereinfachtem Ansagen: Jeder ist genau einmal dran. Frag vorher kurz nach, was am Tisch gilt.</p>`);
}

/* ---------- Übungsspiel ---------- */
// Alle Kartenbilder einmal vorladen, damit beim Austeilen nichts nachlädt
const bilder=[];
const ladeBilder=()=>{if(D.cards!=='einfach'&&!bilder.length)for(const c of K.DECK){const i=new Image();i.src=`karten/${c}.svg`;bilder.push(i)}};
function game(P){                                     // P: siehe Kopf von lernen.js
  ladeBilder();
  const N=P.netz, nm=p=>N?N.name(p):NAME[p], bildZu=p=>N?N.zeichen(p):NAME[p][0];   // N = Online-Runde (online-runde.js), dann sitzen dort Freunde
  let g=P.game, timer=null, alive=true, tip=null, note='', busy=false, lastHead='';
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const G=()=>g.G||SAU, T=c=>K.isTrump(G(),c), mine=()=>!busy&&g.turn===0&&(g.phase==='bid'||g.phase==='play');
  const names=a=>a.map(p=>p?nm(p):'du').sort((x,y)=>(x==='du')-(y==='du')).join(', ').replace(/, ([^,]*)$/,' und $1');
  const spielt=p=>p?`${nm(p)} spielt`:'Du spielst';
  // Trümpfe links (stärkste zuerst), dann die Farben
  const sorted=h=>[...h].sort((a,b)=>T(b)-T(a)||(T(a)?0:K.SUITS.indexOf(a[0])-K.SUITS.indexOf(b[0]))||K.power(G(),b)-K.power(G(),a));

  function start(){
    clearTimeout(timer);
    if(N){if(K.vorbei(g))return schluss();g=N.weiter()}
    else{
      P.dealer=P.dealer===null?3:(P.dealer+1)%4;                     // beim ersten Spiel bist du gleich vorne dran
      g=P.game=K.create(P.dealer);save();
    }
    tip=null;busy=false;lastHead='';
    note=vorne();
    draw(true);step(1100);
  }
  const vorne=()=>g.lead?`${nm(g.lead)} sitzt links vom Geber und fängt an.`:'Du sitzt links vom Geber und fängst an.';

  const bidName=b=>!b?'':b.type?{sau:'Ich spiele!',wenz:'Wenz!',solo:'Solo!'}[b.type]:'Weiter';
  // Karlos Rat beim Ansagen
  function advice(){
    const a=K.bidAdvice(g.hands[0]);
    if(a.type&&!K.canBid(g,a.type))return {type:null,txt:'Jemand hat schon ein mindestens gleich hohes Spiel angesagt. Sag „Weiter“.'};
    const n=`Du hast ${a.trumps===1?'nur 1 Trumpf':`${a.trumps} Trümpfe`}`;
    return {...a,txt:{sau:`${n}, darunter starke. Ich würde ein Sauspiel wagen!`,wenz:'Unter und Sauen: Damit kannst du einen Wenz riskieren, allein gegen drei!',solo:`Was für ein Blatt! Das reicht für ein ${a.suit?SUIT_NAME[a.suit]:''}-Solo, allein gegen drei.`,
      gesperrt:`${n}, aber du kannst keine Sau rufen. Dir fehlt eine passende Farbe. Sag „Weiter“.`,schwach:`${n}. Das ist nicht stark genug zum Spielen. Sag lieber „Weiter“.`}[a.why]};
  }
  // Wer bin ich in diesem Spiel?
  function role(){
    if(!g.G)return '';
    if(g.G.by===0)return g.G.type==='sau'?'Du bist Spieler':'Du allein gegen drei';
    if(g.partner===0)return `Du bist Partner von ${nm(g.G.by)}${g.sauOut?'':' (geheim!)'}`;
    return `Du spielst gegen ${nm(g.G.by)}`;
  }
  function coach(){
    if(g.phase==='pass')return ['Keiner will spielen','Das kommt vor. Die Karten werden neu gemischt.'];
    if(g.phase==='bid'){
      if(g.turn)return [`${nm(g.turn)} überlegt …`,'Jeder sagt reihum „Weiter“ oder „Ich spiele“.'];
      return ['Willst du spielen?',advice().txt];
    }
    if(g.phase==='trick'){
      const w=K.winner(g.G,g.trick), n=K.trickPts(g);
      const led=K.suitOf(g.G,g.trick[0].c), why=T(w.c)?(led==='T'?'der höchste Trumpf':'Trumpf sticht'):`die höchste Karte in ${SUIT_NAME[w.c[0]]}`;
      return [w.p?`${nm(w.p)} gewinnt den Stich`:'Dein Stich!',`${cardTxt(w.c)}: ${why}. Darin ${n===1?'steckt 1 Auge':n?`stecken ${n} Augen`:'stecken keine Augen'}.`];
    }
    if(g.turn)return [`${nm(g.turn)} ist dran`,g.trick.length?'Schau, was dazugelegt wird.':`${nm(g.turn)} spielt aus.`];
    const l=K.legal(g), S=g.G.type==='sau';
    if(!g.trick.length)return ['Du spielst aus',K.team(g,0)?'Als Spieler ist Trumpf oft eine gute Wahl.':S&&!g.sought?`Als Gegner suchst du am besten die Rufsau: Spiel ${FARBE(g.G.suit)}, wenn du hast.`:'Als Gegner spielst du lieber eine Farbe als Trumpf.'];
    const led=K.suitOf(g.G,g.trick[0].c), has=g.hands[0].some(c=>K.suitOf(g.G,c)===led), f=led==='T'?'<b>Trumpf</b>':FARBE(led);
    if(has&&l.length===1&&l[0]===K.rufsau(g))return ['Die Rufsau wird gesucht!',`Du musst ${cardTxt(l[0])} legen.`];
    return ['Du bist dran',has?`${f} wurde ausgespielt. Du musst ${f} zugeben.`:`${f} wurde ausgespielt, aber du hast keins. Du darfst ${l.length<g.hands[0].length?'alles außer der Rufsau':'jede Karte'} legen.`.replace('hast keins',led==='T'?'hast keinen':'hast keins')];
  }

  function seat(p){
    const G=g.G, badge=G&&G.by===p?'Spieler':G&&g.sauOut&&g.partner===p?'Partner':'';
    const says=g.phase==='bid'||g.phase==='pass'?bidName(g.bids[p]):'';
    return `<div class="seat s${p} ${g.turn===p&&g.phase!=='trick'?'on':''}">${robo(g.turn===p&&g.phase!=='trick'&&!busy,false,COLOR[p],bildZu(p))}<span class="nm ${nm(p).length>6?'lang" style="--z:'+nm(p).length:''}">${nm(p)}</span>${badge?`<b class="role">${badge}</b>`:''}${says?`<b class="says">${says}</b>`:''}${stoss(p)}</div>`;
  }
  // gewonnene Stiche: kleiner verdeckter Stapel mit Zahl
  const stoss=p=>`<span class="sk-stoss ${g.won[p]?'':'leer'}" title="Gewonnene Stiche">${g.won[p]}</span>`;
  function acts(my){
    if(g.phase==='trick')return '<button type="button" class="btn wide" data-act="next">Weiter</button>';
    if(g.phase==='pass')return '<button type="button" class="btn wide" data-act="again">Neu geben</button>';
    if(g.phase==='bid'){
      const a=my&&P.help?advice().type:'x', b=(t,n)=>`<button type="button" class="btn ${a===t?'':'ghost'}" data-bid="${t||''}" ${my&&(!t||K.canBid(g,t))?'':'disabled'}>${n}</button>`;
      return `<div class="acts vier">${b(null,'Weiter')}${b('sau','Sauspiel')}${b('wenz','Wenz')}${b('solo','Solo')}</div>`;
    }
    return `<div class="acts ${P.real?'eins':''}">${P.real?'':`<button type="button" class="btn ghost" data-act="tip" ${my?'':'disabled'}>💡 Tipp</button>`}<button type="button" class="btn ghost" data-act="order">★ Reihenfolge</button></div>`;
  }
  const tisch=()=>main.querySelector('.tisch'), platz=p=>main.querySelector(p?`.seat.s${p} .robo`:'.sk-ich');
  // Schriftzug: solange Karten liegen, oben über dem Tisch, sonst in der Mitte
  const ruf=(text,wann,ms)=>zRuf(tisch(),text,wann,ms,g.trick.length?26:undefined);
  function draw(first){
    leiste();
    const old=first?new Map():spots(main), my=mine(), l=my&&g.phase==='play'?K.legal(g):[], [head,txt]=coach();
    const w=g.phase==='trick'?K.winner(g.G,g.trick).p:-1;
    const html=`<div class="g-top"><div class="what"><b>${g.G?gameName(g.G):'Wer will spielen?'}</b><small>${g.G?role():`${N?`Runde ${g.runde} von ${g.runden} · `:''}${g.dealer?nm(g.dealer)+' hat':'Du hast'} gegeben`}</small></div></div>
      <div class="table tisch"><i class="sk-platte" aria-hidden="true"></i>${[1,2,3].map(seat).join('')}
        ${g.trick.map(x=>`<span class="slot p${x.p} ${x.p===w?'win':''}">${card(x.c,{trump:T})}</span>`).join('')}
        ${(g.phase==='bid'||g.phase==='pass')&&g.bids[0]?`<b class="says mine">${bidName(g.bids[0])}</b>`:''}
        <div class="sk-ich">${stoss(0)}<span>Deine Augen</span><b>${g.pts[0]}</b></div></div>
      ${coachHtml({real:P.real&&P.level,mine:my||g.phase==='trick',tip:tip?.txt,note:P.real&&g.phase==='trick'?txt:note,head,txt:!tip&&(P.help||!my)?txt:''})}
      ${acts(my)}
      <div aria-label="Deine Karten" role="group" class="hand acht ${D.cards!=='einfach'?'gross':''}" style="--k:${g.hands[0].length};--n:${Math.max(6,g.hands[0].length)}">${sorted(g.hands[0]).map(c=>card(c,{trump:T,btn:1,cls:(P.help&&my&&g.phase==='play'?(l.includes(c)?'can':'off'):'')+(tip?.card===c?' tipped':'')})).join('')}</div>`;
    if(first)main.innerHTML=html;else umbau(html);                       // siehe effekte.js
    // Karten bewegen: Der Geber teilt die Hand aus, Karten der anderen fliegen verdeckt von ihrem Platz herein
    const box=kasten(g.dealer?platz(g.dealer):tisch()), mid={left:box.left+box.width/2-23,top:box.top+box.height/2-32,width:46,height:65};
    let n=0;
    main.querySelectorAll('.hand .pc').forEach(el=>{const o=old.get(el.dataset.id);o?flyFrom(el,o):flyFrom(el,mid,{flip:true,ms:520,delay:n++*90})});
    g.trick.forEach(x=>{
      const el=main.querySelector(`.slot.p${x.p} .pc`), o=old.get(x.c);
      if(o)flyFrom(el,o,{lift:Math.abs(o.top-kasten(el).top)>80?40:0});
      else if(x.p){const r=kasten(platz(x.p));flyFrom(el,{left:r.left+10,top:r.top+8,width:26,height:37},{flip:true,ms:560})}
      if(o?o.el!==el:x.p)skSetzen(el.parentNode,o?460:560);                // gerade erst gelegt
    });
    if(head!==lastHead){pop(main.querySelector('.coach .bubble'));lastHead=head}
    if(tip)hopSmall(main.querySelector('.karlo'),true);
  }

  function doBid(b){
    const p=g.turn;
    if(N){const neu=N.tu({b});if(!neu)return;g=neu}else if(!K.bid(g,b))return;
    tip=null;note='';
    if(g.phase==='play'){
      note=g.G.by?`${nm(g.G.by)}: „${g.G.type==='sau'?`Auf ${SAUNAME[g.G.suit]}!`:gameName(g.G)+'!'}“`:`Du spielst: ${gameName(g.G)}.`;
      if(g.partner===0)note+=' <b>Du hast die Rufsau und bist der Partner. Nicht verraten!</b>';
    }
    save();draw();
    pop(main.querySelector(p?`.seat.s${p} .says`:'.says.mine'));
    if(g.phase==='play'){                                              // Das Spiel steht fest: Ring um den Spieler, bei Wenz und Solo ein großer Moment
      const el=platz(g.G.by), gross=g.G.type!=='sau';
      pop(el.parentNode.querySelector('.role'));zRing(tisch(),g.G.by?el:null);
      if(gross){ruf(gameName(g.G)+'!',120,1500);zSchein(tisch(),el,100);zFunken(tisch(),el,16,220)}
    }
    step(g.phase==='play'?1300:0);
  }
  function doPlay(c){
    const p=g.turn, was=g.sauOut, farbe=g.trick.length>0&&K.suitOf(g.G,g.trick[0].c)!=='T';
    if(N){const neu=N.tu({c});if(!neu)return;g=neu}else if(!K.play(g,c))return;
    tip=null;note=p?`${nm(p)}: ${cardTxt(c)}`:'';
    if(!was&&g.sauOut)note+=`${note?'. ':''}<b>Die Rufsau! ${p?`${nm(p)} ist`:'Du bist'} der Partner von ${g.G.by?nm(g.G.by):'dir'}.</b>`;
    save();draw();
    const el=main.querySelector(`.slot.p${p} .pc`), liegt=p?520:430;
    if(!was&&g.sauOut){                                                // Die Rufsau ist da: Jetzt wissen alle, wer zusammenspielt
      ruf('Die Rufsau!',liegt,1300);zSchein(tisch(),el,liegt);zGlanz([el],liegt+80);zFunken(tisch(),el,14,liegt);
      pop(main.querySelector(`.seat.s${p} .role`));
    }
    else if(c==='eO'&&T(c)||farbe&&T(c)&&K.winner(g.G,g.trick).p===p)zGlanz([el],liegt);   // Trumpf sticht, oder der Alte fällt
    step();
  }
  // Stich einsammeln: Karten fliegen zum Gewinner
  function next(){
    if(busy||g.phase!=='trick')return;
    busy=true;clearTimeout(timer);
    skSammeln(tisch(),platz(K.winner(g.G,g.trick).p));
    later(()=>{
      const r=K.collect(g);if(N)g=N.weiter();busy=false;note=r.p?`${nm(r.p)} hat den Stich geholt.`:`Du hast ${r.n} Augen geholt.`;
      if(g.phase==='end'){finish();return}
      save();draw();
      const el=platz(r.p);                                              // Platz des Gewinners leuchtet kurz, die Augen steigen auf
      if(r.p){zRing(tisch(),el,0,1.35);pop(el.parentNode.querySelector('.sk-stoss'))}else zGlanz([el]);
      if(r.n)skPlus(tisch(),el,'+'+r.n,60);
      if(r.n>=20)zSchein(tisch(),el);
      step();
    },calm.matches?60:560);
  }
  // Wer ist dran? Computer warten kurz, damit man mitkommt
  function step(extra=0){
    if(N&&g.turn&&(g.phase==='bid'||g.phase==='play')){                // online: Zug eines Freundes oder vom Computer an seinem Platz
      const bei=g, zug=N.zugVon();
      later(async()=>{const m=await zug;if(alive&&g===bei)m.c?doPlay(m.c):doBid(m.b)},1100+extra);
    }
    else if(N&&g.phase==='pass')later(start,2600);
    else if(g.phase==='bid'&&g.turn)later(()=>{const a=K.bidAdvice(g.hands[g.turn],true);doBid(a.type&&K.canBid(g,a.type)?{type:a.type,suit:a.suit}:null)},1100+extra);
    else if(g.phase==='play'&&g.turn){
      const bei=g, zug=denken('Schafkopf','computer',g,P.level);             // rechnet schon während der Pause
      later(async()=>{const c=await zug;if(alive&&g===bei)doPlay(c)},1150+extra);
    }
    else if(g.phase==='trick'&&!P.help)later(next,2200);              // ohne Coach geht es von allein weiter
  }

  function finish(){
    const r=K.result(g), me=K.team(g,0), won=me===r.win, S=r.players;
    zaehle(P,won?1:-1);lastHead='';
    const other=[0,1,2,3].filter(p=>!S.includes(p));
    const extra=r.schwarz?`Die ${r.win?'Gegner sind':'Spieler sind'} sogar <b>schwarz</b>: kein einziger Stich!`:r.schneider?`Die ${r.win?'Gegner sind':'Spieler sind'} sogar <b>Schneider</b>!`:'';
    endScreen('schafkopf',{win:won&&!N,pics:karlo(won?'cheer':'sad')+robo(false,false,COLOR[(me?S:other).find(p=>p)??1],bildZu((me?S:other).find(p=>p)??1)),
      title:N?`Runde ${won?'gewonnen!':'verloren'}`:won?'Gewonnen!':'Diesmal leider nicht',
      text:N?`${gameName(g.G)}<br>Gespielt: ${names(S)}`:`${gameName(g.G)}<br><b>${r.pts} Augen</b> für die Spieler (${names(S)}),<br><b>${120-r.pts} Augen</b> für die Gegner (${names(other)}).${extra?`<br>${extra}`:''}`,
      extra:`${extra?`<b class="sk-stempel">${r.schwarz?'Schwarz':'Schneider'}</b>`:''}<div class="sk-waage" aria-hidden="true"><div><i style="transform:scaleX(${r.pts/120})"></i></div><span><span>Spieler <b>${r.pts}</b></span><span>ab 61 gewonnen</span><span>Gegner <b>${120-r.pts}</b></span></span></div>${N?`<p class="sk-nach">Stand nach Runde ${g.runde} von ${g.runden}</p>${stand(K.punkte(g))}`:''}`,
      hint:won||N?'':me?'Die Spieler brauchen mindestens 61 Augen. Zieh früh Trümpfe und lass dir von deinem Partner Augen schmieren.':'Als Gegner hilft es, die Rufsau früh zu suchen und Trümpfe für fette Stiche aufzuheben.'},P);
    anim(main.querySelector('.sk-waage i'),[{transform:'scaleX(0)'},{transform:`scaleX(${r.pts/120})`}],1100,350);
    const st=main.querySelector('.sk-stempel');
    if(st){anim(st,[{opacity:0,transform:'scale(2.2) rotate(-9deg)'},{opacity:1,transform:'scale(.94)',offset:.7},{transform:'none'}],520,900);zGlanz([st],1500)}
    if(!N)return;
    // online: kurz den Stand zeigen. Jeder tippt für sich weiter, sonst geht es von selbst weiter
    main.lastElementChild.remove();main.querySelector('[data-act=again]').textContent=K.vorbei(g)?'Zum Endstand':'Nächste Runde';leiste();later(start,8000);
  }
  const vz=n=>n>0?'+'+n:n<0?'−'+-n:'0', reihe=()=>[0,1,2,3].sort((a,b)=>g.konto[b]-g.konto[a]);
  // Punktestand, die Besten zuerst. plus = was die letzte Runde gebracht hat
  const stand=plus=>`<span class="sk-stand">${reihe().map(p=>`<span class="${p?'':'ich'}"><span>${p?nm(p):'Du'}</span>${plus?`<small>${vz(plus[p])}</small>`:''}<b>${vz(g.konto[p])}</b></span>`).join('')}</span>`;
  // Alle Runden gespielt: Rangliste
  function schluss(){
    const top=reihe().filter(p=>g.konto[p]===Math.max(...g.konto)), ich=top.includes(0), alle=top.length>3;
    N.ende({win:ich&&!alle,punkte:top,pics:karlo(ich?'cheer':'happy')+(alle?[]:top).filter(p=>p).map(p=>robo(false,false,COLOR[p],bildZu(p))).join(''),
      title:alle?'Alle gleichauf!':ich?top.length>1?'Geteilter Sieg!':'Du hast gewonnen!':top.length>1?`${names(top)} gewinnen!`:`${nm(top[0])} gewinnt!`,text:stand()});
  }

  const WHY={only:c=>`Du hast keine Wahl: Nur ${c} ist erlaubt.`,topTrump:c=>`Spiel ${c}. Das ist der höchste Trumpf, der noch im Spiel ist. Der Stich ist dir sicher.`,drawTrump:c=>`Spiel ${c}. So ziehst du den Gegnern die Trümpfe.`,
    search:c=>`Spiel ${c}. Damit suchst du die Rufsau und findest den Partner.`,ace:c=>`Spiel ${c}. Die Farbe war noch nicht dran, da müssen meistens alle zugeben.`,low:c=>`Nimm ${c}. Damit gibst du am wenigsten her.`,
    smear:c=>`Schmier ${c}! Der Stich gehört eurer Seite, da sind viele Augen gut aufgehoben.`,winLast:c=>`Nimm ${c}. Du bist als Letzter dran und gewinnst den Stich sicher.`,aceFollow:c=>`Leg ${c}. Das ist die höchste Karte der Farbe.`,
    ruff:c=>`Stich mit ${c}! In dem Stich liegen schon viele Augen.`,winBig:c=>`Nimm ${c}. Da kommt keiner mehr drüber, und es liegen viele Augen.`,winTrump:c=>`Nimm ${c}. Damit übernimmst du den Stich.`,
    unsure:c=>`Nimm ${c}. Dein Partner liegt vorne, aber sicher ist der Stich noch nicht.`,lowFollow:c=>`Leg ${c}. Der Stich lohnt sich nicht oder ist nicht zu holen, also gib wenig her.`};
  // Karte aus dem Blatt ziehen (el = null: zurückstecken). canLay: auf dem Tisch erscheint der Platz zum Ablegen
  function pull(el,canLay){
    main.querySelectorAll('.hand .raus').forEach(x=>x.classList.remove('raus'));
    main.querySelector('.ablage')?.remove();
    if(!el)return;
    el.classList.add('raus');
    if(canLay){main.querySelector('.tisch').insertAdjacentHTML('beforeend','<button type="button" class="ablage" data-act="lay">Hier ablegen</button>');pop(main.querySelector('.ablage'))}
  }
  function lay(el){if(el&&mine()&&g.phase==='play'&&K.legal(g).includes(el.dataset.card))doPlay(el.dataset.card)}
  function refuse(c,el){
    shake(el);
    if(g.phase==='bid')return coachNo(g.turn?'Erst wird reihum angesagt. Gleich bist du dran.':'Erst ansagen: „Weiter“ oder ein Spiel. Danach werden Karten gelegt.');
    if(g.phase==='trick')return coachNo('Der Stich ist fertig. Tipp auf „Weiter“.');
    if(g.phase!=='play'||busy||g.turn)return coachNo('Einen Moment, du bist noch nicht dran.');
    const led=g.trick.length&&K.suitOf(g.G,g.trick[0].c), figur=!T(c)?'':c[0]===led&&led!=='T'?` ${cardTxt(c)} zählt als Trumpf, nicht als ${SUIT_NAME[led]}.`:'';
    coachNo({davon:`Du hast die Rufsau. Ihre Farbe darfst du nur mit der Sau selbst ausspielen.`,gesucht:'Die Rufsau wird gesucht. Du musst sie jetzt legen.',trumpf:'Trumpf wurde ausgespielt, und du hast noch Trumpf. Den musst du zugeben.',
      farbe:`${SUIT_NAME[led]||''} wurde ausgespielt, und du hast noch ${SUIT_NAME[led]||''}. Das musst du zugeben.${figur}`,rufsau:'Die Rufsau darfst du nicht abwerfen. Sie bleibt auf der Hand, bis sie gesucht wird.'}[K.whyNot(g,c)]);
  }
  // Sauspiel: welche Sau? · Solo: welche Farbe?
  function choose(type){
    if(type==='wenz')return doBid({type});
    const h=g.hands[0], a=K.bidAdvice(h), l=type==='sau'?K.callable(h):[...K.SUITS];
    openDlg(`<div class="sheet-head"><h2>${type==='sau'?'Welche Sau rufst du?':'Welche Farbe wird Trumpf?'}</h2><button type="button" class="btn ghost" data-close>Zurück</button></div>
      <p>${type==='sau'?'Wer sie hat, ist dein Partner. Am besten eine Farbe, von der du nur wenige Karten hast.':'Ober und Unter sind sowieso Trumpf. Nimm die Farbe, von der du am meisten hast.'}</p>
      <div class="promo">${l.map(s=>`<button type="button" class="opt" data-suit="${s}">${type==='sau'?card(s+'A'):ico(s)}${type==='sau'?SAUNAME[s].replace(/^d/,'D'):SUIT_NAME[s]}${a.type===type&&a.suit===s&&P.help?'<small>Karlos Tipp</small>':''}</button>`).join('')}</div>`);
    $('dlg').querySelectorAll('[data-suit]').forEach(b=>b.onclick=()=>{closeDlg();if(mine()&&g.phase==='bid')doBid({type,suit:b.dataset.suit})});
  }

  main.onclick=e=>{
    const a=e.target.closest('[data-act]')?.dataset.act, c=e.target.closest('.hand [data-card]'), b=e.target.closest('[data-bid]');
    if(a==='again')return start();
    if(a==='rules')return rules(N?'<h3>Punkte in dieser Runde</h3><p>Sauspiel: Beide Gewinner bekommen 1 Punkt, beide Verlierer verlieren 1. Wenz und Solo: Wer allein spielt, gewinnt oder verliert 3 Punkte, die anderen je 1. Sagen alle „Weiter“, wird neu gegeben, und die Runde zählt nicht.</p>':'');
    if(a==='order')return openDlg(`<div class="sheet-head"><h2>Wer schlägt wen?</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>${orderHtml(G())}<h3>Augen</h3><p>${AUGEN}</p>`);
    if(a==='opts'){
      const redraw=()=>{if(!busy&&P.game&&g.phase!=='end'){draw();step()}};
      return gameOpts({D:P,levelHint:'„Leicht“ macht absichtlich Fehler',redraw,start,
        extra:`<label class="set-row"><span>Kartenbild<small>„Einfach“ zeigt nur Buchstabe und Farbe</small></span><select id="oCards"><option value="bild">Bayerisch</option><option value="einfach">Einfach</option></select></label>`,
        bind(){$('oCards').value=D.cards;$('oCards').onchange=e=>{D.cards=e.target.value;save();redraw()}}});
    }
    if(a==='next')return next();
    if(a==='lay')return lay(main.querySelector('.hand .raus'));
    if(c){
      const my=mine()&&g.phase==='play', ok=my&&K.legal(g).includes(c.dataset.card);
      if(D.cards==='einfach'||my&&!ok){pull(null);return ok?doPlay(c.dataset.card):refuse(c.dataset.card,c)}
      if(!c.classList.contains('raus'))pull(c,ok);     // 1. Tipp: aus dem Blatt ziehen
      else if(ok)lay(c);                               // 2. Tipp: legen
      else pull(null);                                 // gerade nicht dran: nur angeschaut, zurückstecken
      return;
    }
    pull(null);
    if(!mine())return;
    if(b&&!b.disabled)return b.dataset.bid?choose(b.dataset.bid):doBid(null);
    if(a==='tip'){const m=K.advise(g);tip={card:m.card,txt:WHY[m.why](cardTxt(m.card))};draw()}
  };
  if(N&&g.phase==='end')finish();
  else if(N?.frisch){note=vorne();draw(true);step(1400)}
  else if(g){note='Weiter geht’s, wo du aufgehört hast.';draw(true);step(900)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

/* ---------- Online mit Freunden (online-runde.js) ---------- */
const runde=onlineRunde({id:'schafkopf',D,plaetze:[4],game,figuren:[{name:'Leni',zeichen:'L'},...[1,2,3].map(p=>({name:NAME[p],zeichen:NAME[p][0]}))],
  einst:[{k:'runden',text:'Runden',klein:'Jeder ist gleich oft Geber',werte:['4','8','16'].map(x=>[x,x]),std:'8'}],
  neu:(e,n,w)=>K.tisch(+e.runden,w),dran:g=>g.phase==='bid'||g.phase==='play'?g.turn:-1,auto:K.wartet,weiter:K.weiter,zug:K.zug,
  code:m=>m.c||(m.b?m.b.type+(m.b.suit?' '+m.b.suit:''):'weiter'),
  lies(t){const [type,suit]=t.split(' ');return t.length===2?{c:t}:{b:t==='weiter'?null:{type,suit}}},
  bot:async(g,p,e)=>g.phase==='bid'?{b:K.ansage(g,p)}:{c:await denken('Schafkopf','computer',K.sicht(g,p),e.stufe)},
  drehen:K.drehen});

addGame({id:'schafkopf',...course({id:'schafkopf',name:'Schafkopf',D,lessons:LESSONS,trump:TR,hero:card('gA')+card('eO')+card('sU'),intro:'Der bayerische Klassiker zu viert. In etwa 10 Minuten kannst du mitspielen.',
    score:()=>`${D.won}-mal gewonnen`,rules,game,zusatz:()=>runde.zeile(),seiten:{online:runde.seite},begonnen:g=>!!g.G,
    stufen:{leicht:'Alle drei machen oft Fehler, auch dein Partner.',mittel:'Alle drei spielen nach den üblichen Faustregeln.',schwer:'Alle drei merken sich jede Karte und rechnen voraus.'},fair:'Fair gespielt: Keiner schaut in fremde Karten. Am Ende gehört aber immer Glück dazu.'})});
}
