// ===== Hintergründe und Platzhalter-Figuren für die neuen Länder =====
// Jeder Hintergrund hat einen Namen (z. B. "fr_paris"). Liegt ein Bild docs/assets/bg/<name>.jpg vor, wird das Bild benutzt
// (abwechselnd normal/gespiegelt aneinandergehängt, damit keine Naht entsteht). Fehlt es, wird ein einfacher Platzhalter gezeichnet.
// Figuren genauso: gibt es ein Sprite (tools/sprites.json, z. B. "pigeon"), wird es benutzt, sonst ein gezeichneter Platzhalter.
const BG_IMG = {};
const WATER_SCENES = ['id_reef', 'hi_snorkel', 'mx_cenote', 'au_reef'];   // Unterwasser-Platzhalter (bis das Bild da ist)
const BG_FOCUS = { it_sanmarco: 0.4 };   // stehende Bilder: welche Stelle (0 = links, 1 = rechts) in der Bildschirmmitte steht – sonst 0.5
let SCENE_TITLE = '';   // Name des Abschnitts (für den Platzhalter-Hinweis unten links)
function bgImage(name) {
  if (!(name in BG_IMG)) { const i = new Image(); i.onerror = () => { i.bad = true; }; i.src = 'assets/bg/' + name + '.jpg'; BG_IMG[name] = i; }
  const i = BG_IMG[name]; return i.complete && !i.bad && i.naturalWidth ? i : null;
}
// Bewegte Dinge auf echten Hintergrundbildern (Stellen in Bruchteilen des Bildes: 0 = links/oben, 1 = rechts/unten)
const BG_FX = { fr_bakery: [{ fire: true, x: 0.525, y: 0.565, w: 0.085, h: 0.17, clip: [0.478, 0.36, 0.572, 0.575] }] };
function drawFire(fx, x0, sc, tw, now) {   // flackerndes Feuer: Flammenzungen + Glut + Funken, über das gemalte Feuer gelegt
  const t = now / 1000, cx = x0 + fx.x * tw, by = fx.y * VH, W = fx.w * tw, H = fx.h * VH;
  ctx.save();
  if (fx.clip) { const [l, tp, r, b] = fx.clip; const L = x0 + l * tw, R = x0 + r * tw, T = tp * VH, B = b * VH, rx = (R - L) / 2;
    ctx.beginPath(); ctx.moveTo(L, B); ctx.lineTo(L, T + rx * 0.9); ctx.ellipse(L + rx, T + rx * 0.9, rx, rx * 0.9, 0, Math.PI, 0); ctx.lineTo(R, B); ctx.closePath(); ctx.clip(); }
  ctx.globalCompositeOperation = 'lighter';
  const glow = 0.5 + 0.25 * Math.sin(t * 7.3) + 0.15 * Math.sin(t * 13.1);   // Glut pulsiert
  let g = ctx.createRadialGradient(cx, by, 4, cx, by - H * 0.3, W * 0.9); g.addColorStop(0, `rgba(255,170,60,${0.35 * glow})`); g.addColorStop(1, 'rgba(255,90,20,0)');
  ctx.fillStyle = g; ctx.fillRect(cx - W, by - H * 1.3, W * 2, H * 1.5);
  for (let i = 0; i < 9; i++) {   // Flammenzungen
    const p = i / 8 - 0.5, fx0 = cx + p * W * 1.4 + Math.sin(t * 3 + i * 2.1) * W * 0.05;
    const h = H * (0.55 + 0.45 * (1 - Math.abs(p) * 1.4)) * (0.75 + 0.25 * Math.sin(t * (6 + i % 3) + i * 1.7) + 0.12 * Math.sin(t * 17 + i));
    const sw = Math.sin(t * 5 + i * 1.3) * W * 0.06, w = W * 0.16;
    const lg = ctx.createLinearGradient(0, by, 0, by - h); lg.addColorStop(0, 'rgba(255,220,120,.38)'); lg.addColorStop(0.5, 'rgba(255,140,30,.28)'); lg.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(fx0 - w, by);
    ctx.quadraticCurveTo(fx0 - w * 1.1, by - h * 0.45, fx0 + sw, by - h); ctx.quadraticCurveTo(fx0 + w * 1.1, by - h * 0.45, fx0 + w, by); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 7; i++) {   // Funken steigen auf
    const ph = (t * (0.6 + (i % 3) * 0.2) + i * 0.37) % 1, sx = cx + Math.sin(i * 12.9) * W * 0.5 + Math.sin(t * 2 + i) * 6, sy = by - ph * H * 1.15;
    ctx.fillStyle = `rgba(255,${190 + (i % 3) * 20},90,${(1 - ph) * 0.9})`; ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function drawBgImage(img, camX, par, mitte, name, now) {   // mitte = Bild steht still (Zahl 0..1 = diese Stelle des Bildes in die Bildschirmmitte, Wahrzeichen immer sichtbar)
  const sc = VH / img.naturalHeight, tw = img.naturalWidth * sc;
  const off = mitte ? (tw > VW ? Math.max(0, Math.min(tw - VW, tw * mitte - VW / 2)) : (tw - VW) / 2) : camX * par;
  let n = Math.floor(off / tw);
  for (let x = n * tw - off; x < VW; x += tw, n++) {
    if (n % 2) { ctx.save(); ctx.translate(Math.floor(x) + Math.ceil(tw), 0); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, Math.ceil(tw) + 1, VH); ctx.restore(); }
    else ctx.drawImage(img, Math.floor(x), 0, Math.ceil(tw) + 1, VH);
    if (!(n % 2) && BG_FX[name]) for (const fx of BG_FX[name]) if (fx.fire) drawFire(fx, Math.floor(x), sc, tw, now || performance.now());
  }
}
// Hintergrund zeichnen: camX = Kamera (für seitliches Scrollen), par = wie schnell der Hintergrund mitläuft
function drawScene(name, camX, now, par) {
  const img = bgImage(name);
  if (img) { drawBgImage(img, camX || 0, par === undefined ? 0.4 : par, !camX && par === undefined ? (BG_FOCUS[name] || 0.5) : 0, name, now); return; }
  (SCENE[name] || (WATER_SCENES.includes(name) ? SCENE._water : SCENE._generic))(camX || 0, now, name);
}
function emoji(ch, x, y, size, rot, alpha) {   // Emoji als Platzhalter-Figur (unten in der Mitte = x/y)
  ctx.save(); if (alpha !== undefined) ctx.globalAlpha = alpha;
  ctx.translate(x, y - size / 2); if (rot) ctx.rotate(rot);
  ctx.fillStyle = '#000';   // sonst übernimmt das Emoji die Durchsichtigkeit der letzten Farbe
  ctx.font = `${size}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, 0, size * 0.06);
  ctx.restore();
}
function sky(top, bottom, h) { const g = ctx.createLinearGradient(0, 0, 0, h || VH); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, h || VH); }
function clouds(camX, par, y, color) {
  ctx.fillStyle = color || 'rgba(255,255,255,.85)';
  for (let i = -1; i < VW / 330 + 2; i++) {
    const wx = Math.floor((camX * par) / 330) + i, x = wx * 330 - camX * par + (Math.sin(wx * 7.3) * 80), yy = y + Math.sin(wx * 3.1) * 30;
    ctx.beginPath(); ctx.ellipse(x, yy, 70, 24, 0, 0, 7); ctx.ellipse(x + 40, yy - 14, 46, 26, 0, 0, 7); ctx.ellipse(x - 38, yy - 6, 38, 20, 0, 0, 7); ctx.fill();
  }
}
function hills(camX, par, base, amp, color, seed) {   // sanfte Hügel, endlos
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, VH);
  for (let x = 0; x <= VW + 20; x += 20) { const w = (x + camX * par) / 260 + (seed || 0); ctx.lineTo(x, base - Math.sin(w) * amp - Math.sin(w * 2.3 + 1) * amp * 0.4); }
  ctx.lineTo(VW, VH); ctx.closePath(); ctx.fill();
}
function label(text) {   // kleiner Hinweis unten links: hier fehlt noch das echte Bild
  ctx.save(); ctx.font = '600 15px Fredoka, sans-serif'; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.textAlign = 'left';
  ctx.fillText('Platzhalter: ' + text, 14, VH - 12); ctx.restore();
}
function eiffel(x, base, h, color) {   // Eiffelturm aus Linien
  const w = h * 0.36; ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(2, h / 90); ctx.lineJoin = 'round';
  const lvl = [0, 0.3, 0.55, 0.9];
  const half = f => w / 2 * Math.pow(1 - f, 1.9) + h * 0.012;
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.quadraticCurveTo(x - half(0.3) * 1.1, base - h * 0.25, x - half(0.55), base - h * 0.55); ctx.lineTo(x - half(0.9), base - h * 0.92); ctx.lineTo(x, base - h);
  ctx.lineTo(x + half(0.9), base - h * 0.92); ctx.lineTo(x + half(0.55), base - h * 0.55); ctx.quadraticCurveTo(x + half(0.3) * 1.1, base - h * 0.25, x + w / 2, base); ctx.stroke();
  for (const f of lvl.slice(1, 3)) { ctx.fillRect(x - half(f) - 6, base - h * f - 6, (half(f) + 6) * 2, 10); }
  ctx.beginPath(); ctx.arc(x, base - h * 0.02, w * 0.22, Math.PI, 0); ctx.stroke();   // Bogen unten
  for (let f = 0.04; f < 0.88; f += 0.05) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(x - half(f), base - h * f); ctx.lineTo(x + half(f + 0.05), base - h * (f + 0.05)); ctx.moveTo(x + half(f), base - h * f); ctx.lineTo(x - half(f + 0.05), base - h * (f + 0.05)); ctx.stroke(); }
  ctx.restore();
}
const SCENE = {
  // Paris: Platz vor dem Eiffelturm
  fr_paris(camX, now) {
    sky('#7ec8f5', '#d8efff', 560); clouds(camX, 0.1, 110);
    ctx.fillStyle = '#b9c9d8'; for (let i = 0; i < 14; i++) { const x = i * 100 - 20, h = 120 + (i * 37 % 90); ctx.fillRect(x, 520 - h, 86, h); }
    eiffel(VW * 0.5, 560, 470, '#6b4f3a');
    ctx.fillStyle = '#5f9e4f'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(i * 160 + 40, 540, 70, 44, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e4d2b0'; ctx.fillRect(0, 560, VW, VH - 560);
    ctx.fillStyle = 'rgba(160,130,90,.25)'; for (let x = 0; x < VW; x += 90) ctx.fillRect(x, 560, 2, VH - 560);
    label('Paris – Eiffelturm');
  },
  // Bäckerei innen
  fr_bakery(camX, now) {
    sky('#f6e2c4', '#f0d0a8');
    ctx.fillStyle = '#e8c79c'; for (let y = 0; y < 440; y += 40) for (let x = (y / 40 % 2) * 30; x < VW; x += 60) ctx.fillRect(x, y, 56, 36);
    ctx.fillStyle = '#9b5a34'; ctx.fillRect(0, 170, VW, 16); ctx.fillRect(0, 300, VW, 16);
    for (let x = 40; x < VW; x += 120) { emoji(['🥖', '🥐', '🍞', '🥨'][(x / 120 | 0) % 4], x, 168, 46); emoji(['🥐', '🍞', '🥖', '🧁'][(x / 120 | 0) % 4], x + 50, 298, 44); }
    ctx.fillStyle = '#7a3e22'; ctx.fillRect(0, 560, VW, VH - 560); ctx.fillStyle = '#a65a32'; ctx.fillRect(0, 560, VW, 14);
    const ox = VW / 2; ctx.fillStyle = '#6e6e6e'; ctx.beginPath(); ctx.roundRect(ox - 160, 330, 320, 230, 30); ctx.fill();
    ctx.fillStyle = '#2b1a12'; ctx.beginPath(); ctx.ellipse(ox, 470, 110, 70, 0, Math.PI, 0); ctx.fill();
    const glow = 0.6 + 0.4 * Math.sin(now / 300); ctx.fillStyle = `rgba(255,${120 + 60 * glow | 0},40,${0.7})`; ctx.beginPath(); ctx.ellipse(ox, 470, 80, 40, 0, Math.PI, 0); ctx.fill();
    label('Bäckerei in Paris');
  },
  // Valensole: Lavendelfelder (scrollt)
  fr_lavender(camX, now) {
    sky('#5aa9f0', '#cfe9ff', 420); clouds(camX, 0.08, 90);
    hills(camX, 0.12, 330, 40, '#8fa7d6', 1); hills(camX, 0.22, 380, 30, '#7fb36a', 4);
    ctx.fillStyle = '#e8d36a'; ctx.fillRect(0, 395, VW, 40);
    for (let r = 0; r < 9; r++) {   // Lavendelreihen von hinten nach vorne
      const y = 430 + r * r * 4.2 + r * 10, th = 8 + r * 4, par = 0.35 + r * 0.09;
      ctx.fillStyle = r % 2 ? '#7b4fb8' : '#9466d1'; ctx.fillRect(0, y, VW, th + 10);
      ctx.fillStyle = '#5d8f45'; ctx.fillRect(0, y + th + 6, VW, 4);
      ctx.fillStyle = 'rgba(200,170,255,.5)'; const st = 26 + r * 8, o = (camX * par) % st;
      for (let x = -o; x < VW; x += st) { ctx.beginPath(); ctx.ellipse(x, y + 4, st * 0.3, th * 0.45, 0, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = '#c8a77a'; ctx.fillRect(0, 640, VW, 80);
    label('Lavendelfelder von Valensole');
  },
  // Côte d'Azur: Hafen mit Meer
  fr_riviera(camX, now) {
    sky('#3ea0f0', '#bfe6ff', 380); clouds(camX, 0.1, 80);
    ctx.fillStyle = '#9bb7cf'; ctx.beginPath(); ctx.moveTo(0, 330); for (let x = 0; x <= VW; x += 40) ctx.lineTo(x, 300 - Math.sin(x / 140) * 40 - Math.sin(x / 61) * 12); ctx.lineTo(VW, 380); ctx.lineTo(0, 380); ctx.fill();
    const cols = ['#f4c48a', '#f19b7a', '#f7e0a0', '#e9b4c0', '#f6d39a'];
    for (let i = 0; i < 16; i++) { const x = i * 84, h = 90 + (i * 53 % 60); ctx.fillStyle = cols[i % 5]; ctx.fillRect(x, 380 - h, 80, h); ctx.fillStyle = '#c2573b'; ctx.fillRect(x - 3, 380 - h - 10, 86, 12); ctx.fillStyle = 'rgba(60,90,120,.55)'; for (let w = 0; w < 3; w++) ctx.fillRect(x + 10 + w * 24, 380 - h + 20, 12, 18); }
    const g = ctx.createLinearGradient(0, 380, 0, VH); g.addColorStop(0, '#1f8fd6'); g.addColorStop(1, '#0d5c9e'); ctx.fillStyle = g; ctx.fillRect(0, 380, VW, VH - 380);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; for (let y = 410; y < VH; y += 38) { ctx.beginPath(); for (let x = 0; x <= VW; x += 30) ctx.lineTo(x, y + Math.sin(x / 50 + now / 600 + y) * 4); ctx.stroke(); }
    emoji('⛵', VW * 0.18, 470 + Math.sin(now / 800) * 4, 90); emoji('🚤', VW * 0.8, 520 + Math.sin(now / 700) * 4, 80);
    label("Côte d'Azur");
  },
  // Cannes: roter Teppich vor dem Festivalpalast
  fr_cannes(camX, now) {
    sky('#1c2a5a', '#5b4a8a', 420);
    for (let i = 0; i < 40; i++) { const x = (i * 137) % VW, y = (i * 59) % 300; ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(now / 400 + i)})`; ctx.fillRect(x, y, 3, 3); }
    ctx.fillStyle = '#f1ece2'; ctx.fillRect(VW * 0.15, 150, VW * 0.7, 300); ctx.fillStyle = '#d9d0bd'; for (let i = 0; i < 8; i++) ctx.fillRect(VW * 0.18 + i * VW * 0.085, 200, 20, 250);
    ctx.fillStyle = '#123'; ctx.fillRect(VW * 0.3, 165, VW * 0.4, 30); ctx.fillStyle = '#ffd34d'; ctx.font = '700 24px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★ FESTIVAL ★', VW / 2, 188);
    ctx.fillStyle = '#c0182a'; ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(VW, 560); ctx.lineTo(VW, 650); ctx.lineTo(0, 650); ctx.fill();
    ctx.fillStyle = '#e0283b'; ctx.fillRect(0, 560, VW, 8);
    ctx.fillStyle = '#c9a23a'; for (let x = 20; x < VW; x += 110) { ctx.fillRect(x, 470, 8, 90); } ctx.strokeStyle = '#8b1a1a'; ctx.lineWidth = 6; ctx.beginPath(); for (let x = 24; x < VW; x += 110) { ctx.moveTo(x, 490); ctx.quadraticCurveTo(x + 55, 520, x + 110, 490); } ctx.stroke();
    for (let i = 0; i < 14; i++) { const x = i * 96 + 30, y = 470 + (i % 2) * 8; ctx.fillStyle = ['#ffcc99', '#d9a066', '#8d5524', '#f1c27d'][i % 4]; ctx.beginPath(); ctx.arc(x, y - 30, 22, 0, 7); ctx.fill(); ctx.fillStyle = ['#345', '#634', '#264', '#446'][i % 4]; ctx.fillRect(x - 26, y - 10, 52, 60);
      if (Math.sin(now / 170 + i * 1.7) > 0.96) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x + 18, y - 40, 16, 0, 7); ctx.fill(); } }
    ctx.fillStyle = '#2a2335'; ctx.fillRect(0, 650, VW, VH - 650);
    label('Filmfestival Cannes');
  },
  // Unter Wasser (Platzhalter für die Tauch-Abschnitte): Wasseroberfläche oben, Lichtstrahlen, Sand und Korallen unten
  _water(camX, now, name) {
    const cave = name === 'mx_cenote', top = cave ? '#0e4f57' : '#39b6e6', bot = cave ? '#03161c' : '#0a4f8c';
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    if (cave) { ctx.fillStyle = '#2b2119'; ctx.beginPath(); ctx.moveTo(0, 0); for (let x = 0; x <= VW + 40; x += 40) ctx.lineTo(x, 70 + Math.sin((x + camX * 0.3) / 70) * 25 + Math.sin((x + camX * 0.3) / 23) * 10); ctx.lineTo(VW, 0); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, 126, VW, 4); ctx.fillStyle = '#9ad9f5'; ctx.fillRect(0, 0, VW, 126); }
    ctx.save(); ctx.globalAlpha = cave ? 0.18 : 0.12; ctx.fillStyle = '#fff';   // Lichtstrahlen
    for (let i = 0; i < 6; i++) { const x = ((i * 260 - camX * 0.15) % (VW + 300) + VW + 300) % (VW + 300) - 150, w = 40 + (i % 3) * 25; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w + 160, VH); ctx.lineTo(x + 100, VH); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = cave ? '#3a3126' : '#e8d29a'; ctx.beginPath(); ctx.moveTo(0, VH); for (let x = 0; x <= VW + 40; x += 40) ctx.lineTo(x, 650 + Math.sin((x + camX * 0.5) / 90) * 12); ctx.lineTo(VW, VH); ctx.fill();
    if (!cave) { const C = ['🪸', '🌿', '🪸', '🐚']; for (let i = -1; i < VW / 180 + 2; i++) { const wx = Math.floor(camX * 0.5 / 180) + i; emoji(C[((wx % 4) + 4) % 4], wx * 180 - camX * 0.5 + 40, 680, 70 + (wx % 3) * 14); } }
    label(SCENE_TITLE || name);
  },
  // Allgemeiner Platzhalter (Farben je nach Land)
  _generic(camX, now, name) {
    const P = SCENE_PAL[name] || ['#7ec8f5', '#d8efff', '#8fbf6a', '#c9b37e', ''];
    sky(P[0], P[1], 520); clouds(camX, 0.1, 110);
    hills(camX, 0.15, 420, 50, P[2], 2); hills(camX, 0.3, 500, 30, shade(P[2], -20), 5);
    ctx.fillStyle = P[3]; ctx.fillRect(0, 560, VW, VH - 560);
    if (P[4]) { const s = 230; for (let i = -1; i < 3; i++) { const x = ((i * 700 - camX * 0.2) % 2100 + 2100) % 2100 - 300; emoji(P[4], x, 520, s); } }
    label(SCENE_TITLE || name);
  },
};
const SCENE_PAL = {
  ch_bern: ['#9fd4ff', '#e6f5ff', '#6fae5a', '#c7b08a', '🏰'], ch_hike: ['#79c0f7', '#dff1ff', '#5f9e4f', '#8fbf6a', '🏔️'],
  ch_snow: ['#a9cdf0', '#eef6ff', '#ffffff', '#f4f8ff', '🏔️'], ch_fondue: ['#6b3d24', '#a5673e', '#5a2f1a', '#7a4a2c', '🫕'],
  ch_matterhorn: ['#5fb0f5', '#d9efff', '#7fb36a', '#8fc46e', '🏔️'],
  it_venice: ['#7cc4f5', '#e5f4ff', '#e7b57d', '#d9c6a0', '🛶'], it_sanmarco: ['#8fcdf7', '#eef8ff', '#e5c79a', '#e8dcc2', '⛪'],
  it_pizza: ['#f3d7a8', '#e9bd82', '#a0522d', '#8b4513', '🍕'], it_rome: ['#7fc4f2', '#e6f3ff', '#d8a868', '#cfae7f', '🏛️'],
  it_etna: ['#79b8ee', '#ffd9b0', '#7a8a5a', '#9aa86c', '🌋'],
  eg_desert: ['#f8c06a', '#ffe6b5', '#e2a856', '#f0cb84', '🐪'], eg_pyramid: ['#4a3420', '#7a5a34', '#6b4a28', '#5a3e22', '🏺'],
  eg_sphinx: ['#f9c36d', '#ffe8bd', '#e5ae5c', '#efcb85', '🦁'], eg_nile: ['#7cc3f0', '#e6f5ff', '#7ab35a', '#2b82c4', '⛵'],
  eg_kings: ['#f5b25a', '#ffe1ad', '#c98a45', '#e7bf7d', '⛰️'],
  in_holi: ['#ffd1e8', '#fff4c2', '#f08ac0', '#f5c06a', '🎉'], in_market: ['#f6b26b', '#ffe0b0', '#d9534f', '#c9905a', '🏮'],
  in_street: ['#f4c27a', '#ffe7c0', '#c9824a', '#d9a86c', '🧺'], in_kitchen: ['#f3c58e', '#ffe2b8', '#b5652f', '#8a4b22', '🍛'],
  in_taj: ['#8fcff7', '#eaf7ff', '#5f9e4f', '#e9e2d0', '🕌'],
  cn_wall: ['#8cc8f2', '#e9f5ff', '#6f9e5a', '#a89a86', '🏮'], cn_bamboo: ['#a9dca0', '#e9f7e4', '#4f8f45', '#7aa65a', '🎋'],
  cn_beijing: ['#f2b8a0', '#ffe9d9', '#c0392b', '#d9b48a', '🏮'], cn_newyear: ['#5a1a2a', '#b23a3a', '#7a1f1f', '#b0402e', '🏮'],
  cn_mountains: ['#9fd0f0', '#f0f8ff', '#5e8f5a', '#7fa86c', '⛰️'],
  id_monkeys: ['#7fbf7a', '#d6efc9', '#3f7f3a', '#6b8f4a', '🐒'], id_bakso: ['#f3c58e', '#ffe6c2', '#b5652f', '#8a4b22', '🍜'],
  id_uluwatu: ['#6fbff2', '#e2f4ff', '#8a7a5a', '#c9b38a', '🛕'], id_komodo: ['#8fd0f0', '#eef8ff', '#7a9a5a', '#d8c08a', '🦎'],
  au_outback: ['#f2a65a', '#ffe0b0', '#c9652f', '#d9864a', '🪨'], au_animals: ['#7fc6f0', '#e6f5ff', '#6fa85a', '#9ac27a', '🦘'],
  au_opera: ['#1c2a5a', '#3d5a9a', '#2a3a6a', '#2b3550', '🎶'], au_bush: ['#8fcff0', '#eef8ff', '#8aa85a', '#c9a86a', '🌳'],
  hi_surf: ['#5fc4f5', '#e2f6ff', '#3fa0d0', '#1f8fd6', '🌊'], hi_beach: ['#6ec8f5', '#e6f7ff', '#4fa85a', '#f2dfa8', '🌺'],
  hi_market: ['#8fd4f0', '#f0faff', '#5fa85a', '#e9d39a', '🍍'], hi_volcano: ['#f59a5a', '#ffd9b0', '#5a4a4a', '#3a3a3a', '🌋'],
  mx_tulum: ['#5fc8f5', '#e6f8ff', '#a8c87a', '#f2dfb0', '🏝️'], mx_kitchen: ['#f5c58e', '#ffe6c2', '#c0612f', '#8a4b22', '🥑'],
  mx_muertos: ['#3a1f5a', '#a04a8a', '#7a3a2a', '#5a3a2a', '💀'], mx_whales: ['#6fc0f2', '#e6f6ff', '#2f88c9', '#1f6fae', '🐋'],
};   // Farben + Wahrzeichen für den allgemeinen Platzhalter: [Himmel oben, Himmel unten, Hügel, Boden, Emoji]
function shade(hex, d) { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, v + d)); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => c(v).toString(16).padStart(2, '0')).join(''); }

