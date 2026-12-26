/* Schach üben: die Mini-Spiele (#schach/mini-…) und die tägliche Kurzübung (#schach/heute).
   Wird VOR schach.js geladen. schach.js ruft schachUeben({...}) auf und gibt Brett, Figuren und Texte mit. Regeln: schach-regeln.js */

/* ---------- Mini-Spiele ----------
   fen = Aufstellung (ohne König gelten die einfachen Regeln aus miniEnde), text = Erklärung vor dem Start */
const SCHACH_MINI={
  'mini-bauern':{name:'Bauernrennen',fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8 w',
    text:'Bring <b>zuerst einen Bauern ans andere Ende</b>, dann gewinnst du. Auch gut: Schlag alle Bauern des Computers. Wer nicht ziehen kann, setzt aus. Geht gar nichts mehr, gewinnt, wer mehr Bauern hat.'},
  'mini-turm':{name:'Bauern und Türme',fen:'r6r/pppppppp/8/8/8/8/PPPPPPPP/R6R w',
    text:'Gleiches Ziel: <b>Bring zuerst einen Bauern ans andere Ende.</b> Neu sind die Türme. Sie wachen über ganze Linien und schlagen, was frei herumsteht.'},
  'mini-laeufer':{name:'Jetzt mit Läufern',fen:'r1b2b1r/pppppppp/8/8/8/8/PPPPPPPP/R1B2B1R w',
    text:'Gleiches Ziel: <b>Bring zuerst einen Bauern ans andere Ende.</b> Neu sind die Läufer. Zieh erst einen Bauern, dann haben sie freie Bahn.'},
  'mini-springer':{name:'Jetzt mit Springern',fen:'rnb2bnr/pppppppp/8/8/8/8/PPPPPPPP/RNB2BNR w',
    text:'Gleiches Ziel: <b>Bring zuerst einen Bauern ans andere Ende.</b> Neu sind die Springer. Sie hüpfen einfach über deine Bauern hinweg.'},
  'mini-dame':{name:'Jetzt mit Dame',fen:'rnbq1bnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQ1BNR w',
    text:'Gleiches Ziel: <b>Bring zuerst einen Bauern ans andere Ende.</b> Neu ist die Dame. Sie ist 9 wert, also pass gut auf sie auf.'},
  'mini-koenig':{name:'Fang den König',fen:'3bkb2/2pppp2/8/8/8/8/2PPPP2/R2QK2R w',
    text:'Jetzt gelten die echten Regeln: <b>Setz den König matt!</b> Du hast viel mehr Figuren als der Computer. Greif mit Dame und Türmen zusammen an und lass ihm immer einen Zug übrig, bis es matt ist.'}};

/* ---------- Aufgaben für die Kurzübung ----------
   th = diese Lektionen müssen geschafft sein · s = wie schwer (1 bis 3). Der Rest wie bei den Lektionen.
   Alle Aufgaben sind mit schach-regeln.js geprüft: Lösung erlaubt, Matt wirklich Matt, „sicher“ wirklich sicher.
   Neue Aufgabe: id nie ändern oder doppelt vergeben, daran merkt sich die App, was schon sitzt */
