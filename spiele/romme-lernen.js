/* Rommé lernen: Lektionen, eigene Lektionsschritte und Spickzettel. Gibt RommeLernen={LESSONS,kinds,view,regeln,karte,gruppe,kartenTxt} an romme.js weiter.
   Eigene Schritte (zusätzlich zu info, pick, choice, siehe lernen.js):
     lege:40, hand:[…]              Karten markieren und auslegen, mindestens so viele Punkte (lege:1 = nur eine gültige Gruppe)
     anlege:['H8',0], tisch:[[…],…], hand:[…]   Karte antippen, dann die Gruppe auf dem Tisch (hier Karte H8 an die erste Gruppe)
   gruppen:[[…],…] zeigt Gruppen über dem Text, unten:['…'] die Zeile darunter. Karten heißen wie in romme-regeln.js, J = Joker */
const RommeLernen=(()=>{
const karte=(c,o={})=>card(Romme.art(c),{...o,id:c});
const kartenTxt=c=>`<b class="ct">${ico(Romme.farbe(c))}${cardName(Romme.art(c))}</b>`;
// Eine Gruppe auf dem Tisch. knopf = Nummer der Gruppe (dann antippbar), unten = Name darunter
function gruppe(k,{knopf,unten,cls=''}={}){
  const tag=knopf==null?'div':'button', worte=k.map(c=>cardName(Romme.art(c))).join(', ');
  return `<${tag} class="ro-m ${cls}" ${knopf==null?`role="img" aria-label="${worte}"`:`type="button" data-m="${knopf}" aria-label="Gruppe${unten?' von '+unten:''}: ${worte}"`}>${k.map(c=>karte(c)).join('')}${unten?`<i>${unten}</i>`:''}</${tag}>`;
}
const zeile=(l,unten=[])=>`<div class="ro-lm">${l.map((k,i)=>gruppe(k,{unten:unten[i]})).join('')}</div>`;
const view=s=>s.gruppen?zeile(s.gruppen,s.unten):s.werte?`<ul class="ro-wert">${s.werte.map(([k,t])=>`<li><span>${k.map(c=>karte(c)).join('')}</span><b>${t}</b></li>`).join('')}</ul>`:'';

const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Das Ziel des Spiels',steps:[
  {info:1,title:'Alle Karten loswerden',text:'Jeder bekommt <b>13 Karten</b>. Wer zuerst keine mehr hat, gewinnt die Runde.',show:['H5','S11','D9']},
  {info:1,gruppen:[['H7','S7','D7'],['C4','C5','C6']],title:'Karten legt man in Gruppen aus',text:'Einzeln wirst du nur eine Karte pro Zug los. Schneller geht es mit <b>Gruppen</b>: Das sind mindestens drei Karten, die zusammenpassen.'},
  {info:1,title:'Zwei Kartenspiele',text:'Gespielt wird mit zwei vollen Kartenspielen. Jede Karte gibt es also <b>zweimal</b>.',show:['H9','H9']},
  {choice:1,q:'Wer gewinnt die Runde?',opts:['Wer die höchsten Karten hat','Wer zuerst keine Karten mehr hat'],ok:1,good:'Genau. Wie das geht, lernst du jetzt Schritt für Schritt.',bad:'Hohe Karten bringen nichts. Es geht darum, alle loszuwerden.'}]},
 {id:'satz',name:'Der Satz',sub:'Gleicher Wert',steps:[
  {info:1,gruppen:[['H9','S9','D9']],title:'Dreimal der gleiche Wert',text:'Ein <b>Satz</b> sind drei oder vier Karten mit dem gleichen Wert, zum Beispiel drei Neuner.'},
  {info:1,gruppen:[['H9','S9','D9','C9']],title:'Jede Farbe nur einmal',text:'Mit „Farbe“ meint man das Zeichen: Herz, Pik, Karo oder Kreuz. In einem Satz kommt jede Farbe <b>höchstens einmal</b> vor, deshalb hat er nie mehr als vier Karten.'},
  {choice:1,gruppen:[['H12a','H12b','S12']],q:'Ist das ein gültiger Satz?',opts:['Ja, drei Damen','Nein, zweimal Herz'],ok:1,good:'Richtig. Weil es jede Karte zweimal gibt, passiert das leicht.',bad:'Schau auf die Farben: Die Herz Dame liegt hier zweimal.'},
  {lege:1,hand:['H4','S11','D11','C8','C11','D2'],q:'Such den Satz, markier die drei Karten und leg sie aus.',good:'Drei Buben in drei Farben. Dein erster Satz!'}]},
 {id:'folge',name:'Die Folge',sub:'Eine Reihe in einer Farbe',steps:[
  {info:1,gruppen:[['S5','S6','S7']],title:'Aufeinander folgend',text:'Eine <b>Folge</b> sind mindestens drei Karten <b>einer Farbe</b> direkt hintereinander.'},
  {info:1,gruppen:[['D9','D10','D11','D12','D13']],title:'So lang du willst',text:'Eine Folge darf auch länger sein. Nach der 10 kommen Bube, Dame und König.'},
  {choice:1,gruppen:[['H6','H7','D8']],q:'Ist das eine gültige Folge?',opts:['Ja, 6, 7, 8','Nein, verschiedene Farben'],ok:1,good:'Stimmt, die Karo 8 passt nicht zu Herz.',bad:'Die Zahlen passen, aber die 8 ist Karo. Alle Karten müssen dieselbe Farbe haben.'},
  {lege:1,hand:['C9','H10','H11','S4','H12','D7'],q:'Such die Folge und leg sie aus.',good:'10, Bube, Dame in Herz. Perfekt!'}]},
 {id:'ass',name:'Das Ass',sub:'Ganz vorne oder ganz hinten',steps:[
  {info:1,gruppen:[['C14','C2','C3'],['H12','H13','H14']],title:'Zwei Plätze',text:'Das Ass passt an zwei Stellen: <b>vor die 2</b> oder <b>hinter den König</b>.'},
  {choice:1,gruppen:[['S13','S14','S2']],q:'Geht es auch mitten hindurch?',opts:['Ja, das Ass verbindet beide Enden','Nein, am Ass ist Schluss'],ok:1,good:'Genau. Eine Folge beginnt oder endet mit dem Ass, sie läuft nie darüber hinweg.',bad:'Leider nicht. Nach dem Ass geht es nicht mit der 2 weiter.'},
  {lege:1,hand:['D14','D13','S2','D12','C3','H14'],q:'Leg die Folge mit dem Ass aus.',good:'Dame, König, Ass in Karo.'}]},
 {id:'joker',name:'Der Joker',sub:'Passt fast überall',steps:[
  {info:1,title:'Er ersetzt jede Karte',text:'Der <b>Joker</b> steht für eine Karte, die dir fehlt. Sechs davon sind im Spiel.',show:['J']},
  {info:1,gruppen:[['H5','J1','H7'],['S10','D10','J2']],title:'So sieht das aus',text:'Links steht der Joker für die Herz 6, rechts für eine fehlende 10.'},
  {choice:1,gruppen:[['C6','J1','J2','C9']],q:'Dürfen zwei Joker nebeneinander liegen?',opts:['Ja, warum nicht','Nein'],ok:1,good:'Richtig. In einer Folge muss zwischen zwei Jokern eine echte Karte liegen, und in einem Satz ist nur einer erlaubt.',bad:'Leider nicht. Zwischen zwei Jokern muss immer eine echte Karte liegen.'},
  {lege:1,hand:['S8','D3','J1','C12','S9','H4'],q:'Leg mit dem Joker eine Gruppe aus.',good:'8 und 9 in Pik, der Joker ist die dritte Karte.'}]},
 {id:'zug',name:'Dein Zug',sub:'Ziehen, auslegen, ablegen',steps:[
  {info:1,title:'1. Eine Karte ziehen',text:'Jeder Zug beginnt mit Ziehen: entweder verdeckt vom <b>Stapel</b> oder die oberste Karte der <b>Ablage</b>. Die liegt offen, du weißt also, was du bekommst.'},
  {choice:1,show:['D5','D6','C13'],q:'Auf der Ablage liegt die Karo 7. Was machst du?',opts:['Von der Ablage nehmen','Vom Stapel ziehen'],ok:0,good:'Klar! Mit 5, 6 und 7 in Karo hast du eine Folge.',bad:'Schau auf deine Karten: Die Karo 7 macht aus 5 und 6 eine fertige Folge.'},
  {info:1,gruppen:[['D5','D6','D7']],title:'2. Auslegen, wenn du willst',text:'Hast du passende Gruppen, darfst du sie auf den Tisch legen. Du musst aber nicht.'},
  {info:1,title:'3. Eine Karte ablegen',text:'Am Ende legst du immer <b>eine Karte</b> offen auf die Ablage. Dann ist der Nächste dran.',show:['C13']},
  {choice:1,q:'Womit endet jeder Zug?',opts:['Mit einer Karte auf der Ablage','Mit einer Gruppe auf dem Tisch'],ok:0,good:'Genau, eine Karte ablegen gehört immer dazu.',bad:'Auslegen ist freiwillig. Eine Karte ablegen musst du immer.'}]},
 {id:'vierzig',name:'Die ersten 40 Punkte',sub:'Wann du auslegen darfst',steps:[
  {info:1,werte:[[['H7','C4'],'so viel wie ihre Zahl'],[['S10','D11','H12','C13','S14'],'10 Punkte']],title:'Karten haben Punkte',text:'Das Ass zählt immer <b>10 Punkte</b>, auch vor der 2. Ein Joker zählt so viel wie die Karte, die er ersetzt.'},
  {choice:1,gruppen:[['H11','S11','C11']],q:'Wie viele Punkte zählt dieser Satz?',neben:1,opts:['11','30','33'],ok:1,good:'Drei Buben, je 10 Punkte.',bad:'Bube, Dame, König und 10 zählen jeweils 10 Punkte.'},
  {info:1,gruppen:[['H11','S11','C11'],['D3','D4','D5']],title:'Das erste Mal braucht 40',text:'Deine <b>erste Auslage</b> muss zusammen mindestens <b>40 Punkte</b> haben. Mehrere Gruppen zählen zusammen: hier 30 und 12, also 42.'},
  {choice:1,gruppen:[['H6','H7','H8'],['C5','D5','S5']],q:'Reicht das für die erste Auslage?',opts:['Ja','Nein'],ok:1,good:'Richtig, 21 und 15 sind nur 36 Punkte. Sammle noch etwas weiter.',bad:'Rechne nach: 6 + 7 + 8 sind 21, dreimal die 5 sind 15. Zusammen 36.'},
  {lege:40,hand:['S12','H9','S13','D9','S14','C2','C9'],q:'Leg mindestens 40 Punkte aus. Markier dafür beide Gruppen.',good:'30 und 27, zusammen 57 Punkte. Ab jetzt darfst du auch kleine Gruppen auslegen.'}]},
 {id:'anlegen',name:'Anlegen',sub:'Einzelne Karten loswerden',steps:[
  {info:1,gruppen:[['S5','S6','S7','S8']],unten:['Folge von Resi'],title:'Auch bei den anderen',text:'Hast du deine erste Auslage geschafft, darfst du einzelne Karten an <b>jede Gruppe</b> auf dem Tisch legen, egal von wem sie ist.'},
  {anlege:['H4',1],tisch:[['S9','S10','S11'],['H5','H6','H7']],hand:['D12','H4','C3'],q:'Welche Karte passt wohin? Tipp auf die Karte, dann auf die Gruppe.',good:'Die Herz 4 passt vorne an die Folge.'},
  {anlege:['C8',0],tisch:[['H8','D8','S8'],['D2','D3','D4']],hand:['C8','H13','S6'],q:'Und hier?',good:'Die vierte 8. Jetzt ist der Satz voll.'},
  {choice:1,q:'Du hast noch nichts ausgelegt. Darfst du schon anlegen?',opts:['Ja, eine Karte geht immer','Nein, erst nach der ersten Auslage'],ok:1,good:'Genau, zuerst brauchst du deine eigenen 40 Punkte.',bad:'Leider nicht. Zuerst musst du selbst ausgelegt haben.'}]},
 {id:'tauschen',name:'Den Joker holen',sub:'Tauschen lohnt sich',steps:[
  {info:1,gruppen:[['D9','J1','D11']],title:'Echte Karte gegen Joker',text:'Hier steht der Joker für die <b>Karo 10</b>. Hast du sie auf der Hand, darfst du sie gegen den Joker tauschen.'},
  {anlege:['D10',0],tisch:[['D9','J1','D11'],['H3','S3','C3']],hand:['C10','D10','D8'],q:'Hol dir den Joker! Tipp auf die richtige Karte, dann auf die Gruppe.',good:'Der Joker gehört jetzt dir.'},
  {info:1,title:'Gleich wieder ausspielen',text:'Einen geholten Joker darfst du <b>nicht behalten</b>. Er muss im selben Zug wieder auf den Tisch: an eine Gruppe oder in eine neue.',show:['J']},
  {info:1,gruppen:[['H6','S6','C6','J1']],title:'Und bei Sätzen?',text:'In einem Satz geht das erst, wenn <b>vier Karten</b> liegen. Vorher weiß man nicht, für welche Farbe der Joker steht. Hier ist es die Karo 6.'}]},
 {id:'ablegen',name:'Was werfe ich ab?',sub:'Die richtige Karte weglegen',steps:[
  {info:1,title:'Behalte, was zusammenpasst',text:'Zwei Karten, denen nur noch eine zur Gruppe fehlt, sind wertvoll. Hier fehlt eine Herz 5 oder eine Herz 8.',show:['H6','H7']},
  {pick:1,q:'Welche Karte wirfst du ab?',hand:['S9','D9','C4','C5','H13'],ok:['H13'],good:'Der König passt zu nichts und zählt am Ende viele Minuspunkte.',bad:'Diese Karte hat schon einen Partner. Such die, die ganz allein ist.'},
  {pick:1,q:'Und hier?',hand:['D11','D12','S3','H8','C8'],ok:['S3'],good:'Genau, die 3 ist allein. Bube und Dame bilden den Anfang einer Folge.',bad:'Diese Karte passt zu einer anderen. Eine ist ganz allein.'},
  {choice:1,q:'Zwei Karten passen zu nichts: eine Dame und eine 2. Welche wirfst du zuerst ab?',opts:['Die Dame','Die 2'],ok:0,good:'Ja. Gewinnt jemand anderes, kostet dich die Dame 10 Punkte, die 2 nur 2.',bad:'Karten auf deiner Hand zählen am Ende als Minuspunkte. Die Dame kostet 10.'}]},
 {id:'ende',name:'Das Ende der Runde',sub:'Minuspunkte zählen',steps:[
  {info:1,title:'Die letzte Karte',text:'Auch dein letzter Zug endet mit einer Karte auf der <b>Ablage</b>. Eine Karte muss dir beim Auslegen also immer bleiben.',show:['S6']},
  {info:1,werte:[[['H7','C4'],'so viel wie ihre Zahl'],[['S10','D13','C14'],'10 Minuspunkte'],[['J'],'20 Minuspunkte']],title:'Was übrig bleibt, kostet',text:'Alle anderen zählen die Karten auf ihrer Hand. Das sind ihre <b>Minuspunkte</b>.'},
  {choice:1,show:['J','D12','H5'],q:'Diese Karten hast du noch. Wie viele Minuspunkte sind das?',neben:1,opts:['15','25','35'],ok:2,good:'20 für den Joker, 10 für die Dame und 5. Einen Joker spielst du also besser rechtzeitig aus.',bad:'Der Joker zählt 20, die Dame 10 und die 5 zählt 5.'},
  {info:1,title:'Wer gewinnt?',text:'Meist spielt man mehrere Runden. Am Ende gewinnt, wer die <b>wenigsten Minuspunkte</b> hat.'},
  {info:1,title:'Hand-Rommé',text:'Wer alles <b>in einem einzigen Zug</b> auslegt, macht „Hand-Rommé“. Dann zählen die Minuspunkte der anderen doppelt. Das ist selten, aber großartig!'}]}
];

