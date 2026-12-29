/* Liar’s Dice lernen: Lektionen, eigene Lektionsschritte und Spickzettel. Gibt LiarsLernen={LESSONS,kinds,view,regeln} an liarsdice.js weiter.
   Aufbau der Schritte (info, choice): siehe lernen.js. Zeichnungen kommen aus liarsdice-bilder.js (LiarsBild), Aussehen: liarsdice-lernen.css (Namen mit ld-l-)

   Eigene Schritte:
     zaehl   = alle Würfel antippen, die zählen: zaehl (gesuchte Zahl), dazu wuerfel (eine Reihe) oder runde (alle am Tisch), joker
     gebote  = alle erlaubten Gebote antippen: gebote [[Anzahl,Zahl],…], letztes [Anzahl,Zahl]
     urteil  = 'glauben' oder 'luegner' (richtige Antwort), runde. Danach heben sich die Becher
     schaetz = [von,bis] (so viele sind es wohl), n (höchster Wert am Regler), zahl

   Bilder zu jedem Schritt (view):
     wuerfel [Zahlen] mit treffer (Zahl, die leuchtet) · becher:1 · gebot [Anzahl,Zahl] · wege [[Gebot,Gebot,Text],…] · folge [[wer,Anzahl,Zahl],…]
     formel {z,eigen,fremd,teil} · chancen [[Text,Prozent],…] · normal [[Würfel,Anzahl],…] · figuren [[wer,Text],…]
     runde {wer:[0,1,2], w:[Würfel je Platz], sagt:{Platz:[Anzahl,Zahl]}, offen:1 (alle Becher oben), zeig:Zahl (leuchtet gleich), gebot:[Anzahl,Zahl], joker} */
