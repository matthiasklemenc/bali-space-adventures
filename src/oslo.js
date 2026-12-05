// ===== Norwegen – Oslo: Landung, Wikinger-Museum (4 Ausstellungsstücke, 3 versteckte Wikinger-Goldmünzen, Quiz), Souvenirladen =====
// Links ◀ ▶ laufen, rechts = ansehen / hineingehen / aufheben / kaufen. Man kann auch direkt auf Dinge tippen: Kai läuft hin.
const Oslo = (function () {
  const WALK = 330, VCID = 'norway.oslo.', VCOINS = 3;
  const EXHIBITS = ['ship', 'helmet', 'shield', 'rune'];
  // Alle Masse bei 720 Bildhöhe (Bilder sind 2097 × 750 → 2013 × 720)
  const SCENES = {
    outside: { bg: loadImage('assets/bg/oslo_aussen.jpg'), ground: 652, kai: 1, sky: '#8fd0ff' },
    museum: { bg: loadImage('assets/bg/museum.jpg'), ground: 686, kai: 1.05, sky: '#2a1c12' },
    shop: { bg: loadImage('assets/bg/laden.jpg'), ground: 690, kai: 1.05, sky: '#2a1c12' },
  };
  const SHIP_X = 1130;
  const EXIT_SIGN = [8, 262, 176, 62];
  const SHIP_POLY = [[1048, 338], [1190, 305], [1268, 250], [1292, 190], [1300, 112], [1375, 112], [1372, 210], [1345, 320], [1290, 420], [1232, 470], [1048, 472]];
  function bbox(P) { const xs = P.map(p => p[0]), ys = P.map(p => p[1]); const x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]; }
  function inPoly(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  const MUSEUM_COINS = [[386, 512], [1140, 520], [1650, 462]];   // versteckte Wikinger-Goldmünzen
  let S = null, running = false, paused = false, last = 0, raf = 0, nearId = null;
  const LYS_HOOK = { pause: () => { paused = true; releaseAll(); }, resume: () => { paused = false; last = performance.now(); } };   // Lys hält das Spiel an, solange sie offen ist
  const LYS_SHOP = [480, 176, 80];   // Lys im Laden neben den Pullovern: x, unten, Höhe (bei 720 Bildhöhe)

  const P = () => prog('norway', 'oslo');
  const W = sc => { const b = SCENES[sc].bg; return b.complete && b.naturalWidth ? b.naturalWidth * 720 / b.naturalHeight : 2013; };
  const allSeen = () => EXHIBITS.every(e => (P().seen || {})[e]);
  const vFound = () => coinsFound(VCID, VCOINS);

  // ---------- Was man in jeder Szene anklicken kann ----------
  // r = Rechteck [x, y, b, h], x = wohin Kai läuft, reach = wie nah Kai sein muss
  function spots() {
    const sc = S.scene, L = [];
    if (sc === 'outside') {
      L.push({ id: 'museum', r: [215, 230, 325, 345], x: 378, btn: 'btnEnter', label: t('museum'), act: () => goScene('museum', 280) });
      L.push({ id: 'shop', r: [1748, 318, 124, 262], x: 1765, btn: 'btnEnter', label: t('shop') + (P().museum ? '' : ' 🔒'), act: enterShop });
      if (S.ship.state === 'parked') L.push({ id: 'ship', r: [SHIP_X - 110, 470, 220, 180], x: SHIP_X, btn: 'btnShip', label: t('spaceship'), act: leave });
    } else if (sc === 'museum') {
      // Rahmen genau um das Stück (Helm ohne Beil, Runenstein ohne Brosche, Schiff ohne Schilde und Fenster)
      L.push({ id: 'helmet', r: [62, 383, 96, 98], x: 112, btn: 'btnLook', label: t('ex_helmet'), act: () => exhibit('helmet') });
      L.push({ id: 'shield', r: [700, 345, 345, 88], x: 870, btn: 'btnLook', label: t('ex_shield'), act: () => exhibit('shield') });
      L.push({ id: 'ship', poly: SHIP_POLY, r: bbox(SHIP_POLY), x: 1215, btn: 'btnLook', label: t('ex_ship'), act: () => exhibit('ship') });
      L.push({ id: 'rune', r: [1810, 356, 152, 128], x: 1886, btn: 'btnLook', label: t('ex_rune'), act: () => exhibit('rune') });
      // Ausgang: Schild oben links über der Vitrine (nicht über dem Helm)
      L.push({ id: 'exit', r: EXIT_SIGN, x: 60, btn: 'btnExit', act: () => goScene('outside', 378) });
      MUSEUM_COINS.forEach(([x, y], i) => { if (!coinTaken(VCID + i)) L.push({ id: 'c' + i, coin: true, r: [x - 32, y - 32, 64, 64], x, reach: 55, btn: 'btnTake', act: () => takeVcoin(i) }); });
    } else {
      L.push({ id: 'exit', r: [1758, 140, 150, 420], x: 1765, btn: 'btnExit', label: t('exit') + ' ➡', act: () => goScene('outside', 1765) });
      for (const id in SOUVENIRS) if (SOUVENIRS[id].country === 'norway') {
        const r = SOUVENIRS[id].r; L.push({ id, sv: true, r, x: r[0] + r[2] / 2, btn: 'buy', label: t('sv_' + id), act: () => buyDialog(id) });
      }
    }
    return L;
  }
  function nearest() {
    let best = null, bd = 1e9;
    for (const s of spots()) { const d = Math.abs(S.kai.x - s.x); if (d < (s.reach || 85) && d < bd) { bd = d; best = s; } }
    return best;
  }

  // ---------- Ablauf ----------
  function newState(scene, x) {
    return { scene, kai: { x, face: 1, vx: 0, dist: 0 }, target: null, pending: null, fade: 0, next: null, floats: [], hover: null,
      ship: { state: 'parked', y: SCENES.outside.ground + 8 } };
  }
  function goScene(sc, x) { if (S.next) return; S.next = { sc, x }; S.target = null; S.pending = null; tone(330, 0.25, 'sine', 0.06, 220); }
  function switchScene() {
    const n = S.next; S.next = null; S.scene = n.sc; S.kai.x = n.x; S.kai.vx = 0; S.fade = 1; S.sceneT = 0;
    if (n.sc === 'museum' && !P().museum && !S.museumHinted) { S.museumHinted = true; setTimeout(() => talk(t('mika'), t('museumIntro')), 450); }
    if (n.sc === 'shop' && !S.shopHinted) { S.shopHinted = true; setTimeout(() => talk(t('mika'), t('shopIntro')), 450); }
  }
  function enterShop() {
    if (!P().museum) { SFX.wrong(); talk(t('mika'), t('shopLocked')); return; }
    goScene('shop', 1700);
  }
  function exhibit(id) {
    const p = P(); p.seen = p.seen || {}; const fresh = !p.seen[id]; p.seen[id] = 1; store();
    if (fresh) SFX.star();
    talk(t('ex_' + id), t('fact_' + id), checkMuseum);
  }
  function takeVcoin(i) {
    if (!takeCoin(VCID + i, 'vcoin')) return;
    const [x, y] = MUSEUM_COINS[i]; S.floats.push({ text: '+1', x, y: y - 40, t: 0, color: '#ffd34d' });
    bigMsg(t('vcoinFound'), 1300); speak(t('vcoinFound'));
    setTimeout(checkMuseum, 900);
  }
  function checkMuseum() {
    const p = P(); if (p.museum || S.scene !== 'museum' || paused) return;
    if (!allSeen()) return;
    const miss = VCOINS - vFound();
    if (miss > 0) { if (S.missTold !== miss) { S.missTold = miss; talk(t('mika'), miss === 1 ? t('museumMissing1') : fmt(t('museumMissing'), { n: miss })); } return; }
    paused = true; releaseAll();
    quizDialog('osloQuizQ', 'osloQuizA', 'norway', 'oslo', () => {
      p.museum = true; rate(); store();
      talk(t('mika'), t('museumDone'), null, true);
    });
  }
  function rate() { const p = P(); p.done = !!p.museum; p.rating = Math.max(p.rating || 0, (p.museum ? 1 : 0) + (p.quiz ? 1 : 0) + (p.souvenir ? 1 : 0)); }
  function buyDialog(id) {
    const sv = SOUVENIRS[id], have = SAVE.souvenirs[id] || 0, can = SAVE.wallet >= sv.price;
    paused = true; releaseAll();
    const name = t('sv_' + id);
    const buySay = `${name}. ${t('price')}: ${sv.price} ${coinWord(sv.price)}. ${t('youHave')}: ${SAVE.wallet} ${coinWord(SAVE.wallet)}.`;
    dialog(`<div class="panel">${spk(buySay)}<div class="speaker">${esc(t('shop'))}</div><div class="buy">${svThumb(id)}
      <div><p class="say" style="font-size:22px;font-weight:700">${esc(name)}</p>
      <div class="pr">${esc(t('price'))}: ${iconImg('coins', 'hico')} ${sv.price}</div>
      <p style="font-size:16px;margin-top:6px">${esc(t('youHave'))}: ${iconImg('coins', 'hico')} ${SAVE.wallet}${have ? ' · ' + esc(fmt(t('alreadyHave'), { n: have })) : ''}</p>
      <p class="say" id="buyMsg" style="font-size:16px;margin-top:6px"></p></div></div></div>
      <div class="row"><div class="sellw">${spk(can ? fmt(t('buySayOk'), { n: sv.price, coins: coinWord(sv.price) }) : tooExp(sv.price))}<button class="big ${can ? '' : 'off'}" id="bY">${esc(t('buy'))}</button></div><button class="soft" id="bN">${esc(t('noThanks'))}</button></div>`);
    speak(`${name}. ${t('price')}: ${sv.price} ${coinWord(sv.price)}`);
    const done = () => { closeDialog(); paused = false; last = performance.now(); };
    byId('bN').onclick = done;
    byId('bY').onclick = () => {
      if (SAVE.wallet < sv.price) { SFX.wrong(); const m = tooExp(sv.price); byId('buyMsg').textContent = m; speak(m); return; }
      SAVE.wallet -= sv.price; SAVE.souvenirs[id] = have + 1; P().souvenir = true; rate(); store(); SFX.win();
      byId('bY').style.display = 'none'; const sp = byId('bY').parentNode.querySelector('.spk'); if (sp) sp.remove(); byId('bN').textContent = t('next'); byId('buyMsg').textContent = t('bought'); speak(t('bought'));
      const r = sv.r; S.floats.push({ text: '🎁', x: r[0] + r[2] / 2, y: r[1], t: 0, color: '#fff' });
    };
  }
  // Zu teuer: immer mit „Münzen“ vorlesen
  function tooExp(price) { return fmt(t('tooExpensive'), { have: SAVE.wallet, hc: coinWord(SAVE.wallet), price, pc: coinWord(price) }); }
  function leave() { stop(); show('scrNorway'); }

  // ---------- Bewegung ----------
  function update(dt) {
    const k = S.kai;
    if (S.fade > 0 && !S.next) S.fade = Math.max(0, S.fade - dt * 2.5);
    S.sceneT = (S.sceneT || 0) + dt;
    if (S.next) { S.fade += dt * 3.5; if (S.fade >= 1) switchScene(); return; }
    if (S.ship.state === 'landing') {
      S.ship.y += (S.ship.to - S.ship.y) * Math.min(1, dt * 2.2); S.ship.t += dt;
      if (S.ship.t > 1.7) { S.ship.state = 'parked'; S.ship.y = S.ship.to; k.x = SHIP_X - 170; k.show = 0.01; if (S.onLanded) { const f = S.onLanded; S.onLanded = null; f(); } }
      return;
    }
    if (k.show > 0 && k.show < 1) k.show = Math.min(1, k.show + dt * 3);
    const dir = (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0);
    let want = 0;
    if (dir) { S.target = null; S.pending = null; want = dir; }
    else if (S.target !== null) {
      const d = S.target - k.x;
      if (Math.abs(d) < 8) { S.target = null; const p = S.pending; S.pending = null; if (p) { k.face = p.x >= k.x ? k.face : k.face; p.act(); } }
      else want = Math.sign(d);
    }
    if (want) k.face = want;
    k.vx += (want * WALK - k.vx) * Math.min(1, dt * 12);
    const ox = k.x; k.x = Math.max(50, Math.min(W(S.scene) - 50, k.x + k.vx * dt)); k.dist += Math.abs(k.x - ox);
    for (const f of S.floats) { f.t += dt; f.y -= 50 * dt; } S.floats = S.floats.filter(f => f.t < 1.4);
    // Knopf rechts passt sich an
    const n = nearest(), id = n ? n.id : null;
    if (id !== nearId) { nearId = id; const b = byId('actBtn'); b.classList.toggle('on', !!n); if (n) { b.querySelector('.lb').dataset.t = n.btn; b.querySelector('.ic').textContent = n.coin ? '✋' : n.sv ? '🛒' : n.btn === 'btnLook' ? '👁' : '➜'; applyTexts(b); } }
  }
  function act() { if (!S || paused || S.next || S.ship.state !== 'parked') return; const n = nearest(); if (n) { S.target = null; S.pending = null; n.act(); } }

  // ---------- Zeichnen ----------
  function cam() { const w = W(S.scene); return w <= VW ? (w - VW) / 2 : Math.max(0, Math.min(w - VW, S.kai.x - VW / 2)); }
  function glowRect(sp, now, strong) {
    const a = strong ? 0.95 : 0.7 + Math.sin(now / 250) * 0.3, r = sp.r;
    ctx.save(); ctx.strokeStyle = `rgba(255,214,60,${a})`; ctx.lineWidth = strong ? 6 : 4; ctx.shadowColor = '#ffe066'; ctx.shadowBlur = strong ? 20 : 14; ctx.lineJoin = 'round';
    ctx.beginPath(); if (sp.poly) { sp.poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); } else ctx.roundRect(r[0], r[1], r[2], r[3], 18);
    ctx.stroke(); ctx.restore();
  }
  // Blinkender Hinweispfeil (für das Handy, wo es kein Mouse-Over gibt, und wenn man etwas nicht findet)
  function arrow(x, y, now) {
    const b = Math.sin(now / 160) * 10, glow = 0.5 + Math.sin(now / 160) * 0.5;
    ctx.save(); ctx.translate(x, y - 12 + b); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, -34); ctx.lineTo(-12, -34); ctx.lineTo(-12, -72); ctx.lineTo(12, -72); ctx.lineTo(12, -34); ctx.lineTo(30, -34); ctx.closePath();
    ctx.shadowColor = '#fff2a0'; ctx.shadowBlur = 14 + glow * 22; ctx.fillStyle = '#ffd21f'; ctx.fill();
    ctx.shadowBlur = 0; ctx.lineWidth = 5; ctx.strokeStyle = '#3b2600'; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = `rgba(255,255,255,${0.5 + glow * 0.5})`; ctx.stroke(); ctx.restore();
  }
  // Wohin zeigt ein Pfeil? Nicht angeschaute Ausstellungsstücke, die Museumstür (bis das Museum geschafft ist), danach die Ladentür
  function hintIds() {
    if (S.sceneT < 4) return [];
    if (S.scene === 'museum') return P().museum ? [] : EXHIBITS.filter(e => !(P().seen || {})[e]);
    if (S.scene === 'outside') return !P().museum ? ['museum'] : !P().souvenir ? ['shop'] : [];
    return [];
  }
  function label(text, x, y) {
    ctx.save(); ctx.font = '600 24px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(text).width + 28; ctx.fillStyle = 'rgba(6,20,48,.75)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 20, w, 40, 20); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(text, x, y + 1); ctx.restore();
  }
  function sparkle(x, y, s, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff8d0'; ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 12; ctx.translate(x, y);
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.22 : s; const an = i * Math.PI / 4; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.fill(); ctx.restore();
  }
  function kaiFrame() {
    const k = S.kai; if (Math.abs(k.vx) < 25) return IMG.kai_stand.frames[0];
    const Wf = IMG.kai_walk.frames; return Wf[Math.floor(k.dist / 30) % Wf.length];
  }
  function draw(now) {
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
    const sc = SCENES[S.scene], c = cam(), w = W(S.scene);
    ctx.fillStyle = sc.sky; ctx.fillRect(0, 0, VW, VH);
    ctx.save(); ctx.translate(-c, 0);
    if (sc.bg.complete && sc.bg.naturalWidth) ctx.drawImage(sc.bg, 0, 0, w, VH);
    const near = S.ship.state === 'parked' && !S.next ? nearest() : null, L = spots();
    // Hinweise: Rahmen um das, was nah ist oder unter der Maus
    const hints = hintIds();
    for (const s of L) if (!s.coin && (s === near || (S.hover && S.hover.id === s.id) || hints.includes(s.id))) glowRect(s, now, s === near);
    if (S.scene === 'museum') {   // Wikinger-Goldmünzen (funkeln ab und zu)
      const hint = allSeen() && !P().museum;
      MUSEUM_COINS.forEach(([x, y], i) => {
        if (coinTaken(VCID + i)) return;
        drawCoin(x, y, now, 30, 'vcoin', i * 2);
        const per = hint ? 1.3 : 3.2, ph = ((now / 1000 + i * 1.1) % per) / per;
        if (ph < 0.25) sparkle(x + 10, y - 12, hint ? 26 : 18, Math.sin(ph / 0.25 * Math.PI));
      });
      label('⬅ ' + t('exit'), EXIT_SIGN[0] + EXIT_SIGN[2] / 2, EXIT_SIGN[1] + EXIT_SIGN[3] / 2);
    }
    if (S.scene === 'outside') {
      const f = IMG.ship.frames[0], fb = IMG.ship_boost && IMG.ship_boost.frames[0];
      if (S.ship.state === 'landing' && fb) drawSprite(fb, SHIP_X, S.ship.y, false, 1, 1.25); else drawSprite(f, SHIP_X, S.ship.y, false, 1, 1.25);
    }
    const k = S.kai;
    if (S.ship.state === 'parked' && k.show !== 0) {
      ctx.fillStyle = 'rgba(30,40,60,.25)'; ctx.beginPath(); ctx.ellipse(k.x, sc.ground + 2, 34 * sc.kai, 7, 0, 0, Math.PI * 2); ctx.fill();
      drawSprite(kaiFrame(), k.x, sc.ground + 2, k.face < 0, k.show === undefined ? 1 : k.show, sc.kai);
    }
    for (const s of L) if (hints.includes(s.id) && s !== near) { const top = s.r[1]; arrow(s.poly ? 1195 : s.r[0] + s.r[2] / 2, s.poly ? 300 : top, now); }
    if (near && near.label) label(near.label, near.x, Math.max(36, near.r[1] - 26));
    ctx.textAlign = 'center'; ctx.font = '700 40px Fredoka, sans-serif';
    for (const f of S.floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.4); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (S.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, S.fade)})`; ctx.fillRect(0, 0, VW, VH); }
    if (S.scene === 'shop' && !S.next && S.fade < 0.5 && LYS_SHOP[0] - c > -60 && LYS_SHOP[0] - c < VW + 60) Lys.at('norway_oslo', (LYS_SHOP[0] - c) * SC, LYS_SHOP[1] * SC, LYS_SHOP[2] * SC, LYS_HOOK); else Lys.hide();
    hud();
  }
  function hud() {
    const sn = { outside: 'Oslo', museum: t('museum'), shop: t('shop') }[S.scene];
    const v = `${sn}`; if (byId('hudTime').textContent !== v) byId('hudTime').textContent = v;
    const st = byId('hudStars'), w = iconImg('coins', 'hico') + ' ' + SAVE.wallet;
    if (st.dataset.v !== w) { st.dataset.v = w; st.innerHTML = w; }
    if (S.scene === 'museum') {
      const seen = EXHIBITS.filter(e => (P().seen || {})[e]).length, el = byId('hudCoins'), txt = `👁 ${seen} / 4 · ${iconImg('vcoin', 'hico')} ${vFound()} / ${VCOINS}`;
      el.style.display = ''; if (el.dataset.v !== txt) { el.dataset.v = txt; el.innerHTML = txt; }
    } else hudCoins();
  }
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pollPad(); if (!paused) update(dt); draw(now);
    raf = requestAnimationFrame(loop);
  }

  // ---------- Tippen / Maus ----------
  function world(e) { return { x: (e.clientX - CVX) / SC + cam(), y: (e.clientY - CVY) / SC }; }
  function hit(p) { return spots().find(s => s.poly ? inPoly(s.poly, p.x, p.y) : p.x > s.r[0] - 15 && p.x < s.r[0] + s.r[2] + 15 && p.y > s.r[1] - 15 && p.y < s.r[1] + s.r[3] + 15); }
  cv.addEventListener('pointerdown', e => {
    if (!running || paused || !S || S.next || S.ship.state !== 'parked') return; audio();
    const p = world(e), s = hit(p);
    if (s) { if (Math.abs(S.kai.x - s.x) < (s.reach || 85)) { S.target = null; S.pending = null; s.act(); } else { S.target = s.x; S.pending = s; } }
    else if (p.y > 430) { S.target = Math.max(50, Math.min(W(S.scene) - 50, p.x)); S.pending = null; }
  });
  cv.addEventListener('pointermove', e => {
    if (!running || !S || e.pointerType !== 'mouse') return;
    const s = hit(world(e)); S.hover = s && !s.coin ? s : null; cv.style.cursor = s ? 'pointer' : '';
  });

  // ---------- Bildschirme ----------
  function hudOn(on) {
    ['hud', 'pauseBtn', 'movePad', 'sceneMarket'].forEach(id => byId(id).classList.toggle('on', on));
    byId('duckBtn').classList.remove('on'); byId('actBtn').classList.remove('on'); nearId = null;
    byId('hudProg').parentNode.style.display = on ? 'none' : '';
    if (!on) { hudCoins(); byId('hudStars').dataset.v = ''; cv.style.cursor = ''; Lys.hide(); }
    cv.style.display = on ? 'block' : 'none'; applyTexts(); refreshWallet();
  }
  function bindInput() {
    setButtons({ ic: '⬇', lb: 'btnDuck' }, { ic: '👁', lb: 'btnLook' });
    INPUT.on = { move: true, noCanvas: true, duckDown: () => {}, actDown: act, actUp: () => {}, pause };
  }
  // Sprechblase (Mika oder Ausstellungsstück); stay = danach stehen bleiben ohne weiteren Text
  function talk(who, text, then) {
    paused = true; releaseAll();
    dialog(`<div class="panel">${spk(fill(text))}<div class="speaker">${esc(who)}</div><p class="say" style="font-size:19px;margin-top:4px">${esc(fill(text))}</p></div>
      <div class="row"><button class="big" id="spOk">${esc(t('next'))}</button></div>`);
    speak(fill(text));
    byId('spOk').onclick = () => { closeDialog(); paused = false; last = performance.now(); if (then) then(); };
  }
  function start(scene, x) {
    show('none'); bindInput(); hudOn(true);
    if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    S = newState(scene, x); paused = false;
  }
  function intro() {
    if (P().museum) {   // schon mal da gewesen: direkt wählen
      start('outside', SHIP_X - 170); paused = true;
      dialog(`<div class="panel">${spk(fill(t('osloAgain')))}<div class="speaker">${esc(t('mika'))}</div><p class="say" style="font-size:19px;margin-top:4px">${esc(fill(t('osloAgain')))}</p></div>
        <div class="row"><button class="big" id="oS">${esc(t('shop'))}</button><button class="soft" id="oM">${esc(t('museum'))}</button><button class="soft" id="oO">Oslo</button><button class="soft" id="oB">${esc(t('back'))}</button></div>`);
      speak(fill(t('osloAgain')));
      const go = (sc, x) => { closeDialog(); S = newState(sc, x); S.museumHinted = S.shopHinted = true; S.fade = 1; paused = false; last = performance.now(); };
      byId('oS').onclick = () => go('shop', 1700);
      byId('oM').onclick = () => go('museum', 280);
      byId('oO').onclick = () => go('outside', SHIP_X - 170);
      byId('oB').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
      return;
    }
    start('outside', SHIP_X - 170);
    S.ship = { state: 'landing', y: -260, to: SCENES.outside.ground + 8, t: 0 }; S.kai.show = 0;
    tone(180, 1.6, 'sine', 0.05, 90);
    S.onLanded = () => {
      paused = true; releaseAll();
      dialog(`<div class="panel">${spk(fill(t('osloIntro')) + ' ' + t('osloHelp'))}<div class="speaker">${esc(t('mika'))}</div><p class="say" style="font-size:18px;margin-top:4px">${esc(fill(t('osloIntro')))}</p>
        <p class="say" style="font-size:15px;margin-top:10px;opacity:.8">${esc(t('osloHelp'))}</p></div>
        <div class="row"><button class="big" id="dlgGo">${esc(t('go'))}</button><button class="soft" id="dlgBack">${esc(t('back'))}</button></div>`);
      speak(fill(t('osloIntro')));
      byId('dlgGo').onclick = () => { audio(); SFX.click(); closeDialog(); paused = false; last = performance.now(); };
      byId('dlgBack').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
    };
  }
  function pause() {
    if (!running || paused) return; paused = true; releaseAll();
    dialog(`<div class="panel"><h2 style="text-shadow:none">${esc(t('pause'))}</h2></div>
      <div class="row"><button class="big" id="pR">${esc(t('resume'))}</button><button class="soft" id="pB">${esc(t('toCountry'))}</button></div>`);
    byId('pR').onclick = () => { closeDialog(); paused = false; last = performance.now(); };
    byId('pB').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function stop() { running = false; cancelAnimationFrame(raf); hudOn(false); releaseAll(); INPUT.on = {}; }
  // Marktplatz aus Oslo heraus: Oslo anhalten, danach genau dort weitermachen
  byId('sceneMarket').addEventListener('click', () => {
    if (!running || paused) return; SFX.click(); paused = true; releaseAll();
    const keep = S; running = false; cancelAnimationFrame(raf); hudOn(false);
    Market.open(() => { show('none'); bindInput(); hudOn(true); S = keep; paused = false; running = true; last = performance.now(); raf = requestAnimationFrame(loop); });
  });

  return { intro };
})();
