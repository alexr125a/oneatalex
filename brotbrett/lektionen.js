/* Inhalte von Alex’ Brotbrett: Lektionen und Projekte. Neue Lektion = ein Eintrag in LEKTIONEN.
   lektion = {id, titel, kurz, gruppe, start:[Teile, die schon stecken], schritte:[…], kannst:[Zusammenfassung]}
   Arten von Schritten (art):
     info     lesen und schauen
     tipp     etwas auf dem Bild antippen: ziel = Fläche (USB, CHIP …) oder Liste von Orten
     frage    antworten:[[Text, Erklärung, richtig?], …]
     stecke   teile:[{…Teil, sag}] nacheinander stecken, weg:[ids] vorher abbauen, rest:[Teile, die von selbst dazukommen]
     versuch  Knopf, der etwas vorführt: knopf, teile (Schaltung danach), danach (Text)
     code     Programm laufen lassen: fertig = 'zeilen' (6 Zeilen oder Abspielen), 'druck' (Taster, Bewegungsmelder), 'dreh' (Regler oder Joystick), 'text' (Monitor), 'ende' (einzelne Befehle sind durch),
              am ESP32 auch 'ip' (Adresse im Monitor), 'seite' (Handy hat eine Seite bekommen), 'schalten' (/an aufgerufen), 'mehrmals' (Regler bewegt und Seite öfter geladen)
     zerlege  Programmstück verstehen: zeile = der Code, teile:[{s:'Stück'} oder {z:[von,bis]}, t:Erklärung, wort:Übersetzung] der Reihe nach
     finde    richtige Zeile antippen: zeile = der Code, zeilen:[Nummern], richtig = Code danach, block:[von,bis], daneben / falsch:{nr:Text}
     kette    glieder:[{n:Name, zeig}] leuchten nacheinander auf
     entdecke mehrere Dinge der Reihe nach antippen, auf dem Bild oder als Knopf darunter: glieder:[{n:Name, t:Erklärung, f:[Flächen am Board]}]
              ide:true = statt der Knöpfe ein gezeichnetes Programmfenster, die Glieder haben dann m = Teil darin (siehe IDE in app.js)
     messen   pin = zeigt live HIGH oder LOW, ganz ohne eigenes Programm
     luecke   Programm mit Lücken ⟦richtig⟧, wahl:[Bausteine zur Auswahl]
     aufgabe  Programm ändern, pruefe(code) → true oder ein Hinweis. wichtig = Muster, deren Klammer (am Ende) grün und antippbar ist; ab = erst ab dieser Stelle
   Dazu bei allen: titel, text, blick ('alles', 'schaltung' oder Kasten), zeig (siehe Brett.zeig), strom:true = Board hat Strom, laeuft = Programm, das bei info unsichtbar läuft.
   kurz = 'pinMode(13,OUTPUT);' → der Code besteht nur aus einzelnen Befehlen ohne setup und loop, das hier läuft unsichtbar davor.
   zweige:[[von,bis],[von,bis]] = Zeilen, die bei gedrücktem / losgelassenem Taster aufleuchten.
   Regel für neue Lektionen: höchstens EINE neue Sache pro Schritt, erst einzeln zeigen, dann im ganzen Programm.
   Beim Programmieren gilt ein Programm so lange weiter, bis ein Schritt ein neues mitbringt.
   Lektionen für den ESP32 stehen in lektionen-esp.js. Dort gibt es zusätzlich board:'esp', handy (gespieltes Handy neben dem Brett),
     foto = Bildschirmfoto statt der Knöpfe bei entdecke (Glieder mit r:[x,y,breite,höhe] in Prozent) und die Art klick (auf dem Foto den richtigen Knopf treffen). */
const K=(id,a,b,farbe,bieg)=>({id,t:'kabel',p:[a,b],farbe,...(bieg&&{bieg})}),L=(id,c,farbe='rot',r='e')=>({id,t:'led',p:[r+c,r+(c-1)],farbe}),R=(id,a,b,ohm=220)=>({id,t:'widerstand',p:[a,b],ohm});
const TA=(id,c,farbe='rot')=>({id,t:'taster',p:['e'+c,'f'+c,'e'+(c+2),'f'+(c+2)],farbe});
const LED1=[L('led',10),R('r','b9','-9'),K('gnd','GND1','-8','schwarz')],P13=K('k13','D13','a10','gelb');
const P5=K('p5','5V','+17','rot');   // läuft durch die Lücke zwischen Pin 8 und Pin 7
const mit=(l,...x)=>[...l,...x],AN13='pinMode(13,OUTPUT);';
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
const GANZOBEN=`int led = 13;

void setup() {
  pinMode(led, OUTPUT);
}

void loop() {
  digitalWrite(led, HIGH);
}`;
const EIGENER=`void blinken() {
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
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
const NURWENN=`void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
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
const MESSEN=`void setup() {
}

void loop() {
  int wert = analogRead(A0);
  delay(20);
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
const POTI={id:'p',t:'poti',p:['e19','e20','e21']},DREH=[POTI,K('pg','a19','-19','schwarz',-6.7),P5,K('pp','a21','+21','rot'),K('pa','A0','a20','blau')];
const DIMMTEILE=mit(LED1,K('k9','D9','a10','gelb'),...DREH);
const AMPELTEILE=[...[[5,'rot',12],[8,'gelb',11],[11,'gruen',10]].flatMap(([c,f,p])=>[L('l'+p,c,f),R('r'+p,'b'+(c-1),'-'+(c-1)),K('k'+p,'D'+p,'a'+c,{rot:'orange',gelb:'gelb',gruen:'gruen'}[f])]),K('gnd','GND1','-5','schwarz'),TA('t',19,'blau'),K('tg','a19','-19','schwarz'),K('t2','D2','a21','blau')];
const BLINKERTEILE=[...[[5,12],[17,8]].flatMap(([c,p])=>[L('l'+p,c,'gelb'),R('r'+p,'b'+(c-1),'-'+(c-1)),K('k'+p,'D'+p,'a'+c,'gelb')]),K('gnd','GND1','-5','schwarz'),TA('tl',9,'gelb'),TA('tr',21,'gelb'),K('t3','D10','a11','blau',8),K('t2','D2','a23','gruen'),K('tlg','b9','-10','schwarz'),K('trg','b21','-21','schwarz')];
const PARKTEILE=[{id:'s',t:'abstand',p:['e6','e7','e8','e9']},{id:'b',t:'summer',p:['e19','e21']},K('gnd','GND1','-5','schwarz'),K('v5','5V','+17','rot'),K('sv','a6','+5','rot',-6.7),K('sg','a9','-10','schwarz'),K('st','D10','a7','gelb',-24),K('se','D9','a8','gruen'),K('b6','D6','a19','orange'),K('bg','a21','-21','schwarz')];

/* Sensoren und Bewegung */
const RGB={id:'rgb',t:'rgb',p:['e12','e13','e14','e15']},RGBTEILE=[RGB,K('rg','a13','-13','schwarz'),R('rr','b12','b9'),K('k11','D11','a9','rot'),R('rgr','b14','b17'),K('k10','D10','a17','gruen'),R('rb','c15','c20'),K('k9','D9','a20','blau'),K('gnd','GND1','-6','schwarz')];
const FARBE3='pinMode(11,OUTPUT);pinMode(10,OUTPUT);pinMode(9,OUTPUT);';
const LICHTTEILE=[{id:'ldr',t:'ldr',p:['e18','e20']},R('rm','b20','-23',10000),K('la','A0','a20','blau'),K('l5','a18','+18','rot'),P5];
const WARMTEILE=[{id:'ntc',t:'ntc',p:['e18','e20']},...LICHTTEILE.slice(1)],LED9=mit(LED1,K('k9','D9','a10','gelb')),NACHT=mit(LED9,...LICHTTEILE),HEISS=mit(LED1,P13,...WARMTEILE);
const STICK={id:'j',t:'joystick',p:['e12','e13','e14','e15','e16']},STICKTEILE=[L('ll',5,'gelb'),R('rl','b4','-4'),K('k11','D11','a5','gelb'),L('lr',23,'gruen'),R('rr','b22','-22'),K('k3','D3','a23','gruen'),K('gnd','GND1','-5','schwarz'),STICK,K('jg','a12','-11','schwarz',-6.7),K('j5','a13','+13','rot',-6.7),K('jx','A0','a14','blau'),K('jy','A1','a15','lila'),K('js','D7','a16','orange'),K('p5','5V','+12','rot',24)];
const MELDER={id:'m',t:'pir',p:['e17','e18','e19']},MELDERTEILE=mit(LED1,P13,MELDER,K('m5','a17','+16','rot',-6.7),K('mo','D2','a18','blau'),K('mg','a19','-20','schwarz'),P5);
const SERVO={id:'s',t:'servo',p:['e7','e8','e9']},SERVOTEILE=[SERVO,K('sg','a7','-7','schwarz',-6.7),K('s5','a8','+8','rot',-6.7),K('ss','D9','a9','orange'),K('gnd','GND1','-9','schwarz'),P5],LENKTEILE=mit(SERVOTEILE,...DREH.filter(t=>t.id!=='p5'));
const NACHTLICHT=`void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int wert = analogRead(A0);
  if (wert < 400) {
    digitalWrite(9, HIGH);
  } else {
    digitalWrite(9, LOW);
  }
  delay(50);
}`;
const FLURLICHT=`void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT);
}

void loop() {
  if (digitalRead(2) == HIGH) {
    digitalWrite(13, HIGH);
    delay(100);
  } else {
    digitalWrite(13, LOW);
  }
}`;
const WARNUNG=`void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  int wert = analogRead(A0);
  int grad = map(wert, 240, 760, 0, 50);
  if (grad > 35) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
  delay(100);
}`;
const HINHER=`#include <Servo.h>
Servo motor;

void setup() {
  motor.attach(9);
}

