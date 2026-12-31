"""Gesichter im Holzschnitt-Stil: flächige Haut, Tuschelinien. Augenlinie y=0, Kinn etwa 104, Blick nach links (spiegeln = nach rechts)."""
from natur import *
HELL=('#fffaf0','#fcead2','#eebf9c','#b9694a'); HAUT=('#fff0da','#f5d2a8','#dc9d70','#8f4a2c'); BRAUNH=('#fbdcb4','#e3b07c','#bb7a4b','#6d3418')
LIN='#3a1a1c'; LIPPE=('#ef7a5e','#cc2a1c','#8a1410')
SCHWARZ=('#59628a','#1b1a26','#0f0e17','#05050a'); WEISSH=('#ffffff','#eeebe4','#bcbcc0','#5a5c68'); GRAUH=('#d8d8da','#8f939d','#5e626e','#2a2c36')
def aug(x,y,w,h,s=1,lid=5.6,frau=False,iris='#1c1218',blick=-.12,wut=0):
    """s=+1: äußerer Winkel rechts. Schmal, oberes Lid kräftig, nach außen ansteigend"""
    X=lambda a:x+a*w*s
    if blick=='zu': return ink('%f,%f %f,%f %f,%f %f,%f'%(X(-1),y,X(-.3),y+h*.75,X(.4),y+h*.7,X(1.15),y-h*.2),lid*.95,INK,a=.4,b=.3,peak=.6)+ink('%f,%f %f,%f %f,%f'%(X(-.8),y-h*.8,X(.1),y-h*1.35,X(1.05),y-h*.9),2.1,LIN,.75)+(ink('%f,%f %f,%f'%(X(.8),y+h*.35,X(1.25),y+h*.75),2.6,INK,a=.9) if frau else '')
    ob='%f,%f! %f,%f %f,%f %f,%f'%(X(-1),y+h*.55+wut,X(-.4),y-h*.62,X(.3),y-h*.85,X(1),y-h*.35)
    au=ob+'! %f,%f %f,%f'%(X(.4),y+h*.72,X(-.4),y+h*.85)
    o=fl(au,'#fffdf4')+clip(au,'<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"/>'%(f(x+blick*w),f(y-h*.08),f(h*.86),f(h*.98),iris)+kreis(x+blick*w-h*.3,y-h*.35,h*.24,'#fff',w=0))
    o+=ink(ob+' %f,%f'%(X(1.28 if frau else 1.15),y-h*(.85 if frau else .5)),lid,INK,a=.35,b=.2,peak=.6)
    o+=ink('%f,%f %f,%f %f,%f'%(X(-.75),y+h*.75,X(0),y+h*1.0,X(.9),y+h*.1),1.9,LIN,.8)+ink('%f,%f %f,%f %f,%f'%(X(-.75),y-h*.75,X(.1),y-h*1.6,X(1.05),y-h*1.1),2.1,LIN,.75)
    return o
def brauen(l,w,c=INK,haar=False):
    o=''.join(ink(s,w,c,a=.35,b=.0,peak=.35) for s in l)
    if haar:
        for s in l:
            q=pts(s);N=nrm(q);m=len(q)-1
            for i in range(1,m-3,3): o+=ink([(q[i][0]+N[i][0]*w*.2,q[i][1]+N[i][1]*w*.2),q[i+2],(q[min(m,i+5)][0],q[min(m,i+5)][1]-w*.25)],w*.22,PAPIER,.5,a=.6)
    return o
def mundlinie(x,y,w,frau,v=.6,lip=LIPPE,ernst=0,offen=0):
    """v: hintere Hälfte verkürzt"""
    a=x-w*v;b=x+w; o=''
    if frau:
        o+=fl('%f,%f! %f,%f %f,%f %f,%f %f,%f! %f,%f %f,%f'%(a,y,x-w*.25,y-7,x,y-4.5,x+w*.28,y-7,b,y,x+w*.4,y+1,x-w*.2,y+1),lip[1])+fl('%f,%f! %f,%f %f,%f! %f,%f %f,%f'%(a+3,y+1,x,y+2.5,b-5,y+1,x+w*.35,y+11,x-w*.2,y+11),lip[1])+ink('%f,%f %f,%f %f,%f'%(x-w*.2,y+6,x+w*.05,y+7.5,x+w*.35,y+5.5),2.4,lip[0],a=.4)
        return o+ink('%f,%f %f,%f %f,%f'%(a-1,y,x,y+1.6,b+2,y-1),2.6,lip[2],a=.5,b=.4)
    o+=fl('%f,%f! %f,%f %f,%f %f,%f %f,%f! %f,%f'%(a+2,y,x-w*.2,y-6.5,x+w*.05,y-4.5,x+w*.3,y-6.5,b-4,y,x,y+2),'#c8705a')+fl('%f,%f! %f,%f %f,%f! %f,%f'%(a+4,y+1,x,y+1,b-6,y+1,x,y+10),'#d9856a')
    return o+ink('%f,%f %f,%f %f,%f %f,%f'%(a-3,y+ernst,x-w*.2,y,x+w*.4,y,b+4,y+ernst),4.4,LIN,a=.5,b=.4,peak=.5)+ink('%f,%f %f,%f %f,%f'%(x-w*.3,y+14,x+w*.05,y+16,x+w*.45,y+13),2.4,LIN,.8)
