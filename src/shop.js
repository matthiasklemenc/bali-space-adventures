// ===== Souvenirläden der neuen Länder (zuerst Paris mit Amélie) =====
// Ladenbild füllt den ganzen Bildschirm; ist es breiter, wischt man seitlich (◀ ▶ am Rand).
// Souvenirs antippen -> Kaufen-Fenster. Verkäuferin steht hinter der Theke (die Theke wird über sie neu gezeichnet).
// Masse in Bildpunkten bei 720 Bildhöhe (Bild 2160 x 720).
const SHOPS = {
  france: {
    bg: 'assets/bg/fr_shop.jpg', iw: 2160, view: [110, 2110],   // view = dieser Bereich muss immer sichtbar sein
    seller: 'seller_fr', who: 'sellerFr', hello: 'shopFrHello', merci: 'shopFrMerci',
    mx: 1085, mbot: 655, mh: 520,                 // Verkäuferin: Mitte, Unterkante, Höhe
    counter: [676, 402, 816, 250],                // Theke (wird über die Verkäuferin gezeichnet)
    top: '#4a2c17',                               // Farbe für den Streifen über dem Bild
  },
  switzerland: {
    bg: 'assets/bg/ch_shop.jpg', iw: 2160, view: [330, 2010],
    seller: 'seller_ch', who: 'sellerCh', hello: 'shopChHello', merci: 'shopChMerci',
    mx: 1110, mbot: 650, mh: 520,
    counter: [713, 376, 797, 260],
    top: '#4a2c17',
  },
  italy: {
    bg: 'assets/bg/it_shop.jpg', iw: 2160, view: [110, 2120],
    seller: 'seller_it', who: 'sellerIt', hello: 'shopItHello', merci: 'shopItMerci',
    mx: 1115, mbot: 650, mh: 520,
    counter: [650, 446, 930, 232],
    top: '#4a2c17',
  },
};
const Shop = (function () {
  // Bilder der Verkäuferin (wie im Sprite-Sheet 1–8)
  const IDLE = 0, WAVE = 1, LEFT = 2, RIGHT = 3, CLAP = 4, THUMB = 5, BAG = 6, THINK = 7;
  const cvs = byId('shopCv'), c2 = cvs.getContext('2d');
  let on = false, raf = 0, land = null, cfg = null, bg = null, seq = [], seqT = 0, now0 = 0, t0 = 0, hover = null, view = { s: 1, ox: 0, oy: 0 };
  const imgs = {};
  const items = () => Object.keys(SOUVENIRS).filter(id => SOUVENIRS[id].country === land);

  function play(list) { seq = list.slice(); seqT = 0; }
  function frame(dt) {
    if (seq.length) { seqT += dt; if (seqT > seq[0].t) { seqT = 0; seq.shift(); } }
    return seq[0] ? seq[0].f : IDLE;
  }
  function say(txt) { byId('shopText').textContent = txt; byId('shopSpk').dataset.say = txt; speak(txt); }

  // Bild füllt immer den ganzen Bildschirm (Höhe und Breite). Ist es breiter als der Bildschirm, kann man es seitlich wischen
  // (Maus ziehen / Finger wischen / ◀ ▶ am Rand). cx = welche Stelle des Bildes gerade in der Bildschirmmitte ist.
  let cx = 0, goal = null, drag = null;
  function resizeCv() {
    const r = cvs.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(r.width * d); cvs.height = Math.round(r.height * d);
    place();
  }
  function place() {
    // Der Bereich cfg.view (Theke + alle Souvenirs) ist immer ganz sichtbar: wird das Fenster schmaler, wird das ganze Bild kleiner
    // (Rand oben/unten), statt dass links/rechts etwas verschwindet. Ist Platz übrig, sieht man mehr vom Bild und kann wischen.
    const W = cfg.iw, cw = cvs.width, ch = cvs.height, V = cfg.view || [0, W], s = Math.min(ch / 720, cw / (V[1] - V[0]));
    const half = cw / 2 / s;
    cx = W * s <= cw ? W / 2 : Math.max(half, Math.min(W - half, cx));
    view = { s, ox: cw / 2 - cx * s, oy: (ch - 720 * s) / 2 };   // senkrecht in der Mitte
    const can = W * s > cw + 4;
    byId('shopL').classList.toggle('on', can && cx > half + 4); byId('shopR').classList.toggle('on', can && cx < W - half - 4);
  }
  function step(dir) { const half = cvs.width / 2 / view.s; goal = Math.max(half, Math.min(cfg.iw - half, cx + dir * half * 1.2)); }
  byId('shopL').addEventListener('click', e => { e.stopPropagation(); SFX.click(); step(-1); });
  byId('shopR').addEventListener('click', e => { e.stopPropagation(); SFX.click(); step(1); });
  cvs.addEventListener('wheel', e => { if (!on) return; e.preventDefault(); goal = null; cx += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / view.s * Math.min(devicePixelRatio || 1, 2); place(); }, { passive: false });
  function ready(i) { return i && i.complete && i.naturalWidth; }
  function draw(now) {
    if (!on) return;
    const dt = Math.min(0.05, (now - now0) / 1000); now0 = now;
    { const r = cvs.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (cvs.width !== Math.round(r.width * d) || cvs.height !== Math.round(r.height * d)) resizeCv(); }
    if (goal !== null) { cx += (goal - cx) * Math.min(1, dt * 7); if (Math.abs(goal - cx) < 1) { cx = goal; goal = null; } place(); }
    c2.setTransform(1, 0, 0, 1, 0, 0);
    c2.fillStyle = '#061430'; c2.fillRect(0, 0, cvs.width, cvs.height);
    c2.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
    if (ready(bg)) c2.drawImage(bg, 0, 0, cfg.iw, 720);
    const sp = IMG[cfg.seller], f = sp && sp.frames[frame(dt)];
    if (f && ready(f.img)) {
      const sc = cfg.mh / sp.frames[0].h, w = f.w * sc, h = f.h * sc;
      c2.save(); c2.beginPath(); c2.rect(0, 0, cfg.iw, cfg.counter[1] + 30); c2.clip();   // nur der Teil über der Theke (keine Füsse unter der Theke)
      c2.drawImage(f.img, cfg.mx - w * f.ax, cfg.mbot - h, w, h); c2.restore();
    }
    if (ready(bg)) { const [x, y, w, h] = cfg.counter, k = bg.naturalHeight / 720; c2.drawImage(bg, x * k, y * k, w * k, h * k, x, y, w, h); }
    // Leuchtrahmen: am Anfang kurz um alle Souvenirs (zeigt, dass man sie antippen kann), sonst um das unter der Maus
    const tm = (now - t0) / 1000, pulse = 0.5 + 0.5 * Math.sin(now / 220);
    for (const id of items()) {
      const show = id === hover || tm < 3.5;
      if (!show) continue;
      const [x, y, w, h] = SOUVENIRS[id].r;
      c2.save(); c2.globalAlpha = id === hover ? 0.95 : 0.35 + 0.45 * pulse * Math.max(0, 1 - tm / 3.5);
      c2.strokeStyle = '#ffd34d'; c2.lineWidth = 6; c2.shadowColor = '#ffd34d'; c2.shadowBlur = 18;
      c2.beginPath(); if (c2.roundRect) c2.roundRect(x - 6, y - 6, w + 12, h + 12, 18); else c2.rect(x - 6, y - 6, w + 12, h + 12); c2.stroke(); c2.restore();
    }
    raf = requestAnimationFrame(draw);
  }
  // Bildschirmpunkt -> Souvenir
  function hit(e) {
    const r = cvs.getBoundingClientRect(), d = cvs.width / r.width;
    const x = ((e.clientX - r.left) * d - view.ox) / view.s, y = ((e.clientY - r.top) * d - view.oy) / view.s;
    return items().find(id => { const [a, b, w, h] = SOUVENIRS[id].r; return x > a - 14 && x < a + w + 14 && y > b - 14 && y < b + h + 14; }) || null;
  }
  // Antippen = kaufen, Ziehen/Wischen = Laden seitlich verschieben
  cvs.addEventListener('pointerdown', e => { if (!on || byId('overlay').classList.contains('on')) return; drag = { id: e.pointerId, x0: e.clientX, cx0: cx, moved: false }; goal = null; try { cvs.setPointerCapture(e.pointerId); } catch (er) {} });
  cvs.addEventListener('pointermove', e => {
    if (!on) return;
    if (drag && drag.id === e.pointerId) {
      const dx = e.clientX - drag.x0; if (Math.abs(dx) > 8) drag.moved = true;
      if (drag.moved) { cx = drag.cx0 - dx * (cvs.width / cvs.getBoundingClientRect().width) / view.s; place(); cvs.style.cursor = 'grabbing'; }
      return;
    }
    if (e.pointerType !== 'mouse') return; hover = hit(e); cvs.style.cursor = hover ? 'pointer' : 'grab';
  });
  const up = e => { if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; cvs.style.cursor = ''; if (!d.moved) { const id = hit(e); if (id) { SFX.click(); buy(id); } } };
  cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', () => { drag = null; });

  // Kaufen-Fenster (wie in Oslo)
  function tooExp(price) { return fmt(t('tooExpensive'), { have: SAVE.wallet, hc: coinWord(SAVE.wallet), price, pc: coinWord(price) }); }
  function buy(id) {
    const sv = SOUVENIRS[id], have = SAVE.souvenirs[id] || 0, can = SAVE.wallet >= sv.price, name = t('sv_' + id);
    play([{ f: sv.r[0] + sv.r[2] / 2 < cfg.mx ? LEFT : RIGHT, t: 1.6 }]);
    const buySay = `${name}. ${t('price')}: ${sv.price} ${coinWord(sv.price)}. ${t('youHave')}: ${SAVE.wallet} ${coinWord(SAVE.wallet)}.`;
    dialog(`<div class="panel">${spk(buySay)}<div class="speaker">${esc(t('shop'))}</div><div class="buy">${svThumb(id)}
      <div><p class="say" style="font-size:22px;font-weight:700">${esc(name)}</p>
      <div class="pr">${esc(t('price'))}: ${iconImg('coins', 'hico')} ${sv.price}</div>
      <p style="font-size:16px;margin-top:6px">${esc(t('youHave'))}: ${iconImg('coins', 'hico')} ${SAVE.wallet}${have ? ' · ' + esc(fmt(t('alreadyHave'), { n: have })) : ''}</p>
      <p class="say" id="buyMsg" style="font-size:16px;margin-top:6px"></p></div></div></div>
      <div class="row"><div class="sellw">${spk(can ? fmt(t('buySayOk'), { n: sv.price, coins: coinWord(sv.price) }) : tooExp(sv.price))}<button class="big ${can ? '' : 'off'}" id="bY">${esc(t('buy'))}</button></div><button class="soft" id="bN">${esc(t('noThanks'))}</button></div>`);
    speak(`${name}. ${t('price')}: ${sv.price} ${coinWord(sv.price)}`);
    let bought = false;
    byId('bN').onclick = () => { closeDialog(); refreshWallet(); if (bought) { play([{ f: BAG, t: 1.3 }, { f: CLAP, t: 1.0 }, { f: THUMB, t: 1.2 }]); say(t(cfg.merci)); } };
    byId('bY').onclick = () => {
      if (SAVE.wallet < sv.price) { SFX.wrong(); play([{ f: THINK, t: 2.2 }]); const m = tooExp(sv.price); byId('buyMsg').textContent = m; speak(m); return; }
      SAVE.wallet -= sv.price; SAVE.souvenirs[id] = have + 1; store(); SFX.win(); SFX.cash(); bought = true;
      byId('bY').style.display = 'none'; const sp = byId('bY').parentNode.querySelector('.spk'); if (sp) sp.remove();
      byId('bN').textContent = t('next'); byId('buyMsg').textContent = t('bought'); speak(t('bought'));
    };
  }

  function open(id, onBack) {
    land = id; cfg = SHOPS[id]; back = onBack || null;
    if (!imgs[id]) imgs[id] = loadImage(cfg.bg); bg = imgs[id];
    show('scrShop'); on = true; hover = null; refreshWallet(); applyTexts(byId('scrShop'));
    byId('shopTitle').textContent = t('shop'); byId('shopWho').textContent = t(cfg.who);
    cx = cfg.mx; goal = null; drag = null; resizeCv(); now0 = t0 = performance.now();   // am Anfang steht der Verkäufer in der Mitte
    play([{ f: WAVE, t: 1.8 }]); say(fmt(t(cfg.hello)));
    cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
  }
  let back = null;
  function close() { on = false; cancelAnimationFrame(raf); stopSpeak(); const b = back; back = null; if (b) b(); else show('scrMap'); }
  byId('shopBack').addEventListener('click', () => { SFX.click(); close(); });
  addEventListener('resize', () => { if (on) resizeCv(); });
  return { open, has: id => !!SHOPS[id] };
})();