const SCHACH_START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
const SCHACH_AUFGABEN=[
 // Das Brett
 {id:'b1',th:['brett'],s:1,finde:1,q:'Du spielst Weiß. Tipp auf deinen <b>König</b>.',fen:SCHACH_START,ok:['e1'],good:'Genau, der mit dem Kreuz.',badSq:'Der König trägt ein Kreuz und steht in deiner untersten Reihe.'},
 {id:'b2',th:['brett'],s:1,finde:1,q:'Tipp auf deine <b>Dame</b>.',fen:SCHACH_START,ok:['d1'],good:'Richtig. Die weiße Dame steht auf Hell.',badSq:'Die Dame trägt eine Krone mit Kugeln und steht neben dem König.'},
 {id:'b3',th:['brett'],s:1,finde:1,q:'Tipp auf deine beiden <b>Türme</b>.',fen:SCHACH_START,ok:['a1','h1'],good:'Ja, sie stehen ganz außen in den Ecken.',badSq:'Die Türme sehen aus wie eine Burg und stehen außen.'},
 {id:'b4',th:['brett'],s:1,finde:1,q:'Tipp auf deine beiden <b>Springer</b>.',fen:SCHACH_START,ok:['b1','g1'],good:'Richtig, die Pferdeköpfe neben den Türmen.',badSq:'Der Springer sieht aus wie ein Pferdekopf.'},
 {id:'b5',th:['brett'],s:1,finde:1,q:'Tipp auf deine beiden <b>Läufer</b>.',fen:SCHACH_START,ok:['c1','f1'],good:'Genau, sie stehen neben Dame und König.',badSq:'Die Läufer haben eine spitze Mütze mit Schlitz. Sie stehen neben Dame und König.'},
 {id:'b6',th:['brett'],s:1,finde:1,q:'Tipp auf das Feld <b>e4</b>.',fen:'8/8/8/8/8/8/8/8 w',ok:['e4'],good:'Richtig! Erst der Buchstabe unten, dann die Zahl links.',badSq:'Such unten das e und links die 4. Wo sie sich treffen, ist e4.'},
 {id:'b7',th:['brett'],s:1,finde:1,q:'Tipp auf das Feld <b>g5</b>.',fen:'8/8/8/8/8/8/8/8 w',ok:['g5'],good:'Stimmt. So hat jedes Feld seinen Namen.',badSq:'Such unten das g und links die 5. Wo sie sich treffen, ist g5.'},
 {id:'b8',th:['brett'],s:1,finde:1,q:'Wo steht der <b>gegnerische König</b>?',fen:SCHACH_START,ok:['e8'],good:'Genau, deinem König direkt gegenüber.',badSq:'Er steht in der obersten Reihe, genau gegenüber von deinem.'},
 {id:'b9',th:['brett'],s:1,choice:1,q:'Wer macht den ersten Zug?',opts:['Weiß','Schwarz'],ok:0,good:'Ja, Weiß fängt immer an.',bad:'Andersherum: Weiß fängt immer an.'},
 {id:'b10',th:['brett'],s:1,choice:1,q:'Welche Farbe hat das Feld <b>rechts unten</b>, wenn das Brett richtig liegt?',opts:['Hell','Dunkel'],ok:0,good:'Richtig. Merksatz: rechts unten hell.',bad:'Es ist hell. Sonst liegt das Brett falsch herum.'},
 {id:'b11',th:['brett'],s:1,choice:1,q:'Was heißt <b>Schachmatt</b>?',opts:['Der König wird angegriffen und kann nicht mehr entkommen','Alle Bauern sind geschlagen'],ok:0,good:'Genau, dann ist das Spiel vorbei.',bad:'Die Bauern sind dafür egal. Es geht um den König.'},
 // Bauer
 {id:'p1',th:['bauer'],s:1,squares:1,q:'Tipp <b>alle</b> Felder an, auf die der Bauer darf.',fen:'8/8/8/8/8/8/4P3/8 w',from:'e2',good:'Richtig. Vom Startfeld aus darf er ein oder zwei Felder vor.',badSq:'Ein Bauer geht nur geradeaus nach vorne.'},
 {id:'p2',th:['bauer'],s:2,squares:1,q:'Vor dem Bauern steht jemand. Welches Feld bleibt ihm?',fen:'8/8/8/3pp3/4P3/8/8/8 w',from:'e4',good:'Genau. Geradeaus ist zu, aber schräg darf er schlagen.',badSq:'Geradeaus steht jemand. Wie schlägt ein Bauer?'},
 {id:'p3',th:['bauer'],s:2,squares:1,q:'Tipp <b>alle</b> Felder an, auf die der Bauer auf c2 darf.',fen:'8/8/8/8/2p5/1p6/2P5/8 w',from:'c2',good:'Stark! Ein Feld vor oder schräg schlagen. Zwei Felder gehen hier nicht.',badSq:'Dahin kommt er nicht. Auf c4 steht schon jemand.'},
 {id:'p4',th:['bauer'],s:1,move:1,q:'Dein Bauer kann etwas <b>schlagen</b>. Mach es!',fen:'8/8/2n5/1P1p4/8/8/8/8 w',ok:['b5c6'],good:'Zack, ein Springer für einen Bauern!',bad:'Der Zug geht, aber schlagen kannst du nur schräg.'},
 {id:'p5',th:['bauer'],s:1,choice:1,q:'Darf ein Bauer auch <b>rückwärts</b> ziehen?',opts:['Ja, wenn er etwas schlägt','Nein, nie'],ok:1,good:'Stimmt. Bauern gehen nur vorwärts.',bad:'Leider nein, auch nicht beim Schlagen.'},
 {id:'p6',th:['bauer'],s:1,move:1,q:'Einer deiner Bauern ist fast am Ziel. Verwandle ihn!',fen:'8/P6p/8/8/7P/8/3P4/8 w',ok:['a7a8Q'],good:'Hurra, eine neue Dame!',bad:'Der hier hat noch einen weiten Weg. Welcher ist schon fast oben?'},
 {id:'p7',th:['bauer'],s:1,choice:1,q:'Dein Bauer steht direkt vor dem schwarzen. Darf er ihn schlagen?',fen:'8/8/8/4p3/4P3/8/8/8 w',opts:['Ja','Nein'],ok:1,good:'Richtig. Die beiden blockieren sich.',bad:'Nein, ein Bauer schlägt nur schräg.'},
 // Turm
 {id:'t1',th:['turm'],s:1,squares:1,q:'Tipp <b>alle</b> Felder an, auf die der Turm darf.',fen:'8/8/8/8/8/P7/8/R2p4 w',from:'a1',good:'Alle! Vor dem eigenen Bauern ist Schluss, der fremde wird geschlagen.',badSq:'Dahin kommt er nicht. Gerade, und nicht durch andere hindurch.'},
 {id:'t2',th:['turm','bauer'],s:1,move:1,q:'Welchen Bauern kannst du schlagen?',fen:'8/8/1p3p2/8/8/1P6/8/1R3R2 w',ok:['f1f6'],good:'Richtig, dort war die Bahn frei.',bad:'Da ist nichts zu holen. Welcher Turm hat freie Bahn?'},
 {id:'t3',th:['turm'],s:1,choice:1,q:'Ein leeres Brett. Kommt der Turm in <b>einem</b> Zug von einer Ecke in die Ecke schräg gegenüber?',opts:['Ja','Nein, er braucht zwei Züge'],ok:1,good:'Genau. Erst hoch, dann zur Seite.',bad:'Schräg kann der Turm nicht. Er braucht zwei Züge.'},
 {id:'t4',th:['turm'],s:2,move:1,q:'Hol dir die Figur, die <b>frei erreichbar</b> ist.',fen:'3n4/8/3p4/8/8/8/1b1R4/8 w',ok:['d2b2'],good:'Der Läufer gehört dir!',badMap:{d2d6:'Der Bauer geht auch, aber links steht etwas Größeres.'},bad:'Schau auch zur Seite: Da steht eine große Figur frei.'},
 // Läufer
 {id:'l1',th:['laeufer'],s:1,squares:1,q:'Tipp <b>alle</b> Felder an, auf die der Läufer darf.',fen:'8/8/8/8/3p4/8/8/B7 w',from:'a1',good:'Alle gefunden, sogar mit Schlagen!',badSq:'Dahin kommt er nicht. Schräg, bis etwas im Weg steht.'},
 {id:'l2',th:['laeufer'],s:1,choice:1,q:'Dein Läufer steht auf einem <b>hellen</b> Feld. Kommt er je auf ein dunkles?',opts:['Ja, mit etwas Geduld','Nein, nie'],ok:1,good:'Stimmt. Darum hat jeder zwei Läufer, einen pro Farbe.',bad:'Nein. Schräg bleibt man immer auf derselben Farbe.'},
 {id:'l3',th:['laeufer'],s:1,move:1,q:'Welchen Bauern erreicht dein Läufer?',fen:'8/p4p2/8/3B4/8/2p5/8/8 w',ok:['d5f7'],good:'Richtig gesehen!',bad:'Dorthin darf er, aber da steht kein Bauer.'},
 {id:'l4',th:['laeufer','bauer'],s:2,squares:1,q:'Wohin darf der Läufer? Achte auf deine eigenen Bauern.',fen:'8/8/8/8/8/3P4/8/5B2 w',from:'f1',good:'Genau, nur nach rechts ist frei. Links geht es bis vor den Bauern.',badSq:'Dahin kommt er nicht. Der eigene Bauer versperrt den Weg.'},
 // Springer
 {id:'s1',th:['springer'],s:1,squares:1,q:'Der Springer steht in der Ecke. Tipp <b>alle</b> seine Felder an.',fen:'8/8/8/8/8/8/8/N7 w',from:'a1',good:'Nur zwei! Darum steht er am Rand schlecht.',badSq:'Zwei gerade, eins zur Seite.'},
 {id:'s2',th:['springer'],s:2,squares:1,q:'Tipp <b>alle</b> Felder an, auf die der Springer darf.',fen:'8/8/8/8/7N/5P2/6P1/8 w',from:'h4',good:'Genau. Auf den anderen beiden stehen eigene Bauern.',badSq:'Dahin geht es nicht. Zwei gerade, eins zur Seite, und nicht auf eigene Figuren.'},
 {id:'s3',th:['springer'],s:1,move:1,q:'Welchen Bauern erreicht dein Springer?',fen:'8/3p4/2p5/3p4/3N4/4p3/8/8 w',ok:['d4c6'],good:'Hopp! Zwei hoch, eins zur Seite.',bad:'Der Sprung stimmt, aber dort steht kein Bauer.'},
 {id:'s4',th:['springer','schach'],s:3,move:1,q:'Greif <b>König und Turm gleichzeitig</b> an!',fen:'r3k3/8/8/3N4/8/8/8/4K3 w',ok:['d5c7'],good:'Das heißt „Gabel“. Der König muss weg, dann holst du den Turm.',bad:'Such ein Feld, von dem der Springer beide erreicht.'},
 {id:'s5',th:['springer'],s:1,choice:1,q:'Dein Springer steht auf einem <b>hellen</b> Feld. Wo landet er nach dem nächsten Zug?',opts:['Auf einem dunklen','Auf einem hellen'],ok:0,good:'Richtig, er wechselt bei jedem Sprung die Farbe.',bad:'Er wechselt jedes Mal: von hell nach dunkel.'},
 // Dame
 {id:'d1',th:['dame','bauer'],s:1,squares:1,q:'Die Dame ist fast eingesperrt. Wohin darf sie?',fen:'8/8/8/8/8/8/5PP1/5NQ1 w',from:'g1',good:'Genau, nur zwei Felder. Darum brauchen Figuren freie Bahn.',badSq:'Da steht eine eigene Figur im Weg.'},
 {id:'d2',th:['dame','wert'],s:2,move:1,q:'Schlag etwas, <b>ohne deine Dame zu verlieren</b>.',fen:'8/1p4r1/2p5/8/8/2Q5/8/8 w',ok:['c3g7'],good:'Der Turm war ungeschützt. Sehr gut!',badMap:{c3c6:'Autsch: Der Bauer auf b7 beschützt ihn und schlägt deine Dame.'},bad:'Die Dame kann hier etwas schlagen. Schau alle Richtungen an.'},
 {id:'d3',th:['dame'],s:1,choice:1,q:'Wie zieht die Dame <b>nicht</b>?',opts:['Schräg','Wie ein Springer','Gerade'],ok:1,good:'Stimmt. Alles andere kann sie.',bad:'Doch, das kann sie. Gerade und schräg.'},
 // Werte, schlagen ohne Verlust
 {id:'w1',th:['wert','dame'],s:2,move:1,q:'Eine Figur ist <b>beschützt</b>, die andere nicht. Hol dir die richtige!',fen:'8/8/4p3/3n4/8/8/1r1Q4/8 w',ok:['d2b2'],good:'Ein Turm geschenkt!',badMap:{d2d5:'Der Bauer auf e6 beschützt den Springer. Deine Dame wäre weg.'},bad:'Du kannst hier etwas gewinnen.'},
 {id:'w2',th:['wert','laeufer'],s:1,move:1,q:'Dein Läufer kann zwei Figuren schlagen. Nimm die <b>wertvollere</b>.',fen:'8/8/1r3p2/8/3B4/8/8/8 w',ok:['d4b6'],good:'Ein Turm ist 5 wert, der Bauer nur 1.',bad:'Da gibt es etwas Wertvolleres. Schau nach oben links.'},
 {id:'w3',th:['wert'],s:1,choice:1,q:'Du gibst einen <b>Turm</b> her und bekommst dafür einen <b>Läufer</b>. Guter Tausch?',opts:['Ja','Nein'],ok:1,good:'Richtig. 5 hergeben und nur 3 bekommen lohnt sich nicht.',bad:'Rechne nach: Der Turm ist 5 wert, der Läufer 3.'},
 {id:'w4',th:['wert'],s:1,choice:1,q:'Was ist <b>mehr</b> wert?',opts:['Zwei Türme','Eine Dame'],ok:0,good:'Knapp: 5 + 5 = 10, die Dame ist 9 wert.',bad:'Rechne: Ein Turm ist 5 wert, die Dame 9.'},
 {id:'w5',th:['wert','bauer'],s:1,move:1,q:'Dein Bauer darf zweimal schlagen. Was nimmst du?',fen:'8/8/8/2q1n3/3P4/8/8/8 w',ok:['d4c5'],good:'Natürlich die Dame!',bad:'Es geht noch besser. Was ist am meisten wert?'},
 {id:'w6',th:['wert','laeufer','matt'],s:2,move:1,q:'Etwas steht <b>ungeschützt</b> herum. Schnapp es dir!',fen:'6k1/pp3ppp/2n5/8/4r3/5B2/5PPP/6K1 w',ok:['f3e4'],good:'Ein ganzer Turm umsonst!',bad:'Ruhiger Zug, aber hier gibt es etwas geschenkt. Schau, was dein Läufer erreicht.'},
 {id:'w7',th:['wert','laeufer','matt'],s:2,move:1,q:'Der Gegner hat nicht aufgepasst. Was kannst du holen?',fen:'3q2k1/5ppp/8/6B1/8/8/5PPP/6K1 w',ok:['g5d8'],good:'Die Dame! So etwas passiert Anfängern ständig.',bad:'Schau, wen dein Läufer gerade angreift.'},
 {id:'w8',th:['wert','springer','matt'],s:2,move:1,q:'Dein Springer kann zwei Figuren schlagen. Nur eine ist <b>ungeschützt</b>.',fen:'6k1/p4ppp/5n2/2b5/4N3/8/5PPP/6K1 w',ok:['e4c5'],good:'Richtig! Der Läufer war umsonst.',badMap:{e4f6:'Der Bauer auf g7 schlägt zurück. Das wäre nur ein Tausch.'},bad:'Dein Springer kann hier etwas schlagen.'},
 // Figur retten
 {id:'r1',th:['wert','springer','schach'],s:2,move:1,q:'Dein Springer wird vom Bauern <b>angegriffen</b>. Bring ihn in Sicherheit!',fen:'6k1/5ppp/8/3p4/4N3/8/5PPP/6K1 w',ok:'sicher',good:'Gerettet!',bad:'Danach kann er noch geschlagen werden. Such ein sicheres Feld.'},
 {id:'r2',th:['wert','dame','laeufer','schach'],s:2,move:1,q:'Der Läufer greift deine <b>Dame</b> an. Was tust du?',fen:'6k1/5ppp/3p4/2b5/3Q4/8/5PPP/6K1 w',ok:'sicher',good:'Sehr gut, die Dame ist sicher!',badMap:{d4c5:'Der Bauer auf d6 beschützt den Läufer. Deine Dame wäre weg.'},bad:'Danach wäre die Dame noch in Gefahr. Zieh sie weg!'},
 {id:'r3',th:['wert','turm','springer','schach'],s:2,move:1,q:'Der Springer greift deinen <b>Turm</b> an. Rette ihn!',fen:'6k1/5pp1/7p/8/2n5/8/1R3PPP/6K1 w',ok:'sicher',good:'Der Turm ist in Sicherheit.',bad:'Der Turm kann danach immer noch geschlagen werden.'},
 {id:'r4',th:['wert','laeufer','bauer','schach'],s:2,move:1,q:'Dein <b>Läufer</b> ist bedroht. Bring ihn in Sicherheit!',fen:'6k1/5pp1/7p/6B1/8/8/5PPP/6K1 w',ok:'sicher',good:'Gut aufgepasst!',badMap:{g5h6:'Der Bauer auf g7 schlägt zurück. Dann ist der Läufer weg.'},bad:'Der Läufer kann danach noch geschlagen werden.'},
 {id:'r5',th:['wert','turm','laeufer','schach'],s:3,move:1,q:'Dein Turm ist angegriffen. Schau, wohin er <b>sicher</b> kann.',fen:'6k1/5pp1/7p/4b3/8/2R5/5PPP/6K1 w',ok:'sicher',good:'Richtig, jetzt trifft ihn der Läufer nicht mehr.',bad:'Danach kann der Läufer ihn immer noch schlagen.'},
 // König
 {id:'k1',th:['koenig','turm'],s:1,squares:1,q:'Tipp <b>alle</b> Felder an, auf die der König darf.',fen:'3r4/8/8/8/8/8/8/4K3 w',from:'e1',good:'Genau. Die ganze d-Linie bewacht der Turm.',badSq:'Dort könnte der Turm ihn schlagen, oder es ist zu weit.'},
 {id:'k2',th:['koenig'],s:2,squares:1,q:'Zwei Könige dürfen <b>nie</b> nebeneinander stehen. Wohin darf deiner?',fen:'8/8/8/8/8/8/2k5/K7 w',from:'a1',good:'Richtig, nur a2 ist frei.',badSq:'Dort stünde er direkt neben dem anderen König.'},
 {id:'k3',th:['koenig','bauer'],s:1,move:1,q:'Ein frecher Bauer greift deinen König an. <b>Schlag</b> ihn!',fen:'7k/8/8/8/8/8/3p4/4K3 w',ok:['e1d2'],good:'Weg damit. Auch der König darf schlagen.',bad:'Weglaufen geht, aber der Bauer ist ungeschützt.'},
 {id:'k4',th:['koenig','dame','laeufer'],s:2,choice:1,q:'Die Dame steht direkt neben deinem König. Darf er sie schlagen?',fen:'7k/8/8/8/8/5b2/4q3/4K3 w',opts:['Ja','Nein, sie ist beschützt'],ok:1,good:'Richtig. Danach könnte der Läufer den König schlagen.',bad:'Schau auf den Läufer. Er beschützt die Dame.'},
 // Schach
 {id:'c1',th:['schach','laeufer'],s:1,choice:1,q:'Steht dein weißer König im Schach?',fen:'4k3/8/8/1b6/8/8/8/4K3 w',opts:['Ja','Nein'],ok:1,good:'Stimmt, der Läufer zielt knapp vorbei.',bad:'Folge der Schrägen des Läufers. Sie endet neben dem König.'},
 {id:'c2',th:['schach','laeufer'],s:1,choice:1,q:'Steht dein weißer König im Schach?',fen:'4k3/8/8/8/1b6/8/8/4K3 w',opts:['Ja','Nein'],ok:0,good:'Genau, quer über die Schräge.',bad:'Doch! Folge der Schrägen von b4 nach unten.'},
 {id:'c3',th:['schach','laeufer','turm'],s:2,move:1,q:'Schach! Stell etwas <b>dazwischen</b>.',fen:'4r1k1/8/8/8/8/8/3P1P2/3RKB2 w',ok:['f1e2'],good:'Abgeschirmt!',bad:'Stell den Läufer zwischen Turm und König.'},
 {id:'c4',th:['schach','laeufer','turm'],s:2,move:1,q:'Schach! <b>Schlag</b> den Angreifer.',fen:'6k1/8/8/8/4r3/3B4/3P1P2/3RKR2 w',ok:['d3e4'],good:'Problem gelöst, und ein Turm gewonnen.',bad:'Das hilft auch, aber du kannst den Turm sogar schlagen!'},
 {id:'c5',th:['schach'],s:1,choice:1,q:'Dein König steht im Schach. Darfst du trotzdem irgendeinen anderen Zug machen?',opts:['Ja, wenn er stark ist','Nein, ich muss den König retten'],ok:1,good:'Richtig. Das Schach geht immer vor.',bad:'Nein. Erst muss der König aus dem Schach.'},
 // Matt in einem Zug
 {id:'m1',th:['matt'],s:1,move:1,q:'Setz in <b>einem Zug matt</b>!',fen:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w',ok:'matt',good:'Matt! Die eigenen Bauern sperren ihn ein.',bad:'Noch kein Matt. Greif ihn auf der hintersten Reihe an.'},
 {id:'m2',th:['matt'],s:1,move:1,q:'Zwei Türme, ein Zug: <b>Matt</b>!',fen:'7k/R7/8/8/8/8/8/1R4K1 w',ok:'matt',good:'Perfekte Zusammenarbeit!',bad:'Noch kein Matt. Der Turm auf a7 steht schon richtig.'},
 {id:'m3',th:['matt'],s:2,move:1,q:'Dame und König: <b>Matt</b> in einem Zug!',fen:'6k1/8/6K1/8/8/8/8/1Q6 w',ok:'matt',good:'Matt! Dein König nimmt ihm die Fluchtfelder.',bad:'Noch kein Matt. Greif mit der Dame an, dein König hilft schon.'},
 {id:'m4',th:['matt'],s:2,move:1,q:'Dame und Läufer zielen auf dasselbe Feld. <b>Matt</b>!',fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq',ok:'matt',good:'Das berühmte „Schäfermatt“!',bad:'Noch kein Matt. Der Bauer neben dem König ist nur vom König beschützt.'},
 {id:'m5',th:['matt','springer'],s:3,move:1,q:'Der König ist eingemauert. Setz ihn <b>matt</b>!',fen:'6rk/6pp/8/6N1/8/8/8/6K1 w',ok:'matt',good:'„Ersticktes Matt“, das kann nur der Springer.',bad:'Noch kein Matt. Von welchem Feld greift der Springer den König an?'},
 {id:'m6',th:['matt'],s:1,move:1,q:'Dein König hilft mit. <b>Matt</b> in einem Zug!',fen:'7k/8/6K1/8/8/8/8/R7 w',ok:'matt',good:'Matt mit nur einem Turm!',bad:'Noch kein Matt. Der Turm muss auf die hinterste Reihe.'},
 {id:'m7',th:['matt','laeufer'],s:2,move:1,q:'Der Läufer beschützt die Dame. <b>Matt</b>!',fen:'5rk1/5ppp/8/8/8/3Q4/2B5/6K1 w',ok:'matt',good:'Matt! Der König darf die Dame nicht schlagen.',bad:'Noch kein Matt. Wo beschützt der Läufer deine Dame?'},
 {id:'m8',th:['matt'],s:1,move:1,q:'Schlag zu, und es ist <b>matt</b>!',fen:'3r2k1/5ppp/8/8/8/8/3Q1PPP/3R2K1 w',ok:'matt',good:'Matt! Der Turm hinter der Dame hat sie beschützt.',bad:'Noch kein Matt. Der schwarze Turm ist der letzte Wächter.'},
 {id:'m9',th:['matt','bauer'],s:2,move:1,q:'Ein kleiner Bauer setzt <b>matt</b>!',fen:'6k1/3P1ppp/8/8/8/8/8/6K1 w',ok:'matt',good:'Aus dem Bauern wird eine Dame, und es ist matt.',bad:'Noch kein Matt. Ein Bauer ist fast am Ziel.'},
 {id:'m10',th:['matt','laeufer'],s:3,move:1,q:'Der König hockt in der Ecke. <b>Matt</b>!',fen:'kb6/8/1K6/8/8/8/8/5B2 w',ok:'matt',good:'Matt, ganz schräg über das Brett!',bad:'Noch kein Matt. Auf welcher Schrägen steht der König?'},
 // Patt, Rochade, en passant, guter Start
 {id:'pa1',th:['patt'],s:1,choice:1,q:'Schwarz ist am Zug. Was ist das?',fen:'7k/5Q2/6K1/8/8/8/8/8 b',opts:['Matt','Patt'],ok:1,good:'Richtig: kein Schach, kein Zug. Unentschieden.',bad:'Der König wird gar nicht angegriffen. Also ist es Patt.'},
 {id:'pa2',th:['patt'],s:1,choice:1,q:'Schwarz ist am Zug. Was ist das?',fen:'6k1/6Q1/6K1/8/8/8/8/8 b',opts:['Matt','Patt'],ok:0,good:'Genau, die Dame greift an und ist beschützt.',bad:'Die Dame greift den König an, und er kann nicht weg: Matt.'},
 {id:'pa3',th:['patt'],s:2,move:1,q:'Setz <b>matt</b>. Vorsicht, ein Zug wäre patt!',fen:'7k/8/5K2/8/8/8/8/6Q1 w',ok:'matt',good:'Matt! Sauber gemacht.',bad:'Noch kein Matt. Die Dame muss angreifen und beschützt sein.'},
 {id:'ro1',th:['besonders'],s:1,move:1,q:'Mach die <b>kurze Rochade</b> (nach rechts).',fen:'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq',ok:['e1g1'],good:'Dein König steht sicher.',bad:'Zieh den König zwei Felder nach rechts.'},
 {id:'ro2',th:['besonders'],s:2,move:1,q:'Links geht es auch: Mach die <b>lange Rochade</b>.',fen:'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq',ok:['e1c1'],good:'Genau, auch hier geht der König zwei Felder.',bad:'Zieh den König zwei Felder nach links.'},
 {id:'ro3',th:['besonders'],s:2,choice:1,q:'Der Turm gibt Schach. Darfst du jetzt rochieren?',fen:'4r1k1/8/8/8/8/8/5PPP/4K2R w K',opts:['Ja, dann ist der König weg','Nein, nicht im Schach'],ok:1,good:'Stimmt. Aus dem Schach heraus geht das nicht.',bad:'Leider nein. Im Schach ist die Rochade verboten.'},
 {id:'e1',th:['enpassant'],s:2,move:1,q:'Der schwarze Bauer zog gerade von f7 nach f5. Schlag ihn <b>en passant</b>!',fen:'4k3/8/8/4Pp2/8/8/8/4K3 w - f6',ok:['e5f6'],good:'Du kennst den seltensten Zug!',bad:'Zieh schräg auf das Feld, das er übersprungen hat.'},
 {id:'e2',th:['enpassant'],s:1,choice:1,q:'Wann darfst du <b>en passant</b> schlagen?',opts:['Nur sofort im nächsten Zug','Jederzeit später'],ok:0,good:'Genau, sonst ist die Chance weg.',bad:'Nur sofort. Einen Zug später ist es vorbei.'},
 {id:'g1',th:['tipps'],s:1,choice:1,q:'Was ist am Anfang meistens <b>besser</b>?',opts:['Springer und Läufer herausholen','Mit der Dame allein angreifen'],ok:0,good:'Ja, zusammen sind deine Figuren stärker.',bad:'Die Dame allein wird nur gejagt.'},
 {id:'g2',th:['tipps'],s:2,move:1,q:'Hol den <b>Läufer</b> neben deinem König heraus.',fen:'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq',ok:['f1c4','f1b5','f1e2'],good:'Gut entwickelt!',badMap:{f1a6:'Dort schlägt ihn der Bauer auf b7.',f1d3:'Dort steht er deinem eigenen Bauern im Weg.'},bad:'Nimm den Läufer rechts neben dem König.'}
];

/* ---------- Anzeige ---------- */
function schachUeben({D,board,platz,at,lost,piece,zeig,aufstellen,umwandeln,hinweis,noTxt,PNAME,HOW,art,dein,lektionen}){
  const S=Schach, cap=t=>t[0].toUpperCase()+t.slice(1);
  D.mini=D.mini||{};                                                       // pro Mini-Spiel {n: gespielt, w: gewonnen}

  // Passt der Zug m zur Aufgabe s? Auch die Lektionen benutzen das
  function stimmt(s,st,m){
    const n=S.make(st,m);
    return s.ok==='alle'||(s.ok==='matt'?S.status(n)==='matt':s.ok==='sicher'?!S.hanging(n,st.w).length:s.ok.includes(S.id(m)));
  }

  // „Springer nach f6“ oder „Springer schlägt deinen Turm“: kurz, damit es in eine Zeile passt. Das Feld ist am Brett markiert
  const zugTxt=(p,hit,m)=>PNAME[S.up(p)]+(hit==='.'?` nach ${S.nm(m.t)}`:` schlägt ${dein(hit,true)}`);
  // Vor einem Zug warnen, der patt setzt. Beim zweiten Mal geht er durch (gewarnt = der Zug, vor dem schon gewarnt wurde)
  const PATT='Vorsicht, <b>Patt</b>! Danach hätte der König keinen Zug mehr, stünde aber nicht im Schach. Das wäre unentschieden.';
  const pattGefahr=(s,m,gewarnt)=>S.id(m)!==gewarnt&&S.status(S.make(s,m))==='patt';

  /* ---------- Mini-Spiel ---------- */
  function mini(id){
    const M=SCHACH_MINI[id], koenig=M.fen.includes('K'), nr=lektionen.findIndex(l=>l.id===id), weiter=lektionen[nr+1];
    const zug=koenig?S.make:S.miniZug;
    // weg = alle Stellungen bisher (für „Zug zurück“): [{s, last}]
    let s, weg=[], last=null, hin=null, sel=null, gewarnt='', note='', alive=true, over=false, timer=null;
    const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
    const mine=()=>!over&&s.w>0, voll=S.parse(M.fen).b.join('');
    const steine=c=>[...voll].filter(p=>p!=='.'&&S.up(p)!=='K'&&S.col(p)===c).sort((a,b)=>S.VAL[S.up(b)]-S.VAL[S.up(a)]).join('');

    function start(){
      over=true;
      main.innerHTML=`<div class="l-head"><b>Mini-Spiel</b></div><div class="card l-card" id="step">${platz(board(S.parse(M.fen)))}<h2>${M.name}</h2><p>${M.text}</p></div>
        <div class="talk l-talk"><button type="button" class="buddy" aria-label="Karlo">${karlo()}</button><div class="fb"><button type="button" class="btn wide" data-act="los">Los geht’s</button></div></div>`;
      anim($('step'),[{opacity:0,transform:'translateX(70%) rotate(9deg)'},{opacity:1,transform:'none'}],520);
    }
    function los(){
      clearTimeout(timer);s=S.parse(M.fen);weg=[];last=hin=sel=null;over=false;note='Du spielst Weiß und fängst an.';draw();
      aufstellen();
    }
    function coach(){
      if(!mine())return ['Der Computer überlegt …','Er spielt hier nicht besonders stark. Lass dir Zeit.'];
      if(sel!==null)return [PNAME[S.up(s.b[sel])],HOW[S.up(s.b[sel])]+(S.legal(s).some(m=>m.f===sel)?'':' <b>Gerade kann diese Figur nicht ziehen.</b>')];
      if(S.inCheck(s))return ['Schach! Rette deinen König','Lauf weg, schlag den Angreifer oder stell etwas dazwischen.'];
      if(!koenig){
        if(S.legal(s).some(m=>m.pr))return ['Gleich geschafft!','Einer deiner Bauern kann jetzt ans Ziel.'];
        const m=S.legal(S.aussetzen(s)).find(m=>m.pr);
        if(m)return ['Achtung!',`Der Bauer auf ${S.nm(m.f)} ist fast am Ziel. Schlag ihn oder stell etwas davor.`];
      }
      if(hin)return [hin.head,hin.txt];
      return ['Du bist dran',weg.length<2?'Tipp auf eine Figur, dann siehst du, wohin sie darf.':koenig?'Nimm dem König Schritt für Schritt die Felder weg.':'Welcher Bauer hat freie Bahn? Pass auf die schrägen Felder auf.'];
    }
    const seite={};
    function draw(m,vor){
      const my=mine(), [head,txt]=coach(), h=my&&sel===null&&hin||{};
      const html=`<div class="g-top"><div class="opp">${robo(!my&&!over,false,LEVEL_COLOR.anfang)}<span class="lost">${lost(s,1,steine(1))}</span></div>${toolsHtml.replace('Regeln','Ziel').replace(/<button[^>]*data-act="opts".*?<\/button>/,'')}</div>
        ${platz(board(s,{live:1,sel,dots:sel===null?[]:S.legal(s).filter(x=>x.f===sel).map(x=>x.t),last:last&&[last.f,last.t],gef:h.gef,beu:h.beu}))}
        <div class="lost mine">${lost(s,-1,steine(-1))}</div>
        ${coachHtml({mine:my,note:sel===null?note:'',head,txt})}
        <div class="acts"><button type="button" class="btn ghost" data-act="neu">Neu anfangen</button><button type="button" class="btn ghost" data-act="undo" ${my&&weg.length>1?'':'disabled'}>↩ Zug zurück</button></div>`;
      zeichne(seite,html);
      if(m){zeig(main,m,vor,vor.w>0);if(over&&m.pr&&!koenig)zRuf(main.querySelector('.brett'),'Am Ziel',420,1000)}
    }
    function schauen(){
      hin=null;if(!mine())return;
      const bei=s;
      Promise.all([denken('Schach','lage',s),new Promise(f=>setTimeout(f,calm.matches?0:650))]).then(([l])=>{if(alive&&s===bei&&!over){hin=hinweis(s,l);if(hin)draw()}});
    }
    function move(m){
      const vor=s, his=s.w<0, hit=s.b[m.t], p=s.b[m.f];
      weg.push({s,last});s=zug(s,m);last=m;sel=hin=null;
      note=his?`Computer: ${zugTxt(p,hit,m)}`:S.inCheck(s)?'Schach! Der König muss sofort reagieren.':'';
      const e=S.miniEnde(s,m);
      if(e)over=true;
      else if(!S.legal(s).length){s=S.aussetzen(s);note=s.w>0?'Der Computer kann nicht ziehen und setzt aus.':'Du kannst gerade nicht ziehen und setzt einmal aus.'}   // nur ohne König möglich
      draw(m,vor);
      if(e){
        const x=D.mini[id]=D.mini[id]||{n:0,w:0};x.n++;if(e.sieg>0)x.w++;D.done[id]=true;save();
        return later(()=>ende(e),calm.matches?300:1500);
      }
      schauen();step();
    }
    function step(){
      if(over||s.w>0)return;
      const bei=s, z=denken('Schach','mini',s);                             // rechnet schon während der Pause
      later(async()=>{const m=await z;if(alive&&s===bei)move(m)},900);
    }
    function ende({sieg,grund}){
      const w=sieg>0, warum={durch:w?'Dein Bauer ist als Erster am Ziel.':'Diesmal war ein Bauer des Computers schneller.',leer:w?'Der Computer hat keine Bauern mehr.':'Deine Bauern sind alle weg.',
        fest:'Niemand kann mehr ziehen. '+(sieg?(w?'Du hast':'Der Computer hat')+' mehr Bauern übrig.':'Beide haben gleich viele Bauern übrig.'),ruhe:'Es ist lange nichts passiert. '+(sieg?(w?'Du hast':'Der Computer hat')+' mehr Bauern übrig.':'Beide haben gleich viele Bauern übrig.'),
        matt:w?'Schachmatt! Der König kommt nicht mehr weg.':'Der Computer hat deinen König erwischt.',patt:'Der König hat keinen Zug mehr, steht aber nicht im Schach. Das heißt Patt und ist unentschieden.'}[grund]||'Keiner kommt mehr weiter.';
      endScreen('schach',{pics:karlo(w?'cheer':'happy')+robo(false,w,LEVEL_COLOR.anfang),title:w?'Gewonnen!':sieg?'Knapp daneben':'Unentschieden',text:warum+(w?'':' Macht nichts, probier es gleich noch einmal oder lern einfach weiter.'),win:w,
        extra:`<a class="btn wide" href="#schach/${weiter&&weiter.etappe===lektionen[nr].etappe?weiter.id:'spiel'}">${weiter&&weiter.etappe===lektionen[nr].etappe?`Weiter: ${weiter.name}`:'Weiter: Dein erstes ganzes Spiel'}</a>`});
      main.querySelector('[data-act=again]').classList.add('ghost');
    }
    main.onclick=e=>{
      const a=e.target.closest('[data-act]')?.dataset.act, q=e.target.closest('button[data-sq]');
      if(a==='los'||a==='again'||a==='neu')return los();
      if(a==='rules')return openDlg(`<div class="sheet-head"><h2>${M.name}</h2><button type="button" class="btn ghost" data-close>Fertig</button></div><p>${M.text}</p>`);
      if(!mine()){if(q&&!over)coachNo('Einen Moment, der Computer ist gerade dran.');return}
      if(a==='undo'){                                                      // zurück bis zu der Stellung, in der du zuletzt dran warst
        while(weg.length){const x=weg.pop();s=x.s;last=x.last;if(s.w>0)break}
        sel=hin=null;note='Zug zurückgenommen. Probier etwas anderes!';draw();return schauen();
      }
      if(!q)return;
      const i=+q.dataset.sq;
      if(S.col(s.b[i])>0){sel=sel===i?null:i;draw();if(sel!==null)anim(at(main,i).querySelector('.fig'),[{transform:'none'},{transform:'translateY(-8px) scale(1.08)',offset:.4},{}],320);return}
      if(sel===null)return coachNo(s.b[i]==='.'?'Tipp zuerst auf eine deiner Figuren.':'Das ist eine Figur des Computers. Tipp zuerst auf eine von deinen.');
      const l=S.legal(s).filter(m=>m.f===sel&&m.t===i), bei=s;
      if(!l.length){shake(q);return coachNo(noTxt(s,sel,i))}
      if(l[0].pr&&koenig)return umwandeln(1,pr=>{const m=s===bei&&mine()&&l.find(m=>m.pr===pr);if(m)move(m)});
      if(koenig&&pattGefahr(s,l[0],gewarnt)){gewarnt=S.id(l[0]);return coachNo(PATT)}
      move(l[0]);                                                          // ohne König ist das Spiel am Ziel vorbei, da muss man nichts auswählen
    };
    start();
    return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
  }

  /* ---------- Tägliche Kurzübung ----------
     D.ueb = {tag, liste: [Kennungen], i: bei welcher Aufgabe, gut: auf Anhieb richtig, fertig: Tag, an dem die 5 geschafft waren,
              box: {Kennung: [Fach, fällig am]}, seen: {Kennung: Tag}}
     Fächer: Falsch gelöst → Fach 0, kommt morgen wieder. Auf Anhieb richtig → Fach 1, kommt nach 3 Tagen noch einmal. Wieder richtig → sitzt, raus aus der Box.
     Ein Tag ist eine fortlaufende Nummer, Mitternacht zählt nach der Uhr des Geräts */
  const heuteNr=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
  const MENGE=5, offen=()=>SCHACH_AUFGABEN.filter(a=>a.th.every(t=>D.done[t])), aufgabe=id=>SCHACH_AUFGABEN.find(a=>a.id===id);
  const istObjekt=x=>x&&typeof x==='object'&&!Array.isArray(x);
  function ueb(){                                                          // Speicher holen und absichern (er kann aus einer geladenen Datei kommen)
    const u=D.ueb=istObjekt(D.ueb)?D.ueb:{};
    if(!istObjekt(u.box))u.box={};if(!istObjekt(u.seen))u.seen={};
    for(const id in u.box)if(!Array.isArray(u.box[id])||!aufgabe(id))delete u.box[id];
    u.liste=Array.isArray(u.liste)?u.liste.filter(aufgabe):[];
    u.i=Math.max(0,Math.min(+u.i||0,u.liste.length));u.gut=+u.gut||0;
    return u;
  }
  // Neue Runde zusammenstellen: erst was wieder fällig ist, dann Neues (leicht zuerst, gut gemischt), dann was am längsten her ist
  function mischen(){
    const u=ueb(), tag=heuteNr(), alle=offen(), wahl=[];
    const art=a=>['move','squares','finde','choice'].find(k=>a[k]);
    const nimm=(l,n)=>{for(l=[...l];l.length&&n>0;n--){
      const w=a=>a.s*1.5+wahl.filter(x=>art(x)===art(a)).length*1.6+wahl.filter(x=>x.th[0]===a.th[0]).length*1.2+Math.random()*2;
      const b=l.map(a=>[a,w(a)]).sort((x,y)=>x[1]-y[1])[0][0];wahl.push(b);l.splice(l.indexOf(b),1)}};
    nimm(alle.filter(a=>u.box[a.id]&&u.box[a.id][1]<=tag),3);
    nimm(alle.filter(a=>!u.box[a.id]&&u.seen[a.id]===undefined),MENGE-wahl.length);
    const rest=alle.filter(a=>!wahl.includes(a)).sort((a,b)=>(+u.seen[a.id]||0)-(+u.seen[b.id]||0)||Math.random()-.5);
    wahl.push(...rest.slice(0,Math.max(0,MENGE-wahl.length)));
    Object.assign(u,{tag,liste:wahl.map(a=>a.id),i:0,gut:0});save();
    return u;
  }
  function heute(uebe){
    if(!offen().length){
      main.innerHTML=`<div class="card l-card end"><div class="big">${karlo('happy')}</div><h2>Erst eine Lektion</h2><p>Die Kurzübung fragt nur Dinge, die du schon gelernt hast. Fang mit der ersten Lektion an.</p></div><a class="btn wide" href="#schach/${lektionen[0].id}">Erste Lektion</a>`;
      rise(main.children);return;
    }
    let u=ueb();const tag=heuteNr();
    const fertig=u.fertig===tag&&(u.tag!==tag||u.i>=u.liste.length);
    if(fertig)return schluss(uebe);
    if(u.tag!==tag||!u.liste.length||u.i>=u.liste.length)u=mischen();
    runde(uebe);
  }
  function runde(uebe){
    const u=ueb(), tag=heuteNr(), ab=u.i, l=u.liste.slice(ab).map(aufgabe);let falsch=false;
    uebe({name:'Kurzübung',steps:l,kopf:at=>`Aufgabe ${ab+at+1} von ${u.liste.length}`,
      falsch(){falsch=true},
      geloest(at){
        const id=l[at].id, b=u.box[id];
        if(falsch)u.box[id]=[0,tag+1];
        else{u.gut++;if(b){if(b[0]>0)delete u.box[id];else u.box[id]=[1,tag+3]}}
        u.seen[id]=tag;u.i=ab+at+1;falsch=false;
        if(u.i>=u.liste.length)u.fertig=tag;
        save();
      },
      fertig(){schluss(uebe);confetti(null,true)}});
  }
  function schluss(uebe){
    const u=ueb(), n=u.liste.length, wieder=u.liste.filter(id=>u.box[id]).length;
    main.innerHTML=`<div class="card l-card end"><div class="big">${karlo('cheer')}</div><h2>Fertig für heute!</h2>
      <p>${u.gut===n?'Alles auf Anhieb richtig.':`${u.gut} von ${n} auf Anhieb richtig.`}${wieder?` ${wieder===1?'Eine Aufgabe zeige':`${wieder} Aufgaben zeige`} ich dir an einem anderen Tag noch einmal, dann sitzt es.`:''}</p>
      <p class="hint">Morgen warten neue Aufgaben auf dich.</p></div>
      <button type="button" class="btn wide" id="ueMehr">Noch ${MENGE} üben</button><a class="btn ghost wide" href="#schach">Zur Übersicht</a>`;
    $('ueMehr').onclick=()=>{mischen();runde(uebe)};
    rise(main.children);hop(main.querySelector('.karlo'));scrollTo(0,0);
  }
  // Karte in der Übersicht, sobald die erste Lektion geschafft ist
  function karte(){
    if(!offen().length)return '';
    const u=ueb(), tag=heuteNr(), da=u.fertig===tag, mitten=u.tag===tag&&u.i>0&&u.i<u.liste.length;
    return `<a class="card el-link sc-heute" href="#schach/heute"><span class="sc-tag" aria-hidden="true">${da&&!mitten?'✓':MENGE}</span><span class="g-txt"><b>Kurzübung für heute</b><span>${mitten?`Weiter bei Aufgabe ${u.i+1} von ${u.liste.length}`:da?'Geschafft. Du darfst gern weiterüben.':'5 kleine Aufgaben zu dem, was du schon kennst'}</span></span><span class="go" aria-hidden="true">→</span></a>`;
  }
  return {mini,heute,karte,stimmt,pattGefahr,PATT,zugTxt};
}