const LiarsLernen=(()=>{
const B=LiarsBild;
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Würfel, Becher und Lügen',steps:[
  {info:1,runde:{wer:[0,1,2],w:[[3,5,1,5,6],[2,2,4,6,1],[5,3,3,4,2]]},title:'Jeder hat fünf Würfel',text:'Alle würfeln gleichzeitig unter ihrem <b>Becher</b>. Du siehst nur deine eigenen Würfel. Was die anderen haben, bleibt geheim.'},
  {info:1,folge:[[1,3,4],[2,4,4]],title:'Reihum wird geboten',text:'Jeder behauptet, wie viele Würfel mit einer Zahl <b>auf dem ganzen Tisch</b> liegen. Das nennt man <b>bieten</b>. Jedes Gebot muss höher sein als das letzte, und Schwindeln ist erlaubt!'},
  {info:1,becher:1,title:'„Lügner!“',text:'Bist du dran und glaubst das letzte Gebot nicht, rufst du <b>„Lügner!“</b>. Dann heben alle ihre Becher. Wer falsch lag, verliert einen Würfel.'},
  {choice:1,q:'Wer gewinnt am Ende die Partie?',opts:['Wer als Letzter noch Würfel hat','Wer die höchsten Zahlen würfelt','Wer zuerst „Lügner!“ ruft'],ok:0,good:'Genau. Wer keinen Würfel mehr hat, ist raus. Der Letzte am Tisch gewinnt.',
   badMap:{1:'Eine Sechs ist hier nicht besser als eine Zwei. Es geht darum, deine Würfel zu behalten.',2:'Rufen allein bringt nichts. Liegst du falsch, verlierst du selbst einen Würfel.'}}]},
 {id:'becher',name:'Dein Becher',sub:'Die eigenen Würfel zählen',steps:[
  {info:1,becher:1,wuerfel:[5,2,5,5,1],treffer:5,title:'Schau zuerst bei dir nach',text:'Merk dir, welche Zahl du <b>oft</b> hast. Hier sind es drei Fünfer, das ist viel. Der <b>Totenkopf</b> ist übrigens die Eins.'},
  {zaehl:4,wuerfel:[4,6,4,1,4],q:'Wie viele Vierer hast du? Tipp sie alle an!',good:'Drei Vierer. Auf die kannst du dich verlassen, denn du siehst sie selbst.'},
  {choice:1,runde:{wer:[0,1,2],w:[[6,2,3,3,5],[1,4,4,2,6],[5,1,2,6,3]]},q:'Am Tisch liegen 15 Würfel. Wie viele davon kennst du?',neben:1,opts:['5','10','15'],ok:0,good:'Deine fünf kennst du, die anderen zehn sind geheim. Genau das macht das Spiel spannend.',bad:'Du siehst nur, was unter deinem eigenen Becher liegt.'},
  {zaehl:3,runde:{wer:[0,1,2],w:[[3,1,6,3,5],[2,3,4,4,6],[3,5,5,1,3]],offen:1},q:'Alle Becher sind oben. Tipp <b>alle</b> Dreier am Tisch an!',good:'Fünf Dreier! Es zählt immer alles zusammen: deine Würfel und die der anderen.'}]},
 {id:'bieten',name:'Bieten',sub:'Was heißt „vier Fünfer“?',steps:[
  {info:1,gebot:[4,5],title:'Wie viele und welche Zahl',text:'<b>„Vier Fünfer“</b> heißt: Unter <b>allen</b> Bechern zusammen liegen <b>mindestens</b> vier Würfel, die eine Fünf zeigen.'},
  {choice:1,q:'Brack bietet „drei Sechser“. Was behauptet er damit?',opts:['Er selbst hat drei Sechser','Zusammen sind es mindestens drei','Es sind genau drei, nicht mehr'],ok:1,good:'Richtig. Vielleicht hat er selbst nur einen davon, vielleicht auch gar keinen.',
   badMap:{0:'Wie viele er selbst hat, verrät er nicht. Es zählen die Würfel von allen.',2:'Fast. Es dürfen auch mehr sein, denn ein Gebot heißt immer „mindestens“.'}},
  {choice:1,runde:{wer:[0,1,2],w:[[2,6,2,3,1],[5,2,4,1,6],[2,3,2,4,5]],offen:1,gebot:[4,2]},q:'Geboten waren vier Zweier. Stimmt das?',neben:1,opts:['Ja','Nein'],ok:0,good:'Es sind sogar fünf. Mehr ist immer in Ordnung, nur weniger wäre falsch.',bad:'Zähl alle Zweier am Tisch. Es müssen mindestens vier sein, mehr ist auch in Ordnung.'},
  {choice:1,wuerfel:[4,4,1,6,4],q:'Du fängst an, 15 Würfel sind im Spiel. Welches Gebot ist sicher?',opts:['Drei Vierer','Sechs Einser','Neun Vierer'],ok:0,good:'Drei Vierer hast du selbst. Dieses Gebot stimmt auf jeden Fall.',
   badMap:{1:'Du hast nur einen Einser. Von den zehn fremden Würfeln müssten noch fünf eine Eins zeigen.',2:'Drei hast du, aber von den zehn fremden Würfeln müssten noch sechs eine Vier zeigen. Das ist viel zu viel.'}}]},
 {id:'hoeher',name:'Höher bieten',sub:'Jedes Gebot schlägt das letzte',steps:[
  {info:1,wege:[[[3,4],[3,5],'höhere Zahl'],[[3,4],[4,2],'mehr Würfel']],title:'Zwei Wege nach oben',text:'Entweder <b>gleich viele</b> Würfel mit einer <b>höheren Zahl</b>. Oder <b>mehr Würfel</b>, dann darfst du jede Zahl nehmen.'},
  {gebote:[[3,5],[3,2],[4,1],[2,6],[4,4],[3,6]],letztes:[3,4],q:'Das letzte Gebot waren drei Vierer. Tipp alle Gebote an, die jetzt erlaubt sind!',good:'Alle vier gefunden! Bei mehr Würfeln darf die Zahl auch kleiner werden.'},
  {choice:1,gebot:[5,6],q:'Fünf Sechser sind geboten. Wie kommst du darüber?',opts:['Mit fünf Einsern','Mit sechs Würfeln, egal welche Zahl','Gar nicht mehr'],ok:1,good:'Genau. Nach den Sechsern hilft nur noch mindestens ein Würfel mehr.',
   badMap:{0:'Die Eins ist niedriger als die Sechs. Bei gleich vielen Würfeln muss die Zahl steigen.',2:'Doch, mit mehr Würfeln. Schluss ist erst, wenn es mehr wären, als im Spiel sind.'}},
  {choice:1,wuerfel:[5,5,2,5,3],q:'Vor dir wurden drei Dreier geboten. Was passt am besten zu deinen Würfeln?',opts:['Drei Fünfer','Vier Dreier','Vier Zweier'],ok:0,good:'Gleich viele Würfel, höhere Zahl. Und alle drei Fünfer hast du selbst.',bad:'Erlaubt ist das. Aber es gibt ein Gebot, das du ganz allein erfüllst.'}]},
 {id:'luegner',name:'„Lügner!“ rufen',sub:'Wer verliert einen Würfel?',steps:[
  {info:1,wenn:[['Gebot stimmt','Der Rufer verliert einen Würfel'],['Gebot stimmt nicht','Der Bieter verliert einen Würfel']],title:'Becher hoch!',text:'Rufen darf nur, wer <b>gerade dran</b> ist. Dann wird gezählt: Sind es <b>mindestens</b> so viele wie geboten, stimmt das Gebot.'},
  {choice:1,runde:{wer:[0,1,2],w:[[6,2,1,3,3],[6,4,4,2,5],[6,1,5,5,2]],offen:1,sagt:{2:[4,6]},gebot:[4,6]},q:'Marisol bot vier Sechser, du hast „Lügner!“ gerufen. Wer verliert einen Würfel?',neben:1,opts:['Ich','Brack','Marisol'],ok:2,good:'Nur drei Sechser, geboten waren vier. Marisol verliert einen Würfel.',
   badMap:{0:'Zähl die Sechser. Es sind weniger als vier, du hattest also recht.',1:'Brack hat diesmal nichts damit zu tun. Es geht nur um dich und Marisol.'}},
  {choice:1,runde:{wer:[0,3],w:[[2,2,5,1,6],[4,2,3,6,6]],offen:1,sagt:{0:[3,2]},gebot:[3,2]},q:'Du bietest drei Zweier. Pepe ruft „Lügner!“. Wer verliert einen Würfel?',neben:1,opts:['Ich','Pepe'],ok:1,good:'Es sind genau drei, also stimmt dein Gebot. Pepe hat zu Unrecht gerufen.',bad:'Zähl noch einmal alle Zweier, auch den von Pepe. Drei genügen.'},
  {info:1,runde:{wer:[0,1,2],w:[[4,1,6,6,2],[3,5,5,2,1],[2,4,4,6]]},title:'Und danach?',text:'Alle würfeln neu. Wer gerade den Würfel <b>verloren</b> hat, macht das erste Gebot. Ohne Würfel bist du raus.'},
  {urteil:'luegner',runde:{wer:[0,2],w:[[1,3,3,6,2],[5,5,4,1,5]],sagt:{1:[6,5]},gebot:[6,5]},q:'Marisol bietet sechs Fünfer. Und du?',good:'Klar gelogen! Du hast keinen Fünfer, und sie hat nur fünf Würfel.',bad:'Rechne nach: Du hast keinen Fünfer, und Marisol hat nur fünf Würfel. Sechs können es gar nicht sein.'}]},
 {id:'chance',name:'Wie viele sind normal?',sub:'Eine Faustregel genügt',steps:[
  {info:1,wuerfel:[1,2,3,4,5,6],treffer:5,title:'Jeder sechste Würfel',text:'Ein Würfel hat sechs Seiten. Im Schnitt zeigt also <b>einer von sechs</b> die Zahl, die du suchst. Bei 12 Würfeln sind es etwa zwei.'},
  {info:1,formel:{z:4,eigen:2,fremd:12,teil:6},title:'Die Faustregel',text:'Nimm <b>deine eigenen</b> und zähl <b>ein Sechstel der fremden</b> Würfel dazu. So viele sind ganz normal. Alles darüber wird langsam verdächtig.'},
  {schaetz:[3,4],zahl:5,n:15,wuerfel:[5,5,1,3,6],q:'15 Würfel sind im Spiel, zehn davon fremd. Wie viele Fünfer sind wohl dabei?',good:'Zwei hast du selbst. Von zehn fremden Würfeln kommen im Schnitt ein bis zwei dazu.'},
  {info:1,chancen:[['1 Würfel',84],['2 Würfel',52],['3 Würfel',22],['4 Würfel',7]],title:'Wie viel darf fehlen?',text:'So oft liegen unter <b>zehn fremden</b> Würfeln genug passende. Fehlt dir nur einer, klappt es meistens. Fehlen dir vier, fast nie.'},
  {urteil:'glauben',runde:{wer:[0,1,2],w:[[4,4,2,4,1],[6,4,3,5,2],[1,5,4,6,3]],sagt:{2:[4,4]},gebot:[4,4]},q:'Marisol bietet vier Vierer. Glaubst du ihr?',good:'Drei hast du selbst, es fehlt nur einer. Das klappt in 84 von 100 Fällen.',bad:'Schau auf deine Würfel: Drei Vierer hast du schon. Einer unter zehn fremden Würfeln ist sehr wahrscheinlich.'},
  {urteil:'luegner',runde:{wer:[0,1,2],w:[[3,6,1,6,2],[3,5,4,1,3],[2,2,6,5,4]],sagt:{2:[6,3]},gebot:[6,3]},q:'Marisol bietet sechs Dreier. Und jetzt?',good:'Dir fehlten fünf Dreier aus zehn fremden Würfeln. Das klappt nur in etwa 2 von 100 Fällen.',bad:'Du hast nur einen Dreier. Von den zehn fremden müssten noch fünf passen, normal sind ein bis zwei.'}]},
 {id:'bluff',name:'Bluffen',sub:'Schwindeln mit Köpfchen',steps:[
  {info:1,runde:{wer:[0,1],w:[[1,2,4,4,5],[3,6,2,6,1]],sagt:{0:[2,6]}},title:'Keiner sieht deine Würfel',text:'Du darfst jede Zahl bieten, auch wenn du <b>keinen einzigen</b> passenden Würfel hast. Das ist kein Schummeln, das gehört zum Spiel.'},
  {choice:1,wuerfel:[1,2,2,4,5],q:'15 Würfel im Spiel, du fängst an und hast keinen Sechser. Welcher Bluff ist klug?',opts:['Zwei Sechser','Sechs Sechser'],ok:0,good:'Gut möglich! In etwa der Hälfte aller Runden liegen bei den anderen wirklich zwei oder mehr.',bad:'Dafür müssten sechs von zehn fremden Würfeln eine Sechs zeigen. Das glaubt dir niemand.'},
  {choice:1,q:'Wann ist ein Bluff besonders gefährlich?',opts:['Beim ersten Gebot der Runde','Wenn das Gebot schon hoch ist'],ok:1,good:'Je höher das Gebot, desto eher ruft jemand „Lügner!“. Ein kleiner Bluff am Anfang ist ziemlich sicher.',bad:'Am Anfang sind die Gebote klein und fast immer möglich. Da ruft kaum jemand „Lügner!“.'},
  {info:1,becher:1,title:'Die Mischung macht’s',text:'Wer <b>nie</b> blufft, verrät mit jedem Gebot seine Würfel. Wer <b>ständig</b> blufft, dem glaubt keiner mehr. Ab und zu ist genau richtig.'}]},
 {id:'lesen',name:'Die anderen lesen',sub:'Jedes Gebot verrät etwas',steps:[
  {info:1,figuren:[[1,'Vorsichtig. Bietet meistens, was er wirklich hat.'],[2,'Blufft gern und treibt die Gebote hoch.'],[3,'Gutgläubig. Ruft selten „Lügner!“.']],title:'Deine Gegner',text:'Jeder spielt anders. Merk dir, wem du was zutraust.'},
  {choice:1,figuren:[[1],[2]],q:'Beide bieten „vier Fünfer“. Wem glaubst du eher?',neben:1,opts:['Brack','Marisol'],ok:0,good:'Brack bietet meistens, was er hat. Bei Marisol ist öfter nur heiße Luft dahinter.',bad:'Marisol blufft gern. Bei ihr solltest du genauer hinschauen.'},
  {info:1,folge:[[1,2,4],[3,3,4]],title:'Gebote sind Hinweise',text:'Fängt jemand von sich aus mit <b>Vierern</b> an, hat er oft selbst welche. Geht der Nächste bei derselben Zahl mit, liegen davon vermutlich mehr da als sonst.'},
  {urteil:'glauben',runde:{wer:[0,1,2],w:[[2,6,2,3,1],[2,5,2,4,6],[1,2,3,5,4]],sagt:{1:[2,2],2:[3,2]},gebot:[3,2]},q:'Erst Brack, dann Marisol: Beide bieten Zweier. Glaubst du drei?',good:'Zwei hast du, nur einer fehlt. Und Brack hat vermutlich selbst einen, sonst hätte er kaum Zweier geboten.',bad:'Du hast selbst zwei Zweier. Und Brack, der Vorsichtige, hat auch schon auf Zweier geboten.'},
  {choice:1,figuren:[[1],[2],[3]],q:'Du willst bluffen. Wer sollte am besten nach dir dran sein?',neben:1,opts:['Brack','Marisol','Pepe'],ok:2,good:'Pepe glaubt fast alles und bietet lieber höher. Schau immer, wer nach dir an der Reihe ist.',bad:'Rufen darf nur, wer nach dir dran ist. Wer von den dreien tut das am seltensten?'}]},
 {id:'wenig',name:'Es werden weniger',sub:'Gebote schrumpfen mit',steps:[
  {info:1,normal:[[18,3],[12,2],[6,1]],title:'Kleiner Tisch, kleine Gebote',text:'Nach jeder Runde verschwindet ein Würfel. Drei Fünfer sind bei 18 Würfeln normal, bei sechs Würfeln schon <b>sehr gewagt</b>.'},
  {urteil:'luegner',runde:{wer:[0,3],w:[[5,3],[1,5]],sagt:{1:[3,5]},gebot:[3,5]},q:'Nur noch vier Würfel im Spiel. Pepe bietet drei Fünfer. Und du?',good:'Beide Würfel von Pepe müssten eine Fünf zeigen. Das kommt nur in 3 von 100 Fällen vor.',bad:'Du hast einen Fünfer. Also müssten beide Würfel von Pepe eine Fünf zeigen, und das ist sehr selten.'},
  {info:1,runde:{wer:[0,1,2],w:[[6],[2,5,5,1],[3,3,6]]},title:'Wenig Würfel, wenig Wissen',text:'Mit einem Würfel kennst du auch nur einen. Achte dann besonders auf die <b>Gebote der anderen</b>, denn sie wissen mehr als du.'},
  {choice:1,runde:{wer:[0,2],w:[[4],[2]],sagt:{1:[1,4]}},q:'Jeder hat noch einen Würfel. Marisol bietet „ein Vierer“. Was machst du?',neben:1,opts:['„Lügner!“ rufen','Höher bieten'],ok:1,good:'Richtig, deine eigene Vier macht ihr Gebot wahr. Mit „ein Fünfer“ geht es weiter.',bad:'Vorsicht, deine eigene Vier zählt mit! Das Gebot stimmt, und du wärst deinen letzten Würfel los.'}]},
 {id:'joker',name:'Einsen als Joker',sub:'Eine Regel zum Dazuschalten',steps:[
  {info:1,wuerfel:[1,5,3,1,5],treffer:5,joker:1,title:'Die Eins passt immer',text:'Mit dieser Regel zählt jede <b>Eins</b> als die Zahl, die gerade geboten ist. Auf Einsen selbst darf dann keiner bieten. Du kannst sie vor dem Spiel einschalten.'},
  {zaehl:6,joker:1,wuerfel:[6,1,4,6,1],q:'Mit Joker: Welche Würfel zählen als Sechser? Tipp sie alle an!',good:'Zwei Sechser und zwei Einsen: zusammen vier.'},
  {info:1,formel:{z:4,eigen:2,fremd:12,teil:3},title:'Doppelt so viele',text:'Jetzt passen zwei von sechs Seiten. Zähl deshalb <b>ein Drittel</b> der fremden Würfel dazu statt ein Sechstel. Die Gebote werden also viel höher.'},
  {schaetz:[6,7],zahl:6,n:15,joker:1,wuerfel:[1,6,6,2,4],q:'Mit Joker: 15 Würfel, zehn davon fremd. Wie viele zählen wohl als Sechser?',good:'Drei hast du selbst, denn die Eins zählt mit. Dazu gut drei von den zehn fremden.'},
  {urteil:'glauben',runde:{wer:[0,3],w:[[1,3,5,3,6],[4,3,1,2,6]],sagt:{1:[4,3]},gebot:[4,3],joker:1},q:'Mit Joker: Pepe bietet vier Dreier. Glaubst du ihm?',good:'Drei hast du schon: zwei Dreier und eine Eins. Dass noch einer dazukommt, klappt in 87 von 100 Fällen.',bad:'Vergiss deine Eins nicht, sie zählt mit! Du hast also schon drei, es fehlt nur noch einer.'}]},
];