/* ---------- Eigene Lektionsschritte ---------- */
const kartenReihe=(l)=>`<div class="hand ro-hand ro-lh">${l.map(c=>karte(c,{btn:1})).join('')}</div>`;
const markiert=box=>[...box.querySelectorAll('.ro-lh .ro-mk')].map(e=>e.dataset.card);
const kinds={
  lege:{hint:'Tipp auf die Karten, dann auf „Auslegen“.',
    html:s=>`${kartenReihe(s.hand)}<p class="ro-lk" aria-live="polite">Noch keine Karte markiert</p><button type="button" class="btn wide ro-lb" data-leg disabled>Auslegen</button>`,
    click(e,s,{box,say,solve}){
      const k=e.target.closest('.ro-lh [data-card]'), b=e.target.closest('[data-leg]');
      if(k){
        k.classList.toggle('ro-mk');const l=markiert(box), r=Romme.gruppen(l);
        box.querySelector('.ro-lk').innerHTML=!l.length?'Noch keine Karte markiert':r?`Passt zusammen: <b>${r.punkte} Punkte</b>`:l.length===1?'1 Karte markiert':`${l.length} Karten markiert`;
        box.querySelector('[data-leg]').disabled=!l.length;return;
      }
      if(!b)return;
      const l=markiert(box), r=Romme.gruppen(l);
      if(l.length<3){shake(b);return say(false,'Eine Gruppe braucht mindestens drei Karten.')}
      if(!r){shake(b);return say(false,'Diese Karten passen nicht alle zusammen. Schau auf Werte und Farben.')}
      if(r.punkte<s.lege){shake(b);return say(false,`Das sind erst ${r.punkte} Punkte. Es fehlt noch eine Gruppe.`)}
      const h=box.querySelector('.ro-lh'), alt=new Map([...h.children].map(x=>[x.dataset.id,kasten(x)]));
      h.outerHTML=zeile(r.m);b.remove();box.querySelector('.ro-lk').remove();
      box.querySelectorAll('.ro-lm .pc').forEach(x=>{const o=alt.get(x.dataset.id);if(o)flyFrom(x,o,{lift:20})});
      confetti(box.querySelector('.ro-lm'));solve(s.good);
    }},
  anlege:{hint:'Erst die Karte, dann die Gruppe.',
    html:s=>`<div class="ro-ltisch"><div class="ro-lm">${s.tisch.map((k,i)=>gruppe(k,{knopf:i})).join('')}</div></div>${kartenReihe(s.hand)}`,
    click(e,s,{box,say,solve}){
      const k=e.target.closest('.ro-lh [data-card]'), m=e.target.closest('[data-m]');
      if(k){const an=k.classList.contains('ro-mk');box.querySelectorAll('.ro-mk').forEach(x=>x.classList.remove('ro-mk'));if(!an)k.classList.add('ro-mk');return}
      if(!m)return;
      const c=markiert(box)[0], i=+m.dataset.m, g=s.tisch[i];
      if(!c){shake(m);return say(false,'Tipp zuerst auf eine deiner Karten.',true)}
      const j=Romme.tauschbar(g,c), seite=Romme.passt(g,c)[0];
      if(s.anlege[0]!==c||s.anlege[1]!==i){shake(m);return say(false,j<0&&!seite?`${kartenTxt(c)} passt nicht an diese Gruppe.`:'Das würde gehen, gesucht ist hier aber etwas anderes.')}
      const hand=box.querySelector(`.ro-lh [data-card="${c}"]`), von=kasten(hand), n=j>=0?g.map((x,q)=>q===j?c:x):seite==='u'?[c,...g]:[...g,c], jo=j>=0&&g[j], jv=jo&&kasten(m.querySelector(`[data-id="${jo}"]`));
      const alt=new Map([...m.querySelectorAll('.pc')].map(x=>[x.dataset.id,kasten(x)]));
      if(jo)hand.outerHTML=karte(jo);else hand.remove();
      m.outerHTML=gruppe(n,{knopf:i});const neu=box.querySelector(`[data-m="${i}"]`);
      neu.querySelectorAll('.pc').forEach(x=>{const o=alt.get(x.dataset.id);if(o)flyFrom(x,o)});
      flyFrom(neu.querySelector(`[data-id="${c}"]`),von,{lift:20});if(jo)flyFrom(box.querySelector(`.ro-lh [data-id="${jo}"]`),jv,{lift:30});
      confetti(neu);solve(s.good);
    }}};

