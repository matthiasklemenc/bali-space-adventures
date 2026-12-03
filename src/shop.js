// ===== Souvenirläden der neuen Länder (zuerst Paris mit Amélie) =====
// Ladenbild steht still; alle Souvenirs sind immer ganz sichtbar (Bild füllt die Breite, oben bleibt ein Streifen für Text).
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

  function resizeCv() {
    const r = cvs.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(r.width * d); cvs.height = Math.round(r.height * d);
    const W = cfg.iw, [a, b] = cfg.view, cw = cvs.width, ch = cvs.height;
    const s = Math.min(ch / 720, cw / (b - a));
    let ox = cw / 2 - (a + b) / 2 * s;
    if (W * s >= cw) ox = Math.min(0, Math.max(cw - W * s, ox)); else ox = (cw - W * s) / 2;
    view = { s, ox, oy: ch - 720 * s };   // unten bündig
  }
  function ready(i) { return i && i.complete && i.naturalWidth; }
  function draw(now) {
    if (!on) return;
    const dt = Math.min(0.05, (now - now0) / 1000); now0 = now;
    if (cvs.width !== Math.round(cvs.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 2))) resizeCv();
    c2.setTransform(1, 0, 0, 1, 0, 0);
    c2.fillStyle = cfg.top; c2.fillRect(0, 0, cvs.width, cvs.height);
    if (ready(bg) && view.oy > 2) {   // Streifen oben: dasselbe Bild gross, unscharf und dunkler (sieht aus wie der Laden, nur weich)
      const k = Math.max(cvs.width / cfg.iw, cvs.height / 720) * 1.15;
      c2.save(); try { c2.filter = 'blur(18px) brightness(0.55)'; } catch (e) {}
      c2.drawImage(bg, (cvs.width - cfg.iw * k) / 2, -40 * k, cfg.iw * k, 720 * k); c2.restore();
      c2.fillStyle = 'rgba(40,22,10,.35)'; c2.fillRect(0, 0, cvs.width, view.oy);
    }
    c2.setTransform(view.s, 0, 0, view.s, view.ox, view.oy);
    if (ready(bg)) c2.drawImage(bg, 0, 0, cfg.iw, 720);
    const sp = IMG[cfg.seller], f = sp && sp.frames[frame(dt)];
    if (f && ready(f.img)) {
      const sc = cfg.mh / sp.frames[0].h, w = f.w * sc, h = f.h * sc;
      c2.drawImage(f.img, cfg.mx - w * f.ax, cfg.mbot - h, w, h);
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
  cvs.addEventListener('pointermove', e => { if (!on || e.pointerType !== 'mouse') return; hover = hit(e); cvs.style.cursor = hover ? 'pointer' : ''; });
  cvs.addEventListener('pointerdown', e => { if (!on || byId('overlay').classList.contains('on')) return; const id = hit(e); if (id) { SFX.click(); buy(id); } });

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
    resizeCv(); now0 = t0 = performance.now();
    play([{ f: WAVE, t: 1.8 }]); say(fmt(t(cfg.hello)));
    cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
  }
  let back = null;
  function close() { on = false; cancelAnimationFrame(raf); stopSpeak(); const b = back; back = null; if (b) b(); else show('scrMap'); }
  byId('shopBack').addEventListener('click', () => { SFX.click(); close(); });
  addEventListener('resize', () => { if (on) resizeCv(); });
  return { open, has: id => !!SHOPS[id] };
})();
