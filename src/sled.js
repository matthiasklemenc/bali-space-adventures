// ===== Norwegen – Hundeschlitten-Rennen nach Tromsø (gegen die Zeit) =====
// Kai duckt sich (links halten) und wirft Schneebälle (rechts). Die Schneemänner zielen nur auf Kai.
// Getroffen = +3 s, Schneemann getroffen = −2 s, Leckerli = kurzer Schub (Hunde fressen sie).
// Schneekristalle (immer wieder, zum Verkaufen) und 10 Münzen (jede nur einmal) holt Kai mit dem Körper – geduckt fliegt er unten durch.
const SledRace = (function () {
  const GY = 700;                 // Bodenlinie (bei 720 Bildschirmhöhe)
  const COURSE = 18000;           // Länge der Strecke
  const MAXV = 620;               // Normale Geschwindigkeit
  const BOOSTV = 860;             // Geschwindigkeit mit Leckerli-Schub
  const PENALTY = 3, BONUS = 2;   // Sekunden
  const KAI_W = 0.25;             // Kai steht im hinteren Viertel des Bildes (4 Hunde)
  const PAR = COURSE / MAXV;      // Zeit ohne Treffer und ohne Boni
  const COINS = 10, CID = 'norway.sled.';
  const bg = loadImage('assets/bg/norway_aurora.jpg');
  let S = null, running = false, paused = false, last = 0, raf = 0;
  const LYS_HOOK = { pause: () => { paused = true; releaseAll(); }, resume: () => { paused = false; last = performance.now(); } };   // Lys hält das Spiel an, solange sie offen ist

  function rnd(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

  function build() {
    const snowmen = [], treats = [], crystals = [];
    let x = 2400, i = 0;
    while (x < COURSE - 900) {
      snowmen.push({ x, t: -1, done: false, down: false, s: 0.9 + rnd(i * 3) * 0.18 });
      const n = 3 + Math.floor(rnd(i * 7) * 3);
      if (rnd(i * 5) < 0.7) for (let k = 0; k < n; k++) treats.push({ x: x - 650 + k * 85, got: false });
      if (rnd(i * 13) < 0.75) for (let k = 0; k < 4; k++) crystals.push({ x: x + 420 + k * 95, hi: rnd(i * 17) < 0.5, got: false });
      x += 1100 + rnd(i * 11) * 900; i++;
    }
    // Münzen auf Kopfhöhe kurz vor einem Schneemann: wer sich nicht duckt, bekommt die Münze – aber vielleicht auch den Schneeball
    const coins = [];
    const cx = snowmen.map(s => s.x - 330); cx.unshift(1400);   // eine Münze gleich am Anfang zum Üben
    for (let k = 0; k < COINS; k++) coins.push({ id: CID + k, x: cx[Math.floor(k * cx.length / COINS)] + (k >= cx.length ? 160 : 0) });
    return { snowmen, treats, crystals, coins, balls: [], mine: [], hats: [], floats: [] };
  }

  function reset() {
    S = Object.assign(build(), {
      x: 0, v: 0, time: 0, extra: 0, count: 3.2, finished: false, finT: 0,
      duck: 0, throwT: 0, boost: 0, blink: 0, anim: 0, treatsGot: 0, hits: 0, hatsHit: 0, crystGot: 0,
    });
  }
  const total = () => Math.max(0, S.time + S.extra);

  // ---------- Grössen von Kai und dem Gespann ----------
  // Bilder 1–3: Kai steht, 4–6: Kai in der Hocke (Ducken). Die Hunde laufen in beiden Reihen gleich weiter.
  function frame() { const fr = IMG.kai_sled.frames, k = Math.floor(S.anim * IMG.kai_sled.fps) % 3; return fr[(S.duck > 0.5 && fr.length >= 6 ? 3 : 0) + k]; }
  function kaiBox() {
    const f = IMG.kai_sled.frames[0], left = S.x - f.w * f.ax;
    const h = f.h * (1 - 0.2 * S.duck);    // in der Hocke fliegen die Schneebälle über Kai hinweg
    return { x1: left + 4, x2: left + f.w * KAI_W, top: GY - h, bottom: GY - f.h * 0.35 };
  }
  function dogsBox() { const f = IMG.kai_sled.frames[0], left = S.x - f.w * f.ax; return { x1: left + f.w * 0.45, x2: left + f.w * 0.98 }; }

  // ---------- Steuerung ----------
  function throwBall() {
    if (!S || S.finished || paused || S.count > 0) return;
    const f = IMG.kai_sled.frames[0], left = S.x - f.w * f.ax;
    // Flacher Wurf: trifft Schneemänner, sobald man sie sieht (bis etwa 1300 px weit)
    S.mine.push({ x: left + f.w * 0.26, y: GY - f.h * (S.duck > 0.5 ? 0.62 : 0.7), vx: S.v + 820, vy: -100, r: 13 });
    S.throwT = 0.25; SFX.throw();
  }

  // ---------- Ablauf ----------
  function float(text, x, y, color) { S.floats.push({ text, x, y, t: 0, color }); }
  function update(dt) {
    S.duck += ((INPUT.duck ? 1 : 0) - S.duck) * Math.min(1, dt * 18);
    if (S.count > 0) {
      const before = Math.ceil(S.count); S.count -= dt; const now = Math.ceil(S.count);
      if (now !== before) { if (now > 0) { bigMsg(String(now), 700); SFX.count(); } else { bigMsg(t('go'), 800); SFX.go(); } }
      return;
    }
    if (!S.finished) {
      S.time += dt; S.boost = Math.max(0, S.boost - dt);
      const target = S.boost > 0 ? BOOSTV : MAXV;
      S.v += (target - S.v) * Math.min(1, dt * 1.6);
    } else { S.v *= Math.pow(0.25, dt); S.finT += dt; if (S.finT > 1.6 && running) finish(); }
    S.x += S.v * dt; S.anim += dt * (0.4 + S.v / MAXV);
    S.blink = Math.max(0, S.blink - dt); S.throwT = Math.max(0, S.throwT - dt);
    if (!S.finished && S.x >= COURSE) { S.finished = true; SFX.win(); bigMsg(t('finish'), 1500); }

    const kai = kaiBox(), f0 = IMG.kai_sled.frames[0];
    const headY = GY - f0.h * 0.99;   // Schneebälle fliegen auf Kopfhöhe – geduckt fliegen sie drüber
    // Schneemänner werfen
    for (const s of S.snowmen) {
      if (s.down) continue;
      const dx = s.x - S.x;
      if (s.t < 0 && !s.done && dx > 300 && dx < 1050 && !S.finished) s.t = 0;
      if (s.t >= 0) {
        s.t += dt;
        if (s.t > 0.6 && !s.thrown) {
          s.thrown = true; SFX.throw();
          const sx = s.x - 55 * s.s, sy = GY - 120 * s.s, bs = 380, g = 500;
          const tt = Math.max(0.35, (sx - (kai.x1 + kai.x2) / 2) / (S.v + bs));
          const vy = (headY - sy - 0.5 * g * tt * tt) / tt;
          S.balls.push({ x: sx, y: sy, vx: -bs, vy, g, r: 16 });
        }
        if (s.t > 0.95) { s.t = -1; s.done = true; }
      }
    }
    // Schneebälle der Schneemänner
    for (const b of S.balls) {
      b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > GY - b.r && !b.dead) { b.y = GY - b.r; b.dead = 0.01; }
      if (b.dead) b.dead += dt;
      if (!b.dead && b.x - b.r < kai.x2 && b.x + b.r > kai.x1 && b.y + b.r > kai.top && b.y - b.r < kai.bottom) {
        b.dead = 0.01; if (!S.finished) { S.hits++; S.extra += PENALTY; S.blink = 0.8; SFX.hit(); float(t('penalty'), kai.x2, kai.top - 10, '#ff8a8a'); }
      }
    }
    S.balls = S.balls.filter(b => !(b.dead > 0.6) && b.x > S.x - 1600);
    // Kais Schneebälle
    for (const b of S.mine) {
      b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > GY - b.r && !b.dead) { b.y = GY - b.r; b.dead = 0.01; }
      if (b.dead) { b.dead += dt; continue; }
      for (const s of S.snowmen) {
        if (s.down) continue;
        const sf = IMG.snowman.frames[0], w = sf.w * s.s * 0.92, h = sf.h * s.s * 0.92;
        if (b.x > s.x - w * 0.75 && b.x < s.x + w * 0.35 && b.y > GY - h && b.y < GY) {
          b.dead = 0.01; s.down = true; s.t = -1; S.hatsHit++; if (!S.finished) S.extra -= BONUS;
          SFX.right(); float(t('bonus'), s.x, GY - h - 20, '#7dffb8'); break;
        }
      }
    }
    S.mine = S.mine.filter(b => !(b.dead > 0.5) && b.x < S.x + 2500);
    for (const h of S.hats) { h.vy += 1400 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += dt * 9; }
    S.hats = S.hats.filter(h => h.y < VH + 200);
    // Leckerli
    const dogs = dogsBox();
    for (const tr of S.treats) if (!tr.got && tr.x > dogs.x1 && tr.x < dogs.x2) { tr.got = true; S.treatsGot++; S.boost = 1.6; SFX.star(); }
    // Schneekristalle und Münzen: berührt Kais Körper (geduckt ist er kleiner)
    const hitKai = (x, y, r) => x + r > kai.x1 && x - r < kai.x2 && y + r > kai.top + 10 && y - r < kai.bottom;
    for (const c of S.crystals) if (!c.got && hitKai(c.x, crystalY(c), c.hi ? 10 : 18)) { c.got = true; S.crystGot++; addItem('crystal', 1); tone(1760, 0.12, 'triangle', 0.08); }
    for (const c of S.coins) if (!coinTaken(c.id) && hitKai(c.x, coinY(), 10) && takeCoin(c.id, 1)) float('+1', c.x, coinY() - 40, '#ffd34d');
    for (const fl of S.floats) { fl.t += dt; fl.y -= 50 * dt; }
    S.floats = S.floats.filter(fl => fl.t < 1.2);
  }

  // Münzen und obere Kristalle schweben auf Mützenhöhe: wer sich duckt, verpasst sie
  const coinY = () => GY - IMG.kai_sled.frames[0].h * 0.97;
  const crystalY = c => GY - IMG.kai_sled.frames[0].h * (c.hi ? 0.97 : 0.55);
  function drawCrystal(x, y, now) {
    const f = IMG.icon_crystal && IMG.icon_crystal.frames[0]; if (!f) return;
    ctx.save(); ctx.shadowColor = 'rgba(180,230,255,.9)'; ctx.shadowBlur = 12;
    ctx.translate(x, y + Math.sin(now / 280 + x) * 4); ctx.rotate(Math.sin(now / 700 + x) * 0.3);
    drawSprite(f, 0, 19, false, 1, 38 / f.h); ctx.restore();
  }
  // ---------- Zeichnen ----------
  function drawBg(cam) {
    ctx.fillStyle = '#061430'; ctx.fillRect(0, 0, VW, VH);
    if (bg.complete && bg.naturalWidth) {
      const sc = VH / bg.naturalHeight, tw = bg.naturalWidth * sc, off = cam * 0.35;
      const i = Math.floor(off / tw);
      for (let x = i * tw - off; x < VW; x += tw) ctx.drawImage(bg, Math.floor(x), 0, Math.ceil(tw) + 1, VH);
    }
    const g = ctx.createLinearGradient(0, GY - 18, 0, VH);
    g.addColorStop(0, 'rgba(236,246,255,0)'); g.addColorStop(0.3, 'rgba(236,246,255,.96)'); g.addColorStop(1, '#c4dbf0');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, VH);
    const o = cam % 40;
    for (let x = -40; x <= VW + 40; x += 40) ctx.lineTo(x - o, GY - 14 + Math.sin((x - o + cam) * 0.008) * 4);
    ctx.lineTo(VW, VH); ctx.fill();
  }
  function drawTreat(x, y, now) {   // Hundeknochen
    ctx.save(); ctx.translate(x, y + Math.sin(now / 250 + x) * 4); ctx.rotate(-0.25);
    ctx.shadowColor = 'rgba(255,220,120,.9)'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#fff4dc'; ctx.strokeStyle = '#c99a5b'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(-20, -6, 40, 12, 5);
    for (const [cx, cy] of [[-21, -7], [-21, 7], [21, -7], [21, 7]]) { ctx.moveTo(cx + 8, cy); ctx.arc(cx, cy, 8, 0, Math.PI * 2); }
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  function drawBall(b) {
    ctx.save(); ctx.globalAlpha = b.dead ? Math.max(0, 1 - b.dead * 2) : 1;
    const g = ctx.createRadialGradient(b.x - 4, b.y - 5, 2, b.x, b.y, b.r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#bcd3ea');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.dead ? b.r * (1 + b.dead * 2) : b.r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function drawFlag(x) {
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(x, GY - 230, 9, 232);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { ctx.fillStyle = (r + c) % 2 ? '#fff' : '#1a1a1a'; ctx.fillRect(x + 9 + c * 15, GY - 230 + r * 15, 15, 15); }
  }
  const HAT = 0.36; // oberer Teil des Schneemann-Bildes = Hut
  function drawSnowman(s) {
    const fr = IMG.snowman.frames, sc = s.s * 0.92;
    if (s.down) {   // getroffen: kippt nach hinten um und verschwindet (bis es ein Bild ohne Hut gibt)
      s.fall = Math.min(1, (s.fall || 0) + 1 / 60);
      ctx.save(); ctx.translate(s.x + 20, GY - 4); ctx.rotate(s.fall * 1.35); ctx.globalAlpha = 1 - Math.max(0, s.fall - 0.6) / 0.4;
      drawSprite(fr[0], -20, 0, false, undefined, sc); ctx.restore();
      return;
    }
    const f = s.t < 0 ? fr[0] : fr[Math.min(fr.length - 1, Math.floor(s.t / 0.95 * fr.length))];
    drawSprite(f, s.x, GY - 4, false, 1, sc);
    if (s.t >= 0 && s.t < 0.6) {   // Warnung: gleich wirft er
      ctx.save(); ctx.font = '700 46px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd34d';
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 5; const y = GY - f.h * sc - 20 - Math.sin(s.t * 20) * 4;
      ctx.strokeText('!', s.x - 10, y); ctx.fillText('!', s.x - 10, y); ctx.restore();
    }
  }
  function drawHat(h) {
    const f = IMG.snowman.frames[0]; if (!f.img.complete) return;
    const sc = h.s * 0.92, w = f.w * sc, hh = f.h * sc * HAT, iw = f.img.naturalWidth, ih = f.img.naturalHeight;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot);
    ctx.drawImage(f.img, 0, 0, iw, ih * HAT, -w / 2, -hh / 2, w, hh); ctx.restore();
  }
  // Stehendes Gespann (Start-Countdown und im Ziel). Gemessen: Kufe im Laufbild ab x 10.5, 7.5 über Unterkante;
  // im Standbild ab x 13.5, 3.5 über Unterkante, Kufe 2 % länger -> gleich gross und genau an dieselbe Stelle setzen.
  const ST_SC = 301 / 306;
  function standing() { return IMG.kai_sled_stand && (S.count > 0 || (S.finished && S.v < 140)); }
  function drawSled(f, alpha) {
    if (!f.img.complete || !f.img.naturalWidth) return;
    if (standing()) {
      const st = IMG.kai_sled_stand.frames[0], fr = IMG.kai_sled.frames[0];
      const x = S.x - fr.w * fr.ax + 10.5 + ST_SC * (st.w * st.ax - 13.5), y = GY + 4 - 7.5 + ST_SC * 3.5;
      drawSprite(st, x, y, false, alpha, ST_SC); return;
    }
    drawSprite(f, S.x, GY + 4, false, alpha);
  }
  function draw(now) {
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
    const f0 = IMG.kai_sled.frames[0];
    const cam = S.x - f0.w * f0.ax - VW * 0.2;
    drawBg(cam);
    ctx.save(); ctx.translate(-cam, 0);
    const L = cam - 300, R = cam + VW + 300;
    for (const tr of S.treats) if (!tr.got && tr.x > L && tr.x < R) drawTreat(tr.x, GY - 22, now);
    for (const c of S.crystals) if (!c.got && c.x > L && c.x < R) drawCrystal(c.x, crystalY(c), now);
    for (const c of S.coins) if (c.x > L && c.x < R && !coinTaken(c.id)) drawCoin(c.x, coinY(), now, 42, 'coin', c.x);
    if (COURSE > L && COURSE < R) drawFlag(COURSE);
    for (const s of S.snowmen) if (s.x > L && s.x < R) drawSnowman(s);
    const f = frame();
    ctx.fillStyle = 'rgba(40,70,110,.22)'; ctx.beginPath(); ctx.ellipse(S.x - f.w * f.ax + f.w / 2, GY + 3, f.w * 0.48, 8, 0, 0, Math.PI * 2); ctx.fill();
    drawSled(f, S.blink > 0 && Math.floor(S.blink * 14) % 2 ? 0.45 : 1);
    if (S.boost > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, S.boost); ctx.fillStyle = 'rgba(255,255,255,.7)';
      for (let k = 0; k < 6; k++) { const yy = GY - 20 - k * 22, xx = S.x - f.w * f.ax - 30 - ((now / 3 + k * 47) % 80); ctx.fillRect(xx, yy, 40, 3); } ctx.restore(); }
    for (const b of S.balls) drawBall(b);
    for (const b of S.mine) drawBall(b);
    ctx.textAlign = 'center'; ctx.font = '700 40px Fredoka, sans-serif';
    for (const fl of S.floats) { ctx.globalAlpha = Math.max(0, 1 - fl.t / 1.2); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeText(fl.text, fl.x, fl.y); ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y); }
    ctx.globalAlpha = 1;
    ctx.restore();
    // Lys steht am Start vor den Huskys im Schnee (bleibt dort stehen, wenn das Rennen losgeht)
    const lx = -f0.w * f0.ax + f0.w * 0.98 + 75 - cam;
    if (lx > -60 && lx < VW + 60) Lys.at('norway_sled', lx * SC, (GY + 2) * SC, 80 * SC, LYS_HOOK); else Lys.hide();
    byId('hudTime').textContent = `${t('time')} ${total().toFixed(1)} s`;
    byId('hudStars').textContent = `🦴 ${S.treatsGot} · ❄ ${S.crystGot}`;
    hudCoins(coinsFound(CID, COINS), COINS);
    byId('hudProg').style.width = Math.min(100, S.x / COURSE * 100) + '%';
  }
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pollPad();
    if (!paused) update(dt);
    draw(now);
    raf = requestAnimationFrame(loop);
  }

  // ---------- Bildschirme ----------
  function hudOn(on) {
    ['hud', 'pauseBtn', 'duckBtn', 'actBtn'].forEach(id => byId(id).classList.toggle('on', on));
    if (!on) { hudCoins(); Lys.hide(); }
    cv.style.display = on ? 'block' : 'none';
    applyTexts();
  }
  function bindInput() { setButtons({ ic: '⬇', lb: 'btnDuck' }, { ic: '❄', lb: 'btnThrow' }); INPUT.on = { duckDown: () => {}, duckUp: () => {}, actDown: throwBall, actUp: () => {}, pause }; }
  function intro() {
    show('none'); bindInput();
    reset(); hudOn(true); paused = true; running = true; last = performance.now(); raf = requestAnimationFrame(loop);
    const txt = fill(t('sledIntro'));
    dialog(`<div class="panel"><div class="speaker">${esc(t('mika'))}</div><p class="say" style="font-size:18px;margin-top:4px">${esc(txt)}</p>
      <p class="say" style="font-size:15px;margin-top:10px;opacity:.75">${esc(t('sledHelp'))}</p></div>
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
  byId('pauseBtn').addEventListener('click', () => { if (INPUT.on.pause) INPUT.on.pause(); });
  function rating(time) { return time <= PAR * 0.95 ? 3 : time <= PAR * 1.2 ? 2 : 1; }
  function finish() {
    running = false; cancelAnimationFrame(raf); releaseAll();
    const tm = total(), p = prog('norway', 'sled'), r = rating(tm);
    const isBest = !p.best || tm < p.best;
    if (isBest) p.best = tm; p.rating = Math.max(p.rating || 0, r); store();
    const st = '<b>★</b>'.repeat(r) + '★'.repeat(3 - r);
    dialog(`<div class="panel" style="text-align:center"><h2 style="text-shadow:none">${esc(t('finish'))}</h2>
      <div class="stars3">${st}</div>
      <p class="say" style="font-size:20px">${esc(t('yourTime'))}: ${tm.toFixed(1)} s ${isBest ? '· ' + esc(t('newBest')) : ''}</p>
      <p class="say" style="font-size:16px">${esc(t('best'))}: ${p.best.toFixed(1)} s · ${esc(t('hatsHit'))}: ${S.hatsHit} · ${esc(t('hitsTaken'))}: ${S.hits} · ${esc(t('treats'))}: ${S.treatsGot} · ${esc(t('crystals'))}: ${S.crystGot}</p></div>
      <div class="row" style="justify-content:center"><button class="big" id="rN">${esc(t('next'))}</button><button class="soft" id="rA">${esc(t('again'))}</button></div>`);
    speak(`${t('finish')} ${t('yourTime')}: ${tm.toFixed(1)}`);
    byId('rA').onclick = () => { closeDialog(); intro(); };
    byId('rN').onclick = () => quiz();
  }
  function quiz() { quizDialog('quizQ', 'quizA', 'norway', 'sled', factCard); }
  function factCard() {
    factDialog('fact', 'toCountry', () => { closeDialog(); stop(); show('scrNorway'); });
  }
  function stop() { running = false; cancelAnimationFrame(raf); hudOn(false); releaseAll(); INPUT.on = {}; }

  return { intro };
})();