def ohr(x,y,h,s=1):
    return g(form('-4,-20 8,-30 22,-24 25,-6 17,16 6,34 -4,28',h[1],fl('6,-20 18,-18 18,-2 10,14 4,20 8,0',h[2],.7),4.2)+ink('2,-18 14,-20 17,-6 9,10',2.4,LIN),x,y,0,s)
def drei(frau=False,h=None,alt=0,braue=None,lid=None,wut=0,schmal=1,blick=-.15,lachen=0,bk=INK,lippe=LIPPE,lidfarbe=True):
    """Dreiviertel-Ansicht nach links"""
    h=h or (HELL if frau else HAUT)
    k='-6,-124 -44,-108 -60,-70 -63,-32 -58,-8 -63,14 -59,40 -48,68 -33,90 -16,100 4,95 30,75 50,44 60,6 63,-50 46,-104' if frau else '-6,-124 -46,-108 -63,-70 -65,-34 -58,-10 -65,14 -61,42 -54,64 -46,88 -26,104 -4,103 30,86 54,54 63,8 65,-50 48,-104'
    s=bok('70,-124! -70,-124! -70,110! 70,110!',h[2],'r',.75,.42)+fl('-10,104! 26,80 48,46 60,0! 90,30! 40,130!',h[2],.55)
    s+=hauch(18,34,34,24,'#ef8f74',.55 if frau else .3)+hauch(-52,32,14,20,'#ef8f74',.45 if frau else .2)
    if frau and lidfarbe: s+=hauch(12,-6,30,14,'#e8785e',.5)+hauch(-42,-6,16,12,'#e8785e',.45)
    s+=fl('-26,-6! -22,16 -20,34 -30,44 -38,44! -30,30',h[2],.55 if not frau else .35)
    o=form(k,h[1],s,5.4)
    li=lid or (5.8 if frau else 5.4); eh=8.2 if frau else 7.2
    o+=aug(-43,1,11.5,eh*.92,-1,li*.85,frau,blick=blick,wut=wut)+aug(9,0,20,eh,1,li,frau,blick=blick,wut=wut)
    if braue: o+=braue
    elif frau: o+=brauen(['-14,-28 10,-38 38,-28'],6.2,bk)+brauen(['-34,-29 -46,-36 -57,-27'],5,bk)
    else: o+=brauen(['-16,%d 10,-32 44,-22'%(-18+wut*.8)],11,bk,True)+brauen(['-31,%d -46,-30 -62,-20'%(-18+wut*.8)],8.5,bk,True)
    # Nase in einem Zug
    n='-27,-20 -30,2 -39,22 -46,33 -44,40 -36,43' if not frau else '-27,-16 -30,4 -37,22 -42,32 -39,38 -33,40'
    o+=ink(n,4.6 if not frau else 3.6,LIN,a=.15,b=.6,peak=.75)+ink('-34,%d -26,%d -20,%d -21,%d'%((43,38,38,31) if not frau else (40,36,35,30)),3,LIN,a=.4,b=.2)
    if alt: o+=''.join(ink(z,2.4,LIN,.75) for z in('-16,36 -4,48 0,62','36,0 44,4 49,12','34,-6 45,-5 52,0','-40,-54 -10,-60 24,-54','-34,-68 -8,-73 20,-68','-4,14 8,19 22,16','44,30 40,48 28,64'))
    if wut: o+=ink('-25,-28 -22,-20 -24,-12',2.6,LIN)
    if lachen: o+=ink('-8,48 0,58 -1,68',2.2,LIN,.7)
    return o+mundlinie(-27,66 if frau else 70,17 if frau else 23,frau,.6,lippe,-lachen*2+(2 if not frau and not lachen else 0))
