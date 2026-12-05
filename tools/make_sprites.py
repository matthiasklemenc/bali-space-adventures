"""Erzeugt aus den Sprite-Boegen die Spielbilder (docs/assets) und src/sprites.js.
Aufruf: python make_sprites.py "<Ordner mit den Boegen>" [name1 name2 ...]
Mit Namen: nur diese Animationen neu machen, alle anderen bleiben in src/sprites.js wie sie sind.
Braucht: pillow numpy scipy"""
import sys, os, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from sheetlib import load, components, strip_shadow
from clean import clean
from shipcut import cut_white
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE)
SRC=sys.argv[1]; OUT=os.path.join(ROOT,'docs','assets','sprites'); os.makedirs(OUT,exist_ok=True)
cfg=json.load(open(os.path.join(HERE,'sprites.json'),encoding='utf-8'))
cache={}
def cut(sheet,n,opt):
    kmode='magenta' if opt.get('magenta') else opt.get('gruen',False)   # "magenta": true = Hintergrund #FF00FF statt Giftgrün
    key=(sheet,kmode)
    if key not in cache:
        a=load(os.path.join(SRC,sheet),kmode); cache[key]=(a,)+components(a)
    a,boxes,lab=cache[key]; b=boxes[n-1]
    sub=a[b['y']:b['y']+b['h'], b['x']:b['x']+b['w']].copy()
    if not opt.get('ganz'):   # ganz=true: alles im Kasten behalten (z. B. lose Muenzen neben der Figur)
        keep=ndi.binary_dilation(lab[b['y']:b['y']+b['h'], b['x']:b['x']+b['w']]==b['lab'],iterations=2)
        sub[...,3]=np.where(keep,sub[...,3],0)
    if opt.get('schatten'): sub=strip_shadow(sub)
    if not opt.get('gruen') and not opt.get('magenta') and not opt.get('roh'): sub=clean(sub,white_ok=opt.get('weiss_ok',False))
    ys,xs=np.where(sub[...,3]>20); bottom=b['y']+ys.max()
    sub=sub[ys.min():ys.max()+1, xs.min():xs.max()+1]
    top=sub[:max(1,int(sub.shape[0]*0.3)),:,3].astype(float); cols=top.sum(0)
    ax=(cols*np.arange(len(cols))).sum()/max(cols.sum(),1)/sub.shape[1]
    return Image.fromarray(sub,'RGBA'),ax,bottom
