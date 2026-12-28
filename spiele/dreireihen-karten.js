/* Drei Reihen: alle Karten, Völker und fertigen Decks. Nur Daten, keine Regeln und keine Anzeige.
   Ein eigenes Spiel mit eigener Welt, eigenen Figuren und Zeichnungen. Nur das Spielprinzip (drei Reihen, drei Runden, rechtzeitig passen) ist mit Gwint verwandt.

   Eine Einheit: [Name, Reihen, Stärke, Anzahl, Fähigkeit, Held?, kurzer Text zur Figur]
     Reihen: n = Nahkampf, f = Fernkampf, b = Belagerung, nf = darf in beide („wendig“)
     Fähigkeit: spion, heiler, bund (Gefährten), ruf, mut, horn, brand, wandel, raecher oder ''
   Ein Anführer: [Name, Fähigkeit, Text]. Fähigkeiten: chefGeht() und zug() in dreireihen-regeln.js; „halb“ und „sperrt“ wirken von selbst */
const DR_VOLK={
  kron:{name:'Kronland',kurz:'Ritter, Katapulte und treue Gefährten',farbe:'#6f9fe0',kraft:'Kriegsbeute: Gewinnst du eine Runde, ziehst du eine Karte.',
    stil:'Gleiche Karten nebeneinander werden riesig stark. Gut zum Lernen.',
    chefs:{albrecht:['König Albrecht','klar','Vertreibt das ganze Wetter vom Feld.'],mechthild:['Kanzlerin Mechthild','horn-b','Bläst das Horn für die eigene Belagerungs-Reihe.'],gernot:['Burggraf Gernot','brand-b','Verbrennt die stärkste Einheit in der gegnerischen Belagerung, wenn dort mindestens 10 Punkte liegen.']},
    karten:{
      adelind:['Prinzessin Adelind','n',10,1,'',1,'Führt ihre Ritter immer von vorne.'],
      roderich:['Marschall Roderich','n',10,1,'',1,'Hat noch keine Schlacht verschlafen.'],
      ilva:['Meisterschützin Ilva','f',10,1,'',1,'Trifft auch mit verbundenen Augen.'],
      landwehr:['Landwehr','n',1,3,'bund',0,'Einzeln schwach, zusammen eine Mauer.'],
      schildwache:['Schildwache','n',4,3,'bund',0,'Schulter an Schulter weicht hier keiner.'],
      ritter:['Kronritter','n',6,2,'',0,'Glänzende Rüstung, schwere Lanze.'],
      narr:['Hofnarr','n',5,1,'spion',0,'Lacht mit dem Feind und horcht ihn aus.'],
      armbrust:['Armbrustschützen','f',5,3,'bund',0,'Laden, zielen, alle auf einmal.'],
      zauberer:['Hofzauberer','f',6,2,'',0,'Versengt sich gern den eigenen Bart.'],
      kundschafter:['Kundschafterin','f',4,1,'spion',0,'Schläft seit Wochen im fremden Lager.'],
      katapult:['Katapult','b',8,2,'bund',0,'Zwei davon, und die Burg wackelt.'],
      zeugmeister:['Zeugmeister','b',1,3,'mut',0,'Mit ihm schießt jede Maschine besser.'],
      feldscherin:['Feldscherin','b',5,2,'heiler',0,'Flickt jeden wieder zusammen.'],
      turm:['Belagerungsturm','b',6,3,'',0,'Rollt langsam, aber er rollt.']}},
  nacht:{name:'Nachtvolk',kurz:'Vampire, Wölfe und alles, was im Moor wohnt',farbe:'#c4556a',kraft:'Untot: Nach jeder Runde bleibt eine deiner Einheiten auf dem Feld. Welche, entscheidet das Los.',
    stil:'Eine Karte ruft die nächste. Schnell ein volles Feld, aber anfällig für Wetter.',
    chefs:{fuerst:['Fürst der Nacht','horn-n','Bläst das Horn für die eigene Nahkampf-Reihe.'],tod:['Gevatterin Tod','zurueck','Holt eine Einheit vom eigenen Friedhof auf die Hand.'],kraehe:['Sturmkrähe','holt','Sucht eine Wetterkarte aus dem eigenen Stapel und spielt sie sofort.']},
    karten:{
      graf:['Der alte Graf','n',10,1,'',1,'Vierhundert Jahre alt und immer noch schlecht gelaunt.'],
      moorkoenigin:['Moorkönigin','f',10,1,'',1,'Wer ihr Lied hört, findet nicht mehr heim.'],
      ahnin:['Wolfsahnin','n',8,1,'mut',1,'Heult sie, wird das ganze Rudel mutig.'],
      wolf:['Wolfsrudel','n',4,3,'ruf',0,'Kommt nie allein.'],
      strigoi:['Strigoi','n',4,3,'ruf',0,'Steht einer aus dem Grab auf, folgen die anderen.'],
      werwolf:['Werwolf','n',6,3,'',0,'Bei Vollmond bitte nicht stören.'],
      braut:['Blasse Braut','n',4,1,'spion',0,'Tanzt mit dem Feind bis zum Morgengrauen.'],
      hexe:['Moorhexen','f',5,3,'ruf',0,'Drei Schwestern, ein Kessel.'],
      fledermaus:['Fledermäuse','nf',2,3,'',0,'Klein, schnell und überall.'],
      nachtmahr:['Nachtmahr','nf',5,2,'',0,'Sitzt nachts auf deiner Brust.'],
      wasserspeier:['Wasserspeier','f',5,2,'',0,'Tagsüber nur Stein.'],
      totengraeber:['Totengräber','f',1,1,'heiler',0,'Gräbt auch wieder aus.'],
      knochenwerfer:['Knochenwerfer','b',5,2,'',0,'Munition liegt hier genug herum.'],
      grabriese:['Grabriese','b',6,2,'',0,'Trägt seinen Grabstein als Keule.']}},
  berg:{name:'Bergvolk',kurz:'Sagengestalten aus den Alpen',farbe:'#79b87a',kraft:'Schlau: Du bestimmst, wer die Partie anfängt.',
    stil:'Wendig: Viele Karten passen in zwei Reihen. Dazu Heiler und starke Schützen.',
    chefs:{gletscher:['Gletscherfrau','holt-n','Sucht Eisigen Frost aus dem eigenen Stapel und spielt ihn sofort.'],salzbaron:['Salzbaron','horn-f','Bläst das Horn für die eigene Fernkampf-Reihe.'],zwerg:['Der Zwergenkönig','brand-n','Verbrennt die stärkste Einheit im gegnerischen Nahkampf, wenn dort mindestens 10 Punkte liegen.']},
    karten:{
      berggeist:['Der Berggeist','n',10,1,'',1,'Wenn er lacht, gehen Lawinen ab.'],
      jaegerin:['Die Wilde Jägerin','nf',10,1,'',1,'In den Raunächten hört man ihre Hunde.'],
      krampus:['Krampus','n',7,1,'brand',1,'Merkt sich, wer nicht brav war.'],
      wolpertinger:['Wolpertinger','n',4,3,'ruf',0,'Keiner hat je einen gesehen, plötzlich sind es drei.'],
      percht:['Perchten','n',5,3,'bund',0,'Laut, zottelig und immer in der Gruppe.'],
      moosmann:['Moosmann','n',6,3,'',0,'Sieht aus wie ein Baumstumpf, bis er aufsteht.'],
      schmuggler:['Schmuggler','n',4,1,'spion',0,'Kennt jeden Pfad über den Grat.'],
      wilderer:['Wilderer','nf',5,3,'',0,'Trifft den Gamsbock und den Hut des Försters.'],
      steinbock:['Steinbockreiter','nf',6,2,'',0,'Kein Fels ist ihnen zu steil.'],
      adler:['Steinadler','f',6,3,'',0,'Sieht dich, lange bevor du ihn siehst.'],
      kraeuterfrau:['Kräuterfrau','f',1,2,'heiler',0,'Gegen alles ist ein Kraut gewachsen.'],
      alphorn:['Alphornbläserin','f',2,1,'horn',0,'Man hört sie drei Täler weiter.'],
      holzknecht:['Holzknechte','b',5,2,'',0,'Rollen dir den Wald entgegen.'],
      steinschleuder:['Steinschleuder','b',6,2,'',0,'Berge haben genug Munition.']}},
  see:{name:'Seevolk',kurz:'Seeleute, Klabautermänner und Ungeheuer der Tiefe',farbe:'#4fb6b4',kraft:'Flut: Zu Beginn von Runde drei spült das Meer zwei deiner gefallenen Einheiten zurück aufs Feld.',
    stil:'Verlorenes kommt wieder. Stark, wenn es über drei Runden geht.',
    chefs:{jarl:['Jarl Eisenbart','mischen','Mischt beide Friedhöfe zurück in die Stapel.'],meerhexe:['Meerhexe','halb','Schlechtes Wetter halbiert die eigenen Einheiten nur. Wirkt die ganze Partie.']},
    karten:{
      sturmauge:['Kapitänin Sturmauge','n',10,1,'',1,'Steuert mitten hinein, nie außen herum.'],
      kraken:['Der Kraken','b',10,1,'',1,'Der Meeresboden, der sich bewegt.'],
      steuermann:['Steuermann der Toten','f',8,1,'heiler',1,'Bringt Ertrunkene zurück an Deck.'],
      ruderer:['Ruderer','n',4,3,'bund',0,'Ein Takt, ein Schlag, ein Boot.'],
      raubfahrer:['Raubfahrerin','n',6,3,'',0,'Kommt mit der Flut, geht mit der Beute.'],
      trommler:['Trommler','n',2,2,'mut',0,'Gibt den Takt vor.'],
      harpunier:['Harpuniere','f',5,3,'bund',0,'Wer Wale trifft, trifft auch dich.'],
      sirene:['Sirene','f',5,1,'spion',0,'Singt so schön, dass der Feind alles erzählt.'],
      taucher:['Perlentaucher','nf',5,2,'',0,'Hält die Luft länger an als du.'],
      heilerin:['Klippenheilerin','f',3,2,'heiler',0,'Salzwasser hilft gegen fast alles.'],
      seebaer:['Alter Seebär','n',4,1,'wandel',0,'Brummt nur. Meistens.','see-wildbaer'],
      schiffsjunge:['Schiffsjungen','f',2,3,'wandel',0,'Wollen einmal werden wie der Alte.','see-jungbaer'],
      klabauter:['Klabautermann','b',2,1,'spion',0,'Klopft nachts von innen an den Rumpf.'],
      fangarme:['Fangarme','b',3,3,'ruf',0,'Siehst du einen, sind die anderen schon da.'],
      drachenboot:['Drachenboot','b',6,2,'bund',0,'Der Bug schaut dich böse an.'],
      leuchtturm:['Leuchtturmwärter','b',6,2,'',0,'Seit vierzig Jahren wach.']}},
  uhr:{name:'Uhrvolk',kurz:'Automaten, Uhrmacher und Dampfmaschinen',farbe:'#d99a55',kraft:'Präzise: Bei Gleichstand gewinnst du die Runde.',
    stil:'Drei Spione und drei Heiler: viele Karten, viele Möglichkeiten. Eher für Fortgeschrittene.',
    chefs:{zeiger:['Lord Zeiger','klaut','Nimmt eine Einheit vom gegnerischen Friedhof auf die Hand.'],linse:['Professor Linse','spaeht','Schaut sich drei zufällige Handkarten der anderen Seite an.'],regula:['Kaiserin Regula','sperrt','Der gegnerische Anführer darf seine Fähigkeit nicht benutzen. Wirkt die ganze Partie.']},
    karten:{
      meisterin:['Die Uhrmachermeisterin','n',10,1,'',1,'Hört am Ticken, was dir fehlt.'],
      stundenriese:['Der Stundenriese','b',10,1,'',1,'Schlägt zu, und zwar zur vollen Stunde.'],
      pendel:['Doktor Pendel','n',10,1,'heiler',1,'Sagt immer, es tut gleich nicht mehr weh.'],
      blechsoldat:['Blechsoldaten','n',3,4,'bund',0,'Im Gleichschritt, solange die Feder hält.'],
      nussknacker:['Nussknacker','n',5,2,'bund',0,'Macht den Mund nur einmal auf.'],
      kuckuck:['Kuckuck','n',9,1,'spion',0,'Setzt sich gern in fremde Nester.'],
      taenzerin:['Spieluhr-Tänzerin','n',7,1,'spion',0,'Alle schauen hin, keiner passt auf.'],
      maus:['Aufziehmaus','n',4,1,'spion',0,'Passt durch jedes Loch und schreibt Briefe.'],
      schuetze:['Schützenautomat','f',10,2,'',0,'Zielt genau. Nur beim Wind muss er schätzen.'],
      lampe:['Laternenanzünder','f',6,2,'',0,'Wo er war, versteckt sich keiner mehr.'],
      oeler:['Ölkännchen','f',1,2,'heiler',0,'Ein Tropfen, und alles läuft wieder.'],
      luftschiff:['Luftschiff','b',5,2,'',0,'Kommt langsam, aber von oben.'],
      walze:['Dampfwalze','b',10,1,'',0,'Bremsen waren nicht eingeplant.'],
      mechanikerin:['Feinmechanikerin','b',1,1,'heiler',0,'Übrig bleibt bei ihr nie eine Schraube.']}},
};
// Einheiten, die in jedes Deck dürfen
const DR_FREI={
  drachentoeter:['Der Drachentöter','n',15,1,'',1,'Sagt nicht viel. Muss er auch nicht.'],
  sternleserin:['Sternleserin','f',7,1,'heiler',1,'Hat gestern schon gewusst, was du heute spielst.'],
  fremder:['Der Fremde','n',0,1,'spion',1,'Niemand hat ihn eingeladen.'],
  spielmann:['Spielmann','n',2,1,'horn',0,'Ein Lied, und alle stehen aufrechter.'],
  jungdrache:['Junger Drache','n',7,1,'brand',0,'Übt noch, aber es brennt schon ordentlich.'],
  drachenei:['Drachenei','n',0,1,'raecher',0,'Bitte nicht fallen lassen.']};