void loop() {
  motor.write(0);
  delay(1000);
  motor.write(180);
  delay(1000);
}`;

/* Starterkit: Schaltungen wie im Heft (gleiche Pins), Texte und Programme sind eigene */
const GND=K('gnd','GND1','-8','schwarz'),SUMMER={id:'b',t:'summer',p:['e13','e15']},PIEPTEILE=[SUMMER,K('bp','D12','a13','orange'),K('bg','a15','-15','schwarz'),GND],TONTEILE=[SUMMER,K('bp','D8','a13','orange'),K('bg','a15','-15','schwarz'),GND];
const ZWEI=`void setup() {
  pinMode(5, OUTPUT);
  pinMode(9, INPUT_PULLUP);
  pinMode(8, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(9) == LOW) {
    digitalWrite(5, HIGH);
  }
  if (digitalRead(8) == LOW) {
    digitalWrite(5, LOW);
  }
}`;
/* Die Seite „Starterkit nachbauen“: [Nummer im Heft, Name, Kurztext, Lektion]. Neue Etappe = Zeile hier ergänzen und aus SPAETER nehmen */
const STARTERKIT=[[1,'Programm und Verbindung','IDE kennenlernen','ide'],[2,'Blinken','Die erste Schaltung per Programm','blinken'],[3,'LED','Mit Widerstand am Steckbrett','led'],[4,'RGB-LED','Farben mischen','rgb'],[5,'Zwei Taster','Einer schaltet ein, einer aus','zweitaster'],[6,'Aktiver Summer','Piept von allein','summer'],[7,'Passiver Summer','Spielt eine Melodie','melodie'],[9,'Servo','Auf den Winkel genau drehen','servo'],[10,'Ultraschall','Abstand messen','einparkhilfe'],[13,'Joystick','Zwei Richtungen und ein Knopf','joystick'],[17,'Bewegungsmelder','Licht geht von allein an','bewegung'],[23,'Temperaturfühler','Ein Thermometer bauen','thermometer'],[25,'Serieller Monitor','Werte am Computer lesen','monitor'],[26,'Lichtsensor','Ein Nachtlicht bauen','licht']];
const SPAETER=['LCD-Anzeige','LED-Matrix','Feuchtesensor','Gleichstrommotor','Relais','Fernbedienung','Tastenfeld'];

const LEKTIONEN=[
{id:'arduino',titel:'Was ist Arduino?',kurz:'Worum es überhaupt geht',gruppe:'Das Board kennenlernen',start:TASTERTEILE,
 kannst:['Du weißt, was ein Arduino ist','Du weißt, wie jedes Projekt arbeitet','Du kennst den Unterschied zu einem normalen Computer'],
 schritte:[
  {art:'info',titel:'Ein kleiner Computer',text:'Ein Arduino ist ein kleiner Computer auf einer Platine. Bildschirm und Tastatur hat er nicht. Dafür kann er Lampen, Motoren und Sensoren <b>direkt ansteuern</b>.',strom:true,blick:'alles'},
  {art:'info',titel:'Probier es aus',text:'Hier läuft schon ein Programm. Halte den <b>Taster</b> unter dem Bild gedrückt und schau auf die LED.',laeuft:TASTER},
  {art:'kette',titel:'So arbeitet jedes Projekt',text:'Etwas kommt herein, das Programm entscheidet, etwas geht hinaus. Das ist bei jedem Projekt gleich.',danach:'Der Taster kommt herein, die LED geht hinaus. Statt des Tasters kann es auch ein Lichtsensor sein, statt der LED ein Motor.',glieder:[
    {n:'Eingang',zeig:{teile:['t']}},{n:'Programm',zeig:{flaeche:['CHIP']}},{n:'Ausgang',zeig:{teile:['led']}}]},
  {art:'entdecke',titel:'Ein Name, drei Dinge',text:'Mit „Arduino“ kann Verschiedenes gemeint sein. Tippe alle drei an.',strom:true,glieder:[
    {n:'Das Board',t:'Die Platine mit den Steckplätzen. Unseres heißt <b>Uno</b> und ist das bekannteste für den Einstieg.',f:['BOARD']},
    {n:'Das Programm',t:'Am Computer schreibst du mit der <b>Arduino IDE</b> und schickst alles auf das Board.'},
    {n:'Die Sprache',t:'Die Befehle, die das Board versteht. Dahinter steckt die Sprache <b>C++</b>.'}]},
  {art:'frage',titel:'Was ist anders als bei deinem Computer?',text:'Überlege, was so ein Board macht, sobald es Strom bekommt.',strom:true,antworten:[['Es braucht Internet','Nein, es arbeitet ganz für sich allein.'],['Es führt nur ein einziges Programm aus','Richtig. Das startet sofort, wenn Strom da ist, und läuft, bis du ihn wegnimmst.',true],['Es kann nichts speichern','Doch, dein Programm bleibt gespeichert, auch ohne Strom.']]},
  {art:'info',titel:'Woher kommt es?',text:'Arduino entstand 2005 in Italien, damit Studierende <b>ohne Vorwissen</b> etwas bauen können. Die Baupläne sind offen. Deshalb gibt es viele Nachbauten, die genauso funktionieren.',strom:true},
  {art:'entdecke',titel:'Der Uno und seine Verwandten',text:'Es gibt viele Boards. Tippe diese drei an.',strom:true,glieder:[
    {n:'Uno',t:'Unser Board. Groß genug zum bequemen Stecken und in den meisten Anleitungen zu Hause.',f:['BOARD']},
    {n:'Nano',t:'Kann fast das Gleiche, ist aber nur so groß wie ein Finger. Gut, wenn wenig Platz ist.'},
    {n:'Mega',t:'Größer und mit 54 digitalen Pins. Für Projekte mit sehr vielen Teilen.'}]},
 ]},
{id:'board',titel:'Das Board',kurz:'Jedes Teil und wofür es da ist',gruppe:'Das Board kennenlernen',start:[],
 kannst:['Du kennst die Teile auf dem Board','Du weißt, welcher Pin was kann','Du weißt, wofür 5V und GND da sind'],
 schritte:[
  {art:'tipp',titel:'Wo kommt der Strom rein?',text:'Tippe auf den <b>USB-Anschluss</b>, den silbernen Kasten links.',ziel:'USB',strom:true,danach:'Genau. Über das USB-Kabel kommen Strom und dein Programm auf das Board.'},
  {art:'entdecke',titel:'Strom geht auch anders',text:'Ohne Computer nimmst du die runde Buchse. Tippe beide Teile an.',strom:true,blick:'BOARD',glieder:[
    {n:'Strombuchse',t:'Hier passt ein Netzteil hinein, am besten mit <b>7 bis 12 Volt</b>.',f:['BUCHSE']},
    {n:'Spannungsregler',t:'Er macht aus der höheren Spannung saubere <b>5 Volt</b>. Dabei wird er warm.',f:['REGLER']}]},
  {art:'tipp',titel:'Das Gehirn',text:'Tippe auf den <b>schwarzen Chip</b> mit den vielen Beinchen.',ziel:'CHIP',strom:true,danach:'Hier läuft dein Programm. So ein Chip heißt <b>Mikrocontroller</b>. Er merkt sich das Programm auch ohne Strom.'},
  {art:'entdecke',titel:'Rund um den Chip',text:'Drei Teile helfen ihm bei der Arbeit. Tippe sie an.',strom:true,blick:'BOARD',glieder:[
    {n:'Taktgeber',t:'Er gibt das Tempo vor: <b>16 Millionen</b> Takte pro Sekunde.',f:['TAKT']},
    {n:'USB-Chip',t:'Er übersetzt zwischen dem USB-Kabel und dem großen Chip.',f:['USBCHIP']},
    {n:'Reset-Taste',t:'Startet dein Programm <b>von vorne</b>. Gelöscht wird dabei nichts.',f:['TASTE']}]},
  {art:'entdecke',titel:'Die Lämpchen',text:'Das Board zeigt dir, was los ist. Tippe die Lämpchen an.',strom:true,blick:'BOARD',glieder:[
    {n:'ON',t:'Leuchtet, sobald das Board Strom hat.',f:['LEDON']},
    {n:'L',t:'Diese Lampe hängt an <b>Pin 13</b>. Dein Programm kann sie an- und ausschalten.',f:['LEDL']},
    {n:'TX und RX',t:'Flackern, wenn das Board mit dem Computer spricht, zum Beispiel beim Hochladen.',f:['LEDTX']}]},
  {art:'entdecke',titel:'Die digitalen Pins',text:'In die obere Leiste steckst du Kabel. Digital heißt: <b>an oder aus</b>, nichts dazwischen.',strom:true,blick:'BOARD',glieder:[
    {n:'Pins 2 bis 13',t:'Hier schließt du LEDs, Taster und vieles mehr an. Jeder Pin kann schalten <b>oder</b> zuhören.',f:['P213']},
    {n:'Pins 0 und 1',t:'Darüber spricht das Board mit dem Computer. Lass sie am besten frei.',f:['P01']}]},
  {art:'tipp',titel:'Die kleine Schlange',text:'Vor manchen Zahlen steht ein <b>~</b>. Tippe auf einen dieser Pins.',ziel:['D3','D5','D6','D9','D10','D11'],strom:true,blick:'DIGITAL',danach:'Genau. Diese sechs Pins können auch <b>dimmen</b>. Dazu schalten sie blitzschnell an und aus, das heißt PWM.'},
  {art:'tipp',titel:'Die analogen Pins',text:'Analog heißt: auch alles dazwischen. Diese Pins <b>messen</b>, wie viel Spannung ankommt. Tippe auf einen von <b>A0 bis A5</b>.',ziel:['A0','A1','A2','A3','A4','A5'],strom:true,blick:[106,UY+UH-34,150,31],danach:'Richtig. Hier kommen Drehregler und viele Sensoren hin. Heraus kommt eine Zahl von 0 bis 1023.'},
  {art:'entdecke',titel:'Strom für deine Teile',text:'Unten links gibt das Board Strom ab. Tippe die drei Pins an.',strom:true,blick:'BOARD',glieder:[
    {n:'5V',t:'Die Spannung für die meisten Bauteile. Sie ist <b>immer an</b>, egal was dein Programm macht.',f:['P5V']},
    {n:'3.3V',t:'Für empfindliche Teile, die keine 5 Volt vertragen.',f:['P33']},
    {n:'VIN',t:'Hier liegt die Spannung vom Netzteil an, noch vor dem Regler.',f:['PVIN']}]},
  {art:'tipp',titel:'Der Rückweg',text:'Strom fließt immer im Kreis. Der Rückweg heißt <b>GND</b>, kurz für Ground, auf Deutsch Masse. Tippe auf einen der drei GND-Pins.',ziel:['GND1','GND2','GND3'],strom:true,blick:[86,UY+3,110,UH-6],danach:'Richtig. Alle drei sind miteinander verbunden, du kannst jeden nehmen.'},
  {art:'entdecke',titel:'Und der Rest?',text:'Diese Anschlüsse brauchst du am Anfang nicht. Tippe sie kurz an, dann hast du alles gesehen.',strom:true,blick:'BOARD',glieder:[
    {n:'SDA, SCL',t:'Zwei Leitungen für Anzeigen und Sensoren, die ganze Nachrichten schicken.',f:['PSDA']},
    {n:'AREF, IOREF',t:'Sagen anderen Teilen, mit welcher Spannung hier gearbeitet wird.',f:['PAREF','PIOREF']},
    {n:'RESET',t:'Macht dasselbe wie die Reset-Taste, nur über ein Kabel.',f:['PRESET']},
    {n:'ICSP',t:'Sechs Stifte, über die man den Chip mit einem Spezialgerät direkt beschreibt.',f:['ICSP']}]},
  {art:'frage',titel:'Du willst eine LED dimmen. Welcher Pin geht?',text:'Schau noch einmal auf die Beschriftung.',strom:true,blick:'BOARD',antworten:[['Pin 13','Der kann nur an oder aus.'],['Pin 9','Richtig, vor der 9 steht ein ~.',true],['5V','Dort kommt immer die volle Spannung heraus.']],zeig2:{pins:['D3','D5','D6','D9','D10','D11']}},
 ]},
{id:'steckbrett',titel:'Das Steckbrett',kurz:'Welche Löcher verbunden sind',gruppe:'Das Board kennenlernen',start:[],
 kannst:['Du weißt, welche Löcher zusammenhängen','Du weißt, wofür die Rille da ist','Du bringst Strom vom Board auf das Steckbrett'],
 schritte:[
  {art:'info',titel:'Stecken statt löten',text:'Hier steckst du Bauteile einfach ein. Die <b>fünf Löcher einer Spalte</b> sind innen verbunden.',strom:true,zeig:{streifen:['a10','a16']},blick:[0,0,270,156]},
  {art:'info',titel:'Die Rille trennt',text:'Oben und unten haben <b>nichts miteinander zu tun</b>. So passen Teile mit Beinen auf beiden Seiten darüber, zum Beispiel ein Taster.',strom:true,zeig:{streifen:['a10','j10']},blick:[0,0,270,156]},
  {art:'frage',titel:'Welche beiden Löcher sind verbunden?',text:'Schau auf die Buchstaben am Rand und die Zahlen.',strom:true,blick:[40,60,130,70],antworten:[['a10 und a11','Das sind zwei verschiedene Spalten, die haben nichts miteinander zu tun.'],['a10 und e10','Richtig: gleiche Spalte, gleiche Seite der Rille.',true],['e10 und f10','Dazwischen liegt die Rille, sie trennt die beiden.']],zeig2:{streifen:['a10']}},
  {art:'info',titel:'Plus und Minus',text:'Ganz unten laufen zwei lange Schienen, von links nach rechts durchverbunden. So bekommst du Strom <b class="plus">+</b> und Masse <b class="minus">−</b> an jede Stelle.',strom:true,zeig:{streifen:['+1','-1']},blick:[0,0,270,156]},
  {art:'stecke',titel:'Strom aufs Brett',teile:[{...K('gnd','GND1','-8','schwarz'),sag:'Von GND zur Minus-Schiene. Dafür nimmt man gern Schwarz.'},{...P5,sag:'Von 5V zur Plus-Schiene. Dafür nimmt man gern Rot.'}],strom:true},
  {art:'frage',titel:'Wo bekommst du jetzt 5 Volt?',text:'Das rote Kabel steckt in einem Loch der Plus-Schiene.',strom:true,blick:[0,0,270,156],antworten:[['In allen Löchern der Plus-Schiene','Richtig, sie ist komplett durchverbunden.',true],['Nur direkt neben dem Kabel','Nein, die Schiene ist von links nach rechts verbunden.'],['Auf dem ganzen Steckbrett','Nein, die Spalten darüber hängen nicht an der Schiene.']],zeig2:{streifen:['+1']}},
 ]},
{id:'led',titel:'Die erste LED',kurz:'Stromkreis und Widerstand',gruppe:'Das Board kennenlernen',start:[],
 kannst:['Du baust einen geschlossenen Stromkreis','Du weißt, wie herum eine LED gehört','Du weißt, warum sie einen Widerstand braucht'],
 schritte:[
  {art:'info',titel:'Eine LED ist eine Diode',text:'LED heißt <b>Leuchtdiode</b>. Eine Diode lässt Strom nur in <b>eine Richtung</b> durch: beim langen Bein (Plus) hinein, beim kurzen (Minus) heraus.'},
  {art:'stecke',titel:'LED einstecken',teile:[{...L('led',10),sag:'Das lange Bein kommt in Spalte 10, das kurze in Spalte 9.'}]},
  {art:'info',titel:'Der Widerstand bremst',text:'Ohne Bremse fließt zu viel Strom und die LED geht kaputt. Ein <b>Widerstand</b> mit 220 Ohm lässt genau genug durch. Die Farbringe zeigen seinen Wert.',blick:'schaltung'},
  {art:'stecke',titel:'Den Kreis schließen',teile:[{...R('r','b9','-9'),sag:'Vom kurzen Bein der LED zur Minus-Schiene.'},{...K('gnd','GND1','-8','schwarz'),sag:'Die Minus-Schiene bekommt Verbindung zu GND.'},{...K('k5','5V','a10','rot'),sag:'Zum Schluss der Strom: von 5V zum langen Bein.'}],strom:true},
  {art:'info',titel:'Sie leuchtet!',text:'Folge den hellen Punkten: Der Strom kommt aus <b>5V</b>, geht durch die LED und den Widerstand und zurück zu <b>GND</b>. Der Kreis ist geschlossen.',strom:true,feier:true},
  {art:'frage',titel:'Was passiert, wenn du die LED umdrehst?',text:'Also das lange Bein auf die Minus-Seite steckst.',strom:true,blick:'schaltung',antworten:[['Sie leuchtet in einer anderen Farbe','Die Farbe steckt fest in der LED, die ändert sich nicht.'],['Sie leuchtet doppelt so hell','Leider nein, sie lässt den Strom nur in eine Richtung durch.'],['Sie bleibt dunkel','Richtig. Falsch herum lässt sie keinen Strom durch. Kaputt geht dabei nichts.',true]],teile2:t=>t.map(x=>x.id==='led'?{...x,p:[x.p[1],x.p[0]]}:x)},
  {art:'versuch',titel:'Und ohne Widerstand?',text:'Im Simulator darfst du etwas kaputt machen. Ich tausche den Widerstand gegen ein Kabel.',knopf:'Ausprobieren',strom:true,blick:'schaltung',teile:t=>t.map(x=>x.id==='r'?K('kx','b9','-9','weiss',-6.7):x),brennt:'led',danach:'Durchgebrannt. Es floss viel mehr Strom, als sie verträgt. Merke: <b>Jede LED bekommt ihren Widerstand.</b>'},
 ]},
{id:'ide',titel:'Vom PC aufs Board',kurz:'Arduino IDE, Sprache, Hochladen',gruppe:'Das Programm',start:mit(LED1,P13),
 kannst:['Du weißt, womit man Arduino-Programme schreibt','Du weißt, welche Sprache das ist','Du weißt, was beim Hochladen passiert'],
 schritte:[
  {art:'info',titel:'Wo schreibt man Programme?',text:'Am Computer, mit der <b>Arduino IDE</b>. Sie ist kostenlos und läuft auf Windows, Mac und Linux. IDE heißt Entwicklungsumgebung: schreiben, prüfen und hochladen in einem.',strom:true},
  {art:'entdecke',ide:true,titel:'So ist das Fenster aufgebaut',text:'Vereinfacht sieht die IDE so aus. Tippe die drei orangen Stellen an.',strom:true,glieder:[
    {n:'Board-Auswahl',m:'board',t:'Hier sagst du, welches Board an welchem Anschluss steckt.'},
    {n:'Programm',m:'code',t:'In der Mitte schreibst du. Ein Arduino-Programm heißt auch <b>Sketch</b>.'},
    {n:'Meldungen',m:'aus',t:'Unten steht, ob alles geklappt hat oder wo ein Fehler ist.'}]},
  {art:'entdecke',ide:true,titel:'Die zwei wichtigsten Knöpfe',text:'Beide sitzen oben links. Tippe sie an.',strom:true,glieder:[
    {n:'Prüfen',m:'pruef',t:'Der Haken <b>prüft</b> dein Programm auf Schreibfehler. Auf das Board kommt dabei noch nichts.'},
    {n:'Hochladen',m:'hoch',t:'Der Pfeil prüft auch und schickt das Programm dann <b>auf das Board</b>.'}]},
  {art:'entdecke',titel:'Welche Sprache ist das?',text:'Tippe beide Teile an.',strom:true,glieder:[
    {n:'C++',t:'Eine der meistbenutzten Programmiersprachen. Auch viele Spiele und große Programme sind damit gemacht.'},
    {n:'Arduino-Befehle',t:'Dazu bringt Arduino fertige, einfache Befehle mit, zum Beispiel <b class="mono">digitalWrite</b>. Mehr brauchst du am Anfang nicht.'}]},
  {art:'kette',titel:'Was beim Hochladen passiert',text:'Der Chip versteht kein C++, nur Nullen und Einsen. Deshalb übersetzt der Computer zuerst.',danach:'Das dauert nur ein paar Sekunden. Übersetzen heißt auf Englisch <b>compile</b>, das Wort steht oft in den Meldungen.',glieder:[
    {n:'Prüfen',zeig:{}},{n:'Übersetzen',zeig:{}},{n:'Senden',zeig:{flaeche:['USB']}},{n:'Läuft',zeig:{flaeche:['CHIP']}}]},
  {art:'frage',titel:'Du ziehst das USB-Kabel und steckst ein Netzteil an. Was passiert?',text:'Denk daran, wo dein Programm gespeichert ist.',strom:true,antworten:[['Das Programm ist weg','Nein, der Chip merkt es sich auch ohne Strom.'],['Es geht nur mit Computer weiter','Der Computer war nur zum Hochladen da.'],['Das Programm startet von vorne','Richtig. Das Board braucht jetzt nur noch Strom.',true]]},
  {art:'frage',titel:'Das Hochladen klappt nicht. Was prüfst du zuerst?',text:'Das passiert am Anfang fast jedem.',strom:true,antworten:[['Ob Board und Anschluss richtig ausgewählt sind','Genau. Danach das Kabel tauschen: Manche USB-Kabel können nur laden.',true],['Ob der Chip kaputt ist','Das ist zum Glück fast nie der Grund.'],['Ob die LED richtig herum steckt','Die ist dem Board beim Hochladen egal.']]},
  {art:'info',titel:'Hier geht es einfacher',text:'Im Brotbrett brauchst du nichts davon. Du drückst auf <b>Abspielen</b> und das Programm läuft. Geschrieben wird es genau wie für das echte Board.',strom:true},
 ]},
{id:'code',titel:'Code lesen',kurz:'Deine ersten Befehle',gruppe:'Das Programm',start:mit(LED1,K('k5','5V','a10','rot')),
 kannst:['Du schaltest einen Pin mit digitalWrite','Du machst Pausen mit delay','Du weißt, warum der Strichpunkt wichtig ist'],
 schritte:[
  {art:'info',titel:'Jetzt schaltet dein Programm',text:'An 5V leuchtet die LED immer. An einem <b>Pin</b> bestimmt dein Programm, wann Strom kommt. Also stecken wir das Kabel um.',strom:true},
  {art:'stecke',titel:'Kabel umstecken',weg:['k5'],teile:[{...P13,sag:'Von Pin 13 zum langen Bein der LED.'}]},
  {art:'code',titel:'Dein erster Befehl',text:'Ein Programm ist eine Liste von Befehlen. Hier steht nur einer. Drücke auf <b>Abspielen</b>.',kurz:AN13,code:'digitalWrite(13, HIGH);',fertig:'ende',danach:'Die LED ist an. Das war schon ein Programm.'},
  {art:'zerlege',titel:'Was steht da?',text:'Der Befehl besteht aus vier Teilen. Tippe jeden einmal an.',zeile:'digitalWrite(13, HIGH);',teile:[
    {s:'digitalWrite',t:'<b>Was</b> soll passieren? Dieser Befehl schaltet einen Pin an oder aus.'},{s:'13',t:'<b>Welcher Pin?</b> An Pin 13 hängt deine LED.'},{s:'HIGH',t:'<b>An oder aus?</b> HIGH heißt an, LOW heißt aus.'},{s:';',t:'Der <b>Strichpunkt</b> beendet den Befehl, wie der Punkt einen Satz.'}]},
  {art:'code',titel:'Eins nach dem anderen',text:'Das Board arbeitet von oben nach unten. <b>delay(1000)</b> wartet dabei eine Sekunde. Spiele ab und schau zu.',kurz:AN13,code:'digitalWrite(13, HIGH);\ndelay(1000);\ndigitalWrite(13, LOW);',fertig:'ende',danach:'An, eine Sekunde warten, aus. Die Zahl steht für Millisekunden, 1000 davon sind eine Sekunde.'},
  {art:'finde',titel:'Da fehlt etwas',text:'In einer Zeile fehlt der Strichpunkt. Tippe sie an.',zeile:'digitalWrite(13, HIGH);\ndelay(500)\ndigitalWrite(13, LOW);\ndelay(500);',zeilen:[2],richtig:'digitalWrite(13, HIGH);\ndelay(500);\ndigitalWrite(13, LOW);\ndelay(500);',daneben:'Diese Zeile ist richtig. Schau auf das Ende der Zeilen.',danach:'Gefunden. Ohne Strichpunkt weiß das Board nicht, wo der Befehl aufhört.'},
  {art:'luecke',titel:'Alles der Reihe nach',text:'Erst <b>eine</b> Sekunde warten, dann soll die LED <b>zwei</b> Sekunden leuchten und wieder ausgehen.',kurz:AN13,code:'⟦delay(1000);⟧\n⟦digitalWrite(13, HIGH);⟧\n⟦delay(2000);⟧\n⟦digitalWrite(13, LOW);⟧',wahl:['digitalWrite(13, HIGH);','delay(2000);','digitalWrite(13, LOW);','delay(1000);'],danach:'Stark, du hast dein erstes Programm selbst zusammengesetzt.'},
 ]},
{id:'aufbau',titel:'Der Grundaufbau',kurz:'setup, loop und die Zeichen',gruppe:'Das Programm',start:mit(LED1,P13),
 kannst:['Du kennst setup und loop','Du weißt, was Klammern, Strichpunkt und // bedeuten','Du findest einen Fehler mit Hilfe der Meldung'],
 schritte:[
  {art:'zerlege',titel:'Zwei Teile',text:'Jedes ganze Programm hat zwei Teile. Tippe beide an.',zeile:BLINK,teile:[{z:[1,3],t:'<b>setup</b> läuft genau einmal, wenn das Board startet. Hier wird alles vorbereitet.'},{z:[5,10],t:'<b>loop</b> läuft danach immer wieder von vorne. Hier passiert die eigentliche Arbeit.'}]},
  {art:'code',titel:'Zeile für Zeile',text:'Drücke auf <b>Zeile</b> und schau, was passiert. Verstehst du ein Wort nicht, tippe es im Programm an.',code:BLINK,fertig:'zeilen'},
  {art:'frage',titel:'Was passiert nach der letzten Zeile in loop?',text:'Du hast es gerade gesehen.',blick:'schaltung',antworten:[['loop beginnt wieder von vorne','Richtig. Deshalb hört das Blinken nie auf.',true],['Das Programm ist zu Ende','Nein, dann würde es ja nur einmal blinken.'],['setup läuft noch einmal','setup kommt nur ein einziges Mal dran, ganz am Anfang.']]},
  {art:'zerlege',titel:'Die Klammern',text:'Sie zeigen, was zusammengehört. Tippe beide geschweiften Klammern an.',zeile:'void setup() {\n  pinMode(13, OUTPUT);\n}',teile:[{s:'{',t:'Hier geht setup <b>auf</b>.'},{s:'}',t:'Hier geht setup wieder <b>zu</b>. Jede offene Klammer braucht eine, die sie schließt.'}]},
  {art:'zerlege',titel:'Notizen für dich',text:'Alles nach <b class="mono">//</b> überspringt das Board. Tippe den Kommentar an.',zeile:'// Lampe an Pin 13 einschalten\ndigitalWrite(13, HIGH);',teile:[{s:'// Lampe an Pin 13 einschalten',t:'Das ist ein <b>Kommentar</b>. Er hilft dir, dein Programm auch später noch zu verstehen.'}]},
  {art:'zerlege',titel:'Ganz oben ist noch Platz',text:'Vor setup stehen Dinge, die im ganzen Programm gelten. Tippe die erste Zeile an.',zeile:GANZOBEN,teile:[{z:[1,1],t:'Pin 13 bekommt den Namen <b>led</b>. Steckst du später um, änderst du nur diese eine Zahl.'}]},
  {art:'finde',titel:'Eine Fehlermeldung lesen',text:'Die IDE meldet auf Englisch: <b class="mono">expected \';\'</b> Das heißt: Strichpunkt erwartet. In welcher Zeile fehlt er?',zeile:'void setup() {\n  pinMode(13, OUTPUT)\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n}',zeilen:[2],richtig:'void setup() {\n  pinMode(13, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(13, HIGH);\n}',daneben:'Hier passt alles. Hinter Klammern wie { und } kommt keiner hin.',danach:'Gefunden. Oft zeigt die IDE auf die Zeile <b>danach</b>, weil es ihr erst dort auffällt.'},
  {art:'luecke',titel:'Bau das Gerüst',text:'Einmal vorbereiten, dann immer wieder arbeiten. Setze die Teile ein.',code:`⟦void setup()⟧ {
  ⟦pinMode(13, OUTPUT);⟧
}

