// ===== Norwegen – Tromsø: Raumschiff-Flug durchs Nordlicht, danach ein Foto für Abu =====
// Das Raumschiff fliegt von allein nach rechts. Rechts halten (oder ↑) = steigen, links halten (oder ↓) = sinken.
// Nordlicht-Funken sammeln (zählen für die Sterne). Sternschnuppen ausweichen: Treffer = 3 Funken verloren.
// 10 Münzen (jede nur einmal). Vor jeder Sternschnuppe blinkt rechts am Rand ein Warnzeichen.
// Danach: Foto-Szene. Das Nordlicht wird heller und dunkler – Foto machen, wenn es am hellsten leuchtet.
const AuroraFlight = (function () {
  const COURSE = 16000;            // Länge der Flugstrecke
  const V = 660;                   // Fluggeschwindigkeit (immer gleich) – doppelt so schnell wie am Anfang (330), auf Matts Wunsch
  const CLIMB = 400;               // so schnell steigt/sinkt das Raumschiff
  const TOP = 85, BOTTOM = 520;    // Flughöhe (Mitte des Raumschiffs)
  const SHIP_W = 200;              // Breite des Raumschiffs
  const HIT_LOSS = 3;              // Sternschnuppe getroffen = so viele Funken weg
  const COINS = 10, CID = 'norway.aurora.';
  const PHOTO_OK = 0.85;           // so hell muss das Nordlicht beim Foto mindestens sein (0 = dunkel, 1 = am hellsten)
  const LYS_FLY = [700, 600, 80];  // Lys im Schnee am Start: x in der Welt, unten, Höhe
  const LYS_PHOTO = [0.7, 610, 80]; // Lys in der Foto-Szene: x als Anteil der Bildschirmbreite, unten, Höhe
  const COLORS = ['#5ff2d0', '#9dff6a', '#ff7ad9', '#b48cff'];
  const bg = loadImage('assets/bg/nordlicht.jpg');
  let S = null, running = false, paused = false, last = 0, raf = 0;
  const LYS_HOOK = { pause: () => { paused = true; releaseAll(); }, resume: () => { paused = false; last = performance.now(); } };   // Lys hält das Spiel an, solange sie offen ist

  function rnd(n) { const x = Math.sin(n * 113.3) * 43758.5453; return x - Math.floor(x); }

  // ---------- Strecke ----------
  function build() {
    const sparks = [], meteors = [], coinSpots = [];
    let x = 1500, i = 0;
    while (x < COURSE - 600) {
      // Ein Bogen aus 6 Funken, wie eine kleine Nordlicht-Welle
      const base = 150 + rnd(i * 3) * 300, amp = 40 + rnd(i * 5) * 70, ph = rnd(i * 7) * 6.28;
      for (let k = 0; k < 6; k++) sparks.push({ x: x + k * 70, y: base + Math.sin(ph + k * 0.7) * amp, c: COLORS[(i + k) % COLORS.length], got: false });
      coinSpots.push({ x: x + 560, y: 130 + rnd(i * 9) * 360 });
      if (x > 2600 && rnd(i * 11) < 0.8) meteors.push({ T: x + 380, y0: -20 + rnd(i * 13) * 240, vy: 150 + rnd(i * 17) * 90, st: 'wait', t: 0 });
      x += 650 + rnd(i * 19) * 350; i++;
    }
    const coins = [];
    for (let k = 0; k < COINS; k++) { const p = coinSpots[Math.floor((k + 0.5) * coinSpots.length / COINS)]; coins.push({ id: CID + k, x: p.x, y: p.y }); }
    return { sparks, meteors, coins, floats: [] };
  }
  function reset() {
    S = Object.assign(build(), { mode: 'fly', x: 0, y: 330, vy: 0, count: 3.2, finished: false, finT: 0, anim: 0,
      got: 0, hits: 0, blink: 0, up: false, photo: null });
  }
  const cam = () => S.x - VW * 0.22;

  // ---------- Flug ----------
  function float(text, x, y, color) { S.floats.push({ text, x, y, t: 0, color }); }
  function hitShip(px, py, r) {   // Raumschiff = Ellipse
    const dx = (px - S.x) / (SHIP_W * 0.36 + r), dy = (py - S.y) / (SHIP_W * 0.16 + r);
    return dx * dx + dy * dy < 1;
  }
  function updateFly(dt) {
    S.anim += dt;
    if (S.count > 0) {
      const before = Math.ceil(S.count); S.count -= dt; const now = Math.ceil(S.count);
      if (now !== before) { if (now > 0) { bigMsg(String(now), 700); SFX.count(); } else { bigMsg(t('go'), 800); SFX.go(); } }
      return;
    }
    if (!S.finished) {
      const dir = (INPUT.act ? -1 : 0) + (INPUT.duck ? 1 : 0);
      S.up = dir < 0;
      S.vy += (dir * CLIMB - S.vy) * Math.min(1, dt * 8);
      S.y = Math.max(TOP, Math.min(BOTTOM, S.y + S.vy * dt));
      S.x += V * dt;
      if (S.x >= COURSE) { S.finished = true; SFX.win(); bigMsg(t('finish'), 1500); }
    } else {   // Ziel: Raumschiff saust mit Turbo davon
      S.up = true; S.x += V * 2.2 * dt; S.y -= 260 * dt; S.finT += dt;
      if (S.finT > 1.8 && running) finishFly();
    }
    S.blink = Math.max(0, S.blink - dt);
    const c = cam();
    for (const s of S.sparks) if (!s.got && Math.abs(s.x - S.x) < 120 && hitShip(s.x, s.y, 14)) {
      s.got = true; S.got++; tone(1568 + (S.got % 4) * 130, 0.1, 'triangle', 0.08);
    }
    for (const k of S.coins) if (!coinTaken(k.id) && Math.abs(k.x - S.x) < 120 && hitShip(k.x, k.y, 20) && takeCoin(k.id, 1)) float('+1', k.x, k.y - 30, '#ffd34d');
    for (const m of S.meteors) {
      if (m.st === 'wait' && c + VW >= m.T) { m.st = 'warn'; m.t = 0; tone(880, 0.12, 'square', 0.05); }
      else if (m.st === 'warn') { m.t += dt; if (m.t > 0.9) { m.st = 'fly'; m.x = c + VW + 40; m.y = m.y0; } }
      else if (m.st === 'fly') {
        m.x -= 120 * dt; m.y += m.vy * dt;
        if (!S.finished && S.blink <= 0 && hitShip(m.x, m.y, 20)) {
          m.st = 'gone'; S.hits++; S.blink = 1.2; SFX.hit();
          const lost = Math.min(HIT_LOSS, S.got); S.got -= lost;
          float(lost ? '−' + lost + ' ✨' : t('ouch'), S.x, S.y - 60, '#ff8a8a');
        }
        if (m.y > VH + 80 || m.x < c - 150) m.st = 'gone';
      }
    }
    for (const fl of S.floats) { fl.t += dt; fl.y -= 50 * dt; }
    S.floats = S.floats.filter(fl => fl.t < 1.2);
  }

  // ---------- Hintergrund ----------
  // Bild wird abwechselnd normal und gespiegelt aneinandergehängt -> keine Nahtstelle
  function drawBg(camX, par) {
    if (!bg.complete || !bg.naturalWidth) { ctx.fillStyle = '#0b1640'; ctx.fillRect(0, 0, VW, VH); return; }
    const sc = VH / bg.naturalHeight, tw = bg.naturalWidth * sc, off = camX * par;
    let n = Math.floor(off / tw);
    for (let x = n * tw - off; x < VW; x += tw, n++) {
      ctx.save();
      if (n % 2) { ctx.translate(Math.floor(x) + tw, 0); ctx.scale(-1, 1); ctx.drawImage(bg, 0, 0, Math.ceil(tw) + 1, VH); }
      else ctx.drawImage(bg, Math.floor(x), 0, Math.ceil(tw) + 1, VH);
      ctx.restore();
    }
  }

  // ---------- Zeichnen: Flug ----------
  function drawSpark(x, y, color, now, seed) {
    const r = 13 + Math.sin(now / 220 + seed) * 2.5;
    ctx.save(); ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.6);   // weicher heller Schein, damit man den Funken vor dem bunten Himmel gut sieht
    g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.45, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.6, 0, 7); ctx.fill();
    ctx.rotate(now / 900 + seed); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
    ctx.shadowColor = color; ctx.shadowBlur = 22; ctx.fillStyle = color;
    ctx.beginPath();   // Stern mit 4 Zacken
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? r * 0.38 : r * 1.6; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawMeteor(m) {
    const len = 150, dx = 120, dy = m.vy, d = Math.hypot(dx, dy), tx = m.x + dx / d * len, ty = m.y - dy / d * len;
    ctx.save();
    const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
    g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 26; ctx.fillStyle = '#fffbe6';
    ctx.beginPath(); ctx.arc(m.x, m.y, 15, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawWarn(m, now) {   // Warnzeichen am rechten Rand (Bildschirm-Koordinaten)
    const y = Math.max(50, Math.min(VH - 180, m.y0 + m.vy * 0.6));
    const a = 0.55 + 0.45 * Math.sin(now / 70);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ff9f1c'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(VW - 48, y, 24, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 32px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', VW - 48, y + 1); ctx.restore();
  }
  function drawShip(now) {
    const boost = S.up && IMG.ship_boost, a = boost ? IMG.ship_boost : IMG.ship; if (!a) return;
    const f = a.frames[0]; if (!f.img.complete || !f.img.naturalWidth) return;
    const w = boost ? SHIP_W * 0.98 : SHIP_W, h = f.h * w / f.w;
    const bob = S.count > 0 ? Math.sin(now / 350) * 8 : Math.sin(now / 500) * 3;
    const tilt = boost ? 0 : Math.max(-0.25, Math.min(0.25, S.vy / 1600));
    ctx.save(); ctx.translate(S.x, S.y + bob); ctx.rotate(tilt);
    if (S.blink > 0 && Math.floor(S.blink * 14) % 2) ctx.globalAlpha = 0.4;
    if (!boost) ctx.scale(-1, 1);   // Bild schaut nach links -> spiegeln, damit es nach rechts fliegt (Turbo-Bild fliegt schon nach rechts)
    ctx.drawImage(f.img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function drawFly(now) {
    const c = cam();
    drawBg(c, 0.35);
    ctx.save(); ctx.translate(-c, 0);
    const L = c - 200, R = c + VW + 200;
    for (const s of S.sparks) if (!s.got && s.x > L && s.x < R) drawSpark(s.x, s.y, s.c, now, s.x);
    for (const k of S.coins) if (k.x > L && k.x < R && !coinTaken(k.id)) drawCoin(k.x, k.y + Math.sin(now / 300 + k.x) * 6, now, 46, 'coin', k.x);
    drawShip(now);
    for (const m of S.meteors) if (m.st === 'fly') drawMeteor(m);
    ctx.textAlign = 'center'; ctx.font = '700 40px Fredoka, sans-serif';
    for (const fl of S.floats) { ctx.globalAlpha = Math.max(0, 1 - fl.t / 1.2); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeText(fl.text, fl.x, fl.y); ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y); }
    ctx.globalAlpha = 1;
    ctx.restore();
    for (const m of S.meteors) if (m.st === 'warn') drawWarn(m, now);
    const lx = LYS_FLY[0] - c;
    if (lx > -60 && lx < VW + 60) Lys.at('norway_aurora', lx * SC, LYS_FLY[1] * SC, LYS_FLY[2] * SC, LYS_HOOK); else Lys.hide();
    byId('hudTime').textContent = `✨ ${S.got} / ${S.sparks.length}`;
    byId('hudStars').textContent = `💥 ${S.hits}`;
    hudCoins(coinsFound(CID, COINS), COINS);
    byId('hudProg').style.width = Math.min(100, S.x / COURSE * 100) + '%';
  }

  // ---------- Foto-Szene ----------
  // Das Nordlicht wird langsam heller und dunkler (nicht ganz regelmässig, damit man hinschauen muss)
  function brightness() { const p = S.photo.ph; return 0.5 + 0.5 * Math.sin(p) * (0.85 + 0.15 * Math.sin(p * 0.37)); }
  function updatePhoto(dt) {
    const P = S.photo;
    P.ph += dt * (1.25 + 0.45 * Math.sin(P.ph * 0.23));
    P.flash = Math.max(0, P.flash - dt * 2.5);
  }
  function drawPhoto(now) {
    const P = S.photo, b = brightness();
    drawBg(P.camX, 1);
    const skyH = VH * 0.74;
    // heller: Bild noch einmal leuchtend darüber (nur der Himmel)
    if (bg.complete && bg.naturalWidth) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, skyH); ctx.clip();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 * b * b; drawBg(P.camX, 1); ctx.restore();
    }
    // dunkler: Nachthimmel legt sich darüber
    ctx.fillStyle = `rgba(4,8,28,${0.68 * (1 - b)})`; ctx.fillRect(0, 0, VW, skyH);
    ctx.fillStyle = `rgba(4,8,28,${0.35 * (1 - b)})`; ctx.fillRect(0, skyH, VW, VH - skyH);
    // Sucher der Kamera: weisse Ecken
    const m = 70, l = 60, x1 = m + 110, x2 = VW - m - 110, y1 = 130, y2 = VH - 140;
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    [[x1, y1, 1, 1], [x2, y1, -1, 1], [x1, y2, 1, -1], [x2, y2, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(VW / 2, (y1 + y2) / 2, 16, 0, 7); ctx.stroke();
    ctx.restore();
    // Hinweis oben
    ctx.save(); ctx.textAlign = 'center'; ctx.font = '600 28px Fredoka, sans-serif'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.fillStyle = '#fff';
    const hint = t('photoHint'); ctx.strokeText(hint, VW / 2, 104); ctx.fillText(hint, VW / 2, 104); ctx.restore();
    if (P.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${P.flash})`; ctx.fillRect(0, 0, VW, VH); }
    Lys.at('norway_aurora', VW * LYS_PHOTO[0] * SC, LYS_PHOTO[1] * SC, LYS_PHOTO[2] * SC, LYS_HOOK);
    byId('hudTime').textContent = t('brightness');
    byId('hudProg').style.width = Math.round(b * 100) + '%';
  }
  function takePhoto() {
    if (!S || S.mode !== 'photo' || paused || S.photo.done) return;
    const P = S.photo, b = brightness();
    P.flash = 1; tone(1400, 0.05, 'square', 0.08); setTimeout(() => tone(700, 0.08, 'square', 0.07), 60);
    if (b < PHOTO_OK) { bigMsg(t('photoDark'), 1800); speak(t('photoDark')); return; }
    P.done = true; SAVE.photos = SAVE.photos || {};
    SAVE.photos.norway_aurora = { b: Math.round(b * 100) / 100, cam: P.camFrac }; store();
    SFX.win();
    setTimeout(() => {
      paused = true; releaseAll();
      const pos = Math.round(P.camFrac * 100);
      dialog(`<div class="panel" style="text-align:center"><div class="speaker">📷 ${esc(t('photoTitle'))}</div>
        <div class="polaroid"><div style="background-image:url(assets/bg/nordlicht.jpg);background-position:${pos}% 30%;filter:brightness(${(0.9 + b * 0.25).toFixed(2)}) saturate(1.15)"></div></div>
        <p class="say" style="font-size:19px">${esc(fill(t('photoGood')))}</p></div>
        <div class="row" style="justify-content:center"><button class="big" id="phN">${esc(t('next'))}</button></div>`);
      speak(fill(t('photoGood')));
      byId('phN').onclick = quiz;
    }, 700);
  }
  function startPhoto() {
    closeDialog();
    // Ausschnitt: das grosse Nordlicht in der Bildmitte
    const sc = VH / (bg.naturalHeight || 750), tw = (bg.naturalWidth || 2098) * sc;
    const camX = Math.max(0, (tw - VW) / 2);
    S.mode = 'photo'; S.photo = { ph: 0, flash: 0, done: false, camX, camFrac: tw > VW ? camX / (tw - VW) : 0.5 };
    byId('duckBtn').classList.remove('on'); byId('hudStars').style.display = 'none'; hudCoins();
    setButtons({ ic: '⬇', lb: 'btnDown' }, { ic: '📷', lb: 'btnPhoto' });
    INPUT.on = { duckDown: takePhoto, duckUp: () => {}, actDown: takePhoto, actUp: () => {}, pause };
    running = true; paused = false; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    speak(t('photoHint'));
  }

  // ---------- Schleife ----------
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pollPad();
    if (!paused) (S.mode === 'fly' ? updateFly : updatePhoto)(dt);
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
    (S.mode === 'fly' ? drawFly : drawPhoto)(now);
    raf = requestAnimationFrame(loop);
  }

  // ---------- Bildschirme ----------
  function hudOn(on) {
    ['hud', 'pauseBtn', 'duckBtn', 'actBtn'].forEach(id => byId(id).classList.toggle('on', on));
    byId('hudStars').style.display = '';
    if (!on) { hudCoins(); Lys.hide(); }
    cv.style.display = on ? 'block' : 'none'; applyTexts();
  }
  function bindInput() {
    setButtons({ ic: '⬇', lb: 'btnDown' }, { ic: '⬆', lb: 'btnUp' });
    INPUT.on = { duckDown: () => {}, duckUp: () => {}, actDown: () => {}, actUp: () => {}, pause };   // Steigen/Sinken: solange gedrückt (INPUT.act / INPUT.duck)
  }
  function intro() {
    show('none'); bindInput();
    reset(); hudOn(true); paused = true; running = true; last = performance.now(); raf = requestAnimationFrame(loop);
    const txt = fill(t('auroraIntro'));
    dialog(`<div class="panel"><div class="speaker">${esc(t('mika'))}</div><p class="say" style="font-size:18px;margin-top:4px">${esc(txt)}</p>
      <p class="say" style="font-size:15px;margin-top:10px;opacity:.75">${esc(t('auroraHelp'))}</p></div>
      <div class="row"><button class="big" id="dlgGo">${esc(t('go'))}</button><button class="soft" id="dlgBack">${esc(t('back'))}</button></div>`);
    speak(txt);
    byId('dlgGo').onclick = () => { audio(); SFX.click(); closeDialog(); paused = false; last = performance.now(); };
    byId('dlgBack').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function pause() {
    if (!running || paused || (S.mode === 'fly' && S.finished) || (S.photo && S.photo.done)) return; paused = true; releaseAll();
    dialog(`<div class="panel"><h2 style="text-shadow:none">${esc(t('pause'))}</h2></div>
      <div class="row"><button class="big" id="pR">${esc(t('resume'))}</button><button class="soft" id="pS">${esc(t('restart'))}</button><button class="soft" id="pB">${esc(t('toCountry'))}</button></div>`);
    byId('pR').onclick = () => { closeDialog(); paused = false; last = performance.now(); };
    byId('pS').onclick = () => { closeDialog(); stop(); intro(); };
    byId('pB').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function rating(got, all) { const p = got / all; return p >= 0.8 ? 3 : p >= 0.5 ? 2 : 1; }
  function finishFly() {
    running = false; cancelAnimationFrame(raf); releaseAll(); Lys.hide();
    const all = S.sparks.length, p = prog('norway', 'aurora'), r = rating(S.got, all);
    const isBest = S.got > 0 && (!p.sparks || S.got > p.sparks);   // 0 Funken = nie ein Rekord
    if (isBest) p.sparks = S.got; p.rating = Math.max(p.rating || 0, r); store();
    dialog(`<div class="panel" style="text-align:center"><h2 style="text-shadow:none">${esc(t('finish'))}</h2>
      <div class="stars3">${'<b>★</b>'.repeat(r) + '★'.repeat(3 - r)}</div>
      <p class="say" style="font-size:20px">${esc(t('sparks'))}: ${S.got} / ${all} ${isBest ? '· ' + esc(t('newRecord')) : ''}</p>
      <p class="say" style="font-size:16px">${esc(t('best'))}: ${p.sparks} · ${esc(t('hitsTaken'))}: ${S.hits}</p>
      <p class="say" style="font-size:17px;margin-top:8px">${esc(fill(t('auroraToPhoto')))}</p></div>
      <div class="row" style="justify-content:center"><button class="big" id="rN">📷 ${esc(t('takePhoto'))}</button><button class="soft" id="rA">${esc(t('again'))}</button></div>`);
    speak(`${t('finish')} ${t('sparks')}: ${S.got}. ${fill(t('auroraToPhoto'))}`);
    byId('rA').onclick = () => { closeDialog(); stop(); intro(); };
    byId('rN').onclick = startPhoto;
  }
  function quiz() { quizDialog('auroraQuizQ', 'auroraQuizA', 'norway', 'aurora', factCard); }
  function factCard() {
    factDialog('auroraFact', 'toCountry', () => { closeDialog(); stop(); show('scrNorway'); });
  }
  function stop() { running = false; cancelAnimationFrame(raf); hudOn(false); releaseAll(); INPUT.on = {}; }

  return { intro };
})();