// Verwandelte Karten: kommen nur im Spiel dazu, nie ins Deck
const DR_GESTALT={
  see:{wildbaer:['Wilder Seebär','n',14,0,'mut',0,'Jetzt brummt er richtig.'],jungbaer:['Junge Bären','f',8,0,'bund',0,'Passen nicht mehr in die Hängematte.']},
  frei:{drachin:['Die Drachenmutter','n',8,0,'',0,'Sie hat gesehen, was du getan hast.']}};
// Sonderkarten: [Name, Art, Anzahl, Text]
const DR_SONDER={
  frost:['Eisiger Frost','wetter-n',3,'Alle Einheiten im Nahkampf haben nur noch Stärke 1, auf beiden Seiten.'],
  nebel:['Dichter Nebel','wetter-f',3,'Alle Einheiten im Fernkampf haben nur noch Stärke 1, auf beiden Seiten.'],
  regen:['Strömender Regen','wetter-b',3,'Alle Einheiten in der Belagerung haben nur noch Stärke 1, auf beiden Seiten.'],
  sonne:['Klarer Himmel','klar',3,'Das ganze Wetter verschwindet.'],
  horn:['Schlachthorn','horn',3,'Verdoppelt die Stärke einer deiner Reihen. Eins pro Reihe.'],
  puppe:['Strohpuppe','puppe',3,'Leg sie auf eine deiner Einheiten: Die Einheit kommt zurück auf deine Hand.'],
  brand:['Feuersbrunst','brand',3,'Die stärksten Einheiten auf dem ganzen Feld verbrennen, auch deine eigenen.']};
