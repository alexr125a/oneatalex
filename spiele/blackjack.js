/* Blackjack beibringen: Lektionen, Übungsspiel, normales Spiel und Spickzettel.
   Mit Freunden: blackjack-freunde.js. Regeln, Grundstrategie und Rechnen stehen in blackjack-regeln.js, die Chips in casino.js, der Lektions-Baukasten in lernen.js. */
{
const D=store.blackjack=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,gut:0,alle:0,game:null},store.blackjack);
const B=Blackjack;
const NAME={ziehen:'Ziehen',stehen:'Stehen',doppel:'Verdoppeln',teilen:'Teilen'};
const plus=(n,kurz)=>(n>0?'+':n<0?'−':'')+(kurz?kurzBetrag(Math.abs(n),kurz):betrag(Math.abs(n)));   // kurz = ab diesem Betrag kurz schreiben (12,5k)
// „Der Geber zeigt …“
const zeigt=c=>{const w=B.wert(c);return w===11?'ein Ass':`eine ${w}`};
const zahlTxt=l=>B.istBJ(l)?'BJ':B.zaehl(l).n;

/* ---------- Kleiner Tisch für die Lektionen ----------
   s.g = Karten vom Geber (loch:1 = dazu eine verdeckte), s.h = deine Karten (h2 = zweite Hand nach dem Teilen), s.geheim = deine Zahl nicht verraten */
const reihe=(l,mehr='')=>`<span class="bj-reihe" style="--k:${l.length+(mehr?1:0)}">${l.map(c=>card(c)).join('')}${mehr}</span>`;
const zahlHtml=z=>`<b class="bj-zahl ${z>21?'bj-zu':''}">${z}</b>`;
const zeile=(wer,l,zahl,mehr,l2)=>`<div class="bj-z ${l2?'bj-zwei':''}"><span class="bj-n">${wer}</span>${reihe(l,mehr)}${zahlHtml(zahl)}${l2?reihe(l2)+zahlHtml(zahlTxt(l2)):''}</div>`;
const mini=s=>`<div class="ca-tisch bj-mini">${s.g?zeile('Geber',s.g,zahlTxt(s.g),s.loch?back():''):''}${s.h?zeile('Du',s.h,s.geheim?'?':zahlTxt(s.h),'',s.h2):''}</div>`;
const knopf=(z,cls='')=>`<button type="button" class="btn ghost ${cls}" data-zug="${z}">${NAME[z]}</button>`;

