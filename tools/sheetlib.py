"""Ausschneiden von Figuren aus Sprite-Bögen. Nummerierung wie man liest: Reihe für Reihe, links nach rechts, ab 1."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

def load(path, green=False):
    a=np.array(Image.open(path).convert('RGBA')).astype(np.int16)
    if green=='magenta':   # Magenta-Hintergrund (#FF00FF) – für Bilder mit grünen Sachen (Basilikum usw.)
        r,g,b=a[...,0],a[...,1],a[...,2]
        md=np.minimum(r,b)-g
        a[...,3]=np.minimum(a[...,3],np.clip(255-(md-40)*4,0,255))
        edge=ndi.binary_dilation(a[...,3]<200,iterations=2)
        m=(md>35)|(edge&(md>0)); a[...,0]=np.where(m,np.minimum(r,g+(r-g)//3),r); a[...,2]=np.where(m,np.minimum(b,g+(b-g)//3),b)   # rosa Rand entfärben
        return np.clip(a,0,255).astype(np.uint8)
    if green:
        r,g,b=a[...,0],a[...,1],a[...,2]
        gd=g-np.maximum(r,b)
        a[...,3]=np.minimum(a[...,3],np.clip(255-(gd-40)*4,0,255))
        # Entfärben: stark grüne Pixel und ein schmaler Rand (2 px) neben dem Hintergrund – grüne Kleidung innen bleibt grün
        edge=ndi.binary_dilation(a[...,3]<200,iterations=2)
        m=(gd>35)|(edge&(gd>0)); a[...,1]=np.where(m,np.maximum(r,b),g)
    return np.clip(a,0,255).astype(np.uint8)

def components(a):
    m=a[...,3]>60
    mo=ndi.binary_opening(m,structure=np.ones((5,5)))
    md=ndi.binary_dilation(mo,iterations=3)
    lab,n=ndi.label(md)
    boxes=[]
    for i,s in enumerate(ndi.find_objects(lab)):
        h=s[0].stop-s[0].start; w=s[1].stop-s[1].start
        if h>=50 and w>=25: boxes.append(dict(x=s[1].start,y=s[0].start,w=w,h=h,lab=i+1))
    if not boxes: return [],lab
    H=float(np.median([b['h'] for b in boxes]))
    boxes=[b for b in boxes if b['h']>=0.55*H]          # Nummern, Beschriftungen weg
    # Reihen bilden
    boxes.sort(key=lambda b:b['y']+b['h']/2)
    rows=[]
    for b in boxes:
        c=b['y']+b['h']/2
        if rows and abs(c-rows[-1]['c'])<0.45*H: rows[-1]['items'].append(b); rows[-1]['c']=np.mean([x['y']+x['h']/2 for x in rows[-1]['items']])
        else: rows.append({'c':c,'items':[b]})
    out=[]
    for r in rows: out+=sorted(r['items'],key=lambda b:b['x'])
    return out,lab

def strip_shadow(a):
    r,g,b,al=[a[...,i].astype(int) for i in range(4)]
    sat=np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b)
    grey=(sat<14)&(r>140)&(al>0)
    H=a.shape[0]
    for y in range(H-1,max(H-40,0),-1):
        row=al[y]>40
        if not row.any(): continue
        if (row&~grey[y]).sum()>3: break
        a[y,grey[y]]=0
    return a
