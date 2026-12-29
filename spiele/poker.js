/* Poker beibringen (Texas Hold’em): Lektionen, Übungsspiel, Turnier und freies Spiel, Spickzettel.
   Regeln und Computer stehen in poker-regeln.js, Chips und Tisch kommen aus casino.js. Es geht nur um Spiel-Chips.
   Alles in einem Block { }, damit sich die Spiele nicht in die Quere kommen. */
{
const D=store.poker=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,game:null,zu:false},store.poker);
// Dein Tisch für neue Spiele: n = Spieler mit dir · art = 'turnier' oder 'frei' · blinds = Hände bis zur nächsten Stufe · tempo der Computer · bluff = wie oft sie bluffen
const T=D.tisch=Object.assign({n:4,art:'turnier',blinds:8,tempo:'normal',bluff:'normal'},D.tisch);
const Z=D.zahlen=Object.assign({haende:0,topf:0,best:0},D.zahlen);
const {handName,bewerten}=Poker;
const NAME=['Du','Sepp','Resi','Vroni','Xaver','Leni'], COLOR=['','#93c5a3','#d6a3ba','#dcab7c','#9cbbe0','#c4b1e6'];
const WESEN=['','Sepp ist vorsichtig. Wenn er viel setzt, hat er meistens etwas.','Resi ist mutig. Sie spielt viele Hände und erhöht gern.','Vroni geht gern mit. Bluffen lohnt sich bei ihr selten.','Xaver blufft gern. Glaub ihm nicht jeden Einsatz.','Leni spielt ausgeglichen und lässt sich schwer durchschauen.'];
const TEMPO={ruhig:['Gemütlich',1.6],normal:['Normal',1],schnell:['Schnell',.45]}, STUFEN_BLINDS={12:'Langsam',8:'Normal',5:'Schnell'};
// Bluffen: Anzeigename und Faktor für Poker.computer. „Normal“ hängt von Stufe und Spieler ab: schwache Hand gesetzt (gemessen) Leicht 6 %, Mittel 10 %, Schwer etwa 20 %
const BLUFF={nie:['Nie',0],selten:['Selten',.4],normal:['Normal',1],oft:['Oft',2.5]}, bluffen=()=>(BLUFF[T.bluff]||BLUFF.normal)[1];
const STRASSE=['Vor dem Flop','Flop','Turn','River'];
const pz=x=>Math.round(x*100)+' %';
const kurz=c=>c.map(x=>card(x)).join('');
// Rechnen im Hintergrund (denken in lernen.js), mit eigenem Notnagel: antwortet er gar nicht, wird hier gerechnet
const rechne=(was,...w)=>new Promise(ok=>{let da=false;const hier=()=>fertig(Poker[was](...w)), fertig=r=>{if(da)return;da=true;clearTimeout(uhr);ok(r)}, uhr=setTimeout(hier,6500);denken('Poker',was,...w).then(fertig,hier)});