/* ---------- Lektionen ----------
   Zusätzlich zu lernen.js:
     zahl  = Wie viel zählt die Hand? h, opts (Zahlen)
     zug   = Was machst du? g (offene Karte vom Geber), h, wahl (Knöpfe), ok (richtiger Zug), nach (Karten, die dann kommen), good, bad:{zug:Text}
     geber = Du spielst den Geber: k (Karten), dann (was er noch zieht) */
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'21 und die Kartenwerte',steps:[
  {info:1,g:['H10'],loch:1,h:['S12','D9'],title:'Näher an 21 als der Geber',text:'Du spielst nur gegen den <b>Geber</b>. Wer näher an <b>21</b> kommt, gewinnt. Aber Vorsicht: Mit mehr als 21 hast du sofort verloren. Das heißt <b>überkauft</b>.'},
  {info:1,show:['H7','C11','D12','S13'],title:'Was zählen die Karten?',text:'Zahlenkarten zählen genau das, was draufsteht. <b>Bube, Dame und König zählen 10.</b> Ob Herz oder Pik, ist ganz egal.'},
  {pick:1,q:'Tipp <b>alle</b> Karten an, die 10 zählen!',hand:['H13','S7','D10','C11','H9','S12'],ok:['H13','D10','C11','S12'],good:'Alle vier gefunden! Fast jede dritte Karte im Spiel zählt 10. Das wird noch wichtig.'},
  {choice:1,q:'Wer hat gewonnen?',g:['C10','H8'],h:['S13','D12'],opts:['Ich, denn 20 ist näher an 21','Der Geber, denn er hat weniger'],ok:0,good:'Richtig! Bei Gleichstand bekommst du deinen Einsatz zurück.',bad:'Weniger ist hier nicht besser. Es gewinnt, wer näher an 21 ist, ohne darüber zu kommen.'},
  {choice:1,q:'Du hast 24, und der Geber hat noch gar nicht gespielt. Was passiert?',g:['C6'],loch:1,h:['S10','D5','H9'],opts:['Ich habe sofort verloren','Wir warten, ob der Geber auch zu viel hat'],ok:0,good:'Genau. Wer sich überkauft, verliert sofort, egal was der Geber danach macht.',bad:'Schön wär’s! Du bist zuerst dran. Hast du über 21, ist dein Einsatz gleich weg.'}]},
 {id:'zaehlen',name:'Hände zählen',sub:'Das Ass kann beides',steps:[
  {zahl:1,q:'Wie viel zählt diese Hand?',h:['H10','S6'],opts:[15,16,17],good:'Richtig, 10 + 6 = 16.'},
  {zahl:1,q:'Und diese? Denk an die Bilder.',h:['C12','D3','H5'],opts:[8,18,20],good:'Genau, die Dame zählt 10. Also 10 + 3 + 5 = 18.'},
  {info:1,show:['S14'],title:'Das Ass zählt 1 oder 11',text:'Du musst dich nicht entscheiden. Es zählt immer so, wie es für dich <b>besser</b> ist: 11, solange du damit nicht über 21 kommst. Sonst 1.'},
  {zahl:1,q:'Wie viel zählt diese Hand?',h:['S14','H6'],opts:[7,16,17],good:'Ja, 11 + 6 = 17. Das nennt man eine <b>weiche</b> 17, weil das Ass noch auf 1 ausweichen kann.'},
  {zahl:1,q:'Jetzt kommt noch eine 9 dazu. Und nun?',h:['S14','H6','D9'],opts:[16,25,26],good:'Super! 11 wäre zu viel, also zählt das Ass jetzt 1. Du hast 16 und bist noch im Spiel.'},
  {zahl:1,q:'Meisterstück: zwei Asse und eine 9!',h:['H14','D14','S9'],opts:[11,21,31],good:'Perfekt! Ein Ass zählt 11, das andere 1, dazu die 9. Macht genau 21.'}]},
 {id:'ziehen',name:'Ziehen oder Stehen',sub:'Noch eine Karte?',steps:[
  {info:1,g:['D7'],loch:1,h:['H8','S5'],title:'Deine zwei wichtigsten Züge',text:'<b>Ziehen</b> heißt: Du nimmst noch eine Karte. <b>Stehen</b> heißt: Du bist fertig. Ziehen darfst du, so oft du willst, bis du 21 oder mehr hast.'},
  {zug:1,q:'Du hast 8. Was machst du?',g:'S10',h:['H5','C3'],ok:'ziehen',nach:['D9'],good:'Richtig! Bis 11 kann dir beim Ziehen nichts passieren, denn mehr als 10 kommt nie dazu.',bad:{stehen:'Mit 8 gewinnst du nur, wenn der Geber sich überkauft. Und Ziehen ist hier völlig ungefährlich.'}},
  {zug:1,q:'Du hast 19. Und jetzt?',g:'H7',h:['S13','D9'],ok:'stehen',good:'Genau! 19 ist stark. Nur ein Ass oder eine 2 würden dir noch helfen.',bad:{ziehen:'Zu gefährlich! Nur ein Ass oder eine 2 hilft dir. Alles andere ist zu viel.'}},
  {info:1,h:['C10','H6'],title:'Wie groß ist das Risiko?',text:'Mit <b>12</b> überkaufst du dich beim Ziehen in 31 von 100 Fällen. Mit <b>16</b> sind es schon 62 von 100. Je höher deine Zahl, desto gefährlicher.'},
  {zug:1,q:'Weiche 16: Das Ass zählt gerade 11. Ziehen oder stehen?',g:'C9',h:['S14','D5'],ok:'ziehen',nach:['H10'],good:'Mutig und richtig! Mit der 10 zählt das Ass jetzt 1. Du hast immer noch 16 und bist nicht überkauft.',bad:{stehen:'Mit einem Ass, das 11 zählt, kannst du dich nicht überkaufen. Eine Karte ist also geschenkt!'}}]},
 {id:'geber',name:'Was macht der Geber?',sub:'Er hat keine Wahl',steps:[
  {info:1,g:['H10','S6'],title:'Der Geber folgt festen Regeln',text:'Wenn du fertig bist, deckt er seine zweite Karte auf. Hat er <b>16 oder weniger, muss er ziehen</b>. Hat er <b>17 oder mehr, muss er stehen</b>. Ganz egal, was du hast.'},
  {geber:1,q:'Spiel du den Geber! Was muss er tun?',k:['C10','D4'],dann:['H2','S3'],good:'Perfekt gespielt: 14, 16, dann 19. Ab 17 ist Schluss.'},
  {geber:1,q:'Noch einmal. Du bist der Geber.',k:['S9','H3'],dann:['D2','C10'],good:'Tja, 24! Er musste mit 14 ziehen und hat sich überkauft. Dann gewinnen alle, die noch im Spiel sind.'},
  {info:1,g:['D6'],loch:1,title:'Schwach oder stark?',text:'Achte auf seine offene Karte! Mit <b>2 bis 6</b> ist er schwach und überkauft sich in etwa 40 von 100 Runden. Mit <b>7 bis Ass</b> ist er stark, da passiert es nur halb so oft.'},
  {zug:1,q:'Du hast 14, der Geber zeigt eine schwache 6. Was machst du?',g:'D6',h:['C10','S4'],ok:'stehen',good:'Clever! Lass ihm das Risiko. Er muss ziehen, du nicht.',bad:{ziehen:'Warum das Risiko nehmen? Der Geber ist schwach und muss ziehen. Die Chance ist groß, dass er sich überkauft.'}},
  {zug:1,q:'Wieder 14, aber jetzt zeigt er eine starke 10.',g:'S10',h:['C10','D4'],ok:'ziehen',nach:['H5'],good:'Richtig! Gegen eine 10 reicht 14 fast nie. Da musst du es versuchen.',bad:{stehen:'Mit 14 gewinnst du nur, wenn er sich überkauft. Das passiert mit einer 10 selten. Versuch dein Glück mit einer Karte.'}}]},
 {id:'verdoppeln',name:'Verdoppeln',sub:'Doppelt oder nichts',steps:[
  {info:1,g:['C6'],loch:1,h:['H6','D5'],title:'Doppelter Einsatz, eine Karte',text:'Mit deinen <b>ersten zwei Karten</b> darfst du den Einsatz verdoppeln. Dafür bekommst du genau <b>eine</b> Karte, danach ist der Geber dran.'},
  {zug:1,q:'11 gegen eine schwache 6. Dein Zug?',g:'C6',h:['H6','D5'],wahl:['ziehen','stehen','doppel'],ok:'doppel',nach:['S12'],good:'Volltreffer, 21! Mit 11 verdoppelst du fast immer, denn so viele Karten zählen 10.',bad:{ziehen:'Ziehen ist nicht falsch, aber du bist hier im Vorteil. Dann lohnt sich der doppelte Einsatz!',stehen:'Mit 11 kann dir beim Nehmen nichts passieren. Und du bist sogar im Vorteil …'}},
  {choice:1,q:'Du hast verdoppelt und bekommst nur eine 2. Was jetzt?',g:['C6'],loch:1,h:['H6','D5','S2'],opts:['Ich nehme noch eine Karte','Nichts mehr, meine Hand ist fertig'],ok:1,good:'Richtig. Jetzt hoffst du, dass sich der Geber überkauft. Bei einer 6 passiert das oft.',bad:'Das geht leider nicht. Beim Verdoppeln gibt es genau eine Karte.'},
  {zug:1,q:'10 gegen eine 10. Verdoppeln?',g:'H10',h:['C6','D4'],wahl:['ziehen','stehen','doppel'],ok:'ziehen',nach:['S9'],good:'Gut aufgepasst! Der Geber ist genauso stark wie du. Da nimmst du lieber normal eine Karte.',bad:{doppel:'Lieber nicht. Der Geber zeigt selbst eine 10 und ist genauso stark. Verdopple nur, wenn du im Vorteil bist.',stehen:'Mit 10 kannst du dich gar nicht überkaufen. Nimm eine Karte!'}}]},
 {id:'teilen',name:'Teilen',sub:'Aus eins mach zwei',steps:[
  {info:1,g:['D9'],loch:1,h:['S8','H8'],title:'Zwei gleiche Karten',text:'Zählen deine ersten zwei Karten <b>gleich viel</b>, darfst du sie teilen. Du legst noch einmal den gleichen Einsatz dazu und spielst mit <b>zwei Händen</b> weiter.'},
  {zug:1,q:'16 ist die schlechteste Hand. Rette sie!',g:'D9',h:['S8','H8'],wahl:['ziehen','stehen','teilen'],ok:'teilen',nach:['C11','D13'],good:'Aus einer schwachen 16 werden zwei Hände mit 18. Achten teilst du immer!',bad:{ziehen:'Mit 16 überkaufst du dich in 62 von 100 Fällen. Es gibt etwas Besseres!',stehen:'16 reicht gegen eine 9 fast nie. Mach lieber zwei neue Hände daraus.'}},
  {zug:1,q:'Und zwei Zehnen gegen eine 6?',g:'C6',h:['H13','S10'],wahl:['stehen','ziehen','teilen'],ok:'stehen',good:'Genau, 20 gibt man nicht her. Zehnen teilst du nie.',bad:{teilen:'Finger weg! 20 ist schon fast das Beste, was es gibt. Die machst du nicht kaputt.',ziehen:'Auf keinen Fall! Nur ein Ass würde dir helfen.'}},
  {zug:1,q:'Zwei Asse. Was machst du?',g:'H7',h:['S14','D14'],wahl:['ziehen','stehen','teilen'],ok:'teilen',nach:['H9','C12'],good:'Stark! Geteilte Asse bekommen nur je <b>eine</b> Karte. 21 zählt dann als normale 21, nicht als Blackjack.',bad:{ziehen:'Geht, aber zweimal mit 11 zu starten ist viel stärker.',stehen:'Zwei Asse sind nur 12. Da geht viel mehr!'}},
  {info:1,show:['S14','S8'],title:'Zum Merken',text:'<b>Asse und Achten immer teilen.</b><br><b>Zehnen und Fünfen nie.</b><br>Du kannst bis zu vier Hände haben und auch nach dem Teilen verdoppeln.'}]},
 {id:'blackjack',name:'Blackjack!',sub:'Und was du gewinnst',steps:[
  {info:1,h:['S14','H13'],title:'Ass und Zehn auf einen Schlag',text:'Zählen gleich deine <b>ersten zwei Karten</b> 21, hast du einen <b>Blackjack</b>. Er schlägt jede andere 21, auch wenn der Geber sie mit drei Karten schafft.'},
  {pick:1,q:'Was macht aus dem Ass einen Blackjack? Tipp <b>alle</b> an!',h:['S14'],handCap:'Zur Auswahl',hand:['D9','H11','C10','S14','D13'],ok:['H11','C10','D13'],bad:'Such eine Karte, die 10 zählt. Nur 11 + 10 ergibt 21.',good:'Stimmt! Bube, 10 und König zählen alle 10.'},
  {choice:1,q:'Normal gewinnst du so viel dazu, wie du gesetzt hast. Ein Blackjack zahlt <b>3 zu 2</b>, also das Eineinhalbfache. Du hast 100 gesetzt. Wie viel gewinnst du?',opts:['100 Chips','150 Chips','200 Chips'],ok:1,good:'Richtig, 150 Chips! Und deine gesetzten 100 bekommst du natürlich auch zurück.',bad:'Rechne: 100 und noch einmal die Hälfte davon.'},
  {choice:1,q:'Du hast Blackjack, der Geber aber auch. Was passiert?',g:['H14','C12'],h:['S14','H13'],opts:['Unentschieden, ich bekomme meinen Einsatz zurück','Der Geber gewinnt'],ok:0,good:'Genau. Zeigt der Geber ein Ass oder eine 10, schaut er gleich verdeckt nach, ob er Blackjack hat.',bad:'So gemein ist er nicht. Gleichstand heißt: Du bekommst deinen Einsatz zurück.'},
  {info:1,title:'Ganz ehrlich',text:'Auf Dauer ist das <b>Casino im Vorteil</b>. Selbst wer alles richtig macht, verliert im Schnitt etwa 1 von 200 gesetzten Chips, ohne Plan viel mehr. Der Grund: Überkaufst du dich, verlierst du sofort, auch wenn der Geber danach zu viel hat. Hier spielst du nur mit Spiel-Chips.'}]},
 {id:'plan',name:'Einfache Faustregeln',sub:'Fünf Sätze für den Tisch',steps:[
  {info:1,title:'Damit spielst du schon richtig gut',text:'<span class="bj-merk"><b>1.</b> <span>Bis 11: ziehen. Mit 10 und 11 verdoppeln, wenn der Geber weniger zeigt.</span></span><span class="bj-merk"><b>2.</b> <span>12 bis 16: stehen gegen 2 bis 6, sonst ziehen.</span></span><span class="bj-merk"><b>3.</b> <span>Ab 17: stehen.</span></span><span class="bj-merk"><b>4.</b> <span>Zählt ein Ass 11: bis 17 ziehen.</span></span><span class="bj-merk"><b>5.</b> <span>Asse und Achten teilen, Zehnen und Fünfen nie.</span></span>'},
  {zug:1,q:'Kleine Prüfung! 13 gegen eine 4.',g:'H4',h:['C10','D3'],ok:'stehen',good:'Regel 2: Der Geber ist schwach, also stehen.',bad:{ziehen:'Regel 2: Gegen 2 bis 6 bleibst du ab 12 fast immer stehen.'}},
  {zug:1,q:'16 gegen ein Ass.',g:'S14',h:['D9','C7'],ok:'ziehen',nach:['H4'],good:'Regel 2 von der anderen Seite: Der Geber ist stark, also ziehen. Und es hat geklappt, 20!',bad:{stehen:'Ein Ass ist sehr stark. Mit 16 würdest du meistens verlieren, also zieh lieber.'}},
  {zug:1,q:'Weiche 17 gegen eine 8.',g:'C8',h:['H14','S6'],ok:'ziehen',nach:['D3'],good:'Regel 4: Das Ass beschützt dich. Aus 17 wurde 20!',bad:{stehen:'17 ist mit einem Ass nicht das Ende. Es kann ja auf 1 ausweichen, also kostet dich ein Versuch nichts.'}},
  {zug:1,q:'Zwei Fünfen gegen eine 5.',g:'D5',h:['H5','S5'],wahl:['ziehen','stehen','doppel','teilen'],ok:'doppel',nach:['C10'],good:'Meisterhaft! Zwei Fünfen sind 10, und mit 10 verdoppelst du gegen eine schwache Karte.',bad:{teilen:'Fünfen teilst du nie. Zusammen sind sie 10, das ist viel besser.',ziehen:'Fast! Du bist stark und der Geber schwach. Dann lohnt sich mehr Einsatz.',stehen:'Mit 10 kannst du dich nicht überkaufen. Da geht viel mehr!'}},
  {info:1,title:'Gut gespielt ist nicht gleich gewonnen',text:'Auch mit dem besten Zug verlierst du oft, das ist einfach Pech. Bewerte dich deshalb nach deinen <b>Entscheidungen</b>, nicht nach den Chips. Im Übungsspiel hilft dir Karlo dabei.'}]}
];
// Karten kommen in den kleinen Tisch der Lektion geflogen
const herein=(box,l)=>l.forEach((el,i)=>anim(el,[{offset:0,opacity:0,transform:'translate(90px,-70px) rotate(16deg)'},{offset:.4,opacity:1}],480,i*260));
const neueKarten=(box,n)=>[...box.querySelectorAll('.bj-z:last-child .pc')].slice(-n);
const tauschen=(box,s)=>{box.querySelector('.bj-mini').outerHTML=mini(s)};
let warten=false;                                                              // in einer Lektion fliegt gerade etwas
const spaeter=(box,fn,ms)=>{const m=box.firstElementChild;warten=true;setTimeout(()=>{warten=false;if(box.isConnected&&box.firstElementChild===m)fn()},calm.matches?0:ms)};
const kinds={
  zahl:{hint:'Rechne in Ruhe nach.',
    html:s=>`${mini({h:s.h,geheim:1})}<div class="bj-zahlen">${s.opts.map(n=>`<button type="button" class="opt" data-n="${n}">${n}</button>`).join('')}</div>`,
    start:()=>{warten=false},
    click(e,s,{box,say,solve}){
      const b=e.target.closest('[data-n]');if(!b)return;
      const n=+b.dataset.n, r=B.zaehl(s.h).n;
      if(n!==r){b.classList.add('wrong');shake(b);
        say(false,n>21&&s.h.some(c=>B.wert(c)===11)?`Mit ${n} wärst du überkauft. Dann zählt ein Ass lieber 1.`:s.h.some(c=>B.wert(c)===11)?'Fast. Das Ass zählt 11, solange du damit nicht über 21 kommst. Sonst 1.':'Zähl noch einmal. Bube, Dame und König zählen immer 10.');return}
      b.classList.add('right');tauschen(box,{h:s.h});pop(box.querySelector('.bj-zahl'));confetti(b);solve(s.good);
    }},
  zug:{hint:'Was machst du?',
    html:s=>`${mini({g:[s.g],loch:1,h:s.h})}<div class="bj-wahl">${(s.wahl||['ziehen','stehen']).map(z=>knopf(z)).join('')}</div>`,
    start:()=>{warten=false},
    click(e,s,{box,say,solve}){
      const b=e.target.closest('[data-zug]');if(!b||warten)return;
      const z=b.dataset.zug;
      if(z!==s.ok){shake(b);say(false,s.bad?.[z]||B.rat(s.h,s.g).grund);return}
      b.classList.remove('ghost');
      if(!s.nach){confetti(b);solve(s.good);return}
      if(z==='teilen'){tauschen(box,{g:[s.g],loch:1,h:[s.h[0],s.nach[0]],h2:[s.h[1],s.nach[1]]});herein(box,[...box.querySelectorAll('.bj-zwei .pc:last-child')])}
      else{tauschen(box,{g:[s.g],loch:1,h:[...s.h,...s.nach]});herein(box,neueKarten(box,s.nach.length))}
      spaeter(box,()=>{confetti(box.querySelector('.bj-z:last-child .bj-zahl'));solve(s.good)},620);
    }},
  geber:{hint:'Bis 16 ziehen, ab 17 stehen.',
    html:s=>`${mini({g:s.k})}<div class="bj-wahl">${knopf('ziehen')}${knopf('stehen')}</div>`,
    start:s=>{warten=false;s.da=0},
    click(e,s,{box,say,solve}){
      const b=e.target.closest('[data-zug]');if(!b||warten)return;
      const l=[...s.k,...s.dann.slice(0,s.da)], n=B.zaehl(l).n, soll=n<17?'ziehen':'stehen';
      if(b.dataset.zug!==soll){shake(b);say(false,n<17?`Er hat ${n}. Bis 16 <b>muss</b> er ziehen, auch wenn er nicht will.`:`Er hat ${n}. Ab 17 darf er keine Karte mehr nehmen.`);return}
      if(soll==='stehen'){confetti(b);solve(s.good);return}
      s.da++;tauschen(box,{g:[...l,s.dann[s.da-1]]});herein(box,neueKarten(box,1));
      const m=B.zaehl([...l,s.dann[s.da-1]]).n;
      spaeter(box,()=>m>21?(confetti(box.querySelector('.bj-zahl')),solve(s.good)):say(true,`Richtig, mit ${n} muss er ziehen. Jetzt hat er ${m}. Und weiter?`,true),560);
    }}
};
const whyNot=c=>`${cardTxt(c)} zählt ${B.wert(c)===11?'1 oder 11':B.wert(c)}. Gesucht sind die 10, Bube, Dame und König.`;

