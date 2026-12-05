// ===== Marktplatz bei Marco (für alle Länder gleich) + Souvenirs =====
// Kai verkauft hier seine Sammelsachen und bekommt Münzen. Gekauft wird in den Souvenirläden der Länder.

// Was Marco kauft: per = so viele Stück braucht er, pay = so viele Münzen gibt er dafür
const SELL = [
  { id: 'vcoin', icon: 'vcoin', per: 1, pay: 5 },
  { id: 'fish', icon: 'fish', per: 5, pay: 1 },
  { id: 'crystal', icon: 'crystal', per: 5, pay: 1 },
];
// Souvenirs aus allen Läden. r = Ausschnitt im Ladenbild (bei 720 Bildhöhe), price = Münzen
const SOUVENIRS = {
  houses:   { country: 'norway', price: 5,  r: [1318, 212, 214, 80] },
  reindeer: { country: 'norway', price: 8,  r: [1322, 306, 130, 92] },
  stick:    { country: 'norway', price: 10, r: [1538, 318, 134, 216] },
  troll:    { country: 'norway', price: 12, r: [1040, 243, 160, 175] },
  shield:   { country: 'norway', price: 15, r: [44, 420, 146, 176] },
  helmet:   { country: 'norway', price: 18, r: [72, 52, 206, 268] },
  sweater:  { country: 'norway', price: 20, r: [298, 98, 158, 248] },
  ship:     { country: 'norway', price: 25, r: [628, 188, 292, 216] },
  // Frankreich (Laden in Paris, Bild fr_shop.jpg)
  fr_keychain:  { country: 'france', price: 5,  r: [135, 280, 145, 200] },
  fr_postcard:  { country: 'france', price: 6,  r: [320, 255, 160, 230] },
  fr_lavender:  { country: 'france', price: 8,  r: [470, 85, 250, 150] },
  fr_beret:     { country: 'france', price: 10, r: [520, 270, 165, 155] },
  fr_croissant: { country: 'france', price: 12, r: [1440, 85, 270, 145] },
  fr_shirt:     { country: 'france', price: 15, r: [1458, 235, 214, 230] },
  fr_globe:     { country: 'france', price: 18, r: [1692, 280, 165, 190] },
  fr_tower:     { country: 'france', price: 25, r: [1860, 90, 245, 382] },
  // Schweiz (Laden mit dem Verkäufer in Tracht, Bild ch_shop.jpg)
  ch_choc:      { country: 'switzerland', price: 5,  r: [368, 345, 184, 105] },
  ch_postcard:  { country: 'switzerland', price: 6,  r: [578, 290, 124, 162] },
  ch_bell:      { country: 'switzerland', price: 8,  r: [1578, 70, 94, 205] },
  ch_cheese:    { country: 'switzerland', price: 10, r: [565, 150, 155, 112] },
  ch_cow:       { country: 'switzerland', price: 12, r: [365, 70, 195, 198] },
  ch_knife:     { country: 'switzerland', price: 15, r: [1542, 300, 183, 152] },
  ch_horn:      { country: 'switzerland', price: 18, r: [1760, 298, 225, 157] },
  ch_watch:     { country: 'switzerland', price: 25, r: [1780, 120, 192, 155] },
  // Italien (Laden in Venedig mit Gino, Bild it_shop.jpg)
  it_magnet:    { country: 'italy', price: 5,  r: [125, 410, 155, 145] },
  it_postcard:  { country: 'italy', price: 6,  r: [300, 245, 180, 295] },
  it_hat:       { country: 'italy', price: 8,  r: [510, 100, 250, 185] },
  it_spaghetti: { country: 'italy', price: 10, r: [540, 290, 185, 175] },
  it_mask:      { country: 'italy', price: 12, r: [1475, 65, 250, 210] },
  it_gondola:   { country: 'italy', price: 15, r: [1468, 315, 282, 140] },
  it_glass:     { country: 'italy', price: 18, r: [1930, 95, 140, 190] },
  it_colosseum: { country: 'italy', price: 25, r: [1865, 318, 245, 160] },
};
const SHOP_BG = { norway: ['assets/bg/laden.jpg', 2013], france: ['assets/bg/fr_shop.jpg', 2160], switzerland: ['assets/bg/ch_shop.jpg', 2160], italy: ['assets/bg/it_shop.jpg', 2160] };   // Ladenbild und seine Breite bei 720 Höhe
// Kleines Bild des Souvenirs: Ausschnitt aus dem Ladenbild (SVG, funktioniert auch, wenn das Spiel direkt als Datei geöffnet wird)
function svThumb(id) {
  const sv = SOUVENIRS[id], [src, w] = SHOP_BG[sv.country], [x, y, rw, rh] = sv.r;
  return `<svg class="svth" viewBox="${x} ${y} ${rw} ${rh}" preserveAspectRatio="xMidYMid meet"><image href="${src}" x="0" y="0" width="${w}" height="720"/></svg>`;
}
function coinWord(n) { return t(n === 1 ? 'coin1' : 'coinsN'); }
function fmt(s, o) { return fill(s).replace(/\{(\w+)\}/g, (m, k) => (o && o[k] !== undefined ? o[k] : m)); }