/* ---------- Spickzettel ---------- */
function regeln(){
  const R=(location.hash.includes('partie')?store.romme.partie.game:location.hash.includes('spiel')?store.romme.game:null)?.R, erst=R?.erst||40;
  openDlg(`<div class="sheet-head"><h2>Spickzettel</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ziel</h3><p>Als Erster alle Karten loswerden. Wer am Ende die wenigsten Minuspunkte hat, gewinnt.</p>
    <h3>Dein Zug</h3><ul class="rules"><li><b>Ziehen:</b> eine Karte vom Stapel oder die oberste der Ablage.</li><li><b>Auslegen und anlegen</b>, wenn du willst.</li><li><b>Ablegen:</b> eine Karte offen auf die Ablage. Damit endet jeder Zug, auch der letzte.</li></ul>
    <h3>Gruppen</h3>${zeile([['H9','S9','D9'],['C4','C5','C6']],['Satz','Folge'])}<ul class="rules"><li><b>Satz:</b> drei oder vier gleiche Werte, jede Farbe höchstens einmal.</li><li><b>Folge:</b> mindestens drei Karten einer Farbe hintereinander.</li><li><b>Ass:</b> vor der 2 oder nach dem König, nie mittendrin.</li></ul>
    <h3>Joker</h3><ul class="rules"><li>Er ersetzt jede Karte. In Folgen liegen nie zwei nebeneinander, im Satz ist höchstens einer, und es sind nie mehr Joker als echte Karten.</li><li>Hast du die Karte, für die er steht, darfst du sie gegen ihn tauschen. Bei Sätzen erst, wenn vier Karten liegen.</li><li>Ein geholter Joker muss sofort wieder auf den Tisch.</li><li>Wegwerfen darf man ihn nur, wenn man nichts anderes mehr hat.</li></ul>
    <h3>Erste Auslage</h3><p>Mindestens <b>${erst} Punkte</b> auf einmal, auch aus mehreren Gruppen. Erst danach darfst du anlegen und Joker tauschen.</p>
    <h3>Punkte</h3><ul class="rules"><li>2 bis 9 zählen ihre Zahl, 10, Bube, Dame, König und Ass je 10.</li><li>Ein Joker zählt auf dem Tisch wie die ersetzte Karte, auf der Hand 20.</li></ul>
    <h3>Ende der Runde</h3><ul class="rules"><li>Alle anderen zählen die Karten auf ihrer Hand als Minuspunkte.</li><li><b>Hand-Rommé:</b> Legt jemand alles in einem einzigen Zug aus, zählen sie doppelt.</li><li>Ist der Stapel leer, endet die Runde, und alle zählen ihre Karten.</li></ul>
    <h3>So bedienst du es</h3><ul class="rules"><li>Karten antippen, dann „Auslegen“ oder „Ablegen“.</li><li>Zum Anlegen oder Tauschen erst die Karte, dann die Gruppe antippen. Passt ein Joker an beide Enden, entscheidet die Hälfte, die du antippst.</li><li>„Sortieren“ wechselt zwischen passenden Gruppen und der Reihenfolge nach Wert.</li><li>Du kannst deine Karten auch selbst sortieren: Zieh eine Karte an die Stelle, wo du sie haben willst.</li></ul>
    <h3>Tipps</h3><ul class="rules"><li>Wirf hohe Karten, die zu nichts passen, früh ab.</li><li>Achte darauf, was die anderen von der Ablage nehmen.</li><li>Heb Joker nicht zu lange auf, sie kosten am Ende 20 Punkte.</li></ul>`);
}
return {LESSONS,kinds,view,regeln,karte,gruppe,kartenTxt};
})();
