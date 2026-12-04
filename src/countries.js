// ===== Neue Länder: Einstellungen der 5 Abschnitte + allgemeine Länderseite =====
// Norwegen hat eigene Programme (oslo.js, boat.js, troll.js, sled.js, aurora.js). Alle weiteren Länder laufen über
// den Baukasten in mini.js. Pro Abschnitt: id, kind (chase/catch/run/memory/photo), scene (Hintergrund, scenes.js) + Einstellungen.
// Bilder kommen später: docs/assets/bg/<scene>.jpg und Sprites in tools/sprites.json – solange sie fehlen, sieht man Platzhalter.
// photo = welcher Abschnitt das Foto fürs Fotoalbum macht.
const COUNTRY_DEF = {
  france: {
    photo: 'cannes',
    sections: [
      { id: 'paris', kind: 'chase', scene: 'fr_paris', time: 40, r: [40, 55], icon: '🐦', lys: [0.62], lysImg: [0.585, 0.385], bike: true, poop: true, flee: [4, 7], combo: true },   // A Fahrrad, B Tauben-Kacke, C Tauben fliegen nach 4–7 s weg, D Bonus für mehrere
      { id: 'bakery', kind: 'catch', scene: 'fr_bakery', time: 40, r: [12, 20], icon: '🥖', lys: [0.9], lysImg: [0.272, 0.70], order: true,   // Bestell-Leiste oben: Brote in der richtigen Reihenfolge fangen
        good: [{ e: '🥖' }, { e: '🥐' }, { e: '🍞' }, { e: '🥨' }], bad: [{ e: '🥖' }, { e: '🥐' }], badRate: 0.22 },
      { id: 'valensole', kind: 'run', scene: 'fr_lavender', length: 13000, speed: 440, pick: 'lavender', icon: '💜', flyer: true, lys: [640, 440], duck: true, butterfly: true,   // Bienenschwärme auf Kopfhöhe (ducken), 2 Schmetterlinge zum Fliegen
        obstEmoji: ['🪨', '🌾', '🪵'] },
      { id: 'riviera', kind: 'memory', scene: 'fr_riviera',
        cards: [{ e: '🥞', n: 'food_crepe' }, { e: '🥐', n: 'food_croissant' }, { e: '🥖', n: 'food_baguette' }, { e: '🦞', n: 'food_lobster' }, { e: '🐟', n: 'food_fish' }, { e: '🍰', n: 'food_cake' }] },
      { id: 'cannes', kind: 'photo', scene: 'fr_cannes', stars: ['🦞', '🐙', '🦩', '🐧', '🦒', '🐼'], shades: true, lys: [0.07], lysImg: [0.47, 0.575] },
    ],
  },
  switzerland: {
    photo: 'matterhorn',
    sections: [
      { id: 'uetliberg', kind: 'bike', scene: 'ch_hike', length: 15000, icon: '🌼', lys: [640, 450] },   // NEU: Velo-Abfahrt (treten, bremsen, springen; Kühe auf dem Weg)
      { id: 'stbernard', kind: 'search', scene: 'ch_snow', time: 30, r: [3, 6], lysImg: [0.485, 0.55] },   // NEU: mit Bruno verirrte Wanderer im Schneesturm finden (Lys beim Hospiz)
      { id: 'fondue', kind: 'dunk', scene: 'ch_fondue', time: 40, r: [14, 24], icon: '🧀', pot: [0.502, 0.549], potR: 150, tableY: 0.8, lysImg: [0.37, 0.8] },   // NEU: Brot ins Fondue tunken (D.pot = Topf im echten Bild, kommt mit dem Bild)
      { id: 'eiger', kind: 'climb', scene: 'ch_climb', length: 7000, speed: 240, icon: '🌼', lys: [260] },   // NEU: Klettern am Eiger, Edelweiss sammeln, Steinschlag ausweichen
      { id: 'matterhorn', kind: 'photo', scene: 'ch_matterhorn', stars: ['🦫', '🐐', '🐐', '🐑', '🐄', '🦅'], starSprite: 'alp_animals', starAnim: ['alp_marmot', 'alp_ibex', 'alp_chamois', 'alp_sheep', 'alp_cow', 'alp_vulture'], starFly: [5], starScale: [0.7, 1.05, 1, 0.8, 1.15, 1.1],   // Murmeltier, Steinbock, Gämse, Schwarznasenschaf, Kuh, Bartgeier (Bild 'Tiere Matterhorn', Emojis nur bis das Bild da ist)
        lys: [0.07], lysImg: [0.6, 0.5] },   // Lys am Matterhorn (unter der Wunsch-Leiste)
    ],
  },
  italy: {
    photo: 'etna', pageBg: 'it_sanmarco',   // Länderseite: Markusplatz statt Kanal von oben
    bonus: { id: 'pizzeria', kind: 'pizzeria', scene: 'it_rialto', time: 60, r: [4, 7], tile: 'pizzeriaTile', icon: '🍕' },   // Bonus: Kais Pizzastand auf der Rialtobrücke (Münzen verdienen)
    sections: [
      { id: 'gondola', kind: 'gondola', scene: 'it_canal', length: 9000, speed: 260 },   // NEU: Gondel steuern in Venedig (von oben)
      { id: 'masks', kind: 'masks', scene: 'it_sanmarco', r: [4, 7], lysImg: [0.485, 0.39] },   // NEU: Masken-Musik (Melodie nachspielen), Lys im Glockenturm
      { id: 'pizza', kind: 'catch', scene: 'it_pizza', time: 30, r: [16, 26], icon: '🍕', lys: [0.9], badRaw: true,
        good: [{ e: '🍅', sp: 'pizza_fall', f: 0 }, { e: '🧀', sp: 'pizza_fall', f: 1 }, { e: '🍄', sp: 'pizza_fall', f: 2 }, { e: '🫒', sp: 'pizza_fall', f: 3 }, { e: '🍖', sp: 'pizza_fall', f: 4 }, { e: '🌿', sp: 'pizza_fall', f: 5 }, { e: '🫑', sp: 'pizza_fall', f: 6 }], bad: [{ e: '🥾', sp: 'pizza_fall', f: 7 }, { e: '🧦', sp: 'pizza_fall', f: 8 }], badRate: 0.2 },   // Bild 'Pizza Zutaten fallend' (Emojis bis es da ist)
      { id: 'rome', kind: 'memory', scene: 'it_rome',
        cards: [{ e: '🍕', n: 'it_pizza' }, { e: '🍝', n: 'it_pasta' }, { e: '🍦', n: 'it_gelato' }, { e: '☕', n: 'it_espresso' }, { e: '🛶', n: 'it_gondola' }, { e: '🏛️', n: 'it_colosseum' }] },
      { id: 'etna', kind: 'photo', scene: 'it_etna', stars: ['🦊', '🐐', '🫏', '🐇', '🦔', '🦅'], starSprite: 'etna_animals', starAnim: ['etna_fox', 'etna_goat', 'etna_donkey', 'etna_rabbit', 'etna_porcupine', 'etna_buzzard'], starFly: [5], starScale: [0.85, 1.05, 1.15, 0.6, 0.75, 1.05], lys: [0.07] },   // Rotfuchs, Girgentana-Ziege, Esel, Wildkaninchen, Stachelschwein, Mäusebussard (Bild 'Tiere Ätna')
    ],
  },
  egypt: {
    photo: 'kings',
    sections: [
      { id: 'camel', kind: 'run', scene: 'eg_desert', length: 13000, speed: 440, pick: '💎', icon: '💎', flyer: true, lys: [640], obstEmoji: ['🪨', '🏺', '🌵'] },
      { id: 'pyramid', kind: 'memory', scene: 'eg_pyramid',
        cards: [{ e: '🐪', n: 'it_camel' }, { e: '🐍', n: 'it_snake' }, { e: '🏺', n: 'it_vase' }, { e: '🐈', n: 'it_cat' }, { e: '🌴', n: 'it_palm' }, { e: '👑', n: 'it_crown' }] },
      { id: 'sphinx', kind: 'chase', scene: 'eg_sphinx', time: 40, r: [12, 20], icon: '🪲', target: '🪲', touch: '+1', targetSize: 54, lys: [0.85] },
      { id: 'nile', kind: 'catch', scene: 'eg_nile', time: 40, r: [16, 26], icon: '🐟', lys: [0.9], badRaw: true,
        good: [{ e: '🐟' }, { e: '🐠' }, { e: '🌴' }], bad: [{ e: '🐊' }, { e: '🦂' }], badRate: 0.22 },
      { id: 'kings', kind: 'photo', scene: 'eg_kings', stars: ['🐪', '🦅', '🐈', '🐍', '🦂', '🐫'], lys: [0.07] },
    ],
  },
  india: {
    photo: 'tajmahal',
    sections: [
      { id: 'holi', kind: 'catch', scene: 'in_holi', time: 40, r: [16, 26], icon: '🎨', lys: [0.9], badRaw: true,
        good: [{ e: '🔴' }, { e: '🟡' }, { e: '🟢' }, { e: '🔵' }, { e: '🟣' }, { e: '🟠' }], bad: [{ e: '🌶️' }], badRate: 0.18 },
      { id: 'market', kind: 'memory', scene: 'in_market',
        cards: [{ e: '🌶️', n: 'it_chili' }, { e: '🍛', n: 'it_curry' }, { e: '🥭', n: 'it_mango' }, { e: '🍚', n: 'it_rice' }, { e: '🧄', n: 'it_garlic' }, { e: '🫓', n: 'it_naan' }] },
      { id: 'snake', kind: 'chase', scene: 'in_street', time: 40, r: [12, 20], icon: '🐍', target: '🐍', touch: '🎵', targetSize: 60, lys: [0.85] },
      { id: 'butter', kind: 'catch', scene: 'in_kitchen', time: 40, r: [16, 26], icon: '🍗', lys: [0.9], badRaw: true,
        good: [{ e: '🍗' }, { e: '🍅' }, { e: '🧈' }, { e: '🧅' }, { e: '🍚' }], bad: [{ e: '🥾' }, { e: '🧦' }], badRate: 0.2 },
      { id: 'tajmahal', kind: 'photo', scene: 'in_taj', stars: ['🦚', '🐘', '🐒', '🐅', '🐄', '🦜'], lys: [0.07] },
    ],
  },  // ----- ab hier: China, Indonesien, Australien, Hawaii, Mexiko (Buchseiten 10–14) -----
  china: {
    photo: 'mountains',
    sections: [
      { id: 'wall', kind: 'run', scene: 'cn_wall', length: 13000, speed: 440, pick: '🦇', icon: '🦇', flyer: false, lys: [640], obstEmoji: ['🧱', '🏮', '🪨'] },
      { id: 'bamboo', kind: 'catch', scene: 'cn_bamboo', time: 40, r: [16, 26], icon: '🎋', lys: [0.9], badRaw: true,
        good: [{ e: '🎋' }, { e: '🌿' }, { e: '🍃' }, { e: '🐟' }], bad: [{ e: '🥾' }, { e: '🧦' }], badRate: 0.2 },
      { id: 'beijing', kind: 'memory', scene: 'cn_beijing',
        cards: [{ e: '🍜', n: 'cn_noodles' }, { e: '🍚', n: 'it_rice' }, { e: '🥟', n: 'cn_dumplings' }, { e: '🏮', n: 'cn_lantern' }, { e: '🐉', n: 'cn_dragon' }, { e: '🐼', n: 'cn_panda' }] },
      { id: 'newyear', kind: 'chase', scene: 'cn_newyear', time: 40, r: [40, 55], icon: '🐲', target: '🐲', touch: '🧧', targetSize: 66, lys: [0.85], flee: [4, 7], combo: true },   // kleine Glücksdrachen, Kai bringt jedem einen roten Umschlag
      { id: 'mountains', kind: 'photo', scene: 'cn_mountains', stars: ['🐼', '🐒', '🦇', '🦜', '🦌', '🐿️'], lys: [0.07] },
    ],
  },
  indonesia: {
    photo: 'komodo',
    sections: [
      { id: 'monkeys', kind: 'chase', scene: 'id_monkeys', time: 40, r: [40, 55], icon: '🐒', target: '🐒', touch: '🍌', targetSize: 66, lys: [0.85], flee: [4, 7], combo: true },   // Affenwald Ubud: Affen kommen von den Bäumen, Kai bringt Früchte
      { id: 'bakso', kind: 'catch', scene: 'id_bakso', time: 40, r: [16, 26], icon: '🍜', lys: [0.9], badRaw: true,
        good: [{ e: '🍜' }, { e: '🧆' }, { e: '🥚' }, { e: '🥬' }, { e: '🧅' }], bad: [{ e: '🥾' }, { e: '🧦' }], badRate: 0.2 },
      { id: 'uluwatu', kind: 'run', scene: 'id_uluwatu', length: 13000, speed: 440, pick: '🌺', icon: '🌺', flyer: false, lys: [640], obstEmoji: ['🪨', '🐒', '🪵'] },
      { id: 'rajaampat', kind: 'swim', scene: 'id_reef', length: 12000, speed: 360, pick: '🐚', icon: '🐚', hazards: ['🪼', '🐡'], lys: [700] },
      { id: 'komodo', kind: 'photo', scene: 'id_komodo', stars: ['🦎', '🐒', '🦜', '🐗', '🦌', '🐢'], lys: [0.07] },
    ],
  },
  australia: {
    photo: 'reef',
    sections: [
      { id: 'outback', kind: 'run', scene: 'au_outback', length: 13000, speed: 450, pick: '🪃', icon: '🪃', flyer: false, lys: [640], obstEmoji: ['🪨', '🪵', '🐍'] },
      { id: 'animals', kind: 'memory', scene: 'au_animals',
        cards: [{ e: '🦘', n: 'au_kangaroo' }, { e: '🐨', n: 'au_koala' }, { e: '🦎', n: 'au_lizard' }, { e: '🐍', n: 'it_snake' }, { e: '🦜', n: 'au_cockatoo' }, { e: '🐊', n: 'au_croc' }] },
      { id: 'opera', kind: 'catch', scene: 'au_opera', time: 40, r: [16, 26], icon: '🎻', lys: [0.9], badRaw: true,
        good: [{ e: '🎻' }, { e: '🥁' }, { e: '🎺' }, { e: '🎷' }, { e: '🎸' }], bad: [{ e: '🥾' }, { e: '🧦' }], badRate: 0.2 },
      { id: 'kangaroos', kind: 'chase', scene: 'au_bush', time: 40, r: [40, 55], icon: '🦘', target: '🦘', touch: '+1', targetSize: 74, lys: [0.85], flee: [4, 7], combo: true },
      { id: 'reef', kind: 'photo', scene: 'au_reef', stars: ['🐢', '🐠', '🐙', '🦈', '🐬', '🐡'], lys: [0.07] },
    ],
  },
  hawaii: {
    photo: 'volcano',
    sections: [
      { id: 'surf', kind: 'run', scene: 'hi_surf', length: 13000, speed: 470, pick: '🌺', icon: '🌺', flyer: false, lys: [640], obstEmoji: ['🪨', '🪸', '🐡'], rider: 'kai_surf' },   // Kai surft (Platzhalter: Surfbrett gezeichnet)
      { id: 'aloha', kind: 'memory', scene: 'hi_beach',
        cards: [{ e: '🌺', n: 'hi_hibiscus' }, { e: '🍍', n: 'hi_pineapple' }, { e: '🥥', n: 'hi_coconut' }, { e: '🏄', n: 'hi_surfer' }, { e: '🐢', n: 'hi_turtle' }, { e: '🌋', n: 'hi_volcano' }] },
      { id: 'manta', kind: 'swim', scene: 'hi_snorkel', length: 12000, speed: 360, pick: '🐠', icon: '🐠', hazards: ['🪼'], manta: true, lys: [700] },
      { id: 'fruit', kind: 'catch', scene: 'hi_market', time: 40, r: [16, 26], icon: '🍍', lys: [0.9], badRaw: true,
        good: [{ e: '🍍' }, { e: '🥥' }, { e: '🍌' }, { e: '🥭' }], bad: [{ e: '🥾' }, { e: '🧦' }], badRate: 0.2 },
      { id: 'volcano', kind: 'photo', scene: 'hi_volcano', stars: ['🐢', '🐬', '🐋', '🦀', '🦜', '🐠'], lys: [0.07] },
    ],
  },
  mexico: {
    photo: 'whales',
    sections: [
      { id: 'tulum', kind: 'chase', scene: 'mx_tulum', time: 40, r: [40, 55], icon: '⚽', target: '⚽', touch: '⚽', targetSize: 56, lys: [0.85], flee: [4, 7], combo: true, bike: { sprite: 'crab', emoji: '🦀', size: 80 } },   // Fussball am Strand mit Luna; ein Krebs krabbelt quer über den Strand
      { id: 'guacamole', kind: 'catch', scene: 'mx_kitchen', time: 40, r: [16, 26], icon: '🥑', lys: [0.9], badRaw: true,
        good: [{ e: '🥑' }, { e: '🍅' }, { e: '🧅' }, { e: '🌶️' }, { e: '🍋' }], bad: [{ e: '🥾' }, { e: '🧦' }], badRate: 0.2 },
      { id: 'cenote', kind: 'swim', scene: 'mx_cenote', length: 11000, speed: 330, pick: '💎', icon: '💎', cave: true, goal: 'chest', lys: [700] },   // Tropfsteinhöhle unter Wasser, am Ende der Schatz
      { id: 'muertos', kind: 'memory', scene: 'mx_muertos',
        cards: [{ e: '💀', n: 'mx_catrina' }, { e: '🌼', n: 'mx_marigold' }, { e: '🍞', n: 'mx_pan' }, { e: '🕯️', n: 'mx_candle' }, { e: '🎸', n: 'mx_guitar' }, { e: '🌮', n: 'mx_taco' }] },
      { id: 'whales', kind: 'photo', scene: 'mx_whales', stars: ['🐋', '🐳', '🐬', '🐢', '🦭', '🦈'], lys: [0.07] },
    ],
  },
};
// Welche Länder auf der Reisekarte offen sind (Reihenfolge wie COUNTRY_IDS). Norwegen + alle mit Einstellungen oben.
function countryOpen(id) { return id === 'norway' || !!COUNTRY_DEF[id]; }

