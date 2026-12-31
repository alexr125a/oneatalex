/* Lektionen für den ESP32 (mit VS Code). Aufbau und Arten der Schritte: siehe Kopf von lektionen.js. Jede Lektion hier hat board:'esp'.
   Nur sichere Pins benutzen: schalten und zuhören mit 25, 26, 27, 32, 33, messen mit 32 bis 35 (die anderen messen nicht, solange das WLAN an ist).
   Verkabelung: Die Pins der oberen Reihe liegen genau unter den Spalten 6 bis 20 (GND = 7, 26 = 12, 33 = 14, 34 = 17).
   FOTOS: Bildschirmfotos aus VS Code in fotos/, {name:[Breite, Höhe, Beschreibung]}. Regeln von Microsoft: ganz zeigen, nichts verändern, nichts Persönliches darauf */
const FOTOS={
  'vsc-fenster':[1100,1060,'Fenster von VS Code: links die Dateien, rechts das Programm, unten die Leiste mit den Knöpfen'],
  'vsc-ini':[1100,1060,'VS Code mit geöffneter Datei platformio.ini'],
  'vsc-ok':[1100,1060,'VS Code nach dem Prüfen, unten steht SUCCESS'],
  'vsc-fehler':[1100,1060,'VS Code mit einer Fehlermeldung, unten steht FAILED']};
const E_LED=[L('led',12),R('r','b11','-10'),K('gnd','GND1','-7','schwarz')],P26=K('k26','D26','a12','gelb');
const E_TA=[TA('t',15,'gruen'),K('tg','a17','-17','schwarz'),K('k33','D33','a15','gruen')];
const E_33=K('v33','3V3','+3','rot',-58);
const E_POTI=[{id:'poti',t:'poti',p:['e16','e17','e18']},K('pg','a16','-16','schwarz',-6.7),K('pp','a18','+18','rot'),K('k34','D34','a17','blau')];
const E_WARM=[{id:'warm',t:'ntc',p:['e15','e17']},K('wp','a15','+15','rot'),R('rw','b17','-20',10000),K('k34','D34','a17','blau')];
const AN26='pinMode(26,OUTPUT);',KOPF='#include <Arduino.h>\n\n';

const BLINK_ESP=`${KOPF}void setup() {
  pinMode(26, OUTPUT);
}

void loop() {
  digitalWrite(26, HIGH);
  delay(1000);
  digitalWrite(26, LOW);
  delay(1000);
}`;
const E_TASTER=`${KOPF}void setup() {
  pinMode(26, OUTPUT);
  pinMode(33, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(33) == LOW) {
    digitalWrite(26, HIGH);
  } else {
    digitalWrite(26, LOW);
  }
}`;
const E_MONITOR=`${KOPF}void setup() {
  Serial.begin(115200);
}

void loop() {
  int wert = analogRead(34);
  Serial.println(wert);
  delay(300);
}`;
const E_DIMM=`${KOPF}void setup() {
  pinMode(26, OUTPUT);
}

void loop() {
  int wert = analogRead(34);
  int hell = map(wert, 0, 4095, 0, 255);
  analogWrite(26, hell);
}`;
const E_FUNK=`#include <Arduino.h>
#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.begin("${WLAN.name}", "${WLAN.pass}");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println("Verbunden!");
  Serial.println(WiFi.localIP());
}

void loop() {
}`;
/* Anfang aller Programme mit Webseite */
const E_VOR=`#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>

WebServer server(80);
`,E_NETZ=`  WiFi.begin("${WLAN.name}", "${WLAN.pass}");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
  }`;
const E_SEITE=`${E_VOR}
void startseite() {
  server.send(200, "text/plain", "Hallo vom ESP32!");
}

void setup() {
${E_NETZ}
  server.on("/", startseite);
  server.begin();
}

void loop() {
  server.handleClient();
}`;
const E_HTML=E_SEITE.replace('"text/plain", "Hallo vom ESP32!"','"text/html", "<h1>Hallo!</h1><p>Ich bin dein ESP32.</p>"');
const E_LICHT=`${E_VOR}
void zeigen() {
  String seite = "<h1>Meine LED</h1>";
  seite += "<p><a href='/an'>Einschalten</a></p>";
  seite += "<p><a href='/aus'>Ausschalten</a></p>";
  server.send(200, "text/html", seite);
}

void anschalten() {
  digitalWrite(26, HIGH);
  zeigen();
}

void ausschalten() {
  digitalWrite(26, LOW);
  zeigen();
}

void setup() {
  pinMode(26, OUTPUT);
${E_NETZ}
  server.on("/", zeigen);
  server.on("/an", anschalten);
  server.on("/aus", ausschalten);
  server.begin();
}

void loop() {
  server.handleClient();
}`;
const E_WERT=`${E_VOR}
void zeigen() {
  int wert = analogRead(34);
  String seite = "<meta http-equiv='refresh' content='2'>";
  seite += "<h1>Drehregler</h1>";
  seite += wert;
  server.send(200, "text/html", seite);
}

void setup() {
${E_NETZ}
  server.on("/", zeigen);
  server.begin();
}

void loop() {
  server.handleClient();
}`;
const E_RAUM=`${E_VOR}
void zeigen() {
  int wert = analogRead(34);
  int grad = map(wert, 960, 3040, 0, 50);
  String seite = "<meta http-equiv='refresh' content='2'>";
  seite += "<h1>Zimmer</h1><p>";
  seite += grad;
  seite += " Grad</p>";
  if (grad > 25) {
    seite += "<p>Lüften!</p>";
  }
  server.send(200, "text/html; charset=utf-8", seite);
}

void setup() {
${E_NETZ}
  server.on("/", zeigen);
  server.begin();
}

void loop() {
  server.handleClient();
}`;
/* Kurz geprüft: Was antwortet das Board, wenn das Handy diese Seiten nacheinander aufruft? */
const besuch=(teile,code,pfade,start={})=>{const p=probe(teile,code,2600+pfade.length*300,pfade.map((x,i)=>[2400+i*300,{handy:x}]),start);return p};