def schlitten_fix(cells,xa,xb,yr,xmax,reihe=3):
    """Ein einziger Schlitten für alle Bilder: Der Schlitten wird ganz aus Bild 1 genommen (nie gestaucht, keine Löcher).
    Kai kommt aus dem ersten Bild seiner Reihe (stehend oder Hocke) und wird über den Schlitten gesetzt.
    Die Hunde bleiben, wie sie sind; die Leinen (zwischen xa und xb, oberhalb yr) werden passend gedehnt.
    Alles so verschoben, dass die Kufe in allen Bildern auf derselben Stelle liegt."""
    H,W=cells[0].shape[:2]; X=np.arange(W)[None,:].repeat(H,0); Y=np.arange(H)[:,None].repeat(W,1)
    def kufe(c):
        al=c[...,3]>100; yb=np.where(al[:,:xa+80].any(1))[0].max(); return np.where(al[yb-6,:xa+80])[0].min(),yb
    def shift(c,dx,dy):
        n=np.roll(np.roll(c,dy,axis=0),dx,axis=1)
        if dy>0: n[:dy]=0
        elif dy<0: n[dy:]=0
        if dx>0: n[:,:dx]=0
        elif dx<0: n[:,dx:]=0
        return n
    def woodish(c):
        r,g,b=[c[...,i].astype(int) for i in range(3)]; return (c[...,3]>0)&(r>g+20)&(b*10<r*4)
    def split(c,rimcut=True):   # Kai und Schlitten trennen (c ist schon ausgerichtet)
        al=c[...,3]>0; _,yb=kufe(c); rt=yb-14; w=woodish(c)
        rows=[y for y in range(140,rt) if (w[y,xa-25:xa+15]).sum()>=3]; ht=rows[0]-3 if rows else rt
        sled=al&(((Y>=rt)&(X<=xmax))|((X>=xa-40)&(X<=xmax)&(Y>=ht)&w)|((Y>=yr)&(X>=xa)&(X<=xmax)&w))
        r,g,b=[c[...,i].astype(int) for i in range(3)]; mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
        pfote=(mx>150)&((mx-mn)<70)&(X>=xa)          # helle Hundepfoten gehören nicht zum Schlitten
        duenn=al&~ndi.binary_opening(al,structure=np.ones((3,3)),iterations=2)&(Y<yr)&(X>=xa+5)   # Leinen gehören nicht zum Schlitten
        sled=ndi.binary_closing(sled&~pfote&~duenn,iterations=1)&al&~pfote&~duenn
        lab,k=ndi.label(sled); sz=ndi.sum(np.ones(sled.shape),lab,range(1,k+1)); sled=np.isin(lab,[q+1 for q,z in enumerate(sz) if z>=40])
        # Kai = alles links, was nicht Schlitten ist; helle Holzkanten direkt neben dem Schlitten zählen nicht zu Kai
        rim=ndi.binary_dilation(sled,iterations=2)&(r>=g-5)&(b*10<r*8)&(Y<rt-15)
        kai=al&(X<xa+10)&(Y<rt)&~sled&(~rim if rimcut else True)
        return sled,kai
    x0,y0=kufe(cells[0]); A=[]; ROPES=[]
    for c in cells: x,y=kufe(c); A.append((x0-x,y0-y))
    ref0=shift(cells[0],*A[0]); sled0,_=split(ref0); SLED=np.where(sled0[...,None],ref0,0)
    tip=np.where(sled0.any(0))[0].max()+3
    out=[]
    for i,c in enumerate(cells):
        dx,dy=A[i]; j=i-i%reihe; refk=shift(cells[j],*A[j]); _,kaim=split(refk,rimcut=j>0); KAI=np.where(kaim[...,None],refk,0)
        cv=shift(c,0,dy)                        # Hunde: nur in der Höhe ausrichten
        cr,cg,cb=[cv[...,k].astype(int) for k in range(3)]; mx=np.maximum(np.maximum(cr,cg),cb); mn=np.minimum(np.minimum(cr,cg),cb)
        dog=(mx>120)&((mx-mn)<70)
        # Leinen = dünn: was nach dem Ausdünnen verschwindet
        thin=(cv[...,3]>0)&~ndi.binary_opening(cv[...,3]>0,structure=np.ones((3,3)),iterations=3); ropes0=thin&(mx<160)
        n=cv.copy(); n[X<xa+10]=0; n[(X<tip)&(Y>=yr)&~dog]=0
        n[(X>=xa)&(X<xb)&(Y<yr)&ropes0]=0
        n[(X>=xa)&(X<xb)&(Y<yr)&(n[...,:3].max(2)<170)]=0
        solid=ndi.binary_opening(n[...,3]>0,structure=np.ones((3,3)),iterations=2)
        n[(X<tip+30)&(Y>=yr-40)&~solid&(mx>150)]=0
        # Leinen: immer genau 2 – aus dem Reihen-Bild (passen zu Kais Hand), sanft verbogen, damit sie bei xb
        # genau in die Leinen des aktuellen Bildes (bei den Hunden) übergehen
        def ropes_at(img,x):
            q=img[...,:3].max(2); col=(img[:yr+12,x,3]>100)&(q[:yr+12,x]<170); ys=np.where(col)[0]; rr=[]
            for y in ys:
                if rr and y-rr[-1][1]<=1: rr[-1][1]=y
                else: rr.append([y,y])
            return [((a_+b_)/2,b_-a_+1) for a_,b_ in rr]
        p1,p2=ropes_at(refk,240),ropes_at(refk,270); XE=xb+16
        for XE in [xb+16,xb+10,xb+4,xb-4,xb-10]:
            rB=ropes_at(cv,XE)
            if len(rB)>=2: break
        rA=[]   # Leinen an der Hand: aus zwei sauberen Stellen (x 240 und 270) zur Hand hin verlängert
        if len(p1)>=2 and len(p2)>=2:
            for a_,b_ in [(p1[0],p2[0]),(p1[-1],p2[-1])]:
                k_=(b_[0]-a_[0])/30; rA.append((a_[0]-k_*(240-(xa-2)),a_[1]))
        ROPES.append((rA,rB))
        SL=SLED
        if j>0:   # Hocke: Griffspitze, die über Kais Hand hinausragt, abschneiden
            q=refk[...,:3].astype(int); qmx=q.max(2); qmn=q.min(2)
            hand=kaim&(X>=xa-45)&(Y>=yr-90)&(qmx<120)&(qmx-qmn<30); hy=np.where(hand.sum(1)>=4)[0]   # dunkelgrauer Handschuh
            if len(hy): SL=SLED.copy(); SL[(X>=xa-45)&(X<xa+30)&(Y<hy.min()+6)]=0
        m=SL[...,3]>0; n[m]=SL[m]
        KAIc=KAI.copy(); kq=KAIc[...,:3].max(2); kr,kg=KAIc[...,0].astype(int),KAIc[...,1].astype(int)
        if j>0: KAIc[(X>=xa-20)&(kr*10>kg*15)&(kq<170)]=0   # rotbraune Leinen-Reste an der Hand weg
        n[(X>=xa)&(X<xa+45)&(Y<yr)]=0   # nichts Altes zwischen Hand und Leinen-Anfang
        n[(X>=xa)&(X<XE)&(Y<yr+12)&(n[...,:3].max(2)<170)&~ndi.binary_opening(n[...,3]>0,structure=np.ones((3,3)),iterations=3)]=0
        KAIc[(X>=xa+2)&(kq<170)&(Y<yr)&~ndi.binary_opening(KAIc[...,3]>0,structure=np.ones((3,3)),iterations=3)]=0
        m=KAIc[...,3]>0; n[m]=KAIc[m]
        # 2 Leinen neu zeichnen (glatt, leicht durchhängend), von der Hand bis zu den Hunden
        if len(rA)>=2 and len(rB)>=2:
            SS=4; lay=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0)); dr=ImageDraw.Draw(lay)
            for (ya,wa),(yb_,wb) in [(rA[0],rB[0]),(rA[-1],rB[-1])]:
                x1,y1,x2,y2=xa-2,ya,XE,yb_; wid=max(2.5,(wa+wb)/2)
                pts=[]
                for k in range(41):
                    t=k/40; pts.append(((x1+(x2-x1)*t)*SS,(y1+(y2-y1)*t+4*np.sin(np.pi*t))*SS))
                dr.line(pts,fill=(70,28,20,255),width=int(wid*SS)+2,joint='curve')
                dr.line(pts,fill=(118,48,34,255),width=max(1,int((wid-1.2)*SS)),joint='curve')
            lay=np.array(lay.resize((W,H),Image.LANCZOS)); la=lay[...,3:4].astype(float)/255
            n[...,:3]=(n[...,:3]*(1-la)+lay[...,:3]*la).astype(np.uint8); n[...,3]=np.maximum(n[...,3],lay[...,3])
        out.append(n)
    return out