// Sonderkarte, die nur ein Volk benutzt
const DR_EIGEN={see:{mondtang:['Mondtang','mond',3,'Leg ihn in eine deiner Reihen: Seebär und Schiffsjungen verwandeln sich dort in Bären. Er belegt den Platz vom Horn.']}};
const DR_REIHE={n:'Nahkampf',f:'Fernkampf',b:'Belagerung'};
const DR_KRAFT={
  spion:['Spion','Kommt auf die Seite des Gegners und zählt für ihn. Dafür ziehst du 2 Karten.'],
  heiler:['Heiler','Holt eine Einheit von deinem Friedhof sofort aufs Feld. Keine Helden.'],
  bund:['Gefährten','Liegen gleiche Karten in einer Reihe, wird jede mal so stark, wie es sind: zu zweit doppelt, zu dritt dreifach.'],
  ruf:['Ruf','Holt alle gleichen Karten aus Hand und Stapel sofort dazu.'],
  mut:['Mut','Alle anderen Einheiten in dieser Reihe bekommen 1 dazu.'],
  horn:['Horn','Verdoppelt alle anderen Einheiten in dieser Reihe.'],
  brand:['Brand','Verbrennt die stärkste Einheit im Nahkampf des Gegners, wenn dort zusammen mindestens 10 liegen.'],
  wandel:['Verwandlung','Wird durch Mondtang in derselben Reihe zum Bären.'],
  raecher:['Rächer','Verlässt die Karte das Feld, kommt dafür eine viel stärkere.'],
  held:['Held','Nichts wirkt auf ihn: kein Wetter, kein Horn, kein Brand, keine Heilung.'],
  wendig:['Wendig','Darf in den Nahkampf oder in den Fernkampf.']};