// ---------- Platzhalter-Figuren ----------
// Taube (Paris): face = 1 schaut nach rechts, flap = Flügelschlag (0..1), peck = Kopf unten (0..1)
function drawPigeon(x, y, s, face, flying, flap, peck, step, kind) {   // step = Gehzeit (für den Gehzyklus, 0 = steht), kind = Sprite-Name (Paris 'pigeon', Venedig 'pigeon_it')
  const P = kind || 'pigeon', a = IMG[P];
  if (a) {
    if (!flying && peck && IMG[P + '_peck']) { drawSprite(IMG[P + '_peck'].frames[0], x, y, face < 0, 1, s); return; }
    if (!flying && step && IMG[P + '_walk']) { const W = IMG[P + '_walk'].frames; drawSprite(W[Math.floor(step * 7) % W.length], x, y, face < 0, 1, s); return; }
    const fr = a.frames[flying ? 1 + Math.floor(flap * 3) % (a.frames.length - 1) : 0]; drawSprite(fr, x, y, face < 0, 1, s * 70 / fr.h); return;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(face * s, s);
  ctx.fillStyle = 'rgba(0,0,0,.15)'; if (!flying) { ctx.beginPath(); ctx.ellipse(0, 0, 22, 5, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#c96'; ctx.fillRect(-4, -12, 3, 12); ctx.fillRect(4, -12, 3, 12);
  ctx.fillStyle = '#8b93a6'; ctx.beginPath(); ctx.ellipse(0, -26, 24, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#6f7891'; ctx.beginPath(); ctx.moveTo(-18, -30); ctx.lineTo(-38, -24); ctx.lineTo(-20, -18); ctx.fill();
  const hy = -42 + peck * 22, hx = 18 + peck * 6;
  ctx.fillStyle = '#5f8f8a'; ctx.beginPath(); ctx.ellipse(12 + peck * 4, -34 + peck * 10, 9, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7d869d'; ctx.beginPath(); ctx.arc(hx, hy, 10, 0, 7); ctx.fill();
  ctx.fillStyle = '#f0b04a'; ctx.beginPath(); ctx.moveTo(hx + 8, hy - 2); ctx.lineTo(hx + 17, hy + 1); ctx.lineTo(hx + 8, hy + 3); ctx.fill();
  ctx.fillStyle = '#f60'; ctx.beginPath(); ctx.arc(hx + 3, hy - 3, 2.6, 0, 7); ctx.fill();
  if (flying) { const w = Math.sin(flap * Math.PI * 2) * 26; ctx.fillStyle = '#a3abbe'; ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(-22, -30 - 26 - w); ctx.lineTo(10, -32); ctx.fill(); }
  else { ctx.fillStyle = '#a3abbe'; ctx.beginPath(); ctx.ellipse(-2, -26, 14, 8, 0.2, 0, 7); ctx.fill(); }
  ctx.restore();
}
// Biene (Valensole)
function drawBee(x, y, s, now) {
  if (IMG.bee) { drawSprite(IMG.bee.frames[Math.floor(now / 60) % IMG.bee.frames.length], x, y + 30 * s, false, 1, s); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const w = Math.sin(now / 30) * 0.5 + 0.5; ctx.fillStyle = 'rgba(220,240,255,.8)';
  ctx.beginPath(); ctx.ellipse(-4, -18 - w * 6, 10, 16, -0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, -18 - w * 6, 10, 16, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#f5c518'; ctx.beginPath(); ctx.ellipse(0, 0, 24, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.fillRect(-10, -15, 6, 30); ctx.fillRect(4, -15, 6, 30);
  ctx.beginPath(); ctx.arc(-24, 0, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-27, -3, 3, 0, 7); ctx.fill();
  ctx.restore();
}
// Sammelsache beim Laufen: "lavender" = gezeichneter Lavendelstrauss, sonst ein Emoji
function drawPick(kind, x, y) {
  if (IMG[kind]) { drawSprite(IMG[kind].frames[0], x, y + 24, false, 1, 50 / IMG[kind].frames[0].h); return; }
  if (kind !== 'lavender') { emoji(kind || '⭐', x, y + 22, 44); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(1.6, 1.6); ctx.translate(-x, -y - 8); ctx.strokeStyle = '#4f8a3a'; ctx.lineWidth = 3;
  for (const a of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.lineTo(x + Math.sin(a) * 34, y - 18); ctx.stroke(); }
  for (const a of [-0.25, 0, 0.25]) for (let i = 0; i < 6; i++) { const t = i / 6, px = x + Math.sin(a) * (34 * (0.45 + t * 0.6)), py = y + 22 - 34 * (0.45 + t * 0.6) - 2;
    ctx.fillStyle = i % 2 ? '#8e5bd6' : '#a678ea'; ctx.beginPath(); ctx.ellipse(px, py, 4.5, 6, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#e9d2ff'; ctx.fillRect(x - 6, y + 10, 12, 6); ctx.restore();
}
