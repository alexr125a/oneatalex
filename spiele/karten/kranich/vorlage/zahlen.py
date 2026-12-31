"""Zahlenkarten: jede Farbe ihre Jahreszeit, je höher die Zahl, desto üppiger. Das Bild ist um 180 Grad gedreht gleich."""
from natur import *
import zeichen as z
L,M_,RR=355,500,645
LAGE={2:[(M_,250),(M_,1170)],3:[(M_,250),(M_,710),(M_,1170)],4:[(L,250),(RR,250),(L,1170),(RR,1170)],5:[(L,250),(RR,250),(M_,710),(L,1170),(RR,1170)],
6:[(L,250),(RR,250),(L,710),(RR,710),(L,1170),(RR,1170)],7:[(L,250),(RR,250),(M_,480),(L,710),(RR,710),(L,1170),(RR,1170)],
8:[(L,250),(RR,250),(M_,480),(L,710),(RR,710),(M_,940),(L,1170),(RR,1170)],9:[(L,250),(RR,250),(L,557),(RR,557),(M_,710),(L,863),(RR,863),(L,1170),(RR,1170)],
10:[(L,250),(RR,250),(M_,404),(L,557),(RR,557),(L,863),(RR,863),(M_,1016),(L,1170),(RR,1170)]}
def zeichen(fa,x,y,s,um):
    """großes Farbzeichen mit kleinem goldenem Wappen"""
    c=z.FARBE[fa]; o=z.pip(fa,x,y,s,um,PAPIER,' stroke="%s" stroke-width="%s" stroke-linejoin="round"'%(PAPIER,round(24*26/s,2)))+z.pip(fa,x,y,s,um)
    k=s/170; dy={'H':-12,'D':0,'S':10,'C':6}[fa]*k*(-1 if um else 1); a=180 if um else 0
    if fa=='H': m=kirsche(0,0,33,0,ROSA,z.ROT,z.ROT,gold=True)
    elif fa=='D': m=ahorn(0,6,34,0,(FO,FO,FO,z.ROT),z.ROT)
    elif fa=='C': m='<circle r="13" cy="0" fill="FOLIE"/>'+''.join('<circle r="17" cx="%s" cy="%s" fill="FOLIE"/>'%p for p in((0,-49),(-38,14),(38,14)))
    else: m='<path d="M-44 14A44 44 0 0 1 44 14Z" fill="FOLIE"/><path d="M-30 14A30 30 0 0 1 30 14M-16 14A16 16 0 0 1 16 14" fill="none" stroke="%s" stroke-width="6"/>'%c
    return o+g(m,x,y+dy,a,k)
