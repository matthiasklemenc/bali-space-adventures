"""Macht aus den Hintergrund-Bildern (PNG) die Spielbilder docs/assets/bg/*.jpg.
Aufruf: python tools/make_bg.py "<Ordner backgrounds>" [zielname1 zielname2 ...]
Ohne Namen werden alle Bilder aus der Liste unten neu gemacht.
Braucht: pillow"""
import sys, os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'docs', 'assets', 'bg'); os.makedirs(OUT, exist_ok=True)
# Zielname im Spiel : Dateiname im Ordner "backgrounds"  (oder (Dateiname, Pixel links wegschneiden))
BG = {
    'oslo_aussen': 'Wikingermuseum und Souvenirladen Aussenansicht.png',
    'museum': 'Wikingermuseum Innenansicht.png',
    'laden': 'Wikinger-Souvenirladen Innenansicht.png',
    'markt': 'Bunter Marktplatz mit Schatzstand.png',
    'nordlicht': 'Magische Polarlichter über dem Winterfjord.png',
    'fjord': 'Norwegischer Fjord mit Wasserfällen und roten Häusern 01.png',   # Bergen: Bootsfahrt (Kachel ohne Nahtstelle)
    'bergwald': ('Verschneite Berglandschaft mit Tannen.png', 345),
    # Frankreich: Bilder liegen im Ordner Game Assets\Frankreich (Pfad relativ zu backgrounds)
    # Neue Länder (Platzhalter im Spiel, bis das Bild da ist) – Dateiname im Ordner "backgrounds" = <name>.png, siehe GRAFIKEN_PROMPTS.md
    'fr_paris': '../Frankreich/Background - Pariser Frühling mit Eiffelturm.png',
    'fr_bakery': '../Frankreich/Background - Gemütliche Pariser Bäckerei mit Ofen.png',
    'fr_lavender': '../Frankreich/Backtround - Lavendellandschaft mit Gutshof.png',
    'fr_riviera': '../Frankreich/Background - Mediterraner Hafen an der Côte d’Azur.png',
    'fr_cannes': '../Frankreich/Background - Glamour am roten Teppich in Cannes.png',
    'fr_shop': '../Frankreich/Souvenirladen Paris.png',   # Souvenirladen Paris (Verkäuferin Amélie)
    # Schweiz (Game Assets\Schweiz)
    'ch_hike': '../Schweiz/Uetliberg.png',
    'ch_snow': '../Schweiz/Grosser St. Bernhard.png',
    'ch_fondue': '../Schweiz/Käsefondue Stube.png',
    'ch_climb': '../Schweiz/Kletterwand Eiger.png',   # Kletterwand: wird senkrecht gestapelt
    'ch_matterhorn': '../Schweiz/Matterhorn.png',
    'ch_shop': '../Schweiz/Souvenirladen Schweiz.png',
    # Italien (Game Assets\Italien)
    'it_canal': '../Italien/Kanal Venedig von oben.png',   # Gondel-Spiel: wird senkrecht gestapelt
    'it_shop': '../Italien/Souvenirladen Venedig.png',
    'it_pizza': '../Italien/Pizzeria Rom.png',
    'it_rialto': '../Italien/Rialto Pizzastand.png',   # Bonus Pizzastand
    'it_venice': 'it_venice.png',
    'it_sanmarco': '../Italien/Markusplatz.png',
    'it_rome': '../Italien/Kolosseum.png',   # Memory Rom
    'it_etna': '../Italien/Ätna.png',   # Foto Ätna
    'eg_desert': 'eg_desert.png',
    'eg_pyramid': 'eg_pyramid.png',
    'eg_sphinx': 'eg_sphinx.png',
    'eg_nile': 'eg_nile.png',
    'eg_kings': 'eg_kings.png',
    'in_holi': 'in_holi.png',
    'in_market': 'in_market.png',
    'in_street': 'in_street.png',
    'in_kitchen': 'in_kitchen.png',
    'in_taj': 'in_taj.png',   # Trollwald: links bis Mitte der grossen Tanne weg -> Spiel hängt das Bild abwechselnd normal/gespiegelt an (keine Naht)
    # China, Indonesien, Australien, Hawaii, Mexiko: Bilder in den Länder-Ordnern (Namen siehe GRAFIKEN_PROMPTS.md, Teil E)
    'cn_wall': '../China/Background - Chinesische Mauer.png',
    'cn_bamboo': '../China/Background - Bambuswald.png',
    'cn_beijing': '../China/Background - Markt in Peking.png',
    'cn_newyear': '../China/Background - Neujahrsfest.png',
    'cn_mountains': '../China/Background - Halleluja-Berge.png',
    'id_monkeys': '../Indonesien/Background - Affenwald Ubud.png',
    'id_bakso': '../Indonesien/Background - Bakso-Imbiss.png',
    'id_uluwatu': '../Indonesien/Background - Tempel Uluwatu.png',
    'id_reef': '../Indonesien/Background - Raja Ampat unter Wasser.png',
    'id_komodo': '../Indonesien/Background - Insel Komodo.png',
    'au_outback': '../Australien/Background - Outback.png',
    'au_animals': '../Australien/Background - Australischer Busch.png',
    'au_opera': '../Australien/Background - Opernhaus Sydney.png',
    'au_bush': '../Australien/Background - Grasland.png',
    'au_reef': '../Australien/Background - Great Barrier Reef.png',
    'hi_surf': '../Hawaii/Background - Surfwellen.png',
    'hi_beach': '../Hawaii/Background - Strand Hawaii.png',
    'hi_snorkel': '../Hawaii/Background - Schnorcheln Hawaii.png',
    'hi_market': '../Hawaii/Background - Obststand am Strand.png',
    'hi_volcano': '../Hawaii/Background - Vulkan Kilauea.png',
    'mx_tulum': '../Mexiko/Background - Strand von Tulum.png',
    'mx_kitchen': '../Mexiko/Background - Mexikanische Küche.png',
    'mx_cenote': '../Mexiko/Background - Cenote unter Wasser.png',
    'mx_muertos': '../Mexiko/Background - Día de Muertos.png',
    'mx_whales': '../Mexiko/Background - Wale beobachten.png',
}
SRC = sys.argv[1]; ONLY = sys.argv[2:]
for name, fn in BG.items():
    if ONLY and name not in ONLY: continue
    fn, cut = fn if isinstance(fn, tuple) else (fn, 0)
    if not os.path.exists(os.path.join(SRC, fn)):
        if ONLY: print(name, 'FEHLT:', fn)
        continue
    im = Image.open(os.path.join(SRC, fn)).convert('RGB')
    if cut: im = im.crop((cut, 0, im.width, im.height))
    out = os.path.join(OUT, name + '.jpg')
    im.save(out, 'JPEG', quality=84, optimize=True, progressive=True)
    print(name, im.size, os.path.getsize(out) // 1024, 'KB')
