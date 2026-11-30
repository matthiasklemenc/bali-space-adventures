// ===== Norwegen – Bergen: Fahrt mit dem Wikinger-Langschiff (gegen die Zeit) =====
// Links = Bahn wechseln (vorne/hinten), rechts mehrmals = rudern. Rückenwind = Segel bläht sich, schneller.
// Eisscholle/Felsen/Mini-Eisberg = +3 s und langsamer. Fische einsammeln (immer wieder, zum Verkaufen). 10 Münzen (jede nur einmal).
const BoatRide = (function () {
  const COURSE = 15000;
  const LANES = [{ y: 585, s: 0.82 }, { y: 660, s: 1 }];   // 0 = hinten, 1 = vorne (Wasserlinie, Grösse)
  const BASEV = 230, ROWV = 140, MAXV = 640, WINDV = 820;
  const PENALTY = 3;
  const PAR = COURSE / 520;
  const BRYGGEN_END = 3600, FADE = 900;                  // Übergang Hafen -> Fjord
  const COINS = 10, CID = 'norway.bergen.';
  const bgB = loadImage('assets/bg/bryggen.jpg'), bgF = loadImage('assets/bg/fjord.jpg');
  let S = null, running = false, paused = false, last = 0, raf = 0;
  const LYS_HOOK = { pause: () => { paused = true; releaseAll(); }, resume: () => { paused = false; last = performance.now(); } };   // Lys hält das Spiel an, solange sie offen ist
  const LYS_BRYGGEN = [820, 278, 70];   // Lys auf dem Dach des weissen Hauses im Bryggen-Bild: x, unten, Höhe

  function rnd(n) { const x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); }
  const kindOf = r => r < 0.4 ? 'ice' : r < 0.75 ? 'rock' : 'berg';   // Eisscholle 40 %, Felsen 35 %, Mini-Eisberg 25 %
  function build() {
    const obst = [], fish = [], winds = [], prim = [];
    let x = 1500, i = 0;
    while (x < COURSE - 700) {
      const lane = rnd(i) < 0.5 ? 0 : 1; prim.push({ x, lane });
      obst.push({ x, lane, kind: kindOf(rnd(i * 3)), v: Math.floor(rnd(i * 13) * 4), hit: false, w: 170 + rnd(i * 5) * 60 });
      if (rnd(i * 7) < 0.35 && x < COURSE - 1600) {                  // manchmal beide Bahnen kurz nacheinander
        obst.push({ x: x + 420, lane: 1 - lane, kind: kindOf(rnd(i * 9)), v: Math.floor(rnd(i * 17) * 4), hit: false, w: 180 });
      }
      const fl = 1 - lane; for (let k = 0; k < 4; k++) fish.push({ x: x + 120 + k * 80, lane: fl, got: false });
      x += 760 + rnd(i * 11) * 520; i++;
    }
    for (let k = 0; k < 4; k++) winds.push({ x: 2600 + k * 3000, len: 1100 });
    // Münzen: kurz vor einem Hindernis in dessen Bahn (schnell holen und dann ausweichen)
    const coins = [];
    for (let k = 0; k < COINS; k++) { const p = prim[Math.floor((k + 0.5) * prim.length / COINS)]; coins.push({ id: CID + k, x: p.x - 260, lane: p.lane }); }
    return { obst, fish, winds, coins };
  }
  function reset() {
    S = Object.assign(build(), { x: 0, v: 0, lane: 1, lanePos: 1, time: 0, extra: 0, count: 3.2, finished: false, finT: 0,
      blink: 0, anim: 0, fishGot: 0, crashes: 0, rowPulse: 0, inWind: false, floats: [] });
  }
  const total = () => S.time + S.extra;
  const laneY = p => LANES[0].y + (LANES[1].y - LANES[0].y) * p;
  const laneS = p => LANES[0].s + (LANES[1].s - LANES[0].s) * p;

  // ---------- Steuerung ----------
  function switchLane() { if (!S || S.finished || paused || S.count > 0) return; S.lane = 1 - S.lane; SFX.click(); }
  function row() { if (!S || S.finished || paused || S.count > 0) return; S.v = Math.min(MAXV, S.v + ROWV); S.rowPulse = 0.25; tone(300, 0.08, 'sine', 0.08, 200); }

  function float(text, x, y, color) { S.floats.push({ text, x, y, t: 0, color }); }
  function update(dt) {
    S.lanePos += (S.lane - S.lanePos) * Math.min(1, dt * 9);
    S.anim += dt;
    if (S.count > 0) {
      const before = Math.ceil(S.count); S.count -= dt; const now = Math.ceil(S.count);
      if (now !== before) { if (now > 0) { bigMsg(String(now), 700); SFX.count(); } else { bigMsg(t('go'), 800); SFX.go(); } }
      return;
    }
    const wind = S.winds.some(w => S.x > w.x && S.x < w.x + w.len);
    if (wind && !S.inWind && !S.finished) { bigMsg(t('wind'), 1000); tone(180, 0.6, 'sine', 0.06, 400); }
    S.inWind = wind;
    if (!S.finished) {
      S.time += dt;
      const floor = wind ? WINDV : BASEV;
      if (S.v < floor) S.v += (floor - S.v) * Math.min(1, dt * (wind ? 2 : 1.2));
      else S.v -= (S.v - floor) * Math.min(1, dt * 0.45);           // ohne Rudern wird es langsam wieder gemütlicher
    } else { S.v *= Math.pow(0.3, dt); S.finT += dt; if (S.finT > 1.6 && running) finish(); }
    S.x += S.v * dt; S.blink = Math.max(0, S.blink - dt); S.rowPulse = Math.max(0, S.rowPulse - dt);
    if (!S.finished && S.x >= COURSE) { S.finished = true; SFX.win(); bigMsg(t('finish'), 1500); }

    const f = IMG.boat.frames[0], sc = laneS(S.lanePos);
    const bowX = S.x + f.w * sc * 0.42, sternX = S.x - f.w * sc * 0.42;
    const myLane = Math.round(S.lanePos);
    for (const o of S.obst) {
      if (o.hit || o.lane !== myLane || Math.abs(S.lanePos - o.lane) > 0.35) continue;
      if (o.x - o.w * 0.4 < bowX && o.x + o.w * 0.4 > sternX + f.w * sc * 0.3) {
        o.hit = true; if (!S.finished) { S.crashes++; S.extra += PENALTY; S.v *= 0.25; S.blink = 0.8; SFX.hit(); float(t('crash'), S.x, laneY(S.lanePos) - f.h * sc - 10, '#ff8a8a'); }
      }
    }
    for (const fi of S.fish) {
      if (fi.got || fi.lane !== myLane || Math.abs(S.lanePos - fi.lane) > 0.4) continue;
      if (fi.x < bowX && fi.x > sternX) { fi.got = true; S.fishGot++; addItem('fish', 1); SFX.star(); }
    }
    for (const c of S.coins) {
      if (coinTaken(c.id) || c.lane !== myLane || Math.abs(S.lanePos - c.lane) > 0.4) continue;
      if (c.x < bowX && c.x > sternX && takeCoin(c.id, 1)) float('+1', c.x, laneY(S.lanePos) - f.h * sc - 10, '#ffd34d');
    }
    for (const fl of S.floats) { fl.t += dt; fl.y -= 50 * dt; }
    S.floats = S.floats.filter(fl => fl.t < 1.2);
  }

  // ---------- Zeichnen ----------
  function tiled(img, cam, alpha) {
    if (!img.complete || !img.naturalWidth || alpha <= 0) return;
    const sc = VH / img.naturalHeight, tw = img.naturalWidth * sc, off = cam * 0.35;
    ctx.globalAlpha = alpha;
    for (let x = Math.floor(off / tw) * tw - off; x < VW; x += tw) ctx.drawImage(img, Math.floor(x), 0, Math.ceil(tw) + 1, VH);
    ctx.globalAlpha = 1;
  }
  function drawWater(cam, now) {   // leichte Wellenlinien über dem Wasser
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    for (let r = 0; r < 6; r++) {
      const y = 545 + r * 30, sp = 0.6 + r * 0.25, o = (cam * sp + now * 0.02 * (r + 1)) % 140;
      for (let x = -140; x < VW + 140; x += 140) { const xx = x - o + (r % 2) * 70; ctx.beginPath(); ctx.moveTo(xx, y); ctx.quadraticCurveTo(xx + 18, y - 5, xx + 36, y); ctx.stroke(); }
    }
    ctx.restore();
  }
  // Hindernisse: Bilder aus dem Sprite-Sheet (4 Varianten je Art). Breite = o.w, unten auf der Wasserlinie.
  const OBST_W = { ice: 1.15, rock: 1.1, berg: 1.05 };
  function drawObst(o, y, s) {
    const a = IMG['fjord_' + o.kind]; if (!a) return;
    const f = a.frames[o.v % a.frames.length]; if (!f.img.complete || !f.img.naturalWidth) return;
    const w = o.w * OBST_W[o.kind] * s, h = f.h * w / f.w;
    ctx.drawImage(f.img, o.x - w / 2, y + 8 * s - h, w, h);
  }
  // Fische: springende Makrele. Jeder Fisch springt (0,75 s), taucht kurz ab, springt wieder – nacheinander wie ein Schwarm.
  const FISH_JUMP = 0.75, FISH_CYCLE = 1.4;
  function drawFish(fi, y, s, now) {
    const a = IMG.fish_jump; if (!a) return;
    const t = ((now / 1000 + fi.x * 0.0023) % FISH_CYCLE + FISH_CYCLE) % FISH_CYCLE;
    if (t >= FISH_JUMP) return;
    const f = a.frames[Math.min(a.frames.length - 1, Math.floor(t / FISH_JUMP * a.frames.length))];
    if (!f.img.complete || !f.img.naturalWidth) return;
    const sc = s * 0.9, w = f.w * sc, h = f.h * sc;
    ctx.drawImage(f.img, fi.x - w / 2, y + 6 * s - h, w, h);
  }
  function drawWindLines(now) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const y = 120 + k * 55, x = VW - ((now * 0.9 + k * 230) % (VW + 300)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90, y); ctx.stroke(); }
    ctx.restore();
  }
  function drawBoat(now) {
    const fr = IMG.boat.frames, f = fr[Math.floor(S.anim * IMG.boat.fps) % fr.length];   // Wellengang immer gleich schnell, egal wie schnell das Boot fährt
    const s = laneS(S.lanePos), y = laneY(S.lanePos) + 14 * s;
    const vis = S.blink > 0 && Math.floor(S.blink * 14) % 2 ? 0.45 : 1;
    const tilt = Math.sin(now / 600) * 0.02 + (S.rowPulse > 0 ? -0.025 : 0);
    ctx.save(); ctx.translate(S.x, y); ctx.rotate(tilt); drawSprite(f, 0, 0, false, vis, s); ctx.restore();
  }
  function draw(now) {
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
    const f0 = IMG.boat.frames[0];
    const cam = S.x - VW * 0.25;
    ctx.fillStyle = '#7ec0ee'; ctx.fillRect(0, 0, VW, VH);
    const fade = Math.min(1, Math.max(0, (S.x - BRYGGEN_END) / FADE));
    tiled(bgB, cam, 1); tiled(bgF, cam, fade);
    drawWater(cam, now);
    if (S.inWind) drawWindLines(now);
    ctx.save(); ctx.translate(-cam, 0);
    const L = cam - 300, R = cam + VW + 300;
    for (const lane of [0, 1]) {
      const y = LANES[lane].y, s = LANES[lane].s;
      for (const fi of S.fish) if (!fi.got && fi.lane === lane && fi.x > L && fi.x < R) drawFish(fi, y, s, now);
      for (const c of S.coins) if (c.lane === lane && c.x > L && c.x < R && !coinTaken(c.id)) drawCoin(c.x, y - 48 * s + Math.sin(now / 300 + c.x) * 6, now, 46 * s, 'coin', c.x);
      for (const o of S.obst) if (o.lane === lane && o.x > L && o.x < R) drawObst(o, y, s);
      if ((lane === 0 && S.lanePos < 0.5) || (lane === 1 && S.lanePos >= 0.5)) drawBoat(now);
    }
    if (COURSE > L && COURSE < R) {   // Ziel: Steg mit Fahne
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(COURSE, 560, 260, 18); for (let k = 0; k < 5; k++) ctx.fillRect(COURSE + 10 + k * 55, 570, 10, 150);
      ctx.fillStyle = '#5a3a1e'; ctx.fillRect(COURSE + 20, 330, 9, 240);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { ctx.fillStyle = (r + c) % 2 ? '#fff' : '#1a1a1a'; ctx.fillRect(COURSE + 29 + c * 15, 330 + r * 15, 15, 15); }
    }
    ctx.textAlign = 'center'; ctx.font = '700 40px Fredoka, sans-serif';
    for (const fl of S.floats) { ctx.globalAlpha = Math.max(0, 1 - fl.t / 1.2); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeText(fl.text, fl.x, fl.y); ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y); }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Lys sitzt auf einem Haus von Bryggen (bewegt sich mit dem Hintergrund mit)
    const lx = LYS_BRYGGEN[0] - cam * 0.35;
    if (fade < 0.5 && lx > -60 && lx < VW + 60) Lys.at('norway_bergen', lx * SC, LYS_BRYGGEN[1] * SC, LYS_BRYGGEN[2] * SC, LYS_HOOK); else Lys.hide();
    byId('hudTime').textContent = `${t('time')} ${total().toFixed(1)} s`;
    byId('hudStars').textContent = `🐟 ${S.fishGot}`;
    hudCoins(coinsFound(CID, COINS), COINS);
    byId('hudProg').style.width = Math.min(100, S.x / COURSE * 100) + '%';
  }
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pollPad(); if (!paused) update(dt); draw(now);
    raf = requestAnimationFrame(loop);
  }

  // ---------- Bildschirme ----------
  function hudOn(on) {
    ['hud', 'pauseBtn', 'duckBtn', 'actBtn'].forEach(id => byId(id).classList.toggle('on', on));
    if (!on) { hudCoins(); Lys.hide(); }
    cv.style.display = on ? 'block' : 'none'; applyTexts();
  }
  function bindInput() {
    setButtons({ ic: '⇅', lb: 'btnLane' }, { ic: '🚣', lb: 'btnRow' });
    INPUT.on = { duckDown: switchLane, duckUp: () => {}, actDown: row, actUp: () => {}, pause };
  }
  function intro() {
    show('none'); bindInput();
    reset(); hudOn(true); paused = true; running = true; last = performance.now(); raf = requestAnimationFrame(loop);
    const txt = fill(t('boatIntro'));
    dialog(`<div class="panel"><div class="speaker">${esc(t('mika'))}</div><p class="say" style="font-size:18px;margin-top:4px">${esc(txt)}</p>
      <p class="say" style="font-size:15px;margin-top:10px;opacity:.75">${esc(t('boatHelp'))}</p></div>
      <div class="row"><button class="big" id="dlgGo">${esc(t('go'))}</button><button class="soft" id="dlgBack">${esc(t('back'))}</button></div>`);
    speak(txt);
    byId('dlgGo').onclick = () => { audio(); SFX.click(); closeDialog(); paused = false; last = performance.now(); };
    byId('dlgBack').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function pause() {
    if (!running || paused || S.finished) return; paused = true; releaseAll();
    dialog(`<div class="panel"><h2 style="text-shadow:none">${esc(t('pause'))}</h2></div>
      <div class="row"><button class="big" id="pR">${esc(t('resume'))}</button><button class="soft" id="pS">${esc(t('restart'))}</button><button class="soft" id="pB">${esc(t('toCountry'))}</button></div>`);
    byId('pR').onclick = () => { closeDialog(); paused = false; last = performance.now(); };
    byId('pS').onclick = () => { closeDialog(); reset(); paused = false; last = performance.now(); };
    byId('pB').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function rating(tm) { return tm <= PAR ? 3 : tm <= PAR * 1.3 ? 2 : 1; }
  function finish() {
    running = false; cancelAnimationFrame(raf); releaseAll();
    const tm = total(), p = prog('norway', 'bergen'), r = rating(tm);
    const isBest = !p.best || tm < p.best;
    if (isBest) p.best = tm; p.rating = Math.max(p.rating || 0, r); store();
    dialog(`<div class="panel" style="text-align:center"><h2 style="text-shadow:none">${esc(t('finish'))}</h2>
      <div class="stars3">${'<b>★</b>'.repeat(r) + '★'.repeat(3 - r)}</div>
      <p class="say" style="font-size:20px">${esc(t('yourTime'))}: ${tm.toFixed(1)} s ${isBest ? '· ' + esc(t('newBest')) : ''}</p>
      <p class="say" style="font-size:16px">${esc(t('best'))}: ${p.best.toFixed(1)} s · ${esc(t('fishes'))}: ${S.fishGot} · ${esc(t('crashes'))}: ${S.crashes}</p></div>
      <div class="row" style="justify-content:center"><button class="big" id="rN">${esc(t('next'))}</button><button class="soft" id="rA">${esc(t('again'))}</button></div>`);
    speak(`${t('finish')} ${t('yourTime')}: ${tm.toFixed(1)}`);
    byId('rA').onclick = () => { closeDialog(); intro(); };
    byId('rN').onclick = quiz;
  }
  function quiz() { quizDialog('boatQuizQ', 'boatQuizA', 'norway', 'bergen', factCard); }
  function factCard() {
    factDialog('boatFact', 'toCountry', () => { closeDialog(); stop(); show('scrNorway'); });
  }
  function stop() { running = false; cancelAnimationFrame(raf); hudOn(false); releaseAll(); INPUT.on = {}; }

  return { intro };
})();