def landschaft(fa,w):
    """rechter Rand der oberen Hälfte; die Drehung macht daraus auch den linken unteren"""
    rn=random.Random(w*7+ord(fa)); breit=60 if w<4 else 0; n=w; o=''
    y0=360+(w%3)*34; o+=hauch(930,520,330,520,{'H':'#f6c9bf','D':'#eebf74','C':'#a9bccb','S':'#8fb0c9'}[fa],.55)
    if fa=='H':
        o+=wolke([(790-breit,1040,y0,38),(850,1040,y0+62,34),(740-breit,1040,y0+118,30)],seed=w)+wolke([(840,1040,y0+470,34),(780,1040,y0+526,30)],seed=w+20)
        o+=ast('1010,%d 930,%d 868,%d 850,%d 800,%d'%(y0-60,y0-120,y0-170,y0-240,y0-290),30)+ast('872,%d 820,%d 772,%d'%(y0-172,y0-160,y0-190),15)+ast('1010,%d 945,%d 900,%d 872,%d'%(y0+330,y0+290,y0+230,y0+170),22)
        P_=[(850,y0-248,50),(930,y0-128,56),(800,y0-172,38),(880,y0+190,50),(955,y0+290,44),(905,y0-200,34),(948,y0-60,36),(826,y0-296,32),(925,y0+240,32),(860,y0+130,28)]
        for x,y,r in P_[:3+(n+1)//2+1]: o+=kirsche(x,y,r,rn.uniform(0,72))
        o+=knospe(774,y0-196,24,-40)+knospe(800,y0-300,20,-20)
        for i in range(2+n//3): o+=bluetenblatt(rn.uniform(765,960),rn.uniform(y0+330,945),rn.uniform(12,17),rn.uniform(0,360))
    if fa=='D':
        o+=wolke([(840,1040,y0-60,32),(770-breit,1040,y0,38),(850,1040,y0+60,32)],seed=w)+wolke([(780,1040,y0+440,32),(850,1040,y0+494,30),(810,1040,y0+544,26)],seed=w+20)
        o+=ast('1010,%d 950,%d 890,%d 830,%d'%(y0-190,y0-210,y0-262,y0-290),20)+ast('1010,%d 940,%d 890,%d'%(y0+170,y0+190,y0+250),16)
        PA=[ZIN,OCK,('#f0a060','#e0702c','#a5441a','#5f2208'),PFL]
        P_=[(890,y0-215,76,200),(820,y0-262,56,235),(900,y0+290,72,195),(950,y0-120,56,170),(840,y0+215,46,240),(955,y0+190,46,150),(945,y0-290,46,160),(880,y0+390,44,205),(800,y0-180,36,215),(960,y0+380,38,170)]
        for i,(x,y,r,a) in enumerate(P_[:3+(n+1)//2+1]): o+=ahorn(x,y,r,a+rn.uniform(-14,14),PA[(i+w)%3])
        for i in range(1+n//4): o+=ahorn(rn.uniform(775,955),930-i*52-(w%3)*14,26,rn.uniform(0,360),PA[(i+1)%3])
    if fa=='C':
        o+=wolke([(850,1040,y0-130,30),(790-breit,1040,y0-76,36),(840,1040,y0-18,32)],seed=w)+wolke([(790,1040,y0+470,34),(850,1040,y0+528,32)],seed=w+20)
        o+=ast('1010,%d 960,%d 915,%d 850,%d 790,%d'%(y0+250,y0+170,y0+120,y0+110,y0+140),34)+ast('915,%d 890,%d 850,%d'%(y0+122,y0+60,y0+36),18)+ast('1010,%d 950,%d 890,%d'%(y0+420,y0+380,y0+400),20)
        P_=[(850,y0+36,72),(800,y0+130,66),(925,y0+90,78),(900,y0+385,74),(960,y0+190,62),(965,y0+330,60),(870,y0+170,50),(920,y0-10,48)]
        for x,y,r in P_[:3+n//2]: o+=nadeln(x,y,r,rn.uniform(-10,10),KIE,True)
        o+=schneefall((760,60,970,y0+640),6+n*2,w)
    if fa=='S':
        my=y0-150; o+=mond(870,my,80 if n<8 else 88)
        o+=wolke([(840,1040,my+50,24),(770-breit,960,my+92,22)],seed=w,innen=(8,))
        yy=y0+290; x0=802-breit*1.3; o+=''.join(ink('%d,%d %d,%d %d,%d'%(a,y,(a+1010)/2,y-6,1010,y),5,BLAU[1],.8) for a,y in((840,yy-90),(880,yy-122),(910,yy-60)))
        u=yy+4*27+(n//4)*27; o+=clip('%d,%d! %d,%d %d,%d %d,%d %d,%d! 1010,%d! 1010,%d!'%(x0-20,u+10,x0-52,u-30,x0-56,yy+36,x0-36,yy-4,x0+30,yy-70,yy-70,u+10),wellen(x0,1010,yy,48,6+n//4))+ink('%d,%d %d,%d %d,%d %d,%d'%(x0-20,u+10,x0-52,u-30,x0-56,yy+36,x0-34,yy-8),8,INK,a=1,b=.6)
        k_=yy+4*27+(n//4)*27; o+=wolke([(x0-40,1040,k_,26),(x0+30,1040,k_+44,24)],seed=w+30,innen=(8,))
        for x,y,r in((x0+22,yy-34,34),(905,yy-52,52),(985,yy-20,32))[:2+(n>5)]: o+=g(rolle(r),x,y,0)
        o+=''.join(kreis(x,y,r,GOF[1],INK,2.4) for x,y,r in((842,yy-104,7),(866,yy-126,5),(800,yy-92,6),(824,yy-84,4)))
    return o
def zahl(fa,w):
    h=landschaft(fa,w); DEFS.append('<g id="hl">%s</g>'%h)
    o='<g transform="scale(.1)"><use href="#hl"/><use href="#hl" transform="rotate(180 500 710)"/>'
    s=182 if w<4 else 160
    return o+''.join(zeichen(fa,x,y,s,y>711) for x,y in LAGE[w])+'</g>'