/* ---------- Bilder ---------- */
const passt=(w,z,joker)=>w===z||joker&&w===1;
const zaehle=(r,z)=>r.w.flat().filter(w=>passt(w,z,r.joker)).length;
const reihe=(l,o={})=>`<div class="ld-l-reihe">${l.map((w,i)=>B.wuerfel(w,{btn:!!o.btn,daten:o.btn?`data-i="${i}"`:'',cls:o.z?passt(w,o.z,o.joker)?'ld-l-an':'ld-l-aus':''})).join('')}</div>`;
const fig=wer=>wer?B.pirat(wer):'<span class="ld-l-ich">Du</span>';
/* Kleiner Tisch: jeder Mitspieler eine Zeile, du ganz unten. Unter dem Becher liegen die Würfel schon bereit:
   Ist die Aufgabe gelöst (.solved kommt aus lernen.js), hebt das CSS die Becher und hebt die passenden Würfel hervor */
function tisch(r,o={}){
  const z=r.zeig||r.gebot?.[1], letzter=r.gebot&&Object.keys(r.sagt||{}).at(-1), n=r.gebot&&zaehle(r,z);let i=0;
  return `<div class="ld-l-tisch ${o.auf?'ld-l-auf':''} ${r.zeig?'ld-l-zeig':''} ${o.btn?'ld-l-tipp':''}"><span class="ld-platte" aria-hidden="true"></span>${[...r.wer.keys()].slice(1).concat(0).map(p=>{
    const offen=!p||r.offen, l=r.w[p], s=r.sagt?.[p];
    return `<div class="ld-l-platz ${offen?'':'ld-l-geheim'}"><span class="ld-l-fig">${fig(r.wer[p])}</span><span class="ld-l-nm">${p?`<b>${B.NAME[r.wer[p]]}</b>`:''}${s?`<small class="${String(p)===letzter||!r.gebot?'ld-l-neu':''}">${B.text(...s)}</small>`:''}</span>
      <span class="ld-l-w">${l.map(w=>B.wuerfel(w,{btn:!!o.btn,daten:o.btn?`data-i="${i++}"`:'',cls:z?passt(w,z,r.joker)?'ld-l-ja':'ld-l-nein':''})).join('')}${offen?'':`<span class="ld-l-zu">${B.becher()}<small>${l.length===1?'1 Würfel':l.length+' Würfel'}</small></span>`}</span></div>`}).join('')}
    ${o.auf?`<p class="ld-l-stand"><span>Geboten ${B.gebot(...r.gebot)}</span><span class="ld-l-ist">Es sind ${B.gebot(n,z)}</span></p>`:''}</div>`;
}
function view(s){
  let h='';
  if(s.runde)h+=tisch(s.runde);
  if(s.becher)h+=`<div class="ld-l-becher">${B.becher()}</div>`;
  if(s.wuerfel)h+=reihe(s.wuerfel,{z:s.treffer,joker:s.joker});
  if(s.gebot)h+=`<div class="ld-l-gross">${B.gebot(...s.gebot)}<small>„${B.text(...s.gebot)}“</small></div>`;
  if(s.folge)h+=`<div class="ld-l-folge">${s.folge.map(([w,a,z],i)=>`${i?'<i aria-hidden="true">→</i>':''}<span>${fig(w)}<b>${B.NAME[w]}</b>${B.gebot(a,z)}</span>`).join('')}</div>`;
  if(s.wege)h+=`<div class="ld-l-wege">${s.wege.map(([a,b,t])=>`<p>${B.gebot(...a)}<i aria-hidden="true">→</i>${B.gebot(...b)}<small>${t}</small></p>`).join('')}</div>`;
  if(s.wenn)h+=`<div class="ld-l-wenn">${s.wenn.map(([a,b],i)=>`<p class="${i?'ld-l-falsch':''}"><i aria-hidden="true">${i?'✗':'✓'}</i><span><b>${a}</b><br>${b}</span></p>`).join('')}</div>`;
  if(s.formel){const f=s.formel, n=f.fremd/f.teil;h+=`<div class="ld-l-formel"><span><b>${B.wuerfel(f.z)}${B.wuerfel(f.z)}</b><small>${f.eigen} eigene</small></span><i>+</i><span><b>${n}</b><small>${f.fremd} fremde : ${f.teil}</small></span><i>=</i><span><b>${f.eigen+n}</b><small>sind normal</small></span></div>`}
  if(s.chancen)h+=`<div class="ld-l-chancen"><small>Es fehlen dir noch …</small>${s.chancen.map(([t,p])=>`<p><b>${t}</b><span><i style="transform:scaleX(${p/100})"></i></span><em>${p} %</em></p>`).join('')}</div>`;
  if(s.normal)h+=`<div class="ld-l-normal">${s.normal.map(([n,x])=>`<p><b>${n}</b> Würfel<i aria-hidden="true">→</i><span>${B.wuerfel(5).repeat(x)}</span></p>`).join('')}</div>`;
  if(s.figuren)h+=`<div class="ld-l-figuren ${s.figuren[0][1]?'ld-l-lang':''}">${s.figuren.map(([w,t])=>`<p>${B.pirat(w)}${t?`<span><b>${B.NAME[w]}</b><br>${t}</span>`:''}</p>`).join('')}</div>`;
  return h;
}