/* Eine Karten-Art heißt „volk-name“, zum Beispiel „kron-ritter“, freie Einheiten „frei-…“, Sonderkarten „x-…“.
   DR_ART[art] = {art, v: Volk, n: Name, r: Reihen, s: Stärke, max, k: Fähigkeit, held, txt} oder {art, sonder: Art, n, max, txt} */
const DR_ART={};
{
  const dazu=(v,l)=>{for(const [id,[n,r,s,max,k,held,txt,wird]] of Object.entries(l))DR_ART[`${v}-${id}`]={art:`${v}-${id}`,v,n,r,s,max,k,held:!!held,txt,wird}};
  for(const [v,x] of Object.entries(DR_VOLK))dazu(v,x.karten);
  dazu('frei',DR_FREI);
  for(const [v,l] of Object.entries(DR_GESTALT))dazu(v,l);
  for(const [v,l] of Object.entries(DR_EIGEN))for(const [id,[n,sonder,max,txt]] of Object.entries(l))DR_ART[`${v}-${id}`]={art:`${v}-${id}`,v,n,sonder,max,txt};
  for(const [id,[n,sonder,max,txt]] of Object.entries(DR_SONDER))DR_ART['x-'+id]={art:'x-'+id,v:'x',n,sonder,max,txt};
}