ONLY=sys.argv[2:]
manifest={}
if ONLY:   # bestehende Liste behalten, nur die genannten ersetzen
    old=open(os.path.join(ROOT,'src','sprites.js'),encoding='utf-8').read()
    manifest=json.loads(old[old.index('{'):old.rindex('}')+1])
for name,opt in cfg.items():
    if name.startswith('_') or (ONLY and name not in ONLY): continue
    if 'raster' in opt:  # Bogen als festes Raster [Spalten, Reihen]: alle Bilder gleicher Ausschnitt -> kein Wackeln
        key=(opt['bogen'],True)
        if key not in cache: a=load(os.path.join(SRC,opt['bogen']),True); cache[key]=(a,)+components(a)
        a=cache[key][0]; cols,rows=opt['raster']; ch,cw=a.shape[0]//rows,a.shape[1]//cols
        cells=[]
        if opt.get('mitten'):   # Figuren ragen über die Rastergrenzen: Zelle um die Mitte jeder Figur legen (gleich breit), nur die Figur selbst behalten
            lab0,k0=ndi.label(a[...,3]>60); sz0=ndi.sum(np.ones(lab0.shape),lab0,range(1,k0+1))
            big=sorted(range(k0),key=lambda i:-sz0[i])[:cols*rows]
            cents=sorted([(ndi.center_of_mass(lab0==i+1)) for i in big],key=lambda c:(round(c[0]/ch),c[1]))
            hw=int(opt.get('halbbreite',cw*0.6))
        for n in opt['bilder']:
            r_,c_=(n-1)//cols,(n-1)%cols
            if opt.get('mitten'):
                cx=int(cents[n-1][1]); pad=np.zeros((ch,2*hw,4),a.dtype); x0_,x1_=max(0,cx-hw),min(a.shape[1],cx+hw)
                pad[:,x0_-(cx-hw):x0_-(cx-hw)+(x1_-x0_)]=a[r_*ch:(r_+1)*ch,x0_:x1_]; sub=pad
                lab_,k_=ndi.label(ndi.binary_dilation(sub[...,3]>20,iterations=3)); mid=set(np.unique(lab_[:,hw-40:hw+40]))-{0}
                sub[...,3]=np.where(np.isin(lab_,list(mid)),sub[...,3],0); cells.append(sub); continue
            sub=a[r_*ch:(r_+1)*ch, c_*cw:(c_+1)*cw].copy()
            lab,k=ndi.label(sub[...,3]>20); sizes=ndi.sum(np.ones(lab.shape),lab,range(1,k+1))
            keep=np.isin(lab,[i+1 for i,z in enumerate(sizes) if z>=60]); keep=ndi.binary_dilation(keep,iterations=2)
            sub[...,3]=np.where(keep,sub[...,3],0); cells.append(sub)
        if 'schlitten_fix' in opt: cells=schlitten_fix(cells,*opt['schlitten_fix'])
        ys,xs=np.where(np.any([c[...,3]>20 for c in cells],axis=0))
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        top=cells[0][y0:y1,x0:x1][:max(1,int((y1-y0)*0.3)),:,3].astype(float); colsum=top.sum(0)
        ax=(colsum*np.arange(len(colsum))).sum()/max(colsum.sum(),1)/(x1-x0)
        fr=[(Image.fromarray(c[y0:y1,x0:x1],'RGBA'),ax,y1) for c in cells]
    elif 'oben_weg' in opt:   # Einzelbild: oben einen Streifen abschneiden (z. B. Balken + Ketten), Rest freistellen
        a=load(os.path.join(SRC,opt['bogen']),True); a=a[opt['oben_weg']:].copy()
        lab,k=ndi.label(a[...,3]>60); sz=ndi.sum(np.ones(lab.shape),lab,range(1,k+1)); keep=np.isin(lab,[i+1 for i,z in enumerate(sz) if z>=400])
        a[...,3]=np.where(ndi.binary_dilation(keep,iterations=2),a[...,3],0)
        ys,xs=np.where(a[...,3]>20); a=a[ys.min():ys.max()+1,xs.min():xs.max()+1]
        fr=[(Image.fromarray(a,'RGBA'),0.5,a.shape[0])]
    elif 'boxen' in opt:   # Bilder auf weissen Feldern: feste Ausschnitte, Hintergrund wird freigestellt
        sheet=Image.open(os.path.join(SRC,opt['bogen'])).convert('RGB'); fr=[]
        for n in opt['bilder']:
            im,bottom=cut_white(sheet,tuple(opt['boxen'][n-1]),hole=opt.get('loch',120))
            a=np.array(im); top=a[:max(1,int(a.shape[0]*0.3)),:,3].astype(float); cols=top.sum(0)
            fr.append((im,(cols*np.arange(len(cols))).sum()/max(cols.sum(),1)/a.shape[1],bottom))
    else:
        fr=[cut(opt['bogen'],n,opt) for n in opt['bilder']]
    if opt.get('gruenstich'):   # grünlichen Schein (z. B. Leuchten auf Giftgrün) zu Gelb machen: Grün nie stärker als Rot
        def _fix(im):
            a=np.array(im).astype(int); a[...,1]=np.minimum(a[...,1],a[...,0]); soft=a[...,3]<220; a[soft,0]=255; a[soft,1]=np.maximum(a[soft,1],225); a[soft,2]=np.maximum(a[soft,2],130); return Image.fromarray(a.astype(np.uint8),'RGBA')
        fr=[(_fix(im),ax,b) for im,ax,b in fr]
    if opt.get('entgruenen'):   # grünen Saum an feinen Rändern (Haare, Stacheln, Federn) entfernen: Grün nie stärker als Rot/Blau
        def _desp(im):
            a=np.array(im).astype(int); m=np.maximum(a[...,0],a[...,2]); spill=a[...,1]>m
            a[...,1]=np.where(spill,m,a[...,1])
            edge=(a[...,3]<250)|ndi.binary_dilation(a[...,3]<20,iterations=3)   # am Rand stärker: Grün höchstens Mitte von Rot und Blau (+10)
            if opt.get('entgruenen')==2: edge=np.ones_like(edge)   # "entgruenen": 2 = überall stark (z. B. zwischen Stacheln)
            a[...,1]=np.where(edge,np.minimum(a[...,1],(a[...,0]+a[...,2])//2+10),a[...,1]); return Image.fromarray(a.astype(np.uint8),'RGBA')
        fr=[(_desp(im),ax,b) for im,ax,b in fr]
    if opt.get('fluegel_hell'):   # durchsichtige Flügel auf Giftgrün (z. B. Biene): türkisen Schein heller und durchsichtiger machen
        def _wing(im):
            a=np.array(im).astype(float); r,g,b,al=a[...,0],a[...,1],a[...,2],a[...,3]
            wing=((b>r+25)&(g>r+15))|((al>0)&(al<235)&(b>r))
            for i,c in enumerate((238,246,255)): a[...,i]=np.where(wing,a[...,i]*0.45+c*0.55,a[...,i])
            a[...,3]=np.where(wing,al*0.7,al); return Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA')
        fr=[(_wing(im),ax,b) for im,ax,b in fr]
    if 'ax' in opt:   # Ankerpunkt pro Bild von Hand (0 = linker Rand, 1 = rechter Rand), z. B. Kai fällt hin: Füsse bleiben am Ort
        fr=[(im,opt['ax'][i],b) for i,(im,ax,b) in enumerate(fr)]
    if opt.get('anker_fuesse'):   # Ankerpunkt = Mitte der Füsse im 1. Bild (für alle Bilder) -> Figur springt beim Bildwechsel nicht seitlich
        a0=np.array(fr[0][0])[...,3]>60; ys,xs=np.where(a0); fx=xs[ys>=ys.max()-max(3,int(a0.shape[0]*0.06))].mean()/a0.shape[1]
        fr=[(im,fx,b) for im,ax,b in fr]
    if 'anker_links' in opt:   # Ankerpunkt fest X Pixel vom linken Rand (z. B. Schlitten: linkes Kufenende = linker Bildrand) -> kein Wackeln, auch wenn die Bilder verschieden breit sind
        w0=fr[0][0].width; fr=[(im,opt['anker_links']*w0/im.width,b) for im,ax,b in fr]
    if 'hoehe_ref' in opt and 'boxen' in opt:
        ref=[cut_white(sheet,tuple(opt['boxen'][n-1]),hole=opt.get('loch',120))[0].height for n in opt['hoehe_ref']]
    elif 'hoehe_ref' in opt:
        ref=[cut(opt['bogen'],n,opt)[0].height for n in opt['hoehe_ref']]
    else:
        ref=[f[0].height for f in fr]
    scale=opt['hoehe']/float(np.median(ref))
    # Bodenlinie pro Reihe des Sprite-Sheets (Bilder mit aehnlicher Unterkante)
    mbs=[]
    for im,ax,bottom in fr:
        same=[b for _,_,b in fr if abs(b-bottom)<0.35*im.height]
        mbs.append(max(same))
    frames=[]
    for i,(im,ax,bottom) in enumerate(fr):
        mb=mbs[i]
        w=max(1,round(im.width*scale*2)); h=max(1,round(im.height*scale*2))
        fn=f'{name}_{i+1}.webp'
        im.resize((w,h),Image.LANCZOS).save(os.path.join(OUT,fn),'WEBP',quality=84,method=6)
        frames.append({'f':'assets/sprites/'+fn,'w':w/2,'h':h/2,'ax':round(ax,4),'dy':round((mb-bottom)*scale,2) if opt.get('bodenlinie') else 0})
    manifest[name]={'fps':opt.get('fps',10),'frames':frames}
    print(name,len(frames))
with open(os.path.join(ROOT,'src','sprites.js'),'w',encoding='utf-8') as f:
    f.write('// automatisch erzeugt von tools/make_sprites.py - nicht von Hand aendern\nconst SPRITES='+json.dumps(manifest,ensure_ascii=False)+';\n')