// ---------- Länderseite (für alle neuen Länder gleich) ----------
const Country = (function () {
  let cur = null;
  function open(id) {
    cur = id; const i = COUNTRY_IDS.indexOf(id), def = COUNTRY_DEF[id];
    const sc = byId('scrCountry'); sc.style.backgroundImage = `url(assets/bg/${id}_title.jpg), url(assets/bg/${def.pageBg || def.sections[0].scene}.jpg), url(assets/countries/${id}.jpg)`;   // Länderseite: eigenes Titelbild, sonst Hintergrund vom 1. Abschnitt (scharf), sonst kleines Kartenbild
    show('scrCountry');
    byId('cTitle').textContent = t('countries')[i];
    byId('cFacts').textContent = t(id + 'Facts');
    const names = t(id + 'Sections');
    byId('cTiles').innerHTML = def.sections.map((s, n) => {
      const p = (SAVE.progress[id] || {})[s.id] || {};
      const mn = [6, 8, 12].includes(SAVE.memCards) ? SAVE.memCards : 12, mb = p[mn === 12 ? 'best' : 'best' + mn];   // Memory: Rekord für die zuletzt gewählte Kartenzahl
      const sub = s.kind === 'memory' ? (mb !== undefined ? `🔁 ${mb} · 🃏 ${mn}` : '') : p.best !== undefined ? `${t('points')}: ${p.best}` : '';
      return `<button class="tile sect" data-n="${n}"><span class="num">${n + 1}</span>
        ${p.rating ? `<span class="st">${'★'.repeat(p.rating)}</span>` : ''}
        <span class="t">${esc(names[n])}</span><span class="s">${esc(sub)}</span></button>`;
    }).join('') + (def.bonus ? `<button class="tile sect bonust" data-bonus="1"><span class="num">${def.bonus.icon || '⭐'}</span><span class="t">${esc(t(def.bonus.tile))}</span><span class="s">${esc(t('bonus'))}</span></button>` : '') + (typeof SHOPS !== 'undefined' && SHOPS[id] ? `<button class="tile sect shopt" data-shop="1"><span class="num">🛍</span><span class="t">${esc(t('shop'))}</span><span class="s"></span></button>` : '');   // Souvenirladen als letzte Kachel
    byId('cTiles').querySelectorAll('.tile').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.shop) { SFX.click(); Shop.open(id, () => Country.open(id)); return; }
      if (b.dataset.bonus) { SFX.click(); speak(t(def.bonus.tile)); Mini.open(id, def.bonus); return; }
      const n = +b.dataset.n; speak(names[n]); SFX.click(); Mini.open(id, def.sections[n]);
    }));
    applyTexts(sc); refreshWallet();
  }
  return { open, get cur() { return cur; } };
})();