/* Fertige Decks: 22 bis 24 Einheiten und 4 bis 6 Sonderkarten. Eigene Decks baut man unter #dreireihen/deck */
const DR_DECKS={
  kron:{chef:'mechthild',k:{'kron-adelind':1,'kron-roderich':1,'kron-ilva':1,'frei-drachentoeter':1,'kron-schildwache':3,'kron-ritter':2,'kron-zauberer':2,'kron-narr':1,'kron-kundschafter':1,'kron-armbrust':3,'kron-katapult':2,'kron-zeugmeister':1,'kron-feldscherin':2,'kron-turm':1,'x-horn':2,'x-puppe':1,'x-brand':1}},
  nacht:{chef:'fuerst',k:{'nacht-graf':1,'nacht-moorkoenigin':1,'nacht-ahnin':1,'frei-drachentoeter':1,'nacht-wolf':3,'nacht-strigoi':3,'nacht-hexe':3,'nacht-werwolf':3,'nacht-braut':1,'nacht-nachtmahr':1,'nacht-totengraeber':1,'nacht-knochenwerfer':1,'nacht-grabriese':2,'x-horn':2,'x-sonne':1,'x-brand':1}},
  berg:{chef:'salzbaron',k:{'berg-berggeist':1,'berg-jaegerin':1,'berg-krampus':1,'frei-drachentoeter':1,'frei-sternleserin':1,'frei-fremder':1,'berg-wolpertinger':3,'berg-percht':3,'berg-schmuggler':1,'berg-wilderer':2,'berg-steinbock':1,'berg-adler':3,'berg-kraeuterfrau':2,'berg-alphorn':1,'x-horn':1,'x-puppe':1,'x-frost':1,'x-brand':1,'x-regen':1}},
  see:{chef:'jarl',k:{'see-sturmauge':1,'see-kraken':1,'see-steuermann':1,'frei-drachentoeter':1,'frei-sternleserin':1,'frei-fremder':1,'see-ruderer':3,'see-harpunier':3,'see-raubfahrer':1,'see-sirene':1,'see-heilerin':2,'see-drachenboot':2,'see-seebaer':1,'see-schiffsjunge':3,'see-mondtang':2,'x-horn':2,'x-puppe':1,'x-brand':1}},
  uhr:{chef:'zeiger',k:{'uhr-meisterin':1,'uhr-stundenriese':1,'uhr-pendel':1,'frei-drachentoeter':1,'uhr-blechsoldat':4,'uhr-nussknacker':2,'uhr-kuckuck':1,'uhr-taenzerin':1,'uhr-maus':1,'uhr-schuetze':2,'uhr-lampe':2,'uhr-oeler':2,'uhr-luftschiff':1,'uhr-walze':1,'uhr-mechanikerin':1,'x-horn':1,'x-puppe':1,'x-brand':1}}};