/* ---------- Spickzettel ---------- */
// Die Tabelle kommt direkt aus der Grundstrategie in den Regeln, sie kann also nicht davon abweichen
const TAB=[['Deine Zahl',[['bis 8',[5,3]],['9',[5,4]],['10',[6,4]],['11',[6,5]],['12',[10,2]],['13 bis 16',[10,3]],['ab 17',[10,7]]]],
  ['Mit Ass (zählt 11)',[['A 2, A 3',[14,2]],['A 4, A 5',[14,4]],['A 6',[14,6]],['A 7',[14,7]],['ab A 8',[14,8]]]],
  ['Zwei gleiche',[['2 2, 3 3',[2,2]],['4 4',[4,4]],['5 5',[5,5]],['6 6',[6,6]],['7 7',[7,7]],['8 8',[8,8]],['9 9',[9,9]],['10 10',[10,10]],['A A',[14,14]]]]];
const KURZ={ziehen:'Z',stehen:'S',doppel:'V',teilen:'T'}, OFFEN=[2,3,4,5,6,7,8,9,10,14];
const tabelle=()=>`<table class="bj-tab"><thead><tr><th scope="col">Geber</th>${OFFEN.map(u=>`<th scope="col">${u===14?'A':u}</th>`).join('')}</tr></thead>${TAB.map(([t,z])=>`<tbody><tr><th colspan="11" scope="rowgroup" class="bj-tg">${t}</th></tr>${z.map(([n,[a,b]])=>`<tr><th scope="row">${n}</th>${OFFEN.map(u=>{
  const r=B.rat(['H'+a,'S'+b],'D'+u).zug;return `<td class="bj-t-${r}"><abbr title="${NAME[r]}">${KURZ[r]}</abbr></td>`}).join('')}</tr>`).join('')}</tbody>`).join('')}</table>`;
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Blackjack</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Näher an 21 kommen als der Geber. Über 21 hast du sofort verloren.</p>
    <h3>Kartenwerte</h3><p>2 bis 10 zählen ihre Zahl. Bube, Dame und König zählen 10. Das Ass zählt 11 oder 1, wie es besser passt.</p>
    <h3>Deine Züge</h3><p><b>Ziehen:</b> noch eine Karte. <b>Stehen:</b> fertig. <b>Verdoppeln:</b> doppelter Einsatz und genau eine Karte, nur mit den ersten zwei Karten. <b>Teilen:</b> Zwei Karten mit gleichem Wert werden zwei Hände, jede mit vollem Einsatz. Höchstens vier Hände, geteilte Asse bekommen nur je eine Karte.</p>
    <h3>Der Geber</h3><p>Zieht bis 16 und steht ab 17. Zeigt er ein Ass oder eine 10, schaut er zuerst nach, ob er Blackjack hat.</p>
    <h3>Auszahlung</h3><p>Gewonnen: Einsatz noch einmal dazu. Blackjack (Ass und 10er-Karte sofort): das Eineinhalbfache dazu. Gleichstand: Einsatz zurück.</p>
    <h3>Der beste Zug</h3><p>Oben die offene Karte vom Geber, links deine Hand.</p>${tabelle()}
    <p class="bj-leg"><span class="bj-t-ziehen">Z</span> Ziehen <span class="bj-t-stehen">S</span> Stehen <span class="bj-t-doppel">V</span> Verdoppeln <span class="bj-t-teilen">T</span> Teilen</p>
    <p class="hint">Kannst du nicht mehr verdoppeln, dann zieh. Nur mit Ass und 7 bleibst du dann stehen.</p>
    <h3>Tischlimit</h3><p>So viel darfst du pro Runde höchstens setzen. In der Übersicht unter „Dein Tisch“ kannst du es ausschalten oder selbst festlegen. Verdoppeln und Teilen geht auch über das Limit hinaus, wenn deine Chips dafür reichen.</p>
    <h3>Mit Freunden</h3><p>Bis zu fünf Spieler sitzen an einem Tisch, jeder spielt für sich gegen denselben Geber. Wer nach der letzten Runde am meisten dazugewonnen hat, gewinnt. Das Limit stellt der Gastgeber im Warteraum ein, auch „Kein Limit“ geht.</p>
    <h3>Gut zu wissen</h3><p>Gespielt wird mit 6 gemischten Kartenspielen. In echten Casinos gibt es kleine Unterschiede, zum Beispiel beim Teilen. Manche zahlen für Blackjack nur 6 zu 5, das ist deutlich schlechter für dich. Und auf Dauer ist das Casino immer im Vorteil.</p>`);
}

/* ---------- Dein Tisch: Tischlimit (#blackjack/tisch) ----------
   Gespeichert in D.tisch = {limit: 'stufe' | 'keins' | 'eigen', eigen: Zahl}. Gilt ab der nächsten Partie: Jede Partie merkt sich ihr Limit in g.R.max */
const Z=D.tisch=Object.assign({limit:'stufe',eigen:500},D.tisch);
const LIMIT=[['stufe','Wie die Stufe','Auf Leicht höchstens 200, auf Mittel 300, auf Schwer 500. Im Übungsspiel 200.'],
  ['keins','Kein Limit','Du darfst in jeder Runde alle deine Chips setzen. Mehr Nervenkitzel, aber auch schneller vorbei.'],
  ['eigen','Eigenes Limit','Du legst selbst fest, wie viel pro Runde erlaubt ist.']];
const limitArt=()=>['keins','eigen'].includes(Z.limit)?Z.limit:'stufe', eigenes=()=>B.limit(Z.eigen,50);
const limitTxt=()=>({stufe:'wie die Stufe',keins:'ausgeschaltet',eigen:`höchstens ${betrag(eigenes())}`})[limitArt()];
// Tisch für eine neue Partie. Das eigene Limit liegt nie unter dem Mindesteinsatz der Stufe
const tischFuer=stufe=>{const R=B.TISCH[stufe], a=limitArt();return {...R,max:a==='keins'?0:a==='eigen'?B.limit(eigenes(),R.min):R.max}};
const tischZeile=()=>`<a class="card el-link" href="#blackjack/tisch"><span class="g-txt"><b>Dein Tisch</b><span>Tischlimit: ${limitTxt()}</span></span><span class="go" aria-hidden="true">→</span></a>`;
function tischSeite(){
  main.innerHTML=`<div class="hero-d"><h2>Dein Tisch</h2><p>Das Tischlimit ist der höchste Einsatz pro Runde. Es gilt für jede neue Partie gegen den Geber.${D.game||D.partie.game?' Dein laufendes Spiel behält sein Limit.':''}</p></div>
    ${LIMIT.map(([a,n,t])=>`<button type="button" class="card rg-werk" data-limit="${a}"><i aria-hidden="true"></i><span class="g-txt"><b>${n}</b><span>${t}</span></span></button>`).join('')}
    <div class="card rg bj-eigen"><label class="set-row"><span>Höchster Einsatz<small>50 bis ${betrag(B.LIMIT_MAX)}, in Zehnerschritten</small></span><input class="el-in" id="bjEigen" type="number" inputmode="numeric" min="50" max="${B.LIMIT_MAX}" step="10"></label><p class="hint" id="bjEigenTxt" aria-live="polite"></p></div>
    <a class="btn wide" href="#blackjack/${D.partie.game?'partie':'stufen'}">${D.partie.game?'Partie fortsetzen':'Spielen'}</a><a class="btn ghost wide" href="#blackjack/spiel">${D.game?'Übungsspiel fortsetzen':'Übungsspiel mit Karlo'}</a>
    <p class="hint">Mit Freunden stellt der, der den Raum geöffnet hat, das Limit dort im Warteraum ein.</p>`;
  const zeig=()=>{
    const a=limitArt(), n=eigenes();
    main.querySelectorAll('[data-limit]').forEach(b=>{const an=b.dataset.limit===a;b.classList.toggle('an',an);b.setAttribute('aria-pressed',an)});
    $('bjEigen').value=n;$('bjEigen').disabled=a!=='eigen';main.querySelector('.bj-eigen').classList.toggle('bj-aus-feld',a!=='eigen');
    const hoeher=[['mittel','Mittel'],['schwer','Schwer']].filter(([s])=>B.TISCH[s].min>n);
    $('bjEigenTxt').textContent=a!=='eigen'?'Wähle „Eigenes Limit“, um hier eine Zahl einzugeben.':hoeher.length?`Auf ${hoeher.map(([s,t])=>`${t} gilt ${B.TISCH[s].min}`).join(', auf ')}, denn so viel musst du dort mindestens setzen.`:'Gilt auf allen Stufen und im Übungsspiel.';
  };
  main.querySelectorAll('[data-limit]').forEach(b=>b.onclick=()=>{Z.limit=b.dataset.limit;save();zeig()});
  $('bjEigen').onchange=e=>{if(e.target.value.trim())Z.eigen=B.limit(e.target.value,50);save();zeig()};
  zeig();rise(main.children);
}

/* ---------- Übungsspiel und normales Spiel ---------- */
function game(P){                                     // P: siehe Kopf von lernen.js
  // busy: gerade fliegt etwas, Knöpfe tun nichts. chips: Zahl oben links (wartet beim Gewinn, bis die Chips angekommen sind)
  let g=P.game=B.pruef(P.game), timer=null, alive=true, busy=false, note='', tip=null, fehler='', chips=0, fertig=false, lastHead='', rede=['',''], gezeigt=0, eil=null, vorAlles=null;   // vorAlles = was vor „Alles“ im Kreis lag
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  // Knöpfe sperren, bis die Bewegung vorbei ist (auch ohne Animation kurz, gegen Doppeltipper). kurz = Antippen überspringt den Rest (eil)
  const sperre=(ms,fn,kurz)=>{
    const los=()=>{busy=false;eil=null;fn()};
    busy=true;eil=kurz?()=>{clearTimeout(timer);leer();los()}:null;later(los,calm.matches?Math.min(ms,320):ms);
  };
  const haben=()=>g.phase==='setzen'?g.chips-B.summe(g.bet):g.chips;
  const offen=()=>g.schuh[g.geber[0]];
  const setzt=()=>B.summe(g.bet);

  function start(){
    clearTimeout(timer);eil=null;
    g=P.game=B.neu(tischFuer(P.real?P.level:'uebung'));vorAlles=null;save();
    busy=fertig=false;note=fehler='';tip=null;lastHead='';chips=haben();draw(true);
  }

  /* ---------- Was sagt der Coach? ---------- */
  function ergebnis(){
    const n=B.bilanz(g), eins=g.hands.length===1, e=g.hands[0].erg.art, d=B.zaehl(B.karten(g,g.geber)).n, dBJ=B.istBJ(B.karten(g,g.geber)), ich=B.zaehl(B.hand(g,0)).n;
    const kopf=eins&&e==='blackjack'?'Blackjack!':n>0?'Gewonnen!':n<0?eins&&e==='ueber'?'Überkauft':'Verloren':'Unentschieden';
    const warum=dBJ?e==='gleich'?'Ihr habt beide Blackjack. Du bekommst deinen Einsatz zurück.':'Der Geber hat Blackjack. Dagegen kann man nichts machen.'
      :!eins?`${g.hands.filter(h=>h.erg.plus>0).length||'Keine'} von ${g.hands.length} Händen gewonnen. Der Geber hat ${d>21?`sich mit ${d} überkauft`:d}.`
      :e==='blackjack'?'Ass und 10 mit den ersten zwei Karten zahlen das Eineinhalbfache.':e==='ueber'?`${ich} ist mehr als 21, da hilft auch der Geber nicht mehr.`:e==='gleich'?`Ihr habt beide ${d}. Du bekommst deinen Einsatz zurück.`
      :d>21?`Der Geber hat sich mit ${d} überkauft.`:`Du hast ${ich}, der Geber ${d}.`;
    const lob=P.help&&!P.real&&g.rund&&!dBJ&&n<0&&!g.rund.schlecht?' Deine Züge waren richtig, das war einfach Pech.':'';
    return [kopf,warum+lob];
  }
  function coach(){
    if(g.phase==='setzen'){
      const s=setzt();
      if(P.real)return [s?`Einsatz ${betrag(s)}`:'Dein Einsatz',g.R.max?`Mindestens ${betrag(g.R.min)}, höchstens ${betrag(B.hoechst(g))}.`:`Mindestens ${betrag(g.R.min)}, nach oben kein Limit.`];
      return ['Wie viel setzt du?',g.runde>1&&s?'Dein letzter Einsatz liegt schon da. Du kannst ihn ändern oder gleich austeilen lassen.':'Tipp auf die Chips, dann auf „Austeilen“. Zum Üben reichen 50 völlig.'];
    }
    if(g.phase==='ende')return ergebnis();
    if(g.phase==='geber')return !g.offen&&B.natur(g,g.hands[0])?['Blackjack!','Mal sehen, was der Geber hat.']:['Der Geber ist dran',g.offen?'Bis 16 muss er ziehen, ab 17 muss er stehen.':'Er deckt seine zweite Karte auf.'];
    const l=B.hand(g), {n,weich}=B.zaehl(l), d=B.darf(g), viele=g.hands.length>1;
    const kopf=`${viele?`Hand ${g.akt+1} von ${g.hands.length}: `:'Du hast '}${weich?'weiche ':''}${n}`;
    if(P.real)return [kopf,`Der Geber zeigt ${zeigt(offen())}.`];
    return [kopf,`Der Geber zeigt ${zeigt(offen())}. ${d.teilen?'Du hast zwei gleiche Werte und dürftest teilen.':n<12?'Überkaufen kannst du dich mit der nächsten Karte nicht.':weich?'Dein Ass zählt 11 und kann auf 1 ausweichen.':`Ziehst du, überkaufst du dich in ${Math.round(B.risiko(l)*100)} von 100 Fällen.`}`];
  }
  // War der Zug gut? Verglichen wird mit der Grundstrategie. Kostet ein anderer Zug fast nichts, zählt er auch als gut
  function urteil(z){
    const l=B.hand(g), d=B.darf(g), r=B.rat(l,offen(),d);
    if(z===r.zug)return {gut:true,txt:`<b class="bj-gut">Gut!</b> ${r.grund}`};
    const e=B.ev(l,offen(),d);
    return e[r.zug]-e[z]<.03?{gut:true,txt:`<b class="bj-gut">Geht auch.</b> Einen Hauch besser ist ${NAME[r.zug]}.`}:{gut:false,txt:`<b class="bj-schlecht">Besser: ${NAME[r.zug]}.</b> ${r.grund}`};
  }

  /* ---------- Zeichnen ---------- */
  // Jede Karte bekommt ihre Nummer im Schuh als Kennung, denn „Herz 7“ gibt es sechsmal
  const karte=i=>card(g.schuh[i]).replace(/data-id="[^"]*"/,`data-id="k${i}"`);
  const blatt=(k,mehr='')=>`<span class="bj-reihe" style="--k:${k.length+(mehr?1:0)}">${k.map(karte).join('')}${mehr}</span>`;
  // Leuchten der Zahl: ab 17 schwach, bei 21 voll
  const glut=n=>n>16&&n<22?(n-16)/5:0;
  const ERG={ueber:'Überkauft',blackjack:'Gewonnen',verloren:'Verloren',gewonnen:'Gewonnen',gleich:'Gleichstand'};
  const geldTxt=n=>g.hands.length>2?kurzBetrag(n,1000):betrag(n);            // drei oder vier Hände: wenig Platz
  function handHtml(h,i){
    const l=B.karten(g,h.k), {n}=B.zaehl(l), dran=g.phase==='spielen'&&i===g.akt, eng=g.hands.length>2, lang=g.hands.length<2||!eng&&h.erg&&Math.abs(h.erg.plus)<10000;
    const fuss=h.erg?`<span class="bj-erg ${h.erg.plus>0?'bj-plus':h.erg.plus<0?'bj-minus':''}">${lang?ERG[h.erg.art]+' ':''}<b>${h.erg.plus?plus(h.erg.plus,eng&&1000):eng?'±0':''}</b></span>`:`<span class="bj-geld">${stapel(h.bet,4)}<b>${geldTxt(h.bet)}</b></span>`;
    return `<div class="bj-hand ${dran&&g.hands.length>1?'bj-dran':''} ${g.phase==='spielen'&&!dran?'bj-ruht':''} ${h.dop&&g.hands.length<2?'bj-quer':''} ${n>21?'bj-aus':h.erg?.art==='verloren'?'bj-verl':''}" role="group" aria-label="Deine Hand${g.hands.length>1?' '+(i+1):''}: ${n}${h.erg?', '+ERG[h.erg.art]:''}">${blatt(h.k)}<b class="bj-zahl ${n>21?'bj-zu':B.natur(g,h)?'bj-nat':''}" style="--g:${glut(n)}">${B.natur(g,h)?'Blackjack':n}</b><span class="bj-fuss">${fuss}</span></div>`;
  }
  function tisch(){
    const G=B.karten(g,g.geber), s=setzt(), n=g.offen?B.zaehl(G).n:G.length?B.wert(G[0]):0;
    const satz=g.phase==='ende'&&g.serie>2&&B.bilanz(g)>0?`${g.serie} Siege in Folge`:g.phase==='setzen'?'Blackjack zahlt 3 zu 2':g.phase==='ende'&&n>21?`Der Geber hat sich mit ${n} überkauft`:'Der Geber zieht bis 16, steht ab 17';
    return `<div class="ca-tisch bj-tisch ${P.real?'bj-real':''}" data-phase="${g.phase}">
      <div class="bj-geber"><span class="bj-wer">${robo(g.phase==='geber',false,roboCol(P)||'#e9b949','G')}<small>Geber</small></span>
        <div class="bj-oben ${n>21?'bj-aus':''}" role="group" aria-label="Karten vom Geber${n?': '+n:''}">${G.length?`${g.offen?blatt(g.geber):blatt(g.geber.slice(0,1),back())}<b class="bj-zahl ${n>21?'bj-zu':''}">${g.offen&&B.istBJ(G)?'Blackjack':n}</b>`:''}</div>
        <span class="bj-schuh" aria-hidden="true"><span class="bj-kiste">${back()}<i></i></span><small>${g.schuh.length-g.pos}</small></span></div>
      <p class="bj-satz">${satz}</p>
      ${g.hands.length?`<div class="bj-haende" data-n="${g.hands.length}" style="--sp:${g.hands.map((_,i)=>g.hands.length>2&&g.phase==='spielen'&&i===g.akt?'1.5fr':'1fr').join(' ')}">${g.hands.map(handHtml).join('')}</div>`
        :`<div class="bj-kreis ${s>=g.R.min?'bj-da':''}" role="img" aria-label="Dein Einsatz: ${betrag(s)}">${s?`${stapel(s)}<b>${betrag(s)}</b>`:'<span>Einsatz</span>'}</div>`}</div>`;
  }
  function knoepfe(){
    if(g.phase==='setzen')return `<div class="bj-chips">${B.auswahl(g.R,B.hoechst(g)).map(w=>`<button type="button" class="bj-chip" data-chip="${w}" aria-label="${betrag(w)} Chips dazulegen">${chip(w)}</button>`).join('')}${!g.R.max||g.R.max>1000?`<button type="button" class="bj-chip bj-alles" data-act="alles">${B.hoechst(g)===g.R.max?'Max':'Alles'}</button>`:''}</div>
      <button type="button" class="btn ghost" data-act="weg" ${g.bet.length?'':'disabled'}>Zurücknehmen</button><button type="button" class="btn" data-act="los">Austeilen</button>`;
    if(g.phase==='ende'){const n=B.bilanz(g);return `<p class="bj-bilanz">Diese Runde <b class="${n>0?'bj-gut':''}">${n?plus(n):'±0'}</b></p><button type="button" class="btn bj-weiter" data-act="weiter">${g.over?'Zum Ergebnis':'Nächste Runde'}</button>`}
    const d=B.darf(g);
    return ['ziehen','stehen','doppel','teilen'].map(z=>`<button type="button" class="btn ghost ${tip&&tip.zug===z?'bj-tipp':''}" data-zug="${z}" ${d[z]?'':'disabled'}>${NAME[z]}</button>`).join('');
  }
  function kasse(){
    const r=`Runde ${g.runde}${g.R.runden?` von ${g.R.runden}`:''}`;
    return `<div class="bj-kasse" role="img" aria-label="Du hast ${betrag(chips)} Chips. ${g.R.ziel?`Ziel ${betrag(g.R.ziel)}. `:''}${r}"><span class="bj-vorrat">${stapel(Math.max(5,chips),5)}</span><span class="bj-stand"><b>${betrag(chips)}</b><small>${g.R.ziel?`Ziel ${betrag(g.R.ziel)} · `:''}${r}</small></span></div>`;
  }
  /* first = alles neu aufbauen, ohne Bewegung. still = Text der Sprechblase bleibt noch stehen, damit er die Karte nicht verrät, bevor sie liegt.
     Rückgabe: wann die letzte Karte liegt (Millisekunden) */
  function draw(first,still){
    leiste();
    const alt=first?new Map():spots(main), loch=!first&&main.querySelector('.bj-geber .bj-reihe .back'), vorher=first?0:main.querySelectorAll('.bj-hand').length, my=g.phase!=='geber';
    if(!still)rede=coach();
    const [head,txt]=rede;
    const html=`<div class="g-top">${kasse()}${P.real?'':`<button type="button" class="chip" data-act="tip" ${g.phase==='spielen'?'':'disabled'}>💡 Tipp</button>`}</div>
      ${tisch()}
      ${coachHtml({real:P.real&&P.level,mine:my,tip:tip?.txt,note:P.real?'':note,head,txt:(P.help||P.real||g.phase==='ende')&&(P.real||!note)?txt:''})}
      <div class="bj-acts" data-phase="${g.phase}">${knoepfe()}</div>`;
    if(first||!main.querySelector('.bj-tisch'))main.innerHTML=html;else umbau(html);
    // Karten: was schon lag, gleitet weiter. Neue kommen verdeckt aus dem Schuh und drehen sich im Flug um
    let t=0;
    if(!first&&!calm.matches){
      const box=main.querySelectorAll('.bj-hand'), H=[...box].map(h=>[...h.querySelectorAll('.pc')]), G=[...main.querySelectorAll('.bj-geber .bj-reihe .pc')], neu=[], liegt=new Map();
      const folge=alt.size||!H.length?[...H.flat(),...G]:[H[0][0],G[0],H[0][1],G[1]];                             // Austeilen: reihum
      if(vorher&&H.length>vorher)t=160;                                                                          // Teilen: erst rücken die Hände auseinander
      for(const el of folge){
        const o=alt.get(el.dataset.id), zu=el.classList.contains('back');
        if(o)flyFrom(el,o);
        else if(zu&&loch)continue;
        else if(loch&&el===G[1]){umdrehen(el);liegt.set(el,300);t+=430}
        else{neu.push([el,t,zu]);if(!zu)liegt.set(el,t+FLUG*.55);t+=TAKT}
      }
      if(t)t+=FLUG-TAKT;
      geben(neu);
      // Zahlen laufen erst hoch, wenn die Karte liegt. Danach kommt, was die Hand wert ist
      punkte(G,main.querySelector('.bj-oben'),liegt);
      H.forEach((k,i)=>{
        const wann=punkte(k,box[i],liegt), n=B.zaehl(B.hand(g,i)).n;
        if(wann&&n===21)B.natur(g,g.hands[i])?jubel(box[i],k,wann):zGlanz(k,wann+80);
      });
      if(gezeigt!==chips)rollen(main.querySelector('.bj-stand b'),gezeigt,[[0,chips,chips>gezeigt?480:260]],(el,n)=>{el.textContent=betrag(n)});
    }
    gezeigt=chips;
    if(head!==lastHead){pop(main.querySelector('.coach .bubble'));lastHead=head}
    if(tip)hopSmall(main.querySelector('.karlo'),true);
    return t;
  }

  /* ---------- Effekte ----------
     Alles, was nur kurz da ist, hat die Klassen „zug“ (umbau() lässt es in Ruhe) und „bj-fx“ (leer() räumt es weg).
     Lichtstreif, Licht dahinter, Funken und Schriftzug sind für alle Spiele gleich und stehen in zauber.js (Klasse „z-fx“).
     Der fertige Zustand steht immer schon in der Anzeige, die Effekte führen nur dorthin: Bricht einer ab, stimmt trotzdem alles */
  const FLUG=480, TAKT=220;                                                  // so lange fliegt eine Karte, so viel später kommt die nächste
  const fx=(cls,html='')=>{const e=document.createElement('span');e.className=`zug bj-fx ${cls}`;e.setAttribute('aria-hidden','true');e.innerHTML=html;return e};
  const laeufe=new Set();                                                    // Zahlen, die gerade laufen
  function leer(){
    zLeer();main.querySelectorAll('.bj-fx').forEach(e=>e.remove());
    laeufe.forEach(fn=>fn());
    main.getAnimations({subtree:true}).forEach(a=>{if(a.effect.getComputedTiming().endTime<1e6)a.finish()});     // Dauer-Bewegungen wie Karlo laufen weiter
  }
  // Zahl laufen lassen: stufen = [[ab wann, Ziel, Dauer], …], zeig(el, zahl) schreibt sie hin. Ändert umbau() die Zahl, ist sie schon richtig und der Lauf hört auf
  function rollen(el,von,stufen,zeig){
    if(calm.matches||!el)return;
    const ende=[el.textContent,el.className,el.getAttribute('style')||''], t0=performance.now();let ist=ende[0];
    const fertig=()=>{laeufe.delete(fertig);if(el.textContent===ist)[el.textContent,el.className,el.style.cssText]=ende};
    const bild=()=>{
      if(!laeufe.has(fertig))return;
      if(!alive||!el.isConnected||el.textContent!==ist)return void laeufe.delete(fertig);
      const t=performance.now()-t0;let n=von;
      if(t>=stufen.at(-1)[0]+stufen.at(-1)[2])return fertig();
      for(const [ab,ziel,ms] of stufen)if(t>ab)n=Math.round(n+(ziel-n)*(1-(1-Math.min(1,(t-ab)/ms))**2));
      zeig(el,n);ist=el.textContent;requestAnimationFrame(bild);
    };
    laeufe.add(fertig);requestAnimationFrame(bild);
  }
  // Punktzahl einer Hand mitlaufen lassen (liegt = Karte → wann sie liegt). Überkauft: Karten kippen und werden dunkel
  function punkte(karten,box,liegt){
    const neu=karten.filter(k=>liegt.has(k)).sort((a,b)=>liegt.get(a)-liegt.get(b));if(!neu.length)return;
    const c=k=>g.schuh[k.dataset.id.slice(1)], l=karten.filter(k=>k.dataset.id&&!liegt.has(k)).map(c), von=B.zaehl(l).n, el=box.querySelector('.bj-zahl');
    const stufen=neu.map(k=>[liegt.get(k),B.zaehl((l.push(c(k)),l)).n,150]), [wann,n]=stufen.at(-1), oben=box.matches('.bj-oben');
    rollen(el,von,stufen,(e,n)=>{e.textContent=n;e.className=`bj-zahl ${n>21?'bj-zu':''}`;if(!oben)e.style.setProperty('--g',glut(n))});
    if(!von)anim(el,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],240,stufen[0][0]);
    if(n>21){
      dunkel(karten,wann);
      box.querySelector('.bj-reihe').animate(['none','translateX(-5px)','translateX(4px)','translateX(-2px)','none'].map(transform=>({transform})),{duration:340,delay:wann});
      karten.forEach((k,i)=>k.animate([{transform:'none'},{transform:`rotate(${i%2?5:-5}deg) translateY(5px)`,offset:.4},{transform:'none'}],{duration:560,delay:wann,easing:'ease-in-out',composite:'add'}));
    }
    return wann;
  }
  const dunkel=(karten,wann)=>calm.matches||karten.forEach(k=>k.animate([{opacity:0},{opacity:1}],{duration:320,delay:wann,fill:'backwards',pseudoElement:'::after'}));
  // Lage einer Karte im Raum: Versatz, Drehung auf dem Tisch, Umdrehen (180 = Rückseite), Größe
  const lage=(x,y,dreh,um,s)=>`translate(${x}px,${y}px) perspective(600px) rotate(${dreh}deg) rotateY(${um}deg) scale(${s})`;
  // Rückseite, die auf der Karte liegt, solange sie verdeckt ist. ab / bis = Teil der Bewegung, in dem man sie sieht
  function ruecken(el,ab,bis,o){
    const b=document.createElement('span');b.className='cover';el.append(b);
    b.animate(ab?[{opacity:0},{opacity:0,offset:ab},{opacity:1,offset:ab+.001},{opacity:1}]:[{opacity:1},{opacity:1,offset:bis},{opacity:0,offset:bis+.001},{opacity:0}],{...o,fill:'both'}).onfinish=()=>ab||b.remove();
  }
  // Karten aus dem Schuh geben: l = [[Karte, wann, bleibt verdeckt], …]. Erst alles messen, dann bewegen
  function geben(l){
    if(!l.length)return;
    const m=kasten(main), q=kasten(main.querySelector('.bj-schuh .pc')), x=q.left+q.width/2-m.left, y=q.top+q.height/2-m.top, breit=main.querySelector('.bj-schuh .pc').offsetWidth, orte=l.map(([el])=>mitteVon(el));
    l.forEach(([el,delay,zu],i)=>{
      const z=orte[i], dx=x-z.x, dy=y-z.y, s=breit/z.w, um=zu?0:180, q=el.matches('.bj-quer .pc:last-child')?90:0, o={duration:FLUG,delay,easing:'cubic-bezier(.35,.1,.45,1)'};
      el._flug=el.animate([{offset:0,opacity:0,zIndex:5,transform:lage(dx,dy,14,um,s)},{offset:.1,opacity:1},{offset:.35,zIndex:5,transform:lage(dx*.55,dy*.55-6,q*.4-13,um,(1+s)/2+.1)},{offset:.72,zIndex:5,transform:lage(0,0,q+5,0,1.06)},{offset:1,transform:lage(0,0,q,0,1)}],{...o,fill:'backwards'});
      if(um)ruecken(el,0,.535,o);
    });
    main.querySelector('.bj-kiste .pc').animate([{transform:'translateY(-10px)'},{transform:'none'}],{duration:TAKT,iterations:l.length,delay:l[0][1]+60,easing:'ease-out'});   // die nächste Karte rutscht im Schuh nach
  }
  // Verdeckte Karte vom Geber umdrehen
  function umdrehen(el){
    const o={duration:560,easing:'ease-in-out'};
    el._flug=el.animate([{zIndex:5,transform:lage(0,0,0,180,1)},{zIndex:5,transform:lage(0,-9,-3,90,1.14)},{zIndex:5,transform:lage(0,0,0,0,1)}],{...o,fill:'backwards'});
    ruecken(el,0,.5,o);
  }
  // Der Geber hebt die Ecke seiner verdeckten Karte an und schaut nach
  const lugen=()=>anim(main.querySelector('.bj-oben .back'),[{transform:'none'},{transform:'perspective(260px) translateY(-8px) rotate(-4deg) rotateX(34deg) scale(1.04)',offset:.35},{transform:'perspective(260px) translateY(-8px) rotate(-4deg) rotateX(34deg) scale(1.04)',offset:.65},{transform:'none'}],560);
  // Goldener Schriftzug auf Höhe des Satzes in der Tischmitte
  function ruf(text,wann=0,ms){const T=main.querySelector('.bj-tisch'), s=T.querySelector('.bj-satz');zRuf(T,text,wann,ms,s.offsetTop+s.offsetHeight/2)}
  // Blackjack: Licht hinter den Karten, sie heben sich, dazu Glanz, Funken und Schriftzug
  function jubel(box,karten,wann){
    const T=main.querySelector('.bj-tisch'), reihe=box.querySelector('.bj-reihe'), r=reihe.getBoundingClientRect(), b=r.height*1.3;
    zSchein(T,{getBoundingClientRect:()=>({left:r.left+(r.width-b)/2,top:r.top,width:b,height:r.height})},wann);      // die Reihe ist so breit wie der Tisch, das Licht soll nur hinter den zwei Karten sein
    karten.forEach((k,i)=>k.animate([{transform:'none'},{transform:`translateY(-9px) rotate(${i?4:-4}deg) scale(1.07)`,offset:.3},{transform:`translateY(-9px) rotate(${i?4:-4}deg) scale(1.07)`,offset:.7},{transform:'none'}],{duration:1150,delay:wann+i*60,easing:'ease-in-out',composite:'add'}));
    zGlanz(karten,wann+260);zFunken(T,reihe,18,wann+80);ruf('Blackjack',wann+60);
  }

  /* ---------- Fliegende Chips ----------
     was = HTML (Chip oder Stapel), weg = [[Ort, wann, x, y], …]: Element oder gemerkter kasten(), Zeit in ms und Versatz. Steht zweimal derselbe Ort da, wartet der Chip dort.
     passt = der Chip wird unterwegs so breit wie sein Ziel (für den Stapel im Kreis oder unter den Karten).
     Zwischen zwei Orten fliegt er im Bogen (hoch). Alle Flieger werden erst eingehängt und gemessen, dann zusammen gestartet */
  let flieger=null;
  const ort=x=>x instanceof Element?kasten(x):x;
  function flieg(was,weg,{hoch=16,weich=true,passt=false}={}){
    if(calm.matches||weg.some(w=>!w[0]))return;
    if(!flieger){flieger=[];queueMicrotask(abflug)}
    flieger.push({e:fx('bj-flug',was),weg:weg.map(([o,...r])=>[ort(o),...r]),hoch,weich,passt});
  }
  function abflug(){
    const l=flieger;flieger=null;if(!alive)return;
    main.append(...l.map(f=>f.e));
    const m=kasten(main);
    for(const f of l){f.w=f.e.offsetWidth/2;f.h=f.e.offsetHeight/2}
    for(const {e,weg,hoch,weich,passt,w,h} of l){
      const t0=weg[0][1], ms=weg.at(-1)[1]-t0, P=weg.map(([r,t,x=0,y=0])=>({x:r.left+r.width/2-m.left-w+x,y:r.top+r.height/2-m.top-h+y,o:(t-t0)/ms,s:passt?r.width/w/2:1})), kf=[];
      P.forEach((p,i)=>{
        const n=P[i+1], fern=n&&Math.hypot(n.x-p.x,n.y-p.y)>2;
        kf.push({offset:p.o,opacity:n||!weich?1:0,transform:`translate(${p.x}px,${p.y}px) scale(${p.s})`,easing:'cubic-bezier(.45,0,.75,.65)'});
        if(fern)kf.push({offset:(p.o+n.o)/2,opacity:1,transform:`translate(${(p.x+n.x)/2}px,${(p.y+n.y)/2-hoch}px) scale(${(p.s+n.s)/2+.12})`,easing:'cubic-bezier(.25,.35,.4,1)'});
      });
      if(weich)kf.splice(-1,0,{offset:1-.12*(1-P.at(-2).o),opacity:1});
      e.animate(kf,{duration:ms,delay:t0,fill:'forwards'}).onfinish=()=>e.remove();
    }
  }
  // Betrag in einzelne Chips zerlegen, große zuerst
  const teile=(n,max=5)=>{const l=[];for(const [w] of CHIP_ART)while(n>=w&&l.length<max){l.push(w);n-=w}return l};
  // Einsatz Chip für Chip auf den Tisch legen. ziel = der echte Stapel dort, er erscheint (mit dem, was in mit steht) erst, wenn die Chips angekommen sind
  function einsatz(n,von,ziel,mit=ziel){
    const l=teile(n,4), z=calm.matches?0:kasten(ziel), y=z&&z.width*.14, tief=z&&z.height/2-z.width*.31;
    l.forEach((w,k)=>flieg(stapel(w),[[von,k*45],[z,340+k*45,0,tief-k*y]],{weich:false,passt:true}));
    anim(mit,[{opacity:0},{opacity:0,offset:.98},{opacity:1}],340+l.length*45);
  }
  const vorrat=()=>main.querySelector('.bj-vorrat'), geberEl=()=>main.querySelector('.bj-wer .robo'), fuss=i=>main.querySelectorAll('.bj-fuss')[i], stoss=i=>fuss(i).querySelector('.ca-stapel');
  const huepf=(el,wann)=>el&&anim(el,[{transform:'none'},{transform:'translateY(-5px)',offset:.35},{transform:'none'}],280,wann);

  /* ---------- Ablauf ---------- */
  function lege(w,el){
    const max=B.hoechst(g);
    if(setzt()+w>max)return shake(el),coachNo(!g.R.max||g.chips<g.R.max?`So viele Chips hast du nicht. Du kannst höchstens ${betrag(max)} setzen.`:`Mehr als ${betrag(max)} sind an diesem Tisch nicht erlaubt.`);
    const alt=setzt();g.bet.push(w);vorAlles=null;save();chips=haben();draw();
    // Der Chip fliegt in den Kreis, erst dann wächst der Stapel
    const kreis=main.querySelector('.bj-kreis');
    flieg(chip(w),[[el,0],[kreis,300]],{hoch:26});
    huepf(kreis.querySelector('.ca-stapel'),270);anim(kreis.querySelector('i:last-child'),[{opacity:0},{opacity:0,offset:.98},{opacity:1}],280);
    rollen(kreis.querySelector('b'),alt,[[270,setzt(),180]],(e,n)=>{e.textContent=betrag(n)});
  }
  // „Alles“: so viel wie erlaubt in den Kreis, in möglichst großen Chips. „Zurücknehmen“ macht es in einem Schritt rückgängig
  function alles(){
    const max=B.hoechst(g), alt=setzt();if(alt>=max)return;
    vorAlles=g.bet;g.bet=B.zerlege(max,B.auswahl(g.R,max));save();chips=haben();draw();
    const kreis=main.querySelector('.bj-kreis');
    teile(max-alt,4).forEach((w,k)=>flieg(stapel(w),[[vorrat(),k*45],[kreis,320+k*45]],{hoch:24}));
    huepf(kreis.querySelector('.ca-stapel'),330);
    rollen(kreis.querySelector('b'),alt,[[290,max,260]],(e,n)=>{e.textContent=betrag(n)});
  }
  function zurueck(){
    if(!g.bet.length)return;
    const kreis=main.querySelector('.bj-kreis');
    if(vorAlles){const n=setzt()-B.summe(vorAlles);g.bet=vorAlles;vorAlles=null;save();flieg(stapel(n,4),[[kreis,0],[vorrat(),300]]);chips=haben();return void draw()}
    const w=g.bet.pop();save();
    flieg(chip(w),[[kreis,0],[main.querySelector(`[data-chip="${w}"]`)||vorrat(),300]]);chips=haben();draw();
  }
  function austeilen(){
    if(!B.einsatzOk(g))return coachNo(`Leg zuerst mindestens ${betrag(g.R.min)} Chips in den Kreis.`);
    if(!B.austeilen(g))return;
    note=fehler='';tip=null;g.rund={gut:0,schlecht:0};save();chips=haben();leer();rede=['Viel Glück!','Die Karten kommen.'];
    const kreis=kasten(main.querySelector('.bj-kreis .ca-stapel')), t=draw(false,true);
    einsatz(g.hands[0].bet,kreis,stoss(0),fuss(0));
    sperre(Math.max(350,t),()=>{weiter();if(g.phase==='spielen'&&B.wert(offen())>9)lugen()});      // Ass oder Zehn: Er hat nachgesehen
  }
  function ziehe(z){
    if(!B.darf(g)[z])return;
    if(!P.real){
      const u=urteil(z);note=P.help?u.txt:'';if(!u.gut)fehler=note;g.rund=g.rund||{gut:0,schlecht:0};g.rund[u.gut?'gut':'schlecht']++;
      if(!tip){g.alle++;if(u.gut)g.gut++}                                       // mit Tipp zählt der Zug nicht für die Auswertung
    }
    const i=g.akt;tip=null;B.zug(g,z);save();chips=haben();leer();
    const t=draw(false,z!=='stehen'), h=g.hands[i];
    if(z==='doppel'){
      einsatz(h.bet/2,vorrat(),stoss(i));
      rollen(fuss(i).querySelector('b'),h.bet/2,[[340,h.bet,200]],(e,n)=>{e.textContent=geldTxt(n)});
    }
    if(z==='teilen')einsatz(h.bet,vorrat(),stoss(i+1),fuss(i+1));
    sperre(Math.max(350,t),weiter);
  }
  // Wie geht es nach einer Bewegung weiter?
  function weiter(){
    if(g.phase==='spielen'){draw();return}
    if(g.phase!=='geber')return;
    draw();
    const n=g.hands.length===1&&B.zaehl(B.hand(g,0)).n;
    if(B.natur(g,g.hands[0]))return sperre(900,geberSchritt,true);            // Blackjack auskosten
    if(Math.abs(B.wert(offen())+10-n)<2)lugen();                              // Hat er drunter eine 10, wird es knapp: kurz spannend machen
    sperre(550,geberSchritt);
  }
  function geberSchritt(){
    const was=B.geber(g), vorher=chips;
    if(was!=='ende'){save();const t=draw();sperre(Math.max(500,t),()=>sperre(350,geberSchritt));return}
    // Abrechnung: zuerst speichern, dann in Ruhe zeigen. serie = gewonnene Runden hintereinander, Gleichstand unterbricht sie nicht
    const n=B.bilanz(g), gut=g.alle?g.gut/g.alle:0;
    g.serie=n>0?(g.serie||0)+1:n<0?0:g.serie||0;
    if(g.over){
      if(!P.real){D.gut+=g.gut;D.alle+=g.alle}
      zaehle(P,P.real?g.over==='ziel'?1:-1:g.alle&&gut>=.8?1:-1);
    }else save();
    chips=vorher;note=fehler;draw();                                          // ein Fehler bleibt mit Begründung stehen, sonst steht da, warum die Runde so ausging
    const haende=main.querySelectorAll('.bj-hand'), G=ort(geberEl()), V=ort(vorrat());let ms=350;
    g.hands.forEach((h,i)=>{
      const p=h.erg.plus, f=ort(fuss(i)), d=i*90, seite=p>0?Math.min(17,f.width/5):0;
      // Verloren: Der Geber zieht den Einsatz ein. Gewonnen: Er schiebt den Gewinn daneben, dann kommt alles zu dir. Gleichstand: Der Einsatz gleitet zurück
      teile(h.bet,4).forEach((w,k)=>flieg(stapel(w),p<0?[[f,d+k*35,0,-k*4],[G,d+430+k*35]]:p>0?[[f,0,-seite,-k*4],[f,d+500+k*25,-seite,-k*4],[V,d+890+k*25]]:[[f,d+k*35,0,-k*4],[V,d+430+k*35]],{hoch:p<0?4:14}));
      if(p>0)teile(p,5).forEach((w,k)=>flieg(stapel(w),[[G,d+k*40],[f,d+330+k*40,seite,-k*4],[f,d+560+k*25,seite,-k*4],[V,d+950+k*15]]));
      if(p>=0){ms=Math.max(ms,d+(p>0?1000:520));huepf(vorrat(),ms-120)}
      if(h.erg.art==='verloren')dunkel([...haende[i].querySelectorAll('.pc')],0);
      anim(main.querySelectorAll('.bj-erg')[i],[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'none'}],360,d+(p>0?540:160));
    });
    sperre(ms,()=>{
      chips=haben();draw();
      if(chips!==vorher)anim(main.querySelector('.bj-stand b'),[{transform:'none'},{transform:'scale(1.22)',offset:.3},{transform:'none'}],520);
      if(g.over==='ziel'){ruf('Ziel erreicht',0,2200);zRegen(main.querySelector('.bj-tisch'),34)}
      else if(n>0&&g.serie>2)pop(main.querySelector('.bj-satz'));
    },true);
  }
  function neueRunde(){
    if(g.over)return finish();
    leer();
    // Karten einsammeln: Sie drehen sich um, rücken in der Mitte zusammen und gleiten zusammen links oben vom Tisch
    const karten=[...main.querySelectorAll('.bj-reihe .pc')], T=main.querySelector('.bj-tisch'), m=kasten(main), t=kasten(T), orte=calm.matches?[]:karten.map(mitteVon), mx=t.left-m.left+t.width/2, my=t.top-m.top+t.height*.45, takt=Math.min(14,110/karten.length);
    orte.forEach((z,i)=>{
      const q=karten[i].matches('.bj-quer .pc:last-child')?90:0, o={duration:360,delay:i*takt,easing:'cubic-bezier(.4,0,.5,1)',fill:'both'}, x=mx-z.x+i*2, y=my-z.y-i, d=i*3-8;
      karten[i].animate([{zIndex:5,opacity:1,transform:lage(0,0,q,0,1)},{zIndex:5,opacity:1,offset:.55,transform:lage(x,y,d,180,.86)},{zIndex:5,opacity:1,offset:.85,transform:lage(x-t.width*.36,y-t.height*.3,d-22,180,.6)},{zIndex:5,opacity:0,transform:lage(x-t.width*.48,y-t.height*.4,d-30,180,.5)}],o);
      ruecken(karten[i],.275,1,o);
    });
    if(orte.length)T.querySelectorAll('.bj-zahl,.bj-fuss').forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:140,fill:'both'}));
    B.naechste(g);delete g.rund;vorAlles=null;save();
    sperre(360+karten.length*takt,()=>{
      note=g.neuGemischt?'Der Schuh war fast leer, es wurde neu gemischt.':'';tip=null;chips=haben();draw();
      const s=setzt();if(s)einsatz(s,vorrat(),main.querySelector('.bj-kreis .ca-stapel'));
    },true);
  }
  function finish(){
    if(fertig)return;fertig=true;
    const n=g.chips, l=g.over, plak=(hut=false)=>robo(false,hut,roboCol(P)||'#e9b949','G'), runden=`${g.runde} ${g.runde===1?'Runde':'Runden'}`;
    if(P.real)endScreen('blackjack',l==='ziel'?{pics:karlo('cheer')+plak(true),title:'Ziel erreicht!',text:`Du hast <b>${betrag(n)} Chips</b> nach ${runden}. Stark gespielt!`,win:true}
      :l==='pleite'?{pics:karlo('sad')+plak(),title:'Die Chips sind aufgebraucht',text:`Nach ${runden} reicht es nicht mehr für den Mindesteinsatz. Das passiert auch den besten Spielern, Glück gehört hier dazu.`}
      :{pics:karlo('sad')+plak(),title:`Die ${g.R.runden} Runden sind um`,text:`Du hast ${betrag(n)} Chips. Zum Ziel haben ${betrag(g.R.ziel-n)} gefehlt.`},P);
    else{
      const q=g.alle?Math.round(g.gut/g.alle*100):0, win=q>=80;
      endScreen('blackjack',{pics:karlo(win?'cheer':'happy'),title:l==='pleite'?'Die Chips sind aufgebraucht':`${g.R.runden} Runden geschafft!`,win,
        text:`Aus ${betrag(g.R.start)} Chips sind <b>${betrag(n)}</b> geworden.`,extra:g.alle?`<p class="st-erg"><b>${g.gut} von ${g.alle}</b> Entscheidungen ohne Tipp waren richtig (${q} %)</p>`:'',
        hint:q>=90?'Fast perfekt! Du bist bereit für das normale Spiel.':q>=80?'Sehr ordentlich. Den Rest zeigt dir die Tabelle im Spickzettel.':'Achte beim Üben auf die Entscheidungen, nicht auf die Chips. Die Faustregeln findest du in der letzten Lektion.'},P);
    }
    main.querySelector('[data-act=again]').textContent=P.real?'Neue Partie':'Neues Übungsspiel';
  }

  function opts(){
    if(g.over)return;
    const neu=()=>{if(!busy&&!g.over&&alive)draw()};
    if(P.real)return gameOpts({D:P,extra:`<p class="hint">Mach aus ${betrag(g.R.start)} Chips ${betrag(g.R.ziel)}. Einsatz ${g.R.max?`${betrag(g.R.min)} bis ${betrag(g.R.max)}`:`ab ${betrag(g.R.min)}, kein Limit`}${g.R.runden?`, höchstens ${g.R.runden} Runden`:''}.</p><h3>Kartendesign</h3>${blattWahl()}`,redraw:neu,start});
    openDlg(`<div class="sheet-head"><h2>Übungsspiel</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
      <label class="set-row"><span>Hilfe vom Coach<small>erklärt deine Hand und sagt nach jedem Zug, ob er gut war</small></span><input type="checkbox" id="oHelp" ${P.help?'checked':''}></label>
      <p class="hint">Tischlimit in diesem Spiel: ${g.R.max?`höchstens ${betrag(g.R.max)} pro Runde`:'keins'}. Ändern kannst du es für neue Spiele in der Übersicht unter „Dein Tisch“.</p>
      <h3>Kartendesign</h3>${blattWahl()}
      <button type="button" class="btn ghost wide" id="oNew">Neues Spiel beginnen</button><p class="hint" id="oSure" hidden>Das laufende Spiel wird beendet. Zum Bestätigen noch einmal tippen.</p>`);
    $('oHelp').onchange=e=>{P.help=e.target.checked;if(!P.help)note='';save();neu()};
    $('oNew').onclick=()=>{if($('oSure').hidden){$('oSure').hidden=false;return}closeDlg();if(alive)start()};
  }

  main.onclick=e=>{
    if(eil)eil();                                                             // Auszahlung und Einsammeln kann man durch Antippen überspringen
    const b=e.target.closest('button');if(!b||b.disabled)return;
    const a=b.dataset.act;
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(a==='opts')return opts();
    if(busy||fertig)return;
    if(g.phase==='setzen'){
      if(b.dataset.chip)lege(+b.dataset.chip,b);
      else if(a==='alles')alles();
      else if(a==='weg')zurueck();
      else if(a==='los')austeilen();
    }else if(g.phase==='spielen'){
      if(b.dataset.zug)ziehe(b.dataset.zug);
      else if(a==='tip'){const r=B.rat(B.hand(g),offen(),B.darf(g));note='';tip={zug:r.zug,txt:`<b>${NAME[r.zug]}.</b> ${r.grund}`};draw()}
    }else if(g.phase==='ende'&&a==='weiter')neueRunde();
  };
  if(g){note=g.phase==='ende'||g.phase==='setzen'&&g.runde===1?'':'Weiter geht’s, wo du aufgehört hast.';chips=haben();draw(true);if(g.phase==='geber')sperre(900,geberSchritt)}else start();
  return ()=>{alive=false;clearTimeout(timer);laeufe.clear();main.onclick=null};
}

const runde=blackjackFreunde({D,NAME,plus,zeigt,rules});
const T=B.TISCH, stufe=(s,mehr)=>`Aus ${betrag(T[s].start)} Chips ${betrag(T[s].ziel)} machen. Einsatz ab ${T[s].min}. ${mehr}`;
addGame({id:'blackjack',...course({id:'blackjack',name:'Blackjack',D,lessons:LESSONS,get hero(){return card('S14')+card('H13')+chip(100,'bj-hero')},intro:'Das bekannteste Kartenspiel im Casino. Du lernst es Schritt für Schritt, nur mit Spiel-Chips und ohne echtes Geld.',
    score:()=>D.alle?`${Math.round(D.gut/D.alle*100)} % gute Entscheidungen`:'mit Karlos Tipps',rules,game,kinds,whyNot,freunde:runde.zeile,seiten:{tisch:tischSeite,online:runde.seite},zusatz:()=>tischZeile()+blattZeile(),view:s=>!s.zug&&!s.zahl&&(s.g||s.h)?mini(s):'',
    begonnen:g=>!!g&&(g.runde>1||g.phase!=='setzen'),frage:'Ohne Tipps und ohne Karlo. Der Geber spielt immer gleich, aber das Ziel wird schwerer.',
    stufen:{leicht:stufe('leicht','Ohne Rundengrenze.'),mittel:stufe('mittel','Ohne Rundengrenze.'),schwer:stufe('schwer',`Du hast nur ${T.schwer.runden} Runden Zeit.`)},
    fair:'Fair gemischt: Alle Karten kommen zufällig aus 6 Kartenspielen. Es sind nur Spiel-Chips, man kann nichts kaufen und nichts gewinnen.'})});
}
