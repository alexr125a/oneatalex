/* Die Boards, die das Brotbrett kennt: der Arduino Uno (5 Volt) und der ESP32 (3,3 Volt, mit WLAN).
   Hier steht alles, worin sie sich beim Rechnen unterscheiden. Die Zeichnungen dazu stehen in brett.js (BILD).
   BOARD = das Board, um das es gerade geht. Gewechselt wird nur mit nimmBoard('uno' | 'esp') in brett.js.
     volt   so viel liefert ein eingeschalteter Pin · an = ab hier liest digitalRead HIGH · max = mehr Volt verträgt ein Pin nicht (leer: egal)
     adc    größte Zahl von analogRead · bit = Größe von int · pull = innerer Widerstand von INPUT_PULLUP in Ohm
     quellen [[Ort, Volt, Innenwiderstand], …] · fuenf = der Ort mit 5 Volt
     ort(nr) → Name des Lochs · nr(ort) → Nummer im Programm · name(nr) = so heißt der Pin in Texten
     pins   alle Nummern, die es gibt · pwm = können dimmen · nurEin = können nur zuhören · analog = können messen, keinWlan = diese davon nicht bei eingeschaltetem WLAN
     lampe  Pin der eingebauten Lampe · streng = Regeln einer .cpp-Datei: <Arduino.h> muss da sein, eigene Befehle müssen über ihrer Benutzung stehen */
const FEST={HIGH:1,LOW:0,INPUT:0,OUTPUT:1,INPUT_PULLUP:2,PI:Math.PI,DEC:10,BIN:2,HEX:16},reicht=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const BOARDS={
  uno:{id:'uno',titel:'Arduino Uno',volt:5,an:2.5,adc:1023,bit:16,pull:35000,quellen:[['5V',5,.3],['VIN',5,.6],['3V3',3.3,1]],fuenf:'5V',lampe:13,
    ort:n=>n<14?'D'+n:'A'+(n-14),nr:o=>o[0]==='D'?+o.slice(1):+o.slice(1)+14,name:n=>n>=14?'A'+(n-14):String(n),
    pins:new Set(reicht(0,19)),pwm:new Set([3,5,6,9,10,11]),nurEin:new Set(),analog:new Set(reicht(14,19)),
    konst:{...FEST,LED_BUILTIN:13,A0:14,A1:15,A2:16,A3:17,A4:18,A5:19}},
  esp:{id:'esp',titel:'ESP32',volt:3.3,an:2.4,max:3.7,adc:4095,bit:32,pull:45000,quellen:[['3V3',3.3,.4],['VIN',5,.5]],fuenf:'VIN',lampe:2,streng:true,
    ort:n=>'D'+n,nr:o=>+o.slice(1),name:n=>String(n),
    pins:new Set([1,2,3,4,5,12,13,14,15,16,17,18,19,21,22,23,25,26,27,32,33,34,35,36,39]),pwm:new Set([2,4,5,12,13,14,15,16,17,18,19,21,22,23,25,26,27,32,33]),nurEin:new Set([34,35,36,39]),
    analog:new Set([2,4,12,13,14,15,25,26,27,32,33,34,35,36,39]),keinWlan:new Set([2,4,12,13,14,15,25,26,27]),
    konst:{...FEST,WL_CONNECTED:3,A0:36,A3:39,A4:32,A5:33,A6:34,A7:35}}
};
let BOARD=BOARDS.uno;
/* Das WLAN zum Üben. Es gibt es nur im Simulator, deshalb darf das Passwort hier offen stehen */
const WLAN={name:'Werkstatt',pass:'steckbrett',ip:'192.168.178.50'};