⟦void loop()⟧ {
  digitalWrite(13, HIGH);
  delay(300);
  digitalWrite(13, LOW);
  ⟦delay(300);⟧
}`,wahl:['void loop()','delay(300);','void setup()','pinMode(13, OUTPUT);'],danach:'Genau so sieht jedes Arduino-Programm aus, egal wie lang es ist.'},
 ]},
{id:'blinken',titel:'Es blinkt!',kurz:'Das Tempo bestimmst du',gruppe:'Das Programm',start:mit(LED1,P13),
 kannst:['Du legst mit pinMode einen Ausgang fest','Du änderst das Tempo mit delay','Du kennst die Lampe L auf dem Board'],
 schritte:[
  {art:'finde',titel:'Nur einmal nötig',text:'<b>pinMode</b> sagt dem Board, dass Pin 13 etwas schaltet. Das muss es nur einmal wissen. Welche Zeile ist das?',zeile:BLINK,zeilen:[2],daneben:'Nicht ganz. Such das Wort pinMode.',danach:'Genau. OUTPUT heißt Ausgang. Deshalb steht die Zeile in setup.'},
  {art:'info',titel:'Zwei Lampen auf einmal',text:'Schau auf das Board: Die kleine Lampe <b>L</b> hängt auch an Pin 13 und blinkt mit. So kannst du ein Board testen, ohne etwas anzuschließen.',laeuft:BLINK,zeig:{flaeche:['LEDL']}},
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
{id:'befehle',titel:'Befehle verstehen',kurz:'Klammern, Antworten, eigene Befehle',gruppe:'Das Programm',start:TASTERTEILE,
 kannst:['Du weißt, was in die Klammer eines Befehls kommt','Du weißt, welche Befehle eine Antwort geben','Du schreibst einen eigenen Befehl'],
 schritte:[
  {art:'zerlege',titel:'Name und Angaben',text:'Ein Befehl heißt in der Fachsprache <b>Funktion</b>. Tippe die drei Teile an.',zeile:'digitalWrite(13, HIGH);',teile:[
    {s:'digitalWrite',t:'Der <b>Name</b>. Groß und klein muss genau stimmen.'},{s:'13',t:'Die erste <b>Angabe</b>: der Pin. Angaben heißen auch Parameter.'},{s:'HIGH',t:'Die zweite Angabe. Ein Komma trennt sie, und die <b>Reihenfolge</b> ist fest.'}]},
  {art:'entdecke',titel:'Wie viel kommt in die Klammer?',text:'Das ist bei jedem Befehl anders. Tippe alle drei an.',strom:true,blick:'schaltung',code1:true,glieder:[
    {n:'digitalWrite(13, HIGH)',t:'<b>Zwei</b> Angaben: welcher Pin und ob an oder aus.'},
    {n:'delay(500)',t:'<b>Eine</b> Angabe: wie lange gewartet wird.'},
    {n:'millis()',t:'<b>Keine</b> Angabe. Die leere Klammer muss trotzdem da sein, daran erkennt man den Befehl.'}]},
  {art:'zerlege',titel:'Manche Befehle antworten',text:'<b>digitalRead</b> fragt einen Pin, was ankommt. Tippe die Teile von rechts nach links an, so arbeitet auch das Board.',zeile:'int taste = digitalRead(2);',teile:[
    {s:'int taste',t:'Die Antwort landet in <b>taste</b>. So ein Merkplatz heißt Variable, mehr dazu beim Lauflicht.'},{s:'=',t:'Das Zeichen legt die Antwort nach links ab.'},{s:'digitalRead(2)',t:'Fragt Pin 2 und bekommt eine <b>Antwort</b>: HIGH oder LOW.'}]},
  {art:'frage',titel:'Welcher Befehl gibt eine Antwort?',text:'<b>Read</b> heißt lesen, <b>write</b> heißt schreiben.',blick:'schaltung',strom:true,antworten:[['digitalWrite(13, LOW)','Der schaltet nur, zurück kommt nichts.'],['delay(100)','Der wartet nur.'],['analogRead(A0)','Richtig. Er misst an A0 und antwortet mit einer Zahl.',true]]},
  {art:'zerlege',titel:'Ein eigener Befehl',text:'Du kannst selbst Befehle bauen. Tippe die Teile an.',zeile:EIGENER,teile:[
    {s:'void',t:'<b>void</b> heißt: Dieser Befehl gibt keine Antwort.'},{s:'blinken',t:'Den <b>Namen</b> suchst du dir aus. Leerzeichen und Umlaute gehen nicht.'},{z:[2,5],t:'Das alles passiert, wenn du den Befehl benutzt.'}]},
  {art:'code',titel:'Einmal schreiben, oft benutzen',text:'In loop steht jetzt nur noch dein Befehl. Gehe mit <b>Zeile</b> durch und schau, wohin das Board springt.',code:`void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  blinken();
  blinken();
  delay(1000);
}

