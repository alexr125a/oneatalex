/* Inhalte von Alex’ Brotbrett: Lektionen und Projekte. Neue Lektion = ein Eintrag in LEKTIONEN.
   lektion = {id, titel, kurz, gruppe, start:[Teile, die schon stecken], schritte:[…], kannst:[Zusammenfassung]}
   Arten von Schritten (art):
     info     lesen und schauen
     tipp     etwas auf dem Bild antippen: ziel = Fläche (USB, CHIP …) oder Liste von Orten
     frage    antworten:[[Text, Erklärung, richtig?], …]
     stecke   teile:[{…Teil, sag}] nacheinander stecken, weg:[ids] vorher abbauen, rest:[Teile, die von selbst dazukommen]
     versuch  Knopf, der etwas vorführt: knopf, teile (Schaltung danach), danach (Text)
     code     Programm laufen lassen: fertig = 'zeilen' (6 Zeilen oder Abspielen), 'druck' (Taster), 'dreh' (Regler), 'text' (Monitor)
     luecke   Programm mit Lücken ⟦richtig⟧, wahl:[Bausteine zur Auswahl]
     aufgabe  Programm ändern, pruefe(code) → true oder ein Hinweis. wichtig = Muster, deren Klammer (am Ende) grün und antippbar ist; ab = erst ab dieser Stelle
   Dazu bei allen: titel, text, blick ('alles', 'schaltung' oder Kasten), zeig (siehe Brett.zeig), strom:true = Board hat Strom.
   Beim Programmieren gilt ein Programm so lange weiter, bis ein Schritt ein neues mitbringt. */
const K=(id,a,b,farbe)=>({id,t:'kabel',p:[a,b],farbe}),L=(id,c,farbe='rot',r='e')=>({id,t:'led',p:[r+c,r+(c-1)],farbe}),R=(id,a,b,ohm=220)=>({id,t:'widerstand',p:[a,b],ohm});
const TA=(id,c,farbe='rot')=>({id,t:'taster',p:['e'+c,'f'+c,'e'+(c+2),'f'+(c+2)],farbe});
const LED1=[L('led',10),R('r','b9','-9'),K('gnd','GND1','-8','schwarz')],P13=K('k13','D13','a10','gelb');
const mit=(l,...x)=>[...l,...x];
/* Kurz geprüfte Dinge für die Aufgaben */
const blink=(code,teile,id,ms=6000)=>{const p=probe(teile,code,ms);if(p.fehler)return p;return {...p,a:abschnitte(p.led[id])}};
const rund=(x,soll,tol=.2)=>Math.abs(x-soll)<=soll*tol;

const BLINK=`void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(1000);
  digitalWrite(13, LOW);
  delay(1000);
}`;
const TASTER=`void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}`;
const LAUF=`void setup() {
  for (int pin = 8; pin <= 12; pin++) {
    pinMode(pin, OUTPUT);
  }
}

void loop() {
  for (int pin = 8; pin <= 12; pin++) {
    digitalWrite(pin, HIGH);
    delay(200);
    digitalWrite(pin, LOW);
  }
}`;
const DIMM=`void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int wert = analogRead(A0);
  int hell = map(wert, 0, 1023, 0, 255);
  analogWrite(9, hell);
  delay(20);
}`;
const MONITOR=`void setup() {
  Serial.begin(9600);
}

void loop() {
  int wert = analogRead(A0);
  Serial.println(wert);
  delay(300);
}`;
const TASTERTEILE=mit(LED1,P13,TA('t',17),K('tg','a17','-17','schwarz'),K('t2','D2','a19','blau'));
const LAUFTEILE=[[5,'rot',12],[8,'gelb',11],[11,'gruen',10],[14,'gelb',9],[17,'rot',8]].flatMap(([c,f,p])=>[L('l'+p,c,f),R('r'+p,'b'+(c-1),'-'+(c-1)),K('k'+p,'D'+p,'a'+c,{rot:'orange',gelb:'gelb',gruen:'gruen'}[f])]);
const POTI={id:'p',t:'poti',p:['e19','e20','e21']},DREH=[POTI,K('pg','a19','-19','schwarz'),K('p5','5V','+15','rot'),K('pp','a21','+21','rot'),K('pa','A0','a20','blau')];
const DIMMTEILE=mit(LED1,K('k9','D9','a10','gelb'),...DREH);
const AMPELTEILE=[...[[5,'rot',12],[8,'gelb',11],[11,'gruen',10]].flatMap(([c,f,p])=>[L('l'+p,c,f),R('r'+p,'b'+(c-1),'-'+(c-1)),K('k'+p,'D'+p,'a'+c,{rot:'orange',gelb:'gelb',gruen:'gruen'}[f])]),K('gnd','GND1','-9','schwarz'),TA('t',19,'blau'),K('tg','a19','-19','schwarz'),K('t2','D2','a21','blau')];
const BLINKERTEILE=[...[[5,12],[17,8]].flatMap(([c,p])=>[L('l'+p,c,'gelb'),R('r'+p,'b'+(c-1),'-'+(c-1)),K('k'+p,'D'+p,'a'+c,'gelb')]),K('gnd','GND1','-9','schwarz'),TA('tl',9,'gelb'),TA('tr',21,'gelb'),K('t3','D3','a11','blau'),K('t2','D2','a23','gruen'),K('tlg','b9','-10','schwarz'),K('trg','b21','-21','schwarz')];
const PARKTEILE=[{id:'s',t:'abstand',p:['e6','e7','e8','e9']},{id:'b',t:'summer',p:['e19','e21']},K('gnd','GND1','-11','schwarz'),K('v5','5V','+15','rot'),K('sv','a6','+6','rot'),K('sg','a9','-9','schwarz'),K('st','D10','a7','gelb'),K('se','D9','a8','gruen'),K('b6','D6','a19','orange'),K('bg','a21','-21','schwarz')];