/* ---------- Lektionen (Aufbau der Schritte: siehe lernen.js) ----------
   Eigene Schritte: funf = die fünf Karten antippen, die zählen · paare = gute Starthände antippen · sitz = Platz am Tisch antippen · schaetz = Gewinnchance schätzen */
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Topf, Karten und Ziel',steps:[
  {info:1,title:'Es geht um den Topf',text:'Alle legen Chips in die Mitte. Diesen Haufen nennt man <b>Topf</b>. Am Ende jeder Runde bekommt ihn einer. Hier sind das nur Spiel-Chips, echtes Geld gibt es nicht.',topf:345},
  {info:1,title:'Zwei Karten nur für dich',text:'Jeder bekommt zwei Karten, die kein anderer sieht. In die Mitte kommen nach und nach fünf Karten, die <b>alle</b> benutzen dürfen.',table:['H14','C9','D9','S5','H2'],show:['S14','D10']},
  {info:1,title:'Die besten fünf zählen',text:'Aus deinen zwei und den fünf auf dem Tisch suchst du dir die besten <b>fünf</b> aus. Hier: zwei Asse, zwei Neuner und die Zehn.',table:['H14','C9','D9','S14','D10']},
  {choice:1,q:'Welche Karten darfst du für deine fünf nehmen?',opts:['Nur die auf dem Tisch','Beide eigenen und drei vom Tisch','Beliebige fünf aus allen sieben'],ok:2,good:'Genau. Auch nur eine eigene Karte oder gar keine ist erlaubt.',bad:'Es gibt keine Pflicht, die eigenen Karten zu benutzen. Die besten fünf aus allen sieben zählen.'},
  {info:1,title:'Es gibt zwei Wege zum Topf',text:'Weg 1: Am Ende decken alle auf, und du hast die beste Hand.<br>Weg 2: Alle anderen steigen vorher aus. Dann gehört der Topf dir, egal welche Karten du hast.'},
  {choice:1,q:'Du hast schlechte Karten, aber alle anderen sind ausgestiegen. Wer bekommt den Topf?',show:['C7','D2'],opts:['Keiner, er bleibt liegen','Ich','Der mit den besten Karten'],ok:1,good:'Richtig! Wer als Letzter übrig ist, gewinnt. Zeigen musst du deine Karten nicht.',bad:'Wer aussteigt, hat keinen Anspruch mehr auf den Topf. Übrig bist nur du.'}]},
 {id:'paare',name:'Vom Paar zum Drilling',sub:'Die häufigsten Kombinationen',steps:[
  {info:1,title:'Die Karten der Reihe nach',text:'Die 2 ist am niedrigsten, dann geht es hoch bis 10, Bube, Dame, König und <b>Ass</b>. Die Farben sind alle gleich viel wert.',show:['C2','D10','S11','H12','C13','D14']},
  {info:1,title:'Paar, zwei Paare, Drilling',text:'Zwei gleiche Werte sind ein <b>Paar</b>. Zwei Paare schlagen ein Paar. Drei gleiche heißen <b>Drilling</b> und schlagen zwei Paare.',show:['H9','S9','D9']},
  {funf:['S12','D7','H12','C10','D4','S7','H2'],q:'Welche fünf Karten zählen? Tipp sie an.',good:'Zwei Damen, zwei Siebener und dazu die höchste übrige Karte, die Zehn.',tipp:'Zwei Damen und zwei Siebener. Dazu kommt die höchste Karte, die noch übrig ist.'},
  {info:1,title:'Die Beikarte entscheidet',text:'Haben zwei Spieler dasselbe Paar, zählt die höchste Karte daneben. Sie heißt <b>Kicker</b>, auf Deutsch Beikarte.',duell:[['Du',['S14','H13']],['Resi',['D14','C8']]],tisch:['C14','H7','S5','D3','C2']},
  {choice:1,q:'Wer gewinnt?',duell:[['Du',['H11','S9']],['Sepp',['D11','C12']]],tisch:['C11','H8','S6','D4','C2'],opts:['Ich','Sepp','Wir teilen'],ok:1,good:'Beide haben ein Paar Buben. Sepps Dame ist höher als deine Neun, also gewinnt sein Kicker.',bad:'Beide haben ein Paar Buben. Schau dir jetzt die nächsthöchste Karte an.'},
  {choice:1,q:'Und hier?',duell:[['Du',['H6','S6']],['Vroni',['D14','C13']]],tisch:['C6','H14','S13','D4','C9'],opts:['Ich','Vroni','Wir teilen'],ok:0,good:'Dein Drilling Sechser schlägt Asse und Könige. Niedrige Karten können viel wert sein!',bad:'Vroni hat zwei Paare. Zähl einmal deine Sechser.'}]},
 {id:'stark',name:'Straße bis Royal Flush',sub:'Die starken Kombinationen',steps:[
  {info:1,title:'Straße',text:'Fünf Werte hintereinander, die Farbe ist egal. Das Ass darf oben stehen (10 bis Ass) oder unten (Ass, 2, 3, 4, 5).',show:['S5','H6','D7','C8','H9']},
  {info:1,title:'Flush',text:'Fünf Karten derselben Farbe, die Werte sind egal. „Flush“ spricht man „Flasch“. Ein Flush schlägt eine Straße.',show:['H14','H11','H8','H5','H2']},
  {funf:['H13','H4','S13','H9','D5','H7','H11'],q:'Welche fünf Karten zählen?',good:'Fünfmal Herz, also ein Flush. Das ist mehr als das Paar Könige.',tipp:'Schau auf die Farbe. Von welcher sind es fünf Karten?'},
  {info:1,title:'Full House und Vierling',text:'Ein Drilling und ein Paar zusammen heißen <b>Full House</b>. Vier gleiche sind ein <b>Vierling</b> und schlagen es noch.',show:['S10','H10','D10','C4','S4']},
  {info:1,title:'Ganz oben',text:'Straße und Flush in einem heißt <b>Straight Flush</b>. Geht sie bis zum Ass, ist es ein <b>Royal Flush</b>, die beste Hand überhaupt.',show:['S10','S11','S12','S13','S14']},
  {funf:['C5','D3','S14','H4','C9','D2','H14'],q:'Hier versteckt sich etwas. Welche fünf zählen?',good:'Ass, 2, 3, 4, 5: eine Straße. Das Ass zählt hier als Eins.',tipp:'Ein Paar Asse ist zu wenig. Denk daran, dass das Ass auch unter der Zwei stehen darf.'},
  {choice:1,q:'Wer gewinnt?',duell:[['Du',['S9','D8']],['Xaver',['C2','D2']]],tisch:['H7','C6','S5','H2','S12'],opts:['Ich','Xaver','Wir teilen'],ok:0,good:'5, 6, 7, 8, 9: Deine Straße schlägt Xavers Drilling.',bad:'Xaver hat drei Zweier. Und deine 8 und 9 passen wozu?'},
  {choice:1,q:'Und jetzt?',duell:[['Du',['C3','D4']],['Leni',['H2','S6']]],tisch:['S14','H13','D12','C11','S10'],opts:['Ich','Leni','Wir teilen'],ok:2,good:'Die beste Hand liegt schon auf dem Tisch: eine Straße bis zum Ass. Beide spielen sie, also wird der Topf geteilt.',bad:'Schau nur auf den Tisch. Kann einer von euch das noch verbessern?'}]},
 {id:'ablauf',name:'So läuft eine Runde',sub:'Flop, Turn und River',steps:[
  {info:1,title:'Vor dem Flop',text:'Du bekommst deine zwei Karten. Schon jetzt wird das erste Mal gesetzt, obwohl der Tisch noch leer ist.',show:['H12','H11']},
  {info:1,title:'Der Flop',text:'Drei Karten kommen offen auf den Tisch. Das ist der <b>Flop</b>. Danach wird wieder gesetzt.',table:['H9','S11','D4'],show:['H12','H11']},
  {info:1,title:'Turn und River',text:'Dann kommt eine vierte Karte, der <b>Turn</b>, und zum Schluss die fünfte, der <b>River</b>. Nach jeder wird noch einmal gesetzt.',table:['H9','S11','D4','C7','H2'],show:['H12','H11']},
  {info:1,title:'Aufdecken',text:'Sind nach der letzten Setzrunde noch mehrere dabei, zeigen alle ihre Karten. Das heißt <b>Showdown</b>. Die beste Hand bekommt den Topf.'},
  {choice:1,q:'Wie oft wird in einer Runde höchstens gesetzt?',opts:['Einmal','Dreimal','Viermal'],ok:2,good:'Vor dem Flop, nach dem Flop, nach dem Turn und nach dem River.',bad:'Zähl mit: vor dem Flop, nach dem Flop, nach dem Turn, nach dem River.'},
  {choice:1,q:'Wie viele Karten liegen nach dem Turn auf dem Tisch?',opts:['Drei','Vier','Fünf'],ok:1,good:'Drei vom Flop und eine vom Turn.',bad:'Der Flop bringt drei Karten, der Turn eine dazu.'}]},
 {id:'blinds',name:'Geber und Blinds',sub:'Wer zahlt zuerst?',steps:[
  {info:1,title:'Der Geber-Knopf',text:'Die weiße Scheibe mit dem <b>G</b> zeigt, wer Geber ist. Nach jeder Runde wandert sie einen Platz weiter, im Uhrzeigersinn.',tafel:{n:5,btn:2}},
  {info:1,title:'Zwei müssen vorab zahlen',text:'Damit immer etwas im Topf liegt, zahlen die zwei Spieler nach dem Geber einen Pflicht-Einsatz: erst den <b>Small Blind</b> (den kleinen), dann den <b>Big Blind</b> (den großen, doppelt so viel).',tafel:{n:5,btn:2,blinds:1}},
  {sitz:{n:5,btn:0},wo:[2],q:'Du bist Geber. Wer zahlt den Big Blind? Tipp auf den Platz.',good:'Sepp sitzt direkt nach dir und zahlt den Small Blind. Resi zahlt den Big Blind.',bad:'Im Uhrzeigersinn nach dem Geber kommt zuerst der Small Blind, dann der Big Blind.'},
  {info:1,title:'Wer fängt an?',text:'Vor dem Flop beginnt der Spieler nach dem Big Blind. Danach beginnt immer der erste Spieler nach dem Geber. Der Geber selbst ist dann der Letzte.',tafel:{n:5,btn:2,blinds:1}},
  {sitz:{n:5,btn:3,blinds:1},wo:[1],q:'Wer ist vor dem Flop als Erster dran?',good:'Xaver und du habt die Blinds gezahlt. Danach kommt Sepp.',badMap:{4:'Xaver hat den Small Blind gezahlt. Er kommt fast zum Schluss dran.',0:'Du hast den Big Blind gezahlt. Vor dem Flop kommst du deshalb als Letzter dran.'},bad:'Such zuerst den Big Blind. Der Nächste im Uhrzeigersinn fängt an.'},
  {info:1,title:'Zu zweit ist es anders',text:'Sind nur noch zwei Spieler übrig, zahlt der Geber den Small Blind. Er ist vor dem Flop zuerst dran und danach immer als Letzter.'}]},
 {id:'zuege',name:'Was kannst du tun?',sub:'Passen, Schieben, Mitgehen, Erhöhen',steps:[
  {info:1,title:'Keiner hat gesetzt?',text:'Dann kannst du <b>schieben</b> (englisch: Check). Das kostet nichts, und du bleibst dabei. Oder du <b>setzt</b> selbst etwas (Bet).'},
  {info:1,title:'Jemand hat gesetzt?',text:'<b>Mitgehen</b> (Call): Du zahlst genauso viel.<br><b>Erhöhen</b> (Raise): Du zahlst mehr, und die anderen müssen nachziehen.<br><b>Passen</b> (Fold): Du steigst aus. Was du schon gesetzt hast, ist weg.'},
  {choice:1,q:'Resi hat 40 gesetzt. Du willst dabei bleiben, aber nicht mehr zahlen als nötig. Was machst du?',topf:100,opts:['Schieben','Mitgehen','Passen'],ok:1,good:'Du legst auch 40 in den Topf und bist weiter dabei.',badMap:{0:'Schieben geht nur, wenn vor dir keiner gesetzt hat.',2:'Dann wärst du raus.'},bad:'Du musst gleichziehen.'},
  {choice:1,q:'Keiner hat gesetzt, und deine Karten sind schlecht. Was ist am besten?',opts:['Passen','Schieben'],ok:1,good:'Schieben kostet nichts. Vielleicht hilft dir die nächste Karte.',bad:'Aussteigen brauchst du nicht, solange es nichts kostet.'},
  {info:1,title:'Wie viel darf ich erhöhen?',text:'Mindestens so viel, wie zuletzt erhöht wurde. Wurde von 20 auf 60 erhöht, waren das 40 mehr. Die nächste Erhöhung geht dann mindestens auf 100. Nach oben gibt es keine Grenze, deshalb heißt es <b>No Limit</b>.'},
  {choice:1,q:'Der Big Blind ist 20. Sepp erhöht auf 50. Auf wie viel musst du mindestens erhöhen?',opts:['Auf 60','Auf 80','Auf 100'],ok:1,good:'Sepp hat um 30 erhöht. 50 und 30 sind 80.',bad:'Von 20 auf 50 sind es 30 mehr. Um mindestens so viel musst auch du erhöhen.'},
  {info:1,title:'Wann ist Schluss?',text:'Eine Setzrunde endet, wenn alle gleich viel gezahlt haben oder ausgestiegen sind. Erst dann kommt die nächste Karte.'}]},
 {id:'starthand',name:'Gute Starthände',sub:'Welche Karten spielst du?',steps:[
  {info:1,title:'Die meisten Hände sind schlecht',text:'Der wichtigste Tipp für den Anfang: Wirf viel weg. Gute Spieler spielen am vollen Tisch nur etwa jede vierte Hand.'},
  {info:1,title:'Das ist stark',text:'Hohe <b>Paare</b> wie Asse, Könige, Damen und Buben. Dazu zwei hohe Karten wie Ass und König.',show:['S13','H13']},
  {info:1,title:'Das ist brauchbar',text:'Mittlere und kleine Paare, zwei hohe Karten, ein Ass mit einer Karte derselben Farbe und Nachbarn derselben Farbe, etwa Neun und Zehn.',show:['D9','D10']},
  {paare:[['S14','D13'],['H9','C4'],['D11','C11'],['S7','H2']],gut:[0,2],q:'Zwei dieser Starthände sind richtig stark. Welche?',good:'Ass mit König und ein Paar Buben. Damit erhöhst du gern.',badMap:{1:'Neun und Vier passen nicht zusammen: kein Paar, keine Straße in Sicht, nicht einmal dieselbe Farbe.',3:'Sieben und Zwei ist die schlechteste Starthand überhaupt.'}},
  {choice:1,q:'Welche Hand gewinnt öfter, wenn sonst nichts passiert?',duell:[['Links',['H12','S12']],['Rechts',['D14','C13']]],opts:['Links: Paar Damen','Rechts: Ass und König'],ok:0,good:'Knapp, etwa 57 zu 43. Das Paar ist schon fertig, Ass und König müssen noch treffen.',bad:'Ass und König sehen toll aus, sind aber noch gar nichts. Sie brauchen erst einen Treffer.'},
  {paare:[['C8','D3'],['S14','S5'],['H12','D5'],['H10','H11']],gut:[1,3],q:'Welche zwei Hände sind brauchbar?',good:'Beide sind von einer Farbe. Daraus kann ein Flush werden, und Zehn mit Bube ergibt oft eine Straße.',badMap:{0:'Acht und Drei haben nichts gemeinsam.',2:'Die Dame ist hoch, aber die Fünf ist ein schwacher Kicker, und die Farben passen nicht.'}},
  {info:1,title:'Wenn du spielst, dann richtig',text:'Mit einer guten Starthand erhöhst du besser, statt nur mitzugehen. Üblich ist etwa das Zweieinhalbfache bis Dreifache vom Big Blind. Eine Tabelle findest du im Spickzettel.'}]},
 {id:'platz',name:'Der Platz am Tisch',sub:'Warum Letzter sein gut ist',steps:[
  {info:1,title:'Wer später dran ist, weiß mehr',text:'Bist du als Letzter dran, hast du schon gesehen, was alle anderen tun. Das nennt man eine gute <b>Position</b>.',tafel:{n:6,btn:0}},
  {sitz:{n:6,btn:0},wo:[0],q:'Wer ist nach dem Flop als Letzter dran?',good:'Der Geber, also du. Das ist der beste Platz am Tisch.',bad:'Nach dem Flop beginnt der Erste nach dem Geber. Geh einmal ganz herum.'},
  {info:1,title:'Früh vorsichtig, spät mutiger',text:'Sitzen noch viele Spieler hinter dir, spiel nur starke Hände. Als Geber darfst du mehr Hände spielen, weil danach nur noch die Blinds kommen.'},
  {choice:1,q:'Du bist Geber, und alle vor dir haben gepasst. Was machst du mit dieser Hand?',show:['S13','D10'],opts:['Passen','Erhöhen'],ok:1,good:'Nur noch zwei Spieler können dich stören. Oft passen beide, und die Blinds gehören dir.',bad:'Als Erster an einem vollen Tisch wäre Passen richtig. Aber hier kommen nur noch die beiden Blinds.'},
  {choice:1,q:'Dieselbe Hand, aber du bist als Erster dran und fünf Spieler kommen noch.',show:['S13','D10'],opts:['Passen','Erhöhen'],ok:0,good:'Zu fünft hat ziemlich oft einer etwas Besseres. Warte auf eine stärkere Hand.',bad:'Hinter dir sitzen fünf Spieler. Die Gefahr ist groß, dass einer eine bessere Hand hat.'}]},
 {id:'outs',name:'Outs zählen',sub:'Wie oft kommt deine Karte?',steps:[
  {info:1,title:'Karten, die dir helfen',text:'Karten, die deine Hand fertig machen, heißen <b>Outs</b>. Hier fehlt dir ein Herz zum Flush. Von 13 Herzen siehst du vier, also sind noch neun im Spiel: neun Outs.',table:['H11','H6','C2'],show:['H14','H9']},
  {info:1,title:'Die Regel mit 4 und 2',text:'Nach dem Flop: Outs mal <b>4</b>. So viel Prozent Chance hast du ungefähr bis zum River.<br>Nach dem Turn: Outs mal <b>2</b>, weil nur noch eine Karte kommt.'},
  {choice:1,q:'Neun Outs nach dem Flop. Wie groß ist deine Chance ungefähr?',table:['H11','H6','C2'],show:['H14','H9'],opts:['9 %','18 %','36 %'],ok:2,good:'9 mal 4 sind 36. Genau gerechnet sind es 35 Prozent.',bad:'Nach dem Flop kommen noch zwei Karten. Rechne mal 4.'},
  {choice:1,q:'Mit 5, 6, 7, 8 fehlt dir eine Vier oder eine Neun zur Straße. Wie viele Outs sind das?',table:['S6','D7','C13'],show:['H8','C5'],opts:['Vier','Acht','Zwei'],ok:1,good:'Vier Vieren und vier Neunen, zusammen acht.',bad:'Von jedem Wert gibt es vier Karten.'},
  {schaetz:82,q:'Paar Asse gegen Paar Könige, vor dem Flop. Wie oft gewinnen die Asse?',duell:[['Du',['S14','D14']],['Xaver',['H13','C13']]],good:'Etwa 82 von 100 Mal. Ganz sicher ist man beim Poker nie.'},
  {schaetz:20,q:'Du hast vier Herzen, es kommt nur noch der River. Wie oft wird es ein Flush?',table:['H11','H6','C2','S13'],show:['H14','H9'],good:'Neun Outs mal 2 sind 18, genau sind es knapp 20 Prozent.'}]},
 {id:'preis',name:'Lohnt sich der Preis?',sub:'Topf-Chancen einfach erklärt',steps:[
  {info:1,title:'Was kostet es, was bringt es?',text:'Im Topf liegen 150, darin sind Resis 50 schon enthalten. Du müsstest 50 zahlen. Dann wären 200 im Topf, und ein Viertel davon kommt von dir.',topf:150},
  {info:1,title:'Vergleiche zwei Zahlen',text:'Dein Anteil am Topf ist ein Viertel, also 25 Prozent. Gewinnst du öfter als in 25 von 100 Fällen, lohnt sich Mitgehen. Sonst passt du. Das nennt man <b>Topf-Chancen</b> (Pot Odds).'},
  {choice:1,q:'Im Topf liegen 150, Mitgehen kostet 50. Du hast nach dem Flop neun Outs, also etwa 35 Prozent. Und jetzt?',table:['H11','H6','C2'],show:['H14','H9'],topf:150,opts:['Mitgehen','Passen'],ok:0,good:'Du brauchst 25 Prozent und hast 35. Auf Dauer bringt das Chips.',bad:'Vergleiche: Gebraucht werden 25 Prozent. Wie viel hast du?'},
  {choice:1,q:'Nach dem Turn: Im Topf liegen 200, Mitgehen kostet 100. Du hast vier Outs.',table:['S6','D7','C13','H2'],show:['H10','C9'],topf:200,opts:['Mitgehen','Passen'],ok:1,good:'Vier Outs mal 2 sind etwa 8 Prozent. Gebraucht werden 100 von 300, also 33 Prozent. Zu teuer.',bad:'Vier Outs mal 2 sind nur etwa 8 Prozent. Du zahlst aber ein Drittel vom Topf.'},
  {info:1,title:'Merkhilfe',text:'Setzt jemand den <b>halben Topf</b>, brauchst du 25 Prozent. Setzt er den <b>ganzen Topf</b>, brauchst du 33 Prozent. Karlo zeigt dir im Übungsspiel deine Gewinnchance an.'}]},
 {id:'bluff',name:'Bluffen',sub:'Stark tun, wenn man nichts hat',steps:[
  {info:1,title:'So tun, als ob',text:'Du setzt, obwohl du schlechte Karten hast. Glauben dir die anderen, passen sie, und du bekommst den Topf. Das ist ein <b>Bluff</b> (sprich: Blöff).'},
  {info:1,title:'Ein Bluff braucht eine Geschichte',text:'Am besten klappt es gegen <b>einen</b> Gegner, der schwach wirkt, und wenn der Tisch gefährlich aussieht. Hier könntest du gut einen Flush haben.',table:['S14','S9','S4','D7']},
  {choice:1,q:'Gegen wen lohnt sich ein Bluff eher?',opts:['Gegen drei Spieler, die gern mitgehen','Gegen einen vorsichtigen Spieler, der geschoben hat'],ok:1,good:'Einer allein passt viel öfter als drei. Und wer schiebt, ist oft nicht stark.',bad:'Bei drei Gegnern hat fast immer einer etwas. Und wer gern mitgeht, lässt sich nicht verjagen.'},
  {info:1,title:'Der halbe Bluff',text:'Noch besser ist ein Bluff mit Aussicht: Dir fehlt eine Karte zum Flush oder zur Straße. Passen alle, gewinnst du sofort. Wenn nicht, kann deine Karte noch kommen.',table:['H11','H6','C2'],show:['H14','H9']},
  {choice:1,q:'Mit welcher Hand bluffst du hier am liebsten?',table:['D12','D8','C3'],duell:[['A',['D11','D10']],['B',['S6','H2']]],opts:['Mit A','Mit B'],ok:0,good:'Neun Karos machen deinen Flush fertig. Selbst wenn einer mitgeht, hast du noch gute Chancen.',bad:'Mit B kann dir fast keine Karte mehr helfen. Schau dir A an: vier Karos.'},
  {info:1,title:'Nicht zu oft',text:'Wer ständig blufft, dem glaubt keiner mehr. Am Anfang gilt: lieber selten bluffen und mit guten Händen ordentlich setzen.'}]},
 {id:'allin',name:'All-in und Nebentopf',sub:'Wenn die Chips ausgehen',steps:[
  {info:1,title:'Alles in die Mitte',text:'Setzt du alle deine Chips, bist du <b>All-in</b>. Du kannst nicht mehr aussteigen und musst nichts mehr zahlen. Am Ende wird aufgedeckt.'},
  {info:1,title:'Du gewinnst nur, was du mitbezahlt hast',text:'Hast du 100 gesetzt und die anderen 300, darfst du von jedem höchstens 100 gewinnen. Um den Rest spielen die anderen in einem <b>Nebentopf</b> (Side Pot).'},
  {choice:1,q:'Du bist mit 100 All-in. Sepp und Resi haben je 300 gesetzt. Wie viel kannst du höchstens gewinnen?',opts:['700','300','100'],ok:1,good:'Von jedem 100, deine eigenen mitgezählt. Im Nebentopf liegen 400 nur für Sepp und Resi.',bad:'Von jedem zählt nur so viel, wie du selbst gesetzt hast: dreimal 100.'},
  {choice:1,q:'Du hast die beste Hand, Resi die zweitbeste. Wer bekommt den Nebentopf mit 400?',opts:['Ich','Resi','Er wird geteilt'],ok:1,good:'In den Nebentopf hast du nichts gezahlt. Unter den beiden anderen ist Resi besser.',bad:'Den Hauptpot bekommst du. Um den Nebentopf spielen nur Sepp und Resi.'},
  {info:1,title:'Zu viel gesetzt?',text:'Setzt du 500, und der einzige Gegner hat nur 200, bekommst du 300 sofort zurück. Mehr als er hat, kann er nicht verlieren.'},
  {choice:1,q:'Im Turnier hast du nur noch fünf Big Blinds und bekommst diese Hand. Was tun?',show:['S14','H10'],opts:['Alles setzen','Klein mitgehen','Passen und weiter warten'],ok:0,good:'Mit so wenigen Chips fressen dich die Blinds auf. Eine gute Hand und All-in, das setzt die anderen unter Druck.',badMap:{1:'Gehst du nur mit, musst du später oft aussteigen und hast fast nichts mehr.',2:'Die Blinds steigen und kommen immer wieder. Auf eine viel bessere Hand kannst du kaum warten.'},bad:'Denk an die Blinds.'}]}];

