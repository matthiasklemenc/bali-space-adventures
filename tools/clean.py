import numpy as np
from scipy import ndimage as ndi
def clean(a, thr=215, erode=1, white_ok=False):
    """a: RGBA uint8 of one sprite. Removes white matte left by background removal."""
    a=a.astype(np.float32)
    rgb=a[...,:3]; al=a[...,3]/255.0
    mn=rgb.min(-1); sat=rgb.max(-1)-mn
    whiteish=(mn>thr)&(sat<28)
    transp=al<0.08
    # 1) white pixels connected to the outside (through other white pixels) = leftover background
    seed=transp
    region=ndi.binary_propagation(seed, mask=whiteish|transp)
    bgwhite=region&whiteish
    if white_ok: bgwhite[:]=False
    # 2) large enclosed white pockets that touch semi-transparent edges (e.g. gap between arm and body)
    lab,n=ndi.label(whiteish&~bgwhite)
    if n and not white_ok:
        edge=ndi.binary_dilation((al<0.9)&~transp, iterations=1)
        sizes=ndi.sum(np.ones_like(al),lab,range(1,n+1))
        touch=ndi.maximum(edge,lab,range(1,n+1))
        for i,(s,t) in enumerate(zip(sizes,touch)):
            if s>60 and t: bgwhite|=lab==(i+1)
    # 2b) pure white pockets in the lower part of the figure (gaps between legs / arm and body); eyes sit higher up
    pure=(mn>=236)&(sat<12)&(al>0.7)&~bgwhite
    lab2,n2=ndi.label(pure)
    if n2 and not white_ok:
        H=al.shape[0]; ys=np.where(al.max(1)>0.1)[0]; top=ys.min() if len(ys) else 0; hh=(ys.max()-top+1) if len(ys) else H
        sz=ndi.sum(pure,lab2,range(1,n2+1)); cy=ndi.center_of_mass(pure,lab2,range(1,n2+1))
        for i,(s,c) in enumerate(zip(sz,cy)):
            if s>=25 and (c[0]-top)>0.38*hh: bgwhite|=lab2==(i+1)
    al=np.where(bgwhite,0,al)
    # 3) un-blend white from semi transparent edge pixels
    semi=(al>0.02)&(al<0.98)
    for c in range(3):
        ch=rgb[...,c]; un=(ch-(1-al)*255)/np.maximum(al,1e-3)
        rgb[...,c]=np.where(semi,np.clip(un,0,255),ch)
    # 4) shave the outermost pixel ring and soften it
    solid=al>0.5
    if erode:
        inner=ndi.binary_erosion(solid,iterations=erode)
        ring=solid&~inner
        al=np.where(ring,al*0.45,al)
        al=np.where(~solid,0,al)
    out=np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8)
    return out