const LEKTIONEN=[
{id:'board',titel:'Was ist das Board?',kurz:'Pins, Strom und Masse',gruppe:'Grundlagen',start:[],
 kannst:['Du findest die Pins auf dem Board','Du weißt, wofür 5V und GND da sind','Du weißt, welche Löcher im Steckbrett zusammenhängen'],
 schritte:[
  {art:'info',titel:'Das ist ein Arduino Uno',text:'Ein kleiner Computer mit Steckplätzen. Er kann Lampen schalten, Knöpfe abfragen und Dinge messen. Unten liegt das Board, oben das Steckbrett.'},
  {art:'tipp',titel:'Wo kommt der Strom rein?',text:'Tippe auf den <b>USB-Anschluss</b>, den silbernen Kasten links.',ziel:'USB',strom:true,danach:'Genau. Über das USB-Kabel kommen Strom und dein Programm auf das Board. Die grüne Lampe zeigt: Es ist an.'},
  {art:'tipp',titel:'Das Gehirn',text:'Tippe auf den <b>schwarzen Chip</b> mit den vielen Beinchen.',ziel:'CHIP',strom:true,danach:'Hier läuft dein Programm. Es bleibt gespeichert, auch wenn der Strom weg ist.'},
  {art:'info',titel:'Die Pins',text:'An den schwarzen Leisten steckst du Kabel ein. Oben sind die <b>Pins 0 bis 13</b>: Sie schalten etwas ein oder hören zu. Unten rechts messen <b>A0 bis A5</b> genauer.',zeig:{flaeche:['DIGITAL','ANALOG']},strom:true},
  {art:'tipp',titel:'Der Rückweg',text:'Strom fließt immer im Kreis. Der Rückweg heißt <b>GND</b>, wie die Karosserie beim Auto. Tippe auf einen der drei GND-Pins.',ziel:['GND1','GND2','GND3'],strom:true,danach:'Richtig. Alle drei sind miteinander verbunden, du kannst jeden nehmen.'},
  {art:'info',titel:'Das Steckbrett',text:'Hier steckst du Bauteile ein, ohne zu löten. Die <b>fünf Löcher einer Spalte</b> sind innen verbunden. Die Rille in der Mitte trennt oben und unten.',strom:true,zeig:{streifen:['a10','j10','a16']},blick:[0,0,270,156]},
  {art:'frage',titel:'Welche beiden Löcher sind verbunden?',text:'Schau auf die Buchstaben am Rand und die Zahlen.',strom:true,blick:[40,60,130,70],antworten:[['a10 und a11','Das sind zwei verschiedene Spalten, die haben nichts miteinander zu tun.'],['a10 und e10','Richtig: gleiche Spalte, gleiche Seite der Rille.',true],['e10 und f10','Dazwischen liegt die Rille, sie trennt die beiden.']],zeig2:{streifen:['a10']}},
  {art:'info',titel:'Plus und Minus',text:'Ganz unten laufen zwei lange Schienen, von links nach rechts durchverbunden. So bekommst du Strom <b class="plus">+</b> und Masse <b class="minus">−</b> an jede Stelle.',strom:true,zeig:{streifen:['+1','-1']},blick:[0,0,270,156]},
 ]},
{id:'led',titel:'Die erste LED',kurz:'Stromkreis und Widerstand',gruppe:'Grundlagen',start:[],
 kannst:['Du baust einen geschlossenen Stromkreis','Du weißt, wie herum eine LED gehört','Du weißt, warum sie einen Widerstand braucht'],
 schritte:[
  {art:'info',titel:'Eine LED ist wie ein Ventil',text:'Sie leuchtet, wenn Strom durchfließt, aber nur in <b>eine Richtung</b>: beim langen Bein (Plus) hinein, beim kurzen (Minus) heraus.'},
  {art:'stecke',titel:'LED einstecken',teile:[{...L('led',10),sag:'Das lange Bein kommt in Spalte 10, das kurze in Spalte 9.'}]},
  {art:'info',titel:'Der Widerstand bremst',text:'Ohne Bremse fließt zu viel Strom und die LED geht kaputt. Ein <b>Widerstand</b> mit 220 Ohm lässt genau genug durch. Die Farbringe zeigen seinen Wert.',blick:'schaltung'},
  {art:'stecke',titel:'Den Kreis schließen',teile:[{...R('r','b9','-9'),sag:'Vom kurzen Bein der LED zur Minus-Schiene.'},{...K('gnd','GND1','-8','schwarz'),sag:'Die Minus-Schiene bekommt Verbindung zu GND.'},{...K('k5','5V','a10','rot'),sag:'Zum Schluss der Strom: von 5V zum langen Bein.'}],strom:true},
  {art:'info',titel:'Sie leuchtet!',text:'Folge den hellen Punkten: Der Strom kommt aus <b>5V</b>, geht durch die LED und den Widerstand und zurück zu <b>GND</b>. Der Kreis ist geschlossen.',strom:true,feier:true},
  {art:'frage',titel:'Was passiert, wenn du die LED umdrehst?',text:'Also das lange Bein auf die Minus-Seite steckst.',strom:true,blick:'schaltung',antworten:[['Sie leuchtet in einer anderen Farbe','Die Farbe steckt fest in der LED, die ändert sich nicht.'],['Sie bleibt dunkel','Richtig. Falsch herum lässt sie keinen Strom durch. Kaputt geht dabei nichts.',true],['Sie leuchtet doppelt so hell','Leider nein, sie lässt den Strom nur in eine Richtung durch.']],teile2:t=>t.map(x=>x.id==='led'?{...x,p:[x.p[1],x.p[0]]}:x)},
  {art:'versuch',titel:'Und ohne Widerstand?',text:'Im Simulator darfst du etwas kaputt machen. Ich tausche den Widerstand gegen ein Kabel.',knopf:'Ausprobieren',strom:true,blick:'schaltung',teile:t=>t.map(x=>x.id==='r'?K('kx','b9','-9','weiss'):x),brennt:'led',danach:'Durchgebrannt. Es floss viel mehr Strom, als sie verträgt. Merke: <b>Jede LED bekommt ihren Widerstand.</b>'},
 ]},
{id:'blinken',titel:'Es blinkt!',kurz:'Dein erstes Programm',gruppe:'Grundlagen',start:mit(LED1,K('k5','5V','a10','rot')),
 kannst:['Du kennst setup und loop','Du schaltest einen Pin an und aus','Du machst Pausen mit delay'],
 schritte:[
  {art:'info',titel:'Jetzt schaltet das Programm',text:'An 5V leuchtet die LED immer. An einem <b>Pin</b> bestimmt dein Programm, wann Strom kommt. Also stecken wir das Kabel um.',strom:true},
  {art:'stecke',titel:'Kabel umstecken',weg:['k5'],teile:[{...P13,sag:'Von Pin 13 zum langen Bein der LED.'}]},
  {art:'code',titel:'Zeile für Zeile',text:'<b>setup</b> läuft einmal am Anfang, <b>loop</b> danach immer wieder. Drücke auf „Zeile“ und schau, was passiert.',code:BLINK,fertig:'zeilen'},
  {art:'frage',titel:'Was macht delay(1000)?',text:'Du hast es gerade gesehen.',blick:'schaltung',antworten:[['Es blinkt 1000 Mal','Nein, mit dem Blinken selbst hat delay nichts zu tun.'],['Es wartet eine Sekunde','Richtig. Die Zahl steht für Millisekunden, 1000 davon sind eine Sekunde.',true],['Es macht die LED heller','Nein, die Helligkeit ändert sich dadurch nicht.']]},
  {art:'aufgabe',titel:'Doppelt so schnell',text:'Tippe auf die <b class="wert">grünen Zahlen</b> und lass die LED doppelt so schnell blinken. Dann abspielen.',code:BLINK,wichtig:[/delay\((\d+)/g],
   pruefe(c){const p=blink(c,mit(LED1,P13),'led');if(p.fehler)return p.fehler;const a=p.a;if(a.length<3)return 'Die LED blinkt gerade gar nicht.';return a.slice(0,4).every(x=>rund(x.ms,500))||(a.every(x=>x.ms>700)?'Noch zu langsam. Die Hälfte von 1000 ist 500.':a.some(x=>x.ms>700)?'Fast. Ändere beide Pausen.':'Jetzt ist sie zu schnell. Die Hälfte von 1000 ist 500.')},
   danach:'Genau: halbe Pausen, doppeltes Tempo.'},
  {art:'luecke',titel:'Fülle die Lücken',text:'Die LED soll kurz aufblitzen und dann lange aus sein, wie ein Leuchtturm.',code:`void setup() {
  pinMode(13, ⟦OUTPUT⟧);
}

void loop() {
  digitalWrite(13, ⟦HIGH⟧);
  delay(⟦100⟧);
  digitalWrite(13, ⟦LOW⟧);
  delay(⟦1500⟧);
}`,wahl:['LOW','1500','OUTPUT','100','HIGH'],danach:'Super, das ist schon ein echtes Programm. Genau so läuft es auch auf dem richtigen Board.'},
 ]},
{id:'taster',titel:'Der Taster',kurz:'Das Board reagiert auf dich',gruppe:'Das Board reagiert',start:mit(LED1,P13),
 kannst:['Du schließt einen Taster an','Du fragst ihn mit digitalRead ab','Du triffst Entscheidungen mit if und else'],
 schritte:[
  {art:'info',titel:'Eine Taste ist eine Brücke',text:'Drückst du sie, verbindet sie links mit rechts. Lässt du los, ist der Weg wieder offen.'},
  {art:'stecke',titel:'Taster anschließen',teile:[{...TA('t',17),sag:'Der Taster sitzt über der Rille.'},{...K('tg','a17','-17','schwarz'),sag:'Linke Seite: zur Minus-Schiene.'},{...K('t2','D2','a19','blau'),sag:'Rechte Seite: zu Pin 2.'}]},
  {art:'info',titel:'Verkehrte Welt',text:'<b>INPUT_PULLUP</b> hält Pin 2 von innen auf HIGH. Drückst du, zieht GND ihn auf <b>LOW</b>. Gedrückt heißt also LOW. Das wirkt verdreht, ist aber überall so üblich.',blick:'schaltung',zeig:{pins:['D2']}},
  {art:'code',titel:'Drück mal',text:'Spiele das Programm ab und <b>halte den Taster</b> gedrückt.',code:TASTER,fertig:'druck'},
  {art:'frage',titel:'Was liefert digitalRead(2), wenn du nicht drückst?',text:'Denk an INPUT_PULLUP.',blick:'schaltung',antworten:[['HIGH','Richtig. Ohne Druck steht der Pin auf HIGH.',true],['LOW','Das kommt erst, wenn du drückst.'],['Gar nichts','Ein Eingang liefert immer eines von beidem.']]},
  {art:'aufgabe',titel:'Andersherum',text:'Die LED soll <b>immer leuchten</b> und beim Drücken ausgehen. Tippe auf ein grünes Wort, um es zu ändern.',code:TASTER,wichtig:[/\W(HIGH|LOW)/g],
   pruefe(c){const p=probe(TASTERTEILE,c,600,[[300,{t:1}]]);if(p.fehler)return p.fehler;const a=hellBei(p.led.led,250)>.3,b=hellBei(p.led.led,550)>.3;return a&&!b||(a&&b?'Jetzt leuchtet sie immer. Beim Drücken soll sie ausgehen.':!a&&!b?'Jetzt bleibt sie immer aus.':'Noch leuchtet sie beim Drücken. Es soll andersherum sein.')},
   danach:'Richtig. Eine Änderung hat gereicht.'},
  {art:'luecke',titel:'Entscheide selbst',text:'Drückst du, soll die LED schnell flackern. Sonst bleibt sie aus.',code:`void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, ⟦INPUT_PULLUP⟧);
}

void loop() {
  ⟦if⟧ (digitalRead(2) == ⟦LOW⟧) {
    digitalWrite(13, HIGH);
    delay(60);
    digitalWrite(13, LOW);
    delay(60);
  } ⟦else⟧ {
    digitalWrite(13, LOW);
  }
}`,wahl:['else','LOW','INPUT_PULLUP','if'],danach:'Klasse. Mit if und else kann dein Board jetzt entscheiden.'},
 ]},
{id:'lauflicht',titel:'Das Lauflicht',kurz:'Variablen und Schleifen',gruppe:'Das Board reagiert',start:mit(LAUFTEILE.filter(t=>!t.id.endsWith('10')),K('gnd','GND1','-9','schwarz')),
 kannst:['Du merkst dir Werte in Variablen','Du wiederholst Zeilen mit for','Du steuerst fünf LEDs mit wenigen Zeilen'],
 schritte:[
  {art:'info',titel:'Fünf LEDs',text:'Vier habe ich dir schon gesteckt. Jede hat ihren eigenen Pin und ihren eigenen Widerstand. In der Mitte fehlt noch eine.'},
  {art:'stecke',titel:'Die letzte LED',teile:[{...L('l10',11,'gruen'),sag:'Das lange Bein kommt in Spalte 11.'},{...R('r10','b10','-10'),sag:'Vom kurzen Bein zur Minus-Schiene.'},{...K('k10','D10','a11','gruen'),sag:'Von Pin 10 zum langen Bein.'}]},
  {art:'info',titel:'Variablen merken sich etwas',text:'<b>int pin = 8;</b> ist wie ein Zettel, auf dem „pin“ steht und darunter eine 8. Du kannst ihn lesen und überschreiben. <b>int</b> heißt: ganze Zahl.',blick:'schaltung'},
  {art:'code',titel:'Eine Schleife zählt',text:'<b>for</b> wiederholt den Teil in der Klammer. <b>pin++</b> zählt dabei hoch: 8, 9, 10, 11, 12. Unten siehst du den Wert.',code:LAUF,fertig:'zeilen',werte:true},
  {art:'frage',titel:'Wie oft läuft die Schleife von 8 bis 12?',text:'for (int pin = 8; pin <= 12; pin++)',blick:'schaltung',antworten:[['4 Mal','Fast. Die 8 und die 12 zählen beide mit.'],['5 Mal','Richtig: 8, 9, 10, 11 und 12.',true],['12 Mal','Nein, sie fängt ja erst bei 8 an.']]},
  {art:'aufgabe',titel:'Nur die drei in der Mitte',text:'Lass das Licht nur über die Pins <b>9, 10 und 11</b> laufen. Ändere die Zahlen in <b>loop</b>.',code:LAUF,ab:'void loop',wichtig:[/pin <?= (\d+)/g],
   pruefe(c){const p=probe(mit(LAUFTEILE,K('gnd','GND1','-9')),c,3000);if(p.fehler)return p.fehler;const an=[8,9,10,11,12].filter(n=>abschnitte(p.led['l'+n]).some(a=>a.an));return an.join()==='9,10,11'||(an.length?`Gerade laufen die Pins ${an.join(', ')}.`:'Es leuchtet keine LED.')},
   danach:'Genau. Start und Ende der Schleife bestimmen, welche mitmachen.'},
  {art:'luecke',titel:'Hin und zurück',text:'Die zweite Schleife soll rückwärts zählen, damit das Licht zurückläuft.',code:`void setup() {
  for (int pin = 8; pin <= 12; pin++) {
    pinMode(pin, OUTPUT);
  }
}

void loop() {
  for (int pin = 8; pin <= 12; ⟦pin++⟧) {
    digitalWrite(pin, HIGH);
    delay(90);
    digitalWrite(pin, LOW);
  }
  for (int pin = ⟦11⟧; pin ⟦>=⟧ 9; ⟦pin--⟧) {
    digitalWrite(pin, HIGH);
    delay(90);
    digitalWrite(pin, LOW);
  }
}`,wahl:['pin--','>=','pin++','11'],danach:'Stark! Das Licht wandert hin und her.'},
 ]},
{id:'drehregler',titel:'Der Drehregler',kurz:'Werte einlesen und dimmen',gruppe:'Das Board reagiert',start:mit(LED1,K('k9','D9','a10','gelb')),
 kannst:['Du misst eine Spannung mit analogRead','Du dimmst eine LED mit analogWrite','Du rechnest Werte mit map um'],
 schritte:[
  {art:'info',titel:'Mehr als an und aus',text:'Ein <b>Drehregler</b> teilt die Spannung. Je nach Stellung kommen am mittleren Bein 0 bis 5 Volt heraus.'},
  {art:'stecke',titel:'Drehregler anschließen',teile:[{...POTI,sag:'Die drei Beine kommen in die Spalten 19, 20 und 21.'},{...K('pg','a19','-19','schwarz'),sag:'Linkes Bein zur Minus-Schiene.'},{...K('pp','a21','+21','rot'),sag:'Rechtes Bein zur Plus-Schiene.'}],rest:[K('p5','5V','+15','rot')]},
  {art:'stecke',titel:'Der Messpunkt',teile:[{...K('pa','A0','a20','blau'),sag:'Das mittlere Bein geht zu A0. Die Plus-Schiene hängt schon an 5V.'}]},
  {art:'code',titel:'Dreh mal',text:'<b>analogRead</b> misst 0 bis 1023, <b>analogWrite</b> kennt 0 bis 255. <b>map</b> rechnet um. Spiele ab und dreh am Regler.',code:DIMM,fertig:'dreh',werte:true},
  {art:'frage',titel:'Der Regler steht genau in der Mitte. Was misst analogRead?',text:'Der Bereich geht von 0 bis 1023.',blick:'schaltung',antworten:[['ungefähr 512','Richtig, das ist die Hälfte. Am Pin liegen dann 2,5 Volt.',true],['2,5','Das sind die Volt. analogRead liefert aber eine Zahl bis 1023.'],['127','Das wäre die Hälfte von 255, also bei analogWrite.']]},
  {art:'info',titel:'So geht Dimmen',text:'Der Pin schaltet blitzschnell an und aus. Je länger er jeweils an ist, desto heller wirkt die LED. Das können nur die Pins mit dem Zeichen <b>~</b>: 3, 5, 6, 9, 10 und 11.',zeig:{pins:['D3','D5','D6','D9','D10','D11']}},
  {art:'aufgabe',titel:'Umgedreht',text:'Links soll die LED jetzt <b>hell</b> sein und rechts dunkel. Ändere die letzten beiden Zahlen bei <b>map</b>.',code:DIMM,wichtig:[/map\(wert, 0, \d+, (\d+)/g,/map\(wert, 0, \d+, \d+, (\d+)/g],
   pruefe(c){const p=probe(DIMMTEILE,c,400,[[200,{p:1}]],{p:0});if(p.fehler)return p.fehler;const a=hellBei(p.led.led,180),b=hellBei(p.led.led,390);return a>.8&&b<.1||(a<.1&&b>.8?'Noch ist es wie vorher. Vertausche 0 und 255.':'Fast. Links soll sie ganz hell sein und rechts ganz aus.')},
   danach:'Richtig. map kann auch rückwärts umrechnen.'},
 ]},
{id:'monitor',titel:'Der serielle Monitor',kurz:'Werte anzeigen, Fehler finden',gruppe:'Das Board reagiert',start:DIMMTEILE,
 kannst:['Dein Board schreibt dir Nachrichten','Du siehst Messwerte live','Du findest und behebst Tippfehler im Programm'],
 schritte:[
  {art:'info',titel:'Das Board kann schreiben',text:'Über das USB-Kabel schickt es dir Text. Am Computer landet er im <b>seriellen Monitor</b>. So siehst du, was dein Programm gerade denkt.'},
  {art:'code',titel:'Messwerte ansehen',text:'<b>Serial.begin</b> öffnet die Verbindung, <b>Serial.println</b> schreibt eine Zeile. Spiele ab und dreh am Regler.',code:MONITOR,fertig:'text',monitor:true},
  {art:'luecke',titel:'Schöner schreiben',text:'<b>print</b> bleibt in der Zeile, <b>println</b> springt danach in die nächste. Es soll „Wert: 512“ dastehen.',code:`void setup() {
  Serial.⟦begin⟧(9600);
}

void loop() {
  int wert = analogRead(A0);
  Serial.⟦print⟧("Wert: ");
  Serial.⟦println⟧(wert);
  delay(300);
}`,wahl:['println','begin','print'],monitor:true,danach:'Perfekt, so versteht man die Zahlen auch morgen noch.'},
  {art:'info',titel:'Fehler gehören dazu',text:'Jeder vertippt sich, auch Profis. Das Programm sagt dir, in welcher Zeile etwas nicht stimmt. Die häufigsten: ein fehlender <b>Strichpunkt</b> und <b>groß und klein</b> verwechselt.',blick:'schaltung'},
  {art:'aufgabe',titel:'Zwei Fehler finden',text:'Hier stecken zwei Fehler drin. Spiele ab, lies die Meldung und behebe sie.',monitor:true,code:`void setup() {
  Serial.begin(9600)
}

void loop() {
  int wert = analogread(A0);
  Serial.println(wert);
  delay(300);
}`,
   pruefe(c){const p=probe(DIMMTEILE,c,1500);if(p.fehler)return p.fehler;return p.text.split('\n').length>3||'Es kommt noch kein Text an.'},
   danach:'Beide gefunden. Genau so suchst du später auch am echten Board.'},
 ]},

{id:'ampel',titel:'Ampel',kurz:'Mit Taste für Fußgänger',gruppe:'Projekte',symbol:'ampel',start:[],
 kannst:['Du steuerst einen Ablauf mit mehreren Phasen','Du wartest mit while auf einen Tastendruck'],
 schritte:[
  {art:'info',titel:'Dein erstes Projekt',text:'Du baust eine Ampel für Autos. Sie steht auf Grün, bis jemand die blaue Taste drückt. Dann wird sie rot und schaltet wieder zurück.'},
  {art:'stecke',titel:'Die rote LED',teile:[AMPELTEILE[0],AMPELTEILE[1],AMPELTEILE[2]].map((t,i)=>({...t,sag:['Rot kommt ganz nach links, das lange Bein in Spalte 5.','Vom kurzen Bein zur Minus-Schiene.','Von Pin 12 zum langen Bein.'][i]})),rest:AMPELTEILE.slice(3)},
  {art:'luecke',titel:'Der Ablauf',text:'Gelb heißt: gleich wird es rot. Welche LED geht wann an? Rot ist Pin 12, Gelb 11, Grün 10.',code:`void setup() {
  pinMode(12, OUTPUT);
  pinMode(11, OUTPUT);
  pinMode(10, OUTPUT);
}

void loop() {
  digitalWrite(⟦10⟧, HIGH);
  delay(2000);
  digitalWrite(10, LOW);

  digitalWrite(⟦11⟧, HIGH);
  delay(800);
  digitalWrite(11, LOW);

  digitalWrite(⟦12⟧, HIGH);
  delay(2000);
  digitalWrite(12, LOW);
}`,wahl:['11','12','10'],danach:'Die Ampel läuft: Grün, Gelb, Rot.'},
  {art:'code',titel:'Warten auf die Taste',text:'<b>while</b> wiederholt, solange die Taste nicht gedrückt ist. So bleibt es Grün. Spiele ab und <b>drücke die blaue Taste</b>.',fertig:'druck',code:`int rot = 12;
int gelb = 11;
int gruen = 10;
int taste = 2;

void setup() {
  pinMode(rot, OUTPUT);
  pinMode(gelb, OUTPUT);
  pinMode(gruen, OUTPUT);
  pinMode(taste, INPUT_PULLUP);
}

void loop() {
  digitalWrite(gruen, HIGH);
  while (digitalRead(taste) == HIGH) {
    delay(10);
  }
  digitalWrite(gruen, LOW);

  digitalWrite(gelb, HIGH);
  delay(800);
  digitalWrite(gelb, LOW);

  digitalWrite(rot, HIGH);
  delay(3000);
  digitalWrite(rot, LOW);
}`},
  {art:'aufgabe',titel:'Mehr Zeit zum Gehen',text:'Drei Sekunden sind knapp. Lass die Ampel <b>mindestens 5 Sekunden</b> rot sein.',wichtig:[/\(rot, HIGH\);\s*delay\((\d+)/g],
   pruefe(c){const p=probe(AMPELTEILE,c,14000,[[500,{t:1}],[700,{t:0}]]);if(p.fehler)return p.fehler;const a=abschnitte(p.led.l12).find(x=>x.an);return !a?'Rot geht gerade nicht wieder aus oder gar nicht an.':a.ms>=4950||'Rot ist noch zu kurz an. 5 Sekunden sind 5000.'},
   danach:'Fertig, da kommt jeder sicher rüber. Im freien Basteln kannst du die Ampel weiter ausbauen.'},
 ]},
{id:'blinker',titel:'Blinker',kurz:'Links, rechts und Warnblinker',gruppe:'Projekte',symbol:'blinker',start:[],
 kannst:['Du fragst zwei Taster gleichzeitig ab','Du baust Komfortblinken mit einer Schleife'],
 schritte:[
  {art:'info',titel:'Wie im Auto',text:'Zwei gelbe LEDs, zwei Taster. Links gedrückt blinkt links, rechts blinkt rechts. Beide zusammen ergeben den Warnblinker.'},
  {art:'stecke',titel:'Der linke Taster',teile:[{...TA('tl',9,'gelb'),sag:'Er sitzt über der Rille.'},{...K('t3','D3','a11','blau'),sag:'Rechte Seite zu Pin 3.'}],rest:BLINKERTEILE.filter(t=>!['tl','t3'].includes(t.id))},
  {art:'code',titel:'Beide Seiten',text:'<b>bool</b> merkt sich nur Ja oder Nein. Spiele ab und schalte die Taster ein.',fertig:'druck',rasten:true,code:`void setup() {
  pinMode(12, OUTPUT);
  pinMode(8, OUTPUT);
  pinMode(3, INPUT_PULLUP);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  bool links = digitalRead(3) == LOW;
  bool rechts = digitalRead(2) == LOW;

  if (links) {
    digitalWrite(12, HIGH);
  }
  if (rechts) {
    digitalWrite(8, HIGH);
  }
  delay(350);
  digitalWrite(12, LOW);
  digitalWrite(8, LOW);
  delay(350);
}`},
  {art:'luecke',titel:'Komfortblinken',text:'Einmal kurz antippen, dreimal blinken. Dafür zählt eine Schleife bis drei.',code:`void setup() {
  pinMode(12, OUTPUT);
  pinMode(3, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(3) == ⟦LOW⟧) {
    for (int i = 0; i < ⟦3⟧; i++) {
      digitalWrite(12, HIGH);
      delay(350);
      digitalWrite(12, ⟦LOW⟧);
      delay(350);
    }
  }
}`,wahl:['3','LOW','LOW'],danach:'Genau so macht es dein Auto. Probier es aus: abspielen und kurz antippen.'},
  {art:'aufgabe',titel:'Lieber fünfmal',text:'Manche Autos blinken öfter. Lass es <b>fünfmal</b> blinken.',wichtig:[/i < (\d+)/g],
   pruefe(c){const p=probe(BLINKERTEILE,c,7000,[[200,{tl:1}],[400,{tl:0}]]);if(p.fehler)return p.fehler;const n=abschnitte(p.led.l12).filter(x=>x.an).length;return n===5||`Gerade blinkt es ${n} Mal.`},
   danach:'Fünfmal, passt. Der rechte Blinker geht genauso, probier das im freien Basteln.'},
 ]},
{id:'einparkhilfe',titel:'Einparkhilfe',kurz:'Abstand messen und piepen',gruppe:'Projekte',symbol:'park',start:[],
 kannst:['Du misst Entfernungen mit Ultraschall','Du schreibst eine eigene Funktion','Du steuerst einen Summer'],
 schritte:[
  {art:'info',titel:'Hören mit Ultraschall',text:'Der Sensor schickt einen Ton los, den du nicht hörst, und wartet auf das Echo. Je länger es dauert, desto weiter weg ist das Hindernis.'},
  {art:'stecke',titel:'Sensor und Summer',teile:[{...PARKTEILE[0],sag:'Der Sensor hat vier Beine: Strom, Trig, Echo und Masse.'},{...PARKTEILE[1],sag:'Der Summer piept später. Plus kommt nach links.'}]},
  {art:'stecke',titel:'Die Signale',teile:[{...PARKTEILE[6],sag:'Trig an Pin 10: Damit startest du die Messung.'},{...PARKTEILE[7],sag:'Echo an Pin 9: Hier kommt die Antwort an.'}],rest:PARKTEILE.filter((_,i)=>[2,3,4,5,8,9].includes(i))},
  {art:'code',titel:'Entfernung messen',text:'<b>messen()</b> ist deine eigene Funktion. Sie gibt mit <b>return</b> die Zentimeter zurück. Spiele ab und verschiebe das Hindernis.',fertig:'text',monitor:true,code:`int messen() {
  digitalWrite(10, HIGH);
  delayMicroseconds(10);
  digitalWrite(10, LOW);
  return pulseIn(9, HIGH) / 58;
}

void setup() {
  pinMode(10, OUTPUT);
  pinMode(9, INPUT);
  Serial.begin(9600);
}

void loop() {
  int cm = messen();
  Serial.println(cm);
  delay(200);
}`},
  {art:'luecke',titel:'Jetzt piept es',text:'Ganz nah: Dauerton. Näher als 100 cm: piepen, je näher, desto schneller. Sonst: Ruhe.',code:`int messen() {
  digitalWrite(10, HIGH);
  delayMicroseconds(10);
  digitalWrite(10, LOW);
  return pulseIn(9, HIGH) / 58;
}

void setup() {
  pinMode(10, OUTPUT);
  pinMode(9, INPUT);
}

void loop() {
  int cm = ⟦messen()⟧;
  if (cm < 15) {
    tone(6, 1000);
  } else if (cm < ⟦100⟧) {
    tone(6, 1000);
    delay(60);
    noTone(6);
    delay(⟦cm * 6⟧);
  } else {
    ⟦noTone(6)⟧;
  }
  delay(30);
}`,wahl:['noTone(6)','100','cm * 6','messen()'],danach:'Fertig ist die Einparkhilfe! Spiele ab und fahr mit dem Regler rückwärts an die Wand.'},
 ]},
];