/* ---------- Bilder in den Lektionen ---------- */
// Spieler rund um den Tisch: Platz 0 = du unten, dann im Uhrzeigersinn. Bei weniger Gegnern verteilen sie sich gleichmäßig
const PLATZ=[[],[0,3],[0,2,4],[0,2,3,4],[0,1,2,4,5],[0,1,2,3,4,5]];
function tafel({n,btn,blinds},tippen){
  const sb=(btn+1)%n, bb=(btn+2)%n;
  return `<div class="pk-tafel"><div class="ca-tisch oval"><i></i></div>${Array.from({length:n},(_,p)=>`<${tippen?`button type="button" data-platz="${p}"`:'span'} class="pk-tp pk-t${PLATZ[n-1][p]}">${p?robo(false,false,COLOR[p],NAME[p][0]):`<i class="pk-du">Du</i>`}${(n=>n?`<small>${n}</small>`:'')(blinds&&p===sb?'Small Blind':blinds&&p===bb?'Big Blind':p?NAME[p]:'')}${p===btn?'<i class="pk-g">G</i>':''}</${tippen?'button':'span'}>`).join('')}</div>`;
}
function bild(s){
  return (s.tafel?tafel(s.tafel):'')+(s.topf?`<div class="pk-tb">${stapel(s.topf)}<span>Im Topf <b>${betrag(s.topf)}</b></span></div>`:'')
    +(s.tisch?`<div class="l-row small"><span class="cap">Auf dem Tisch</span>${kurz(s.tisch)}</div>`:'')
    +(s.duell?`<div class="pk-duell">${s.duell.map(([n,k])=>`<div><small>${n}</small><span>${kurz(k)}</span></div>`).join('')}</div>`:'');
}
const KINDS={
  funf:{hint:'Tipp auf fünf Karten!',html:s=>`<div class="l-row"><span class="cap">Auf dem Tisch</span>${s.funf.slice(2).map(c=>card(c,{btn:1})).join('')}</div><div class="l-row hand"><span class="cap">Deine Karten</span>${s.funf.slice(0,2).map(c=>card(c,{btn:1})).join('')}</div>`,
    click(e,s,{box,say,solve}){
      const k=e.target.closest('[data-card]');if(!k)return;
      const da=()=>[...box.querySelectorAll('.pk-wahl')];
      if(!k.classList.contains('pk-wahl')&&da().length>4){shake(k);return say(false,'Fünf sind schon ausgewählt. Tipp zuerst eine davon wieder ab.')}
      k.classList.toggle('pk-wahl');k.setAttribute('aria-pressed',k.classList.contains('pk-wahl'));
      const w=da().map(x=>x.dataset.card);
      if(w.length<5)return;
      const ist=bewerten(w), soll=bewerten(s.funf);
      if(ist!==soll){da().forEach(shake);return say(false,`Das wäre: ${handName(ist)}. Es geht noch besser. ${s.tipp}`)}
      da().forEach(x=>x.classList.add('right'));confetti(k);solve(`<b>${handName(soll)}!</b> ${s.good}`);
    }},
  paare:{hint:'Tipp auf die richtigen Hände!',html:s=>`<div class="pk-paare">${s.paare.map((p,i)=>`<button type="button" class="pk-paar" data-paar="${i}" aria-label="${p.map(cardName).join(' und ')}">${kurz(p)}</button>`).join('')}</div>`,
    click(e,s,{box,say,solve}){
      const b=e.target.closest('[data-paar]');if(!b||b.classList.contains('pk-gut'))return;
      const i=+b.dataset.paar;
      if(!s.gut.includes(i)){b.classList.add('pk-aus');shake(b);return say(false,s.badMap[i])}
      b.classList.add('pk-gut');confetti(b);
      if(box.querySelectorAll('.pk-gut').length<s.gut.length)return say(true,'Richtig! Eine fehlt noch.',true);
      solve(s.good);
    }},
  sitz:{hint:'Tipp auf einen Platz!',html:s=>tafel(s.sitz,true),
    click(e,s,{say,solve}){
      const b=e.target.closest('[data-platz]');if(!b)return;
      const p=+b.dataset.platz;
      if(!s.wo.includes(p)){shake(b);return say(false,s.badMap?.[p]||s.bad)}
      b.classList.add('pk-gut');confetti(b);solve(s.good);
    }},
  schaetz:{hint:'Schieb den Regler und tipp auf „Schätzen“.',html:s=>`${bild(s)}${s.table?`<div class="l-row small"><span class="cap">Auf dem Tisch</span>${kurz(s.table)}</div><div class="l-row small"><span class="cap">Deine Karten</span>${kurz(s.show)}</div>`:''}
      <div class="pk-schaetz"><output>50 %</output><input type="range" min="0" max="100" value="50" aria-label="Deine Schätzung in Prozent"><button type="button" class="btn" data-los>Schätzen</button></div>`,
    start(s,{box}){const r=box.querySelector('input');r.oninput=()=>{box.querySelector('output').textContent=r.value+' %'}},
    click(e,s,{box,solve}){
      if(!e.target.closest('[data-los]'))return;
      const r=box.querySelector('input'), d=Math.abs(r.value-s.schaetz);r.disabled=true;box.querySelector('[data-los]').disabled=true;
      box.querySelector('output').innerHTML=`${r.value} % <small>richtig: ${s.schaetz} %</small>`;
      if(d<=10)confetti(box.querySelector('output'));
      solve((d<=4?'Volltreffer! ':d<=10?'Gut geschätzt! ':'Das überrascht viele. ')+s.good);
    }}};

/* ---------- Spickzettel ---------- */
const RANGLISTE=[['Royal Flush','10 bis Ass in einer Farbe','S10 S11 S12 S13 S14'],['Straight Flush','Straße in einer Farbe','H5 H6 H7 H8 H9'],['Vierling','vier gleiche','C12 D12 H12 S12 D7'],['Full House','Drilling und Paar','S10 H10 D10 C4 S4'],['Flush','fünf in einer Farbe','D14 D11 D8 D6 D3'],
  ['Straße','fünf hintereinander','S6 H7 D8 C9 S10'],['Drilling','drei gleiche','H8 S8 D8 C13 H2'],['Zwei Paare','','S13 D13 C5 H5 S9'],['Ein Paar','','H11 C11 S14 D7 C3'],['Höchste Karte','wenn sonst nichts da ist','C14 D12 S9 H6 C3']];
function starttafel(){
  const l=[...Poker.ZEICHEN].map((z,i)=>i).reverse(), kz=i=>RANK_SHORT[i+2]||i+2;
  return `<div class="pk-start" role="img" aria-label="Tabelle der Starthände. Stark: hohe Paare und Ass mit König oder Dame. Schwach: niedrige Karten ohne Verbindung.">${l.map((a,y)=>l.map((b,x)=>{const h=Math.max(a,b),t=Math.min(a,b),s=x>y,r=Poker.RANG[h*13+t+(s?169:0)];return `<i class="pk-r${r<.07?1:r<.2?2:r<.4?3:4}">${kz(h)}${h===8&&t===8?'<br>':''}${kz(t)}</i>`}).join('')).join('')}</div>
    <p class="pk-leg"><span><i class="pk-r1"></i>sehr stark</span><span><i class="pk-r2"></i>gut</span><span><i class="pk-r3"></i>auf spätem Platz</span><span><i class="pk-r4"></i>lieber passen</span></p>`;
}
function rules(){
  openDlg(`<div class="sheet-head"><h2>Spickzettel Poker</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Die Kombinationen, beste zuerst</h3><ol class="pk-rang">${RANGLISTE.map(([n,t,k])=>`<li><span><b>${n}</b>${t?`<small>${t}</small>`:''}</span><span class="pk-mini">${kurz(k.split(' '))}</span></li>`).join('')}</ol>
    <p>Gleiche Kombination? Dann zählt der höhere Wert, danach die Beikarten (Kicker). Ist alles gleich, wird geteilt.</p>
    <h3>So läuft eine Runde</h3><p>Zwei Karten für jeden, setzen. <b>Flop</b> (3 Karten), setzen. <b>Turn</b> (1 Karte), setzen. <b>River</b> (1 Karte), setzen. Dann aufdecken.</p>
    <h3>Deine Möglichkeiten</h3><p><b>Passen</b> (Fold): aussteigen.<br><b>Schieben</b> (Check): nichts setzen, wenn keiner gesetzt hat.<br><b>Mitgehen</b> (Call): gleich viel zahlen.<br><b>Setzen / Erhöhen</b> (Bet / Raise): mindestens um so viel wie die letzte Erhöhung, sonst mindestens ein Big Blind.<br><b>All-in</b>: alle Chips.</p>
    <h3>Geber und Blinds</h3><p>Nach dem Geber (G) zahlt der Nächste den Small Blind, der Übernächste den Big Blind. Vor dem Flop beginnt der Spieler nach dem Big Blind, danach der erste nach dem Geber. Zu zweit zahlt der Geber den Small Blind.</p>
    <h3>All-in und Nebentopf</h3><p>Wer weniger gesetzt hat, kann von jedem nur so viel gewinnen, wie er selbst gezahlt hat. Um den Rest spielen die anderen.</p>
    <h3>Starthände</h3><p>Oben rechts: beide Karten in derselben Farbe. Unten links: verschiedene Farben. In der Mitte: Paare. A = Ass, K = König, D = Dame, B = Bube.</p>${starttafel()}
    <h3>Outs</h3><p>Karten zählen, die dir helfen. Nach dem Flop mal 4, nach dem Turn mal 2, das ist ungefähr deine Chance in Prozent.</p>
    <h3>Topf-Chancen</h3><p>Halber Topf gesetzt: Du brauchst 25 %. Ganzer Topf: 33 %. Hast du mehr, lohnt sich Mitgehen.</p>
    <h3>Karlos Gewinnchance</h3><p>Karlo spielt die Hand im Kopf ein paar Tausend Mal zu Ende. Er sieht nur, was du siehst, und schätzt die Karten der anderen danach, wie sie gesetzt haben.</p>`);
}

