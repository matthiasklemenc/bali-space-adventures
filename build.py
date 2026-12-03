"""Baut das Spiel: setzt src/* zu docs/index.html zusammen.
Aufruf: python build.py"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
ORDER = ['sprites.js', 'i18n.js', 'i18n_more.js', 'i18n_more2.js', 'i18n_more3.js', 'core.js', 'ui.js', 'sled.js', 'boat.js', 'troll.js', 'aurora.js', 'scenes.js', 'mini.js', 'countries.js', 'story.js', 'market.js', 'shop.js', 'album.js', 'oslo.js', 'main.js']
def read(n): return open(os.path.join(SRC, n), encoding='utf-8').read()
html = read('head.html').replace('<!--SCREENS-->', read('screens.html'))
js = '\n'.join('// ---- %s ----\n%s' % (n, read(n)) for n in ORDER)
html = html.replace('<!--SCRIPTS-->', '{\n' + js + '\n}')
out = os.path.join(HERE, 'docs', 'index.html')
open(out, 'w', encoding='utf-8').write(html)
print('fertig:', out, len(html) // 1024, 'KB')