${EIGENER}`,fertig:'zeilen',danach:'Bei blinken() springt das Board nach unten, arbeitet alles ab und kommt zurück.'},
  {art:'zerlege',titel:'Und was ist eine Methode?',text:'Manche Befehle gehören zu einem Ding. Dann steht ein Punkt dazwischen. Tippe die Teile an.',zeile:'Serial.println("Hallo");',teile:[
    {s:'Serial',t:'Das Ding, in der Fachsprache <b>Objekt</b>. Hier ist es die Verbindung zum Computer.'},{s:'println',t:'Der Befehl, der dazugehört. So etwas heißt <b>Methode</b>. Diese hier schreibt eine Zeile.'},{s:'"Hallo"',t:'Die Angabe. Text steht immer in Anführungszeichen.'}]},
  {art:'luecke',titel:'Jetzt du',text:'Die LED soll dreimal blinken und dann Pause machen. Setze deinen Befehl ein.',code:`void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  blinken();
  ⟦blinken();⟧
  blinken();
  ⟦delay(1000);⟧
}

⟦void blinken()⟧ {
  digitalWrite(13, HIGH);
  delay(200);
  digitalWrite(13, LOW);
  delay(200);
}`,wahl:['delay(1000);','void blinken()','blinken();'],danach:'Klasse. Mit eigenen Befehlen bleiben auch lange Programme übersichtlich.'},
 ]},
{id:'taster',titel:'Der Taster',kurz:'Das Board fühlt',gruppe:'Das Board reagiert',start:mit(LED1,P13),
 kannst:['Du schließt einen Taster an','Du weißt, wie Taster, Programm und LED zusammenhängen','Du fragst einen Pin mit digitalRead ab'],
 schritte:[
  {art:'info',titel:'Eine Taste ist eine Brücke',text:'Drückst du sie, verbindet sie links mit rechts. Lässt du los, ist der Weg wieder offen.'},
  {art:'stecke',titel:'Taster anschließen',teile:[{...TA('t',17),sag:'Der Taster sitzt über der Rille.'},{...K('tg','a17','-17','schwarz'),sag:'Linke Seite: zur Minus-Schiene.'},{...K('t2','D2','a19','blau'),sag:'Rechte Seite: zu Pin 2.'}]},
  {art:'code',titel:'Drück mal',text:'Im Board läuft noch dein Blink-Programm. Spiele es ab und <b>halte den Taster</b> ein paar Mal gedrückt.',code:BLINK,fertig:'druck',danach:'Es passiert nichts. Die LED blinkt einfach weiter.'},
  {art:'frage',titel:'Warum merkt die LED nichts vom Taster?',text:'Schau, wo die beiden angeschlossen sind.',blick:'schaltung',antworten:[['Der Taster steckt falsch','Nein, der steckt genau richtig.'],['Das Programm fragt nicht nach dem Taster','Richtig. Beide hängen an verschiedenen Pins. Erst das Programm verbindet sie.',true],['Es fehlt ein Kabel vom Taster zur LED','Das braucht es nicht. Die Verbindung macht das Programm.']]},
  {art:'kette',titel:'So hängt alles zusammen',text:'Der Taster meldet sich an Pin 2. Dein Programm fragt dort nach und schaltet dann Pin 13. Daran hängt die LED.',danach:'Taster und LED treffen sich nur im Programm. Du kannst jedes Glied noch einmal antippen.',glieder:[
    {n:'Taster',zeig:{teile:['t']}},{n:'Pin 2',zeig:{pins:['D2']}},{n:'Programm',zeig:{flaeche:['CHIP']}},{n:'Pin 13',zeig:{pins:['D13']}},{n:'LED',zeig:{teile:['led']}}]},
  {art:'messen',titel:'Was kommt an Pin 2 an?',text:'Halte den Taster gedrückt, lass ihn los und schau auf den Wert.',pin:'D2',danach:'Losgelassen <b>HIGH</b>, gedrückt <b>LOW</b>. Das wirkt verdreht, ist aber überall so üblich.'},
  {art:'info',titel:'Warum verdreht?',text:'Losgelassen ist der Weg offen. Damit dann etwas Klares ankommt, hält das Board Pin 2 von innen auf HIGH. Das macht <b>INPUT_PULLUP</b>. Drückst du, verbindet der Taster ihn mit GND: LOW.',blick:'schaltung',zeig:{pins:['D2']}},
  {art:'zerlege',titel:'Den Taster abfragen',text:'Mit diesem Befehl fragt dein Programm nach. Tippe beide Teile an.',zeile:'digitalRead(2)',teile:[{s:'digitalRead',t:'<b>read</b> heißt lesen. Das Board schaut nach, was am Pin ankommt. Die Antwort ist HIGH oder LOW.'},{s:'2',t:'<b>Welcher Pin?</b> An Pin 2 hängt der Taster.'}]},
  {art:'frage',titel:'Was liefert digitalRead(2), wenn du nicht drückst?',text:'Denk an die Anzeige von vorhin.',blick:'schaltung',antworten:[['HIGH','Richtig. Ohne Druck steht der Pin auf HIGH.',true],['LOW','Das kommt erst, wenn du drückst.'],['Gar nichts','Ein Eingang liefert immer eines von beidem.']]},
 ]},
{id:'wenn',titel:'Wenn, dann',kurz:'Das Board entscheidet',gruppe:'Das Board reagiert',start:TASTERTEILE,
 kannst:['Du triffst Entscheidungen mit if','Du legst mit else fest, was sonst passiert','Du schaltest eine LED mit einem Taster'],
 schritte:[
  {art:'zerlege',titel:'Ein Satz als Code',text:'„Wenn der Taster gedrückt ist, dann LED an.“ Genau das steht hier. Tippe die Teile der Reihe nach an.',zeile:'if (digitalRead(2) == LOW) {\n  digitalWrite(13, HIGH);\n}',teile:[
    {s:'if',t:'<b>if</b> heißt wenn. In der Klammer dahinter steht die Bedingung.',wort:'Wenn'},{s:'digitalRead(2)',t:'Das kennst du schon: Das Board fragt Pin 2.',wort:'Pin 2'},{s:'==',t:'<b>==</b> heißt „ist gleich“. Mit zwei Gleichzeichen wird verglichen.',wort:'ist gleich'},{s:'LOW',t:'<b>LOW</b> heißt hier: Der Taster ist gedrückt.',wort:'gedrückt,'},{s:'digitalWrite(13, HIGH);',t:'Was zwischen den geschweiften Klammern steht, passiert nur, wenn die Bedingung stimmt.',wort:'dann LED an.'}]},
  {art:'code',titel:'Drücken und loslassen',text:'Spiele ab, halte den Taster gedrückt und <b>lass ihn wieder los</b>.',code:NURWENN,fertig:'druck',danach:'Die LED geht an, aber nicht mehr aus. Niemand hat dem Board gesagt, was sonst passieren soll.'},
  {art:'code',titel:'Und sonst?',text:'<b>else</b> heißt sonst. Spiele ab und drücke wieder. Der Teil, der gerade läuft, leuchtet auf.',code:TASTER,fertig:'druck',zweige:[[7,8],[9,11]],danach:'Gedrückt läuft der obere Teil, losgelassen der untere. So geht die LED auch wieder aus.'},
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
{id:'lauflicht',titel:'Das Lauflicht',kurz:'Variablen und Schleifen',gruppe:'Das Board reagiert',start:mit(LAUFTEILE.filter(t=>!t.id.endsWith('10')),K('gnd','GND1','-5','schwarz')),
 kannst:['Du merkst dir Werte in Variablen','Du wiederholst Zeilen mit for','Du steuerst fünf LEDs mit wenigen Zeilen'],
 schritte:[
  {art:'info',titel:'Fünf LEDs',text:'Vier habe ich dir schon gesteckt. Jede hat ihren eigenen Pin und ihren eigenen Widerstand. In der Mitte fehlt noch eine.'},
  {art:'stecke',titel:'Die letzte LED',teile:[{...L('l10',11,'gruen'),sag:'Das lange Bein kommt in Spalte 11.'},{...R('r10','b10','-10'),sag:'Vom kurzen Bein zur Minus-Schiene.'},{...K('k10','D10','a11','gruen'),sag:'Von Pin 10 zum langen Bein.'}]},
  {art:'zerlege',titel:'Variablen merken sich etwas',text:'Eine Variable ist wie ein Zettel, auf dem ein Wert steht. Tippe die Teile an.',zeile:'int pin = 8;',teile:[{s:'int',t:'<b>int</b> heißt: Auf dem Zettel steht eine ganze Zahl.'},{s:'pin',t:'<b>pin</b> ist der Name. Den darfst du dir selbst ausdenken.'},{s:'=',t:'<b>Ein</b> Gleichzeichen legt den Wert hinein. Zwei würden vergleichen.'},{s:'8',t:'<b>8</b> ist der Wert, der jetzt auf dem Zettel steht.'}]},
  {art:'code',titel:'Gleicher Befehl, andere LED',text:'Steht <b>pin</b> im Befehl, liest das Board den Zettel. Drücke auf <b>Zeile</b> und achte auf den Wert.',kurz:'pinMode(8,OUTPUT);pinMode(9,OUTPUT);',code:'int pin = 8;\ndigitalWrite(pin, HIGH);\ndelay(500);\npin = 9;\ndigitalWrite(pin, HIGH);',fertig:'ende',werte:true,danach:'Der Befehl blieb gleich, nur der Wert von <b>pin</b> hat sich geändert.'},
  {art:'zerlege',titel:'Eine Schleife zählt',text:'<b>for</b> wiederholt Befehle und zählt dabei mit. Tippe die Teile der Reihe nach an.',zeile:'for (int pin = 8; pin <= 12; pin++)',teile:[{s:'for',t:'<b>for</b> wiederholt alles in der geschweiften Klammer, die danach kommt.',wort:'Wiederhole:'},{s:'int pin = 8',t:'<b>Der Anfang:</b> Die Variable pin beginnt bei 8.',wort:'von 8'},{s:'pin <= 12',t:'<b>Wie lange?</b> Solange pin kleiner oder gleich 12 ist.',wort:'bis 12,'},{s:'pin++',t:'<b>Nach jeder Runde</b> wird pin um eins größer.',wort:'immer eins weiter'}]},
  {art:'code',titel:'Das Licht läuft',text:'Jetzt im ganzen Programm: 8, 9, 10, 11, 12. Spiele ab oder gehe Zeile für Zeile. Unten siehst du den Wert.',code:LAUF,fertig:'zeilen',werte:true,danach:'Fünf LEDs mit wenigen Zeilen. Nach der 12 geht es wieder bei 8 los.'},
  {art:'frage',titel:'Wie oft läuft die Schleife von 8 bis 12?',text:'for (int pin = 8; pin <= 12; pin++)',blick:'schaltung',antworten:[['5 Mal','Richtig: 8, 9, 10, 11 und 12.',true],['4 Mal','Fast. Die 8 und die 12 zählen beide mit.'],['12 Mal','Nein, sie fängt ja erst bei 8 an.']]},
  {art:'aufgabe',titel:'Nur die drei in der Mitte',text:'Lass das Licht nur über die Pins <b>9, 10 und 11</b> laufen. Ändere die Zahlen in <b>loop</b>.',code:LAUF,ab:'void loop',wichtig:[/pin <?= (\d+)/g],
   pruefe(c){const p=probe(mit(LAUFTEILE,K('gnd','GND1','-5')),c,3000);if(p.fehler)return p.fehler;const an=[8,9,10,11,12].filter(n=>abschnitte(p.led['l'+n]).some(a=>a.an));return an.join()==='9,10,11'||(an.length?`Gerade laufen die Pins ${an.join(', ')}.`:'Es leuchtet keine LED.')},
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
  {art:'stecke',titel:'Drehregler anschließen',teile:[{...POTI,sag:'Die drei Beine kommen in die Spalten 19, 20 und 21.'},{...K('pg','a19','-19','schwarz',-6.7),sag:'Linkes Bein zur Minus-Schiene.'},{...K('pp','a21','+21','rot'),sag:'Rechtes Bein zur Plus-Schiene.'}],rest:[P5]},
  {art:'stecke',titel:'Der Messpunkt',teile:[{...K('pa','A0','a20','blau'),sag:'Das mittlere Bein geht zu A0. Die Plus-Schiene hängt schon an 5V.'}]},
  {art:'code',titel:'Dreh mal',text:'<b>analogRead</b> misst die Spannung und macht daraus eine Zahl. Spiele ab, dreh am Regler und schau auf <b>wert</b>.',code:MESSEN,fertig:'dreh',werte:true,danach:'Ganz links 0, ganz rechts 1023. Die LED macht noch nichts, das kommt gleich.'},
  {art:'frage',titel:'Der Regler steht genau in der Mitte. Was misst analogRead?',text:'Der Bereich geht von 0 bis 1023.',blick:'schaltung',antworten:[['127','So klein nicht. Die Hälfte von 1023 ist gesucht.'],['2,5','Das sind die Volt. analogRead liefert aber eine Zahl bis 1023.'],['ungefähr 512','Richtig, das ist die Hälfte. Am Pin liegen dann 2,5 Volt.',true]]},
  {art:'info',titel:'So geht Dimmen',text:'Der Pin schaltet blitzschnell an und aus. Je länger er jeweils an ist, desto heller wirkt die LED. Das können nur die Pins mit dem Zeichen <b>~</b>: 3, 5, 6, 9, 10 und 11.',zeig:{pins:['D3','D5','D6','D9','D10','D11']}},
  {art:'aufgabe',titel:'Heller, bitte',text:'<b>analogWrite</b> dimmt von 0 (aus) bis 255 (ganz hell). Mach die LED mindestens halb so hell, wie sie sein kann.',kurz:'pinMode(9,OUTPUT);',code:'analogWrite(9, 10);',wichtig:[/analogWrite\(9, (\d+)/g],
   pruefe(c){const w=+/analogWrite\(9, (\d+)/.exec(c)?.[1],p=probe(DIMMTEILE,c,200);if(p.fehler)return p.fehler;return w>255?'255 ist das Höchste.':w>=127||'Noch zu dunkel. Die Hälfte von 255 ist ungefähr 128.'},
   danach:'Viel besser. Jetzt fehlt nur noch, dass der Regler die Zahl vorgibt.'},
  {art:'zerlege',titel:'Zahlen umrechnen',text:'Der Regler liefert bis 1023, die LED kennt nur bis 255. <b>map</b> rechnet um. Tippe die Teile an.',zeile:'map(wert, 0, 1023, 0, 255)',teile:[{s:'map',t:'<b>map</b> rechnet eine Zahl in einen anderen Bereich um.'},{s:'wert',t:'<b>Welche Zahl?</b> Der gemessene Wert vom Regler.'},{s:'0, 1023',t:'<b>Vorher:</b> So klein und so groß kann der Wert sein.'},{s:'0, 255',t:'<b>Nachher:</b> In diesen Bereich soll er passen. Aus 1023 wird 255, aus 512 ungefähr 128.'}]},
  {art:'code',titel:'Alles zusammen',text:'Messen, umrechnen, dimmen. Spiele ab und dreh am Regler.',code:DIMM,fertig:'dreh',werte:true},
  {art:'aufgabe',titel:'Umgedreht',text:'Links soll die LED jetzt <b>hell</b> sein und rechts dunkel. Ändere die letzten beiden Zahlen bei <b>map</b>.',code:DIMM,wichtig:[/map\(wert, 0, \d+, (\d+)/g,/map\(wert, 0, \d+, \d+, (\d+)/g],
   pruefe(c){const p=probe(DIMMTEILE,c,400,[[200,{p:1}]],{p:0});if(p.fehler)return p.fehler;const a=hellBei(p.led.led,180),b=hellBei(p.led.led,390);return a>.8&&b<.1||(a<.1&&b>.8?'Noch ist es wie vorher. Vertausche 0 und 255.':'Fast. Links soll sie ganz hell sein und rechts ganz aus.')},
   danach:'Richtig. map kann auch rückwärts umrechnen.'},
 ]},
{id:'monitor',titel:'Der serielle Monitor',kurz:'Werte anzeigen, Fehler finden',gruppe:'Das Board reagiert',start:DIMMTEILE,
 kannst:['Dein Board schreibt dir Nachrichten','Du siehst Messwerte live','Du findest und behebst Tippfehler im Programm'],
 schritte:[
  {art:'info',titel:'Das Board kann schreiben',text:'Über das USB-Kabel schickt es dir Text. Am Computer landet er im <b>seriellen Monitor</b>. So siehst du, was dein Programm gerade denkt.'},
  {art:'zerlege',titel:'Eine Zeile schreiben',text:'Mit diesem Befehl schickt dir das Board eine Zeile. Tippe die Teile an.',zeile:'Serial.println(wert);',teile:[{s:'Serial',t:'<b>Serial</b> ist die Verbindung zum Computer.'},{s:'println',t:'<b>println</b> schreibt etwas und springt danach in die nächste Zeile.'},{s:'wert',t:'<b>Was?</b> Hier der gemessene Wert.'}]},
  {art:'code',titel:'Messwerte ansehen',text:'Vorher muss die Verbindung auf sein, das macht <b>Serial.begin</b> in setup. Spiele ab und dreh am Regler.',code:MONITOR,fertig:'text',monitor:true},
  {art:'luecke',titel:'Schöner schreiben',text:'<b>print</b> bleibt in der Zeile, anders als println. Es soll „Wert: 512“ dastehen.',code:`void setup() {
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
{id:'rgb',titel:'Die RGB-LED',kurz:'Farben mischen',gruppe:'Sensoren und Bewegung',start:[],
 kannst:['Du schließt eine LED mit drei Farben an','Du mischst Farben mit analogWrite','Du baust dir einen eigenen Befehl'],
 schritte:[
  {art:'info',titel:'Drei LEDs in einer',text:'In dieser LED stecken drei kleine: <b>R</b>ot, <b>G</b>rün und <b>B</b>lau. Aus diesen drei Farben lässt sich fast jede andere mischen. Jeder Bildschirm macht das genauso.'},
  {art:'stecke',titel:'Ein Bein ist für alle da',teile:[{...RGB,sag:'Vier Beine. Das längste, das zweite von links, kommt in Spalte 13.'},{...RGBTEILE[1],sag:'Das längste Bein ist das Minus für alle drei Farben.'}]},
  {art:'stecke',titel:'Jede Farbe braucht ihren Widerstand',teile:[{...RGBTEILE[2],sag:'Links ist das Bein für Rot. Der Widerstand führt es zur Seite.'},{...RGBTEILE[3],sag:'Rot hängt dann an Pin 11.'}],rest:RGBTEILE.slice(4)},
  {art:'code',titel:'Nur Rot',text:'<b>analogWrite</b> kennst du vom Dimmen: 0 ist aus, 255 ist ganz hell. Rot hängt an Pin 11, Grün an 10 und Blau an 9.',kurz:FARBE3,code:'analogWrite(11, 255);\nanalogWrite(10, 0);\nanalogWrite(9, 0);',fertig:'ende',danach:'Rot ist an, die anderen beiden sind aus.'},
  {art:'code',titel:'Zwei Farben zusammen',text:'Jetzt sind Rot und Grün gleichzeitig an. Was kommt wohl heraus? Spiele ab.',kurz:FARBE3,code:'analogWrite(11, 255);\nanalogWrite(10, 255);\nanalogWrite(9, 0);',fertig:'ende',danach:'Gelb! Licht mischt sich anders als Farbe aus dem Malkasten.'},
  {art:'aufgabe',titel:'Misch ein Lila',text:'Lila entsteht aus <b>Rot und Blau</b>. Grün bleibt aus. Die drei Zahlen gehören der Reihe nach zu Rot, Grün und Blau.',kurz:FARBE3,code:'analogWrite(11, 255);\nanalogWrite(10, 255);\nanalogWrite(9, 0);',wichtig:[/analogWrite\(\d+, (\d+)/g],
   pruefe(c){const p=probe(RGBTEILE,c,200);if(p.fehler)return p.fehler;if([...c.matchAll(/analogWrite\(\d+, (\d+)/g)].some(m=>+m[1]>255))return '255 ist das Höchste.';const [r,g,b]=['r','g','b'].map(f=>hellBei(p.led['rgb.'+f],150));return r>.3&&b>.3&&g<.1||(g>=.1?'Grün ist noch an. Es soll auf 0 stehen.':r<=.3&&b<=.3?'Jetzt ist es fast dunkel.':b<=.3?'Blau fehlt noch. Das ist die letzte Zahl.':'Rot fehlt noch. Das ist die erste Zahl.')},
   danach:'Schönes Lila. Mit kleineren Zahlen wird es dunkler oder kippt mehr zu einer Seite.'},
  {art:'zerlege',titel:'Ein eigener Befehl',text:'Drei Zeilen für jede Farbe sind viel Tipperei. Bau dir einen Befehl, der alle drei erledigt. Tippe die Teile an.',zeile:'void farbe(int r, int g, int b) {\n  analogWrite(11, r);\n  analogWrite(10, g);\n  analogWrite(9, b);\n}',teile:[{s:'farbe',t:'So heißt dein Befehl. Den Namen darfst du dir aussuchen.'},{s:'int r, int g, int b',t:'Drei Zahlen gibst du ihm mit: wie viel Rot, wie viel Grün, wie viel Blau.'},{s:'analogWrite(11, r);',t:'Die erste Zahl geht an den roten Pin. Darunter genauso für Grün und Blau.'}]},
  {art:'luecke',titel:'Farbwechsel',text:'Die LED soll erst <b>Rot</b>, dann <b>Grün</b> und dann <b>Lila</b> leuchten. Setze den neuen Befehl ein.',code:`void farbe(int r, int g, int b) {
  analogWrite(11, r);
  analogWrite(10, g);
  analogWrite(9, b);
}

void setup() {
  pinMode(11, OUTPUT);
  pinMode(10, OUTPUT);
  pinMode(9, OUTPUT);
}

void loop() {
  ⟦farbe(255, 0, 0);⟧
  delay(1000);
  ⟦farbe(0, 255, 0);⟧
  delay(1000);
  ⟦farbe(255, 0, 255);⟧
  delay(1000);
}`,wahl:['farbe(0, 255, 0);','farbe(255, 0, 255);','farbe(255, 0, 0);'],danach:'Super. Eine Zeile pro Farbe, und das Programm bleibt kurz.'},
 ]},
{id:'licht',titel:'Der Lichtsensor',kurz:'Ein Nachtlicht bauen',gruppe:'Sensoren und Bewegung',start:LED9,
 kannst:['Du misst, wie hell es ist','Du weißt, wozu der zweite Widerstand da ist','Du schaltest eine LED bei Dunkelheit ein'],
 schritte:[
  {art:'info',titel:'Ein Widerstand, der Licht spürt',text:'Der Lichtsensor ist ein <b>Widerstand</b>, der sich ändert. Im Hellen lässt er viel Strom durch, im Dunkeln fast keinen.'},
  {art:'stecke',titel:'Sensor einstecken',teile:[{...LICHTTEILE[0],sag:'Er hat kein Plus und kein Minus, du kannst ihn beliebig herum stecken.'},{...LICHTTEILE[3],sag:'Linkes Bein zur Plus-Schiene.'}],rest:[LICHTTEILE[4]]},
  {art:'stecke',titel:'Der Partner',teile:[{...LICHTTEILE[1],sag:'Ein fester Widerstand vom rechten Bein zur Minus-Schiene.'},{...LICHTTEILE[2],sag:'Dazwischen misst Pin A0.'}]},
  {art:'info',titel:'Warum zwei?',text:'Das Board kann nur <b>Spannung</b> messen, keinen Widerstand. Die beiden teilen sich die 5 Volt, so wie im Drehregler. Je heller es ist, desto mehr kommt bei A0 an.',blick:'schaltung',zeig:{streifen:['a20'],teile:['ldr','rm']}},
  {art:'code',titel:'Hell und dunkel',text:'Das Programm kennst du schon. Spiele ab, verschiebe das <b>Licht</b> und schau auf die Zahlen.',code:MONITOR,fertig:'dreh',monitor:true,danach:'Viel Licht, große Zahl. Wenig Licht, kleine Zahl.'},
  {art:'frage',titel:'Du hältst die Hand über den Sensor. Was macht der Wert?',text:'Denk an die Zahlen von eben.',blick:'schaltung',antworten:[['Er wird größer','Andersherum: Größer wird er, wenn mehr Licht kommt.'],['Er wird kleiner','Richtig. Weniger Licht, weniger Spannung, kleinere Zahl.',true],['Er bleibt gleich','Dann würde der Sensor ja nichts merken.']]},
  {art:'code',titel:'Das Nachtlicht',text:'Ist der Wert <b>kleiner als 400</b>, geht die LED an. Spiele ab und mach es dunkel.',code:NACHTLICHT,fertig:'dreh',werte:true,danach:'Im Dunkeln an, im Hellen aus. Ganz von allein.'},
  {art:'aufgabe',titel:'Erst wenn es richtig dunkel ist',text:'Die LED geht zu früh an. Bei <b>30 % Licht</b> soll sie noch aus sein, im Dunkeln aber an. Ändere die Grenze.',code:NACHTLICHT,wichtig:[/wert < (\d+)/g],
   pruefe(c){const p=probe(NACHT,c,900,[[300,{ldr:.03}],[600,{ldr:.95}]],{ldr:.3});if(p.fehler)return p.fehler;const [a,b,d]=[250,550,880].map(t=>hellBei(p.led.led,t)>.3);return !a&&b&&!d||(a?'Bei 30 % ist sie noch an. Nimm eine kleinere Zahl.':!b?'Jetzt geht sie auch im Dunkeln nicht mehr an. Nimm eine größere Zahl.':'Im Hellen soll sie aus sein.')},
   danach:'Genau so stellt man eine Grenze ein: ausprobieren, bis es passt.'},
  {art:'luecke',titel:'Sanft statt plötzlich',text:'Je dunkler es wird, desto heller die LED. Diesmal rechnet <b>map</b> rückwärts.',code:`void setup() {
  pinMode(9, OUTPUT);
}

void loop() {
  int wert = ⟦analogRead(A0)⟧;
  int hell = ⟦map⟧(wert, 0, 1023, ⟦255, 0⟧);
  analogWrite(9, hell);
  delay(20);
}`,wahl:['255, 0','analogRead(A0)','map'],danach:'Klasse. Verschiebe das Licht und schau, wie sie mitgeht.'},
 ]},
{id:'joystick',titel:'Der Joystick',kurz:'In alle Richtungen steuern',gruppe:'Sensoren und Bewegung',start:STICKTEILE.slice(0,7),
 kannst:['Du liest beide Richtungen eines Joysticks','Du prüfst mehrere Fälle mit else if','Du fragst den Knopf im Stick ab'],
 schritte:[
  {art:'info',titel:'Zwei Regler und ein Taster',text:'Unter dem Stick sitzen zwei <b>Drehregler</b>: einer für links und rechts, einer für hoch und runter. Drückst du von oben drauf, schaltet noch ein <b>Taster</b>.'},
  {art:'stecke',titel:'Joystick anschließen',teile:[{...STICK,sag:'Fünf Beine nebeneinander, das linke in Spalte 12.'},{...STICKTEILE[8],sag:'GND geht zur Minus-Schiene.'},{...STICKTEILE[9],sag:'+5V geht zur Plus-Schiene.'}],rest:[STICKTEILE[13]]},
  {art:'stecke',titel:'Drei Signale',teile:[{...STICKTEILE[10],sag:'VRx meldet links und rechts. Er kommt an A0.'},{...STICKTEILE[11],sag:'VRy meldet hoch und runter. Er kommt an A1.'},{...STICKTEILE[12],sag:'SW ist der Taster. Er kommt an Pin 7.'}]},
  {art:'code',titel:'Links und rechts',text:'Spiele ab und zieh den <b>Stick</b> nach links und rechts. Zieh ihn auch mal nach oben.',fertig:'dreh',monitor:true,code:`void setup() {
  Serial.begin(9600);
}

void loop() {
  int x = analogRead(A0);
  Serial.println(x);
  delay(200);
}`,danach:'Links 0, rechts 1023. Hoch und runter merkt A0 nicht, dafür ist A1 da.'},
  {art:'frage',titel:'Du lässt den Stick los. Was misst A0 ungefähr?',text:'Er springt von selbst in die Mitte.',blick:'schaltung',antworten:[['0','Das kommt nur, wenn du ihn ganz nach links ziehst.'],['512','Richtig, die Mitte zwischen 0 und 1023.',true],['1023','Das kommt nur ganz rechts.']]},
  {art:'zerlege',titel:'Mehr als zwei Fälle',text:'Links, rechts oder Mitte: Das sind drei Fälle. Dafür gibt es <b>else if</b>. Tippe die Teile an.',zeile:'if (x < 300) {\n  digitalWrite(11, HIGH);\n} else if (x > 700) {\n  digitalWrite(3, HIGH);\n}',teile:[{s:'x < 300',t:'<b>Erste Frage:</b> Ist der Stick links? Dann geht die linke LED an Pin 11 an.'},{s:'else if',t:'<b>else if</b> heißt „sonst, wenn“. Diese Frage kommt nur dran, wenn die erste nicht gestimmt hat.'},{s:'x > 700',t:'<b>Zweite Frage:</b> Ist er rechts? Dann geht die rechte LED an Pin 3 an.'}]},
  {art:'luecke',titel:'Zeig mir die Richtung',text:'Links soll die gelbe LED leuchten, rechts die grüne. In der Mitte sind beide aus.',code:`void setup() {
  pinMode(11, OUTPUT);
  pinMode(3, OUTPUT);
}

void loop() {
  int x = analogRead(⟦A0⟧);
  digitalWrite(11, LOW);
  digitalWrite(3, LOW);
  if (x ⟦<⟧ 300) {
    digitalWrite(11, HIGH);
  } ⟦else if⟧ (x ⟦>⟧ 700) {
    digitalWrite(3, HIGH);
  }
  delay(50);
}`,wahl:['>','else if','A0','<'],danach:'Läuft! Zieh den Stick und schau auf die beiden LEDs.'},
  {art:'code',titel:'Hoch heißt heller',text:'Die andere Richtung liegt an <b>A1</b>. Spiele ab und zieh den Stick langsam nach oben und nach unten.',fertig:'dreh',werte:true,code:`void setup() {
  pinMode(11, OUTPUT);
  pinMode(3, OUTPUT);
}

void loop() {
  int y = analogRead(A1);
  int hell = map(y, 0, 1023, 0, 255);
  analogWrite(11, hell);
  analogWrite(3, hell);
  delay(20);
}`,danach:'Oben hell, unten dunkel. Je nach Bauart kann das beim echten Joystick andersherum sein.'},
  {art:'luecke',titel:'Und jetzt drücken',text:'Der Taster im Stick arbeitet wie jeder andere: Gedrückt verbindet er mit GND.',code:`void setup() {
  pinMode(11, OUTPUT);
  pinMode(3, OUTPUT);
  pinMode(7, ⟦INPUT_PULLUP⟧);
}

void loop() {
  if (⟦digitalRead(7)⟧ == ⟦LOW⟧) {
    digitalWrite(11, HIGH);
    digitalWrite(3, HIGH);
  } else {
    digitalWrite(11, LOW);
    digitalWrite(3, LOW);
  }
}`,wahl:['LOW','digitalRead(7)','INPUT_PULLUP'],danach:'Stark, jetzt kennst du alle drei Signale vom Joystick.'},
 ]},
{id:'bewegung',titel:'Bewegungsmelder',kurz:'Licht geht von allein an',gruppe:'Sensoren und Bewegung',start:mit(LED1,P13),
 kannst:['Du erkennst Bewegung mit einem Sensor','Du weißt, wann INPUT ohne PULLUP reicht','Du zählst mit, wie oft etwas passiert'],
 schritte:[
  {art:'info',titel:'Er spürt Wärme',text:'Menschen und Tiere strahlen Wärme ab. Bewegt sich etwas Warmes vor der weißen Kuppel, meldet der Sensor das. Lichter im Treppenhaus gehen oft genauso an.'},
  {art:'stecke',titel:'Bewegungsmelder anschließen',teile:[{...MELDER,sag:'Drei Beine: Strom, Signal und Masse.'},{...MELDERTEILE.find(t=>t.id==='m5'),sag:'VCC geht zur Plus-Schiene.'},{...MELDERTEILE.find(t=>t.id==='mo'),sag:'OUT in der Mitte ist das Signal. Es kommt an Pin 2.'},{...MELDERTEILE.find(t=>t.id==='mg'),sag:'GND geht zur Minus-Schiene.'}],rest:[MELDERTEILE.find(t=>t.id==='p5')]},
  {art:'messen',titel:'Was meldet er?',text:'Drücke auf <b>Bewegen</b> und schau auf den Wert. Danach kurz warten.',pin:'D2',danach:'Bewegung heißt <b>HIGH</b>. Danach bleibt er noch ein paar Sekunden an.'},
  {art:'frage',titel:'Beim Taster stand INPUT_PULLUP. Hier reicht INPUT. Warum?',text:'Denk daran, was der Taster ohne Druck gemacht hat.',blick:'schaltung',antworten:[['Der Sensor schickt immer selbst HIGH oder LOW','Richtig. Ein Taster ist losgelassen einfach offen, der Sensor nie.',true],['Pin 2 kann kein PULLUP','Doch, beim Taster hing er genau an diesem Pin.'],['Der Sensor braucht keinen Strom','Doch, dafür sind VCC und GND da.']]},
  {art:'code',titel:'Licht an!',text:'Spiele ab und drücke ein paar Mal auf <b>Bewegen</b>.',code:FLURLICHT,fertig:'druck',danach:'Bewegt sich etwas, geht das Licht an. Kurz danach geht es wieder aus.'},
  {art:'aufgabe',titel:'Lass das Licht länger an',text:'So kurz ist unpraktisch. Nach einer Bewegung soll es <b>mindestens 10 Sekunden</b> brennen. Ändere die Pause.',code:FLURLICHT,wichtig:[/delay\((\d+)/g],
   pruefe(c){const p=probe(MELDERTEILE,c,16000,[[500,{m:1}],[700,{m:0}]]);if(p.fehler)return p.fehler;const l=abschnitte(p.led.led),a=l.find(x=>x.an);return !a?'Das Licht geht gerade gar nicht an.':Number.isNaN(a.ms)||a.ms>=9900||`Gerade sind es nur ungefähr ${Math.round(a.ms/1000)} Sekunden. 10 Sekunden sind 10000.`},
   danach:'Passt. Solange sich weiter etwas bewegt, bleibt es sogar noch länger an.'},
  {art:'luecke',titel:'Wie oft war jemand da?',text:'Eine Variable ganz oben zählt mit. Dort merkt sie sich den Wert über alle Runden.',monitor:true,code:`int anzahl = 0;

void setup() {
  pinMode(2, INPUT);
  Serial.begin(9600);
}

void loop() {
  if (digitalRead(2) == ⟦HIGH⟧) {
    ⟦anzahl++⟧;
    Serial.println(⟦anzahl⟧);
    delay(5000);
  }
}`,wahl:['anzahl','HIGH','anzahl++'],danach:'Jetzt zählt dein Board mit. Drücke alle paar Sekunden auf Bewegen.'},
 ]},
{id:'thermometer',titel:'Das Thermometer',kurz:'Temperatur messen',gruppe:'Sensoren und Bewegung',start:mit(LED1,P13),
 kannst:['Du misst eine Temperatur','Du machst aus Messwerten echte Grad','Du lässt dich warnen, wenn es zu warm wird'],
 schritte:[
  {art:'info',titel:'Ein Widerstand, der Wärme spürt',text:'Der <b>Temperaturfühler</b> arbeitet wie der Lichtsensor, nur mit Wärme: Je wärmer es ist, desto mehr Strom lässt er durch.'},
  {art:'stecke',titel:'Fühler anschließen',teile:[{...WARMTEILE[0],sag:'Auch hier ist egal, wie herum er steckt.'},{...WARMTEILE[1],sag:'Der feste Partner, vom rechten Bein zur Minus-Schiene.'},{...WARMTEILE[2],sag:'Dazwischen misst wieder A0.'}],rest:WARMTEILE.slice(3)},
  {art:'code',titel:'Erst mal nur Zahlen',text:'Spiele ab und ändere die <b>Temperatur</b>. Was schreibt das Board?',code:MONITOR,fertig:'dreh',monitor:true,danach:'Wärmer heißt größere Zahl. Grad sind das aber noch nicht.'},
  {art:'zerlege',titel:'Aus Zahlen werden Grad',text:'Du brauchst zwei Punkte, die du kennst. Den Rest rechnet <b>map</b> aus. Tippe die Teile an.',zeile:'map(wert, 240, 760, 0, 50)',teile:[{s:'wert',t:'Die Zahl, die das Board gemessen hat.'},{s:'240, 760',t:'<b>Gemessen:</b> Bei 0 Grad kommt ungefähr 240 heraus, bei 50 Grad ungefähr 760.'},{s:'0, 50',t:'<b>Gesucht:</b> Aus 240 werden 0 Grad, aus 760 werden 50 Grad. Dazwischen stimmt es auf ein bis zwei Grad genau.'}]},
  {art:'luecke',titel:'Dein Thermometer',text:'Im Monitor soll zum Beispiel „22 Grad“ stehen.',monitor:true,code:`void setup() {
  Serial.begin(9600);
}

void loop() {
  int wert = analogRead(A0);
  int grad = ⟦map⟧(wert, 240, 760, 0, 50);
  Serial.⟦print⟧(⟦grad⟧);
  Serial.⟦println⟧(" Grad");
  delay(500);
}`,wahl:['println','grad','map','print'],danach:'Fertig ist dein Thermometer. Ändere die Temperatur und lies mit.'},
  {art:'aufgabe',titel:'Achtung, warm!',text:'Die LED warnt dich, wenn es wärmer als 35 Grad wird. Sie soll sich schon ab <b>26 Grad</b> melden.',code:WARNUNG,wichtig:[/grad > (\d+)/g],
   pruefe(c){const p=probe(HEISS,c,1200,[[600,{ntc:28}]],{ntc:23});if(p.fehler)return p.fehler;const a=hellBei(p.led.led,550)>.3,b=hellBei(p.led.led,1180)>.3;return !a&&b||(a?'Jetzt warnt sie schon bei 23 Grad. Das ist zu früh.':'Bei 28 Grad ist sie noch aus. Ändere die Zahl hinter dem >.')},
   danach:'Richtig. So passt ein Board auf ein Terrarium, ein Gewächshaus oder den Serverschrank auf.'},
 ]},
{id:'servo',titel:'Der Servo',kurz:'Etwas gezielt bewegen',gruppe:'Sensoren und Bewegung',start:[],
 kannst:['Du holst dir fertige Befehle aus einer Bibliothek','Du drehst einen Servo auf einen genauen Winkel','Du steuerst ihn mit einem Drehregler'],
 schritte:[
  {art:'info',titel:'Ein Motor, der Winkel kennt',text:'Ein normaler Motor dreht sich einfach. Ein <b>Servo</b> dreht seinen Arm genau dorthin, wo du ihn haben willst, zwischen 0 und 180 Grad. So lenken zum Beispiel Modellautos.'},
  {art:'stecke',titel:'Servo anschließen',teile:[{...SERVO,sag:'Sein Stecker hat drei Kabel. Braun kommt in Spalte 7.'},{...SERVOTEILE[1],sag:'Braun ist GND, also zur Minus-Schiene.'},{...SERVOTEILE[2],sag:'Rot ist der Strom, also zur Plus-Schiene.'},{...SERVOTEILE[3],sag:'Orange ist das Signal. Es kommt an Pin 9.'}],rest:SERVOTEILE.slice(4)},
  {art:'zerlege',titel:'Fertige Befehle holen',text:'Einen Servo anzusteuern ist knifflig. Zum Glück hat das schon jemand programmiert. Tippe beide Zeilen an.',zeile:'#include <Servo.h>\nServo motor;',teile:[{s:'#include <Servo.h>',t:'Diese Zeile holt eine <b>Bibliothek</b> dazu: eine Sammlung fertiger Befehle, hier für Servos. Sie steht immer ganz oben.'},{s:'Servo motor;',t:'So legst du einen Servo an und gibst ihm einen Namen. Hier heißt er <b>motor</b>.'}]},
  {art:'zerlege',titel:'Zwei neue Befehle',text:'Vor dem Punkt steht, <b>wer</b> etwas tun soll. Dahinter steht, <b>was</b>.',zeile:'motor.attach(9);\nmotor.write(90);',teile:[{s:'motor.attach(9);',t:'<b>attach</b> heißt anschließen: Der Servo hängt an Pin 9. Das muss das Board nur einmal wissen.'},{s:'motor.write(90);',t:'<b>write</b> sagt ihm den Winkel. 90 Grad ist genau die Mitte.'}]},
  {art:'code',titel:'Hin und her',text:'Spiele ab und schau auf den weißen Arm.',code:HINHER,fertig:'zeilen',danach:'Von 0 bis 180 Grad ist es genau ein halber Kreis.'},
  {art:'aufgabe',titel:'Nicht so weit',text:'Der Arm soll nur noch zwischen <b>45 und 135 Grad</b> hin und her gehen.',code:HINHER,wichtig:[/write\((\d+)/g],
   pruefe(c){const p=probe(SERVOTEILE,c,5000);if(p.fehler)return p.fehler;const w=[...new Set(p.servo.slice(1).map(x=>x[1]))].sort((a,b)=>a-b);return w.join()==='45,135'||(w.length<2?'Gerade bewegt er sich nicht hin und her.':`Gerade geht er von ${w[0]} bis ${w.at(-1)} Grad.`)},
   danach:'Genau, ein Viertelkreis.'},
  {art:'luecke',titel:'Ganz langsam',text:'Mit einer Schleife geht es Grad für Grad. Der Arm soll von 0 bis 180 wandern und dann zurückspringen.',code:`#include <Servo.h>
Servo motor;

void setup() {
  motor.⟦attach⟧(9);
}

void loop() {
  for (int w = 0; w <= ⟦180⟧; ⟦w++⟧) {
    motor.write(⟦w⟧);
    delay(15);
  }
  delay(500);
}`,wahl:['w++','180','attach','w'],danach:'Schön sanft. Jede Runde ein Grad weiter.'},
  {art:'stecke',titel:'Jetzt lenkst du',teile:[{...POTI,sag:'Den kennst du schon. Er kommt in die Spalten 19, 20 und 21.'},{...DREH[4],sag:'Das mittlere Bein geht wieder zu A0.'}],rest:[DREH[1],DREH[3]]},
  {art:'luecke',titel:'Der Arm folgt dir',text:'Der Regler liefert 0 bis 1023, der Servo braucht 0 bis 180. Du weißt schon, was da hilft.',code:`#include <Servo.h>
Servo motor;

void setup() {
  motor.attach(9);
}

void loop() {
  int wert = analogRead(A0);
  int winkel = ⟦map⟧(wert, 0, 1023, ⟦0, 180⟧);
  motor.⟦write⟧(winkel);
  delay(20);
}`,wahl:['0, 180','write','map'],danach:'Fantastisch! Dreh am Regler, der Servo macht jede Bewegung mit.'},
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
 kannst:['Du fragst zwei Taster gleichzeitig ab','Du lässt es mit einer Schleife mehrmals blinken'],
 schritte:[
  {art:'info',titel:'Wie im Auto',text:'Zwei gelbe LEDs, zwei Taster. Links gedrückt blinkt links, rechts blinkt rechts. Beide zusammen ergeben den Warnblinker.'},
  {art:'stecke',titel:'Der linke Taster',teile:[{...TA('tl',9,'gelb'),sag:'Er sitzt über der Rille.'},{...K('t3','D10','a11','blau',8),sag:'Rechte Seite zu Pin 10.'}],rest:BLINKERTEILE.filter(t=>!['tl','t3'].includes(t.id))},
  {art:'code',titel:'Beide Seiten',text:'<b>bool</b> merkt sich nur Ja oder Nein. Spiele ab und schalte die Taster ein.',fertig:'druck',rasten:true,code:`void setup() {
  pinMode(12, OUTPUT);
  pinMode(8, OUTPUT);
  pinMode(10, INPUT_PULLUP);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  bool links = digitalRead(10) == LOW;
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
  {art:'luecke',titel:'Einmal tippen, dreimal blinken',text:'Viele Autos machen das beim Spurwechsel genauso. Dafür zählt eine Schleife bis drei.',code:`void setup() {
  pinMode(12, OUTPUT);
  pinMode(10, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(10) == ⟦LOW⟧) {
    for (int i = 0; i < ⟦3⟧; i++) {
      digitalWrite(12, HIGH);
      delay(350);
      digitalWrite(12, ⟦LOW⟧);
      delay(350);
    }
  }
}`,wahl:['3','LOW','LOW'],danach:'Probier es aus: abspielen und den Taster nur kurz antippen.'},
  {art:'aufgabe',titel:'Lieber fünfmal',text:'Dreimal ist schnell vorbei. Lass es <b>fünfmal</b> blinken.',wichtig:[/i < (\d+)/g],
   pruefe(c){const p=probe(BLINKERTEILE,c,7000,[[200,{tl:1}],[400,{tl:0}]]);if(p.fehler)return p.fehler;const n=abschnitte(p.led.l12).filter(x=>x.an).length;return n===5||`Gerade blinkt es ${n} Mal.`},
   danach:'Fünfmal, passt. Der rechte Blinker geht genauso, probier das im freien Basteln.'},
 ]},
{id:'einparkhilfe',titel:'Einparkhilfe',kurz:'Abstand messen und piepen',gruppe:'Projekte',symbol:'park',start:[],
 kannst:['Du misst Entfernungen mit Ultraschall','Du schreibst eine eigene Funktion','Du steuerst einen Summer'],
 schritte:[
  {art:'info',titel:'Hören mit Ultraschall',text:'Der Sensor schickt einen Ton los, den du nicht hörst, und wartet auf das Echo. Je länger es dauert, desto weiter weg ist das Hindernis.'},
  {art:'stecke',titel:'Sensor und Summer',teile:[{...PARKTEILE[0],sag:'Der Sensor hat vier Beine: Strom, Trig, Echo und Masse.'},{...PARKTEILE[1],sag:'Der Summer piept später. Plus kommt nach links.'}]},
  {art:'stecke',titel:'Die Signale',teile:[{...PARKTEILE[6],sag:'Trig an Pin 10: Damit startest du die Messung.'},{...PARKTEILE[7],sag:'Echo an Pin 9: Hier kommt die Antwort an.'}],rest:PARKTEILE.filter((_,i)=>[2,3,4,5,8,9].includes(i))},
  {art:'zerlege',titel:'Ein eigener Befehl',text:'Du kannst dir Befehle selbst bauen, das heißt Funktion. Diese misst den Abstand. Tippe die Teile an.',zeile:'int messen() {\n  digitalWrite(10, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(10, LOW);\n  return pulseIn(9, HIGH) / 58;\n}',teile:[{s:'int messen()',t:'Der Befehl heißt <b>messen</b>, den Namen hast du dir ausgedacht. int heißt: Heraus kommt eine ganze Zahl.'},{s:'delayMicroseconds(10);',t:'Pin 10 geht winzig kurz an und wieder aus. Dann schickt der Sensor seinen Ton los.'},{s:'return',t:'<b>return</b> gibt das Ergebnis zurück.'},{s:'pulseIn(9, HIGH)',t:'<b>pulseIn</b> misst, wie lange das Echo unterwegs war.'},{s:'/ 58',t:'Geteilt durch 58 werden aus der Zeit <b>Zentimeter</b>.'}]},
  {art:'code',titel:'Entfernung messen',text:'<b>messen()</b> steht jetzt in loop wie jeder andere Befehl. Spiele ab und verschiebe das Hindernis.',fertig:'text',monitor:true,code:`int messen() {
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
{id:'zweitaster',titel:'Zwei Taster',kurz:'Einer schaltet ein, einer aus',gruppe:'Starterkit',start:[],
 kannst:['Du schließt zwei Taster an','Du schaltest mit einem ein und mit dem anderen aus','Du weißt, warum die LED an bleibt'],
 schritte:[
  {art:'info',titel:'Ein und Aus getrennt',text:'An vielen Maschinen gibt es zwei Tasten: <b>Grün</b> schaltet ein, <b>Rot</b> schaltet aus. Genau das bauen wir jetzt mit einer LED.'},
  {art:'stecke',titel:'Zuerst die LED',teile:[{...L('led',19),sag:'Das lange Bein kommt in Spalte 19.'},{...R('r','b18','-18'),sag:'Vom kurzen Bein zur Minus-Schiene.'},{...K('gnd','GND1','-4','schwarz'),sag:'Die Minus-Schiene bekommt Verbindung zu GND.'},{...K('k5','D5','a19','gelb'),sag:'Von Pin 5 zum langen Bein.'}]},
  {art:'stecke',titel:'Jetzt die Taster',teile:[{...TA('an',5,'gruen'),sag:'Der grüne Taster sitzt über der Rille.'},{...TA('aus',12,'rot'),sag:'Der rote kommt daneben.'},{...K('k9','D9','a7','blau'),sag:'Der grüne meldet sich an Pin 9.'},{...K('k8','D8','a14','weiss'),sag:'Der rote meldet sich an Pin 8.'}],rest:[K('ag','a5','-5','schwarz'),K('bg','a12','-12','schwarz')]},
  {art:'code',titel:'Ausprobieren',text:'Spiele ab. Drücke kurz <b>Grün</b>, lass los, dann <b>Rot</b>.',code:ZWEI,fertig:'druck',danach:'Ein kurzer Druck genügt, die LED behält ihren Zustand.'},
  {art:'frage',titel:'Warum bleibt die LED an, wenn du loslässt?',text:'Schau dir an, was in loop steht.',blick:'schaltung',antworten:[['Der Taster klemmt','Nein, der ist längst wieder offen.'],['Kein Befehl schaltet sie aus','Richtig. Ein Pin bleibt so, wie er zuletzt geschaltet wurde. Erst Rot ändert das.',true],['Sie speichert Strom','Eine LED kann nichts speichern.']]},
  {art:'luecke',titel:'Jetzt du',text:'Grün hängt an Pin 9, Rot an Pin 8. Setze die Werte ein.',code:ZWEI.replace('digitalRead(9)','digitalRead(⟦9⟧)').replace('(5, HIGH)','(5, ⟦HIGH⟧)').replace('digitalRead(8)','digitalRead(⟦8⟧)').replace('(5, LOW)','(5, ⟦LOW⟧)'),wahl:['LOW','8','HIGH','9'],danach:'Passt! So funktionieren die Tasten an vielen Geräten.'},
 ]},
{id:'summer',titel:'Aktiver Summer',kurz:'Piept von allein',gruppe:'Starterkit',start:[],
 kannst:['Du kennst den Unterschied zwischen aktivem und passivem Summer','Du lässt einen Summer piepen','Du baust einen Alarmton'],
 schritte:[
  {art:'info',titel:'Zwei Sorten Summer',text:'Im Kasten liegen zwei, die fast gleich aussehen. Der <b>aktive</b> piept von allein, sobald er Strom bekommt. Der <b>passive</b> braucht den Ton vom Programm. Hier geht es um den aktiven.'},
  {art:'stecke',titel:'Summer anschließen',teile:[{...SUMMER,sag:'Plus kommt in Spalte 13, Minus in Spalte 15.'},{...PIEPTEILE[1],sag:'Von Pin 12 zum Plus-Bein.'},{...PIEPTEILE[2],sag:'Vom Minus-Bein zur Minus-Schiene.'},{...GND,sag:'Die Minus-Schiene bekommt Verbindung zu GND.'}]},
  {art:'code',titel:'Piep',text:'Der Summer wird geschaltet wie eine LED. Hören kannst du ihn, wenn du in den Einstellungen <b>Summer ist hörbar</b> anmachst.',code:`void setup() {
  pinMode(12, OUTPUT);
}

void loop() {
  digitalWrite(12, HIGH);
  delay(200);
  digitalWrite(12, LOW);
  delay(800);
}`,fertig:'zeilen',danach:'HIGH heißt Ton, LOW heißt Ruhe.'},
  {art:'frage',titel:'Du hältst einen Summer kurz an 5V und GND. Er piept. Welcher ist es?',text:'Es läuft kein Programm dabei.',blick:'schaltung',antworten:[['Der aktive','Richtig, er macht seinen Ton selbst.',true],['Der passive','Der würde höchstens einmal leise knacken.'],['Beides ist möglich','Nein, nur einer kann das von allein.']]},
  {art:'luecke',titel:'Ein Alarm',text:'Drei kurze Töne, dann eine Sekunde Pause. Setze die Werte ein.',code:`void setup() {
  pinMode(12, OUTPUT);
}

void loop() {
  for (int i = 0; i < ⟦3⟧; i++) {
    digitalWrite(12, ⟦HIGH⟧);
    delay(100);
    digitalWrite(12, ⟦LOW⟧);
    delay(100);
  }
  delay(⟦1000⟧);
}`,wahl:['1000','HIGH','3','LOW'],danach:'Piep, piep, piep. Fertig ist der Alarm.'},
 ]},
{id:'melodie',titel:'Passiver Summer',kurz:'Spielt eine Melodie',gruppe:'Starterkit',start:[],
 kannst:['Du spielst Töne mit tone','Du weißt, was Hertz bedeutet','Du spielst eine kleine Melodie'],
 schritte:[
  {art:'info',titel:'Töne nach Wunsch',text:'Ein Ton ist ein schnelles Hin und Her. Wie oft pro Sekunde, sagt die Zahl in <b>Hertz</b>. Mehr Hertz heißt höherer Ton. Beim passiven Summer bestimmst du sie selbst.'},
  {art:'stecke',titel:'Summer anschließen',teile:[{...SUMMER,sag:'Plus kommt in Spalte 13, Minus in Spalte 15.'},{...TONTEILE[1],sag:'Von Pin 8 zum Plus-Bein.'},{...TONTEILE[2],sag:'Vom Minus-Bein zur Minus-Schiene.'},{...GND,sag:'Die Minus-Schiene bekommt Verbindung zu GND.'}]},
  {art:'zerlege',titel:'Der Befehl tone',text:'Er hat hier drei Angaben. Tippe sie an.',zeile:'tone(8, 523, 400);',teile:[{s:'8',t:'<b>Welcher Pin?</b> Der Summer hängt an Pin 8.'},{s:'523',t:'<b>Wie hoch?</b> 523 Hertz ist der Ton C.'},{s:'400',t:'<b>Wie lange?</b> 400 Millisekunden, danach ist von selbst Ruhe.'}]},
  {art:'code',titel:'Drei Töne',text:'Spiele ab. Das Board wartet nicht auf das Ende des Tons, deshalb steht nach jedem <b>tone</b> ein <b>delay</b>.',code:`void setup() {
}

void loop() {
  tone(8, 523, 400);
  delay(500);
  tone(8, 587, 400);
  delay(500);
  tone(8, 659, 400);
  delay(1500);
}`,fertig:'zeilen',danach:'C, D, E: Es wird Schritt für Schritt höher.'},
  {art:'luecke',titel:'Die Tonleiter hinauf',text:'C, D, E, F und G. Jeder Ton ist <b>höher</b> als der davor.',code:`void setup() {
}

void loop() {
  tone(8, 523, 200);
  delay(250);
  tone(8, ⟦587⟧, 200);
  delay(250);
  tone(8, ⟦659⟧, 200);
  delay(250);
  tone(8, ⟦698⟧, 200);
  delay(250);
  tone(8, ⟦784⟧, 600);
  delay(1200);
}`,wahl:['698','587','784','659'],danach:'Klingt gut! Im freien Basteln kannst du daraus deine eigene Melodie machen.'},
 ]},
];