/* ---------- Dein Tisch (#poker/tisch) ---------- */
const ARTEN_SPIEL=[['turnier','Turnier','Alle starten mit 1.000 Chips, und die Blinds steigen. Wer keine Chips mehr hat, ist raus. Gewonnen hast du, wenn du alle Chips hast.'],
  ['frei','Freies Spiel','Feste Blinds, kein Ende. Du kannst jederzeit nachladen oder aufhören. Zählt nicht für die Statistik.']];
const nZahl=()=>Math.min(6,Math.max(2,T.n|0));
const tischTxt=()=>`${T.art==='frei'?'Freies Spiel':'Turnier'} gegen ${nZahl()-1} Computer`;
const zusatz=()=>`<a class="card el-link" href="#poker/tisch"><span class="g-txt"><b>Dein Tisch</b><span>${tischTxt()}</span></span><span class="go" aria-hidden="true">→</span></a>
  ${blattZeile()}
  ${Z.haende?`<p class="hint pk-zahlen">${Z.haende===1?'1 Hand':`${betrag(Z.haende)} Hände`} gespielt · größter Topf ${betrag(Z.topf)}${Z.best>0?` · beste Hand: ${handName(Z.best)}`:''}</p>`:''}`;
function tischSeite(){
  const offen=D.game||D.partie.game;
  main.innerHTML=`<div class="hero-d"><h2>Dein Tisch</h2><p>Gilt für jedes neue Spiel.${offen?' Dein laufendes Spiel geht unverändert weiter.':''}</p></div>
    <div class="card rg"><h3>Wie viele Computer-Gegner?</h3><div class="rg-n pk-anz">${[2,3,4,5,6].map(n=>`<button type="button" class="btn" data-n="${n}">${n-1}</button>`).join('')}</div><p class="hint" id="pkN"></p></div>
    <h3 class="rg-h">Was möchtest du spielen?</h3>
    ${ARTEN_SPIEL.map(([a,n,t])=>`<button type="button" class="card rg-werk" data-art="${a}"><i aria-hidden="true"></i><span class="g-txt"><b>${n}</b><span>${t}</span></span></button>`).join('')}
    <h3 class="rg-h">Tempo</h3>
    <div class="card rg"><label class="set-row"><span>Blinds steigen<small id="pkB"></small></span><select id="pkBlinds">${[12,8,5].map(v=>`<option value="${v}">${STUFEN_BLINDS[v]}</option>`).join('')}</select></label>
      <label class="set-row"><span>Computer<small>So schnell spielen die anderen.</small></span>${tempoWahl()}</label></div>
    <h3 class="rg-h">Bluffen</h3>
    <div class="card rg"><label class="set-row"><span>So oft bluffen die Computer<small>Je höher die Stufe, desto öfter und geschickter.</small></span>${bluffWahl()}</label></div>
    <a class="btn wide" href="#poker/${D.partie.game?'partie':'stufen'}">${D.partie.game?'Partie fortsetzen':'Spielen'}</a><a class="btn ghost wide" href="#poker/spiel">${D.game?'Übungsspiel fortsetzen':'Übungsspiel mit Karlo'}</a>`;
  const zeig=()=>{
    main.querySelectorAll('[data-n]').forEach(b=>{const an=+b.dataset.n===nZahl();b.classList.toggle('ghost',!an);b.setAttribute('aria-pressed',an)});
    $('pkN').textContent=nZahl()===2?'Zu zweit geht es schnell, und du spielst fast jede Hand.':nZahl()>4?'Viele Gegner: Warte öfter auf gute Karten.':'Ein guter Tisch zum Üben. Jeder Computer spielt ein bisschen anders.';
    main.querySelectorAll('[data-art]').forEach(b=>{const an=b.dataset.art===(T.art==='frei'?'frei':'turnier');b.classList.toggle('an',an);b.setAttribute('aria-pressed',an)});
    $('pkBlinds').value=STUFEN_BLINDS[T.blinds]?T.blinds:8;$('pkBlinds').disabled=T.art==='frei';
    $('pkB').textContent=T.art==='frei'?'Im freien Spiel bleiben sie immer gleich.':`Alle ${$('pkBlinds').value} Hände kommt die nächste Stufe.`;
  };
  const setz=w=>{Object.assign(T,w);save();zeig()};
  main.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>setz({n:+b.dataset.n}));
  main.querySelectorAll('[data-art]').forEach(b=>b.onclick=()=>setz({art:b.dataset.art}));
  $('pkBlinds').onchange=e=>setz({blinds:+e.target.value});tempoBind();bluffBind();
  zeig();rise(main.children);
}
const tempoWahl=()=>`<select id="pkTempo">${Object.entries(TEMPO).map(([v,[n]])=>`<option value="${v}">${n}</option>`).join('')}</select>`;
const tempoBind=()=>{$('pkTempo').value=TEMPO[T.tempo]?T.tempo:'normal';$('pkTempo').onchange=e=>{T.tempo=e.target.value;save()}};
const bluffWahl=()=>`<select id="pkBluff">${Object.entries(BLUFF).map(([v,[n]])=>`<option value="${v}">${n}</option>`).join('')}</select>`;
const bluffBind=()=>{$('pkBluff').value=BLUFF[T.bluff]?T.bluff:'normal';$('pkBluff').onchange=e=>{T.bluff=e.target.value;save()}};

/* ---------- Kleine Bausteine ---------- */
/* Der Topf als Haufen: Je mehr Big Blinds darin liegen, desto mehr Chips sieht man (2 bis 12, höchstens 4 übereinander).
   Große Chips werden dafür in kleinere gewechselt, der Betrag stimmt immer */
function haufen(n,bb){
  const l=[], w=CHIP_ART.map(a=>a[0]), soll=Math.min(12,Math.max(2,Math.round(2*Math.log2(n/bb+1))));let r=n;
  for(const v of w)while(r>=v){l.push(v);r-=v}
  for(let i=0;l.length<soll&&i<w.length-1;)if(l.includes(w[i])){l.splice(l.indexOf(w[i]),1,...Array(w[i]/w[i+1]).fill(w[i+1]));l.sort((a,b)=>b-a)}else i++;
  const m=Math.min(l.length,soll), k=Math.ceil(m/4);
  return `<span class="pk-haufen" aria-hidden="true">${Array.from({length:k},(_,s)=>l.slice(0,m).filter((v,i)=>i%k===s)).map(t=>`<span class="ca-stapel" style="--n:${t.length}">${t.map((v,i)=>`<i style="--cf:${chipArt(v)[1]};--i:${i}"></i>`).join('')}</span>`).join('')}</span>`;
}
// Chip-Verlauf im freien Spiel als ruhige Linie
function kurve(l,start){
  if(l.length<2)return '';
  const lo=Math.min(...l,start), hi=Math.max(...l,start), y=v=>6+(hi===lo?.5:(hi-v)/(hi-lo))*68;
  return `<svg class="pk-kurve" viewBox="0 0 300 80" preserveAspectRatio="none" role="img" aria-label="Verlauf deiner Chips: Start ${betrag(l[0])}, jetzt ${betrag(l[l.length-1])}"><path class="pk-null" d="M0 ${y(start)}H300"/><path d="M${l.map((v,i)=>`${(i/(l.length-1)*300).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}"/></svg>`;
}
const TU={sb:'zahlt den Small Blind',bb:'zahlt den Big Blind',fold:'passt',check:'schiebt',call:'geht mit',bet:'setzt',raise:'erhöht auf'}, TUST={sb:'zahlst den Small Blind',bb:'zahlst den Big Blind',fold:'passt',check:'schiebst',call:'gehst mit',bet:'setzt',raise:'erhöhst auf'};
const satz=(l,nm)=>`${nm(l.p)} ${(l.p?TU:TUST)[l.act]}${l.act==='fold'||l.act==='check'?'':` ${betrag(l.act==='raise'?l.to:l.z)}`}${l.all?' (All-in)':''}`;
// Eine fertige Hand nachlesen. nm(p) = Name von Platz p, zu = Karten, die verdeckt geblieben sind (nur online)
function verlauf(h,nm){
  const karten=h.hands.map((k,p)=>p&&h.zu?.[p]?null:k), n=h.board.length, st=[0,1,2,3].filter(s=>!s||n>=s+2);
  openDlg(`<div class="sheet-head"><h2>Hand ${h.hand}</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <p class="hint">Blinds ${betrag(h.sb)} / ${betrag(h.bb)} · Geber: ${nm(h.btn)}</p>
    <h3>Deine Karten</h3><div class="mini">${karten[0]?.length?kurz(karten[0]):'Du warst nicht dabei.'}</div>
    ${st.map(s=>{const l=h.log.filter(x=>x.s===s);return `<h3>${STRASSE[s]}</h3>${s?`<div class="mini">${kurz(s===1?h.board.slice(0,3):[h.board[s+1]])}</div>`:''}${l.length?`<p>${l.map(x=>satz(x,nm)).join(' · ')}</p>`:h.log.some(x=>x.s===s-1)?'<p>Keiner kann mehr setzen.</p>':''}`}).join('')}
    <h3>Ergebnis</h3>${karten.map((k,p)=>k&&h.wert[p]?`<div class="pk-hv"><span class="pk-mini">${kurz(k)}</span><span><b>${nm(p)}</b> ${handName(h.wert[p])}</span></div>`:'').join('')}
    <p>${h.gewinn.flatMap((x,p)=>x?[`${nm(p)} ${p?'bekommt':'bekommst'} ${betrag(x)}`]:[]).join(' · ')}.${h.zurueck?` ${betrag(h.zurueck.z)} ${h.zurueck.z===1?'ging':'gingen'} vorher an ${h.zurueck.p?nm(h.zurueck.p):'dich'} zurück, weil keiner mitgegangen ist.`:''}</p>`);
}
const TAG={sb:'Blind',bb:'Blind',fold:'Passt',check:'Schiebt',call:'Geht mit',bet:'Setzt',raise:'Erhöht'};

