"""Macht aus den Hintergrund-Bildern (PNG) die Spielbilder docs/assets/bg/*.jpg.
Aufruf: python tools/make_bg.py "<Ordner backgrounds>" [zielname1 zielname2 ...]
Ohne Namen werden alle Bilder aus der Liste unten neu gemacht.
Braucht: pillow"""
import sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'docs', 'assets', 'bg'); os.makedirs(OUT, exist_ok=True)
# Zielname im Spiel : Dateiname im Ordner "backgrounds"
BG = {
    'oslo_aussen': 'Wikingermuseum und Souvenirladen Aussenansicht.png',
    'museum': 'Wikingermuseum Innenansicht.png',
    'laden': 'Wikinger-Souvenirladen Innenansicht.png',
    'markt': 'Bunter Marktplatz mit Schatzstand.png',
    'nordlicht': 'Magische Polarlichter über dem Winterfjord.png',
    'fjord': 'Norwegischer Fjord mit Wasserfällen und roten Häusern 01.png',   # Bergen: Bootsfahrt (Kachel ohne Nahtstelle)
}
SRC = sys.argv[1]; ONLY = sys.argv[2:]
for name, fn in BG.items():
    if ONLY and name not in ONLY: continue
    im = Image.open(os.path.join(SRC, fn)).convert('RGB')
    out = os.path.join(OUT, name + '.jpg')
    im.save(out, 'JPEG', quality=84, optimize=True, progressive=True)
    print(name, im.size, os.path.getsize(out) // 1024, 'KB')