// ---------- Münzstand + Knöpfe oben (Reisekarte, Norwegen) ----------
function refreshWallet() {
  document.querySelectorAll('[data-wallet]').forEach(el => { el.innerHTML = iconImg('coins', 'hico') + ' ' + SAVE.wallet; });
  document.querySelectorAll('img.mk-ico').forEach(el => { el.src = iconSrc('market'); });
  document.querySelectorAll('img.bag-ico').forEach(el => { el.src = iconSrc('bag'); });
  document.querySelectorAll('img.map-ico').forEach(el => { el.src = iconSrc('map'); });
}
function souvenirDialog(onClose) {
  const ids = Object.keys(SOUVENIRS).filter(id => SAVE.souvenirs[id] > 0);
  const list = ids.length ? `<div class="svgrid">${ids.map(id => `<div class="sv">${svThumb(id)}<span class="say">${esc(t('sv_' + id))}</span>${SAVE.souvenirs[id] > 1 ? `<b>× ${SAVE.souvenirs[id]}</b>` : ''}</div>`).join('')}</div>`
    : `<p class="say" style="font-size:18px">${esc(t('noSouvenirs'))}</p>`;
  dialog(`<div class="panel"><div class="speaker">${iconImg('bag', 'hico')} ${esc(t('mySouvenirs'))}</div>${list}</div>
    <div class="row"><button class="big" id="svOk">${esc(t('next'))}</button></div>`);
  if (!ids.length) speak(t('noSouvenirs'));
  byId('svOk').onclick = () => { closeDialog(); if (onClose) onClose(); };
}