def vorn(frau=False,h=None,alt=0,braue=None,wut=0,blick=0,bk=INK,lippe=LIPPE,breit=1,drehung=0):
    """von vorn, Nase leicht zur Seite"""
    h=h or (HELL if frau else HAUT)
    k='0,-124 -46,-108 -62,-66 -63,-20 -58,24 -44,62 -22,92 0,101 22,92 44,62 58,24 63,-20 62,-66 46,-108' if frau else '0,-124 -48,-108 -65,-66 -66,-14 -62,30 -52,66 -30,95 0,105 30,95 52,66 62,30 66,-14 65,-66 48,-108'
    s=bok('70,-124! -70,-124! -70,110! 70,110!',h[2],'r',.7,.34)+bok('70,-124! -70,-124! -70,110! 70,110!',h[2],'l',.35,.2)
    s+=''.join(hauch(z*36,34,26,22,'#ef8f74',.55 if frau else .28) for z in(-1,1))
    if frau: s+=''.join(hauch(z*30,-6,26,13,'#e8785e',.5) for z in(-1,1))
    s+=fl('4,-10! 8,16 17,32 10,44 0,44! 6,24',h[2],.55)
    o=form(k,h[1],s,5.4); eh=8 if frau else 7.2; li=5.8 if frau else 5.4
    for z in(-1,1): o+=aug(z*31,0,18.5,eh,z,li,frau,blick=blick if blick=='zu' else blick*z,wut=wut)
    if braue: o+=braue
    elif frau: o+=brauen(['%d,-28 %d,-38 %d,-28'%(z*10,z*30,z*54) for z in(-1,1)],6,bk)
    else: o+=brauen(['%d,%d %d,-31 %d,-20'%(z*11,-18+wut*.8,z*34,z*62) for z in(-1,1)],11,bk,True)
    o+=ink('%d,-20 %d,6 -11,26 -15,35 -8,41'%(-7,-6),3.8,LIN,a=.15,b=.5,peak=.75)+ink('14,32 14,39 8,41',3,LIN,a=.4)+ink('-7,42 0,46 7,42',3,LIN,a=.3,b=.3,peak=.5)
    if alt: o+=''.join(ink(' '.join('%s,%s'%(z*float(a.split(',')[0]),a.split(',')[1]) for a in t.split()),2.4,LIN,.7) for z in(-1,1) for t in('20,40 30,52 32,64','52,-2 60,2 64,10','14,14 28,19 42,15','4,-56 24,-60 42,-54'))
    if wut: o+=ink('-5,-30 -7,-20 -5,-12',2.6,LIN)+ink('6,-30 8,-20 6,-12',2.6,LIN)
    return o+mundlinie(0,66 if frau else 70,15 if frau else 24,frau,1,lippe,0 if frau else 2)
def profil(frau=False,h=None,alt=0,braue=None,wut=0,bk=INK,lippe=LIPPE):
    """ganz von der Seite, nach links"""
    h=h or (HELL if frau else HAUT)
    k='-10,-124 -42,-110 -58,-78 -61,-42 -56,-14 -64,8 -74,27 -76,34 -70,39 -61,41 -61,50 -67,57 -65,63 -60,66! -64,71 -62,78 -55,82 -57,92 -50,102 -32,103 2,88 30,64 46,30 54,-10 58,-60 38,-108' if frau else '-10,-124 -46,-110 -62,-78 -67,-38 -58,-14 -68,6 -83,24 -86,34 -79,41 -66,44 -65,53 -71,60 -68,67 -62,69! -67,75 -65,82 -58,86 -63,97 -56,108 -34,110 4,96 34,70 50,34 57,-10 60,-60 40,-108'
    s=bok('70,-124! -86,-124! -86,110! 70,110!',h[2],'r',.75,.4)+hauch(-22,34,32,24,'#ef8f74',.55 if frau else .3)
    if frau: s+=hauch(-38,-6,26,13,'#e8785e',.55)
    s+=fl('-62,40! -52,30 -44,38 -50,46',h[2],.6)
    o=form(k,h[1],s,5.4)
    a='-54,-5! -44,-11 -30,-8 -20,-4! -34,7 -48,8!'
    o+=fl(a,'#fffdf4')+clip(a,'<ellipse cx="-47" cy="-1" rx="5.800" ry="8.500" fill="#1c1218"/>'+kreis(-49,-4,2,'#fff',w=0))+ink('-58,-6 -44,-12 -28,-9 -14,-8',5.6,INK,a=.5,b=.2,peak=.5)+ink('-50,8 -38,9 -22,0',1.9,LIN,.8)+ink('-52,-16 -38,-20 -18,-14',2.1,LIN,.8)
    o+=braue or (brauen(['-58,-30 -40,-40 -14,-30'],6,bk) if frau else brauen(['-62,%d -42,-34 -12,-22'%(-20+wut)],11,bk,True))
    o+=ink('-62,40 -54,34 -50,40 -54,46',3,LIN,a=.4)
    if frau: o+=fl('-66,57 -58,56 -46,63 -40,66! -60,66!',lippe[1])+fl('-60,67! -42,67! -50,77 -62,77',lippe[1])+ink('-62,66.5 -50,66 -38,67',2.6,lippe[2],a=.5)
    else: o+=fl('-70,61 -60,59 -44,69! -62,69!','#c8705a')+fl('-62,70! -46,70! -54,80 -66,78','#d9856a')+ink('-64,69 -52,69 -38,72',4,LIN,a=.5)
    if alt: o+=''.join(ink(z,2.4,LIN,.75) for z in('-46,42 -36,54 -34,66','-14,0 -6,3 0,10','-52,-54 -30,-59 -4,-54'))
    return o