/* ---------- Spielen (Übungsspiel, Turnier, freies Spiel) ---------- */
function game(P){                                     // P: siehe Kopf von lernen.js
  const K=P.netz;                                     // K = Online-Runde (online-runde.js), dann sitzen dort Freunde
  let g=K?P.game:Poker.pruef(P.game), timer=null, alive=true, fertig=false;
  let zug=0;                                          // zählt jede Änderung: damit nach dem Rechnen klar ist, ob der Stand noch derselbe ist
  let regler=null, sicher=null, tip=null, note='', rat=null, verteilt=true, busy=false, seit=0, lastHead='', vor=null, laedt=false;
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const f=()=>unterSich()?.25:(TEMPO[T.tempo]||TEMPO.normal)[1];
  const unterSich=()=>K&&g.raus.every((r,p)=>r||!K.mensch(p));      // online: alle Menschen sind ausgeschieden, die Computer spielen den Rest zügig zu Ende
  const nm=p=>K&&p?K.name(p):NAME[p&&g.typ[p]], ende=()=>g.phase==='ende', dran=()=>g.phase==='setzen'&&g.turn===0&&!busy;
  const offen=p=>!g.fold[p]&&(g.offen||ende()&&g.erg.auf);      // liegen seine Karten offen auf dem Tisch?
  const slot=p=>PLATZ[g.n-1][p];

  function start(){
    clearTimeout(timer);
    g=Poker.create({n:nZahl(),frei:T.art==='frei',tempo:STUFEN_BLINDS[T.blinds]?+T.blinds:8});P.game=g;zug++;save();
    fertig=busy=false;verteilt=true;vor=null;frisch();zLeer();
    draw('neu');schritt(500);
  }
  const frisch=()=>{regler=sicher=tip=rat=null;note=''};

  /* ----- Texte ----- */
  function coach(){
    if(ende())return ergebnis();
    if(g.phase==='karten')return g.offen?['Alle Karten auf den Tisch','Keiner kann mehr setzen. Jetzt entscheiden die Karten.']:['Die Setzrunde ist vorbei',g.street<3?`Gleich kommt ${['der Flop','der Turn','der River'][g.street]}.`:'Jetzt wird aufgedeckt.'];
    const l=Poker.legal(g), p=g.turn;
    if(p){
      const wo=g.fold[0]?g.raus[0]?K?'Du bist ausgeschieden und schaust zu.':'':'Du hast gepasst und schaust zu.':g.stacks[0]===0?'Du bist All-in und kannst dich zurücklehnen.':l.call?`${betrag(l.call)} kostet das Mitgehen.`:'Bisher hat keiner gesetzt.';
      return [`${nm(p)} überlegt …`,wo];
    }
    if(!l.call)return ['Du bist dran',g.street?'Bisher hat keiner gesetzt. Schieben kostet nichts.':'Mitgehen ist schon bezahlt. Schieben kostet nichts.'];
    const e=[...g.log].reverse().find(x=>x.act==='bet'||x.act==='raise'), wer=e&&e.s===g.street&&e.p?`${nm(e.p)} hat ${e.act==='bet'?`${betrag(e.to)} gesetzt`:`auf ${betrag(e.to)} erhöht`}. `:'';
    return ['Du bist dran',`${wer}Mitgehen kostet ${betrag(l.call)}, Topf: ${betrag(Poker.topf(g))}.`];
  }
  function ergebnis(){
    const e=g.erg, si=[...new Set(e.toepfe.flatMap(t=>t.sieger))], haupt=e.toepfe[0].sieger, ich=e.gewinn[0];
    const kopf=e.toepfe.length===1&&haupt.length>1?`${haupt.includes(0)?'Ihr teilt':'Geteilt:'} ${haupt.includes(0)?'euch den Topf':haupt.map(nm).join(' und ')}`:ich&&si.length===1?`Du gewinnst ${betrag(ich)}`:si.length===1?`${nm(si[0])} gewinnt ${betrag(e.gewinn[si[0]])}`:si.map(p=>`${nm(p)} ${betrag(e.gewinn[p])}`).join(', ');
    let txt=!e.auf?(si[0]?`Alle anderen haben gepasst. ${nm(si[0])} muss nichts zeigen.`:'Alle anderen haben gepasst.'):e.toepfe.length>1?`Haupttopf ${betrag(e.toepfe[0].summe)} mit ${handName(e.wert[haupt[0]])}. ${e.toepfe.length>2?`${e.toepfe.length-1} Nebentöpfe`:'Nebentopf'}: ${e.toepfe.slice(1).map(t=>`${t.sieger.map(nm).join(' und ')} ${betrag(t.summe)}`).join(', ')}.`:`Beste Hand: ${handName(e.wert[haupt[0]])}.`;
    if(fertig&&K&&(g.frei||!g.stacks[0]))txt+=g.frei?' Das war die letzte Hand.':` ${nm(g.stacks.findIndex(s=>s>0))} hat jetzt alle Chips.`;
    else if(fertig)txt+=Poker.stand(g)>0?' Das war der letzte Gegner!':' Du hast keine Chips mehr.';
    else if(!P.real&&!ich&&e.auf&&!g.fold[0])txt+=` Du hattest: ${handName(e.wert[0])}.`;
    else if(K&&!g.frei&&!g.raus[0]&&!g.stacks[0])txt+=' Du bist ausgeschieden.';
    return [kopf,txt];
  }
  // Was habe ich gerade? (rechts neben deinen Karten)
  function rechts(){
    if(g.raus[0])return '';
    if(!P.real&&P.help&&verdeckt())return '<small>Du hast</small><b>verdeckt</b>';
    if(!P.real&&P.help){
      const k=[...g.hands[0],...g.board], n=k.length>2?handName(bewerten(k)):startName(g.hands[0]);
      const c=!g.fold[0]&&!ende()&&!g.offen&&rat&&rat.r?rat.r.e:null;
      return `<small>${g.fold[0]?'Du hattest':'Du hast'}</small><b>${n}</b>${c==null?'':`<small class="pk-chance">Chance <b>${pz(c)}</b></small>`}`;
    }
    if(g.frei){const d=(ende()?g.stacks:g.vor)[0]-g.geladen[0];return `<small>Bilanz</small><b>${d>0?'+':''}${betrag(d)}</b>`}
    return `<small>Im Turnier</small><b>${g.stacks.filter((s,p)=>s>0||!g.fold[p]).length} von ${g.n}</b>`;
  }
  /* Karten verstecken (D.zu, gilt überall und bleibt, bis du wieder tippst): Tippen = zu oder auf, bei verdeckten Karten Halten = nur kurz schauen.
     Beim Aufdecken am Ende der Hand sehen sie ohnehin alle, dann liegen sie offen */
  let guck=false, gucktSeit=0;
  const verdeckt=()=>D.zu&&!guck&&!(ende()&&g.erg.auf&&!g.fold[0]);
  const AUGE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="3"/><path class="pk-strich" d="M4 20 20 4"/></svg>';
  function decken(){                                  // nur die Klasse wechseln, damit die Karten sofort weg sind
    const k=main.querySelector('.pk-karten'), zu=verdeckt();if(!k||k.classList.contains('pk-zu')===zu)return;
    k.classList.toggle('pk-zu',zu);k.setAttribute('aria-label',KARTEN_TXT());
    const r=main.querySelector('.pk-rechts');if(r)r.innerHTML=rechts();
    k.querySelectorAll('.pc').forEach(e=>anim(e,[{transform:'perspective(500px) rotateY(75deg)'},{transform:'none'}],170));
  }
  const KARTEN_TXT=()=>verdeckt()?'Deine Karten sind verdeckt. Antippen zum Zeigen':'Deine Karten. Antippen zum Verstecken';
  const startName=h=>{const [a,b]=[...h].sort((x,y)=>y.slice(1)-x.slice(1));return a.slice(1)===b.slice(1)?handName(bewerten(h)):`${rankName(a.slice(1))} und ${rankName(b.slice(1))}${a[0]===b[0]?', eine Farbe':''}`};

  /* ----- Anzeige ----- */
  // Letzte Aktion eines Spielers in dieser Setzrunde, beim Aufdecken seine Kombination
  function schild(p){
    if(g.raus[p])return g.platz[p]?`Platz ${g.platz[p]}`:'';
    if(ende()&&g.erg.auf&&!g.fold[p])return Poker.ARTEN[Poker.artVon(g.erg.wert[p])];
    if(g.fold[p])return 'Passt';
    const l=[...g.log].reverse().find(x=>x.p===p&&x.s===g.street);
    return g.stacks[p]===0&&!ende()?'All-in':l&&!ende()?TAG[l.act]:'';
  }
  const chips=p=>g.stacks[p]-(ende()&&!verteilt?g.erg.gewinn[p]:0);
  // Die fünf Karten des Siegers bleiben hell, alles andere wird abgedunkelt
  function hell(){
    if(!ende()||!g.erg.auf)return null;
    const s=g.erg.toepfe[0].sieger, x=new Set();s.forEach(p=>Poker.beste5([...g.hands[p],...g.board]).forEach(c=>x.add(c)));return x;
  }
  const licht=(h,c,ok=true)=>!h?'':ok&&h.has(c)?'pk-top':'off';
  function sitz(p,h){
    const t=g.typ[p], weg=g.fold[p], auf=offen(p), tag=schild(p), sieg=ende()&&g.erg.gewinn[p]>0, denkt=g.phase==='setzen'&&g.turn===p&&!busy;
    return `<button type="button" class="pk-sitz pk-p${slot(p)} ${g.raus[p]?'pk-raus':weg?'pk-weg':''} ${sieg?'pk-sieg':''} ${denkt?'pk-dran':''} ${tag==='All-in'?'pk-allin':''}" data-sitz="${p}" aria-label="${nm(p)}, ${betrag(chips(p))} Chips${tag?', '+tag:''}">
      <span class="pk-figur">${robo(denkt,false,COLOR[t]||'#e0d58a',K?K.zeichen(p):NAME[t][0])}</span>
      <span class="pk-blatt ${auf?'pk-auf':''}">${weg?'':g.hands[p].map(c=>auf?card(c,{cls:licht(h,c)}):back()).join('')}</span>
      <span class="pk-schild"><b${nm(p).length>8?` class="pk-lang" style="--l:${nm(p).length}"`:''}>${nm(p)}</b><small>${g.raus[p]?'raus':betrag(chips(p))}</small></span><span class="pk-tag ${tag?'':'pk-leer'} ${tag==='All-in'?'pk-heiss':tag==='Passt'||tag==='Schiebt'?'pk-still':''}">${tag}</span></button>`;
  }
  function knoepfe(){
    const l=dran()?Poker.legal(g):null, tippK=P.real?'':`<button type="button" class="btn ghost pk-tipp" data-act="tip" aria-label="Tipp von Karlo" ${dran()&&!laedt?'':'disabled'}>💡</button>`;
    if(ende()){
      const leer=g.frei&&g.stacks[0]===0;
      return `<div class="pk-acts pk-zwei"><button type="button" class="btn ghost" data-act="verlauf">Verlauf</button><button type="button" class="btn" data-act="next">${fertig?'Ergebnis ansehen':leer?'Nachladen und weiter':'Nächste Hand'}</button></div>`;
    }
    if(g.fold[0]&&K)return `<div class="pk-acts pk-eins"><button type="button" class="btn ghost" disabled>${g.raus[0]?'Du schaust zu':'Gepasst, du schaust zu'}</button></div>`;
    if(g.fold[0])return `<div class="pk-acts pk-eins"><button type="button" class="btn ghost" data-act="skip" ${busy?'disabled':''}>${busy?'Wird zu Ende gespielt …':'Runde überspringen'}</button></div>`;
    if(l&&regler!=null)return `<div class="pk-acts pk-zwei"><button type="button" class="btn ghost" data-act="zu">Zurück</button><button type="button" class="btn" data-act="raise">${raiseTxt(l)}</button></div>`;
    const allCall=l&&l.call&&l.call===g.stacks[0];
    return `<div class="pk-acts ${P.real?'':'pk-vier'}">${tippK}<button type="button" class="btn ghost" data-act="fold" ${l&&l.call?'':'disabled'}>Passen</button>
      ${l&&l.call?`<button type="button" class="btn ${sicher==='call'?'pk-warn':''}" data-act="call">${sicher==='call'?'<span>Wirklich alles?<small>Nochmal tippen</small></span>':`<span>${allCall?'All-in':'Mitgehen'}<small>${betrag(l.call)}</small></span>`}</button>`:`<button type="button" class="btn ${l?'':'ghost'}" data-act="check" ${l?'':'disabled'}>Schieben</button>`}
      <button type="button" class="btn ghost" data-act="auf" ${l&&l.max?'':'disabled'}>${g.cur||!l?'Erhöhen':'Setzen'}</button></div>`;
  }
  const raiseTxt=l=>regler>=l.max?sicher==='raise'?'<span>Wirklich alles?<small>Nochmal tippen</small></span>':`<span>All-in<small>${betrag(l.max)}</small></span>`:`<span>${g.cur?'Erhöhen auf':'Setzen'}<small>${betrag(regler)}</small></span>`;
  // Schnellwahl: Anteil vom Topf, gerechnet nach dem Mitgehen (so zählt man am Pokertisch)
  const anteil=(l,x)=>{const v=Math.round((g.cur+(Poker.topf(g)+l.call)*x)/5)*5;return Math.max(l.min,Math.min(l.max,v))};
  const WAHL=[['Kleinster',l=>l.min],['½ Topf',l=>anteil(l,.5)],['Topf',l=>anteil(l,1)],['All-in',l=>l.max]];
  const reglerHtml=l=>`<div class="pk-regler"><div class="pk-zeile"><button type="button" class="chip" data-act="minus" aria-label="Weniger">−</button><input type="range" id="pkR" min="${l.min}" max="${l.max}" step="5" aria-label="Betrag"><button type="button" class="chip" data-act="plus" aria-label="Mehr">+</button></div>
      <div class="pk-zeile pk-wahlen">${WAHL.map(([n,w],i)=>`<button type="button" class="chip ${w(l)===regler?'pk-an':''}" data-wahl="${i}">${n}</button>`).join('')}</div></div>`;

  function draw(wie){                                 // wie: 'neu' = erste Anzeige mit Austeilen, 'laden' = erste Anzeige mitten in der Hand
    leiste();
    const h=hell(), [head,txt]=coach(), mine=dran(), alt=vor, erst=!!wie, l=mine?Poker.legal(g):null;
    if(!mine||!l.max)regler=null;
    const knopf=erst?null:main.querySelector('.pk-geber'), knopfAlt=knopf&&kasten(knopf), aus=new Set([...main.querySelectorAll('.pk-spiel .pc.off')].map(e=>e.dataset.id));
    const summe=ende()?g.gesamt:                      // Stapel = schon eingesammelt, die Zahl zählt die Einsätze vor den Spielern mit
      Poker.topf(g)-g.bets.reduce((a,b)=>a+b,0);
    const html=`<div class="pk-spiel ${P.real?'pk-real':''}">
      <div class="pk-buehne"><div class="ca-tisch oval pk-oval"><i></i></div>
        <div class="pk-info"><small>${g.frei?`Blinds, Hand ${g.hand}${K?'/'+g.max:''}`:`Blinds, steigen in ${g.tempo-(g.hand-1)%g.tempo}`}</small><b>${betrag(g.sb)} / ${betrag(g.bb)}</b></div>
        ${g.typ.map((t,p)=>p?sitz(p,h):'').join('')}
        ${g.typ.map((t,p)=>`<span class="pk-bet pk-b${slot(p)} ${g.bets[p]?'':'pk-leer'}" data-bet="${p}">${g.bets[p]?stapel(g.bets[p],5):''}<b>${g.bets[p]?betrag(g.bets[p]):''}</b></span>`).join('')}
        <div class="pk-mitte"><div class="pk-topf ${ende()&&verteilt?'pk-leer':''}">${summe?haufen(summe,g.bb):''}<b>Topf ${betrag(ende()?g.gesamt:Poker.topf(g))}</b></div>
          <div class="pk-board">${[0,1,2,3,4].map(i=>`<span class="pk-slot">${g.board[i]?card(g.board[i],{cls:licht(h,g.board[i])}):''}</span>`).join('')}</div></div>
        <i class="pk-geber pk-g${slot(g.btn)}" aria-label="Geber: ${nm(g.btn)}">G</i></div>
      <div class="pk-ich ${mine||!g.raus[0]&&!g.fold[0]&&g.stacks[0]===0&&!ende()?'pk-mein':''}"><div class="pk-links"><small>Deine Chips</small><b>${betrag(chips(0))}</b><small class="pk-mtag">${ende()&&g.erg.gewinn[0]?'':g.raus[0]?'':g.fold[0]?'Gepasst':g.stacks[0]===0&&!ende()?'All-in':''}</small></div>
        <button type="button" class="pk-karten ${verdeckt()?'pk-zu':''}" aria-label="${KARTEN_TXT()}">${g.hands[0].map(c=>card(c,{cls:g.fold[0]?'off':licht(h,c)})).join('')}${g.raus[0]?'':`<i class="pk-auge">${AUGE}</i>`}</button><div class="pk-rechts">${rechts()}</div></div>
      <div class="pk-feld">${l&&regler!=null?reglerHtml(l):coachHtml({real:P.real&&P.level,mine,tip,note:ende()?'':note,head,txt:tip||note&&mine&&!P.real?txt:note&&!ende()&&!P.real?'':txt,face:ende()?g.erg.gewinn[0]?'cheer':'happy':undefined})}</div>
      ${knoepfe()}
      <div class="pk-log" aria-hidden="true"><h3>Diese Hand</h3>${logZeilen()}</div></div>`;
    if(erst)main.innerHTML=html;else umbau(html);     // siehe effekte.js
    const r=$('pkR');if(r&&+r.value!==regler)r.value=regler;
    vor={hand:g.hand,board:g.board.length,bets:g.bets.slice(),auf:g.typ.map((t,p)=>p&&offen(p)),tag:g.typ.map((t,p)=>p?schild(p):''),topf:Poker.topf(g),sb:g.sb};
    if(head!==lastHead&&!regler){if(!P.real)pop(main.querySelector('.pk-feld .bubble'));lastHead=head}
    if(calm.matches||wie==='laden'){if(wie==='laden')main.querySelectorAll('.pk-spiel>*').forEach(e=>anim(e,[{opacity:0},{opacity:1}],400));return}
    bewege(alt,knopfAlt,aus);
  }
  // Am Computer rechts: was in dieser Hand bisher passiert ist (neueste unten)
  function logZeilen(){
    let s=-1;return `<ol>${g.log.map(l=>{const k=l.s!==s?`<li class="pk-ls">${STRASSE[s=l.s]}</li>`:'';return `${k}<li>${satz(l,nm)}</li>`}).slice(-14).join('')}</ol>`;
  }

  /* ----- Bewegung und Effekte -----
     Alles hier ist nur Schmuck: Der fertige Stand ist schon gespeichert und steht in der Anzeige, kein Zug wartet darauf.
     Was nur kurz da ist, trägt „zug“ (umbau() lässt es in Ruhe) und räumt sich selbst weg. Schriftzug, Licht und Funken: zauber.js.
     Passen und Schieben bleiben absichtlich ohne Effekt */
  const ort=s=>{const e=typeof s==='string'?main.querySelector(s):s;return e&&kasten(e)};
  const feld=()=>main.querySelector('.pk-buehne'), filz=()=>main.querySelector('.pk-oval');
  const platz=p=>main.querySelector(p?`.pk-sitz[data-sitz="${p}"] .pk-figur`:'.pk-karten'), beiSpieler=p=>ort(platz(p));
  const zahl=p=>main.querySelector(p?`.pk-sitz[data-sitz="${p}"] small`:'.pk-links>b');
  const huepf=(el,wann=0)=>anim(el,[{transform:'none'},{transform:'translateY(-4px) scale(1.12)',offset:.35},{transform:'none'}],320,wann);
  // Schriftzug auf den freien Filz zwischen den Karten in der Mitte und deinen Karten
  function ruf(text,wann,ms){
    main.querySelectorAll('.z-ruf').forEach(e=>e.remove());
    const b=ort('.pk-board'), i=ort('.pk-karten');zRuf(feld(),text,wann,ms,(b.top+b.height+i.top)/2-ort(feld()).top);
  }
  // Zahl hochzählen. Schreibt umbau() zwischendurch die fertige Zahl hin, hört der Lauf von selbst auf (es zählt immer nur der neueste)
  function zaehlen(el,von,bis,wann=0,ms=320,text=''){
    if(calm.matches||!el)return;
    const lauf=el._lauf={}, t0=performance.now()+wann;let ist=el.textContent=text+betrag(von);
    const bild=()=>{
      if(!alive||el._lauf!==lauf||el.textContent!==ist)return;
      const t=Math.min(1,Math.max(0,(performance.now()-t0)/ms));
      ist=el.textContent=text+betrag(von+(bis-von)*(1-(1-t)**2));
      if(t<1)requestAnimationFrame(bild);
    };
    requestAnimationFrame(bild);
  }
  /* Chips fliegen im Bogen von a nach b (gemessene Plätze). viele = höchstens so viele einzelne Chips nacheinander, sonst ein ganzer Stapel.
     Gesammelt wird zuerst alles und dann auf einmal gestartet: erst messen, dann bewegen */
  let fliegt=null;
  function chipFlug(a,b,n,delay=0,ms=420,viele=1){
    if(!a||!b||calm.matches)return;
    if(!fliegt){fliegt=[];queueMicrotask(abflug)}
    let l=[n];
    if(viele>1){l=[];for(const [w] of CHIP_ART)while(n>=w&&l.length<viele){l.push(w);n-=w}}
    l.forEach((w,i)=>fliegt.push({a,b,w,i,delay:delay+i*40,ms}));
  }
  function abflug(){
    const l=fliegt, st=feld();fliegt=null;if(!alive||!st)return;
    const o=kasten(st);
    for(const {a,b,w,i,delay,ms} of l){
      const e=document.createElement('span'), dx=b.left+b.width/2-a.left-a.width/2, dy=b.top+b.height/2-a.top-a.height/2, hoch=Math.min(34,8+Math.hypot(dx,dy)*.14), ziel=`translate(${dx}px,${dy-i*3}px)`;
      e.className='pk-flug zug';e.innerHTML=stapel(w,5);
      e.style.left=a.left+a.width/2-o.left-11+'px';e.style.top=a.top+a.height/2-o.top-9+'px';st.append(e);
      e.animate([{transform:'none',opacity:1,easing:'cubic-bezier(.4,0,.75,.7)'},{transform:`translate(${dx*.5}px,${dy*.5-hoch}px) rotate(${dx<0?-14:14}deg) scale(1.16)`,opacity:1,offset:.46,easing:'cubic-bezier(.25,.35,.4,1)'},{transform:ziel,opacity:1,offset:.88},{transform:ziel,opacity:0}],{duration:ms,delay,fill:'both'}).onfinish=()=>e.remove();
    }
  }
  // Lage einer Karte im Raum: Versatz, Drehung auf dem Tisch, Umdrehen (180 = Rückseite), Größe
  const lage=(x,y,dreh,um,s)=>`translate(${x}px,${y}px) perspective(600px) rotate(${dreh}deg) rotateY(${um}deg) scale(${s})`;
  // Karte bewegen, die verdeckt beginnt und sich umdreht. kante = Teil der Bewegung, in dem sie auf der Kante steht (dann verschwindet die Rückseite)
  function wenden(el,kf,kante,duration,delay){
    const b=document.createElement('span'), o={duration,delay,fill:'both'};b.className='cover';el.append(b);
    el.animate(kf.map(k=>({zIndex:5,...k})),{...o,fill:'backwards'});
    b.animate([{opacity:1},{opacity:1,offset:kante},{opacity:0,offset:kante+.001},{opacity:0}],o).onfinish=()=>b.remove();
  }
  // Karten vom Geber bekommen (Handkarten und die Karten in der Mitte)
  function geben(el,von,delay,ms,flug){
    const z=kasten(el), dx=von.left+von.width/2-z.left-z.width/2, dy=von.top+von.height/2-z.top-z.height/2, s=24/z.width, weich='cubic-bezier(.2,.6,.3,1)';
    const da=flug/ms, um=(ms-260)/ms, kante=(ms-150)/ms;       // da = liegt verdeckt, um = beginnt sich zu drehen (dazwischen hebt sie sich ganz leicht: kurze Spannung)
    return ()=>wenden(el,[{offset:0,opacity:0,transform:lage(dx,dy,-130,180,s),easing:weich},{offset:da*.2,opacity:1},{offset:da,transform:lage(0,0,0,180,1),easing:'ease-in-out'},{offset:um,transform:lage(0,-3,0,180,1.03),easing:'ease-in'},
      {offset:kante,transform:lage(0,-9,-2,90,1.12),easing:'ease-out'},{offset:1,transform:lage(0,0,0,0,1)}],kante,ms,delay);
  }
  function bewege(alt,knopfAlt,aus){
    const neu=!alt||alt.hand!==g.hand, los=[];        // los: erst alles messen, dann alles bewegen
    main.querySelector('.pk-geber').getAnimations().forEach(a=>a.cancel());        // sonst wird mitten in der alten Bewegung gemessen
    if(neu){                                          // austeilen: reihum, vom Geber aus
      zLeer();
      main.querySelectorAll('.pk-flug,.pk-spiel .cover').forEach(e=>e.remove());main.querySelectorAll('.pk-spiel .pc').forEach(e=>e.getAnimations().forEach(a=>a.cancel()));
      const von=ort('.pk-geber'), n=g.raus.filter(r=>!r).length;let i=0, p=g.btn;
      for(let k=0;k<2*n;k++){
        do p=(p+1)%g.n;while(g.raus[p]);
        const r=k<n?0:1, d=i++*75;
        if(!p)los.push(geben(main.querySelectorAll('.pk-karten .pc')[r],von,d,520,230));
        else{const el=main.querySelectorAll(`.pk-sitz[data-sitz="${p}"] .pk-blatt .pc`)[r];if(el){const z=kasten(el);
          los.push(()=>el.animate([{opacity:0,transform:`translate(${von.left-z.left}px,${von.top-z.top}px) rotate(-200deg) scale(1.15)`,easing:'cubic-bezier(.2,.55,.35,1)'},{opacity:1,offset:.18},{offset:.76,transform:'translate(0px,0px) rotate(7deg) scale(1.1)',easing:'ease-in-out'},{transform:'translate(0px,0px) rotate(0deg) scale(1)'}],{duration:420,delay:d,fill:'backwards'}))}}
      }
    }
    if(knopfAlt){const e=main.querySelector('.pk-geber'), b=kasten(e), dx=knopfAlt.left-b.left, dy=knopfAlt.top-b.top;if(Math.abs(dx)+Math.abs(dy)>2)los.push(()=>anim(e,[{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],600))}
    if(!neu){
      g.bets.forEach((b,p)=>{if(b>alt.bets[p]){
        const el=main.querySelector(`.pk-bet[data-bet="${p}"]`);chipFlug(beiSpieler(p),ort(el.querySelector('.ca-stapel')),b-alt.bets[p],0,360,4);
        los.push(()=>alt.bets[p]?huepf(el.querySelector('.ca-stapel'),330):anim(el,[{opacity:0},{opacity:0,offset:.7},{opacity:1}],430));
      }});
      const t=Poker.topf(g), d=alt.bets.some(b=>b)?340:0, von=ort('.pk-geber');
      if(t!==alt.topf&&!ende()){const e=main.querySelector('.pk-topf b');if(t>alt.topf)los.push(()=>zaehlen(e,alt.topf,t,200,300,'Topf '))}
      // Flop, Turn und River: verdeckt hinlegen, dann eine nach der anderen umdrehen
      main.querySelectorAll('.pk-board .pc').forEach((el,i)=>{if(i>=alt.board)los.push(geben(el,von,d,520+(i-alt.board)*150,230))});
      g.typ.forEach((t,p)=>{
        if(p&&offen(p)&&!alt.auf[p])main.querySelectorAll(`.pk-sitz[data-sitz="${p}"] .pk-blatt .pc`).forEach((el,i)=>los.push(()=>wenden(el,[{transform:lage(0,0,0,180,.6),easing:'ease-in'},{offset:.5,transform:lage(0,-6,-3,90,1.15),easing:'ease-out'},{transform:lage(0,0,0,0,1)}],.5,480,i*110)));
        const e=p&&main.querySelector(`.pk-sitz[data-sitz="${p}"] .pk-tag`);
        if(e&&e.textContent!==alt.tag[p]&&!e.matches('.pk-still,.pk-leer'))los.push(()=>anim(e,[{opacity:0,transform:'translateY(5px) scale(.8)'},{opacity:1,transform:'none'}],260));
      });
    }else if(alt&&alt.sb!==g.sb)los.push(()=>huepf(main.querySelector('.pk-info b'),200));
    los.forEach(f=>f());
    main.querySelectorAll('.pc.off').forEach(el=>{if(!aus.has(el.dataset.id))el.animate([{opacity:0},{opacity:1}],{duration:350,delay:ende()&&g.erg.auf?650:0,pseudoElement:'::after',fill:'backwards'})});
  }
  // Alle Chips gesetzt: Licht auf den Spieler, beim ersten Mal in der Hand auch ein Schriftzug
  const setzt=l=>l.all&&l.act!=='sb'&&l.act!=='bb';
  function allIn(l){
    if(!setzt(l))return;
    zSchein(filz(),platz(l.p),120);if(l.p)zRing(feld(),platz(l.p),160,1.7);
    if(g.log.filter(setzt).length===1)ruf('All-in',140,1200);
  }
  // Aufdecken: Die fünf besten Karten heben sich mit einem Lichtstreif, ab einer Straße steht ihr Name auf dem Tisch
  function finale(){
    if(calm.matches||!g.erg.auf)return;
    const wann=650, s=g.erg.toepfe[0].sieger, art=Poker.artVon(g.erg.wert[s[0]]), k=[...main.querySelectorAll('.pk-spiel .pk-top')];
    k.forEach((e,i)=>anim(e,[{translate:'0 0'},{translate:'0 -10px',offset:.45},{translate:'0 -5px'}],560,wann+i*35));
    zGlanz(k,wann+150);s.forEach(p=>zSchein(filz(),platz(p),wann));
    if(art<4)return;
    ruf(Poker.ARTEN[art],wann+80,1500);
    if(art===9)zRegen(feld(),38,wann+150);else if(art>6)zFunken(feld(),main.querySelector('.pk-board'),24,wann+200);
  }
  // Der Topf wandert zum Gewinner, seine Chips zählen hoch
  function auszahlen(von){
    if(calm.matches)return;
    g.erg.gewinn.forEach((x,p)=>{if(!x)return;
      chipFlug(von,beiSpieler(p),x,0,560,5);
      zaehlen(zahl(p),g.stacks[p]-x,g.stacks[p],430,420);
      if(!p)zSchein(filz(),platz(0),380);
    });
    if(fertig&&Poker.stand(g)>0){ruf('Turniersieg',300,2400);zRegen(feld(),40,300)}
    else if(g.erg.gewinn[0]>=20*g.bb)zFunken(feld(),platz(0),14,480);       // ein großer Topf für dich
  }

  /* ----- Ablauf ----- */
  // Jede Änderung am Spiel läuft hier durch: ändern, speichern, zeigen, Chips bewegen
  function wandel(tu){
    const vorher=g.phase, alle=g.log.length, bets=g.bets.slice(), orte=bets.map((b,p)=>b?ort(`.pk-bet[data-bet="${p}"]`):null), zur=g.zurueck, hand=g.hand;
    if(tu()===false)return false;
    zug++;seit=Date.now();sicher=null;regler=null;tip=null;
    if(g.phase==='ende'&&vorher!=='ende')handZuEnde();
    save();draw();
    if(hand===g.hand&&bets.some(b=>b)&&!g.bets.some(b=>b)){
      const t=ort('.pk-topf'), z=!zur&&g.zurueck;
      bets.forEach((b,p)=>{const r=z&&z.p===p?z.z:0;if(b-r>0)chipFlug(orte[p],t,b-r);if(r)chipFlug(orte[p],beiSpieler(p),r,120)});
      huepf(main.querySelector('.pk-haufen'),340);    // die Einsätze kommen an, der Haufen wächst
    }
    if(hand===g.hand&&g.log.length===alle+1)allIn(g.log[alle]);
    if(ende()&&vorher!=='ende')finale();
    return true;
  }
  function handZuEnde(){
    if(K){verteilt=false;fertig=Poker.vorbei(g);return}
    Z.haende++;Z.topf=Math.max(Z.topf,g.gesamt);
    if(!g.fold[0]&&g.board.length>2)Z.best=Math.max(Z.best,bewerten([...g.hands[0],...g.board]));
    verteilt=false;
    const s=Poker.stand(g);
    if(s){fertig=true;zaehle(P,s)}                    // gleich zählen, dann ist es egal, ob man die Seite verlässt
  }
  function schritt(extra=0){
    if(ende()){
      const vonSelbst=()=>{if(K)later(next,unterSich()?1500:8000)};      // online wartet keiner auf den, der nicht weitertippt
      if(verteilt)vonSelbst();
      else later(()=>{
        verteilt=true;const von=ort('.pk-topf');draw();auszahlen(von);
        if(g.erg.gewinn[0]&&!P.real)hopSmall(main.querySelector('.pk-feld .karlo'),true);
        vonSelbst();
      },(g.erg.auf?1500:750)*Math.max(.7,f()));
      return;
    }
    if(g.phase==='karten')return later(()=>{wandel(()=>{if(K)g=K.weiter();else Poker.weiter(g)});schritt(g.phase==='setzen'?500:0)},(g.offen?1300:700)*f()+extra);
    const bei=zug;
    if(g.turn===0){seit=Date.now();if(!P.real)nachdenken();return}
    const v=Poker.sicht(g), z=K?K.zugVon():rechne('computer',v,P.level,bluffen());       // rechnet schon während der Pause
    later(async()=>{
      const m=await z;
      if(!alive||zug!==bei)return;
      if(K){if(wandel(()=>setze(m)))schritt();return}
      wandel(()=>Poker.apply(g,m)||Poker.apply(g,{act:Poker.legal(g).call?'fold':'check'}));schritt();
    },(550+Math.random()*450+(v.legal.call>v.bb*4?350:0))*f()+extra);
  }
  // Einen Zug ausführen, online über die Runde (sie verschickt deinen Zug und gibt den neuen Stand zurück)
  const setze=m=>{if(!K)return Poker.apply(g,m);const neu=K.tu(m);if(!neu)return false;g=neu};
  // Karlo rechnet mit, solange du überlegst
  function nachdenken(){
    const bei=zug, v=Poker.sicht(g,0), x=rat={v,r:null};
    x.p=rechne('rat',v).then(r=>{x.r=r;if(alive&&zug===bei&&dran()&&P.help&&regler==null)draw();return r});
  }
  function ziehe(m){
    const r=rat;
    let sagt='';
    if(!P.real&&P.help&&r&&r.r)sagt=meint(r.v,r.r,m);
    note='';
    if(!wandel(()=>{note=sagt;return setze(m)}))return;
    rat=r&&{v:r.v,r:r.r};                             // Gewinnchance bleibt stehen, bis du wieder dran bist
    schritt();
  }
  // Karlos kurze Meinung zu deinem Zug
  function meint(v,r,m){
    const a=Poker.meinung(v,r,m), c=pz(r.e), n=pz(r.need);
    return {top:{fold:'Gut gepasst. Das spart Chips.',check:'Schieben passt hier gut.',call:r.need&&r.e>=r.need?`Gut. Du brauchst ${n} und hast etwa ${c}.`:`Mitgehen ist hier in Ordnung.${r.need&&v.board.length<5?' Es können noch gute Karten kommen.':''}`,raise:'Stark. So hätte ich es auch gemacht.'}[m.act],
      ok:'Kann man so spielen.',umsonst:'Passen war nicht nötig, Schieben hätte nichts gekostet.',
      schade:v.legal.call?`Schade. Mit etwa ${c} Gewinnchance durftest du ruhig bleiben.`:'Schade, die Hand war spielbar.',
      teuer:r.need>r.e?`Teuer. Du brauchst ${n}, hast aber nur etwa ${c}.`:'Mit dieser Hand wäre Passen auf Dauer besser.',lasch:'Hier darfst du mutiger sein und selbst setzen.',wild:r.act==='raise'?'Mutig. Ein kleinerer Einsatz hätte gereicht.':'Gewagt. Mit dieser Hand geht das oft schief.'}[a];
  }
  function tippText(r){
    const b=betrag(r.to||0), c=pz(r.e), n=pz(r.need), k=Poker.sicht(g,0).danach.length, setz=g.cur?`Erhöhen auf ${b}`:`Setzen: ${b}`;
    if(r.act==='raise')return {stark:`${setz}. Diese Karten gehören zu den besten Starthänden.`,position:`${setz}. Nach dir ${k===1?'kommt nur noch einer':`kommen nur noch ${k}`}, dafür ist die Hand gut genug.`,
      kurz:'All-in. Du hast nur noch wenige Big Blinds. Da ist alles setzen besser als ein bisschen.',wert:g.street?`${setz}. Du liegst meistens vorne (${c}), und Schwächere sollen zahlen.`:`${setz}. Die Hand ist stark genug, um Druck zu machen.`,
      halb:`${setz}. Fertig ist deine Hand noch nicht, aber etwa ${r.outs} Karten helfen dir. Und oft passen die anderen gleich.`,bluff:`${setz}. Ein kleiner Bluff: Die anderen wirken schwach.`}[r.grund];
    if(r.act==='check')return r.grund==='falle'?'Schieben. Deine Hand ist gut, aber hier geht kaum einer mit etwas Schlechterem mit.':r.grund==='schwach'||r.grund==='umsonst'&&!g.street?'Schieben. Die nächste Karte ist umsonst.':`Schieben. Mit etwa ${c} lohnt sich Setzen hier nicht.`;
    if(r.act==='call')return r.grund==='billig'?'Mitgehen. Es kostet wenig, und aus der Hand kann etwas werden.':r.e<r.need?`Mitgehen. Es ist knapp${g.board.length<5?', aber es können noch gute Karten für dich kommen':', aber einen Versuch wert'}.`:`Mitgehen. Du brauchst ${n}, um dabei zu bleiben, und hast etwa ${c}.`;
    if(r.grund==='schwach')return `Passen. Etwa ${Math.max(5,Math.round(r.rang*20)*5)} von 100 Starthänden sind besser als diese.`;
    return r.e<r.need?`Passen. Du bräuchtest ${n}, hast aber nur etwa ${c}.`:`Passen. Du hast zwar etwa ${c}, aber nach diesem Einsatz wird es meistens noch teurer.`;
  }
  async function showTip(){
    if(!rat||!rat.p||tip)return;
    const bei=zug;laedt=true;main.querySelector('[data-act=tip]').disabled=true;
    const r=await rat.p;laedt=false;
    if(!alive||zug!==bei||!dran())return;
    tip=tippText(r);regler=null;draw();hopSmall(main.querySelector('.pk-feld .karlo'),true);
  }
  // Du hast gepasst: Der Rest wird sofort zu Ende gespielt
  async function skip(){
    if(!g.fold[0]||busy||ende())return;
    clearTimeout(timer);busy=true;const bei=++zug;draw();
    const n=await rechne('zuEnde',g,P.level,bluffen());
    if(!alive||zug!==bei)return;
    busy=false;
    if(!Poker.pruef(n)||n.phase!=='ende')return schritt();
    wandel(()=>{g=n;P.game=g});schritt();
  }
  function next(){
    if(!ende())return;
    clearTimeout(timer);
    if(fertig)return schluss();
    if(g.frei&&(g.wunsch||g.stacks[0]===0)){Poker.laden(g);g.wunsch=false}
    const stufe=g.stufe, geladen=g.geladen[0];
    frisch();verteilt=true;
    wandel(()=>{if(K)g=K.weiter();else if(!Poker.naechste(g))return false;note=g.stufe>stufe?`Die Blinds steigen auf ${betrag(g.sb)} / ${betrag(g.bb)}.`:K&&g.geladen[0]>geladen?`Du hast wieder ${betrag(g.start)} Chips.`:''});
    schritt(g.raus.filter(r=>!r).length*150+250);
  }
  function schluss(){
    if(K){
      const l=Poker.rangliste(g), ich=l.find(x=>!x.p), erste=l.filter(x=>x.platz===1), win=ich.platz===1;
      return K.ende({win,punkte:erste.map(x=>x.p),title:win?erste.length>1?'Geteilter Sieg!':g.frei?'Gewonnen!':'Turnier gewonnen!':`Platz ${ich.platz} von ${g.n}`,
        pics:karlo(win?'cheer':'sad')+l.filter(x=>x.p).slice(0,win?0:1).map(x=>robo(false,false,COLOR[g.typ[x.p]]||'#e0d58a',K.zeichen(x.p))).join(''),
        text:`Nach ${g.hand===1?'einer Hand':`${g.hand} Händen`}:<br>${l.map(x=>`${x.platz}. ${x.p?nm(x.p):'<b>Du</b>'}${g.frei?` ${x.d>0?'+':x.d<0?'−':''}${betrag(Math.abs(x.d))}`:''}`).join('<br>')}`});
    }
    const s=Poker.stand(g), n=g.hand===1?'einer Hand':`${g.hand} Händen`;
    endScreen('poker',s>0?{pics:karlo('cheer'),title:'Turnier gewonnen!',text:`Nach ${n} liegen alle ${betrag(g.start*g.n)} Chips bei dir. Stark gespielt!`,win:true}
      :{pics:karlo('sad'),title:`Platz ${g.platz[0]} von ${g.n}`,text:`Nach ${n} waren deine Chips weg. ${g.platz[0]===2?'Knapp vorbei!':'Das gehört beim Poker dazu.'}`,hint:'Tipp: Passe vor dem Flop öfter. Wenige gute Hände bringen mehr als viele schwache.'},P);
  }
  // Freies Spiel beenden: zählt nicht, zeigt nur den Verlauf
  function aufhoeren(){
    clearTimeout(timer);zug++;
    if(!ende()){const s=g.total[0];g.verlauf.push(g.stacks[0]-g.geladen[0]+g.start);if(s)note=''}
    const d=g.stacks[0]-g.geladen[0], mehr=g.geladen[0]-g.start;
    P.game=null;fertig=true;save();
    endScreen('poker',{pics:karlo('happy'),title:'Schöne Runde!',text:`${g.hand===1?'1 Hand':`${g.hand} Hände`} gespielt. ${d?`Du stehst mit ${betrag(Math.abs(d))} Chips im ${d>0?'Plus':'Minus'}.`:'Du stehst genau da, wo du angefangen hast.'}${mehr?` Nachgeladen hast du ${betrag(mehr)}.`:''}`,extra:kurve(g.verlauf,g.start),hint:'Ein freies Spiel zählt nicht für die Statistik.'});
  }

  /* ----- Fenster ----- */
  function opts(){
    if(fertig&&!K)return;
    const extra=`<p class="hint">${g.frei?'Freies Spiel':'Turnier'} mit ${g.n} Spielern.</p>${g.frei&&!K?kurve(g.verlauf,g.start):''}
      <label class="set-row"><span>Tempo der Computer</span>${tempoWahl()}</label>
      ${K?'':`<label class="set-row"><span>Computer bluffen<small>gilt ab dem nächsten Zug</small></span>${bluffWahl()}</label>`}
      ${ende()||g.vorher?'<button type="button" class="btn ghost wide" id="pkLetzte">Letzte Hand ansehen</button>':''}
      ${g.frei&&!K&&g.stacks[0]<g.start?`<button type="button" class="btn ghost wide" id="pkLaden">${g.wunsch?'Wird zur nächsten Hand nachgeladen':`Nachladen auf ${betrag(g.start)}`}</button>`:''}
      ${P.real?'':'<a class="btn ghost wide" href="#poker/tisch">Tisch für neue Spiele einstellen</a>'}
      <h3>Kartendesign</h3>${blattWahl()}`;
    gameOpts({D:P,levelHint:'„Leicht“ macht Anfängerfehler',extra,start,redraw:()=>{if(!fertig&&!busy)draw()},bind(){
      tempoBind();if(!K)bluffBind();
      if($('pkLetzte'))$('pkLetzte').onclick=()=>verlauf(ende()?Poker.rueckschau(g):g.vorher,nm);
      if($('pkLaden'))$('pkLaden').onclick=e=>{g.wunsch=true;save();e.target.textContent='Wird zur nächsten Hand nachgeladen';e.target.disabled=true};
      if(P.real&&g.frei&&!K){$('oAuf').textContent='Aufhören';$('oAuf').onclick=()=>{closeDlg();if(alive&&!fertig)aufhoeren()}}
    }});
  }
  // Gegner antippen: was man über ihn weiß
  function wer(p){
    const t=g.typ[p], s=g.st[p], q=s.h?Math.round(s.v/s.h*100):0;
    openDlg(`<div class="sheet-head"><h2>${nm(p)}</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>${P.real?'':`<p>${WESEN[t]}${bluffen()?'':' Bluffen ist gerade ausgeschaltet.'}</p>`}
      <p class="hint">${s.h<5?`Du hast noch zu wenige Hände von ${K?nm(p):'ihm oder ihr'} gesehen.`:`In ${s.h} Händen: spielt ${q} von 100 Händen, erhöht dabei ${s.v?Math.round(s.r/s.v*100):0} von 100 Mal. Nach dem Flop ${s.a}-mal gesetzt, ${s.c}-mal mitgegangen, ${s.f}-mal auf einen Einsatz gepasst.`}</p>`);
  }

  /* ----- Bedienung ----- */
  const setzRegler=x=>{const l=Poker.legal(g), q=Math.max(5,g.sb);
    regler=x>=l.max-q/2?l.max:x<=l.min?l.min:Math.max(l.min,Math.round(x/q)*q);sicher=null;
    const r=$('pkR');if(!r)return;
    if(+r.value!==regler)r.value=regler;
    main.querySelector('[data-act=raise]').innerHTML=raiseTxt(l);main.querySelector('[data-act=raise]').classList.remove('pk-warn');
    main.querySelectorAll('[data-wahl]').forEach((b,i)=>b.classList.toggle('pk-an',WAHL[i][1](l)===regler));
  };
  // Alle Chips: erst beim zweiten Tippen
  const frag=was=>{if(sicher===was)return Date.now()-seit>350;sicher=was;seit=Date.now();if(was==='raise'){const b=main.querySelector('[data-act=raise]');b.innerHTML=raiseTxt(Poker.legal(g));b.classList.add('pk-warn')}else draw();return false};
  main.oninput=e=>{if(e.target.id==='pkR'&&dran()&&regler!=null)setzRegler(+e.target.value)};
  // Drücken zeigt verdeckte Karten sofort. Kurz getippt: bleiben offen. Gehalten: beim Loslassen wieder zu
  const drueck=e=>{if(!e.target.closest('.pk-karten')||!D.zu||!verdeckt())return;guck=true;gucktSeit=Date.now();decken()};
  const loslassen=e=>{if(!guck)return;guck=false;if(e.type==='pointerup'&&Date.now()-gucktSeit<350){D.zu=false;gucktSeit=Date.now();save()}else gucktSeit=Date.now();decken()};
  main.addEventListener('pointerdown',drueck);for(const t of ['pointerup','pointercancel'])addEventListener(t,loslassen);
  const stopp=()=>{alive=false;clearTimeout(timer);main.onclick=main.oninput=null;main.removeEventListener('pointerdown',drueck);for(const t of ['pointerup','pointercancel'])removeEventListener(t,loslassen)};
  main.onclick=e=>{
    if(e.target.closest('.pk-karten')){               // der Klick, der zum Zeigen gehört, zählt nicht noch einmal
      if(e.detail&&Date.now()-gucktSeit<400)return;
      D.zu=!D.zu;save();return decken();
    }
    const a=e.target.closest('[data-act]')?.dataset.act, w=e.target.closest('[data-wahl]')?.dataset.wahl, s=e.target.closest('[data-sitz]')?.dataset.sitz;
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(!main.querySelector('.pk-spiel'))return;       // Schluss-Seite
    if(a==='opts')return opts();
    if(s)return wer(+s);
    if(a==='verlauf'&&ende())return verlauf(Poker.rueckschau(g),nm);
    if(a==='next')return next();
    if(a==='skip')return skip();
    if(!dran()||Date.now()-seit<300&&!w&&!['plus','minus','zu','auf','tip'].includes(a))return;      // Doppeltipp löst nichts zweimal aus
    const l=Poker.legal(g);
    if(a==='tip')return showTip();
    if(a==='auf'&&l.max){tip=null;note='';sicher=null;regler=anteil(l,.5);seit=Date.now();return draw()}
    if(a==='zu'){regler=sicher=null;seit=Date.now();return draw()}
    if(regler!=null){
      if(w!=null)return setzRegler(WAHL[w][1](l));
      if(a==='plus')return setzRegler(regler+g.bb);
      if(a==='minus')return setzRegler(regler-g.bb);
      if(a==='raise'&&(regler<l.max||frag('raise')))ziehe({act:'raise',to:regler});
      return;
    }
    if(a==='fold'&&l.call||a==='check'&&!l.call)return ziehe({act:a});
    if(a==='call'&&l.call&&(l.call<g.stacks[0]||frag('call')))ziehe({act:'call'});
  };
  if(K){
    if(fertig=Poker.vorbei(g))schluss();
    else{draw(K.frisch?'neu':'laden');schritt(K.frisch?g.n*150+250:700)}
    return stopp;
  }
  if(g&&Poker.stand(g))g=null;                        // war schon entschieden
  if(g){P.game=g;verteilt=true;note=P.real?'':'Weiter geht’s, wo du aufgehört hast.';draw('laden');schritt(700)}else start();
  return stopp;
}

/* ---------- Online mit Freunden (online-runde.js) ----------
   Turnier wie gewohnt, oder ein freies Spiel mit fester Anzahl Hände: Nachgeladen wird von selbst, am Ende zählt Gewinn oder Verlust */
const runde=onlineRunde({id:'poker',D,plaetze:[2,3,4,5,6],game,figuren:[{name:'Fuchs',zeichen:'C'},...[1,2,3,4,5].map(p=>({name:NAME[p],zeichen:NAME[p][0]}))],
  einst:[{k:'art',text:'Spielart',klein:'Frei: Keiner scheidet aus',werte:[['turnier','Turnier'],...[10,20,40].map(n=>['frei'+n,`Frei, ${n} Hände`])],std:'turnier'},
    {k:'blinds',text:'Blinds steigen',klein:'Nur im Turnier',werte:[12,8,5].map(v=>[String(v),STUFEN_BLINDS[v]]),std:'8'},
    {k:'bluff',text:'Computer bluffen',werte:Object.entries(BLUFF).map(([v,[n]])=>[v,n]),std:'normal'}],
  neu:(e,n,w)=>Poker.create({netz:true,n,w,tempo:+e.blinds,frei:e.art!=='turnier',max:+e.art.slice(4)||0}),
  dran:g=>g.phase==='setzen'?g.turn:-1,
  auto:g=>g.phase==='karten'||g.phase==='ende'&&!Poker.vorbei(g),weiter:g=>g.phase==='karten'?Poker.weiter(g):Poker.naechste(g),
  zug:(g,m)=>Poker.apply(g,m),
  code:m=>m.act==='raise'?'raise '+m.to:m.act,lies:t=>{const [act,to]=t.split(' ');return to?{act,to:+to}:{act}},
  bot:(g,p,e)=>rechne('computer',Poker.sicht(g,p),e.stufe,BLUFF[e.bluff][1]),drehen:Poker.drehen});

// hero als toString: die Karten werden erst beim Anzeigen gezeichnet, dann gilt schon das gezeichnete Blatt
addGame({id:'poker',...course({id:'poker',name:'Poker',D,lessons:LESSONS,kinds:KINDS,view:bild,hero:{toString:()=>kurz(['S14','H13','C12'])},intro:'Texas Hold’em, das bekannteste Pokerspiel der Welt. Nur mit Spiel-Chips, Schritt für Schritt erklärt.',
    score:()=>`${D.won||0} Turniere gewonnen`,rules,game,freunde:runde.zeile,zusatz,seiten:{tisch:tischSeite,online:runde.seite},begonnen:g=>!!g&&!g.frei&&(g.hand>1||!!g.log?.some(l=>!l.p&&l.act!=='sb'&&l.act!=='bb')),
    stufen:{leicht:'Macht typische Anfängerfehler: spielt zu viele Hände, geht zu oft mit und blufft nur selten.',mittel:'Wählt seine Starthände aus rechnet mit Gewinnchancen und blufft ab und zu.',schwer:'Schließt aus deinen Einsätzen auf deine Karten, setzt überlegt und blufft am häufigsten.'},
    fair:'Fair gespielt: Die Computer sehen deine Karten nie. Es geht nur um Spiel-Chips.',whyNot:()=>'Schau noch einmal genau hin.'})});
}
