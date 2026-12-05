// ===== Norwegen – Troll: Verfolgung im Bergwald + Bosskampf in der Troll-Höhle =====
// Links ◀ ▶ laufen, rechts springen (halten = höher). 5 Herzen.
// Wald: Der Trollkönig klaut Abus Kamera und rennt davon. Höhle: Seile unter den Luken ziehen -> Sonnenstrahl -> Troll wird zu Stein (3x).
const TrollWorld = (function () {
  const FOREST_LEN = 7200, GYF = 645;           // Bodenlinie Wald
  const GYC = 628;                              // Bodenlinie Höhle
  const CAVE_W = 2013;                          // Breite des Höhlenbildes bei 720 Höhe
  const HATCH_X = [433, 1006, 1590], ROPE_TOP = 165, ROPE_BOTTOM = GYC - 205;
  const COLORS = ['#ff4d4d', '#ffd23f', '#3fa8ff'];        // rot, gelb, blau
  const BTN = [{ x: 120, y: GYC - 300 }, { x: 215, y: GYC - 300 }, { x: 310, y: GYC - 300 }];  // Wandknöpfe (mit dem Kopf anspringen)
  const WALK = 360, GRAV = 2300, HEARTS = 5;
  const FCOINS = 10, FCID = 'norway.forest.', CCOINS = 5, CCID = 'norway.cave.';
  // Höhle: 2 Münzen am Boden, 3 hoch in der Luft (springen oder vom Seil aus holen)
  const CAVE_COINS = [[640, GYC - 70], [1300, GYC - 70], [720, GYC - 330], [1290, GYC - 330], [1820, GYC - 300]];
  const bgF = loadImage('assets/bg/bergwald.jpg'), bgC = loadImage('assets/bg/trollhoehle.jpg');
  const off = document.createElement('canvas'), octx = off.getContext('2d');
  let S = null, running = false, paused = false, last = 0, raf = 0;
  const LYS_HOOK = { pause: () => { paused = true; releaseAll(); }, resume: () => { paused = false; last = performance.now(); } };   // Lys hält das Spiel an, solange sie offen ist
  const LYS_CAVE = [1745, 402, 110];   // Lys in der Höhle auf dem bemoosten Felsen rechts: x, unten, Höhe

  function rnd(n) { const x = Math.sin(n * 57.3) * 43758.5453; return x - Math.floor(x); }
  function newKai(x, gy) { return { x, y: gy, vx: 0, vy: 0, ground: true, face: 1, charging: false, charge: 0, land: 0, dist: 0, blink: 0 }; }

  // ---------- Wald ----------
  function buildForest() {
    const obst = []; let x = 1500, i = 0;
    while (x < FOREST_LEN - 600) {
      // 4 Hindernisse aus dem Sprite-Sheet "Verschneite Baumstämme und Steine": 2 Stämme, 2 Steine
      // feste, gemischte Reihenfolge: zuerst die kleinen, der grosse Stein kommt erst später
      const kind = ['obst_log2', 'obst_rock2', 'obst_log1', 'obst_rock1', 'obst_log2', 'obst_rock2', 'obst_rock1', 'obst_log1'][i % 8];
      const f = IMG[kind].frames[0];
      obst.push({ x, w: f.w * 0.86, h: f.h - 4, kind });   // Kollision etwas kleiner als das Bild (weicher Schnee, Ränder)
      x += 520 + rnd(i * 3) * 420; i++;
    }
    return obst;
  }
  // Wald-Münzen: über jedem Hindernis (beim Drüberspringen) und ein paar hoch zwischen den Hindernissen
  function forestCoins(obst) {
    const c = obst.map(o => [o.x, GYF - o.h - 75]);
    for (let k = 0; c.length < FCOINS; k++) { const a = obst[1 + k * 3] || obst[0], b = obst[2 + k * 3] || a; c.push([(a.x + b.x) / 2, GYF - 230]); }
    return c.slice(0, FCOINS).map((p, i) => ({ id: FCID + i, x: p[0], y: p[1] }));
  }
  function grabCoins(list) {
    const k = S.kai;
    for (const c of list) if (!coinTaken(c.id) && Math.abs(k.x - c.x) < 40 && c.y > k.y - 185 && c.y < k.y + 15 && takeCoin(c.id, 1)) float('+1', c.x, c.y - 30, '#ffd34d');
  }
  function startForest() {
    const obst = buildForest();
    S = { phase: 'forest', kai: newKai(160, GYF), hearts: S ? S.hearts : HEARTS, obst, coins: forestCoins(obst), balls: [], floats: [],
      troll: null, stolen: false, throwT: 3, anim: 0, endT: 0 };
    S.hearts = HEARTS;
  }
  // ---------- Höhle ----------
  function startCave() {
    S = { phase: 'cave', kai: newKai(220, GYC), hearts: HEARTS, balls: [], floats: [], icicles: [], anim: 0,
      coins: CAVE_COINS.map((p, i) => ({ id: CCID + i, x: p[0], y: p[1] })),
      hatches: HATCH_X.map((x, i) => ({ x, open: 0, cool: 0, col: COLORS[i], press: 0 })),
      swing: null,
      boss: { x: 1590, face: -1, state: 'wait', t: 0, target: 2, at: 2, stone: 0, next: 1.2, won: 0, attacked: false } };
  }

  // ---------- Kai ----------
  function jumpDown() { const k = S && S.kai; if (!k || paused || busy()) return; if (S.swing) { releaseSwing(); return; } if (k.ground) { k.charging = true; k.charge = 0; } }
  function jumpUp() {
    const k = S && S.kai; if (!k || !k.charging) return; k.charging = false; if (!k.ground) return;
    if (k.charge >= 10) { superJump(); return; }
    const f = Math.min(k.charge / 0.35, 1); k.vy = -(620 + 440 * f); k.ground = false; SFX.jump();
  }
  // Spass: länger als 10 Sekunden aufladen -> Kai springt aus dem Computer heraus
  function superJump() {
    const k = S.kai; k.vy = -1300; k.ground = false; k.gone = true; k.goneT = 0;
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'square', 0.08), i * 70));
  }
  function goneStep(dt) {   // Kai fliegt nach oben weg; ist er weg, kommt die Nachricht
    const k = S.kai; k.y += k.vy * dt; k.goneT += dt;
    if (k.goneT > 1.1 && !k.told) { k.told = true; k.calls = 0; paused = true; releaseAll(); goneDialog('kaiGone'); Voice.listen(callKai); }
  }
  // Nachricht: Kai ist weg. Mit Mikrofon: rufen. Sonst (oder zusätzlich): Knopf.
  function goneDialog(key) {
    const v = Voice.ok(), txt = fill(t(key)) + (v ? ' ' + fill(t('kaiCall' + (S.kai.calls ? '2' : '1'))) : '');
    dialog(`<div class="panel">${spk(txt)}<div class="speaker">${esc(t('mika'))}</div><p class="say" style="font-size:19px;margin-top:4px">${esc(txt)}</p>
      ${v ? `<p class="mic" id="micHint">🎤 ${esc(t('listening'))}</p>` : ''}</div>
      <div class="row"><button class="big" id="goneOk">${esc(fill(t('kaiFound')))}</button></div>`);
    speak(txt);
    byId('goneOk').onclick = () => callKai();
  }
  // Rufen oder Knopf: 1. Mal schaut Kai kopfüber von oben herein und verschwindet wieder, 2. Mal fällt er herunter
  function callKai() {
    const k = S.kai; if (!k.gone || k.peek) return;
    k.calls = (k.calls || 0) + 1; closeDialog(); stopSpeak();
    if (k.calls === 1) {
      k.peek = { t0: performance.now() }; tone(880, 0.12, 'sine', 0.07); setTimeout(() => tone(660, 0.12, 'sine', 0.07), 140);
      setTimeout(() => { k.peek = null; if (k.gone) goneDialog('kaiPeeked'); }, PEEK_T * PEEKS.length * 1000 + 200);
      return;
    }
    Voice.stop();   // Kai fällt von oben wieder herunter, genau dort, wo er weggesprungen ist
    k.gone = false; k.told = false; k.calls = 0; k.y = -260; k.vy = 0; k.ground = false; k.blink = 1.2;
    paused = false; last = performance.now(); SFX.star();
  }
  // Kai hängt kopfüber von oben herein: Mitte, dann weiter rechts, dann weiter links – danach kommt er nicht mehr.
  // Sichtbar ist nur die untere Hälfte (Kopf, Arme, Oberkörper); Beine, Balken und Ketten bleiben oben ausserhalb.
  const PEEKS = [0.5, 0.74, 0.27], PEEK_T = 1.6;
  function drawPeek() {
    const k = S.kai, f = (IMG.kai_hang || IMG.kai_stand).frames[0], e = (performance.now() - k.peek.t0) / 1000;
    const i = Math.floor(e / PEEK_T); if (i >= PEEKS.length) return;
    const p = e - i * PEEK_T;   // 0–0.35 rein, bis 1.05 schauen, bis 1.3 schnell raus, dann kurz nichts
    const show = p < 0.35 ? p / 0.35 : p < 1.05 ? 1 : p < 1.3 ? 1 - (p - 1.05) / 0.25 : 0; if (show <= 0) return;
    const d = f.h * 0.55 * (1 - Math.pow(1 - show, 2)), wig = p > 0.35 && p < 1.05 ? Math.sin(p * 10) * 0.06 : 0;
    ctx.save(); ctx.translate(VW * PEEKS[i], 0); ctx.rotate(wig); drawSprite(f, 0, d, false, 1); ctx.restore();
  }
  const busy = () => S.phase === 'cave' && S.boss.won > 0;
  // Höhe der Oberfläche jedes Hindernisses, alle 4 px gemessen (aus den Bildern berechnet)
  const PROFILE = {"obst_log1": [27, 42, 54, 58, 60, 61, 62, 62, 61, 60, 61, 61, 60, 60, 58, 56, 56, 55, 54, 56, 56, 56, 56, 56, 54, 54, 55, 56, 56, 56, 56, 56, 58, 60, 60, 60, 59, 58, 58, 58, 57, 54, 53, 50, 42, 37, 35], "obst_log2": [21, 38, 42, 44, 46, 46, 47, 46, 46, 46, 46, 46, 46, 44, 44, 44, 44, 44, 47, 48, 49, 49, 49, 49, 49, 49, 44, 44, 44, 44, 43, 41, 40, 32, 15], "obst_rock1": [28, 59, 64, 72, 77, 80, 84, 88, 90, 92, 94, 94, 95, 96, 96, 98, 98, 98, 98, 96, 95, 94, 92, 88, 84, 82, 80, 77, 72, 60, 30], "obst_rock2": [15, 24, 28, 30, 34, 38, 40, 43, 45, 46, 48, 48, 50, 50, 52, 53, 54, 55, 56, 56, 56, 55, 55, 55, 55, 54, 54, 52, 52, 50, 49, 48, 46, 43, 40, 36, 32, 30, 26, 20]};
  const SINK = 9;   // Kai sinkt etwas in den Schnee ein (sonst sieht er schwebend aus)
  function surfaceOf(o, x, gy) {   // y der Oberfläche bei x (oder gy, wenn kein Hindernis)
    const f = IMG[o.kind] && IMG[o.kind].frames[0], P = PROFILE[o.kind]; if (!f || !P) return gy;
    const u = (x - (o.x - f.w / 2)) / 4; if (u < 0 || u > P.length - 1) return gy;
    const i = Math.floor(u), t = u - i, h = P[i] + (P[Math.min(i + 1, P.length - 1)] - P[i]) * t;
    return gy + 6 - h + SINK;
  }
  function surface(solids, x, gy) {   // Kais Füsse sind etwa 24 px breit: die höchste Stelle darunter zählt
    let y = gy;
    for (const o of solids) for (const dx of [-6, 0, 6]) y = Math.min(y, surfaceOf(o, x + dx, gy));
    return y;
  }
  function moveKai(dt, gy, minX, maxX, solids) {
    const k = S.kai;
    if (k.gone) { goneStep(dt); return; }
    const dir = busy() ? 0 : (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0);
    if (dir) k.face = dir;
    const target = dir * WALK * (k.charging ? 0.6 : 1);
    k.vx += (target - k.vx) * Math.min(1, dt * (k.ground ? 14 : 6));
    if (k.charging) k.charge += dt;
    const ox = k.x; k.x += k.vx * dt; k.x = Math.max(minX, Math.min(maxX, k.x));
    // Hindernisse: Kai steht genau auf der Oberfläche (Schnee, runder Stein) und steigt flache Stellen hinauf.
    // Steile Kanten blockieren von der Seite – dort muss man springen.
    let floor = surface(solids, k.x, gy);
    const rise = k.y - floor, step = Math.abs(k.x - ox);
    if (k.ground ? rise > step * 0.8 + 1 : rise > 4) {   // zu steil zum Hinaufgehen (oder von der Seite angesprungen) -> stehen bleiben
      k.x = ox; k.vx = 0; floor = surface(solids, k.x, gy);
    }
    if (!k.ground || k.y < floor) { k.vy += GRAV * dt; k.y += k.vy * dt; k.ground = false; }
    if (k.y >= floor) { if (!k.ground && k.vy > 0) k.land = 0.12; k.y = floor; k.vy = 0; k.ground = true; }
    k.dist += Math.abs(k.x - ox); k.land = Math.max(0, k.land - dt); k.blink = Math.max(0, k.blink - dt);
  }
  function hurt(x) {
    const k = S.kai; if (k.blink > 0) return; S.swing = null; k.blink = 1.3; S.hearts--; SFX.hit();
    k.vx = (k.x < x ? -1 : 1) * 300; k.vy = -420; k.ground = false;
    float('−❤', k.x, k.y - 190, '#ff8a8a');
    if (S.hearts <= 0) setTimeout(lost, 500);
  }
  function float(text, x, y, color) { S.floats.push({ text, x, y, t: 0, color }); }
  function kaiFrame() {
    const k = S.kai, J = IMG.kai_jump.frames;
    if (S.swing) return J[3];
    if (k.charging && k.ground) return J[0];
    if (!k.ground) return k.vy < -420 ? J[2] : k.vy < -120 ? J[3] : k.vy < 160 ? J[4] : J[5];
    if (k.land > 0) return J[6];
    if (Math.abs(k.vx) < 30) return IMG.kai_stand.frames[0];
    const W = IMG.kai_walk.frames; return W[Math.floor(k.dist / 30) % W.length];
  }
  function drawKai() {
    if (S.kai.gone) {   // Kai saust nach oben aus dem Bild; erst wenn er oben draussen ist, wird nichts mehr gezeichnet
      const k = S.kai; if (k.told || k.y < -400) return;
      drawSprite(IMG.kai_jump.frames[2], k.x, k.y + 2, k.face < 0, 1); return;
    }
    const k = S.kai, vis = k.blink > 0 && Math.floor(k.blink * 14) % 2 ? 0.35 : 1;
    const gy = S.phase === 'forest' ? surface(S.obst, k.x, GYF) : GYC;   // Schatten auf dem Hindernis, wenn Kai darüber ist
    ctx.fillStyle = 'rgba(30,40,60,.25)'; ctx.beginPath(); ctx.ellipse(k.x, gy + 2, 34 * (1 - Math.min((gy - k.y) / 500, 0.5)), 7, 0, 0, Math.PI * 2); ctx.fill();
    const shake = k.charging && k.charge >= 10 ? Math.sin(performance.now() / 18) * 4 : 0;   // nach 10 s zittert Kai vor Kraft
    drawSprite(kaiFrame(), k.x + shake, k.y + 2, k.face < 0, vis);
  }
  function drawBall(b) {
    const g = ctx.createRadialGradient(b.x - 4, b.y - 5, 2, b.x, b.y, b.r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#bcd3ea');
    ctx.globalAlpha = b.dead ? Math.max(0, 1 - b.dead * 2) : 1; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.dead ? b.r * (1 + b.dead * 2) : b.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  }
  function stepBalls(dt, gy) {
    const k = S.kai;
    for (const b of S.balls) {
      b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > gy - b.r && !b.dead) { b.y = gy - b.r; b.dead = 0.01; }
      if (b.dead) { b.dead += dt; continue; }
      if (Math.abs(b.x - k.x) < 30 + b.r && b.y > k.y - 160 && b.y < k.y) { b.dead = 0.01; hurt(b.x); }
    }
    S.balls = S.balls.filter(b => !(b.dead > 0.5));
  }
  // Wurf in hohem Bogen auf Kais Position
  function lob(x, y, tx, gy, speed) {
    const dx = tx - x, tt = Math.max(0.7, Math.min(1.4, Math.abs(dx) / (speed || 650)));
    S.balls.push({ x, y, vx: dx / tt, vy: ((gy - 60) - y - 0.5 * 1100 * tt * tt) / tt, r: 16 });
    SFX.throw();
  }

  // ---------- Update Wald ----------
  function updateForest(dt) {
    const k = S.kai;
    moveKai(dt, GYF, 60, FOREST_LEN + 200, S.obst);
    if (!S.stolen && k.x > 650) {
      S.stolen = true; paused = true; releaseAll();
      S.troll = { x: k.x + 420, t: 0, mode: 'show' };
      speech(t('trollKing'), t('trollSteal'), () => { S.troll.mode = 'run'; bigMsg(t('chaseHint'), 1600); });
    }
    const tr = S.troll;
    if (tr && tr.mode === 'run') {
      const want = Math.min(FOREST_LEN + 120, k.x + 560);
      const v = Math.max(120, Math.min(430, (want - tr.x) * 1.8));
      tr.x += v * dt; tr.t += dt * v / 300;
      S.throwT -= dt;
      if (S.throwT <= 0 && tr.x < FOREST_LEN - 200 && tr.x - k.x < 900) { S.throwT = 2.4 + rnd(tr.x) * 1.8; lob(tr.x - 40, GYF - 170, k.x + k.vx * 0.9, GYF, 600); }
      if (tr.x >= FOREST_LEN + 100) tr.mode = 'gone';
    }
    stepBalls(dt, GYF); grabCoins(S.coins);
    if (k.x >= FOREST_LEN) { S.endT += dt; if (S.endT > 0.3 && running) toCave(); }
  }
  function drawForest(now) {
    const k = S.kai, cam = Math.max(0, k.x - VW * 0.32);
    ctx.fillStyle = '#9fd0f5'; ctx.fillRect(0, 0, VW, VH);
    if (bgF.complete && bgF.naturalWidth) {
      const sc = VH / bgF.naturalHeight, tw = bgF.naturalWidth * sc, o = cam * 0.55;
      // abwechselnd normal und gespiegelt aneinanderhängen -> keine Nahtstelle (Bild: tools/make_bg.py "bergwald")
      let n = Math.floor(o / tw);
      for (let x = n * tw - o; x < VW; x += tw, n++) {
        if (n % 2) { ctx.save(); ctx.translate(Math.floor(x) + Math.ceil(tw), 0); ctx.scale(-1, 1); ctx.drawImage(bgF, 0, 0, Math.ceil(tw) + 1, VH); ctx.restore(); }
        else ctx.drawImage(bgF, Math.floor(x), 0, Math.ceil(tw) + 1, VH);
      }
    }
    ctx.save(); ctx.translate(-cam, 0);
    const L = cam - 300, R = cam + VW + 300;
    // Höhleneingang am Ende
    if (FOREST_LEN + 200 > L) {
      const x = FOREST_LEN + 200;
      if (IMG.cave_entrance) drawSprite(IMG.cave_entrance.frames[0], x, GYF + 6, false);   // Bild: tools/sprites.json "cave_entrance"
    }
    for (const o of S.obst) if (o.x > L && o.x < R) drawObst(o);
    for (const c of S.coins) if (c.x > L && c.x < R && !coinTaken(c.id)) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 5, now, 44, 'coin', c.x);
    const tr = S.troll;
    if (tr && tr.mode !== 'gone') {
      if (tr.mode === 'show') { const fr = IMG.troll_camera.frames; drawSprite(fr[Math.floor(now / 160) % fr.length], tr.x, GYF + 4, false); }
      else { const fr = IMG.troll_run_cam.frames; drawSprite(fr[Math.floor(tr.t * 3) % fr.length], tr.x, GYF + 4, true); }
    }
    drawKai();
    for (const b of S.balls) drawBall(b);
    drawFloats();
    ctx.restore();
    hud(Math.min(100, k.x / FOREST_LEN * 100));
  }
  function drawObst(o) {
    const f = IMG[o.kind].frames[0], b = 6;   // Unterkante leicht im Schnee versenkt
    ctx.fillStyle = 'rgba(30,40,60,.18)'; ctx.beginPath(); ctx.ellipse(o.x, GYF + 2, f.w * 0.48, 7, 0, 0, Math.PI * 2); ctx.fill();
    drawSprite(f, o.x - f.w * (0.5 - f.ax), GYF + b);
  }

  // ---------- Update Höhle ----------
  function openHatch(i) { const h = S.hatches[i]; if (h.open > 0 || h.cool > 0) return false; h.open = 2.6; tone(880, 0.4, 'triangle', 0.08, 1320); return true; }
  function updateSwing(dt) {
    const k = S.kai, sw = S.swing;
    const pump = (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0);
    sw.w += (-(GRAV / sw.L) * Math.sin(sw.a) + pump * 2.2) * dt; sw.w *= Math.pow(0.85, dt);
    sw.a = Math.max(-1.25, Math.min(1.25, sw.a + sw.w * dt));
    k.x = sw.ax + Math.sin(sw.a) * sw.L; k.y = ROPE_TOP + Math.cos(sw.a) * sw.L + 150;
    k.face = sw.w >= 0 ? 1 : -1; k.vx = 0; k.vy = 0; k.ground = false;
  }
  function releaseSwing() {
    const k = S.kai, sw = S.swing; if (!sw) return;
    k.vx = sw.w * sw.L * Math.cos(sw.a) * 1.15; k.vy = -sw.w * sw.L * Math.sin(sw.a) * 1.15 - 520;
    S.swing = null; sw.h.regrab = 0.6; SFX.jump();
  }
  function updateCave(dt) {
    const k = S.kai, B = S.boss;
    for (const h of S.hatches) { h.cool = Math.max(0, h.cool - dt); h.press = Math.max(0, h.press - dt); h.regrab = Math.max(0, (h.regrab || 0) - dt); if (h.open > 0) { h.open -= dt; if (h.open <= 0) h.cool = 1; } }
    if (S.swing) updateSwing(dt);
    else {
      moveKai(dt, GYC, 70, CAVE_W - 70, []);
      // Liane: im Sprung ans Seil -> festhalten und schwingen (Luke geht dabei auf)
      if (!k.ground && !busy()) for (let i = 0; i < 3; i++) {
        const h = S.hatches[i], hand = k.y - 150;
        if (!h.regrab && Math.abs(k.x - h.x) < 45 && hand > ROPE_TOP + 60 && hand < ROPE_BOTTOM + 10) {
          const L = Math.max(120, hand - ROPE_TOP), a = Math.asin(Math.max(-0.9, Math.min(0.9, (k.x - h.x) / L)));
          S.swing = { ax: h.x, L, a, w: (k.vx / L) * 1.1, h }; k.charging = false; openHatch(i); SFX.click(); break;
        }
      }
      // Wandknöpfe: mit dem Kopf von unten anspringen
      if (!k.ground && k.vy < 0) BTN.forEach((b, i) => {
        if (Math.abs(k.x - b.x) < 42 && k.y - 175 < b.y + 28 && k.y - 175 > b.y - 30) { k.vy = 120; S.hatches[i].press = 0.3; if (openHatch(i)) SFX.right(); }
      });
    }
    // Boss
    B.t += dt; S.anim += dt;
    if (B.won > 0) { B.won += dt; if (B.won > 2.4 && running) win(); }
    else if (B.state === 'scared') { if (B.t > 1.3) { B.state = 'walk'; B.t = 0; pickTarget(); } }
    else {
      for (const h of S.hatches) if (h.open > 0 && Math.abs(B.x - h.x) < 120) {
        h.open = 0.25; B.stone++; B.state = 'scared'; B.t = 0; SFX.hit(); bigMsg('☀', 800);
        if (B.stone >= 3) { B.won = 0.01; SFX.win(); S.balls = []; S.icicles = []; }
        break;
      }
      if (B.won <= 0 && B.state !== 'scared') bossAI(dt);
    }
    // Troll berühren: nur zurückstossen, kein Herz
    if (!S.swing && B.won <= 0 && Math.abs(k.x - B.x) < 75 && k.y > GYC - 220) {
      const d = k.x < B.x ? -1 : 1; k.x = B.x + d * 76; k.vx = d * 380; if (k.ground) { k.vy = -300; k.ground = false; }
    }
    // Eiszapfen
    for (const ic of S.icicles) {
      ic.t += dt;
      if (ic.t > 0.9 && !ic.dead) { ic.vy += 2600 * dt; ic.y += ic.vy * dt; }   // zersprungen = bleibt liegen
      if (!ic.dead && ic.y >= GYC - 10) { ic.dead = 0.01; ic.y = GYC + 4; ic.ground = true; tone(1400, 0.15, 'triangle', 0.05, 900); }
      if (ic.dead) ic.dead += dt;
      if (!ic.dead && Math.abs(ic.x - k.x) < 34 && ic.y > k.y - 170 && ic.y < k.y) { ic.dead = 0.01; hurt(ic.x); }
    }
    S.icicles = S.icicles.filter(ic => !(ic.dead > 0.5));
    stepBalls(dt, GYC); grabCoins(S.coins);
  }
  function pickTarget() { const B = S.boss; let n; do { n = Math.floor(Math.random() * 3); } while (n === B.at); B.target = n; }
  // Der Troll läuft von Luke zu Luke und bleibt jeweils ein paar Sekunden darunter stehen (die Luke leuchtet in ihrer Farbe)
  function bossAI(dt) {
    const B = S.boss, k = S.kai, slow = 1 - B.stone * 0.15;
    if (B.state === 'walk') {
      const d = HATCH_X[B.target] - B.x; B.face = d < 0 ? -1 : 1;
      B.x += Math.sign(d) * Math.min(Math.abs(d), 230 * slow * dt);
      if (Math.abs(d) < 3) { B.at = B.target; B.state = 'wait'; B.t = 0; B.attacked = false; B.next = 0.7 + Math.random() * 0.8; }
    } else if (B.state === 'wait') {
      B.face = k.x < B.x ? -1 : 1;
      if (!B.attacked && B.t > B.next) { B.attacked = true; B.state = Math.random() < 0.55 ? 'windup' : 'club'; B.t = 0; }
      else if (B.attacked && B.t > 1.6) { B.state = 'walk'; B.t = 0; pickTarget(); }
    } else if (B.state === 'windup') {
      B.face = k.x < B.x ? -1 : 1;
      if (B.t > 0.6) { B.state = 'throw'; B.t = 0; B.thrown = false; }
    } else if (B.state === 'throw') {
      if (!B.thrown && B.t > 0.15) { B.thrown = true; lob(B.x + B.face * 60, GYC - 210, k.x, GYC, 700); }
      if (B.t > 0.45) { B.state = 'wait'; B.t = 0; }
    } else if (B.state === 'club') {
      if (!B.smashed && B.t > 0.62) {
        B.smashed = true; tone(70, 0.4, 'square', 0.12, 40);
        const xs = [k.x, k.x + (Math.random() < 0.5 ? -1 : 1) * (240 + Math.random() * 200), 450 + Math.random() * (CAVE_W - 550)];
        xs.forEach(x => S.icicles.push({ x: Math.max(380, Math.min(CAVE_W - 80, x)), y: 150, vy: 0, t: 0, v: Math.floor(Math.random() * 4) }));
      }
      if (B.t > 0.9) { B.state = 'wait'; B.t = 0; B.smashed = false; }
    }
  }
  function bossFrame() {
    const B = S.boss, pick = (a, fps) => { const fr = IMG[a].frames; return fr[Math.floor(B.t * fps) % fr.length]; };
    const once = (a, dur) => { const fr = IMG[a].frames; return fr[Math.max(0, Math.min(fr.length - 1, Math.floor(B.t / dur * fr.length)))]; };
    if (B.won > 0) return IMG.troll_stone.frames[3];
    if (B.state === 'scared') return once('troll_scared', 1.0);
    if (B.state === 'walk') return pick('troll_walk', 10);
    if (B.state === 'windup') return once('troll_windup', 0.6);
    if (B.state === 'throw') return once('troll_throw', 0.45);
    if (B.state === 'club') return once('troll_club', 0.9);
    return pick('troll_idle', 5);
  }
  function drawBoss() {
    const B = S.boss, f = bossFrame(); if (!f || !f.img.complete || !f.img.naturalWidth) return;
    const grey = B.won > 0 ? 0 : B.stone / 3 * 0.75;
    const flip = B.face > 0;   // Bilder schauen nach links
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(B.x, GYC + 4, 80, 10, 0, 0, Math.PI * 2); ctx.fill();
    if (grey <= 0) { drawSprite(f, B.x, GYC + 6, flip); return; }
    off.width = Math.ceil(f.w * 2); off.height = Math.ceil(f.h * 2);
    octx.clearRect(0, 0, off.width, off.height); octx.globalCompositeOperation = 'source-over';
    octx.drawImage(f.img, 0, 0, off.width, off.height);
    octx.globalCompositeOperation = 'source-atop'; octx.fillStyle = `rgba(150,152,160,${grey})`; octx.fillRect(0, 0, off.width, off.height);
    drawSprite({ img: off, w: f.w, h: f.h, ax: f.ax, dy: f.dy }, B.x, GYC + 6, flip);
  }
  function drawCave(now) {
    const B = S.boss;
    // ganze Höhle immer sichtbar: so weit verkleinern, bis die Breite passt (oben/unten dunkler Fels)
    const z = Math.min(1, VW / CAVE_W), vw = VW / z, cam = -(vw - CAVE_W) / 2, oy = (VH - VH * z) / 2;
    const g0 = ctx.createLinearGradient(0, 0, 0, VH); g0.addColorStop(0, '#1b2430'); g0.addColorStop(0.5, '#2c3440'); g0.addColorStop(1, '#3a3f47');
    ctx.fillStyle = g0; ctx.fillRect(0, 0, VW, VH);
    ctx.save(); ctx.translate(0, oy); ctx.scale(z, z); ctx.translate(-cam, 0);
    if (bgC.complete && bgC.naturalWidth) ctx.drawImage(bgC, 0, 0, CAVE_W, VH);
    S.hatches.forEach((h, i) => {
      // Farbring um die Luke; leuchtet, wenn der Troll darunter steht
      const glow = B.won <= 0 && B.state !== 'walk' && B.at === i && Math.abs(B.x - h.x) < 10;
      ctx.save(); ctx.strokeStyle = h.col; ctx.lineWidth = glow ? 10 + Math.sin(now / 90) * 3 : 6; ctx.globalAlpha = glow ? 1 : 0.75;
      if (glow) { ctx.shadowColor = h.col; ctx.shadowBlur = 30; }
      ctx.beginPath(); ctx.ellipse(h.x, 112, 140, 66, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      if (h.open > 0) {
        const a = 0.55 + Math.sin(now / 90) * 0.1;
        const g = ctx.createLinearGradient(0, 90, 0, GYC); g.addColorStop(0, `rgba(255,250,200,${a})`); g.addColorStop(1, `rgba(255,220,120,${a * 0.6})`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(h.x - 70, 120); ctx.lineTo(h.x + 70, 120); ctx.lineTo(h.x + 125, GYC + 10); ctx.lineTo(h.x - 125, GYC + 10); ctx.fill();
        ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.ellipse(h.x, 120, 70, 36, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Seil (Liane)
      const sw = S.swing && S.swing.h === h ? S.swing : null;
      const ex = sw ? S.kai.x : h.x + Math.sin(now / 500 + i) * 6, ey = sw ? S.kai.y - 150 : ROPE_BOTTOM;
      ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(h.x, ROPE_TOP); ctx.lineTo(ex, ey); ctx.stroke();
      if (!sw) { ctx.fillStyle = h.col; ctx.beginPath(); ctx.arc(ex, ey + 8, 12, 0, Math.PI * 2); ctx.fill(); }
      // Wandknopf in derselben Farbe
      const b = BTN[i], ready = h.open <= 0 && h.cool <= 0;
      ctx.fillStyle = '#5a5f66'; ctx.beginPath(); ctx.roundRect(b.x - 42, b.y - 34, 84, 68, 14); ctx.fill();
      ctx.save(); ctx.fillStyle = h.col; ctx.globalAlpha = ready ? 1 : 0.4; if (glow && ready) { ctx.shadowColor = h.col; ctx.shadowBlur = 25; }
      ctx.beginPath(); ctx.arc(b.x, b.y + (h.press > 0 ? 6 : 0), 27, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
    for (const ic of S.icicles) {
      if (ic.t < 0.9 && !ic.dead) { ctx.fillStyle = `rgba(0,0,0,${0.25 + ic.t * 0.3})`; ctx.beginPath(); ctx.ellipse(ic.x, GYC + 4, 26 + ic.t * 10, 7, 0, 0, Math.PI * 2); ctx.fill(); }
      // Bilder: icicle (4 Varianten) und icicle_break (4 Phasen: Aufprall, Brechen, Splitter, Krümel)
      if (!ic.dead) { if (IMG.icicle) drawSprite(IMG.icicle.frames[ic.v || 0], ic.x, ic.y + 2, false); }
      else if (IMG.icicle_break) {
        const fr = IMG.icicle_break.frames, n = Math.min(3, (ic.ground ? 0 : 2) + Math.floor(ic.dead / 0.11));
        drawSprite(fr[n], ic.x, ic.ground ? ic.y : ic.y + 20, false, n === 3 ? Math.max(0, 1 - (ic.dead - 0.33) * 6) : 1);
      }
    }
    for (const c of S.coins) if (!coinTaken(c.id)) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 5, now, 46, 'coin', c.x);
    drawBoss();
    if (B.won > 0) {   // Kamera fällt herunter
      const t2 = Math.min(1, B.won / 0.8), x = B.x - 70, y = GYC - 120 + t2 * 100;
      ctx.fillStyle = '#222'; ctx.beginPath(); ctx.roundRect(x - 26, y - 18, 52, 34, 6); ctx.fill();
      ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
    }
    drawKai();
    for (const b of S.balls) drawBall(b);
    drawFloats();
    ctx.restore();
    Lys.at('norway_troll', (LYS_CAVE[0] - cam) * z * SC, (oy + LYS_CAVE[1] * z) * SC, LYS_CAVE[2] * z * SC, LYS_HOOK);
    hud((B.stone / 3) * 100);
  }
  function drawFloats() {
    ctx.textAlign = 'center'; ctx.font = '700 40px Fredoka, sans-serif';
    for (const fl of S.floats) { ctx.globalAlpha = Math.max(0, 1 - fl.t / 1.2); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeText(fl.text, fl.x, fl.y); ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, fl.y); }
    ctx.globalAlpha = 1;
  }
  function hud(p) {
    byId('hudTime').textContent = '❤'.repeat(Math.max(0, S.hearts)) + '♡'.repeat(Math.max(0, HEARTS - S.hearts));
    byId('hudStars').textContent = S.phase === 'cave' ? '☀ ' + S.boss.stone + ' / 3' : t('sections')[2];
    byId('hudProg').style.width = p + '%';
    if (S.phase === 'cave') hudCoins(coinsFound(CCID, CCOINS), CCOINS); else hudCoins(coinsFound(FCID, FCOINS), FCOINS);
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pollPad();
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
    if (!paused) { if (S.phase === 'forest') updateForest(dt); else updateCave(dt); for (const fl of S.floats) { fl.t += dt; fl.y -= 50 * dt; } S.floats = S.floats.filter(f => f.t < 1.2); }
    if (S.phase === 'forest') { drawForest(now); Lys.hide(); } else drawCave(now);
    if (S.kai.gone && S.kai.peek) { ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0); drawPeek(); }
    raf = requestAnimationFrame(loop);
  }

  // ---------- Bildschirme ----------
  function hudOn(on) {
    ['hud', 'pauseBtn', 'actBtn', 'movePad'].forEach(id => byId(id).classList.toggle('on', on));
    byId('duckBtn').classList.remove('on'); if (!on) { hudCoins(); Lys.hide(); }
    cv.style.display = on ? 'block' : 'none'; applyTexts();
  }
  function bindInput() {
    setButtons({ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' });
    INPUT.on = { move: true, noCanvas: true, duckDown: () => {}, actDown: jumpDown, actUp: jumpUp, pause };
  }
  function speech(who, text, then) {
    paused = true; releaseAll();
    dialog(`<div class="panel"><div class="speaker">${esc(who)}</div><p class="say" style="font-size:19px;margin-top:4px">${esc(fill(text))}</p></div>
      <div class="row"><button class="big" id="spOk">${esc(t('next'))}</button></div>`);
    speak(fill(text));
    byId('spOk').onclick = () => { closeDialog(); paused = false; last = performance.now(); if (then) then(); };
  }
  function begin(phaseStart, who, text, help) {
    show('none'); bindInput(); phaseStart(); hudOn(true);
    paused = true; if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
    dialog(`<div class="panel"><div class="speaker">${esc(who)}</div><p class="say" style="font-size:18px;margin-top:4px">${esc(fill(text))}</p>
      <p class="say" style="font-size:15px;margin-top:10px;opacity:.8">${esc(help)}</p></div>
      <div class="row"><button class="big" id="dlgGo">${esc(t('go'))}</button><button class="soft" id="dlgBack">${esc(t('back'))}</button></div>`);
    speak(fill(text));
    byId('dlgGo').onclick = () => { audio(); SFX.click(); closeDialog(); paused = false; last = performance.now(); };
    byId('dlgBack').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function intro() { begin(startForest, t('mika'), t('forestIntro'), t('forestHelp')); }
  function toCave() {
    S.endT = -99;
    begin(startCave, t('trollKing'), t('caveIntro'), t('caveHelp'));
  }
  function lost() {
    if (!running || paused) return; paused = true; releaseAll();
    const cave = S.phase === 'cave';
    dialog(`<div class="panel"><p class="say" style="font-size:20px">${esc(t('lostHearts'))}</p></div>
      <div class="row"><button class="big" id="lA">${esc(t('tryAgain'))}</button><button class="soft" id="lB">${esc(t('toCountry'))}</button></div>`);
    byId('lA').onclick = () => { closeDialog(); if (cave) startCave(); else startForest(); paused = false; last = performance.now(); };
    byId('lB').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function pause() {
    if (!running || paused) return; paused = true; releaseAll();
    dialog(`<div class="panel"><h2 style="text-shadow:none">${esc(t('pause'))}</h2></div>
      <div class="row"><button class="big" id="pR">${esc(t('resume'))}</button><button class="soft" id="pS">${esc(t('restart'))}</button><button class="soft" id="pB">${esc(t('toCountry'))}</button></div>`);
    byId('pR').onclick = () => { closeDialog(); paused = false; last = performance.now(); };
    byId('pS').onclick = () => { closeDialog(); if (S.phase === 'cave') startCave(); else startForest(); paused = false; last = performance.now(); };
    byId('pB').onclick = () => { closeDialog(); stop(); show('scrNorway'); };
  }
  function win() {
    running = false; cancelAnimationFrame(raf); releaseAll();
    const p = prog('norway', 'troll'), r = S.hearts >= 5 ? 3 : S.hearts >= 3 ? 2 : 1;
    p.rating = Math.max(p.rating || 0, r); p.done = true; store();
    dialog(`<div class="panel" style="text-align:center"><div class="stars3">${'<b>★</b>'.repeat(r) + '★'.repeat(3 - r)}</div>
      <p class="say" style="font-size:20px">${esc(t('stoneWin'))}</p></div>
      <div class="row" style="justify-content:center"><button class="big" id="wN">${esc(t('next'))}</button><button class="soft" id="wA">${esc(t('again'))}</button></div>`);
    speak(t('stoneWin'));
    byId('wA').onclick = () => { closeDialog(); stop(); begin(startCave, t('trollKing'), t('caveIntro'), t('caveHelp')); };
    byId('wN').onclick = () => quizDialog('trollQuizQ', 'trollQuizA', 'norway', 'troll', () => {
      factDialog('trollFact', 'toCountry', () => { closeDialog(); stop(); show('scrNorway'); });
    });
  }
  function stop() { running = false; cancelAnimationFrame(raf); hudOn(false); releaseAll(); INPUT.on = {}; Voice.stop(); }

  return { intro, cave: () => begin(startCave, t('trollKing'), t('caveIntro'), t('caveHelp')) };
})();
