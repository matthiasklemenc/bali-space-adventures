"""Fotoalbum-Bilder freistellen (giftgrüner Hintergrund) -> docs/assets/sprites/album_closed.webp + album_open.webp
Aufruf: python tools/make_album.py "<Game Assets>"
"""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sheetlib import load
SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = os.path.join(HERE, '..', 'docs', 'assets', 'sprites')
JOBS = [('Fotoalbum_zugeklappt.png', 'album_closed.webp', 1100), ('Fotoalbum_aufgeklappt.png', 'album_open.webp', 1590)]
for src, dst, width in JOBS:
    a = load(os.path.join(SRC, src), green=True)
    m = a[..., 3] > 60
    lab, k = ndi.label(ndi.binary_opening(m, structure=np.ones((5, 5))))
    big = np.argmax(ndi.sum(m, lab, range(1, k + 1))) + 1          # nur das Album behalten (grösstes Teil)
    a[..., 3] = np.where(ndi.binary_dilation(lab == big, iterations=3), a[..., 3], 0)
    ys, xs = np.where(a[..., 3] > 10); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    im = Image.fromarray(a)
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(OUT, dst), 'WEBP', quality=88, method=6)
    print(dst, im.size)