const Market = (function () {
  const IW = 2098, IH = 750;                       // Grösse des Marktbildes
  const K = IH / 720;                              // Messungen wurden bei 720 Höhe gemacht
  const MX = 1020 * K, MBOT = 487 * K, MH = 255 * K; // Marco: Mitte, Unterkante (hinter der Theke), Höhe
  const COUNTER = [640 * K, 478 * K, 760 * K, 130 * K];   // Theke wird über Marco neu gezeichnet
  const AWNING = [600 * K, 120 * K, 850 * K, 124 * K];    // Stoffdach vorne ebenso (Hut verschwindet etwas darunter)
  const bg = loadImage('assets/bg/markt.jpg');
  const cvs = byId('mktCv'), c2 = cvs.getContext('2d');
  let on = false, raf = 0, back = null, seq = [], seqT = 0, now0 = 0, parts = [], view = { s: 1, ox: 0, oy: 0 };

  // Marcos Bewegungen: Bildnummern 0–7 (wie im Sprite-Sheet 1–8)
  const IDLE = 0, BREATHE = 1, WAVE = 2, TALK = 3, INSPECT = 4, PAY = 5, HAPPY = 6, THINK = 7;
  function play(list) { seq = list.slice(); seqT = 0; }
  const talk = d => ({ talk: true, t: d || 2.6 });
  function marcoFrame(dt) {
    if (seq.length) { seqT += dt; if (seqT > seq[0].t) { seqT = 0; seq.shift(); } }
    const cur = seq[0], tm = performance.now() / 1000;
    if (!cur) return Math.floor(tm / 1.1) % 2 ? BREATHE : IDLE;
    if (cur.talk) return Math.floor(tm / 0.22) % 3 === 0 ? IDLE : TALK;
    return cur.f;
  }
  function say(key, o) { const txt = fmt(t(key), o); byId('mktText').textContent = txt; byId('mktSpk').dataset.say = txt; speak(txt); }

  function resizeCv() {
    const r = cvs.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(r.width * d); cvs.height = Math.round(r.height * d);
    const s = Math.min(cvs.width / IW, cvs.height / IH);   // ganzes Bild sichtbar (schmaleres Fenster = kleiner, nichts abgeschnitten)
    view = { s, ox: (cvs.width - IW * s) / 2, oy: (cvs.height - IH * s) / 2 };
  }
  function part(img, x, y, w, h) { if (img.complete && img.naturalWidth) c2.drawImage(img, x, y, w, h, x, y, w, h); }
  function draw(now) {
    if (!on) return;
    const dt = Math.min(0.05, (now - now0) / 1000); now0 = now;
    { const r = cvs.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (cvs.width !== Math.round(r.width * d) || cvs.height !== Math.round(r.height * d)) resizeCv(); }
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.fillStyle = '#061430'; c2.fillRect(0, 0, cvs.width, cvs.height);
    c2.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
    if (bg.complete && bg.naturalWidth) c2.drawImage(bg, 0, 0, IW, IH);
    const f = IMG.marco && IMG.marco.frames[marcoFrame(dt)];
    if (f && f.img.complete && f.img.naturalWidth) {
      const sc = MH / IMG.marco.frames[0].h, w = f.w * sc, h = f.h * sc;
      c2.drawImage(f.img, MX - w * f.ax, MBOT - h, w, h);
    }
    if (bg.complete && bg.naturalWidth) { part(bg, ...COUNTER); part(bg, ...AWNING); }
    // Münzen fliegen von der Theke hoch
    const cf = IMG.coin && IMG.coin.frames;
    for (const p of parts) {
      p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const fr = cf && cf[Math.floor(p.t * 12 + p.ph) % cf.length];
      if (fr && fr.img.complete) { c2.globalAlpha = Math.max(0, 1 - p.t / 1.3); c2.drawImage(fr.img, p.x - 24, p.y - 24, 48, 48); c2.globalAlpha = 1; }
    }
    parts = parts.filter(p => p.t < 1.3);
    raf = requestAnimationFrame(draw);
  }
  function burst(n) {
    for (let i = 0; i < Math.min(14, 3 + n); i++) parts.push({ x: MX + (Math.random() - 0.5) * 120, y: 470 * K, vx: (Math.random() - 0.5) * 500, vy: -600 - Math.random() * 450, t: -i * 0.05, ph: i });
  }

  function renderList() {
    refreshWallet();
    byId('mktList').innerHTML = SELL.map(it => {
      const have = SAVE.items[it.id] || 0, can = have >= it.per;
      const rate = `${it.per} × ${iconImg(it.icon, 'hico')} = ${it.pay} × ${iconImg('coins', 'hico')}`;
      const n = Math.floor(have / it.per) * it.pay;
      const rowSay = `${t('item_' + it.id)}. ${t('youHave')}: ${have}. ${t('say_' + it.id)}`;
      const sellSay = can ? fmt(t('sellSayOk'), { n, coins: coinWord(n) }) : fmt(t('sellSayNo'), { per: it.per, m: it.per - have });
      return `<div class="mrow">${spk(rowSay, 'tl')}<img class="mico" src="${iconSrc(it.icon)}" alt="">
        <div class="mtx"><b class="say">${esc(t('item_' + it.id))}</b><span>${esc(t('youHave'))}: ${have}</span><span class="rate">${rate}</span></div>
        <div class="sellw">${spk(sellSay, 'tr')}<button class="big msell ${can ? '' : 'off'}" data-id="${it.id}">${esc(t('sell'))}</button></div></div>`;
    }).join('');
    byId('mktList').querySelectorAll('.msell').forEach(b => b.addEventListener('click', () => sell(b.dataset.id)));
  }
  function sell(id) {
    const it = SELL.find(x => x.id === id), have = SAVE.items[id] || 0;
    if (have < it.per) { SFX.wrong(); play([{ f: THINK, t: 1.4 }, talk(2)]); say('marcoMore', { n: it.per }); return; }
    const batches = Math.floor(have / it.per), pay = batches * it.pay;
    SAVE.items[id] = have - batches * it.per; SAVE.wallet += pay; store();
    play((id === 'vcoin' ? [{ f: INSPECT, t: 1.1 }] : []).concat([{ f: PAY, t: 1.1 }, { f: HAPPY, t: 1.0 }, talk(2.4)]));
    setTimeout(() => { if (!on) return; SFX.cash(); burst(pay); renderList(); }, id === 'vcoin' ? 1200 : 300);
    say(id === 'vcoin' ? 'marcoVcoin' : 'marcoSold', { n: pay, coins: coinWord(pay) });
  }
  function open(onBack) {
    back = onBack || null;
    show('scrMarket'); on = true; resizeCv(); now0 = performance.now(); parts = [];
    renderList(); applyTexts(byId('scrMarket'));
    const any = SELL.some(it => (SAVE.items[it.id] || 0) >= it.per);
    if (any) { play([{ f: WAVE, t: 1.3 }, talk(3)]); say('marcoHello'); }
    else { play([{ f: WAVE, t: 1.1 }, { f: THINK, t: 1.6 }, talk(3)]); say('marcoNothing'); }
    cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
  }
  function close() { on = false; cancelAnimationFrame(raf); stopSpeak(); const b = back; back = null; if (b) b(); else show('scrMap'); }
  byId('mktBack').addEventListener('click', () => { SFX.click(); close(); });
  addEventListener('resize', () => { if (on) resizeCv(); });
  return { open, isOpen: () => on };
})();

// Marktplatz- und Souvenir-Knöpfe auf Reisekarte und Norwegen-Seite
document.querySelectorAll('[data-market]').forEach(b => b.addEventListener('click', () => {
  SFX.click(); const from = document.querySelector('.screen.on'); const id = from ? from.id : 'scrMap';
  Market.open(() => show(id));
}));
document.querySelectorAll('[data-bag]').forEach(b => b.addEventListener('click', () => { SFX.click(); souvenirDialog(); }));
