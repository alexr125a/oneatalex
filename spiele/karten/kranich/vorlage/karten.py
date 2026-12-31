"""Kartendesign „Kranich“ (legendär): erzeugt alle 52 Karten, den Joker (J) und die Rückseite (back).

So geht es:   python3 karten.py <ausgabeordner> [Karte Karte …]
  Es entsteht die Datei „png.html“: im Browser öffnen, auf „Alle speichern“ tippen, dann kommen die Bilder
  als PNG heraus (320 x 454, höchstens 256 Farben).
Kartennamen wie in der App: H Herz, S Pik, D Karo, C Kreuz, 11 Bube, 12 Dame, 13 König, 14 Ass.

Goldfolie: Alles, was mit der Farbe FO ('FOLIE') gezeichnet ist, wird im PNG zum Loch. Dahinter bewegt die App
die Goldfolie. Der Trick: Jede Karte wird zweimal gemalt, einmal mit Schwarz und einmal mit Weiß statt der Folie.
Wo beide Bilder gleich sind, ist die Karte deckend; wo sie sich unterscheiden, ist sie durchsichtig. So stimmen auch weiche Kanten.

Die Dateien:  stift.py    Zeichen-Werkzeug (Tusche, Farben, Verläufe, Kimono-Muster)
              natur.py    Goldwolken, Blüten, Ahorn, Kiefer, Schnee, Wellen, Mond
              kopf.py     Gesichter, Haare, Hände
              figuren.py  die zwölf Figuren und der Joker (immer nur die obere Hälfte)
              zahlen.py   2 bis 10 mit Jahreszeit am Rand
              prunk.py    die vier Asse und die Rückseite
              seite.html  Vorlage für „png.html“ (malt, rechnet die Löcher, packt das PNG)
              zeichen.py  eigene Ziffern, Buchstaben und Farbzeichen
Alles sind eigene Zeichnungen. Runde Ecken macht das CSS der App."""
import sys,os,json
from kopf import *
import zeichen as z, figuren, prunk, zahlen
KOPF='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142">'
BU={11:'B',12:'D',13:'K',14:'A'}
def ecke(fa,w):
    t=BU.get(w,str(w)); return z.text(t,15.4,8.2,17.6,z.FARBE[fa],16.6 if len(t)==1 else 17.6,5)+z.pip(fa,15.4,35.2,13.8)
def beide(s): return '<g id="e">'+s+'</g><use href="#e" transform="rotate(180 50 71)"/>'
def rahmen(hell=PAPIER):
    """schmaler Goldrand, innen und außen mit Tusche gefasst"""
    r=lambda i,w,c:'<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="none" stroke="%s" stroke-width="%s"/>'%(i,i,100-2*i,142-2*i,13-i,c,w)
    return '<path d="M-1 -1H101V143H-1ZM13 2A11 11 0 0 0 2 13V129A11 11 0 0 0 13 140H87A11 11 0 0 0 98 129V13A11 11 0 0 0 87 2Z" fill="%s"/>'%hell+r(2.4,1.75,INK)+r(2.4,1.15,FO)+r(3.9,.28,INK)
def karte(n):
    reset(); grund='<rect x="-1" y="-1" width="102" height="144" fill="%s"/>'%PAPIER
    if n=='back': s=prunk.rueckseite(); return KOPF+'<defs>'+''.join(DEFS)+'</defs>'+s+'</svg>'
    if n=='J': s=figuren.halb(figuren.FIGUREN['J']()); eck='<g>'+''.join(z.text(b,14.8,7.6+i*12.2,10.6,(z.ROT,z.TINTE)[i%2],12) for i,b in enumerate('JOKER'))+'</g>'
    else:
        fa,w=n[0],int(n[1:]); eck=ecke(fa,w)
        s=zahlen.zahl(fa,w) if w<11 else prunk.ass(fa) if w==14 else figuren.halb(figuren.FIGUREN[n](),fa)
    return KOPF+'<defs>'+''.join(DEFS)+'</defs>'+grund+s+rahmen()+beide(eck)+'</svg>'
NAMEN=[fa+str(w) for fa in'SHDC' for w in range(2,15)]+['J','back']
SEITE=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'seite.html'),encoding='utf8').read()
if __name__=='__main__':
    if len(sys.argv)<2: sys.exit(__doc__)
    ziel=sys.argv[1]; os.makedirs(ziel,exist_ok=True); bilder={n:karte(n) for n in sys.argv[2:] or NAMEN}
    open(os.path.join(ziel,'png.html'),'w',encoding='utf8').write(SEITE.replace('/*KARTEN*/{}',json.dumps(bilder).replace('</','<\\/')))
