/* Nachschlagen in Alex’ Brotbrett: Begriffe, Befehle und die Board-Karte. Nur Inhalte, die Anzeige baut wissen() in app.js.
     BEGRIFFE  {Gruppe:[[Wort, Erklärung, weitere Suchwörter], …]}, innerhalb der Gruppe nach dem Alphabet
     BEFEHLE   {Gruppe:[{n:Name, k:kurz, form:Schreibweise, an:[[Angabe, Erklärung], …], gibt:Antwort oder nichts, bsp:Beispiel, tipp}, …]}
     KARTE     [{n:Name, t:Erklärung, f:[Flächen aus brett.js], wo:'Board' oder 'Steckbrett'}, …]
   Neue Befehle im Simulator: hier und in WOERTER (code.js) ergänzen */
const BEGRIFFE={
  'Strom':[
    ['Ampere','Die Einheit für die Stromstärke, also wie viel Strom fließt. Eine LED braucht nur etwa 0,01 bis 0,02 Ampere, das sind 10 bis 20 Milliampere (mA).','stromstärke milliampere ma'],
    ['GND','Kurz für Ground, auf Deutsch Masse. Der Rückweg für den Strom, also der Minuspol.','masse ground minus'],
    ['Kurzschluss','Plus und Minus sind direkt verbunden, ohne Bauteil dazwischen. Dabei fließt sehr viel Strom und etwas kann kaputtgehen.'],
    ['Ohm','Die Einheit für den Widerstand, Zeichen Ω. Mehr Ohm heißt: Es fließt weniger Strom.','ω widerstand kiloohm'],
    ['Parallelschaltung','Teile liegen nebeneinander. Jedes bekommt die volle Spannung.'],
    ['Reihenschaltung','Teile liegen hintereinander. Sie teilen sich die Spannung, und durch alle fließt der gleiche Strom.'],
    ['Spannung','Der „Druck“, der den Strom antreibt, gemessen in Volt.','volt'],
    ['Spannungsteiler','Zwei Widerstände hintereinander. Dazwischen liegt nur ein Teil der Spannung an. So arbeiten Drehregler und Lichtsensor.'],
    ['Strom','Winzige Teilchen, die durch ein Kabel fließen. Das geht nur, wenn der Kreis geschlossen ist.','elektronen'],
    ['Stromkreis','Der geschlossene Weg vom Pluspol durch die Bauteile zurück zu GND. Ist er irgendwo offen, fließt nichts.','kreis'],
    ['Volt','Die Einheit für die Spannung. Der Uno arbeitet mit 5 Volt.','spannung 5v'],
    ['Widerstand','Ein Bauteil, das den Strom bremst. Die Farbringe zeigen den Wert in Ohm.','ohm']],
  'Board':[
    ['Analog','Alles zwischen aus und an ist möglich. Die Pins A0 bis A5 messen 0 bis 5 Volt und machen daraus eine Zahl von 0 bis 1023.','a0 messen'],
    ['Arduino Uno','Das bekannteste Einsteiger-Board. Die dritte Ausgabe heißt R3.','r3 board'],
    ['Digital','Es gibt nur zwei Zustände: an (HIGH) oder aus (LOW).','high low'],
    ['Mikrocontroller','Ein ganzer kleiner Computer in einem Chip. Auf dem Uno ist es der ATmega328P.','chip atmega prozessor'],
    ['Pin','Ein Anschluss am Board. Dein Programm schaltet ihn oder fragt ihn ab.','anschluss'],
    ['Platine','Die Platte, auf der die Teile sitzen. Die Verbindungen laufen als dünne Kupferbahnen darin.','leiterplatte pcb'],
    ['PWM','Der Pin schaltet blitzschnell an und aus. Für das Auge sieht es aus wie gedimmt. Das können die Pins mit ~: 3, 5, 6, 9, 10 und 11.','dimmen tilde schlange ~'],
    ['Reset','Startet das Programm von vorne. Gelöscht wird nichts.','neustart'],
    ['Speicher','Der Uno hat 32 Kilobyte für dein Programm und 2 Kilobyte für Variablen. Für den Einstieg reicht das locker.','flash ram kilobyte'],
    ['Steckbrett','Das Brett mit den vielen Löchern. Fünf Löcher einer Spalte sind innen verbunden.','breadboard'],
    ['Takt','Das Arbeitstempo des Chips. Beim Uno sind es 16 Millionen Takte pro Sekunde, also 16 Megahertz.','mhz megahertz']],
  'Bauteile':[
    ['Abstandssensor','Schickt einen Ton aus, den man nicht hört, und misst, wann das Echo zurückkommt.','ultraschall'],
    ['Bewegungsmelder','Merkt, wenn sich etwas Warmes bewegt, zum Beispiel ein Mensch. Wird auch PIR genannt.','pir'],
    ['Diode','Lässt Strom nur in eine Richtung durch.'],
    ['Drehregler','Ein Widerstand zum Drehen. Heißt auch Potentiometer oder kurz Poti.','potentiometer poti'],
    ['Joystick','Zwei Drehregler für links/rechts und hoch/runter, dazu ein Taster.'],
    ['LED','Eine Leuchtdiode. Das lange Bein ist Plus. Sie braucht immer einen Widerstand.','leuchtdiode lampe'],
    ['Lichtsensor','Ein Widerstand, der bei Licht kleiner wird. Heißt auch Fotowiderstand oder LDR.','fotowiderstand ldr'],
    ['RGB-LED','Drei LEDs in einer: Rot, Grün und Blau. Daraus lassen sich fast alle Farben mischen.','farben'],
    ['Sensor','Ein Teil, das etwas misst: Licht, Wärme, Abstand oder Bewegung.','messen'],
    ['Servo','Ein kleiner Motor, der sich auf einen bestimmten Winkel stellt.','motor'],
    ['Summer','Macht Töne. Der aktive piept von allein, der passive braucht die Tonhöhe vom Programm.','buzzer ton'],
    ['Taster','Verbindet zwei Seiten, solange du drückst.','knopf button'],
    ['Temperaturfühler','Ein Widerstand, der sich mit der Wärme ändert. Heißt auch Thermistor oder NTC.','thermistor ntc wärme']],
  'Programm':[
    ['Anweisung','Ein einzelner Auftrag an das Board. Am Ende steht ein Strichpunkt.','befehl'],
    ['Arduino IDE','Das kostenlose Programm für Windows, Mac und Linux, mit dem man Arduino-Programme schreibt und auf das Board lädt. IDE heißt Entwicklungsumgebung.','entwicklungsumgebung software environment'],
    ['Bedingung','Etwas, das stimmt oder nicht stimmt, zum Beispiel wert > 100. Steht in der Klammer von if.','if'],
    ['Bibliothek','Eine Sammlung fertiger Befehle, die du mit #include dazuholst.','library include'],
    ['C++','Die Programmiersprache hinter Arduino. Gesprochen: C plus plus.','sprache'],
    ['Datentyp','Sagt, was in eine Variable passt: int für ganze Zahlen, float für Kommazahlen, bool für Ja oder Nein.','int float bool typ'],
    ['Funktion','Ein Befehl mit Namen und Klammer, zum Beispiel delay(500). Du kannst auch eigene schreiben.','befehl'],
    ['Hochladen','Das fertige Programm über das USB-Kabel auf das Board schicken.','upload'],
    ['Kommentar','Eine Notiz im Programm. Alles nach // überspringt das Board.','//'],
    ['Kompilieren','Das Übersetzen deines Programms in Nullen und Einsen, die der Chip versteht.','compile übersetzen'],
    ['Konstante','Ein Wert, der sich nie ändert. Davor steht const.','const'],
    ['Methode','Ein Befehl, der zu einem Objekt gehört. Dazwischen steht ein Punkt: Serial.println.','punkt'],
    ['Objekt','Ein Ding im Programm, das eigene Befehle hat, zum Beispiel ein Servo.'],
    ['Parameter','Eine Angabe in der Klammer eines Befehls.','angabe klammer'],
    ['Rückgabewert','Die Antwort eines Befehls. digitalRead gibt zum Beispiel HIGH oder LOW zurück.','return antwort'],
    ['Schleife','Wiederholt einen Teil des Programms, zum Beispiel mit for oder while.','for while'],
    ['Serieller Monitor','Ein Fenster in der IDE. Dort erscheint, was das Board schreibt.','serial'],
    ['Sketch','So heißt ein Arduino-Programm. Die Datei endet auf .ino.','programm ino'],
    ['Variable','Ein Merkplatz mit Namen. Was darin steht, kann sich ändern.','int merken']]
};
const BEFEHLE={
  'Pins':[
    {n:'pinMode',k:'legt fest, was ein Pin macht',form:'pinMode(pin, art);',an:[['pin','welcher Pin'],['art','OUTPUT zum Schalten, INPUT oder INPUT_PULLUP zum Zuhören']],bsp:'pinMode(13, OUTPUT);',tipp:'Gehört nach setup, einmal reicht.'},
    {n:'digitalWrite',k:'schaltet einen Pin an oder aus',form:'digitalWrite(pin, wert);',an:[['pin','welcher Pin'],['wert','HIGH für an, LOW für aus']],bsp:'digitalWrite(13, HIGH);'},
    {n:'digitalRead',k:'fragt einen Pin: an oder aus?',form:'digitalRead(pin)',an:[['pin','welcher Pin']],gibt:'HIGH oder LOW',bsp:'int taste = digitalRead(2);',tipp:'Mit INPUT_PULLUP heißt LOW: Der Taster ist gedrückt.'},
    {n:'analogRead',k:'misst die Spannung an A0 bis A5',form:'analogRead(pin)',an:[['pin','A0 bis A5']],gibt:'eine Zahl von 0 (0 Volt) bis 1023 (5 Volt)',bsp:'int wert = analogRead(A0);'},
    {n:'analogWrite',k:'dimmt einen Pin',form:'analogWrite(pin, stärke);',an:[['pin','nur Pins mit ~'],['stärke','0 (aus) bis 255 (ganz an)']],bsp:'analogWrite(9, 128);'}],
  'Zeit':[
    {n:'delay',k:'wartet',form:'delay(zeit);',an:[['zeit','in Millisekunden, 1000 sind eine Sekunde']],bsp:'delay(500);',tipp:'Solange gewartet wird, macht das Board nichts anderes.'},
    {n:'delayMicroseconds',k:'wartet winzig kurz',form:'delayMicroseconds(zeit);',an:[['zeit','in Mikrosekunden, 1000 sind eine Millisekunde']],bsp:'delayMicroseconds(10);'},
    {n:'millis',k:'sagt, wie lange das Board schon läuft',form:'millis()',an:[],gibt:'Millisekunden seit dem Start',bsp:'unsigned long start = millis();'}],
  'Töne und Signale':[
    {n:'tone',k:'spielt einen Ton',form:'tone(pin, höhe, dauer);',an:[['pin','welcher Pin'],['höhe','in Hertz, 440 ist der Ton A'],['dauer','in Millisekunden, darf auch fehlen']],bsp:'tone(8, 440, 300);'},
    {n:'noTone',k:'beendet den Ton',form:'noTone(pin);',an:[['pin','welcher Pin']],bsp:'noTone(8);'},
    {n:'pulseIn',k:'misst, wie lange ein Signal dauert',form:'pulseIn(pin, wert)',an:[['pin','welcher Pin'],['wert','HIGH oder LOW, je nachdem, was gemessen wird']],gibt:'die Dauer in Mikrosekunden',bsp:'long dauer = pulseIn(9, HIGH);'}],
  'Rechnen':[
    {n:'map',k:'rechnet in einen anderen Bereich um',form:'map(wert, von1, bis1, von2, bis2)',an:[['wert','die Zahl, um die es geht'],['von1, bis1','der alte Bereich'],['von2, bis2','der neue Bereich']],gibt:'die umgerechnete ganze Zahl',bsp:'int hell = map(512, 0, 1023, 0, 255);'},
    {n:'constrain',k:'hält eine Zahl in Grenzen',form:'constrain(wert, min, max)',an:[['wert','die Zahl'],['min, max','kleinster und größter erlaubter Wert']],gibt:'die Zahl, notfalls gekürzt',bsp:'int sicher = constrain(300, 0, 255);'},
    {n:'random',k:'würfelt eine Zahl',form:'random(von, bis)',an:[['von','kleinste Zahl'],['bis','diese Zahl kommt selbst nie vor']],gibt:'eine Zufallszahl',bsp:'int wurf = random(1, 7);',tipp:'random(1, 7) würfelt also 1 bis 6.'}],
  'Serieller Monitor':[
    {n:'Serial.begin',k:'öffnet die Verbindung zum Computer',form:'Serial.begin(tempo);',an:[['tempo','meistens 9600, im Monitor muss das Gleiche eingestellt sein']],bsp:'Serial.begin(9600);',tipp:'Gehört nach setup.'},
    {n:'Serial.print',k:'schreibt und bleibt in der Zeile',form:'Serial.print(was);',an:[['was','Text in Anführungszeichen oder eine Variable']],bsp:'Serial.print("Wert: ");'},
    {n:'Serial.println',k:'schreibt und springt in die nächste Zeile',form:'Serial.println(was);',an:[['was','Text in Anführungszeichen oder eine Variable']],bsp:'Serial.println("Hallo");'}],
  'Entscheiden und wiederholen':[
    {n:'if',k:'macht etwas nur, wenn es stimmt',form:'if (bedingung) { … } else { … }',an:[['bedingung','zum Beispiel wert > 100']],bsp:'if (digitalRead(2) == LOW) {\n  digitalWrite(13, HIGH);\n} else {\n  digitalWrite(13, LOW);\n}',tipp:'Zum Vergleichen zwei Zeichen: == statt =.'},
    {n:'for',k:'wiederholt und zählt mit',form:'for (start; solange; schritt) { … }',an:[['start','wo das Zählen beginnt'],['solange','so lange geht es weiter'],['schritt','was nach jeder Runde passiert, i++ zählt eins hoch']],bsp:'for (int i = 0; i < 3; i++) {\n  digitalWrite(13, HIGH);\n  delay(200);\n  digitalWrite(13, LOW);\n  delay(200);\n}'},
    {n:'while',k:'wiederholt, solange es stimmt',form:'while (bedingung) { … }',an:[['bedingung','wird vor jeder Runde geprüft']],bsp:'int i = 0;\nwhile (i < 3) {\n  delay(100);\n  i++;\n}'}],
  'Merken':[
    {n:'int',k:'Variable für ganze Zahlen',form:'int name = wert;',an:[['name','suchst du aus, ohne Leerzeichen und Umlaute'],['wert','von −32768 bis 32767']],bsp:'int zaehler = 0;'},
    {n:'float',k:'Variable für Kommazahlen',form:'float name = wert;',an:[['wert','mit Punkt statt Komma']],bsp:'float grad = 21.5;'},
    {n:'bool',k:'Variable für Ja oder Nein',form:'bool name = wert;',an:[['wert','true für Ja, false für Nein']],bsp:'bool an = false;'}],
  'Servo':[
    {n:'#include',k:'holt eine Bibliothek dazu',form:'#include <Servo.h>',an:[['Servo.h','die Bibliothek für Servos, die einzige im Brotbrett']],bsp:'#include <Servo.h>\nServo motor;',tipp:'Steht ganz oben, ohne Strichpunkt. In der zweiten Zeile bekommt dein Servo seinen Namen.'},
    {n:'attach',k:'sagt dem Servo, wo er hängt',form:'motor.attach(pin);',an:[['pin','an welchem Pin das Signalkabel steckt']],bsp:'motor.attach(9);'},
    {n:'write',k:'dreht den Servo',form:'motor.write(winkel);',an:[['winkel','0 bis 180 Grad']],bsp:'motor.write(90);'},
    {n:'read',k:'fragt den Servo nach seinem Winkel',form:'motor.read()',an:[],gibt:'den zuletzt eingestellten Winkel',bsp:'int winkel = motor.read();'}]
};
const KARTE=[
  {n:'USB-Anschluss',f:['USB'],t:'Über das Kabel kommen Strom und dein Programm auf das Board.'},
  {n:'Strombuchse',f:['BUCHSE'],t:'Für ein Netzteil mit 7 bis 12 Volt, wenn kein Computer dabei ist.'},
  {n:'Spannungsregler',f:['REGLER'],t:'Macht aus der Spannung des Netzteils saubere 5 Volt.'},
  {n:'Chip',f:['CHIP'],t:'Der Mikrocontroller ATmega328P. Hier ist dein Programm gespeichert und hier läuft es.'},
  {n:'Taktgeber',f:['TAKT'],t:'Gibt das Tempo vor: 16 Millionen Takte pro Sekunde.'},
  {n:'USB-Chip',f:['USBCHIP'],t:'Übersetzt zwischen dem USB-Kabel und dem großen Chip.'},
  {n:'Reset-Taste',f:['TASTE'],t:'Startet dein Programm von vorne. Gelöscht wird nichts.'},
  {n:'Lampe ON',f:['LEDON'],t:'Leuchtet, sobald das Board Strom hat.'},
  {n:'Lampe L',f:['LEDL'],t:'Hängt an Pin 13. Gut zum Testen ohne eigene LED.'},
  {n:'TX und RX',f:['LEDTX'],t:'Flackern, wenn das Board mit dem Computer spricht.'},
  {n:'Pins 2 bis 13',f:['P213'],t:'Digitale Pins: an oder aus. Jeder kann schalten oder zuhören. Die mit ~ können auch dimmen. Mehr als 20 Milliampere solltest du an keinem entnehmen.'},
  {n:'Pins 0 und 1',f:['P01'],t:'Darüber spricht das Board mit dem Computer. Am besten frei lassen.'},
  {n:'A0 bis A5',f:['PANALOG'],t:'Messen Spannung von 0 bis 5 Volt als Zahl von 0 bis 1023.'},
  {n:'GND',f:['PGNDU','PGNDO'],t:'Masse, der Rückweg für den Strom. Alle drei sind miteinander verbunden.'},
  {n:'5V',f:['P5V'],t:'Gibt dauerhaft 5 Volt ab, für die meisten Bauteile.'},
  {n:'3.3V',f:['P33'],t:'Für Teile, die keine 5 Volt vertragen. Liefert nur wenig Strom.'},
  {n:'VIN',f:['PVIN'],t:'Hier liegt die Spannung vom Netzteil an, noch vor dem Regler.'},
  {n:'RESET',f:['PRESET'],t:'Wie die Reset-Taste, nur zum Anschließen.'},
  {n:'IOREF',f:['PIOREF'],t:'Sagt aufgesteckten Platinen, dass das Board mit 5 Volt arbeitet.'},
  {n:'AREF',f:['PAREF'],t:'Hier kann man eine eigene Vergleichsspannung für die analogen Pins anlegen. Brauchst du am Anfang nicht.'},
  {n:'SDA und SCL',f:['PSDA'],t:'Zwei Leitungen für Anzeigen und Sensoren, die ganze Nachrichten schicken (I²C). Sie sind mit A4 und A5 verbunden.'},
  {n:'ICSP',f:['ICSP'],t:'Sechs Stifte, über die man den Chip mit einem Spezialgerät direkt beschreibt.'},
  {n:'Spalten',wo:'Steckbrett',f:['REIHEN'],t:'Die fünf Löcher übereinander sind innen verbunden, zum Beispiel a10 bis e10.'},
  {n:'Rille',wo:'Steckbrett',f:['RILLE'],t:'Trennt oben und unten. Taster und Chips sitzen genau darüber.'},
  {n:'Plus-Schiene',wo:'Steckbrett',f:['PLUS'],t:'Von links nach rechts durchverbunden. Hier kommt meistens 5V hin.'},
  {n:'Minus-Schiene',wo:'Steckbrett',f:['MINUS'],t:'Von links nach rechts durchverbunden. Hier kommt GND hin.'}
];