# ---- Haare
def straehnen(a,b,n,w=2.6,col='#4a5684',op=.8,ends=True): return zwischen(a,b,n,w,col,op,peak=.5,ends=ends)
def haar(s,pal=SCHWARZ,linien='',w=5): return form(s,pal[1],linien,w,pal[3])
def bart(s,pal,l=(),w=4.4):
    """Bart: Fläche und feine Haarlinien"""
    return form(s,pal[1],''.join(ink(z,3,pal[3] if i%3 else pal[2],.75) for i,z in enumerate(l)),w,pal[3])
def zopf(s,w,pal=SCHWARZ,n=3):
    """glatte Haarsträhne, läuft spitz aus"""
    q=pts(s);m=len(q)-1;N=nrm(q); pr=[w*(.6+.4*math.sin(min(1,i/m/.35)*math.pi/2)) if i/m<.35 else w*math.cos((i/m-.35)/.65*math.pi/2)**.7 for i in range(m+1)]
    return el(band(q,[v+6 for v in pr]),pal[3])+el(band(q,pr),pal[1])+''.join(ink([(x+nx*p*t,y+ny*p*t) for (x,y),(nx,ny),p in zip(q,N,pr)][1:int(m*.9)],2.4,'#4a5684' if pal is SCHWARZ else pal[2],.8) for t in [(j+1)/(n+1)-.5 for j in range(n)])
# ---- Hände (flächig)
def finger(s,w,h):
    q=P(s); return ln(s,INK,w+6)+ln(s,h[1],w)+ln([(x+w*.22,y+w*.2,c) for x,y,c in q],h[2],w*.3,.6)
def faust(h=HAUT):
    """Faust um einen senkrechten Stab (x=0), Handrücken links, Handgelenk unten links"""
    o=form('-20,-46 -48,-42 -68,-16 -80,22 -90,60! -40,84! -24,56 -6,44',h[1],fl('-36,90! -26,50 -28,10 -18,-40! 10,-40! 10,90!',h[2],.55),4.8)
    for i in(3,2,1,0): y=-32+i*21; o+=finger('%f,%f %f,%f %f,%f'%(-22+i*2,y+2,2,y-2,20-i*2.5,y+2),17.5-(i==3)*3,h)
    o+=form('-60,-22 -50,-44 -30,-57 -6,-63 9,-57 6,-47 -10,-42 -28,-32 -42,-14',h[1],fl('-40,-10! -20,-34 8,-46! 20,-70! 20,0!',h[2],.5),4.6)
    return o+ink('-8,-60 4,-59 7,-54',2.2,h[3],a=.8)
def zart(h=HELL):
    """Hand hält einen dünnen Stiel zwischen Daumen und Zeigefinger (0,0), Handgelenk unten rechts"""
    o=finger('48,34 64,4 60,-28',11.5,h)+finger('36,26 48,-10 38,-44',12.5,h)+finger('26,22 30,-18 12,-44',13,h)
    o+=form('16,14 34,10 56,22 66,52 72,106! 30,114! 24,76 12,44',h[1],fl('54,20 60,60 58,112! 84,112! 76,20!',h[2],.6),4.6)
    return o+finger('24,60 10,34 0,8',13.5,h)+finger('26,22 14,0 -2,-8',12.5,h)
def flach(h=HELL):
    """ruhende Hand, Finger nach links unten, Handgelenk rechts oben"""
    o=form('60,-40! 20,-34 -14,-14 -26,12 -10,30 26,30 72,12!',h[1],fl('70,20! 30,34 -10,34 -20,24 20,14 60,0!',h[2],.6),4.6)
    for a,b,c in(('6,20','-22,40','-46,52'),('-4,14','-36,30','-64,36'),('-12,4','-46,16','-74,18'),('-14,-8','-46,-2','-72,-2')): o+=finger(a+' '+b+' '+c,12.5,h)
    return o+finger('14,-26 -14,-32 -40,-26',13,h)
