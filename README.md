# Bali's Space Adventures – das Spiel

Spiel zum Buch "Bali's Space Adventures" – Swiss Cactus.

## Aufbau
- `src/` – Quelldateien (hier wird geändert)
- `tools/sprites.json` – Liste aller Animationen (welcher Bogen, welche Bilder, Grösse, Tempo)
- `tools/make_sprites.py` – schneidet die Bilder aus den Bögen → `docs/assets/sprites` + `src/sprites.js`
- `build.py` – setzt alles zu `docs/index.html` zusammen
- `docs/` – das fertige Spiel (für GitHub Pages)

## Neu bauen
    python build.py
Nach neuen Bögen zuerst:
    python tools/make_sprites.py "<Game Assets>"
Nur einzelne Animationen neu machen (die anderen bleiben, wie sie sind):
    python tools/make_sprites.py "<Game Assets>" marco coin
Neue Hintergründe (Liste oben in tools/make_bg.py):
    python tools/make_bg.py "<Game Assets>\backgrounds"
Fotoalbum-Bilder freistellen:
    python tools/make_album.py "<Game Assets>"