LEKTIONEN.push(
/* ---------- Kennenlernen ---------- */
{id:'esp-was',board:'esp',titel:'Was ist ein ESP32?',kurz:'Und was kann er mehr als der Uno?',gruppe:'Den ESP32 kennenlernen',start:[],
 kannst:['Du weißt, was ein ESP32 ist','Du kennst die wichtigsten Unterschiede zum Uno','Du weißt, wofür man ihn nimmt'],
 schritte:[
  {art:'info',titel:'Klein, schnell, mit Funk',text:'Der <b>ESP32</b> ist ein Mikrocontroller wie der auf dem Uno. Er ist nur viel jünger und hat <b>WLAN und Bluetooth</b> schon eingebaut.',blick:'BOARD',strom:true},
  {art:'info',titel:'Wo steckt so etwas drin?',text:'In vielen schaltbaren Steckdosen, Lampen und Wetterstationen fürs Handy arbeitet ein Chip dieser Familie.',zeig:{flaeche:['CHIP']},blick:'BOARD',strom:true},
  {art:'entdecke',titel:'ESP32 und Uno im Vergleich',text:'Tippe alle vier an.',blick:'BOARD',strom:true,glieder:[
    {n:'Tempo',t:'Der Uno schafft 16 Millionen Takte pro Sekunde, der ESP32 bis zu <b>240 Millionen</b>. Und er hat zwei Rechenkerne.'},
    {n:'Speicher',t:'Der Uno hat 2 Kilobyte für Variablen, der ESP32 rund <b>500</b>. Ganze Webseiten passen hinein.'},
    {n:'Funk',t:'WLAN und Bluetooth sind eingebaut. Beim Uno brauchst du dafür ein Zusatzteil.'},
    {n:'Spannung',t:'Der Uno arbeitet mit 5 Volt, der ESP32 mit <b>3,3 Volt</b>. Das ist wichtig, dazu kommt gleich eine eigene Lektion.'}]},
  {art:'frage',titel:'Du willst eine Lampe mit dem Handy schalten. Welches Board passt?',text:'Überlege, wie das Handy das Board erreicht.',blick:'BOARD',strom:true,antworten:[['Der Uno','Er kann von allein nicht funken.'],['Der ESP32','Genau. Er ist im selben WLAN wie dein Handy.',true],['Beide gleich gut','Nur einer hat WLAN eingebaut.']]},
  {art:'info',titel:'So geht es hier weiter',text:'Die Befehle sind fast dieselben wie beim Uno. Neu sind das Board, das Schreibprogramm <b>VS Code</b> und zum Schluss das WLAN. Kennst du die Befehle noch gar nicht? Dann fang besser mit dem Uno an.',blick:'BOARD',strom:true},
 ]},
{id:'esp-board',board:'esp',titel:'Das Board',kurz:'Anschlüsse, Tasten und Lampen',gruppe:'Den ESP32 kennenlernen',start:[],
 kannst:['Du findest dich auf dem Board zurecht','Du weißt, wofür EN und BOOT da sind','Du kannst die Pins lesen'],
 schritte:[
  {art:'info',titel:'Chip und Board',text:'Genau genommen ist der <b>ESP32</b> nur das silberne Teil. Die Platine darunter macht ihn bequem: mit USB, Tasten und Stiften zum Anschließen.',zeig:{flaeche:['CHIP']},blick:'BOARD',strom:true},
  {art:'tipp',titel:'Wo kommt das USB-Kabel hin?',text:'Tippe auf den Anschluss.',ziel:'USB',blick:'BOARD',danach:'Darüber kommen Strom und dein Programm. Je nach Board ist es Micro-USB oder USB-C.'},
  {art:'entdecke',titel:'Was ist noch alles drauf?',text:'Tippe auf dem Bild jedes orange Feld an oder benutze die Knöpfe.',blick:'BOARD',strom:true,glieder:[
    {n:'Antenne',f:['ANTENNE'],t:'Die geschlängelte Leitung funkt. Lege kein Metall darauf, sonst wird der Empfang schlecht.'},
    {n:'USB-Chip',f:['USBCHIP'],t:'Übersetzt zwischen Computer und ESP32. Er heißt meistens CP2102 oder CH340.'},
    {n:'Regler',f:['REGLER'],t:'Macht aus den 5 Volt vom USB-Kabel die 3,3 Volt, die der ESP32 braucht.'},
    {n:'Lampe ON',f:['LEDON'],t:'Leuchtet, sobald das Board Strom hat.'},
    {n:'Lampe D2',f:['LEDL'],t:'Hängt auf vielen Boards an Pin 2, wie die Lampe L beim Uno an Pin 13.'}]},
  {art:'entdecke',titel:'Zwei Tasten',text:'Tippe beide an.',blick:'BOARD',strom:true,glieder:[
    {n:'EN',f:['EN'],t:'Startet das Programm von vorne. Das ist die Reset-Taste, sie heißt hier nur anders.'},
    {n:'BOOT',f:['BOOT'],t:'Hilft, wenn das Hochladen nicht klappt: gedrückt halten, bis die Übertragung anfängt. Viele Boards brauchen das nie.'}]},
  {art:'info',titel:'Ein D vor der Zahl',text:'Auf dem Board steht zum Beispiel <b>D26</b>. Im Programm schreibst du nur die Zahl: <b class="mono">26</b>. Oft liest man auch <b>GPIO 26</b>, das ist derselbe Pin.',zeig:{pins:['D26']},blick:'BOARD',strom:true},
  {art:'tipp',titel:'Finde Pin 33',text:'Tippe auf den Pin D33.',ziel:['D33'],blick:'POBEN',danach:'Gefunden. Die Reihenfolge ist wild durcheinander, lies immer die Beschriftung.'},
  {art:'frage',titel:'Dein Board sieht etwas anders aus. Ist das schlimm?',text:'Es gibt den ESP32 von vielen Herstellern.',blick:'BOARD',strom:true,antworten:[['Ja, dann passt hier nichts','Doch, der Chip ist derselbe.'],['Nein, nur die Pins liegen woanders','Richtig. Es gibt Boards mit 30, 36 oder 38 Pins. Die Nummern bedeuten überall dasselbe.',true],['Ich muss es umlöten','Löten musst du höchstens die Stifte, und die sind meistens schon dran.']]},
 ]},
{id:'esp-pins',board:'esp',titel:'Welche Pins sind sicher?',kurz:'Nicht jeder Pin kann alles',gruppe:'Den ESP32 kennenlernen',start:[],
 kannst:['Du weißt, welche Pins du bedenkenlos nehmen kannst','Du kennst die Pins, die nur zuhören','Du weißt, warum manche Pins beim Start stören'],
 schritte:[
  {art:'info',titel:'Hier musst du genauer hinschauen',text:'Beim Uno war fast jeder Pin gleich. Beim ESP32 haben manche eine <b>Nebenaufgabe</b>. Nimmst du den falschen, startet das Board vielleicht nicht.',blick:'BOARD',strom:true},
  {art:'info',titel:'Die guten Pins',text:'<b>25, 26, 27, 32 und 33</b> können schalten und zuhören und machen nie Ärger. In den Lektionen nehmen wir nur diese.',zeig:{flaeche:['PGUTO']},blick:'BOARD',strom:true},
  {art:'info',titel:'Unten gibt es noch mehr',text:'Auch <b>18, 19, 21, 22 und 23</b> sind sicher. Dazwischen liegen zwei, die du lieber frei lässt.',zeig:{flaeche:['PGUTU','PGUTU2']},blick:'BOARD',strom:true},
  {art:'entdecke',titel:'Vier Pins, die nur zuhören',text:'Tippe beide Teile an.',blick:'BOARD',strom:true,glieder:[
    {n:'Nur Eingang',f:['PNUR'],t:'<b>34, 35, VN und VP</b> können messen und zuhören, aber nichts einschalten. Eine LED geht hier nie an.'},
    {n:'VP und VN',t:'So heißen die Pins 36 und 39 auf dem Board. Im Programm schreibst du trotzdem die Zahl.'}]},
  {art:'entdecke',titel:'Pins mit Nebenaufgabe',text:'Auf dem Board sind sie hier grauer beschriftet. Tippe alle an.',blick:'BOARD',strom:true,glieder:[
    {n:'2, 5, 12, 15',f:['P12','P152','P5'],t:'Der Chip fragt sie <b>beim Einschalten</b> ab. Hängt dort etwas Falsches, startet er nicht oder lässt sich nicht beschreiben.'},
    {n:'TX0 und RX0',f:['PSER'],t:'Darüber spricht das Board mit dem Computer. Frei lassen, sonst klappt das Hochladen nicht.'},
    {n:'14',f:['P14'],t:'Zuckt beim Einschalten kurz. Für eine LED egal, für einen Motor nicht.'}]},
  {art:'tipp',titel:'Du willst eine LED schalten',text:'Tippe auf einen Pin, der dafür sicher ist.',ziel:['D25','D26','D27','D32','D33','D18','D19','D21','D22','D23','D4','D16','D17','D13'],blick:[58,UY,154,EH],danach:'Passt. Der kann schalten und stört beim Start nicht.'},
  {art:'frage',titel:'Deine LED an Pin 34 bleibt dunkel, obwohl das Programm stimmt. Warum?',text:'Schau, wo Pin 34 liegt.',zeig:{pins:['D34']},blick:'BOARD',strom:true,antworten:[['Die LED ist kaputt','Möglich, aber hier liegt es am Pin.'],['Pin 34 kann nur zuhören','Genau. Steck das Kabel auf 25, 26 oder 27 und ändere die Zahl im Programm.',true],['Pin 34 hat 5 Volt','Kein Pin am ESP32 gibt 5 Volt aus, wenn du ihn einschaltest.']]},
 ]},
{id:'esp-volt',board:'esp',titel:'3,3 Volt',kurz:'Warum 5 Volt hier gefährlich sind',gruppe:'Den ESP32 kennenlernen',start:mit(E_LED,E_33,K('k3v','a12','+12','rot')),
 kannst:['Du weißt, dass der ESP32 mit 3,3 Volt arbeitet','Du weißt, was VIN ist','Du erkennst, welche Bauteile passen'],
 schritte:[
  {art:'info',titel:'Weniger als beim Uno',text:'Ein eingeschalteter Pin liefert hier <b>3,3 Volt</b> statt 5. Die LED hängt gerade an 3V3 und leuchtet trotzdem gut.',zeig:{pins:['3V3']},blick:'alles',strom:true},
  {art:'entdecke',titel:'Zwei Anschlüsse für Strom',text:'Tippe beide an.',blick:'BOARD',strom:true,glieder:[
    {n:'3V3',f:['P33'],t:'Gibt 3,3 Volt ab. Den nimmst du für Drehregler, Sensoren und alles, was einen Pin berührt.'},
    {n:'VIN',f:['PVIN'],t:'Steckt das USB-Kabel, liegen hier fast <b>5 Volt</b> an. Nur für Teile, die 5 Volt brauchen, zum Beispiel einen Servo.'}]},
  {art:'info',titel:'Die wichtigste Regel',text:'Ein Pin des ESP32 verträgt <b>höchstens 3,3 Volt</b>. Bekommt er 5, kann er für immer kaputtgehen. Der Uno verzeiht das, der ESP32 nicht.',zeig:{flaeche:['POBEN','PUNTEN']},blick:'BOARD',strom:true},
  {art:'versuch',titel:'Hier darfst du es ausprobieren',text:'Im Simulator geht nichts kaputt. Drücke den Knopf und verbinde VIN mit Pin 25.',knopf:'5 Volt an Pin 25',blick:'alles',strom:true,weg:['led','r','gnd','v33','k3v'],teile:()=>[K('boes','VIN','D25','rot')],pins:['D25'],danach:'Im echten Leben wäre der Pin jetzt wahrscheinlich hin, vielleicht das ganze Board.'},
  {art:'frage',titel:'Ein Sensor braucht 5 Volt und gibt auch 5 Volt zurück. Darf er direkt an einen Pin?',text:'Es zählt, was beim Pin ankommt.',blick:'BOARD',strom:true,antworten:[['Ja, kurz geht das schon','Schon ein kurzer Moment kann reichen.'],['Nein, die 5 Volt müssen erst kleiner werden','Richtig. Zwei Widerstände als Spannungsteiler machen daraus 3,3 Volt. Oder du nimmst gleich einen Sensor für 3,3 Volt.',true],['Ja, der Regler schützt den Pin','Der Regler macht nur die Versorgung. Die Pins sind ungeschützt.']]},
  {art:'frage',titel:'Warum leuchtet eine blaue LED hier schwächer als am Uno?',text:'Eine blaue LED braucht selbst ungefähr 3 Volt.',blick:'BOARD',strom:true,antworten:[['Von 3,3 Volt bleibt kaum etwas übrig','Genau. Rot, Gelb und Grün brauchen nur etwa 2 Volt und leuchten kräftig.',true],['Der ESP32 mag kein Blau','Es liegt an der Spannung.'],['Das WLAN zieht den Strom ab','Das WLAN braucht Strom, aber daran liegt es nicht.']]},
 ]},
/* ---------- VS Code ---------- */
{id:'esp-vscode',board:'esp',titel:'Das Programm VS Code',kurz:'Einrichten und zurechtfinden',gruppe:'Mit VS Code arbeiten',start:[],
 kannst:['Du weißt, wie du VS Code einrichtest','Du findest dich im Fenster zurecht','Du kennst die Knöpfe ganz unten'],
 schritte:[
  {art:'info',titel:'Schreibprogramm für Programme',text:'<b>VS Code</b> (Visual Studio Code) ist kostenlos und kommt von Microsoft. Es läuft auf Windows, Mac und Linux. Die Arduino IDE kann den ESP32 auch, aber VS Code hilft dir beim Schreiben viel mehr.',blick:'BOARD',strom:true},
  {art:'entdecke',titel:'Einmal einrichten',text:'Am Computer brauchst du drei Schritte. Tippe sie der Reihe nach an.',blick:'BOARD',strom:true,glieder:[
    {n:'1. VS Code laden',t:'Auf <b>code.visualstudio.com</b> herunterladen und installieren. Fragt es nach einer Anmeldung, kannst du sie überspringen.'},
    {n:'2. Erweiterung',t:'Links auf das Symbol mit den <b>vier Quadraten</b>, nach <b>pioarduino</b> suchen und auf <b>Install</b> klicken. Damit lernt VS Code den ESP32 kennen.'},
    {n:'3. Neu starten',t:'Meldet sie „Finished“, VS Code schließen und wieder öffnen. Beim ersten Projekt lädt sie noch mehrere Gigabyte. Das dauert, aber nur einmal.'}]},
  {art:'entdecke',titel:'Das Fenster',text:'So sieht es aus. Tippe alle vier Bereiche an.',foto:'vsc-fenster',glieder:[
    {n:'Leiste links',r:[0.9,6.5,7.6,87.5],t:'Hier wechselst du, was daneben steht: Dateien, Suche, Erweiterungen.'},
    {n:'Dateien',r:[8.8,7.3,34.9,35],t:'Alles, was zu deinem Projekt gehört. Ein Klick öffnet eine Datei.'},
    {n:'Dein Programm',r:[44.8,6.6,54.2,64],t:'Hier schreibst du. Die Farben kennst du aus dem Brotbrett.'},
    {n:'Leiste unten',r:[2.7,94.7,92,4.6],t:'Hier sind die Knöpfe zum Prüfen und Hochladen.'}]},
  {art:'klick',titel:'Wo bekommst du Erweiterungen?',text:'Tippe auf das Symbol mit den <b>vier Quadraten</b>.',foto:'vsc-fenster',ziel:[1.4,39.1,6.2,6.4],danach:'Dort suchst du nach pioarduino. Einmal installiert, bleibt sie da.',daneben:'Such links in der schmalen Leiste, vier kleine Quadrate.'},
  {art:'entdecke',titel:'Die wichtigsten Knöpfe',text:'Sie sitzen ganz unten. Tippe alle vier an.',foto:'vsc-fenster',glieder:[
    {n:'Haken',r:[26.2,95,4,4.1],t:'<b>Prüfen.</b> Übersetzt dein Programm und sucht Fehler, ganz ohne Board.'},
    {n:'Pfeil',r:[31.8,95,4,4.1],t:'<b>Hochladen.</b> Prüft und schickt das Programm dann auf den ESP32.'},
    {n:'Mülleimer',r:[37.5,95,4,4.1],t:'<b>Aufräumen.</b> Löscht nur das Übersetzte, nie dein Programm. Hilft, wenn etwas klemmt.'},
    {n:'Stecker',r:[48.6,95,4,4.1],t:'<b>Monitor.</b> Zeigt, was das Board mit Serial.println schreibt.'}]},
  {art:'frage',titel:'Du willst nur wissen, ob dein Programm Fehler hat. Welcher Knopf?',text:'Das Board liegt noch in der Schublade.',blick:'BOARD',antworten:[['Der Haken','Genau. Prüfen klappt ohne Board.',true],['Der Pfeil','Der will hochladen und sucht dafür ein Board.'],['Der Stecker','Der zeigt nur, was ein angeschlossenes Board schreibt.']]},
 ]},
{id:'esp-projekt',board:'esp',titel:'Dein erstes Projekt',kurz:'Ein Ordner, zwei Dateien',gruppe:'Mit VS Code arbeiten',start:[],
 kannst:['Du weißt, was in einen Projektordner gehört','Du verstehst die Datei platformio.ini','Du kannst ein neues Projekt anfangen'],
 schritte:[
  {art:'info',titel:'Ein Projekt ist ein Ordner',text:'In VS Code öffnest du nie nur eine Datei, sondern immer den <b>ganzen Ordner</b>: oben im Menü <b>File</b>, dann <b>Open Folder</b>. Für jede Idee ein eigener Ordner.',blick:'BOARD',strom:true},
  {art:'entdecke',titel:'Was liegt im Ordner?',text:'Dieser heißt led-blinkt. Tippe alle drei an.',foto:'vsc-fenster',glieder:[
    {n:'src/main.cpp',r:[12.7,29.5,30.2,3.9],t:'<b>Dein Programm.</b> Es muss im Ordner src liegen. In der Arduino IDE endet die Datei auf .ino, hier auf .cpp.'},
    {n:'platformio.ini',r:[10.5,37.6,32.4,3.8],t:'<b>Die Einstellungen:</b> welches Board, welches Tempo.'},
    {n:'.pio',r:[11.4,17.6,31.5,3.7],t:'Legt VS Code selbst an. Nichts darin ändern.'}]},
  {art:'klick',titel:'Öffne die Einstellungen',text:'Tippe auf die Datei <b class="mono">platformio.ini</b>.',foto:'vsc-fenster',ziel:[10.5,37.6,32.4,3.8],danachFoto:'vsc-ini',danach:'Fünf Zeilen, mehr braucht es nicht. Die erste mit dem Strichpunkt ist nur eine Notiz.',daneben:'Links bei den Dateien, mit dem kleinen orangen Kopf davor.'},
  {art:'zerlege',titel:'Zeile für Zeile',text:'Tippe die Teile an. Du schreibst sie nur einmal, danach kopierst du sie.',zeile:'[env:esp32dev]\nplatform = https:…\nboard = esp32dev\nframework = arduino\nmonitor_speed = 115200',teile:[{s:'[env:esp32dev]',t:'Ein Name für diese Einstellungen.'},{s:'platform = https:…',t:'Von hier holt sich pioarduino alles für den ESP32. Die ganze Adresse steht auf der Seite von pioarduino, zum Kopieren.'},{s:'board = esp32dev',t:'<b>Dein Board.</b> esp32dev passt für die meisten einfachen ESP32-Boards.'},{s:'framework = arduino',t:'Du benutzt die Befehle, die du vom Arduino kennst.'},{s:'monitor_speed = 115200',t:'Das Tempo für den Monitor. Es muss zu <b>Serial.begin(115200)</b> passen.'}]},
  {art:'finde',titel:'Welche Zeile gibt es nur in VS Code?',text:'In der Arduino IDE dürfte sie fehlen.',zeile:BLINK_ESP,zeilen:[1],danach:'Vergiss sie nicht. Ohne sie kennt VS Code weder pinMode noch HIGH.',daneben:'Diese Zeile brauchst du überall. Schau ganz oben.'},
  {art:'frage',titel:'Du hast eine neue Idee. Was ist am einfachsten?',text:'led-blinkt soll so bleiben, wie es ist.',blick:'BOARD',strom:true,antworten:[['Den Ordner kopieren und umbenennen','Richtig. Dann in VS Code mit Open Folder öffnen und main.cpp ändern. Alles andere passt schon.',true],['Alles in dieselbe main.cpp schreiben','Dann gäbe es setup und loop doppelt, das geht nicht.'],['VS Code neu installieren','Das ist nie nötig.']]},
 ]},
{id:'esp-hochladen',board:'esp',titel:'Prüfen und Hochladen',kurz:'Vom Text zum Blinken',gruppe:'Mit VS Code arbeiten',start:mit(E_LED,P26),
 kannst:['Du prüfst ein Programm','Du bringst es auf den ESP32','Du weißt, was du tust, wenn es nicht klappt'],
 schritte:[
  {art:'klick',titel:'Erst prüfen',text:'Tippe unten auf den <b>Haken</b>.',foto:'vsc-fenster',ziel:[26.2,95,4,4.1],danachFoto:'vsc-ok',danach:'Unten geht ein Bereich auf. Steht dort <b>SUCCESS</b>, ist alles richtig geschrieben.',daneben:'Ganz unten in der Leiste, der kleine Haken.'},
  {art:'entdecke',titel:'Was steht da alles?',text:'Tippe beide Stellen an.',foto:'vsc-ok',glieder:[
    {n:'RAM und Flash',r:[12.5,76.4,78.8,5],t:'So viel Speicher ist belegt. RAM ist für Variablen, Flash für das Programm. Da ist noch viel Platz.'},
    {n:'SUCCESS',r:[12.5,81.9,84.5,2.7],t:'<b>Geschafft.</b> Dahinter steht, wie lange es gedauert hat. Beim ersten Mal sind es Minuten, danach Sekunden.'}]},
  {art:'klick',titel:'Jetzt hochladen',text:'Das Board hängt am USB-Kabel. Tippe auf den <b>Pfeil</b> neben dem Haken.',foto:'vsc-fenster',ziel:[31.8,95,4,4.1],startet:BLINK_ESP,blick:[62,30,100,48],danach:'Das Programm ist drauf und startet sofort. Am Computer dauert das ein paar Sekunden.',daneben:'Gleich rechts neben dem Haken, der Pfeil nach rechts.'},
  {art:'info',titel:'Es bleibt drauf',text:'Wie beim Uno: Zieh das Kabel ab, steck ein Netzteil an, und es blinkt weiter.',laeuft:BLINK_ESP},
  {art:'entdecke',titel:'Es klappt nicht?',text:'Das passiert allen mal. Tippe die drei häufigsten Gründe an.',strom:true,glieder:[
    {n:'Das Kabel',t:'Viele Ladekabel haben <b>keine Leitungen für Daten</b>. Das Board leuchtet, aber der Computer sieht es nicht. Nimm ein anderes Kabel.'},
    {n:'Der Treiber',t:'Sieht Windows das Board nicht, fehlt oft der Treiber für den USB-Chip. Lies ab, was darauf steht: <b>CP2102</b> oder <b>CH340</b>.'},
    {n:'Die Taste BOOT',t:'Steht dort lange <b>Connecting…</b>, halte BOOT gedrückt, bis die Übertragung anfängt.'}]},
  {art:'tipp',titel:'Im Fenster steht seit einer Weile „Connecting…“',text:'Welche Taste hältst du jetzt gedrückt? Tippe sie an.',ziel:'BOOT',blick:'BOARD',danach:'Genau. Loslassen, sobald Prozentzahlen erscheinen.'},
 ]},
{id:'esp-fehler',board:'esp',titel:'Fehler finden',kurz:'Rote Zeilen und der Monitor',gruppe:'Mit VS Code arbeiten',start:[],
 kannst:['Du liest eine Fehlermeldung','Du findest die Zeile, in der es hakt','Du kennst den Monitor in VS Code'],
 schritte:[
  {art:'info',titel:'Fehler sind normal',text:'Auch Profis sehen jeden Tag rote Zeilen. Wichtig ist nur, dass du weißt, <b>wo du hinschauen musst</b>.',strom:true},
  {art:'entdecke',titel:'Hier fehlt etwas',text:'Tippe die drei Stellen an.',foto:'vsc-fehler',glieder:[
    {n:'Rote Welle',r:[22.2,29.4,35,8.2],t:'VS Code unterstreicht, wo es stutzig wird. Das siehst du schon beim Schreiben.'},
    {n:'Die Meldung',r:[12.5,56.2,66,15.5],t:'<b>Was falsch ist und wo.</b> Darunter steht deine Zeile, und der kleine Pfeil zeigt auf die Stelle.'},
    {n:'FAILED',r:[12.5,74,83.2,2.7],t:'Das Gegenteil von SUCCESS. Es wurde <b>nichts hochgeladen</b>, auf dem Board läuft noch das alte Programm.'}]},
  {art:'zerlege',titel:'So liest du die Meldung',text:'Tippe die Teile an.',zeile:"main.cpp:4:22: error: expected ';' before '}'",teile:[{s:'main.cpp',t:'In dieser <b>Datei</b>.'},{s:':4:22',t:'<b>Zeile 4</b>, an der 22. Stelle. Die Zeile ist das Wichtigste.'},{s:'error',t:'Ein Fehler. Steht hier <b>warning</b>, ist es nur ein Hinweis, das Programm läuft trotzdem.'},{s:"expected ';'",t:'Hier wurde ein <b>Strichpunkt</b> erwartet.'},{s:"before '}'",t:'Er fehlt <b>vor der Klammer</b> in der nächsten Zeile.'}]},
  {art:'finde',titel:'Wo fehlt der Strichpunkt?',text:'Tippe auf die Zeile, die du ändern musst.',zeile:BLINK_ESP.replace('OUTPUT);','OUTPUT)'),zeilen:[4],danach:'Genau, Zeile 4. Manchmal zeigt die Meldung erst auf die Zeile danach. Schau deshalb immer auch <b>eine Zeile höher</b>.',daneben:'Schau dir die Zeilenenden an. Wo steht kein Strichpunkt?'},
  {art:'frage',titel:'Es kommen 20 Fehler auf einmal. Wo fängst du an?',text:'Oft löst ein Fehler viele andere aus.',strom:true,antworten:[['Beim ersten','Richtig. Beheben, wieder auf den Haken, und meistens sind die anderen auch weg.',true],['Beim letzten','Der ist oft nur eine Folge vom ersten.'],['Von vorne neu schreiben','So schlimm ist es fast nie.']]},
  {art:'code',titel:'Der Monitor hilft auch',text:'In VS Code öffnet ihn der <b>Stecker</b> unten. Hier siehst du ihn unter dem Programm. Spiele ab.',monitor:true,fertig:'text',code:`${KOPF}int runde = 0;

void setup() {
  Serial.begin(115200);
}

void loop() {
  runde = runde + 1;
  Serial.print("Runde ");
  Serial.println(runde);
  delay(400);
}`,danach:'So siehst du von außen, was dein Programm gerade macht.'},
  {art:'frage',titel:'Im Monitor stehen nur wirre Zeichen. Was ist los?',text:'Das Programm sagt Serial.begin(115200).',strom:true,antworten:[['Die Tempos passen nicht zusammen','Genau. In platformio.ini muss <b>monitor_speed = 115200</b> stehen, dieselbe Zahl.',true],['Das Board spricht eine andere Sprache','Es schickt normale Buchstaben, sie werden nur im falschen Takt gelesen.'],['Das Kabel ist zu kurz','Daran liegt es nicht.']]},
 ]},
/* ---------- Programmieren ---------- */
{id:'esp-led',board:'esp',titel:'LED und Taster',kurz:'Bekannte Befehle, neue Pins',gruppe:'Programmieren',start:mit(E_LED),
 kannst:['Du schaltest eine LED am ESP32','Du fragst einen Taster ab','Du weißt, warum ganz oben Arduino.h steht'],
 schritte:[
  {art:'info',titel:'Eine Zeile mehr als beim Uno',text:'In VS Code steht ganz oben immer <b class="mono">#include &lt;Arduino.h&gt;</b>. Damit kennt das Programm die Befehle. Die Arduino IDE macht das unsichtbar für dich.'},
  {art:'stecke',titel:'Verbinde die LED mit Pin 26',teile:[{...P26,sag:'Vom Board zum langen Bein der LED.'}]},
  {art:'code',titel:'Es blinkt',text:'Den Rest kennst du. Nur die Zahl vom Pin ist neu. Spiele ab.',code:BLINK_ESP,fertig:'zeilen',danach:'Dasselbe Programm würde auch am Uno laufen, mit einem anderen Pin.'},
  {art:'finde',titel:'Welche Zeile legt fest, dass Pin 26 schaltet?',text:'Tippe sie an.',zeile:BLINK_ESP,zeilen:[4],danach:'<b class="mono">OUTPUT</b> heißt Ausgang. Das gehört nach setup, einmal reicht.',daneben:'Diese Zeile macht etwas anderes. Such das Wort OUTPUT.'},
  {art:'stecke',titel:'Jetzt der Taster',teile:[{...E_TA[0],sag:'Er sitzt über der Rille.'},{...E_TA[1],sag:'Eine Seite geht an die Minus-Schiene.'},{...E_TA[2],sag:'Die andere Seite an Pin 33.'}]},
  {art:'code',titel:'Der Taster schaltet die LED',text:'Spiele ab und halte den Taster gedrückt.',code:E_TASTER,fertig:'druck',danach:'Wie beim Uno: <b class="mono">INPUT_PULLUP</b> heißt, gedrückt ist LOW.'},
  {art:'aufgabe',titel:'Andersherum, bitte',text:'Die LED soll leuchten und beim Drücken <b>ausgehen</b>. Tippe auf ein grünes Wort.',code:E_TASTER,ab:'void loop',wichtig:[/digitalWrite\(26, (HIGH|LOW)/g],danach:'Geschafft. HIGH und LOW getauscht, fertig.',
    pruefe:c=>{const p=probe(mit(E_LED,P26,...E_TA),c,1200,[[600,{t:1}]]);if(p.fehler)return p;const a=hellBei(p.led.led,500)>.2,b=hellBei(p.led.led,1100)>.2;return a&&!b||(a&&b?'Jetzt leuchtet sie immer. Ändere auch die andere Zeile.':!a&&!b?'Jetzt bleibt sie immer dunkel. Ändere auch die andere Zeile.':'Noch leuchtet sie beim Drücken.')}},
 ]},
{id:'esp-messen',board:'esp',titel:'Messen bis 4095',kurz:'Feiner als beim Uno',gruppe:'Programmieren',start:mit(E_LED,P26),
 kannst:['Du misst eine Spannung am ESP32','Du weißt, warum die Zahl bis 4095 geht','Du weißt, welche Pins messen'],
 schritte:[
  {art:'info',titel:'Viermal so fein',text:'Der Uno macht aus 0 bis 5 Volt eine Zahl bis 1023. Der ESP32 macht aus <b>0 bis 3,3 Volt</b> eine Zahl bis <b>4095</b>.',blick:'BOARD',strom:true},
  {art:'info',titel:'Welche Pins messen?',text:'Nimm <b>32, 33, 34 oder 35</b>. Einige andere können es auch, aber nicht, solange das WLAN an ist. Mit diesen klappt es immer.',zeig:{flaeche:['PMESS']},blick:'BOARD',strom:true},
  {art:'stecke',titel:'Drehregler anschließen',teile:[{...E_POTI[0],sag:'Die drei Beine kommen nebeneinander.'},{...E_33,sag:'Strom für die Plus-Schiene, und zwar 3,3 Volt. Nicht VIN!'}],rest:E_POTI.slice(1)},
  {art:'code',titel:'Schau dir die Zahlen an',text:'Spiele ab und drehe am Regler.',code:E_MONITOR,monitor:true,fertig:'dreh',danach:'Ganz links 0, ganz rechts 4095.'},
  {art:'zerlege',titel:'Eine neue Zahl in setup',text:'Tippe die Teile an.',zeile:'Serial.begin(115200);',teile:[{s:'Serial.begin',t:'Öffnet die Verbindung zum Computer, wie beim Uno.'},{s:'115200',t:'Das <b>Tempo</b>. Beim ESP32 ist 115200 üblich. In VS Code muss dieselbe Zahl eingestellt sein, sonst siehst du nur wirre Zeichen.'}]},
  {art:'frage',titel:'Der Regler steht genau in der Mitte. Welche Zahl kommt ungefähr heraus?',text:'Von 0 bis 4095.',strom:true,antworten:[['512','Das wäre die Mitte beim Uno.'],['2048','Richtig, die Hälfte von 4095. An einem echten ESP32 darf es um hundert oder zweihundert daneben liegen, er misst nicht ganz genau.',true],['1,65','So viel Volt liegen an. Gefragt ist die Zahl im Programm.']]},
  {art:'aufgabe',titel:'Ab der Mitte leuchtet die LED',text:'Das Programm ist noch für den Uno geschrieben. Passe die <b>grüne Zahl</b> an.',code:`${KOPF}void setup() {
  pinMode(26, OUTPUT);
}

void loop() {
  int wert = analogRead(34);
  if (wert > 512) {
    digitalWrite(26, HIGH);
  } else {
    digitalWrite(26, LOW);
  }
}`,wichtig:[/wert > (\d+)/g],danach:'Jetzt schaltet sie in der Mitte um.',
    pruefe:c=>{const t=mit(E_LED,P26,E_33,...E_POTI),f=x=>probe(t,c,300,[],{poti:x}),a=f(.4),b=f(.6);if(a.fehler)return a;const h=p=>hellBei(p.led.led,290)>.2;return !h(a)&&h(b)||(h(a)?'Sie geht noch zu früh an. Die Mitte liegt bei etwa 2048.':'Jetzt geht sie zu spät an. Die Mitte liegt bei etwa 2048.')}},
 ]},
{id:'esp-dimmen',board:'esp',titel:'Dimmen',kurz:'Fast jeder Pin kann es',gruppe:'Programmieren',start:mit(E_LED,P26,E_33,...E_POTI),
 kannst:['Du dimmst eine LED am ESP32','Du rechnest 4095 in 255 um','Du schreibst einen eigenen Befehl an die richtige Stelle'],
 schritte:[
  {art:'info',titel:'Keine Pins mit Schlange',text:'Beim Uno können nur sechs Pins dimmen. Beim ESP32 geht es mit <b>jedem, der schalten kann</b>.',strom:true},
  {art:'luecke',titel:'Der Regler dimmt die LED',text:'Gemessen wird bis 4095, gedimmt wird bis 255. Setze die Zahlen ein.',code:E_DIMM.replace('0, 4095, 0, 255','0, ⟦4095⟧, 0, ⟦255⟧'),wahl:['255','4095'],danach:'Genau. <b class="mono">map</b> rechnet den großen Bereich in den kleinen um.'},
  {art:'info',titel:'Eigene Befehle gehören nach oben',text:'In der Arduino IDE darf ein eigener Befehl irgendwo stehen. In VS Code muss er <b>über</b> der Stelle stehen, die ihn benutzt. Das Programm wird von oben nach unten gelesen.',strom:true},
  {art:'code',titel:'So ist es richtig',text:'<b class="mono">pulsieren</b> steht über loop. Spiele ab.',code:`${KOPF}void pulsieren() {
  for (int i = 0; i < 255; i++) {
    analogWrite(26, i);
    delay(4);
  }
  for (int i = 255; i > 0; i--) {
    analogWrite(26, i);
    delay(4);
  }
}

void setup() {
  pinMode(26, OUTPUT);
}

void loop() {
  pulsieren();
}`,fertig:'zeilen',danach:'Heller, dunkler, heller. Wie ein ruhiger Atem.'},
  {art:'frage',titel:'VS Code meldet: „pulsieren was not declared in this scope“. Was heißt das?',text:'Der Befehl steht im Programm, aber ganz unten.',antworten:[['Den Befehl gibt es an dieser Stelle noch nicht','Genau. Schiebe ihn nach oben, über loop. Dieselbe Meldung kommt auch bei einem Tippfehler im Namen.',true],['Die LED ist falsch angeschlossen','Von der Schaltung weiß VS Code nichts.'],['Das Board ist nicht verbunden','Die Meldung kommt schon beim Prüfen, ganz ohne Board.']]},
 ]},
/* ---------- WLAN ---------- */
{id:'esp-wlan',board:'esp',titel:'Was passiert im WLAN?',kurz:'Router, Adresse, Anfrage',gruppe:'WLAN',start:mit(E_LED,P26),
 kannst:['Du weißt, was der Router macht','Du weißt, was eine IP-Adresse ist','Du weißt, wie eine Webseite aufs Handy kommt'],
 schritte:[
  {art:'info',titel:'Der Router ist der Treffpunkt',text:'Handy, Computer und ESP32 melden sich alle beim <b>Router</b> an. Er reicht die Nachrichten zwischen ihnen weiter. Fürs Basteln zu Hause brauchst du kein Internet, nur das WLAN.',zeig:{flaeche:['ANTENNE']},blick:'BOARD',strom:true},
  {art:'info',titel:'Jeder bekommt eine Adresse',text:`Beim Anmelden gibt der Router jedem Gerät eine <b>IP-Adresse</b>, zum Beispiel <b class="mono">${WLAN.ip}</b>. Damit findet man es im Netz, wie mit einer Hausnummer.`,blick:'BOARD',strom:true},
  {art:'kette',titel:'So kommt eine Seite aufs Handy',text:'Schau zu, wie die Nachricht wandert.',danach:'Das passiert bei jeder Webseite, die du öffnest. Nur steht der Server dann nicht auf deinem Tisch.',blick:'BOARD',glieder:[{n:'Handy fragt',zeig:{}},{n:'Router',zeig:{}},{n:'ESP32',zeig:{flaeche:['ANTENNE']}},{n:'Antwort',zeig:{flaeche:['CHIP']}}]},
  {art:'entdecke',titel:'Drei Wörter, die gleich vorkommen',text:'Tippe alle an.',blick:'BOARD',strom:true,glieder:[
    {n:'Server',t:'Ein Gerät, das wartet und antwortet. Hier ist das dein ESP32.'},
    {n:'Anfrage',t:'Das Handy sagt: Gib mir die Seite. Auf Englisch heißt das <b>Request</b>.'},
    {n:'HTML',t:'Die Sprache, in der Webseiten geschrieben sind. Ein paar Wörter davon reichen dir.'}]},
  {art:'frage',titel:'Dein Handy ist unterwegs im Mobilfunk. Erreicht es den ESP32 zu Hause?',text:'Die Adresse gilt nur im eigenen WLAN.',blick:'BOARD',strom:true,antworten:[['Ja, mit der IP-Adresse','Diese Adresse kennt nur dein Router zu Hause.'],['Nein, nur im selben WLAN','Richtig. Und das ist gut so, sonst könnte jeder deine Lampe schalten.',true],['Nur mit Bluetooth','Bluetooth reicht nur ein paar Meter.']]},
 ]},
{id:'esp-verbinden',board:'esp',titel:'Mit dem WLAN verbinden',kurz:'Anmelden und Adresse anzeigen',gruppe:'WLAN',start:mit(E_LED,P26),
 kannst:['Du meldest den ESP32 im WLAN an','Du wartest, bis die Verbindung steht','Du findest seine Adresse heraus'],
 schritte:[
  {art:'info',titel:'Eine Bibliothek für WLAN',text:'Unter Arduino.h kommt eine zweite Zeile: <b class="mono">#include &lt;WiFi.h&gt;</b>. Sie bringt alle Befehle für das WLAN mit.',strom:true},
  {art:'zerlege',titel:'Anmelden mit einer Zeile',text:'Tippe die Teile an.',zeile:`WiFi.begin("${WLAN.name}", "${WLAN.pass}");`,teile:[{s:'WiFi.begin',t:'Meldet das Board im WLAN an.'},{s:`"${WLAN.name}"`,t:'Der <b>Name</b> des Netzes, genau so geschrieben wie am Handy. Das hier ist ein erfundenes Netz nur für die App.'},{s:`"${WLAN.pass}"`,t:'Das <b>Passwort</b>. Am echten Board steht hier deins. In dieser App brauchst du es nie, gib es hier auch nicht ein.'}]},
  {art:'zerlege',titel:'Warten, bis es klappt',text:'Die Anmeldung dauert ein paar Sekunden. So lange dreht das Programm Runden.',zeile:'while (WiFi.status() != WL_CONNECTED) {\n  delay(300);\n  Serial.print(".");\n}',teile:[{s:'while',t:'<b>Solange</b> das in der Klammer stimmt, wird wiederholt.'},{s:'WiFi.status()',t:'Fragt: Wie steht es um die Verbindung?'},{s:'!= WL_CONNECTED',t:'<b class="mono">!=</b> heißt „ist nicht“. Also: solange noch <b>nicht verbunden</b>.'},{s:'Serial.print(".")',t:'Schreibt einen Punkt pro Runde. So siehst du, dass das Board noch lebt.'}]},
  {art:'code',titel:'Verbinde dich',text:'Spiele ab und schau in den Monitor.',code:E_FUNK,monitor:true,fertig:'ip',danach:'Das ist die Adresse, unter der dein Board zu finden ist. Zu Hause sieht sie ähnlich aus.'},
  {art:'aufgabe',titel:'Hier kommen nur Punkte',text:'Das Passwort ist falsch, es heißt <b class="mono">'+WLAN.pass+'</b>. Bessere es mit dem Stift aus.',code:E_FUNK.replace(WLAN.pass,'steckbret'),monitor:true,danach:'Verbunden. Endlose Punkte heißen fast immer: Name oder Passwort stimmt nicht.',
    pruefe:c=>{const p=probe([],c,3500);return p.fehler?p:p.text.includes(WLAN.ip)||'Das Board kommt noch nicht ins Netz. Achte auf jeden Buchstaben.'}},
  {art:'frage',titel:'Zu Hause klappt es nicht, obwohl das Passwort stimmt. Was ist eine häufige Ursache?',text:'Der ESP32 kennt nicht jede Art von WLAN.',strom:true,antworten:[['Das WLAN funkt nur mit 5 GHz','Genau. Der klassische ESP32 kann nur 2,4 GHz. Die meisten Router können beides, in den Einstellungen siehst du es.',true],['Das Handy ist auch im WLAN','Das stört nicht, es müssen sogar beide drin sein.'],['Der ESP32 ist zu schnell','Mit dem Tempo hat das nichts zu tun.']]},
  {art:'info',titel:'Pass auf dein Passwort auf',text:'Es steht lesbar im Programm. Wenn du dein Programm jemandem schickst oder ins Internet stellst, lösche es vorher heraus.',strom:true},
 ]},
{id:'esp-seite',board:'esp',titel:'Eine eigene Webseite',kurz:'Dein ESP32 antwortet dem Handy',gruppe:'WLAN',start:mit(E_LED,P26),
 kannst:['Du machst aus dem ESP32 einen kleinen Server','Du verbindest eine Adresse mit einem Befehl','Du schreibst deine erste Zeile HTML'],
 schritte:[
  {art:'info',titel:'Der ESP32 als Server',text:'Dazu kommt noch eine Bibliothek, <b class="mono">WebServer.h</b>. Mit <b class="mono">WebServer server(80);</b> legst du deinen Server an. 80 ist die übliche Nummer für Webseiten.',strom:true},
  {art:'zerlege',titel:'Wer beantwortet was?',text:'Tippe die Teile an.',zeile:'server.on("/", startseite);',teile:[{s:'server.on',t:'Legt fest: <b>Wenn</b> diese Adresse aufgerufen wird, dann mach das.'},{s:'"/"',t:'Der Schrägstrich allein ist die <b>Startseite</b>.'},{s:'startseite',t:'Der Name von deinem eigenen Befehl. Ohne Klammern, denn er soll nicht jetzt laufen, sondern erst bei einem Besuch.'}]},
  {art:'zerlege',titel:'Die Antwort',text:'Tippe die Teile an.',zeile:'server.send(200, "text/plain", "Hallo!");',teile:[{s:'200',t:'Heißt: <b>Alles gut.</b> Die bekannte 404 heißt: Seite nicht gefunden.'},{s:'"text/plain"',t:'Was kommt da? Einfacher Text.'},{s:'"Hallo!"',t:'Das sieht man auf dem Handy.'}]},
  {art:'code',titel:'Ruf deine Seite auf',text:'Spiele ab. Tippe am Handy auf den <b>Pfeil</b>, sobald das Board im WLAN ist.',code:E_SEITE,handy:true,fertig:'seite',danach:'Deine erste eigene Webseite, geliefert von einem Chip für ein paar Euro.'},
  {art:'finde',titel:'Welche Zeile schaut ständig nach, ob jemand zu Besuch kommt?',text:'Sie läuft immer wieder.',zeile:E_SEITE,zeilen:[21],danach:'<b class="mono">handleClient</b> gehört in loop. Client heißt hier Besucher. Fehlt die Zeile, antwortet das Board nie.',daneben:'Such in loop, der Teil läuft immer wieder.'},
  {art:'entdecke',titel:'Ein bisschen HTML',text:'Tippe alle an.',code1:true,strom:true,glieder:[
    {n:'&lt;h1&gt;Hallo&lt;/h1&gt;',t:'Eine große <b>Überschrift</b>. Vorne auf, hinten mit Schrägstrich wieder zu.'},
    {n:'&lt;p&gt;Text&lt;/p&gt;',t:'Ein normaler <b>Absatz</b>.'},
    {n:'"text/html"',t:'Damit weiß das Handy: Das ist eine Webseite und kein einfacher Text.'}]},
  {art:'code',titel:'Jetzt mit Überschrift',text:'Nur die Zeile mit <b class="mono">send</b> ist anders. Spiele ab, das Handy ruft die Seite selbst auf.',code:E_HTML,handy:'/',fertig:'seite',danach:'So einfach fängt jede Webseite an.'},
  {art:'info',titel:'Tipp fürs echte Handy',text:'Dort ist die Schrift erst winzig. Setze <b class="mono">&lt;meta name=\'viewport\' content=\'width=device-width\'&gt;</b> an den Anfang der Seite, dann passt die Größe.',strom:true},
 ]},
{id:'esp-schalten',board:'esp',titel:'Die LED vom Handy schalten',kurz:'Links werden zu Schaltern',gruppe:'WLAN',start:mit(E_LED,P26),
 kannst:['Du schaltest etwas über das WLAN','Du baust eine Seite Stück für Stück zusammen','Du gibst jeder Adresse eine Aufgabe'],
 schritte:[
  {art:'info',titel:'Jeder Schalter ist eine Adresse',text:'Ruft das Handy <b class="mono">/an</b> auf, geht die LED an. Bei <b class="mono">/aus</b> geht sie aus. Mehr steckt nicht dahinter.',strom:true},
  {art:'zerlege',titel:'Ein Link',text:'Darauf tippt man am Handy. Schau dir die Teile an.',zeile:"<a href='/an'>Einschalten</a>",teile:[{s:"<a href=",t:'Hier fängt ein <b>Link</b> an.'},{s:"'/an'",t:'Diese Adresse wird aufgerufen, wenn man darauf tippt.'},{s:'Einschalten',t:'Das steht auf dem Handy.'},{s:'</a>',t:'Hier hört der Link auf.'}]},
  {art:'zerlege',titel:'Die Seite wächst',text:'Lange Seiten setzt man aus Stücken zusammen.',zeile:'String seite = "<h1>Meine LED</h1>";\nseite += "<p>Hallo</p>";',teile:[{s:'String seite',t:'Eine Variable für <b>Text</b>. Sie heißt seite.'},{s:'+=',t:'<b>Hängt hinten an.</b> Was schon darin steht, bleibt.'}]},
  {art:'code',titel:'Schalte die LED',text:'Spiele ab und tippe auf dem Handy auf <b>Einschalten</b>.',code:E_LICHT,handy:'/',fertig:'schalten',danach:'Dein Handy schaltet etwas Echtes. Genau so arbeiten schaltbare Steckdosen.'},
  {art:'kette',titel:'Was gerade passiert ist',text:'Vom Finger bis zum Licht.',danach:'Das alles dauert weniger als eine Zehntelsekunde.',glieder:[{n:'/an',zeig:{}},{n:'Antenne',zeig:{flaeche:['ANTENNE']}},{n:'Pin 26',zeig:{pins:['D26']}},{n:'LED',zeig:{teile:['led']}}]},
  {art:'luecke',titel:'Welcher Befehl gehört wohin?',text:'Setze die Namen und die Adresse ein.',handy:'/',code:E_LICHT.replace('"/an", anschalten','"⟦/an⟧", ⟦anschalten⟧').replace('"/aus", ausschalten','"/aus", ⟦ausschalten⟧'),wahl:['ausschalten','/an','anschalten'],danach:'Alles verbunden. Probier es am Handy gleich aus.'},
  {art:'frage',titel:'Zwei Leute haben die Seite offen. Einer schaltet ein. Was sieht der andere?',text:'Das Handy fragt nur, wenn man tippt oder neu lädt.',strom:true,antworten:[['Die LED leuchtet, seine Seite bleibt gleich','Richtig. Seine Seite erfährt erst beim nächsten Laden davon.',true],['Seine Seite lädt sich neu','Von allein tut sie das nicht. Wie das geht, kommt in der nächsten Lektion.'],['Nichts, die LED gehört dem Ersten','Die LED ist für alle dieselbe.']]},
 ]},
{id:'esp-messwert',board:'esp',titel:'Messwerte aufs Handy',kurz:'Die Seite lädt sich selbst neu',gruppe:'WLAN',start:mit(E_LED,P26),
 kannst:['Du zeigst einen Messwert auf dem Handy','Du lässt die Seite sich selbst neu laden','Du weißt, warum Pin 34 hier die richtige Wahl ist'],
 schritte:[
  {art:'info',titel:'Jetzt antwortet das Board mit Zahlen',text:'Bei jedem Besuch misst der ESP32 frisch und schreibt den Wert in die Seite.',strom:true},
  {art:'stecke',titel:'Erst wieder der Drehregler',teile:[{...E_POTI[0],sag:'Drei Beine nebeneinander.'},{...E_POTI[3],sag:'Die Mitte geht an Pin 34. Der misst auch bei eingeschaltetem WLAN.'}],rest:[E_33,E_POTI[1],E_POTI[2]]},
  {art:'zerlege',titel:'Von allein neu laden',text:'Eine Zeile HTML genügt. Tippe die Teile an.',zeile:"<meta http-equiv='refresh' content='2'>",teile:[{s:'<meta',t:'Eine Anweisung an das Handy. Zu sehen ist sie nicht.'},{s:"'refresh'",t:'Heißt: <b>neu laden</b>.'},{s:"'2'",t:'Alle <b>2 Sekunden</b>.'}]},
  {art:'code',titel:'Drehe und schau aufs Handy',text:'Spiele ab, warte auf die Seite und drehe dann am Regler.',code:E_WERT,handy:'/',fertig:'mehrmals',danach:'Der Wert kommt durch die Luft. So arbeitet auch eine Wetterstation.'},
  {art:'frage',titel:'Warum nicht Pin 26 zum Messen?',text:'Er könnte es eigentlich.',strom:true,antworten:[['Solange das WLAN an ist, misst er nicht','Genau. Das Messteil für 2, 4, 12 bis 15 und 25 bis 27 wird vom WLAN gebraucht. 32 bis 39 haben ein eigenes.',true],['Pin 26 verträgt keine 3,3 Volt','Doch, das vertragen alle.'],['Pin 26 kann nur zuhören','Das gilt für 34, 35, 36 und 39.']]},
  {art:'aufgabe',titel:'Nicht so hektisch',text:'Die Seite soll sich nur alle <b>10 Sekunden</b> neu laden.',code:E_WERT,handy:'/',wichtig:[/content='(\d+)/g],danach:'Für eine Temperatur reicht das locker, und es spart Strom.',
    pruefe:c=>{const p=besuch([E_33,...E_POTI],c,['/']);if(p.fehler)return p;const m=/refresh' content='(\d+)/.exec(p.handy[0]?.[3]||'');return !!m&&(+m[1]===10||(+m[1]<10?'Das ist noch zu schnell. Trage 10 ein.':'Das ist zu langsam. Trage 10 ein.'))||'Das Handy bekommt keine Seite mehr.'}},
 ]},
/* ---------- Projekt ---------- */
{id:'esp-thermometer',board:'esp',titel:'Handy-Thermometer',kurz:'Die Temperatur auf dem Handy',gruppe:'Projekte',symbol:'funkthermo',start:[],
 kannst:['Du hast ein Thermometer gebaut, das man vom Handy abliest','Du verbindest Sensor, Rechnung und Webseite','Du kannst es um eigene Ideen erweitern'],
 schritte:[
  {art:'info',titel:'Das bauen wir',text:'Ein Fühler misst, der ESP32 rechnet, dein Handy zeigt die Grad an. Aus dem Nebenzimmer, ohne App.',blick:'alles',strom:true},
  {art:'stecke',titel:'Den Fühler anschließen',teile:[{...E_WARM[0],sag:'Wie herum, ist egal.'},{...E_WARM[2],sag:'Sein fester Partner mit 10 kΩ, zur Minus-Schiene.'},{...E_WARM[3],sag:'Dazwischen misst Pin 34.'}],rest:[E_WARM[1],E_33,K('gnd','GND1','-7','schwarz')]},
  {art:'code',titel:'Welche Zahlen kommen?',text:'Spiele ab und ändere die <b>Temperatur</b>.',code:E_MONITOR,monitor:true,fertig:'dreh',danach:'Bei 0 Grad sind es etwa 960, bei 50 Grad etwa 3040.'},
  {art:'luecke',titel:'Aus Zahlen werden Grad',text:'Setze die gemessenen Zahlen ein.',code:`${KOPF}void setup() {
  Serial.begin(115200);
}

void loop() {
  int wert = analogRead(34);
  int grad = map(wert, ⟦960⟧, ⟦3040⟧, 0, ⟦50⟧);
  Serial.println(grad);
  delay(500);
}`,wahl:['50','960','3040'],danach:'Aus 960 werden 0 Grad, aus 3040 werden 50. Alles dazwischen rechnet map aus.'},
  {art:'code',titel:'Und jetzt aufs Handy',text:'Alles, was du kennst, in einem Programm. Spiele ab und mach es wärmer.',code:E_RAUM,handy:'/',fertig:'mehrmals',danach:'Es läuft! Am echten Board könnte es jetzt monatelang so weitergehen.'},
  {art:'aufgabe',titel:'Früher warnen',text:'„Lüften!“ soll schon <b>über 22 Grad</b> dastehen.',code:E_RAUM,handy:'/',wichtig:[/grad > (\d+)/g],danach:'Fertig ist dein eigenes Raumthermometer.',
    pruefe:c=>{const t=mit(E_WARM,E_33,K('gnd','GND1','-7','schwarz')),f=x=>besuch(t,c,['/'],{warm:x}),a=f(20),b=f(24);if(a.fehler)return a;const w=p=>/Lüften/.test(p.handy[0]?.[3]||'');return !w(a)&&w(b)||(w(a)?'Jetzt warnt es zu früh.':'Bei 24 Grad fehlt die Warnung noch.')}},
  {art:'frage',titel:'Was brauchst du, um es wirklich in ein anderes Zimmer zu stellen?',text:'Das Programm ist schon auf dem Board.',strom:true,antworten:[['Einen Computer daneben','Den brauchst du nur zum Hochladen.'],['Ein USB-Netzteil und WLAN-Empfang','Genau, ein altes Handy-Ladegerät reicht. Der Rest läuft von allein.',true],['Ein langes Kabel zum Handy','Das WLAN ist dein Kabel.']]},
 ]});