/* ---------- Eigene Schritte ---------- */
const kinds={
  zaehl:{hint:'Tipp auf die Würfel!',
    html:s=>s.runde?tisch(s.runde,{btn:1}):reihe(s.wuerfel,{btn:1}),
    click(e,s,{box,say,solve}){
      const b=e.target.closest('[data-i]');if(!b||b.classList.contains('ld-l-gut'))return;
      const alle=s.wuerfel||[...s.runde.wer.keys()].slice(1).concat(0).flatMap(p=>s.runde.w[p]), w=alle[+b.dataset.i], z=s.zaehl;
      if(!passt(w,z,s.joker)){shake(b);return say(false,`Das ist eine ${B.zahl(w)}. Gesucht sind ${B.zahl(z,true)}${s.joker?' und Einsen':''}.`)}
      b.classList.add('ld-l-gut');anim(b,[{transform:'none'},{transform:'translateY(-9px) rotate(10deg)',offset:.4},{transform:'none'}],420);confetti(b);
      const fehlt=alle.filter(x=>passt(x,z,s.joker)).length-box.querySelectorAll('.ld-l-gut').length;
      if(fehlt)return say(true,`Richtig! ${fehlt===1?'Einer fehlt':`${fehlt} fehlen`} noch.`,true);
      solve(s.good);
    }},
  gebote:{hint:'Tipp auf die Gebote!',
    html:s=>`<div class="ld-l-gross">${B.gebot(...s.letztes)}<small>letztes Gebot</small></div><div class="ld-l-gebote">${s.gebote.map(([a,z],i)=>`<button type="button" class="opt" data-g="${i}" aria-label="${B.text(a,z)}">${B.gebot(a,z)}</button>`).join('')}</div>`,
    click(e,s,{box,say,solve}){
      const b=e.target.closest('[data-g]');if(!b||b.classList.contains('right'))return;
      const [A,Z]=s.letztes, erlaubt=([a,z])=>a>A||a===A&&z>Z, [a,z]=s.gebote[+b.dataset.g];
      if(!erlaubt([a,z])){b.classList.add('wrong');shake(b);return say(false,a<A?`Das sind weniger Würfel als beim letzten Gebot. Das geht nie, auch nicht mit ${B.zahl(z,true)}n.`:`Bei gleich vielen Würfeln muss die Zahl höher sein. Die ${B.zahl(z)} ist aber niedriger als die ${B.zahl(Z)}.`)}
      b.classList.add('right');confetti(b);
      const fehlt=s.gebote.filter(erlaubt).length-box.querySelectorAll('.right').length;
      if(fehlt)return say(true,`Richtig! ${fehlt===1?'Eins fehlt':`${fehlt} fehlen`} noch.`,true);
      solve(s.good);
    }},
  urteil:{hint:'Glauben heißt: Du bietest höher.',
    html:s=>`${tisch(s.runde,{auf:1})}<div class="opts neben"><button type="button" class="opt" data-u="glauben">Glauben</button><button type="button" class="opt" data-u="luegner">„Lügner!“</button></div>`,
    click(e,s,{box,say,solve}){
      const b=e.target.closest('[data-u]');if(!b)return;
      if(b.dataset.u!==s.urteil){b.classList.add('wrong');shake(b);return say(false,s.bad)}
      b.classList.add('right');confetti(b);solve(s.good);                  // die Becher heben sich über das CSS (.solved)
    }},
  schaetz:{hint:'Schieb den Regler und tipp auf „Schätzen“.',
    html:s=>`${reihe(s.wuerfel)}<div class="ld-l-schaetz"><output>${s.n>>1} × ${B.wuerfel(s.zahl)}</output><small>&nbsp;</small><input type="range" min="0" max="${s.n}" value="${s.n>>1}" aria-label="Deine Schätzung"><button type="button" class="btn" data-los>Schätzen</button></div>`,
    start(s,{box}){const r=box.querySelector('input');r.oninput=()=>{box.querySelector('output').firstChild.data=r.value+' × '}},
    click(e,s,{box,solve}){
      if(!e.target.closest('[data-los]'))return;
      const r=box.querySelector('input'), [v,b]=s.schaetz, x=+r.value, d=Math.max(v-x,x-b,0);
      r.disabled=true;box.querySelector('[data-los]').disabled=true;
      box.querySelector('.ld-l-schaetz small').textContent=`normal sind ${v} bis ${b}`;
      if(d<2)confetti(box.querySelector('output'));
      solve((d?d<2?'Gut geschätzt! ':x>b?'Das wäre viel. ':'Es sind meist mehr. ':'Volltreffer! ')+s.good);
    }}};

/* ---------- Spickzettel ---------- */
// Im Schnitt ein Sechstel (mit Joker ein Drittel) aller Würfel: glatte Zahl oder „2 bis 3“
const schnitt=x=>{const u=Math.floor(x), r=x-u;return r<.2?u:r>.8?u+1:`${u} bis ${u+1}`};
function regeln(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ablauf</h3><ul class="rules"><li>Jeder hat <b>fünf Würfel</b> unter seinem Becher und sieht nur die eigenen.</li><li>Reihum wird geboten: <b>„Mindestens so viele Würfel zeigen diese Zahl“</b>, bei allen zusammen.</li><li>Wer dran ist, bietet höher oder ruft <b>„Lügner!“</b>.</li><li>Wer keinen Würfel mehr hat, ist raus. Der Letzte mit Würfeln gewinnt.</li></ul>
    <h3>Was ist höher?</h3><div class="ld-l-wege">${[[[3,4],[3,5],'gleich viele, höhere Zahl'],[[3,4],[4,2],'mehr Würfel, jede Zahl']].map(([a,b,t])=>`<p>${B.gebot(...a)}<i aria-hidden="true">→</i>${B.gebot(...b)}<small>${t}</small></p>`).join('')}</div>
    <h3>Wer verliert einen Würfel?</h3><ul class="rules"><li><b>Gebot stimmt</b> (genau so viele oder mehr): wer „Lügner!“ gerufen hat.</li><li><b>Gebot stimmt nicht</b> (zu wenige): wer geboten hat.</li><li>Der Verlierer macht das erste Gebot der nächsten Runde. Ist er raus, der Nächste nach ihm.</li></ul>
    <h3>Faustregel</h3><p>Deine eigenen passenden Würfel plus <b>ein Sechstel der fremden</b>. Mit Joker ein Drittel. Liegt das Gebot deutlich darüber, ruf „Lügner!“.</p>
    <h3>Wie viele sind normal?</h3><table class="ld-l-tab"><thead><tr><th scope="col">Würfel im Spiel</th><th scope="col">von jeder Zahl</th><th scope="col">mit Joker</th></tr></thead><tbody>${[20,15,12,9,6,3].map(n=>`<tr><th scope="row">${n}</th><td>${schnitt(n/6)}</td><td>${schnitt(n/3)}</td></tr>`).join('')}</tbody></table>
    <h3>Einsen als Joker</h3><p>Diese Regel kannst du dazuschalten. Jede Eins zählt dann als die gebotene Zahl. Auf Einsen darf keiner bieten.</p>
    <h3>Tipps</h3><ul class="rules"><li>Biete am Anfang Zahlen, die du selbst oft hast.</li><li>Ein kleiner Bluff früh in der Runde ist ziemlich sicher, ein hoher am Ende gefährlich.</li><li>Achte darauf, wer worauf bietet. Dort liegen oft wirklich welche.</li><li>Je weniger Würfel im Spiel sind, desto kleiner müssen die Gebote sein.</li></ul>
    <h3>Deine Gegner</h3><ul class="rules"><li><b>Brack</b> ist vorsichtig und bietet meistens, was er hat.</li><li><b>Marisol</b> blufft gern und treibt die Gebote hoch.</li><li><b>Pepe</b> ist gutgläubig und ruft selten „Lügner!“.</li></ul>`);
}
return {LESSONS,kinds,view,regeln};
})();
