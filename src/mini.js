// ===== Minispiele für alle neuen Länder (ein Baukasten, über COUNTRY_DEF in countries.js eingestellt) =====
// Arten: chase (Tauben verscheuchen), catch (Dinge auffangen), run (Laufen + Springen), memory (Paare finden), photo (Foto im richtigen Moment),
// swim (Tauchen), climb (Felswand hochklettern), dunk (Käsefondue: Brot tunken)
// Jeder Abschnitt: Einleitung -> 3-2-1 -> Spiel -> Ergebnis mit Sternen -> Quiz -> "Schon gewusst?" -> zurück zur Länderseite.
// 5 Münzen pro Abschnitt (jede nur einmal), Lys mit einer Frage in jedem Abschnitt.
// Texte: <land>_<abschnitt>_intro / _help / _quizQ / _quizA / _fact und lys_<land>_<abschnitt>_q / _a (in i18n_more.js).
const Mini = (function () {
  const GY = 640;                 // Boden (Füsse von Kai)
  const COINS = 5;
  let D = null, C = null, S = null, running = false, paused = false, last = 0, raf = 0;
  const HOOK = { pause: () => { paused = true; releaseAll(); }, resume: () => { paused = false; last = performance.now(); } };
  const key = k => `${C}_${D.id}_${k}`;
  const toLand = () => (t('toLands') || [])[COUNTRY_IDS.indexOf(C)] || t('toCountry');   // „Zu Frankreich“, „Zur Schweiz“ …
  const coinId = i => `${C}.${D.id}.${i}`;
  const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- Kai (läuft, springt) ----------
  function kaiNew(x) { return { x, y: GY, vx: 0, vy: 0, ground: true, face: 1, dist: 0, blink: 0 }; }
  function kaiFrame(k) {
    if (D && D.rider && IMG[D.rider]) { const R = IMG[D.rider].frames; return R[Math.floor(k.dist / 40) % R.length]; }   // z. B. Kai auf dem Surfbrett (Hawaii)
    const J = IMG.kai_jump.frames;
    if (!k.ground) return k.vy < -420 ? J[2] : k.vy < -120 ? J[3] : k.vy < 160 ? J[4] : J[5];
    if (Math.abs(k.vx) < 30) return IMG.kai_stand.frames[0];
    const W = IMG.kai_walk.frames; return W[Math.floor(k.dist / 30) % W.length];
  }
  const FALL = 1.6;   // so lange liegt Kai nach dem Ausrutschen (Sekunden)
  function drawKaiFall(k) {   // Kai rutscht aus: eigenes Bild 'kai_fall' (4 Bilder: ausrutschen, fallen, liegen, aufstehen), sonst wird das Stehbild nach hinten gekippt
    const p = FALL - k.fall, F = IMG.kai_fall;
    ctx.fillStyle = 'rgba(30,40,60,.25)'; ctx.beginPath(); ctx.ellipse(k.x - k.face * 50, GY + 2, 80, 8, 0, 0, 7); ctx.fill();
    if (F) { const n = F.frames.length, i = p < 0.15 ? 0 : p < 0.35 ? 1 : p < FALL - 0.4 ? 2 : 3; drawSprite(F.frames[Math.min(i, n - 1)], k.x, GY + 2, k.face < 0); return; }
    const a = p < 0.3 ? p / 0.3 : p < FALL - 0.4 ? 1 : Math.max(0, (FALL - p) / 0.4), ang = a * Math.PI / 2 * 0.92;
    ctx.save(); ctx.translate(k.x, GY + 2 - 12 * Math.sin(ang)); ctx.rotate(-k.face * ang);
    drawSprite(IMG.kai_stand.frames[0], 0, 0, k.face < 0); ctx.restore();
  }
  // Kai wird vom Fahrrad/Tourist erwischt: kurz überrascht, fliegt im Bogen mit 2 Rückwärtssaltos (zusammengerollt), landet auf dem Rücken, setzt sich auf
  const FLIP = { hit: 0.18, air: 1.1, lie: 0.85, sit: 0.45, wide: 280, high: 250 };
  FLIP.total = FLIP.hit + FLIP.air + FLIP.lie + FLIP.sit;
  function flipPos(k) {   // wo Kai gerade ist (x, y am Boden = GY) und wie er gedreht ist
    const f = k.flip, t = f.t;
    if (t < FLIP.hit) return { x: f.x0, y: GY, rot: 0, ph: 'hit' };
    const u = Math.min(1, (t - FLIP.hit) / FLIP.air);
    const x = f.x0 + (f.x1 - f.x0) * u, y = GY - FLIP.high * 4 * u * (1 - u);
    if (u < 1) return { x, y, rot: -k.face * Math.PI * 4 * u, ph: 'air' };
    return { x: f.x1, y: GY, rot: 0, ph: t < FLIP.hit + FLIP.air + FLIP.lie ? 'lie' : 'sit' };
  }
  function drawKaiFlip(k) {
    const p = flipPos(k), B = IMG.kai_ball.frames[0], F = IMG.kai_fall.frames;
    const lift = Math.min(1, (GY - p.y) / 400);
    ctx.fillStyle = 'rgba(30,40,60,.25)'; ctx.beginPath(); ctx.ellipse(p.x - (p.ph === 'lie' || p.ph === 'sit' ? k.face * 40 : 0), GY + 2, (p.ph === 'lie' ? 80 : 40) * (1 - lift * 0.6), 8, 0, 0, 7); ctx.fill();
    if (p.ph === 'hit') { drawSprite(IMG.kai_hit.frames[0], p.x, GY - 10, k.face < 0); return; }
    if (p.ph === 'air') { ctx.save(); ctx.translate(p.x, p.y - B.h / 2 - 4); ctx.rotate(p.rot); drawSprite(B, 0, B.h / 2, k.face < 0); ctx.restore(); return; }
    drawSprite(F[p.ph === 'lie' ? 2 : 3], p.x, GY + 2, k.face < 0);
  }
  function drawKai(k) {
    if (k.flip) { drawKaiFlip(k); return; }
    if (k.fall > 0) { drawKaiFall(k); return; }
    ctx.fillStyle = 'rgba(30,40,60,.25)'; ctx.beginPath(); ctx.ellipse(k.x, GY + 2, 34 * (1 - Math.min((GY - k.y) / 500, 0.5)), 7, 0, 0, 7); ctx.fill();
    const vis = k.blink > 0 && Math.floor(k.blink * 14) % 2 ? 0.35 : 1;
    if (k.duck) {   // Ducken: eigenes Bild 'kai_duck' (Augen zu / blinzelt, wechselt alle 0,7 s), sonst das Laufbild flach gedrückt
      if (IMG.kai_duck) { drawSprite(IMG.kai_duck.frames[Math.floor(performance.now() / 700) % IMG.kai_duck.frames.length], k.x, k.y + 2, k.face < 0, vis); return; }
      ctx.save(); ctx.translate(k.x, k.y + 2); ctx.scale(1.12, 0.52); drawSprite(kaiFrame(k), 0, 0, k.face < 0, vis); ctx.restore(); return;
    }
    drawSprite(kaiFrame(k), k.x, k.y + 2, k.face < 0, vis);
  }
  function kaiPhysics(k, dt) {
    if (!k.ground) { k.vy += (k.g || 2300) * dt; k.y += k.vy * dt; if (k.y >= GY) { k.y = GY; k.vy = 0; k.ground = true; k.g = undefined; } }   // k.g = eigene Schwerkraft (z. B. Riesensprung an der Schanze: höher schweben)
    k.dist += Math.abs(k.vx) * dt; k.blink = Math.max(0, k.blink - dt);
  }
  function jump(k, v) { if (k.ground) { k.ground = false; k.vy = -(v || 980); SFX.jump(); } }
  function kaiHit(k, px, py, r) { return px > k.x - 34 - r && px < k.x + 34 + r && py > k.y - 165 - r && py < k.y + r; }
  function float(text, x, y, color) { S.floats.push({ text, x, y, t: 0, color: color || '#fff' }); }
  function drawFloats() {
    ctx.textAlign = 'center'; ctx.font = '700 38px Fredoka, sans-serif';
    for (const f of S.floats) { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.1); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); }
    ctx.globalAlpha = 1;
  }
  function updFloats(dt) { for (const f of S.floats) { f.t += dt; f.y -= 50 * dt; } S.floats = S.floats.filter(f => f.t < 1.1); }
  // Punkt im stehenden Hintergrundbild (Bruchteile 0..1) -> Spielkoordinaten (gleiche Rechnung wie drawBgImage in scenes.js)
  function bgPt(fx, fy) {
    const img = bgImage(D.scene); if (!img || !img.naturalWidth) return null;
    const sc = VH / img.naturalHeight, tw = img.naturalWidth * sc, m = BG_FOCUS[D.scene] || 0.5;
    const off = tw > VW ? Math.max(0, Math.min(tw - VW, tw * m - VW / 2)) : (tw - VW) / 2;
    return [fx * tw - off, fy * VH];
  }
  // Lys an eine passende Stelle im echten Hintergrundbild setzen (D.lysImg = [x, unten] als Bruchteile des Bildes); ohne Bild: Ersatzstelle
  function lysImgOr(x, y, h) { const p = D.lysImg && bgPt(D.lysImg[0], D.lysImg[1]); if (p) lysAt(p[0], p[1], h); else lysAt(x, y, h); }
  function lysAt(x, y, h) { if (x > -60 && x < VW + 60) Lys.at(`${C}_${D.id}`, x * SC, y * SC, (h || 80) * SC, HOOK); else Lys.hide(); }
  function timeHud(left) { byId('hudTime').textContent = `⏱ ${Math.max(0, Math.ceil(left))} s`; }

  // =====================================================================
  // CHASE: Kai läuft über einen Platz und scheucht Tauben auf (Paris)
  // =====================================================================
  const chase = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], move: true,
    setup() {
      S.kai = kaiNew(VW * 0.25); S.time = D.time || 40; S.birds = []; S.drops = []; S.bike = null; S.bikeT = 5; S.tt = 0; S.lastScare = -9; S.chain = 0;
      for (let i = 0; i < 6; i++) { const b = newBird(i, true); b.life = D.flee ? D.flee[0] + 1.5 + rnd(i + 4) * (D.flee[1] - D.flee[0]) : 1e9; S.birds.push(b); }
      S.coins = []; for (let i = 0; i < COINS; i++) S.coins.push({ id: coinId(i), x: 140 + (VW - 280) * (i + 0.5) / COINS + (rnd(i) - 0.5) * 80, y: GY - 250 - rnd(i + 9) * 60 });
    },
    update(dt) {
      const k = S.kai; S.tt += dt;
      k.stun = Math.max(0, (k.stun || 0) - dt); k.fall = Math.max(0, (k.fall || 0) - dt);
      if (k.flip) { k.flip.t += dt; k.x = flipPos(k).x; if (k.flip.t >= FLIP.total) k.flip = null; }
      const dir = k.stun > 0 ? 0 : (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0);
      k.vx = dir * 470; if (dir) k.face = dir; k.x = Math.max(40, Math.min(VW - 40, k.x + k.vx * dt)); kaiPhysics(k, dt);
      const scare = (b, byKai) => {   // Taube fliegt auf (byKai = Kai hat sie erschreckt -> Punkte)
        b.st = 'fly'; b.t = 0; b.poop = D.poop && Math.random() < 0.4 ? 0.45 + Math.random() * 0.3 : 0;
        if (!byKai) return;
        b.face = b.x < k.x ? -1 : 1; S.score++; tone(900 + rnd(S.score) * 400, 0.12, 'triangle', 0.08, 1800);
        if (D.combo && S.tt - S.lastScare < 0.4) {   // D: mehrere Tauben auf einmal -> Bonus
          S.chain++; S.score++; float(t('combo') + ' +' + 2, b.x, b.y - 110, '#7cf3ff'); SFX.star();
        } else { S.chain = 1; float(D.touch || '+1', b.x, b.y - 70, '#ffe28a'); }
        S.lastScare = S.tt;
      };
      for (const b of S.birds) {
        b.t += dt;
        if (b.st === 'wait') {
          if (b.t > b.wait) {
            b.st = 'land'; b.t = 0; b.y = -60; b.face = rnd(b.n + S.tt) < 0.5 ? 1 : -1;
            const mates = S.birds.filter(o => o !== b && o.st === 'walk');   // oft neben einer anderen Taube landen -> Gruppen (Bonus!)
            b.x = mates.length && Math.random() < 0.5 ? Math.max(80, Math.min(VW - 80, mates[Math.floor(Math.random() * mates.length)].x + (Math.random() < 0.5 ? -1 : 1) * (45 + Math.random() * 30))) : landX();
            b.x -= b.face * 60 * (GY + 60) / 420;   // so starten, dass sie genau dort landet
            b.poop = D.poop && Math.random() < 0.3 ? 0.35 + Math.random() * 0.4 : 0;
          }
          continue;
        }
        if (b.st === 'land') { b.y += 420 * dt; b.x += b.face * 60 * dt; if (b.y >= GY) { b.y = GY; b.st = 'walk'; b.t = 0; b.life = D.flee ? D.flee[0] + Math.random() * (D.flee[1] - D.flee[0]) : 1e9; } }
        else if (b.st === 'walk') {
          const look = D.flee && b.t > b.life - 1.2;   // C: kurz vor dem Wegfliegen schaut sie sich um
          b.peck = !look && Math.max(0, Math.sin(b.t * 2.2 + b.n * 1.7)) > 0.8 ? 1 : 0;
          if (look) { if (Math.floor(b.t * 3.5) !== b.lk) { b.lk = Math.floor(b.t * 3.5); b.face *= -1; } }
          else if (!b.peck) { b.x += b.face * 38 * dt; b.step = (b.step || 0) + dt; if (b.x < 60 || b.x > VW - 60) b.face *= -1; }
          if (k.stun <= 0 && Math.abs(b.x - k.x) < 75 && k.y > GY - 120) scare(b, true);   // liegt/fliegt Kai gerade, erschreckt er keine Tauben   // erschreckt!
          else if (D.flee && b.t > b.life) { scare(b, false); tone(500, 0.15, 'sine', 0.05, 900); }   // C: zu langsam -> fliegt ohne Punkt weg
        } else if (b.st === 'fly') {
          b.x += b.face * 330 * dt; b.y -= 380 * dt;
          if (b.poop && b.t > b.poop) { b.poop = 0; S.drops.push({ x: b.x, y: b.y + 10, vy: 0 }); }
          if (b.y < -80 || b.x < -80 || b.x > VW + 80) { b.st = 'wait'; b.t = 0; b.wait = 0.4 + rnd(b.n * 7 + S.score) * 1.6; }
        }
        if (b.st === 'land' && b.poop && b.t > b.poop) { b.poop = 0; S.drops.push({ x: b.x, y: b.y + 10, vy: 0 }); }
      }
      // B: Tauben-Kacke fällt herunter (Schatten am Boden zeigt, wo)
      for (const d of S.drops) {
        if (d.splat !== undefined) {   // liegt am Boden: 1 Sekunde rutschig – wer drüberläuft, fällt hin
          d.splat += dt;
          if (d.splat < 1 && !d.used && k.ground && k.stun <= 0 && Math.abs(d.x - k.x) < 32) {
            d.used = true; S.score = Math.max(0, S.score - 1); k.fall = FALL; k.stun = FALL; k.vx = 0; SFX.wrong(); tone(700, 0.35, 'sine', 0.08, 180);
            float(t('poopSlip'), k.x, k.y - 200, '#fff');
          }
          continue;
        }
        d.vy += 900 * dt; d.y += d.vy * dt;
        if (k.stun <= 0 && kaiHit(k, d.x, d.y, 10)) {
          d.done = true; S.score = Math.max(0, S.score - 1); k.stun = 0.6; k.blink = 0.8; SFX.wrong(); float(t('poopHit'), k.x, k.y - 200, '#fff');
        } else if (d.y >= GY) { d.y = GY; d.splat = 0; }
      }
      S.drops = S.drops.filter(d => !d.done && !(d.splat > 2));
      // A: Fahrrad fährt über den Platz – vorher blinkt "!" am Rand. Drüberspringen!
      if (D.bike) {
        S.bikeT -= dt;
        if (S.bikeT <= 0 && !S.bike) { const dirB = Math.random() < 0.5 ? 1 : -1; S.bike = { dir: dirB, warn: 1.4, x: dirB > 0 ? -120 : VW + 120 }; S.bikeT = 7 + Math.random() * 4; }
        const bk = S.bike;
        if (bk) {
          if (bk.warn > 0) { bk.warn -= dt; if (Math.floor(bk.warn * 6) !== bk.wb) { bk.wb = Math.floor(bk.warn * 6); if (bk.wb % 2) tone(1250, 0.05, 'square', 0.04); } }
          else {
            bk.x += bk.dir * 560 * dt;
            if (!bk.hit && k.stun <= 0 && Math.abs(bk.x - k.x) < 70 && k.y > GY - 75) {
              bk.hit = true; k.vy = 0; k.y = GY; k.ground = true; SFX.hit();
              if (IMG.kai_ball && IMG.kai_hit && IMG.kai_fall) {   // 2 Rückwärtssaltos weg vom Fahrrad
                k.stun = FLIP.total; k.face = -bk.dir;
                k.flip = { t: 0, x0: k.x, x1: Math.max(70, Math.min(VW - 70, k.x + bk.dir * FLIP.wide)) };
                setTimeout(() => SFX.jump(), FLIP.hit * 1000);
              } else { k.stun = 1.6; k.blink = 1.6; float('💫', k.x, k.y - 200, '#fff'); }
            }
            for (const b of S.birds) if (b.st === 'walk' && Math.abs(b.x - bk.x) < 60) scare(b, false);   // das Fahrrad verscheucht auch Tauben (ohne Punkt)
            if (bk.x < -160 || bk.x > VW + 160) S.bike = null;
          }
        }
      }
      for (const c of S.coins) if (!coinTaken(c.id) && kaiHit(k, c.x, c.y, 18) && takeCoin(c.id, 1)) float('+1', c.x, c.y - 30, '#ffd34d');
      S.time -= dt; if (S.time <= 0) finish();
    },
    draw(now) {
      drawScene(D.scene, 0, now);
      for (const c of S.coins) if (!coinTaken(c.id)) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 6, now, 46, 'coin', c.x);
      lysImgOr(D.lys ? D.lys[0] * VW : VW * 0.62, GY - 2, 80);
      for (const d of S.drops) {   // Schatten am Boden (wird grösser, je näher es kommt) bzw. Fleck am Boden
        if (d.splat !== undefined) { ctx.globalAlpha = d.splat < 1 ? 1 : Math.max(0, 2 - d.splat); ctx.fillStyle = '#f4f4ee'; ctx.beginPath(); ctx.ellipse(d.x, GY - 2, 16, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(d.x + 11, GY - 1, 6, 3, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; continue; }
        const near = Math.max(0, Math.min(1, d.y / GY)); ctx.fillStyle = `rgba(30,30,40,${0.15 + near * 0.3})`; ctx.beginPath(); ctx.ellipse(d.x, GY - 1, 6 + near * 14, 2 + near * 4, 0, 0, 7); ctx.fill();
      }
      for (const b of S.birds) if (b.st !== 'wait') {
        if (D.target) emoji(D.target, b.x, b.y + 6 - (b.st === 'walk' ? Math.abs(Math.sin(b.t * 6)) * 6 : 0), D.targetSize || 70, b.st === 'fly' ? Math.sin(b.t * 20) * 0.3 : 0);
        else drawPigeon(b.x, b.y, 1.15, b.face, b.st !== 'walk', b.t * 6, b.st === 'walk' ? b.peck : 0, b.step || 0, D.pigeon);
      }
      if (S.bike) drawBike(S.bike, now);
      drawKai(S.kai);
      if (S.kai.flip) { const fp = flipPos(S.kai); if (fp.ph === 'lie' || fp.ph === 'sit') emoji('💫', fp.x - S.kai.face * 95 + Math.sin(now / 90) * 14, GY - 70, 40); }
      else if (S.kai.fall > 0) { if (FALL - S.kai.fall > 0.3) emoji('💫', S.kai.x - S.kai.face * (IMG.kai_fall ? 95 : 130) + Math.sin(now / 90) * 14, GY - (IMG.kai_fall ? 70 : 50), 40); }
      else if (S.kai.stun > 0) emoji('💫', S.kai.x + Math.sin(now / 90) * 14, S.kai.y - 178, 40);
      for (const d of S.drops) if (d.splat === undefined) { ctx.fillStyle = '#f7f7f0'; ctx.strokeStyle = '#9a9a90'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(d.x, d.y, 7, 10, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      drawFloats();
      timeHud(S.time); byId('hudStars').textContent = `${D.icon || '🐦'} ${S.score}`;
      byId('hudProg').style.width = Math.max(0, S.time / (D.time || 40) * 100) + '%';
    },
  };
  function drawBike(bk, now) {   // A: Fahrrad (Paris) bzw. was in D.bike steht, z. B. { sprite: 'tourist', emoji: '🧳' } (Venedig) – sonst Platzhalter-Emoji
    if (bk.warn > 0) {   // blinkendes "!" am Rand, wo es gleich kommt
      if (Math.floor(bk.warn * 6) % 2) return;
      const x = bk.dir > 0 ? 46 : VW - 46, y = GY - 70;
      ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 40px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', x, y + 2); ctx.textBaseline = 'alphabetic';
      return;
    }
    const cfg = D.bike === true ? {} : D.bike, A = IMG[cfg.sprite || 'bike'];   // Sprite schaut nach rechts
    if (A) { drawSprite(A.frames[Math.floor(now / 90) % A.frames.length], bk.x, GY + 4, bk.dir < 0); return; }
    ctx.save(); ctx.translate(bk.x, GY); ctx.scale(-bk.dir, 1); emoji(cfg.emoji || '🚴', 0, 6, cfg.size || 120); ctx.restore();
  }
  function landX() { let x; for (let i = 0; i < 6; i++) { x = 80 + Math.random() * (VW - 160); if (!S.kai || Math.abs(x - S.kai.x) > 260) break; } return x; }
  function newBird(n, start) { return { n, st: start ? 'walk' : 'wait', t: rnd(n) * 2, x: start ? landX() : 0, y: GY, face: rnd(n + 3) < 0.5 ? 1 : -1, wait: 1, peck: 0 }; }

  // =====================================================================
  // CATCH: Dinge fallen herunter, Kai fängt die guten auf (Bäckerei)
  // =====================================================================
  const catcher = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], move: true, noAct: true,
    setup() {
      S.kai = kaiNew(VW / 2); S.time = D.time || 40; S.items = []; S.spawn = 0.6; S.coinT = 0; S.coinN = 0;
      if (D.order) { const r = () => Math.floor(Math.random() * D.good.length); S.queue = [r(), r(), r()]; S.since = 1; S.level = 0; S.qShift = 0; }   // Bestell-Leiste: die nächsten 3 Brote in der richtigen Reihenfolge
    },
    update(dt) {
      const k = S.kai, dir = (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0);
      k.vx = dir * 560; if (dir) k.face = dir; k.x = Math.max(50, Math.min(VW - 50, k.x + k.vx * dt)); kaiPhysics(k, dt);
      const el = (D.time || 40) - S.time, lv = S.level || 0, rate = Math.max(D.order ? 0.3 : 0.42, 0.85 - el * 0.012 - lv * 0.012);   // mit jedem richtigen Brot (Bestellung) etwas schneller
      S.qShift = Math.max(0, (S.qShift || 0) - dt * 5);
      S.spawn -= dt; if (S.spawn <= 0) {
        S.spawn = rate; const bad = Math.random() < (D.badRate || 0.22), list = bad ? D.bad : D.good;
        let gi = Math.floor(Math.random() * list.length);
        if (D.order && !bad) { if (S.since >= 2) gi = S.queue[0]; S.since = gi === S.queue[0] ? 0 : S.since + 1; }   // spätestens jedes 3. gute Brot ist das gesuchte
        S.items.push({ x: 70 + Math.random() * (VW - 140), y: -60, vy: 220 + el * 5 + lv * 14 + Math.random() * 80, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 4, it: list[gi], gi, bad });
      }
      const nextCoin = (S.coinN + 0.6) * (D.time || 40) / (COINS + 0.5);
      if (S.coinN < COINS && el > nextCoin) { const id = coinId(S.coinN++); if (!coinTaken(id)) S.items.push({ x: 90 + Math.random() * (VW - 180), y: -60, vy: 260, rot: 0, vr: 0, coin: id }); }
      for (const o of S.items) {
        o.y += o.vy * dt; o.rot += o.vr * dt;
        if (!o.done && o.y > k.y - 175 && o.y < k.y - 60 && Math.abs(o.x - k.x) < 70) {
          o.done = true;
          if (o.coin) { if (takeCoin(o.coin, 1)) float('+1', o.x, o.y - 30, '#ffd34d'); }
          else if (o.bad) { S.score = Math.max(0, S.score - 2); k.blink = 0.8; SFX.wrong(); float('−2', o.x, o.y - 30, '#ff8a8a'); }
          else if (D.order && o.gi !== S.queue[0]) { S.score = Math.max(0, S.score - 1); k.blink = 0.5; tone(300, 0.15, 'square', 0.05); float('−1', o.x, o.y - 30, '#ffc98a'); }   // gutes Brot, aber nicht das gesuchte
          else {
            S.score += o.it.p || 1; tone(1200 + Math.random() * 300, 0.08, 'triangle', 0.08); float('+' + (o.it.p || 1), o.x, o.y - 30, '#bff59a');
            if (D.order) { S.lastDone = S.queue.shift(); S.queue.push(Math.floor(Math.random() * D.good.length)); S.level++; S.qShift = 1; }
          }
        }
      }
      S.items = S.items.filter(o => !o.done && o.y < VH + 60);
      S.time -= dt; if (S.time <= 0) finish();
    },
    draw(now) {
      drawScene(D.scene, 0, now);
      lysImgOr(VW - 110, 330, 80);   // lysImg = Stelle im Bild (z. B. Baguette-Korb); ohne Bild schwebt Lys rechts oben (unten rechts ist der ▶-Knopf)
      drawKai(S.kai);
      drawBasket(S.kai.x, S.kai.y - 168);   // Korb über dem Kopf (darin fängt Kai die Sachen)
      for (const o of S.items) {
        if (o.coin) { drawCoin(o.x, o.y, now, 48, 'coin', o.x); continue; }
        ctx.save(); if (o.bad && !D.badRaw) ctx.filter = 'brightness(.35) sepia(1)';
        const A = o.it.sp && IMG[o.it.sp], f = A && A.frames[o.it.f];   // echtes Bild (sp + Bildnummer f), sonst Emoji
        if (f) { const sz = o.it.s || 62, sc = sz * 1.15 / Math.max(f.w, f.h); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); drawSprite(f, 0, f.h * sc / 2, false, 1, sc); }
        else emoji(o.it.e, o.x, o.y + 32, o.it.s || 62, o.rot); ctx.restore();
      }
      if (D.order) drawOrder(now);
      drawFloats();
      timeHud(S.time); byId('hudStars').textContent = `${D.icon || '🧺'} ${S.score}`;
      byId('hudProg').style.width = Math.max(0, S.time / (D.time || 40) * 100) + '%';
    },
  };

  // =====================================================================
  // RUN: Kai läuft von allein, springt über Hindernisse und sammelt Dinge (Lavendelfeld)
  // =====================================================================
  const runner = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], move: false, canvas: true,
    setup() {
      const L = D.length || 13000; S.len = L; S.kai = kaiNew(200); S.kai.vx = D.speed || 430; S.obst = []; S.pick = []; S.bees = []; S.swarms = []; S.flies = [];
      const flyAt = D.butterfly ? [0.3, 0.68].map(f => Math.round(L * f / 100) * 100) : [], FLYLEN = (D.speed || 430) * 5.3;   // Schmetterlinge: 5 s Flug
      const inFly = x => flyAt.some(b => x > b - 300 && x < b + FLYLEN + 300);
      let x = 1100, i = 0;
      while (x < L - 500) {
        const r = rnd(i * 3.7), sw = D.duck && r >= 0.42 && r < 0.62 && !inFly(x);   // Bienenschwarm auf Kopfhöhe: ducken!
        if (sw) S.swarms.push({ x, ph: rnd(i * 2.2) * 6 });
        else if (r < 0.55) S.obst.push({ x, w: 70, h: 64, kind: i % 3 });
        else if (r < 0.8 && D.flyer) S.bees.push({ x, y: GY - 215 - rnd(i) * 30, ph: rnd(i) * 6 });
        for (let j = 0; j < 4; j++) {   // Bogen aus Sammelsachen über dem Hindernis bzw. am Boden (unter dem Schwarm ganz tief)
          const px = x - 150 + j * 100, arc = sw ? -20 : r < 0.55 ? Math.sin((j + 0.5) / 4 * Math.PI) * 170 : 0;
          S.pick.push({ x: px, y: GY - 50 - arc });
        }
        x += 520 + rnd(i * 1.9) * 380; i++;
      }
      for (const b of flyAt) {   // Schmetterling + hoher Lavendelbogen, den man nur fliegend erreicht
        S.flies.push({ x: b, y: GY - 250 });
        for (let px = b + 300; px < b + FLYLEN - 150; px += 95) S.pick.push({ x: px, y: GY - 330 + Math.sin(px / 260) * 60, high: true });
      }
      S.coins = []; for (let j = 0; j < COINS; j++) { const cx = 1400 + (L - 2200) * (j + 0.5) / COINS; S.coins.push({ id: coinId(j), x: cx, y: GY - 300 }); }
      S.total = S.pick.length;
    },
    update(dt) {
      const k = S.kai;
      if (S.done) { k.x += k.vx * dt; k.dist += k.vx * dt; S.doneT += dt; if (S.doneT > 1.2) finish(); return; }
      if (k.fly > 0) {   // fliegt mit dem Schmetterling: schwebt hoch über allem, danach sanft runter
        k.fly -= dt; const ty = k.fly > 0.6 ? GY - 300 + Math.sin(S.t * 3) * 25 : GY; k.y += (ty - k.y) * Math.min(1, dt * (k.fly > 0.6 ? 4 : 6)); k.vy = 0; k.ground = false; k.duck = false;
        if (k.fly <= 0) { k.fly = 0; k.vy = 80; }
      } else {
        k.duck = !!(D.duck && INPUT.duck && k.ground);
        if (INPUT.act || (!D.duck && INPUT.duck)) jump(k, 1020);
      }
      k.x += k.vx * dt; if (!(k.fly > 0)) kaiPhysics(k, dt); else { k.dist += k.vx * dt; k.blink = Math.max(0, k.blink - dt); }
      const top = k.y - (k.duck ? 92 : 168);   // Oberkante von Kai (geduckt viel tiefer)
      for (const s of S.swarms) if (!s.hit && Math.abs(s.x - k.x) < 70 && top < GY - 112 && k.y > GY - 200) { s.hit = true; hurt(); }
      if (!S.duckTold && S.swarms.some(s => s.x - k.x < 700 && s.x > k.x)) { S.duckTold = true; bigMsg(t('duckHint'), 1100); }
      for (const f of S.flies) if (!f.got && kaiHit(k, f.x, f.y + Math.sin(S.t * 2.5 + f.x) * 30, 30)) { f.got = true; k.fly = 5.3; SFX.star(); float('🦋', k.x, k.y - 220, '#fff'); }
      for (const o of S.obst) if (!o.hit && !(k.fly > 0) && Math.abs(o.x - k.x) < o.w / 2 + 20 && k.y > GY - o.h + 6) { o.hit = true; hurt(); }
      for (const b of S.bees) { const by = b.y + Math.sin(S.t * 3 + b.ph) * 20; if (!b.hit && kaiHit(k, b.x, by, 14)) { b.hit = true; hurt(); } }
      for (const p of S.pick) if (!p.got && (k.duck ? Math.abs(p.x - k.x) < 50 && p.y > GY - 110 : kaiHit(k, p.x, p.y, 16))) { p.got = true; S.score++; tone(1400 + (S.score % 5) * 120, 0.07, 'triangle', 0.07); }
      for (const c of S.coins) if (!coinTaken(c.id) && kaiHit(k, c.x, c.y, 18) && takeCoin(c.id, 1)) float('+1', c.x, c.y - 30, '#ffd34d');
      S.t += dt;
      if (k.x >= S.len) { S.done = true; S.doneT = 0; SFX.win(); bigMsg(t('finish'), 1200); }
    },
    draw(now) {
      const cam = S.kai.x - VW * 0.25; drawScene(D.scene, cam, now, 1);   // Hintergrund (mit dem Weg) läuft gleich schnell wie die Hindernisse – sonst sieht es aus, als kämen sie entgegen
      ctx.save(); ctx.translate(-cam, 0);
      const L = cam - 150, R = cam + VW + 150;
      for (const o of S.obst) if (o.x > L && o.x < R) drawObstacle(o);
      for (const p of S.pick) if (!p.got && p.x > L && p.x < R) drawPick(D.pick, p.x, p.y + Math.sin(now / 250 + p.x) * 4);
      for (const b of S.bees) if (!b.hit && b.x > L && b.x < R) drawBee(b.x, b.y + Math.sin(S.t * 3 + b.ph) * 20, 1.2, now);
      for (const s of S.swarms) if (!s.hit && s.x > L && s.x < R) {   // Bienenschwarm auf Kopfhöhe: dunkler Schimmer, Bienen, ⬇-Zeichen
        const g = ctx.createRadialGradient(s.x, GY - 150, 10, s.x, GY - 150, 95); g.addColorStop(0, 'rgba(40,25,0,.32)'); g.addColorStop(1, 'rgba(40,25,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(s.x, GY - 150, 100, 60, 0, 0, 7); ctx.fill();
        for (let q = 0; q < 7; q++) { const a = S.t * (2.2 + q * 0.31) + q * 0.9 + s.ph; drawBee(s.x + Math.cos(a) * 50, GY - 150 + Math.sin(a * 1.3) * 26, 1, now + q * 37); }
        if (s.x > S.kai.x) { const yb = GY - 238 + Math.sin(now / 200) * 6; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(s.x, yb, 24, 0, 7); ctx.fill(); ctx.fillStyle = '#c0392b'; ctx.font = '900 30px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⬇', s.x, yb + 1); ctx.textBaseline = 'alphabetic'; }
      }
      for (const f of S.flies) if (!f.got && f.x > L && f.x < R) drawButterfly(f.x, f.y + Math.sin(S.t * 2.5 + f.x) * 30, now);
      for (const c of S.coins) if (c.x > L && c.x < R && !coinTaken(c.id)) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 6, now, 46, 'coin', c.x);
      // Ziel
      if (S.len > L && S.len < R) { ctx.fillStyle = '#fff'; ctx.fillRect(S.len, GY - 200, 10, 200); emoji('🏁', S.len + 40, GY - 150, 70); }
      if (D.rider && !IMG[D.rider]) drawBoard(S.kai, now);
      if (S.kai.fly > 0) drawButterfly(S.kai.x + 6, S.kai.y - 200, now, 1.6);   // Kai hält sich am Schmetterling fest   // Platzhalter: Surfbrett unter Kai, bis das Bild da ist
      drawKai(S.kai); drawFloats();
      ctx.restore();
      lysAt((D.lys ? D.lys[0] : 620) - cam, D.lys && D.lys[1] ? D.lys[1] : GY - 2, 80);   // lys: [x in der Strecke, unten (optional, z. B. auf einem Busch)]
      byId('hudTime').textContent = `${D.icon || '💜'} ${S.score} / ${S.total}`;
      byId('hudStars').textContent = `💥 ${S.hits}`;
      byId('hudProg').style.width = Math.min(100, S.kai.x / S.len * 100) + '%';
    },
  };
  function drawOrder(now) {   // Leiste oben: die nächsten 3 Brote, das linke ist jetzt dran
    const sw = 96, n = 3, w = sw * n + 24, x0 = VW / 2 - w / 2, y0 = 92, h = 104, ease = S.qShift * S.qShift;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 20); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 20); ctx.clip();
    for (let i = -1; i < n; i++) {
      const gi = i < 0 ? S.lastDone : S.queue[i]; if (gi === undefined) continue;
      const cx = x0 + 12 + sw * (i + 0.5 + ease), cy = y0 + h / 2;
      if (i === 0 && ease < 0.3) { const p = 1 + 0.06 * Math.sin(now / 160); ctx.strokeStyle = '#f2b632'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(cx - 42 * p, cy - 42 * p, 84 * p, 84 * p, 16); ctx.stroke(); }
      ctx.globalAlpha = i < 0 ? ease : i === 0 ? 1 : 0.55; emoji(D.good[gi].e, cx, cy + 24, i === 0 ? 66 : 54); ctx.globalAlpha = 1;
    }
    ctx.restore();
    emoji('👉', x0 - 30, y0 + h / 2 + 18, 44);
  }
  function drawButterfly(x, y, now, s) {   // Sprite 'butterfly' (Flügelschlag), sonst Emoji
    s = s || 1; const A = IMG.butterfly;
    if (A) { const f = A.frames[Math.floor(now / 90) % A.frames.length]; drawSprite(f, x, y + f.h * s / 2, false, 1, s); return; }
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (0.75 + 0.25 * Math.abs(Math.sin(now / 90))), s); emoji('🦋', 0, 26, 64); ctx.restore();
  }
  function drawBasket(x, y) {   // Weidenkorb, den Kai über dem Kopf hält: Boden bei y, oben offen
    const top = y - 44, wT = 58, wB = 40;
    ctx.save();
    ctx.fillStyle = '#8a5a26'; ctx.beginPath(); ctx.ellipse(x, top, wT, 11, 0, 0, 7); ctx.fill();   // Innenseite (dunkel)
    const g = ctx.createLinearGradient(0, top, 0, y); g.addColorStop(0, '#d9a45a'); g.addColorStop(1, '#a86f30');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - wT, top); ctx.lineTo(x - wB, y - 4); ctx.quadraticCurveTo(x, y + 6, x + wB, y - 4); ctx.lineTo(x + wT, top); ctx.ellipse(x, top, wT, 11, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(110,65,20,.55)'; ctx.lineWidth = 2;   // Flechtmuster
    for (let i = 1; i < 4; i++) { const yy = top + i * 11, ww = wT - (wT - wB) * i / 4; ctx.beginPath(); ctx.ellipse(x, yy, ww, 6, 0, 0, Math.PI); ctx.stroke(); }
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * wT / 3.6, top + 9); ctx.lineTo(x + i * wB / 3.6, y - 2); ctx.stroke(); }
    ctx.strokeStyle = '#7a4a1c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, top, wT, 11, 0, 0, 7); ctx.stroke();   // Rand
    ctx.restore();
  }
  function drawBoard(k, now) {
    const y = k.y + 4 + Math.sin(now / 180) * 3;
    ctx.save(); ctx.translate(k.x, y); ctx.rotate(-0.04); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(0, 0, 95, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff6b3d'; ctx.fillRect(-95, -2, 190, 4); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(k.x - 90 - i * 18, y + 8 - Math.abs(Math.sin(now / 120 + i)) * 10, 7 - i, 0, 7); ctx.fill(); }
  }
  function hurt() { const k = S.kai; if (k.blink > 0) return; S.hits++; k.blink = 1.1; SFX.hit(); const l = Math.min(3, S.score); S.score -= l; float(l ? '−' + l : t('ouch'), k.x, Math.max(70, k.y - 200), '#ff8a8a'); }
  function drawObstacle(o) {
    const art = D.obstacles && IMG[D.obstacles[o.kind % D.obstacles.length]];
    if (art) { drawSprite(art.frames[0], o.x, GY + 4, false, 1, o.h * 1.25 / art.frames[0].h); return; }
    const e = (D.obstEmoji || ['🪨', '🌾', '🪵'])[o.kind % (D.obstEmoji || [1, 2, 3]).length];
    if (o.kind === 1 && !D.obstEmoji) {   // Heuballen gezeichnet
      ctx.fillStyle = '#e2c25a'; ctx.beginPath(); ctx.roundRect(o.x - o.w / 2, GY - o.h, o.w, o.h, 12); ctx.fill();
      ctx.strokeStyle = '#b8932f'; ctx.lineWidth = 3; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(o.x - o.w / 2 + 6, GY - o.h + i * o.h / 4); ctx.lineTo(o.x + o.w / 2 - 6, GY - o.h + i * o.h / 4); ctx.stroke(); }
      return;
    }
    emoji(e, o.x, GY + 6, o.h * 1.25);
  }

  // =====================================================================
  // PHOTO: Stars laufen über den roten Teppich, Foto machen, wenn einer genau im Sucher ist (Cannes)
  // =====================================================================
  const photo = {
    btn: [{ ic: '📷', lb: 'btnPhoto' }, { ic: '📷', lb: 'btnPhoto' }], move: false, canvas: true, both: true,
    setup() {
      S.pool = D.stars || ['🦞', '🐙', '🦩', '🐧', '🦒', '🐼'];
      const idx = S.pool.map((_, i) => i).sort(() => Math.random() - 0.5); S.want = idx.slice(0, 3);   // 3 Wunsch-Stars, oben in der Leiste
      S.wi = 0; S.shots = []; S.picked = false; S.film = D.film || 5; S.n = 0; S.since = 0; S.walker = null; S.gap = 1.2; S.flash = 0; S.qShift = 0; S.best = null; S.total = S.want.length * 2;
      S.coinsShown = []; for (let i = 0; i < COINS; i++) S.coinsShown.push({ id: coinId(i), x: 120 + i * (VW - 240) / (COINS - 1), y: 120 + rnd(i) * 60 });
    },
    update(dt) {
      S.flash = Math.max(0, S.flash - dt * 2.5); S.qShift = Math.max(0, S.qShift - dt * 5);
      if (S.end) { S.endT += dt; if (S.endT > 1.3) finish(); return; }
      S.gap -= dt;
      if (!S.walker && S.gap <= 0) {   // nächster Star: spätestens jeder 3. ist der gesuchte
        let i = Math.floor(Math.random() * S.pool.length); if (S.since >= 2) i = S.want[S.wi];
        S.since = i === S.want[S.wi] ? 0 : S.since + 1;
        const dir = Math.random() < 0.5 ? 1 : -1;
        S.walker = { e: S.pool[i], i, dir, x: dir > 0 ? -110 : VW + 110, v: 340 + S.n * 25, t: 0 }; S.n++;
      }
      const s = S.walker;
      if (s) { s.t += dt; s.x += s.dir * s.v * dt; if (s.x > VW + 120 || s.x < -120) { S.walker = null; S.gap = 0.4; } }
      if (S.n > 30 && !S.walker) { S.end = true; S.endT = 0; }   // Sicherheit, falls niemand mehr drückt
    },
    draw(now) {
      drawScene(D.scene, 0, now);
      for (const c of S.coinsShown) if (!coinTaken(c.id)) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 6, now, 44, 'coin', c.x);
      const s = S.walker;
      if (s) {
        const anim = starAnimOf(s.i), bob = anim ? 0 : Math.abs(Math.sin(s.t * 6)) * 10, wave = anim ? 0 : Math.sin(s.t * 4) * 0.15;   // mit Laufbildern kein Hüpfen/Wackeln
        ctx.save(); const g = ctx.createRadialGradient(s.x, 600, 10, s.x, 600, 160); g.addColorStop(0, 'rgba(255,250,200,.45)'); g.addColorStop(1, 'rgba(255,250,200,0)'); ctx.fillStyle = g; ctx.fillRect(s.x - 170, 420, 340, 240); ctx.restore();
        starArt(s.i, s.e, s.x, 615 - bob - (D.starFly && D.starFly.includes(s.i) ? 70 + Math.sin(s.t * 3) * 15 : 0), D.starSize || 150, wave, s.dir < 0, s.t);   // starFly = diese fliegen (z. B. Bartgeier) if (D.shades) emoji('🕶️', s.x + 6, 530 - bob, 50);
      }
      if (S.grabDx !== undefined) { grab(S.grabDx); S.grabDx = undefined; }   // Foto aufnehmen, bevor Sucher, Leiste und Blitz darüber kommen
      lysImgOr(D.lys ? D.lys[0] * VW : VW * 0.07, 560, 76);
      // Sucher
      const x1 = VW / 2 - 150, x2 = VW / 2 + 150, y1 = 380, y2 = 660, l = 44;
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      [[x1, y1, 1, 1], [x2, y1, -1, 1], [x1, y2, 1, -1], [x2, y2, -1, -1]].forEach(([x, y, sx, sy]) => { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); });
      ctx.beginPath(); ctx.arc(VW / 2, (y1 + y2) / 2, 14, 0, 7); ctx.stroke(); ctx.restore();
      drawWant(now);
      if (S.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${S.flash})`; ctx.fillRect(0, 0, VW, VH); }
      drawFloats();
      byId('hudTime').textContent = `🎞️ ${S.film}`;
      byId('hudStars').textContent = `★ ${S.wi} / ${S.want.length}`;
      byId('hudProg').style.width = (S.wi / S.want.length * 100) + '%';
    },
    shoot() {
      if (S.flash > 0.5 || S.end || S.film <= 0) return;
      S.film--; S.flash = 1; tone(1400, 0.05, 'square', 0.08); setTimeout(() => tone(700, 0.08, 'square', 0.07), 60);
      const s = S.walker, dx = s ? Math.abs(s.x - VW / 2) : 999;
      if (!s || s.shot || dx >= 110) float(t('photoMiss'), VW / 2, 330, '#ffb3b3');
      else if (s.i !== S.want[S.wi]) { s.shot = 1; S.score = Math.max(0, S.score - 1); SFX.wrong(); float(t('photoWrong'), VW / 2, 330, '#ffc98a'); }   // falscher Star
      else {
        s.shot = 1; S.grabDx = dx; S.wi++; S.qShift = 1;
        if (dx < 45) { S.score += 2; float(t('photoPerfect'), VW / 2, 330, '#ffe28a'); SFX.star(); const c = S.coinsShown.find(c => !coinTaken(c.id)); if (c && takeCoin(c.id, 1)) float('+1', c.x, c.y - 30, '#ffd34d'); }
        else { S.score += 1; float(t('photoOk'), VW / 2, 330, '#bff59a'); tone(880, 0.12, 'triangle', 0.1); }
      }
      if (S.wi >= S.want.length || S.film <= 0) { S.end = true; S.endT = 0; }
    },
  };
  // Star/Tier zeichnen: echtes Bild aus D.starSprite (Bild Nummer i, schaut nach rechts), sonst das Emoji
  // D.starAnim = ['etna_fox', …]: eigenes Sprite-Sheet je Tier (Laufbilder / Flügelschlag) – wird benutzt, sobald es da ist
  function starAnimOf(i) { const n = D.starAnim && D.starAnim[i], B = n && IMG[n]; return B && B.frames && B.frames.length ? B : null; }
  function starFrame(i, t) {   // { f = Bild jetzt, b = Bild für die Grösse (immer Bild 1, damit nichts pumpt) }
    const B = starAnimOf(i); if (B) return { f: B.frames[Math.floor((t || 0) * (B.fps || 8)) % B.frames.length], b: B.frames[0] };
    const A = D.starSprite && IMG[D.starSprite], f = A && A.frames[i]; return f ? { f, b: f } : null;
  }
  function starArt(i, e, x, y, size, rot, flip, t) {
    const F = starFrame(i, t), f = F && F.f;
    if (f) { const sc = size * (D.starScale && D.starScale[i] || 1) / Math.max(F.b.h, F.b.w * 0.6); ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot * 0.4); drawSprite(f, 0, 0, flip, ctx.globalAlpha, sc); ctx.restore(); return; }
    emoji(e, x, y, size, rot);
  }
  function drawWant(now) {   // Leiste oben: die 3 Wunsch-Stars; der mit dem goldenen Rahmen ist jetzt dran, erledigte bekommen ✓
    const n = S.want.length, sw = 96, w = sw * n + 24, x0 = VW / 2 - w / 2, y0 = 92, h = 104;
    ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.82)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 20); ctx.fill();
    for (let i = 0; i < n; i++) {
      const cx = x0 + 12 + sw * (i + 0.5), cy = y0 + h / 2, done = i < S.wi, cur = i === S.wi && !S.end;
      if (cur) { const p = 1 + 0.06 * Math.sin(now / 160); ctx.strokeStyle = '#f2b632'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(cx - 42 * p, cy - 42 * p, 84 * p, 84 * p, 16); ctx.stroke(); }
      ctx.globalAlpha = done ? 0.35 : cur ? 1 : 0.6; starArt(S.want[i], S.pool[S.want[i]], cx, cy + 34, cur ? 70 : 58); ctx.globalAlpha = 1;
      if (done) emoji('✅', cx + 26, cy + 34, 34);
    }
    ctx.restore();
    emoji('📸', x0 - 34, y0 + h / 2 + 18, 44);
    for (let i = 0; i < (D.film || 5); i++) {   // Filmrolle: so viele Fotos sind noch übrig
      const fx = x0 + w + 22 + i * 26, on = i < S.film; ctx.fillStyle = on ? '#2b2b2b' : 'rgba(43,43,43,.25)'; ctx.beginPath(); ctx.roundRect(fx, y0 + 30, 22, 44, 4); ctx.fill();
      ctx.fillStyle = on ? '#9fd8ff' : 'rgba(255,255,255,.2)'; ctx.fillRect(fx + 4, y0 + 40, 14, 24);
    }
  }
  function grab(dx) {   // Bild aus dem Sucher als kleines Foto merken – am Ende sucht das Kind aus, welches ins Album kommt
    try {
      const k = DPR * SC, w = 300 * k, h = 280 * k, x = (VW / 2 - 150) * k, y = 380 * k;
      const o = document.createElement('canvas'); o.width = 400; o.height = 250; const c2 = o.getContext('2d');
      const sh = w * 250 / 400; c2.drawImage(cv, x, y + (h - sh) / 2, w, sh, 0, 0, 400, 250);
      const shot = { dx, data: o.toDataURL('image/jpeg', 0.72) }; S.shots = S.shots || []; S.shots.push(shot); if (!S.best || dx < S.best.dx) S.best = shot;
    } catch (e) {   // direkt als Datei geöffnet (file://): Bild darf nicht ausgelesen werden -> Foto als Zusammenstellung merken (Hintergrund + Tier/Star)
      const comp = compShot(); if (comp) { const shot = { dx, comp }; S.shots = S.shots || []; S.shots.push(shot); if (!S.best || dx < S.best.dx) S.best = shot; }
    }
  }
  function compShot() {
    const s = S.walker; if (!s) return null;
    const v = [VW / 2 - 150, 380 + (280 - 187.5) / 2, 300, 187.5], parts = [];
    const img = bgImage(D.scene);
    if (img && img.naturalWidth) { const sc = VH / img.naturalHeight, tw = img.naturalWidth * sc, m = BG_FOCUS[D.scene] || 0.5, off = tw > VW ? Math.max(0, Math.min(tw - VW, tw * m - VW / 2)) : (tw - VW) / 2; parts.push({ src: 'assets/bg/' + D.scene + '.jpg', x: -off, y: 0, w: tw, h: VH }); }
    const y = 615 - (D.starFly && D.starFly.includes(s.i) ? 70 : 0), size = D.starSize || 150, F = starFrame(s.i, s.t), f = F && F.f;
    if (f) { const sc = size * (D.starScale && D.starScale[s.i] || 1) / Math.max(F.b.h, F.b.w * 0.6); parts.push({ src: f.img.getAttribute('src'), cx: s.x, ax: f.ax, w: f.w * sc, h: f.h * sc, yb: y, flip: s.dir < 0 }); }
    else parts.push({ emo: s.e, x: s.x, y, size });
    return { v, parts };
  }

  // =====================================================================
  // MEMORY: Karten umdrehen und Paare finden (Côte d'Azur)
  // =====================================================================
  const memory = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], dom: true,
    setup() {
      const n = memN(); S.cols = n === 6 ? 3 : 4; S.rows = n === 12 ? 3 : 2;   // Kartenzahl wählt das Kind im Start-Fenster (6 · 8 · 12)
      const pairs = D.cards.slice().sort(() => Math.random() - 0.5).slice(0, n / 2); S.cards = pairs.concat(pairs).map((c, i) => ({ c, i })).sort(() => Math.random() - 0.5);
      S.open = []; S.found = 0; S.tries = 0; S.lock = false; S.total = pairs.length;
      const box = byId('memGrid'); box.innerHTML = S.cards.map((x, i) => `<button class="mcard" data-i="${i}"><span class="back">?</span><span class="front"><b>${x.c.e}</b><i>${esc(t(x.c.n))}</i></span></button>`).join('');
      box.querySelectorAll('.mcard').forEach(b => b.addEventListener('click', () => flip(+b.dataset.i, b)));
      box.classList.add('on'); layoutMem();
    },
    update() {},
    draw(now) {
      drawScene(D.scene, 0, now);
      ctx.fillStyle = 'rgba(10,20,40,.25)'; ctx.fillRect(0, 0, VW, VH);
      lysAt(VW - 52, VH - 14, 86);
      byId('hudTime').textContent = `🃏 ${S.found} / ${S.total}`;
      byId('hudStars').textContent = `🔁 ${S.tries}`;
      byId('hudProg').style.width = (S.found / S.total * 100) + '%';
    },
  };
  function flip(i, b) {
    if (paused || S.lock || S.count > 0 || b.classList.contains('up')) return;
    b.classList.add('up'); SFX.click(); S.open.push({ i, b });
    if (S.open.length < 2) return;
    S.tries++; const [a, c] = S.open; S.open = [];
    if (S.cards[a.i].c.e === S.cards[c.i].c.e) {
      S.found++; a.b.classList.add('ok'); c.b.classList.add('ok'); SFX.right(); speak(t(S.cards[a.i].c.n), true);
      for (let j = 0; j < COINS; j++) if (!coinTaken(coinId(j))) { if (takeCoin(coinId(j), 1)) refreshWallet(); break; }   // nächste noch nicht gefundene Münze (auch mit wenig Karten kommt man so zu allen 5)
      if (S.found === S.total) setTimeout(finish, 900);
    } else { S.lock = true; setTimeout(() => { a.b.classList.remove('up'); c.b.classList.remove('up'); S.lock = false; }, 900); }
  }
  function memN() { return [6, 8, 12].includes(SAVE.memCards) ? SAVE.memCards : 12; }
  function memBestKey(n) { return n === 12 ? 'best' : 'best' + n; }   // Rekord je Kartenzahl (12 Karten = alter Rekord)
  function layoutMem() {
    const box = byId('memGrid'); if (!box.classList.contains('on')) return;
    const top = 64, side = 12, right = 120, bottom = 10, W = innerWidth - side - right, H = innerHeight - top - bottom, cols = S.cols || 4, rows = S.rows || 3, gap = 8;
    const cw = Math.min((W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows) * 0.8);
    box.style.cssText = `left:${side + (W - (cw * cols + gap * (cols - 1))) / 2}px;top:${top}px;width:${cw * cols + gap * (cols - 1)}px;--cw:${cw}px;--ch:${cw / 0.8}px;grid-template-columns:repeat(${cols},var(--cw))`;
  }
  addEventListener('resize', layoutMem);

  // =====================================================================
  // SWIM: Kai taucht/schnorchelt von allein nach rechts, mit ⬆/⬇ hoch und runter, sammelt Dinge,
  // weicht Quallen & Co. aus (Raja Ampat, Hawaii). cave: true = Tropfsteinhöhle mit Stalaktiten oben und Stalagmiten unten (Cenote).
  // =====================================================================
  const WT = 130;   // Wasseroberfläche (oben)
  const swim = {
    btn: [{ ic: '⬇', lb: 'btnDown' }, { ic: '⬆', lb: 'btnUp' }], move: false, canvas: true, down: true,
    setup() {
      const L = D.length || 12000, hz = D.hazards || ['🪼']; S.len = L; S.t = 0; S.hits = 0;
      const k = S.kai = kaiNew(200); k.y = (WT + GY) / 2; k.vy = 0; k.vx = D.speed || 360;
      S.haz = []; S.pick = []; S.rocks = [];
      let x = 1000, i = 0;
      while (x < L - 600) {
        let mid;
        if (D.cave) {   // abwechselnd ein Tropfstein von oben bzw. von unten, Sammelsachen im freien Teil
          const top = i % 2 === 0, h = 180 + rnd(i * 1.7 + 2) * 120; S.rocks.push({ x, top, h, w: 150 });
          mid = top ? (WT + h + GY) / 2 + 20 : (WT + GY - h) / 2 - 20;
          if (D.hazards && rnd(i * 4.1) < 0.35) S.haz.push({ x: x + 260, y: (WT + GY) / 2, ph: rnd(i) * 6, e: hz[i % hz.length], amp: 120 });
        } else {
          mid = WT + 90 + rnd(i * 2.9 + 1) * (GY - WT - 180);
          if (rnd(i * 2.3 + 1) < 0.75) S.haz.push({ x: x + 40, y: WT + 90 + rnd(i * 5.1) * (GY - WT - 180), ph: rnd(i) * 6, e: hz[i % hz.length], amp: 40 + rnd(i * 3) * 60 });
        }
        for (let j = 0; j < 4; j++) S.pick.push({ x: x - 200 + j * 90 + (D.cave ? 0 : -60), y: mid + Math.sin(j * 1.3 + i) * 40 });
        x += (D.cave ? 600 : 520) + rnd(i * 1.3) * 300; i++;
      }
      S.coins = []; for (let j = 0; j < COINS; j++) { const cx = 1500 + (L - 2400) * (j + 0.5) / COINS; S.coins.push({ id: coinId(j), x: cx, y: WT + 70 + rnd(j * 7.7) * 120 }); }
      S.bub = []; S.total = S.pick.length;
    },
    update(dt) {
      const k = S.kai; S.t += dt; k.blink = Math.max(0, k.blink - dt);
      for (const b of S.bub) { b.y -= 70 * dt; b.x += Math.sin(S.t * 4 + b.p) * 20 * dt; b.t += dt; }
      S.bub = S.bub.filter(b => b.t < 2.5 && b.y > WT);
      if (Math.random() < dt * 3) S.bub.push({ x: k.x + 70, y: k.y - 10, p: Math.random() * 6, t: 0, r: 3 + Math.random() * 5 });
      if (S.done) { k.x += k.vx * dt; S.doneT += dt; if (S.doneT > 1.4) finish(); return; }
      const tv = INPUT.act ? -320 : INPUT.duck ? 320 : 50;   // ohne Taste sinkt Kai ganz langsam
      k.vy += (tv - k.vy) * Math.min(1, dt * 5); k.y = Math.max(WT + 45, Math.min(GY - 40, k.y + k.vy * dt));
      k.x += k.vx * dt; k.dist += k.vx * dt;
      for (const h of S.haz) { const hy = h.y + Math.sin(S.t * 1.8 + h.ph) * h.amp; if (!h.hit && Math.abs(h.x - k.x) < 64 && Math.abs(hy - k.y) < 44) { h.hit = true; hurt(); } }
      for (const r of S.rocks) {
        const d = Math.abs(k.x + 40 - r.x); if (d > r.w / 2) continue;
        const hh = r.h * (1 - d / (r.w / 2));   // Höhe des Tropfsteins an dieser Stelle (Spitze in der Mitte)
        if (!r.hit && (r.top ? k.y - 28 < WT + hh : k.y + 28 > GY - hh)) { r.hit = true; hurt(); }
      }
      for (const p of S.pick) if (!p.got && Math.abs(p.x - k.x) < 60 && Math.abs(p.y - k.y) < 48) { p.got = true; S.score++; tone(1400 + (S.score % 5) * 120, 0.07, 'triangle', 0.07); }
      for (const c of S.coins) if (!coinTaken(c.id) && Math.abs(c.x - k.x) < 60 && Math.abs(c.y - k.y) < 50 && takeCoin(c.id, 1)) float('+1', c.x, c.y - 30, '#ffd34d');
      if (k.x >= S.len) { S.done = true; S.doneT = 0; SFX.win(); bigMsg(t('finish'), 1200); }
    },
    draw(now) {
      const k = S.kai, cam = k.x - VW * 0.25; drawScene(D.scene, cam, now, 0.5);
      ctx.save(); ctx.translate(-cam, 0);
      const L = cam - 200, R = cam + VW + 200;
      if (D.manta) for (let mx = 1600; mx < S.len; mx += 3200) { const x = mx + Math.sin(now / 3000 + mx) * 300 + (k.x - mx) * 0.55; if (x > L - 300 && x < R + 300) drawManta(x, WT + 150 + Math.sin(now / 1400 + mx) * 40, now); }   // grosser Manta gleitet im Hintergrund vorbei
      for (const r of S.rocks) if (r.x > L && r.x < R) drawStalactite(r);
      for (const p of S.pick) if (!p.got && p.x > L && p.x < R) emoji(D.pick || '🐚', p.x, p.y + 24 + Math.sin(now / 300 + p.x) * 5, 48);
      for (const h of S.haz) if (!h.hit && h.x > L && h.x < R) emoji(h.e, h.x, h.y + 36 + Math.sin(S.t * 1.8 + h.ph) * h.amp, 74, Math.sin(now / 400 + h.ph) * 0.15);
      for (const c of S.coins) if (c.x > L && c.x < R && !coinTaken(c.id)) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 6, now, 46, 'coin', c.x);
      if (S.len > L && S.len < R + 200) drawGoal(S.len + 120, now);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; for (const b of S.bub) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); }
      drawSwimmer(k, now); drawFloats();
      ctx.restore();
      lysAt((D.lys ? D.lys[0] : 620) - cam, D.lys && D.lys[1] ? D.lys[1] : GY - 2, 80);   // lys: [x in der Strecke, unten (optional, z. B. auf einem Busch)]
      byId('hudTime').textContent = `${D.icon || D.pick || '🐚'} ${S.score} / ${S.total}`;
      byId('hudStars').textContent = `💥 ${S.hits}`;
      byId('hudProg').style.width = Math.min(100, k.x / S.len * 100) + '%';
    },
  };
  function drawSwimmer(k, now) {   // eigenes Bild 'kai_swim' (schwimmt nach rechts), sonst das Stehbild flach gelegt + Taucherbrille
    const vis = k.blink > 0 && Math.floor(k.blink * 14) % 2 ? 0.35 : 1, tilt = Math.max(-0.35, Math.min(0.35, k.vy / 900));
    const A = IMG.kai_swim;
    if (A) { const f = A.frames[Math.floor(now / 110) % A.frames.length]; ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(tilt); drawSprite(f, 0, f.h / 2, false, vis); ctx.restore(); return; }
    ctx.save(); ctx.globalAlpha = vis; ctx.translate(k.x, k.y); ctx.rotate(Math.PI / 2 + tilt + Math.sin(now / 200) * 0.05);
    drawSprite(IMG.kai_stand.frames[0], 0, 85, false, vis); ctx.restore();
    ctx.save(); ctx.globalAlpha = vis; emoji('🤿', k.x + 72, k.y + 20, 38); ctx.restore();
  }
  function drawManta(x, y, now) {   // Platzhalter-Manta (bis ein Bild da ist): breite Flügel, die langsam schlagen
    const A = IMG.manta; if (A) { drawSprite(A.frames[Math.floor(now / 160) % A.frames.length], x, y + 60, false, 0.85); return; }
    const f = Math.sin(now / 500) * 26;
    ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = '#2c3e5c';
    ctx.beginPath(); ctx.moveTo(x + 120, y); ctx.quadraticCurveTo(x + 20, y - 40 - f, x - 150, y - 70 - f); ctx.quadraticCurveTo(x - 60, y - 10, x - 90, y);
    ctx.quadraticCurveTo(x - 60, y + 10, x - 150, y + 60 + f * 0.4); ctx.quadraticCurveTo(x + 20, y + 30, x + 120, y); ctx.fill();
    ctx.strokeStyle = '#2c3e5c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 90, y); ctx.quadraticCurveTo(x - 160, y + 10, x - 230, y - 6); ctx.stroke();
    ctx.fillStyle = '#e9eef5'; ctx.beginPath(); ctx.ellipse(x + 60, y + 6, 22, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + 98, y - 8, 4, 0, 7); ctx.fill(); ctx.restore();
  }
  function drawStalactite(r) {   // Tropfstein: Spitze zeigt zur Mitte der Höhle
    const y0 = r.top ? WT - 40 : GY + 80, y1 = r.top ? WT + r.h : GY - r.h, w = r.w / 2;
    const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#5c4a3a'); g.addColorStop(1, '#b39a7c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(r.x - w, y0); ctx.quadraticCurveTo(r.x - w * 0.3, (y0 + y1) / 2, r.x, y1); ctx.quadraticCurveTo(r.x + w * 0.3, (y0 + y1) / 2, r.x + w, y0); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r.x - w * 0.4, y0); ctx.lineTo(r.x - 4, y1 + (r.top ? -20 : 20)); ctx.stroke();
  }
  function drawGoal(x, now) {   // Ziel unter Wasser: Schatz (Cenote) oder Fahne
    if (D.goal === 'chest') {
      ctx.fillStyle = '#7a4a1e'; ctx.beginPath(); ctx.roundRect(x - 60, GY - 70, 120, 70, 10); ctx.fill();
      ctx.fillStyle = '#9a5f28'; ctx.beginPath(); ctx.roundRect(x - 64, GY - 105, 128, 42, [24, 24, 6, 6]); ctx.fill();
      ctx.fillStyle = '#e8b84a'; ctx.fillRect(x - 64, GY - 68, 128, 8); ctx.fillRect(x - 8, GY - 80, 16, 26);
      const gl = 0.5 + 0.5 * Math.sin(now / 250); ctx.fillStyle = `rgba(255,220,90,${0.25 + gl * 0.3})`; ctx.beginPath(); ctx.ellipse(x, GY - 105, 90, 30, 0, 0, 7); ctx.fill();
      emoji('💎', x - 30, GY - 98, 34); emoji('👑', x + 20, GY - 102, 38);
      return;
    }
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 60, WT + 40, 8, GY - WT - 40); emoji('🏁', x - 20, WT + 120, 70);
  }

  // =====================================================================
  // CLIMB: Kai klettert von allein eine Felswand hoch (Eiger). Mit ◀ ▶ zur Seite: Edelweiss sammeln,
  // Steinschlag ausweichen (rotes „!“ oben warnt vorher). Oben am Gipfel ist das Ziel.
  // Bild 'ch_climb' (Felswand, oben/unten nahtlos) wird senkrecht gestapelt; Sprites 'kai_climb' und 'rock_fall' werden benutzt, wenn da.
  // =====================================================================
  const climb = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], move: true, noAct: true,
    wall() { const w = Math.min(VW * 0.42, 560); return [VW / 2 - w, VW / 2 + w]; },
    setup() {
      const L = D.length || 7000; S.len = L; S.t = 0;
      const [a, b] = climb.wall(), k = S.kai = kaiNew(VW / 2); k.alt = 0; k.y = CY;
      S.pick = []; S.rocks = []; S.rockT = 2.2;
      for (let alt = 500, i = 0; alt < L - 300; alt += 230 + rnd(i * 2.1) * 120, i++) {   // Edelweiss in kleinen Gruppen, mal links, mal rechts
        const x = a + 70 + rnd(i * 5.3 + 1) * (b - a - 140);
        S.pick.push({ x, alt });
        if (rnd(i * 3.3) < 0.45) S.pick.push({ x: Math.max(a + 60, Math.min(b - 60, x + (rnd(i) < 0.5 ? -90 : 90))), alt: alt + 70 });
      }
      S.total = S.pick.length;
      S.coins = []; for (let j = 0; j < COINS; j++) S.coins.push({ id: coinId(j), x: a + 90 + rnd(j * 9.1 + 4) * (b - a - 180), alt: 900 + (L - 1500) * (j + 0.5) / COINS });
    },
    update(dt) {
      const k = S.kai, [a, b] = climb.wall(); S.t += dt; k.blink = Math.max(0, k.blink - dt);
      if (S.done) { const G = summitGeo(CY, a, b); if (G) k.x += (G.standX - k.x) * Math.min(1, dt * 4); S.doneT += dt; if (S.doneT > 1.8) finish(); return; }   // oben: Kai geht zum Stein neben dem Kreuz
      const dir = (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0); if (dir) k.face = dir;
      k.x = Math.max(a + 50, Math.min(b - 50, k.x + dir * 430 * dt));
      const sp = (D.speed || 240) * (k.blink > 0 ? 0.5 : 1); k.alt += sp * dt; k.dist += sp * dt + Math.abs(dir) * 120 * dt;
      // Steinschlag: zuerst rotes „!“ oben, dann fällt der Stein senkrecht herunter (je höher, desto öfter)
      S.rockT -= dt;
      if (S.rockT <= 0 && k.alt < S.len - 650) {   // kurz vor dem Gipfel kein Steinschlag mehr
        const p = k.alt / S.len; S.rockT = Math.max(0.9, 2.3 - p * 1.3) * (0.8 + Math.random() * 0.4);
        const x = Math.random() < 0.55 ? Math.max(a + 50, Math.min(b - 50, k.x + (Math.random() - 0.5) * 120)) : a + 50 + Math.random() * (b - a - 100);
        S.rocks.push({ x, y: -90, warn: 1.0, vy: 560 + p * 220, rot: 0, n: S.rocks.length });
      }
      for (const r of S.rocks) {
        if (r.warn > 0) { r.warn -= dt; continue; }
        r.y += r.vy * dt; r.rot += dt * 4;
        if (!r.hit && Math.abs(r.x - k.x) < 62 && Math.abs(r.y - (CY - 90)) < 75) { r.hit = true; k.y = CY; hurt(); }
      }
      S.rocks = S.rocks.filter(r => r.y < VH + 100);
      for (const p of S.pick) { const sy = CY - (p.alt - k.alt); if (!p.got && Math.abs(p.x - k.x) < 62 && Math.abs(sy - (CY - 90)) < 70) { p.got = true; S.score++; tone(1300 + (S.score % 5) * 120, 0.07, 'triangle', 0.07); } }
      for (const c of S.coins) { const sy = CY - (c.alt - k.alt); if (!coinTaken(c.id) && Math.abs(c.x - k.x) < 62 && Math.abs(sy - (CY - 90)) < 70 && takeCoin(c.id, 1)) float('+1', c.x, sy - 30, '#ffd34d'); }
      if (k.alt >= S.len) { k.alt = S.len; S.rocks = []; S.done = true; S.doneT = 0; SFX.win(); bigMsg(t('summit'), 1200); }
    },
    draw(now) {
      const k = S.kai, [a, b] = climb.wall(), img = bgImage(D.scene);
      if (img && img.naturalWidth) {   // echtes Bild: senkrecht gestapelt, scrollt mit Kai nach unten
        const sc = VW / img.naturalWidth, th = img.naturalHeight * sc, off = (k.alt * 0.9) % th;
        for (let y = off - th; y < VH; y += th) ctx.drawImage(img, 0, Math.floor(y), VW, Math.ceil(th) + 1);
      } else drawClimbWall(k.alt, a, b);
      const sy = alt => CY - (alt - k.alt);
      if (sy(S.len) > -200) drawSummit(sy(S.len), a, b, now);
      for (const p of S.pick) { const y = sy(p.alt); if (!p.got && y > -60 && y < VH + 60) drawEdelweiss(p.x, y, now); }
      for (const c of S.coins) { const y = sy(c.alt); if (!coinTaken(c.id) && y > -60 && y < VH + 60) drawCoin(c.x, y, now, 46, 'coin', c.x); }
      lysAt(b - 70, 300, 80);   // Lys klettert mit: bleibt immer auf derselben Höhe rechts an der Wand (sonst wäre sie sofort weg)
      drawClimber(k, now);
      for (const r of S.rocks) {
        if (r.warn > 0) { if (Math.floor(r.warn * 8) % 2 === 0) drawWarn(r.x, 46); continue; }
        const A = IMG.rock_fall;
        if (A) { const f = A.frames[r.n % A.frames.length]; ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot); drawSprite(f, 0, f.h / 2, false, 1, 90 / f.h); ctx.restore(); }
        else emoji('🪨', r.x, r.y + 36, 76, r.rot);
      }
      drawFloats();
      byId('hudTime').textContent = `${D.icon || '🌼'} ${S.score} / ${S.total}`;
      byId('hudStars').textContent = `💥 ${S.hits}`;
      byId('hudProg').style.width = Math.min(100, k.alt / S.len * 100) + '%';
    },
  };
  const CY = 560;   // Kletterspiel: hier (Bildschirmhöhe) sind Kais Füsse
  function drawWarn(x, y) {
    ctx.fillStyle = '#e8322a'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 36px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', x, y + 2); ctx.textBaseline = 'alphabetic';
  }
  function drawClimbWall(alt, a, b) {   // Platzhalter: Himmel, Täler unten an den Seiten, graue Felswand mit Rissen und Griffen
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#7fb8ec'); g.addColorStop(1, '#cfe6fb'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#9ccf7a'; ctx.fillRect(0, VH - 90, VW, 90);
    const w = ctx.createLinearGradient(a - 60, 0, b + 60, 0); w.addColorStop(0, '#6f6a63'); w.addColorStop(0.5, '#9a948a'); w.addColorStop(1, '#6f6a63');
    ctx.fillStyle = w; ctx.beginPath(); ctx.moveTo(a - 40, 0);
    for (let y = 0; y <= VH; y += 40) ctx.lineTo(a - 40 - Math.sin((y + alt) / 90) * 18, y);
    ctx.lineTo(b + 40, VH); for (let y = VH; y >= 0; y -= 40) ctx.lineTo(b + 40 + Math.sin((y + alt) / 110) * 18, y); ctx.closePath(); ctx.fill();
    const s0 = Math.floor((alt - 200) / 70);
    for (let i = s0; i < s0 + Math.ceil(VH / 70) + 6; i++) {   // Griffe und Risse, fest an der Wand (scrollen mit)
      const y = CY - (i * 70 - alt), x = a + 30 + rnd(i * 1.37) * (b - a - 60);
      ctx.fillStyle = '#5c564f'; ctx.beginPath(); ctx.ellipse(x, y, 16 + rnd(i) * 10, 9, rnd(i * 2) - 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(x - 3, y - 3, 9, 4, 0, 0, 7); ctx.fill();
      if (rnd(i * 4.1) < 0.35) { ctx.strokeStyle = 'rgba(40,35,30,.45)'; ctx.lineWidth = 3; ctx.beginPath(); const cx = a + rnd(i * 6.6) * (b - a); ctx.moveTo(cx, y); ctx.lineTo(cx + 30, y + 40); ctx.lineTo(cx + 10, y + 80); ctx.stroke(); }
    }
  }
  // Gipfel: Bild 'eiger_summit' (Felsspitze mit Gipfelkreuz). Der Punkt SUMMIT_STAND im Bild (flacher Stein neben dem Kreuz) liegt dort, wo Kai oben steht.
  const SUMMIT_STAND = [0.56, 0.66];
  function summitGeo(y, a, b) { const A = IMG.eiger_summit, f = A && A.frames[0]; if (!f) return null; const w = (b - a) + 120, s = w / f.w, left = VW / 2 - w / 2; return { f, s, left, top: y - SUMMIT_STAND[1] * f.h * s, w, h: f.h * s, standX: left + SUMMIT_STAND[0] * w }; }
  function drawSummit(y, a, b, now) {
    const G = summitGeo(y, a, b);
    if (G && G.f.img.complete && G.f.img.naturalWidth) {
      const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, G.top + G.h * 0.8)); g.addColorStop(0, '#5fa3e6'); g.addColorStop(1, '#bfe0ff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, VW, Math.max(0, G.top + G.h * 0.8));   // Himmel hinter der Spitze
      ctx.drawImage(G.f.img, G.left, G.top, G.w, G.h); return;
    }
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, y + 40)); g.addColorStop(0, '#5fa3e6'); g.addColorStop(1, '#bfe0ff');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, Math.max(0, y + 40));   // über dem Gipfel nur noch Himmel
    ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(a - 60, y + 40); ctx.lineTo(VW / 2 - 60, y - 60); ctx.lineTo(VW / 2 + 70, y - 40); ctx.lineTo(b + 60, y + 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(VW / 2 - 6, y - 190, 12, 150); ctx.fillRect(VW / 2 - 40, y - 160, 80, 12);
    emoji('🚩', VW / 2 + 60, y - 120 + Math.sin(now / 300) * 3, 60);
  }
  function drawEdelweiss(x, y, now) {   // weisses Edelweiss (Stern aus Blütenblättern, gelbe Mitte)
    const s = 1 + Math.sin(now / 300 + x) * 0.06;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(120,130,140,.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(i / 7 * Math.PI * 2); ctx.beginPath(); ctx.ellipse(0, -16, 7, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#f1d14a'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill(); ctx.restore();
  }
  function drawClimber(k, now) {   // eigenes Bild 'kai_climb' (von hinten), sonst das Stehbild, das hin und her wackelt
    const vis = k.blink > 0 && Math.floor(k.blink * 14) % 2 ? 0.35 : 1, A = IMG.kai_climb;
    if (S.done && IMG.kai_cheer) { drawSprite(IMG.kai_cheer.frames[0], k.x, CY, false, vis); return; }   // oben am Gipfel: Kai jubelt
    if (A) {   // Kletterzyklus: rechter Fuss hoch, Mitte (aus 'Kai klettert 01'), linker Fuss hoch, Mitte (aus 'Kai klettert 02')
      const F = A.frames.concat(IMG.kai_climb2 ? IMG.kai_climb2.frames : []);
      drawSprite(F[Math.floor(k.dist / 45) % F.length], k.x, CY, false, vis); return;
    }
    const ph = Math.sin(k.dist / 30);
    ctx.save(); ctx.translate(k.x, CY + Math.abs(ph) * 6); ctx.rotate(ph * 0.06); drawSprite(IMG.kai_stand.frames[0], 0, 0, false, vis); ctx.restore();
  }

  // =====================================================================
  // DUNK: Käsefondue – die Gabel mit dem Brotwürfel schwingt über dem Tisch hin und her.
  // 1. Drücken = Gabel runter (nur über dem Topf landet das Brot im Käse, sonst fällt es auf den Tisch: −1).
  // 2. Drücken = wieder raus: im grünen Bereich +2, sonst +1; zu lange drin = Brot verloren (−1). Mit jedem Brot schwingt die Gabel schneller.
  // Bild 'ch_fondue' (Topf in der Mitte, Stelle = D.pot als Bruchteile des Bildes), Sprite 'fondue_fork' (1 Brot, 2 mit Käse, 3 leer).
  // =====================================================================
  const DIP = { short: 0.35, good: [0.6, 1.15], lost: 1.7 };
  const dunk = {
    btn: [{ ic: '🍞', lb: 'btnDip' }, { ic: '🍞', lb: 'btnDip' }], move: false, canvas: true,
    pot() { const p = D.pot && bgPt(D.pot[0], D.pot[1]); return p ? { x: p[0], y: p[1], r: D.potR || 110 } : { x: VW / 2, y: 520, r: 115 }; },
    setup() {
      S.time = D.time || 40; S.sp = 300; S.n = 0; S.drops = []; S.coinN = 0; S.coinList = [];
      S.fork = { x: VW / 2 - 300, dir: 1, st: 'swing', t: 0, y: 0, cheese: false };
    },
    shoot() {
      const f = S.fork;
      if (f.st === 'swing') { f.st = 'down'; f.t = 0; tone(420, 0.08, 'sine', 0.06, 260); }
      else if (f.st === 'in') {
        const tm = f.t;
        if (tm < DIP.short) { float(t('dipShort'), f.x, dunk.pot().y - 200, '#ffe08a'); f.st = 'up'; f.t = 0; f.cheese = false; return; }   // zu kurz: kein Käse dran, nochmal
        const good = tm >= DIP.good[0] && tm <= DIP.good[1], pts = good ? 2 : 1;
        S.score += pts; S.n++; S.sp = Math.min(760, S.sp * 1.07); f.cheese = true; f.st = 'up'; f.t = 0;
        float((good ? t('dipPerfect') + ' ' : '') + '+' + pts, f.x, dunk.pot().y - 220, '#bff59a'); good ? SFX.star() : tone(1200, 0.08, 'triangle', 0.08);
      }
    },
    update(dt) {
      const f = S.fork, P = dunk.pot(), span = Math.min(VW * 0.4, 560), lo = P.x - span, hi = P.x + span;
      f.t += dt;
      if (f.st === 'swing') { f.x += f.dir * S.sp * dt; if (f.x > hi) { f.x = hi; f.dir = -1; } if (f.x < lo) { f.x = lo; f.dir = 1; } f.y = 0; }
      else if (f.st === 'down') {
        f.y = Math.min(1, f.t / 0.22);
        for (const c of S.coinList) if (!c.got && Math.abs(c.x - f.x) < 55 && !coinTaken(c.id) && takeCoin(c.id, 1)) { c.got = true; float('+1', c.x, c.y - 30, '#ffd34d'); }
        if (f.t >= 0.22) {
          if (Math.abs(f.x - P.x) < P.r) { f.st = 'in'; f.t = 0; tone(180, 0.12, 'sine', 0.06); }
          else { S.score = Math.max(0, S.score - 1); SFX.wrong(); float(t('dipMiss') + ' −1', f.x, P.y - 200, '#ff8a8a'); S.drops.push({ x: f.x, y: P.y - 40, vy: -120, t: 0, to: D.tableY ? D.tableY * VH : P.y + 70 }); f.st = 'reload'; f.t = 0; }
        }
      }
      else if (f.st === 'in') { if (f.t > DIP.lost) { S.score = Math.max(0, S.score - 1); SFX.wrong(); float(t('dipLost') + ' −1', f.x, P.y - 200, '#ff8a8a'); f.st = 'reloadUp'; f.t = 0; } }
      else if (f.st === 'up') { f.y = Math.max(0, 1 - f.t / 0.35); if (f.t > (f.cheese ? 0.9 : 0.35)) { f.st = 'swing'; f.cheese = false; } }
      else if (f.st === 'reload' || f.st === 'reloadUp') { f.y = Math.max(0, 1 - f.t / 0.3); if (f.t > 0.55) { f.st = 'swing'; } }
      for (const d of S.drops) { d.t += dt; d.vy += 1400 * dt; d.y = Math.min(d.to, d.y + d.vy * dt); }
      S.drops = S.drops.filter(d => d.t < 1.6);
      const el = (D.time || 40) - S.time, next = (S.coinN + 0.7) * (D.time || 40) / (COINS + 0.5);   // Münze schwebt über dem Tisch: runtertunken genau dort holt sie
      if (S.coinN < COINS && el > next) { const id = coinId(S.coinN++); if (!coinTaken(id)) S.coinList.push({ id, x: lo + 40 + Math.random() * (hi - lo - 80), y: P.y - 120, t: 0 }); }
      for (const c of S.coinList) c.t += dt; S.coinList = S.coinList.filter(c => !c.got && c.t < 6);
      S.time -= dt; if (S.time <= 0) finish();
    },
    draw(now) {
      const P = dunk.pot(), img = bgImage(D.scene);
      if (img && img.naturalWidth) drawScene(D.scene, 0, now); else drawFonduePot(P, now);   // Platzhalter: Stube, Tisch + Topf selbst zeichnen
      lysImgOr(VW - 90, P.y + 40, 80);
      for (const c of S.coinList) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 6, now, 46, 'coin', c.x);
      for (const d of S.drops) drawBread(d.x, d.y, false, 1);
      const f = S.fork, up = P.y - 140, tipY = up + f.y * (P.y - 5 - up);   // Gabelspitze: oben schwingen, unten im Käse
      drawFork(f.x, tipY, f, now);
      if (f.st === 'in') drawDipGauge(f.x + (f.x < VW - 200 ? 130 : -130), P.y - 150, f.t);   // Uhr neben der Gabel
      drawFloats();
      timeHud(S.time); byId('hudStars').textContent = `${D.icon || '🧀'} ${S.score}`;
      byId('hudProg').style.width = Math.max(0, S.time / (D.time || 40) * 100) + '%';
    },
  };
  function drawFonduePot(P, now) {
    const g = ctx.createLinearGradient(0, 0, 0, P.y); g.addColorStop(0, '#6b3d24'); g.addColorStop(1, '#a5673e'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);   // Holzwand
    ctx.strokeStyle = 'rgba(60,30,15,.35)'; ctx.lineWidth = 3; for (let x = 40; x < VW; x += 110) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, P.y + 30); ctx.stroke(); }
    const wx = VW * 0.18, wy = 90; ctx.fillStyle = '#bfe0ff'; ctx.fillRect(wx, wy, 230, 170); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(wx, wy + 170); ctx.lineTo(wx + 80, wy + 70); ctx.lineTo(wx + 140, wy + 120); ctx.lineTo(wx + 190, wy + 60); ctx.lineTo(wx + 230, wy + 110); ctx.lineTo(wx + 230, wy + 170); ctx.fill();   // Fenster mit Schneebergen
    ctx.strokeStyle = '#4a2c17'; ctx.lineWidth = 10; ctx.strokeRect(wx, wy, 230, 170); ctx.beginPath(); ctx.moveTo(wx + 115, wy); ctx.lineTo(wx + 115, wy + 170); ctx.stroke();
    emoji('🔔', VW * 0.78, 200, 60, Math.sin(now / 600) * 0.15);
    ctx.fillStyle = '#c0392b'; ctx.fillRect(0, P.y + 30, VW, VH - P.y - 30);   // rot-weiss karierte Tischdecke
    ctx.fillStyle = '#fff'; for (let x = 0; x < VW; x += 60) for (let y = P.y + 30; y < VH; y += 60) if (((x + y) / 60) % 2 < 1) ctx.fillRect(x, y, 30, 30);
    ctx.fillStyle = '#4a2c17'; ctx.fillRect(P.x - 90, P.y + 30, 180, 22);
    const fl = 0.8 + Math.sin(now / 80) * 0.2; ctx.fillStyle = `rgba(255,140,30,${fl})`; ctx.beginPath(); ctx.ellipse(P.x, P.y + 40, 30 * fl, 14, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8e2f1b'; ctx.beginPath(); ctx.moveTo(P.x - P.r - 10, P.y); ctx.quadraticCurveTo(P.x - P.r, P.y + 50, P.x - 60, P.y + 40); ctx.lineTo(P.x + 60, P.y + 40); ctx.quadraticCurveTo(P.x + P.r, P.y + 50, P.x + P.r + 10, P.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5c842'; ctx.beginPath(); ctx.ellipse(P.x, P.y, P.r + 10, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(P.x - 30, P.y - 4, 26, 6, 0, 0, 7); ctx.fill();
  }
  function drawBread(x, y, cheese, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e8b866'; ctx.strokeStyle = '#a36d2c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x - 22, y - 22, 44, 44, 9); ctx.fill(); ctx.stroke();
    if (cheese) { ctx.fillStyle = '#f5c842'; ctx.beginPath(); ctx.roundRect(x - 25, y - 6, 50, 30, 10); ctx.fill(); ctx.fillRect(x - 6, y + 20, 8, 26); ctx.fillRect(x + 10, y + 18, 6, 16); }
    ctx.restore();
  }
  function drawFork(x, tipY, f, now) {   // Fonduegabel: Bild 'fondue_fork' (Spitze unten), sonst gezeichnet
    const brot = !(f.st === 'reload' || f.st === 'reloadUp'), A = IMG.fondue_fork;
    if (A) { const fr = A.frames[!brot ? 2 : f.cheese ? 1 : 0] || A.frames[0], s = 260 / A.frames[0].h, top = tipY + 40 - 260; drawSprite(fr, x, top + fr.h * s, false, 1, s); }   // alle Bilder oben (Griff) gleich ausgerichtet
    else {
      ctx.fillStyle = '#b0b6bd'; ctx.fillRect(x - 3, tipY - 210, 6, 210);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.roundRect(x - 9, tipY - 330, 18, 130, 8); ctx.fill();
      if (brot) drawBread(x, tipY - 10, f.cheese, 1);
    }
    if (f.cheese && f.st === 'up') {   // Käsefäden zum Topf
      ctx.strokeStyle = 'rgba(245,200,66,.9)'; ctx.lineWidth = 4; const P = dunk.pot();
      ctx.beginPath(); ctx.moveTo(x - 8, tipY + 20); ctx.quadraticCurveTo(x - 14, (tipY + P.y) / 2 + 20, x - 4, P.y); ctx.moveTo(x + 10, tipY + 20); ctx.quadraticCurveTo(x + 18, (tipY + P.y) / 2, x + 8, P.y); ctx.stroke();
    }
  }
  function drawDipGauge(x, y, tm) {   // Uhr über dem Topf: füllt sich; grüner Bereich = jetzt rausziehen
    const R = 34, a0 = -Math.PI / 2, ang = v => a0 + Math.min(1, v / DIP.lost) * Math.PI * 2;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(x, y, R + 8, 0, 7); ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#4cd964'; ctx.beginPath(); ctx.arc(x, y, R, ang(DIP.good[0]), ang(DIP.good[1])); ctx.stroke();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, R, a0, ang(tm)); ctx.stroke();
    emoji('🧀', x, y + 16, 30);
  }

  // =====================================================================
  // BIKE: Velo-Abfahrt (Uetliberg). Kai fährt von allein, ▶ = treten (schneller), ◀ = bremsen, Springen = über Hindernisse.
  // Baumstamm/Wurzel/Stein = springen, Schanze = hoher Sprung, Pfütze = bremst, Kuh auf dem Weg = bremsen, bis sie weggeht.
  // Sprites (wenn da): 'kai_bike' (1–4 treten, 5 Sprung, 6 bremsen), 'bike_obst' (Stamm, Wurzel, Stein, Schanze, Pfütze), 'cow_walk' (1 steht, 2–5 läuft).
  // =====================================================================
  const OB = { log: { i: 0, w: 120, h: 70 }, root: { i: 1, w: 110, h: 55 }, stone: { i: 2, w: 90, h: 58 }, ramp: { i: 3, w: 170, h: 70 }, puddle: { i: 4, w: 160, h: 14 } };
  const bike = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], move: true,
    setup() {
      const L = D.length || 15000; S.len = L; S.t = 0;
      const k = S.kai = kaiNew(220); k.vx = 380; k.crash = 0;
      S.obst = []; S.pick = []; S.cows = []; S.fx = [];
      const kinds = ['log', 'root', 'ramp', 'puddle', 'log', 'stone', 'ramp', 'root', 'cow'];
      let x = 1300, i = 0;
      while (x < L - 700) {
        const kind = kinds[i % kinds.length];
        if (kind === 'cow') { S.cows.push({ x, st: 'stand', t: 0, y: GY, sc: 1, warned: false }); x += 1300; i++; continue; }
        S.obst.push({ x, kind, ...OB[kind] });
        if (kind === 'ramp') for (let j = 0; j < 6; j++) S.pick.push({ x: x + 260 + j * 110, y: GY - 230 - Math.sin((j + 0.5) / 6 * Math.PI) * 170 });   // Blumenbogen über der Schanze
        else if (kind !== 'puddle') for (let j = 0; j < 3; j++) S.pick.push({ x: x - 100 + j * 100, y: GY - 60 - Math.sin((j + 0.5) / 3 * Math.PI) * 140 });
        else for (let j = 0; j < 3; j++) S.pick.push({ x: x + 300 + j * 90, y: GY - 45 });
        x += 760 + rnd(i * 2.7) * 420; i++;
      }
      S.total = S.pick.length;
      S.coins = []; S.coinN = 0;   // Münzen erscheinen erst beim Riesensprung über einer Schanze (im Bogen beim Herunterfliegen)
    },
    update(dt) {
      const k = S.kai; S.t += dt; k.blink = Math.max(0, k.blink - dt);
      for (const f of S.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 900 * dt; } S.fx = S.fx.filter(f => f.t < 0.8);
      if (S.done) { k.vx = Math.max(0, k.vx - 500 * dt); k.x += k.vx * dt; k.dist += k.vx * dt; S.doneT += dt; if (S.doneT > 1.6) finish(); return; }
      if (k.crash > 0) { k.crash -= dt; k.vx = 0; if (k.crash <= 0) { k.vx = 180; k.blink = 1.2; } }
      else {
        const target = INPUT.right ? 640 : INPUT.left ? 120 : 400, acc = INPUT.left ? 900 : 380;
        k.brake = INPUT.left && k.vx > 180;
        if (k.ground) k.vx += Math.sign(target - k.vx) * Math.min(Math.abs(target - k.vx), acc * dt);
        const onRamp = k.ground && S.obst.find(o => o.kind === 'ramp' && !o.done && Math.abs(o.x - k.x) < obW(o) / 0.85 / 2 + 10);   // Kai ist auf der Schanze
        if (onRamp && INPUT.act) onRamp.boost = true;   // auf der Schanze springen = Riesensprung oben
        else if (INPUT.act && k.ground) { k.ground = false; k.vy = -(820 + k.vx * 0.3); SFX.jump(); }
      }
      k.x += k.vx * dt; k.dist += k.vx * dt; kaiPhysics(k, dt);
      if (k.spin !== undefined) { if (k.ground) k.spin = undefined; else { k.spinT += dt; k.spin = -Math.PI * 2 * Math.min(1, Math.max(0, (k.spinT - 0.25) / 1.1)); } }   // Rückwärtssalto in der Luft
      for (const o of S.obst) {
        if (o.done || Math.abs(o.x - k.x) > obW(o) / 2 + 26) continue;
        if (o.kind === 'ramp') {   // Schanze: Kai fährt die Rampe hinauf und fliegt oben ab
          const rw = obW(o) / 0.85, u = (k.x - (o.x - rw / 2)) / rw;
          if (k.ground && u > 0 && u < 0.92) { k.y = GY - o.h * 1.1 * u; continue; }
          if (k.ground && u >= 0.92) {
            o.done = true; k.ground = false;
            if (o.boost || INPUT.act) {   // Riesensprung mit Rückwärtssalto – bleibt ganz im Bild (nur ~260 px hoch, dafür langsamer = lange in der Luft), beim Herunterfliegen Münzen im Bogen
              const VY = 655, G = 820;   // ergibt ca. 1,7 s in der Luft, der Salto (1,1 s) ist vor der Landung fertig
              k.vx = 520; k.vy = -VY; k.g = G; k.spin = 0; k.spinT = 0; float(t('rampJump'), k.x, GY - 260, '#ffe28a'); SFX.star();
              const x0 = k.x, y0 = k.y;
              for (const tt of [1.15, 1.3, 1.45]) if (S.coinN < COINS) { const id = coinId(S.coinN++); if (!coinTaken(id)) S.coins.push({ id, x: x0 + 520 * tt, y: y0 - 90 - (VY * tt - G / 2 * tt * tt) }); }
            } else { k.vy = -520; tone(500, 0.1, 'sine', 0.06, 700); }   // ohne Springen: nur ein kleiner Hüpfer
          }
          continue;
        }
        if (o.kind === 'puddle') { if (k.ground) { o.done = true; k.vx *= 0.6; float(t('splash'), k.x, GY - 200, '#bfe6ff'); tone(260, 0.2, 'sine', 0.08, 120); for (let j = 0; j < 10; j++) S.fx.push({ x: k.x, y: GY - 6, vx: (Math.random() - 0.3) * 300, vy: -200 - Math.random() * 250, t: 0 }); } continue; }
        if (!o.hit && k.crash <= 0 && k.y > GY - o.h + 8) { o.hit = true; crash(); }
      }
      for (const c of S.cows) {
        const d = c.x - k.x;
        if (c.st === 'stand' && d < 900) { c.st = 'wait'; c.t = 0; if (!c.warned) { c.warned = true; float(t('moo'), c.x, GY - 230, '#fff'); tone(180, 0.5, 'sawtooth', 0.05, 140); } }
        if (c.st === 'wait') { c.t += dt; if (c.t > 0.7) { c.st = 'leave'; c.t = 0; } }
        if (c.st === 'leave') { c.t += dt; c.x += 70 * dt; c.y = GY - Math.min(1, c.t / 2.2) * 120; c.sc = 1 - Math.min(1, c.t / 2.2) * 0.4; }
        const onPath = c.y > GY - 25;
        if (onPath && !c.hit && k.crash <= 0 && Math.abs(c.x - k.x) < 90 && k.y > GY - 120) { c.hit = true; crash(); }
      }
      for (const p of S.pick) if (!p.got && Math.abs(p.x - k.x) < 55 && Math.abs(p.y - (k.y - 90)) < 85) { p.got = true; S.score++; tone(1300 + (S.score % 5) * 120, 0.07, 'triangle', 0.07); }
      for (const c of S.coins) if (!coinTaken(c.id) && Math.abs(c.x - k.x) < 60 && Math.abs(c.y - (k.y - 90)) < 90 && takeCoin(c.id, 1)) float('+1', c.x, c.y - 30, '#ffd34d');
      if (k.x >= S.len) { S.done = true; S.doneT = 0; SFX.win(); bigMsg(t('finish'), 1200); }
    },
    draw(now) {
      const k = S.kai, cam = k.x - VW * 0.25; drawScene(D.scene, cam, now, 1);
      ctx.save(); ctx.translate(-cam, 0);
      const L = cam - 250, R = cam + VW + 250;
      for (const o of S.obst) if (o.x > L && o.x < R && !(o.kind === 'puddle' && o.gone)) drawBikeObst(o);
      for (const c of S.cows) if (c.x > L && c.x < R) drawCow(c, now);
      for (const p of S.pick) if (!p.got && p.x > L && p.x < R) drawDaisy(p.x, p.y, now);
      for (const c of S.coins) if (c.x > L && c.x < R && !coinTaken(c.id)) drawCoin(c.x, c.y + Math.sin(now / 300 + c.x) * 6, now, 46, 'coin', c.x);
      if (S.len > L && S.len < R + 200) { ctx.fillStyle = '#fff'; ctx.fillRect(S.len + 40, GY - 260, 8, 260); emoji('🏁', S.len + 90, GY - 170, 80); }
      ctx.fillStyle = 'rgba(120,160,220,.9)'; for (const f of S.fx) { ctx.beginPath(); ctx.arc(f.x, f.y, 6, 0, 7); ctx.fill(); }
      drawBiker(k, now); drawFloats();
      ctx.restore();
      lysAt((D.lys ? D.lys[0] : 620) - cam, D.lys && D.lys[1] ? D.lys[1] : GY - 2, 80);
      byId('hudTime').textContent = `${D.icon || '🌼'} ${S.score} / ${S.total}`;
      byId('hudStars').textContent = `💥 ${S.hits}`;
      byId('hudProg').style.width = Math.min(100, k.x / S.len * 100) + '%';
    },
  };
  function obW(o) { const f = IMG.bike_obst && IMG.bike_obst.frames[o.i]; return f && o.kind !== 'puddle' ? f.w * (o.h * 1.15 / f.h) * 0.85 : o.w; }   // so breit ist das Hindernis im Bild
  function crash() { const k = S.kai; k.crash = 1.1; k.ground = true; k.y = GY; k.vy = 0; hurt(); k.blink = 0; }
  function drawBikeObst(o) {
    const A = IMG.bike_obst, f = A && A.frames[o.i];
    if (f) { drawSprite(f, o.x, GY + 6, false, 1, (o.kind === 'puddle' ? o.w / f.w : o.h * 1.15 / f.h)); return; }
    ctx.save();
    if (o.kind === 'log') {   // Platzhalter: liegender Stamm mit Rinde und Jahresringen
      ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.roundRect(o.x - o.w / 2, GY - o.h, o.w, o.h, 30); ctx.fill();
      ctx.strokeStyle = '#4a2e17'; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(o.x - o.w / 2 + 25, GY - o.h / 2 + i * 12); ctx.lineTo(o.x + o.w / 2 - 40, GY - o.h / 2 + i * 12 + 3); ctx.stroke(); }
      ctx.fillStyle = '#d9b07a'; ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 - 18, GY - o.h / 2, 18, o.h / 2 - 2, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#a57a48'; ctx.lineWidth = 2; for (const r of [12, 7, 3]) { ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 - 18, GY - o.h / 2, r * 0.6, r * 1.6, 0, 0, 7); ctx.stroke(); }
    } else if (o.kind === 'root') { ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(o.x - o.w / 2, GY); ctx.quadraticCurveTo(o.x, GY - o.h * 2, o.x + o.w / 2, GY); ctx.stroke(); }
    else if (o.kind === 'stone') { ctx.fillStyle = '#8d8a85'; ctx.beginPath(); ctx.ellipse(o.x, GY - o.h / 2 + 4, o.w / 2, o.h / 2 + 4, 0, Math.PI, 0); ctx.lineTo(o.x + o.w / 2, GY); ctx.lineTo(o.x - o.w / 2, GY); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.ellipse(o.x - 14, GY - o.h + 16, 16, 7, -0.3, 0, 7); ctx.fill(); }
    else if (o.kind === 'ramp') { ctx.fillStyle = '#b07a3e'; ctx.beginPath(); ctx.moveTo(o.x - o.w / 2, GY); ctx.lineTo(o.x + o.w / 2, GY - o.h); ctx.lineTo(o.x + o.w / 2, GY); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7d5228'; ctx.lineWidth = 3; for (let i = 1; i < 5; i++) { const x = o.x - o.w / 2 + i * o.w / 5; ctx.beginPath(); ctx.moveTo(x, GY); ctx.lineTo(x, GY - o.h * i / 5); ctx.stroke(); } }
    else if (o.kind === 'puddle') { ctx.fillStyle = 'rgba(70,110,170,.75)'; ctx.beginPath(); ctx.ellipse(o.x, GY + 2, o.w / 2, 10, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(o.x - 20, GY, 30, 3, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawCow(c, now) {
    const A = IMG.cow_walk;
    if (A) { const f = c.st === 'leave' ? A.frames[1 + Math.floor(now / 140) % Math.max(1, A.frames.length - 1)] : A.frames[0]; drawSprite(f, c.x, c.y + 4, false, 1, c.sc * 150 / A.frames[0].h); return; }
    emoji('🐄', c.x, c.y + 8, 150 * c.sc);
  }
  function drawDaisy(x, y, now) {   // Wiesenblume (weiss mit gelber Mitte)
    const s = 0.9 + Math.sin(now / 300 + x) * 0.06; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i / 8 * Math.PI * 2); ctx.beginPath(); ctx.ellipse(0, -14, 6, 12, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#f5c518'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill(); ctx.restore();
  }
  function drawBiker(k, now) {   // Bild 'kai_bike', sonst gezeichnetes Velo + Kai
    const vis = k.blink > 0 && Math.floor(k.blink * 14) % 2 ? 0.35 : 1, A = IMG.kai_bike;
    ctx.fillStyle = 'rgba(30,40,60,.25)'; ctx.beginPath(); ctx.ellipse(k.x, GY + 2, 70 * (1 - Math.min((GY - k.y) / 500, 0.5)), 8, 0, 0, 7); ctx.fill();
    const tilt = k.spin !== undefined ? k.spin : k.crash > 0 ? 1.2 * Math.min(1, (1.1 - k.crash) * 5) : !k.ground ? Math.max(-0.25, Math.min(0.2, k.vy / 2500)) : 0;
    ctx.save(); ctx.translate(k.x, k.y - 90); ctx.rotate(tilt); ctx.translate(0, 90);   // Drehpunkt in der Mitte (für den Salto)
    if (A) { const n = A.frames.length, f = !k.ground && n > 4 ? A.frames[4] : k.brake && n > 5 ? A.frames[5] : A.frames[Math.floor(k.dist / 50) % Math.min(4, n)]; drawSprite(f, 0, 2, false, vis); ctx.restore(); return; }
    ctx.globalAlpha = vis; const r = 34, ph = k.dist / 30;
    ctx.strokeStyle = '#222'; ctx.lineWidth = 6; for (const wx of [-52, 52]) { ctx.beginPath(); ctx.arc(wx, -r, r, 0, 7); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + Math.cos(ph) * r, -r + Math.sin(ph) * r); ctx.lineTo(wx - Math.cos(ph) * r, -r - Math.sin(ph) * r); ctx.stroke(); ctx.lineWidth = 6; }
    ctx.strokeStyle = '#d0312d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-52, -r); ctx.lineTo(-8, -r); ctx.lineTo(30, -95); ctx.lineTo(-24, -95); ctx.lineTo(-8, -r); ctx.moveTo(52, -r); ctx.lineTo(34, -110); ctx.lineTo(22, -118); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(k.x - 6, k.y - 48); ctx.rotate(tilt); drawSprite(IMG.kai_stand.frames[0], 0, 0, false, vis, 0.78); ctx.restore();
  }

  // =====================================================================
  // SEARCH: Bernhardiner – im Schneesturm warten verirrte Wanderer hinter Schneehaufen. Bruno findet sie mit der Nase
  // (Duft-Anzeige über Bruno, ganz nah bellt er). Kai gräbt mit „Graben“: Wanderer gefunden = +1, er bekommt eine Decke und winkt.
  // Leerer Haufen = 3 Sekunden weg (manchmal liegt eine Münze drin). Sind alle gefunden, kommen neue Haufen. Zeit läuft.
  // Sprites (wenn da): 'bruno' (1–4 laufen, 5 steht, 6 schnüffelt, 7 bellt, 8 sitzt), 'hikers' (1–4 frierend, 5–8 mit Decke).
  // =====================================================================
  const search = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⛏️', lb: 'btnDig' }], move: true,
    setup() {
      S.time = D.time || 30; S.round = 0; S.coinN = 0; S.flakes = [];
      for (let i = 0; i < 140; i++) S.flakes.push({ x: Math.random() * 1, y: Math.random() * VH, r: 1.5 + Math.random() * 3.5, v: 60 + Math.random() * 90 });
      const k = S.kai = kaiNew(VW * 0.15); S.bruno = { x: k.x + 110, face: 1, dist: 0, bark: 0, barkT: 0 };
      search.round();
    },
    round() {
      const n = 6, hide = S.round === 0 ? 2 : 3, ids = [...Array(n).keys()].sort(() => Math.random() - 0.5).slice(0, hide);
      S.mounds = []; for (let i = 0; i < n; i++) S.mounds.push({ x: 150 + (VW - 300) * (i + 0.5) / n + (Math.random() - 0.5) * 40, w: 150 + Math.random() * 40, who: ids.includes(i) ? Math.floor(Math.random() * 4) : -1, dug: 0, t: 0 });
      S.left = hide; S.round++; S.next = 0;
    },
    shoot() {
      const k = S.kai; if (k.dig > 0) return;
      let m = null, best = 140; for (const o of S.mounds) { const d = Math.abs(o.x - k.x); if (!o.dug && d < best) { best = d; m = o; } }
      if (!m) { float(t('digNothing'), k.x, GY - 220, '#fff'); return; }
      k.dig = 0.45; m.dug = 1; m.t = 0; k.face = m.x >= k.x ? 1 : -1; tone(200, 0.12, 'square', 0.04);
      setTimeout(() => {
        if (!S || S.over) return;
        if (m.who >= 0) { S.score++; S.left--; m.happy = 0; float(t('rescued') + ' +1', m.x, GY - 230, '#bff59a'); SFX.star(); if (S.left <= 0) S.next = 1.8; }
        else if (S.coinN < COINS && Math.random() < 0.45) { const id = coinId(S.coinN++); if (!coinTaken(id) && takeCoin(id, 1)) float('+1 🪙', m.x, GY - 220, '#ffd34d'); }
        else { S.time -= 3; SFX.wrong(); float(t('digEmpty') + ' −3 s', m.x, GY - 220, '#ffc98a'); }
      }, 400);
    },
    update(dt) {
      const k = S.kai, b = S.bruno;
      for (const f of S.flakes) { f.y += f.v * dt; f.x += (Math.sin(f.y / 60) * 20 + 40) * dt / VW; if (f.y > VH) { f.y = -10; f.x = Math.random(); } if (f.x > 1) f.x -= 1; }
      if (k.dig > 0) { k.dig -= dt; k.vx = 0; }
      else { const dir = (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0); k.vx = dir * 470; if (dir) k.face = dir; k.x = Math.max(60, Math.min(VW - 60, k.x + k.vx * dt)); }
      k.dist += Math.abs(k.vx) * dt;
      const bx = Math.max(60, Math.min(VW - 60, k.x + k.face * 120)), bv = (bx - b.x) * Math.min(1, dt * 4); b.x += bv; b.dist += Math.abs(bv); if (Math.abs(bv) > 0.5) b.face = Math.sign(bv);
      // Duft: wie nah ist Bruno am nächsten Wanderer?
      let d = 9999; for (const o of S.mounds) if (!o.dug && o.who >= 0) d = Math.min(d, Math.abs(o.x - b.x));
      b.heat = Math.max(0, 1 - d / 650); b.barkT -= dt; b.bark = Math.max(0, b.bark - dt);
      if (b.heat > 0.82 && b.barkT <= 0) { b.barkT = 1.3; b.bark = 0.5; float(t('woof'), b.x, GY - 170, '#fff'); tone(320, 0.09, 'square', 0.06, 220); setTimeout(() => tone(300, 0.09, 'square', 0.06, 200), 140); }
      for (const o of S.mounds) { o.t += dt; if (o.happy !== undefined) o.happy += dt; }
      if (S.next > 0) { S.next -= dt; if (S.next <= 0) { bigMsg(t('moreHikers'), 1100); search.round(); } }
      S.time -= dt; if (S.time <= 0) { S.time = 0; finish(); }
    },
    draw(now) {
      drawScene(D.scene, 0, now);
      ctx.fillStyle = 'rgba(235,242,255,.28)'; ctx.fillRect(0, 0, VW, VH);   // Schneesturm: alles etwas weisser
      lysImgOr(VW * 0.85, GY - 2, 80);
      for (const o of S.mounds) drawMound(o, now);
      drawBruno(S.bruno, now); drawKai(S.kai);
      ctx.fillStyle = 'rgba(255,255,255,.9)'; for (const f of S.flakes) { ctx.beginPath(); ctx.arc(f.x * VW, f.y, f.r, 0, 7); ctx.fill(); }
      drawFloats();
      timeHud(S.time); byId('hudStars').textContent = `🧣 ${S.score}`;
      byId('hudProg').style.width = Math.max(0, S.time / (D.time || 30) * 100) + '%';
    },
  };
  function drawMound(o, now) {   // Schneehaufen; nach dem Graben flach, dahinter der Wanderer (zuerst frierend, dann mit Decke winkend)
    const h = o.dug ? Math.max(18, 70 * (1 - Math.min(1, o.t / 0.6))) : 70 + Math.sin(o.x) * 8;
    if (o.who >= 0 && o.dug && o.t > 0.5) {
      const H = IMG.hikers, happy = o.happy !== undefined && o.happy > 0.8, wave = happy ? Math.sin(now / 180) * 0.06 : Math.sin(now / 40) * 0.02;
      if (H) { const f = H.frames[o.who + (happy ? 4 : 0)] || H.frames[0]; ctx.save(); ctx.translate(o.x, GY); ctx.rotate(wave); drawSprite(f, 0, 0, false, 1, 170 / H.frames[0].h); ctx.restore(); }
      else { emoji(happy ? '🙋' : '🥶', o.x, GY - 10, 110, wave); if (happy) emoji('🧣', o.x + 4, GY - 40, 50); }
    }
    ctx.fillStyle = 'rgba(70,100,150,.22)'; ctx.beginPath(); ctx.ellipse(o.x + 10, GY + 8, o.w / 2 + 14, 14, 0, 0, 7); ctx.fill();   // Schatten, damit man den Haufen im Schnee sieht
    const g = ctx.createLinearGradient(o.x - o.w / 2, GY - h, o.x + o.w / 2, GY); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#dbe8f8'); g.addColorStop(1, '#9db8dc');
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(110,140,185,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(o.x, GY + 4, o.w / 2, h, 0, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(o.x - o.w * 0.15, GY - h * 0.7, o.w * 0.18, h * 0.18, -0.3, 0, 7); ctx.fill();
  }
  function drawBruno(b, now) {   // Bruno mit Duft-Anzeige (Wellen über dem Kopf: je mehr und je röter, desto näher)
    const A = IMG.bruno, moving = Math.abs(S.kai.vx) > 10;
    if (A) { const n = A.frames.length, f = b.bark > 0 && n > 6 ? A.frames[6] : moving ? A.frames[Math.floor(b.dist / 35) % 4] : b.heat > 0.3 && n > 5 ? A.frames[5] : A.frames[Math.min(4, n - 1)]; drawSprite(f, b.x, GY + 4, b.face < 0, 1, 130 / A.frames[0].h); }
    else { ctx.save(); ctx.translate(b.x, GY); ctx.scale(b.face > 0 ? -1 : 1, 1); emoji('🐕', 0, 6, 120); ctx.restore(); }
    const lv = Math.ceil(b.heat * 4), col = b.heat > 0.82 ? '#ff5a4a' : b.heat > 0.5 ? '#ffb020' : '#ffffff';
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 4;
    for (let i = 0; i < lv; i++) { const r = 14 + i * 12, w = Math.sin(now / 120 + i) * 3; ctx.beginPath(); ctx.arc(b.x + b.face * 40, GY - 150 + w, r, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke(); }
    ctx.restore();
  }

  // =====================================================================
  // GONDOLA (PROBE Italien): Blick von oben, die Gondel fährt von allein den Kanal hinauf. ◀ ▶ lenken.
  // Pfähle, Wassertaxis und Gondeln ausweichen, goldene Masken einsammeln, unter Brücken durch.
  // Bilder (wenn da): Hintergrund 'it_canal' (oben/unten nahtlos), 'gondola_top' (4 Ruderbilder), 'canal_obst' (Pfähle, Taxi, Gondel, Maske, Brücke).
  // =====================================================================
  const GY2 = 520;   // Gondel: Bildschirmhöhe der Gondel-Mitte
  const gondola = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], move: true, noAct: true,
    lane() { const im = bgImage(D.scene); if (im && im.naturalWidth) return [VW * 0.24, VW * 0.75];   // echtes Kanalbild: Wasser liegt bei 24–75 % der Breite
      const w = Math.min(VW * 0.36, 430); return [VW / 2 - w, VW / 2 + w]; },
    setup() {
      const L = D.length || 9000; S.len = L; S.t = 0; const [a, b] = gondola.lane();
      const k = S.kai = kaiNew(VW / 2); k.alt = 0; S.obst = []; S.pick = []; S.bridges = [];
      for (let alt = 700, i = 0; alt < L - 400; alt += 380 + rnd(i * 1.7) * 260, i++) {
        const r = rnd(i * 3.1), x = a + 60 + rnd(i * 5.7 + 2) * (b - a - 120);
        if (i % 6 === 5) { S.bridges.push({ alt }); continue; }
        S.obst.push({ alt, x, kind: r < 0.45 ? 'pole' : r < 0.75 ? 'taxi' : 'boat', v: r < 0.45 ? 0 : 90 + rnd(i) * 60 });
        const px = x < (a + b) / 2 ? x + 170 : x - 170; for (let j = 0; j < 3; j++) S.pick.push({ x: Math.max(a + 50, Math.min(b - 50, px)), alt: alt + 40 + j * 70 });
      }
      S.total = S.pick.length;
      S.coins = []; for (let j = 0; j < COINS; j++) S.coins.push({ id: coinId(j), x: a + 70 + rnd(j * 8.3) * (b - a - 140), alt: 1200 + (L - 1800) * (j + 0.5) / COINS });
    },
    update(dt) {
      const k = S.kai, [a, b] = gondola.lane(); S.t += dt; k.blink = Math.max(0, k.blink - dt);
      if (S.done) { k.alt += 200 * dt; S.doneT += dt; if (S.doneT > 1.4) finish(); return; }
      const dir = (INPUT.right ? 1 : 0) - (INPUT.left ? 1 : 0); k.vx += ((dir * 380) - (k.vx || 0)) * Math.min(1, dt * 4);   // Gondel lenkt weich (gleitet etwas nach)
      k.x = Math.max(a + 45, Math.min(b - 45, k.x + k.vx * dt));
      const sp = (D.speed || 260) * (k.blink > 0 ? 0.6 : 1); k.alt += sp * dt; k.dist += sp * dt;
      const sy = alt => GY2 - (alt - k.alt);
      for (const o of S.obst) {
        o.alt -= o.v * dt;   // Taxis und Gondeln kommen entgegen
        const y = sy(o.alt), hw = o.kind === 'pole' ? 30 : 40, hh = o.kind === 'pole' ? 30 : 95;
        if (!o.hit && Math.abs(o.x - k.x) < hw + 32 && Math.abs(y - GY2) < hh + 70) { o.hit = true; k.y = GY2; hurt(); }
      }
      for (const p of S.pick) if (!p.got && Math.abs(p.x - k.x) < 60 && Math.abs(sy(p.alt) - GY2) < 80) { p.got = true; S.score++; tone(1300 + (S.score % 5) * 120, 0.07, 'triangle', 0.07); }
      for (const c of S.coins) if (!coinTaken(c.id) && Math.abs(c.x - k.x) < 60 && Math.abs(sy(c.alt) - GY2) < 80 && takeCoin(c.id, 1)) float('+1', c.x, sy(c.alt) - 30, '#ffd34d');
      if (k.alt >= S.len) { S.done = true; S.doneT = 0; SFX.win(); bigMsg(t('finish'), 1200); }
    },
    draw(now) {
      const k = S.kai, [a, b] = gondola.lane(), img = bgImage(D.scene), sy = alt => GY2 - (alt - k.alt);
      if (img && img.naturalWidth) { const sc = VW / img.naturalWidth, th = img.naturalHeight * sc, off = k.alt % th; for (let y = off - th; y < VH; y += th) ctx.drawImage(img, 0, Math.floor(y), VW, Math.ceil(th) + 1); }
      else drawCanal(k.alt, a, b, now);
      const A = IMG.canal_obst;
      for (const p of S.pick) { const y = sy(p.alt); if (!p.got && y > -60 && y < VH + 60) { if (A && A.frames[3]) drawSprite(A.frames[3], p.x, y + 34, false, 1, 68 / A.frames[3].h); else drawMask(p.x, y, 26, '#f2c230', now); } }
      for (const c of S.coins) { const y = sy(c.alt); if (!coinTaken(c.id) && y > -60 && y < VH + 60) drawCoin(c.x, y, now, 46, 'coin', c.x); }
      for (const o of S.obst) { const y = sy(o.alt); if (y < -150 || y > VH + 150) continue; drawCanalObst(o, y, now); }
      drawGondola(k, now);
      for (const br of S.bridges) { const y = sy(br.alt); if (y > -120 && y < VH + 120) drawBridge(y, a, b); }   // Brücke über der Gondel (man fährt darunter durch)
      drawFloats();
      lysAt(b + 60, 300, 80);
      byId('hudTime').textContent = `🎭 ${S.score} / ${S.total}`;
      byId('hudStars').textContent = `💥 ${S.hits}`;
      byId('hudProg').style.width = Math.min(100, k.alt / S.len * 100) + '%';
    },
  };
  function drawCanal(alt, a, b, now) {   // Platzhalter von oben: Wasser, Steinweg, bunte Hausdächer
    ctx.fillStyle = '#3aa9a8'; ctx.fillRect(0, 0, VW, VH);
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) { const y = ((i * 97 + alt * 1) % (VH + 60)) - 30, x = a + 40 + rnd(i) * (b - a - 80); ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.quadraticCurveTo(x, y - 8 + Math.sin(now / 400 + i) * 4, x + 30, y); ctx.stroke(); }
    const cols = ['#d9694a', '#e8b04b', '#c9573f', '#e3c27a', '#b5523b', '#f0a35e'];
    for (const side of [0, 1]) {
      const x0 = side ? b + 30 : 0, w = side ? VW - b - 30 : a - 30;
      ctx.fillStyle = '#cbbfa8'; ctx.fillRect(side ? b : a - 30, 0, 30, VH);
      const s0 = Math.floor((alt - 400) / 160);
      for (let i = s0; i < s0 + 9; i++) { const y = GY2 - (i * 160 - alt) - 160; ctx.fillStyle = cols[((i % 6) + 6 + side * 3) % 6]; ctx.fillRect(x0, y, w, 156); ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let r = 0; r < 156; r += 14) ctx.fillRect(x0, y + r, w, 3); }
    }
  }
  function drawBridge(y, a, b) {
    const A = IMG.canal_obst, f = A && A.frames[4]; if (f) { const w = (b - a) + 200, sc = w / f.w; drawSprite(f, (a + b) / 2, y + f.h * sc / 2, false, 1, sc); return; }
    ctx.fillStyle = '#d8cdb8'; ctx.fillRect(a - 40, y - 45, b - a + 80, 90); ctx.fillStyle = '#b9ab90'; ctx.fillRect(a - 40, y - 45, b - a + 80, 10); ctx.fillRect(a - 40, y + 35, b - a + 80, 10); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(a - 40, y + 45, b - a + 80, 14); }
  function drawMask(x, y, r, col, now) {   // Platzhalter-Maske
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = '#7a4b00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.5, r, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(-r * 0.6, -r * 0.1, r * 0.38, r * 0.25, 0.2, 0, 7); ctx.ellipse(r * 0.6, -r * 0.1, r * 0.38, r * 0.25, -0.2, 0, 7); ctx.fill(); ctx.restore();
  }
  function drawCanalObst(o, y, now) {
    const A = IMG.canal_obst, i = o.kind === 'pole' ? 0 : o.kind === 'taxi' ? 1 : 2, f = A && A.frames[i];
    if (f) { const sc = (o.kind === 'pole' ? 90 : 210) / f.h; ctx.save(); ctx.translate(o.x, y); if (o.kind !== 'pole') ctx.rotate(Math.PI); drawSprite(f, 0, f.h * sc / 2, false, 1, sc); ctx.restore(); return; }   // Taxi und Gondel kommen entgegen (Spitze nach unten)
    if (o.kind === 'pole') { for (const dx of [-14, 0, 14]) { ctx.fillStyle = '#6b4a2b'; ctx.beginPath(); ctx.arc(o.x + dx, y + (dx ? 8 : -8), 12, 0, 7); ctx.fill(); ctx.strokeStyle = '#1f5fa8'; ctx.lineWidth = 4; ctx.stroke(); } return; }
    ctx.save(); ctx.translate(o.x, y); ctx.fillStyle = o.kind === 'taxi' ? '#8a5a2b' : '#1b1b1b';
    ctx.beginPath(); ctx.moveTo(0, 100); ctx.quadraticCurveTo(38, 40, 34, -70); ctx.quadraticCurveTo(0, -100, -34, -70); ctx.quadraticCurveTo(-38, 40, 0, 100); ctx.fill();
    if (o.kind === 'taxi') { ctx.fillStyle = '#e9e2d0'; ctx.fillRect(-22, -40, 44, 50); } else { ctx.fillStyle = '#c33'; ctx.fillRect(-14, -10, 28, 30); }
    ctx.restore();
  }
  function drawGondola(k, now) {   // Bild 'gondola_top', sonst gezeichnete schwarze Gondel mit Kai hinten
    const vis = k.blink > 0 && Math.floor(k.blink * 14) % 2 ? 0.35 : 1, A = IMG.gondola_top, tilt = (k.vx || 0) / 2500;
    ctx.save(); ctx.globalAlpha = vis; ctx.translate(k.x, GY2); ctx.rotate(tilt);
    if (A) { const f = A.frames[Math.floor(k.dist / 60) % A.frames.length]; drawSprite(f, 0, f.h / 2 * (230 / f.h), false, vis, 230 / f.h); ctx.restore(); return; }
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(0, 130, 30, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.moveTo(0, -125); ctx.quadraticCurveTo(36, -60, 32, 60); ctx.quadraticCurveTo(0, 120, -32, 60); ctx.quadraticCurveTo(-36, -60, 0, -125); ctx.fill();
    ctx.fillStyle = '#b7892f'; ctx.fillRect(-4, -125, 8, 22);
    ctx.fillStyle = '#7a1f2b'; ctx.fillRect(-20, -20, 40, 36);
    const ph = Math.sin(k.dist / 60);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(18, 60); ctx.lineTo(70, 100 + ph * 30); ctx.stroke();   // Ruder
    ctx.fillStyle = '#2a4d8f'; ctx.beginPath(); ctx.ellipse(0, 62, 22, 16, 0, 0, 7); ctx.fill();   // Kai von oben: Schultern
    ctx.fillStyle = '#e0b04a'; ctx.beginPath(); ctx.arc(0, 58, 13, 0, 7); ctx.fill();   // Haare
    ctx.restore();
  }

  // =====================================================================
  // MASKS (PROBE Italien, Markusplatz): 4 Karnevalsmasken singen eine Melodie (leuchten nacheinander), das Kind tippt sie nach.
  // Jede Runde ein Ton mehr. Fehler = ein Herz weg (3 Herzen). Bild (wenn da): 'masks' (1–4 normal, 5–8 singend).
  // =====================================================================
  const MASK_COL = ['#e0403a', '#3a7be0', '#f0c53a', '#9a4ad8'], MASK_TONE = [523, 659, 784, 988];
  const masks = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], dom: true,
    setup() { S.seq = []; S.pos = 0; S.hearts = 3; S.lit = -1; S.litT = 0; S.phase = 'wait'; S.wait = 1.0; S.flash = []; masks.add(); bindMaskTaps(); },
    add() { S.seq.push(Math.floor(Math.random() * 4)); S.phase = 'wait'; S.wait = 0.9; S.pos = 0; S.show = 0; },
    tap(i) {
      if (S.phase !== 'input' || S.over) return;
      masks.light(i);
      if (i === S.seq[S.pos]) { S.pos++; if (S.pos >= S.seq.length) { S.score++; float('+1', VW / 2, 200, '#bff59a'); setTimeout(() => { if (!S.over) masks.add(); }, 500); S.phase = 'done'; } }
      else { S.hearts--; SFX.wrong(); float(t('maskWrong'), VW / 2, 200, '#ff8a8a'); if (S.hearts <= 0) { S.phase = 'end'; setTimeout(finish, 900); } else { S.phase = 'wait'; S.wait = 1.2; S.pos = 0; S.show = 0; } }
    },
    light(i) { S.lit = i; S.litT = 0.35; tone(MASK_TONE[i], 0.3, 'triangle', 0.12); },
    update(dt) {
      S.litT -= dt; if (S.litT <= 0) S.lit = -1;
      if (S.phase === 'wait') { S.wait -= dt; if (S.wait <= 0) { S.phase = 'show'; S.show = 0; S.showT = 0; } }
      else if (S.phase === 'show') {
        S.showT -= dt; const gap = Math.max(0.32, 0.62 - S.seq.length * 0.025);
        if (S.showT <= 0) { if (S.show >= S.seq.length) { S.phase = 'input'; bigMsg(t('maskYou'), 700); } else { masks.light(S.seq[S.show++]); S.showT = gap; } }
      }
    },
    draw(now) {
      drawScene(D.scene, 0, now);
      ctx.fillStyle = 'rgba(20,10,40,.35)'; ctx.fillRect(0, 0, VW, VH);
      const pos = maskPos();
      for (let i = 0; i < 4; i++) {
        const p = pos[i], on = S.lit === i, A = IMG.masks, sc = on ? 1.12 : 1;
        if (on) { const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.r * 1.8); g.addColorStop(0, MASK_COL[i] + 'cc'); g.addColorStop(1, MASK_COL[i] + '00'); ctx.fillStyle = g; ctx.fillRect(p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4); }
        if (A && A.frames[i + (on ? 4 : 0)]) { const f = A.frames[i + (on ? 4 : 0)]; drawSprite(f, p.x, p.y + f.h / 2 * (p.r * 2 * sc / f.h), false, 1, p.r * 2 * sc / f.h); }
        else drawMask(p.x, p.y, p.r * 0.62 * sc, MASK_COL[i], now);
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '700 28px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), p.x, p.y + p.r + 30);
      }
      ctx.font = '700 34px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      ctx.fillText(S.phase === 'input' ? t('maskYou') : S.phase === 'show' || S.phase === 'wait' ? t('maskListen') : '', VW / 2, 120);
      drawFloats(); lysImgOr(VW * 0.9, GY - 2, 80);
      byId('hudTime').textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(3 - Math.max(0, S.hearts));
      byId('hudStars').textContent = `🎭 ${S.score}`;
      byId('hudProg').style.width = Math.min(100, S.seq.length / 12 * 100) + '%';
    },
  };
  function maskPos() { const r = Math.min(95, VW / 11), y = 380, gap = Math.min(300, VW / 4.6); return [0, 1, 2, 3].map(i => ({ x: VW / 2 + (i - 1.5) * gap, y, r })); }
  let maskTapBound = false;
  function bindMaskTaps() {   // Antippen der Masken (und Tasten 1–4)
    if (maskTapBound) return; maskTapBound = true;
    cv.addEventListener('pointerdown', e => {
      if (!running || K !== masks || paused) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / SC, y = (e.clientY - r.top) / SC;
      maskPos().forEach((p, i) => { if (Math.hypot(p.x - x, p.y - y) < p.r * 1.2) masks.tap(i); });
    });
    addEventListener('keydown', e => { if (!running || K !== masks || paused) return; const n = '1234'.indexOf(e.key); if (n >= 0) masks.tap(n); });
  }

  // =====================================================================
  // PIZZERIA (Bonus Italien): Kais Pizzastand mit Steinofen auf der Rialtobrücke.
  // Ein Gast bestellt (Bilder in der Sprechblase) -> Zutaten antippen (oder Tasten 1–6) -> „Ofen“ -> im goldenen Bereich „Raus!“.
  // Richtige Pizza = 1 Münze, richtig + perfekt gebacken = 2 Münzen (verdiente Münzen gehen direkt in die Spardose, beliebig oft).
  // Bilder (wenn da): Hintergrund 'it_rialto' (Stand + Ofen), 'pizza_items' (1 Teig, 2 Tomatensauce, 3 Mozzarella, 4 Salami, 5 Pilze, 6 Oliven, 7 Basilikum, 8 Mais; auf Magenta),
  // 'kai_pizza' (Kai hinter der Theke: 1 steht, 2 belegt, 3 schiebt in den Ofen, 4 holt heraus, 5 gibt die Pizza, 6 jubelt),
  // 'customers' (1–4 Gäste wartend, 5–8 dieselben glücklich).
  // =====================================================================
  const PZ = [{ e: '🍅', n: 'pzSauce' }, { e: '🧀', n: 'pzCheese' }, { e: '🍖', n: 'pzSalami' }, { e: '🍄', n: 'pzMush' }, { e: '🫒', n: 'pzOlive' }, { e: '🌿', n: 'pzBasil' }, { e: '🌽', n: 'pzCorn' }];
  // Speisekarte: Name + Zutaten (Nummern aus PZ). Die ersten sind leicht, später kommen schwierigere dazu.
  const MENU = [{ n: 'Marinara', t: [0] }, { n: 'Margherita', t: [0, 1, 5] }, { n: 'Salami', t: [0, 1, 2] }, { n: 'Funghi', t: [0, 1, 3] }, { n: 'Salami-Funghi', t: [0, 1, 2, 3] }, { n: 'Pizza Venezia', t: [0, 1, 4, 3, 5] }, { n: 'Pizza Kai', t: [0, 1, 2, 6] }];
  const BAKE = { time: 4.2, good: [0.55, 0.8] };
  const pizzeria = {
    btn: [{ ic: '⬇', lb: 'btnDuck' }, { ic: '⤒', lb: 'btnJump' }], dom: true,
    geo() {
      const B = pzBg();
      if (!B) return { board: { x: VW * 0.44, y: 565, r: 110 }, oven: { x: VW * 0.8, y: 430, r: 150 }, ovenPz: { x: VW * 0.8, y: 470, r: 80 }, bar: { x: VW * 0.8, y: 280 }, guest: { x: VW * 0.14, y: 640 }, kai: { x: VW * 0.44, bottom: 620, clip: 600, h: 230 }, menu: null, lys: [VW - 80, 330], bins: PZ.map((p, i) => ({ x: VW * 0.22 + i * Math.min(118, VW * 0.074), y: 668, r: 42 })), btnOven: { x: VW * 0.62, y: 560, r: 52 }, btnNew: { x: VW * 0.62, y: 440, r: 40 } };
      // Echtes Bild (Rialto Pizzastand): alle Stellen als Bruchteile des Bildes
      const P = (fx, fy) => [B.ox + fx * B.w, B.oy + fy * B.h], X = fx => B.ox + fx * B.w, Y = fy => B.oy + fy * B.h;
      const bx0 = X(0.22), bx1 = X(0.72), step = Math.min(118, (bx1 - bx0) / 6), by = Math.min(VH - 50, Y(0.89));
      return {
        board: { x: X(0.585), y: Y(0.748), r: B.w * 0.062 },                 // Pizza auf der Theke, vor Kai
        kai: { x: X(0.63), bottom: Y(0.80), clip: Y(0.745), h: B.h * 0.42 },  // Kai hinter der Theke
        oven: { x: X(0.865), y: Y(0.57), r: B.w * 0.075 },                    // Ofenloch (antippen = rein/raus)
        ovenPz: { x: X(0.865), y: Y(0.625), r: B.w * 0.042 },
        bar: { x: Math.min(VW - 130, X(0.865)), y: Y(0.36) },
        menu: { x: X(0.376), y: Y(0.148), w: B.w * 0.332, h: B.h * 0.162 },     // gemalte Tafel = Speisekarte
        guest: { x: Math.max(110, X(0.10)), y: Math.min(VH, Y(1.0)) },
        lys: [X(0.40), Y(0.475)],                                             // Lys steht auf dem Geländer der Rialtobrücke
        bins: PZ.map((p, i) => ({ x: bx0 + i * step, y: by, r: Math.min(46, step * 0.4) })),
        btnNew: { x: X(0.775), y: by, r: 36 },
        btnOven: { x: X(0.865), y: by, r: 50 },
      };
    },
    setup() { S.time = D.time || 60; S.earned = 0; S.pizza = []; S.oven = null; S.guest = null; S.gT = 0.6; S.gN = 0; S.msg = null; S.pose = 0; S.poseT = 0; bindPizzaTaps(); },
    newGuest() {   // zuerst nur leichte Pizzas, mit jedem Gast kommt eine schwierigere dazu
      const max = Math.min(MENU.length, 2 + S.gN), m = Math.floor(Math.random() * max);
      S.guest = { who: S.gN % 4, menu: m, order: MENU[m].t, t: 0, mood: 0 }; S.gN++; speak(fmt(t('pzOrder'), { p: MENU[m].n }));
    },
    add(i) {
      if (!S.guest || S.oven || S.over) return;
      if (S.pizza.includes(i)) return; S.pizza.push(i); tone(500 + i * 60, 0.07, 'sine', 0.06); pose(1, 0.45);
    },
    toOven() { if (S.oven || !S.pizza.length || S.over) return; S.oven = { top: S.pizza.slice(), b: 0 }; S.pizza = []; tone(220, 0.25, 'sine', 0.06, 160); pose(2, 0.7); },
    takeOut() {
      const o = S.oven; if (!o || S.over) return; S.oven = null;
      const g = S.guest, b = o.b / BAKE.time, right = g && o.top.length === g.order.length && g.order.every(x => o.top.includes(x));
      let coins = 0, txt;
      if (b < BAKE.good[0]) txt = t('pzRaw');
      else if (b > 1) txt = t('pzBurnt');
      if (!right) txt = t('pzWrong');
      if (right && b >= BAKE.good[0] && b <= 1) { coins = b <= BAKE.good[1] ? 2 : 1; txt = coins === 2 ? t('pzPerfect') : t('pzGood'); }
      pose(3, 0.45); setTimeout(() => { if (S && !S.over) pose(coins === 2 ? 5 : coins ? 4 : 0, 1.0); }, 450);
      if (coins) { S.score++; S.earned += coins; SAVE.wallet += coins; store(); refreshWallet && refreshWallet(); SFX.cash ? SFX.cash() : SFX.win(); g.mood = 1; float(`${txt} +${coins} 🪙`, VW * 0.3, 300, '#ffe28a'); }
      else { SFX.wrong(); if (g) g.mood = -1; float(txt, VW * 0.3, 300, '#ff9a8a'); }
      speak(txt); S.gT = 1.4; if (g) g.leave = true;
    },
    update(dt) {
      if (S.oven) S.oven.b += dt;
      if (S.poseT > 0) { S.poseT -= dt; if (S.poseT <= 0) S.pose = 0; }
      if (S.oven && S.oven.b > BAKE.time * 1.25) pizzeria.takeOut();   // viel zu lange drin: kommt verbrannt raus
      if (S.guest) S.guest.t += dt;
      if (S.gT > 0) { S.gT -= dt; if (S.gT <= 0) { S.guest = null; pizzeria.newGuest(); } }
      S.time -= dt; if (S.time <= 0) { S.time = 0; finish(); }
    },
    draw(now) {
      const G = pizzeria.geo();
      const B = pzBg(); if (B) ctx.drawImage(B.img, B.ox, B.oy, B.w, B.h); else drawRialto(G, now);
      // Gast mit Bestellung
      const g = S.guest;
      if (g) {
        const H = IMG.customers, f = H && H.frames[g.who + (g.mood > 0 ? 4 : 0)];
        if (f) drawSprite(f, G.guest.x, G.guest.y, false, 1, 300 / H.frames[0].h); else emoji(['🧔', '👩', '👴', '👧'][g.who], G.guest.x, G.guest.y - 20, 150);
        if (g.mood < 0) emoji('😢', G.guest.x + 60, G.guest.y - 250, 50);
        if (!g.leave) {   // Sprechblase mit den Zutaten
          const bx = G.guest.x + 30, by = B ? 330 : 170, name = MENU[g.menu].n; ctx.font = '700 34px Fredoka, sans-serif'; const w = ctx.measureText(name).width + 110;
          ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = '#333'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(bx - 40, by - 45, w, 90, 26); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx, by + 45); ctx.lineTo(bx - 10, by + 85); ctx.lineTo(bx + 30, by + 45); ctx.fill();
          emoji('🍕', bx, by + 16, 50); ctx.fillStyle = '#222'; ctx.textAlign = 'left'; ctx.fillText(name, bx + 36, by + 12);
        }
      }
      drawMenu(G, g, now);
      drawPizzaKai(G, now);
      // Pizza auf dem Brett
      drawPizza(G.board.x, G.board.y, G.board.r, S.pizza, 0);
      // Ofen
      const o = S.oven; ctx.save();
      if (o) drawPizza(G.ovenPz.x, G.ovenPz.y, G.ovenPz.r, o.top, o.b / BAKE.time);
      ctx.restore();
      if (!B) { const fl = 0.75 + Math.sin(now / 90) * 0.25; ctx.fillStyle = `rgba(255,140,40,${0.25 * fl})`; ctx.beginPath(); ctx.arc(G.oven.x, G.oven.y + 40, 110, 0, 7); ctx.fill(); }
      if (o) drawBakeBar(G.bar.x, G.bar.y, o.b / BAKE.time);
      // Knöpfe: Zutaten, Ofen/Raus, Neu
      G.bins.forEach((p, i) => { ctx.fillStyle = 'rgba(255,248,230,.95)'; ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.stroke(); drawItem(i, p.x, p.y - 2, 58); ctx.fillStyle = '#5a3a1e'; ctx.font = '700 18px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), p.x + p.r - 8, p.y - p.r + 14); });
      const bo = G.btnOven, label = o ? t('pzOut') : t('pzOven');
      ctx.fillStyle = o ? '#e8562a' : (S.pizza.length ? '#3cb371' : '#9aa'); ctx.beginPath(); ctx.arc(bo.x, bo.y, bo.r, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '700 20px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(o ? '🔥 ' + label : '➡ ' + label, bo.x, bo.y + 7);
      if (S.pizza.length && !o) { const bn = G.btnNew; ctx.fillStyle = 'rgba(80,80,80,.85)'; ctx.beginPath(); ctx.arc(bn.x, bn.y, bn.r, 0, 7); ctx.fill(); emoji('🗑️', bn.x, bn.y + 14, 40); }
      drawFloats(); lysAt(G.lys[0], G.lys[1], 70);
      timeHud(S.time); byId('hudStars').textContent = `🍕 ${S.score} · ${iconPlain()} +${S.earned}`;
      byId('hudProg').style.width = Math.max(0, S.time / (D.time || 60) * 100) + '%';
    },
  };
  function iconPlain() { return '🪙'; }
  function pose(n, tm) { S.pose = n; S.poseT = tm; }
  function pzBg() {   // Hintergrund füllt den ganzen Bildschirm (Ränder werden abgeschnitten, nie gespiegelt)
    const img = bgImage(D.scene); if (!img || !img.naturalWidth) return null;
    const s = Math.max(VW / img.naturalWidth, VH / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
    return { img, w, h, ox: (VW - w) / 2, oy: (VH - h) / 2 };
  }
  function drawMenu(G, g, now) {   // Speisekarte: jede Pizza mit ihren Zutaten; die bestellte leuchtet golden
    let M = G.menu, cols = 4, rows = 2, title = false;
    if (!M) {   // ohne Bild: eigene Tafel oben in der Mitte
      const w = Math.min(VW * 0.42, 600); M = { x: Math.max(VW * 0.31, VW * 0.5 - w / 2 - 40), y: 66, w, h: 3 * 56 + 50 }; cols = 3; rows = 3; title = true;
      ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.roundRect(M.x - 10, M.y - 10, M.w + 20, M.h + 20, 14); ctx.fill();
      ctx.fillStyle = '#25392f'; ctx.beginPath(); ctx.roundRect(M.x, M.y, M.w, M.h, 8); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '700 26px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🍕 ' + t('pzMenu'), M.x + M.w / 2, M.y + 32);
    }
    const top = M.y + (title ? 42 : 4), colW = M.w / cols, rh = (M.h - (title ? 46 : 8)) / rows, fs = Math.max(15, Math.min(19, rh * 0.3)), ic = Math.min(26, rh * 0.42);
    const cell = (m, i, on) => {
      const cx = M.x + (i % cols) * colW, cy = top + Math.floor(i / cols) * rh;
      if (on) {   // bestellte Pizza: golden und etwas grösser, damit Kai sie sofort findet
        const z = 1.35 + Math.sin(now / 220) * 0.04; ctx.save(); ctx.translate(cx + colW / 2, cy + rh / 2); ctx.scale(z, z); ctx.translate(-(cx + colW / 2), -(cy + rh / 2));
        ctx.fillStyle = '#2b3d33'; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.roundRect(cx + 1, cy - 1, colW - 2, rh + 2, 8); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
      }
      ctx.fillStyle = on ? '#ffe28a' : '#f4f1e6'; ctx.font = `${on ? 700 : 600} ${fs}px Fredoka, sans-serif`; ctx.textAlign = 'center';
      const tw = ctx.measureText(m.n).width, sq = Math.min(1, (colW - 8) / tw);   // lange Namen schmaler machen, nie überlappen
      ctx.save(); ctx.translate(cx + colW / 2, cy + fs + 2); ctx.scale(sq, 1); ctx.fillText(m.n, 0, 0); ctx.restore();
      const gap = Math.min(ic + 4, (colW - 12) / m.t.length), x0 = cx + colW / 2 - gap * (m.t.length - 1) / 2;
      m.t.forEach((k, j) => drawItem(k, x0 + j * gap, cy + fs + 6 + ic / 2, ic));
      if (on) ctx.restore();
    };
    const sel = g && !g.leave ? g.menu : -1;
    MENU.forEach((m, i) => { if (i !== sel) cell(m, i, false); });
    if (sel >= 0) cell(MENU[sel], sel, true);
  }
  function drawPizzaKai(G, now) {   // Kai hinter der Theke (Bild 'kai_pizza'), unten von der Theke verdeckt
    const A = IMG.kai_pizza, K = G.kai;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, K.clip); ctx.clip();
    if (A) { const f = A.frames[S.pose] || A.frames[0]; drawSprite(f, K.x, K.bottom, false, 1, K.h / A.frames[0].h); }
    else drawSprite(IMG.kai_stand.frames[0], K.x, 650 + (S.pose ? Math.sin(now / 60) * 4 : 0), false, 1, 1.25);
    ctx.restore();
  }
  function drawItem(i, x, y, size) { const A = IMG.pizza_items, f = A && A.frames[i + 1]; if (f) { drawSprite(f, x, y + size / 2, false, 1, size / Math.max(f.w, f.h)); return; } emoji(PZ[i].e, x, y + size * 0.35, size); }
  const PZ_SPOT = [[0.5, 0.3], [-0.45, 0.35], [0.1, -0.5], [-0.3, -0.35], [0.45, -0.25], [-0.1, 0.55], [0, 0.05]];
  function drawPizza(x, y, r, tops, bake) {   // von oben gezeichnet, flach gedrückt (liegt auf der Theke); bake 0..1 goldbraun, >1 verbrannt
    const A = IMG.pizza_items, f = A && A.frames[0];
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.6);
    const disc = rr => { ctx.beginPath(); ctx.arc(0, 0, rr, 0, 7); };
    if (f) drawSprite(f, 0, r, false, 1, r * 2 / f.h);
    else { ctx.fillStyle = '#f1d39a'; ctx.strokeStyle = '#d9a95b'; ctx.lineWidth = 10; disc(r); ctx.fill(); ctx.stroke(); }
    if (tops.includes(0)) { const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 0.8); g.addColorStop(0, '#d8402a'); g.addColorStop(1, '#b52a1c'); ctx.fillStyle = g; disc(r * 0.8); ctx.fill(); }
    if (tops.includes(1)) PZ_SPOT.forEach(([a, b]) => drawItem(1, a * r * 0.95, b * r * 0.95, r * 0.42));
    tops.filter(k => k >= 2).forEach(k => {
      const n = k === 5 ? 3 : 5, sz = { 2: 0.32, 3: 0.3, 4: 0.2, 5: 0.34, 6: 0.24 }[k] || 0.28;
      for (let j = 0; j < n; j++) { const a = j * (6.283 / n) + k * 1.1, d = r * (0.25 + 0.3 * ((j + k) % 2)); drawItem(k, Math.cos(a) * d, Math.sin(a) * d, r * sz); }
    });
    if (bake > 0) { const g = Math.min(1, bake / BAKE.good[0]); ctx.fillStyle = `rgba(190,110,30,${0.28 * g})`; disc(r); ctx.fill();
      if (bake > BAKE.good[1]) { ctx.fillStyle = `rgba(30,15,5,${Math.min(0.75, (bake - BAKE.good[1]) * 1.6)})`; disc(r); ctx.fill(); } }
    ctx.restore();
  }
  function drawBakeBar(x, y, b) {   // Backbalken: grüner Bereich = jetzt herausnehmen
    const w = 220, h = 26; ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 6, y - 6, w + 12, h + 12, 12); ctx.fill();
    ctx.fillStyle = '#f2e2b8'; ctx.fillRect(x - w / 2, y, w * BAKE.good[0], h);
    ctx.fillStyle = '#4cd964'; ctx.fillRect(x - w / 2 + w * BAKE.good[0], y, w * (BAKE.good[1] - BAKE.good[0]), h);
    ctx.fillStyle = '#e0a030'; ctx.fillRect(x - w / 2 + w * BAKE.good[1], y, w * (1 - BAKE.good[1]), h);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - w / 2 + Math.min(1, b) * w - 3, y - 6, 6, h + 12);
  }
  function drawRialto(G, now) {   // Platzhalter: Himmel, Canal Grande, Steinbogen der Brücke, Holzstand, Steinofen
    const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#8fc6f0'); g.addColorStop(1, '#d9eefb'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = '#3aa0a0'; ctx.fillRect(0, 330, VW, 120);
    ctx.fillStyle = '#e8dcc2'; ctx.beginPath(); ctx.moveTo(0, 470); ctx.quadraticCurveTo(VW / 2, 250, VW, 470); ctx.lineTo(VW, VH); ctx.lineTo(0, VH); ctx.fill();
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(VW * 0.24, 600, VW * 0.48, 30); ctx.fillStyle = '#6b4423'; ctx.fillRect(VW * 0.24, 630, VW * 0.48, 90);
    ctx.fillStyle = '#9a8f80'; ctx.beginPath(); ctx.arc(G.oven.x, G.oven.y + 60, 160, Math.PI, 0); ctx.lineTo(G.oven.x + 160, 640); ctx.lineTo(G.oven.x - 160, 640); ctx.fill();
    ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(G.oven.x, G.oven.y + 80, 90, Math.PI, 0); ctx.fill();
  }
  let pizzaTapBound = false;
  function bindPizzaTaps() {
    if (pizzaTapBound) return; pizzaTapBound = true;
    cv.addEventListener('pointerdown', e => {
      if (!running || K !== pizzeria || paused || S.over) return;
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / SC, y = (e.clientY - r.top) / SC, G = pizzeria.geo(), hit = p => Math.hypot(p.x - x, p.y - y) < p.r * 1.15;
      G.bins.forEach((p, i) => { if (hit(p)) pizzeria.add(i); });
      if (hit(G.btnOven) || (S.oven && hit(G.oven))) { S.oven ? pizzeria.takeOut() : pizzeria.toOven(); }
      else if (S.pizza.length && !S.oven && hit(G.btnNew)) { S.pizza = []; tone(200, 0.1, 'square', 0.04); }
    });
    addEventListener('keydown', e => {
      if (!running || K !== pizzeria || paused) return;
      const n = '1234567'.indexOf(e.key); if (n >= 0) pizzeria.add(n);
      if (e.key === 'o' || e.key === 'O' || e.key === ' ' || e.key === 'Enter') { S.oven ? pizzeria.takeOut() : pizzeria.toOven(); e.preventDefault(); }
    });
  }

  // =====================================================================
  // Ablauf (für alle Arten gleich)
  // =====================================================================
  const KINDS = { chase, catch: catcher, run: runner, photo, memory, swim, climb, dunk, bike, search, gondola, masks, pizzeria };
  let K = null;
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pollPad();
    if (!paused) {
      if (S.count > 0) {
        const b = Math.ceil(S.count); S.count -= dt; const a = Math.ceil(S.count);
        if (a !== b) { if (a > 0) { bigMsg(String(a), 700); SFX.count(); } else { bigMsg(t('go'), 800); SFX.go(); } }
      } else if (!S.over) { K.update(dt); updFloats(dt); }
    }
    ctx.setTransform(DPR * SC, 0, 0, DPR * SC, 0, 0);
    K.draw(now); hudCoins(coinsFound(`${C}.${D.id}.`, COINS), COINS);
    raf = requestAnimationFrame(loop);
  }
  function hudOn(on) {
    byId('hud').classList.toggle('on', on); byId('pauseBtn').classList.toggle('on', on);
    byId('movePad').classList.toggle('on', on && !!K.move);
    byId('actBtn').classList.toggle('on', on && !K.noAct && !K.dom);
    byId('duckBtn').classList.toggle('on', on && !!(K.down || (K === runner && D.duck)));   // ⬇-Knopf beim Tauchen und wo man sich ducken kann (Lavendelfeld)
    if (!on) { hudCoins(); Lys.hide(); byId('memGrid').classList.remove('on'); byId('memGrid').innerHTML = ''; }
    cv.style.display = on ? 'block' : 'none'; applyTexts();
  }
  function bindInput() {
    setButtons(K.btn[0], K.btn[1]);
    const act = () => { if (paused || !S || S.count > 0 || S.over) return; if (K.shoot) K.shoot(); else if (K === chase && !(S.kai.stun > 0)) jump(S.kai, 980); };
    INPUT.on = { move: !!K.move, noCanvas: !K.canvas, duckDown: act, duckUp: () => {}, actDown: act, actUp: () => {}, pause };
  }
  function open(country, def) {
    C = country; D = def; K = KINDS[def.kind];
    SCENE_TITLE = (t(C + 'Sections') || [])[COUNTRY_DEF[C].sections.indexOf(def)] || '';
    show('none'); S = { score: 0, hits: 0, floats: [], count: 3.2, t: 0 }; K.setup();
    bindInput(); hudOn(true); paused = true; running = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
    const txt = fill(t(key('intro')));
    dialog(`<div class="panel"><div class="speaker">${esc(t(C + 'Guide'))}</div><p class="say" style="font-size:18px;margin-top:4px">${esc(txt)}</p>
      <p class="say" style="font-size:15px;margin-top:10px;opacity:.75">${esc(fill(t(key('help')) || t('help_' + D.kind)))}</p>${D.kind === 'memory' ? memPickHTML() : ''}</div>
      <div class="row"><button class="big" id="dlgGo">${esc(t('go'))}</button><button class="soft" id="dlgBack">${esc(t('back'))}</button></div>`);
    speak(txt); if (D.kind === 'memory') memPickBind();
    byId('dlgGo').onclick = () => { audio(); SFX.click(); closeDialog(); paused = false; last = performance.now(); if (K.dom) S.count = 0; };
    byId('dlgBack').onclick = () => { closeDialog(); stop(); Country.open(C); };
  }
  function memPickHTML() {   // Memory: Kind wählt, mit wie vielen Karten es spielt
    const q = t('memCards'), cur = memN();
    return `<p class="qline pickq" style="margin-top:10px"><span class="say">${esc(q)}</span><span class="spk" id="memSpk" role="button" tabindex="0" aria-label="${esc(t('readAloud'))}">🔊</span></p>
      <div class="row mempick" style="justify-content:center">${[6, 8, 12].map(n => `<button class="soft${n === cur ? ' on' : ''}" data-n="${n}">🃏 ${n}</button>`).join('')}</div>`;
  }
  function memPickBind() {
    byId('memSpk').onclick = () => { audio(); speak(t('memCards'), true); };
    document.querySelectorAll('.mempick button').forEach(b => b.onclick = () => {
      SAVE.memCards = +b.dataset.n; store(); SFX.click(); speak(String(b.dataset.n), true);
      document.querySelectorAll('.mempick button').forEach(x => x.classList.toggle('on', x === b)); K.setup();
    });
  }
  function pause() {
    if (!running || paused || S.over) return; paused = true; releaseAll();
    dialog(`<div class="panel"><h2 style="text-shadow:none">${esc(t('pause'))}</h2></div>
      <div class="row"><button class="big" id="pR">${esc(t('resume'))}</button><button class="soft" id="pS">${esc(t('restart'))}</button><button class="soft" id="pB">${esc(toLand())}</button></div>`);
    byId('pR').onclick = () => { closeDialog(); paused = false; last = performance.now(); };
    byId('pS').onclick = () => { closeDialog(); stop(); open(C, D); };
    byId('pB').onclick = () => { closeDialog(); stop(); Country.open(C); };
  }
  function rating() {
    if (D.kind === 'memory') { const P = S.total; return S.tries <= Math.floor(P * 1.5) ? 3 : S.tries <= Math.floor(P * 2.4) ? 2 : 1; }   // 12 Karten: 9/14 Versuche wie bisher
    const max = D.kind === 'run' || D.kind === 'swim' || D.kind === 'photo' || D.kind === 'climb' || D.kind === 'bike' || D.kind === 'gondola' ? S.total : null;
    if (max) { const p = S.score / max; return p >= 0.75 ? 3 : p >= 0.45 ? 2 : 1; }
    const r = D.r || [3, 6];   // Sterne-Grenzen (Punkte für 2 und 3 Sterne)
    return S.score >= r[1] ? 3 : S.score >= r[0] ? 2 : 1;
  }
  function finish() {
    if (S.over) return; S.over = true; releaseAll(); Lys.hide();
    const p = prog(C, D.id), r = rating(), mem = D.kind === 'memory';
    const bk = mem ? memBestKey(S.total * 2) : 'best';
    const val = mem ? S.tries : S.score, better = mem ? !p[bk] || val < p[bk] : val > 0 && (!p.best || val > p.best);   // 0 Punkte = nie ein Rekord
    if (better) p[bk] = val; p.rating = Math.max(p.rating || 0, r);
    store(); SFX.win();
    setTimeout(() => {
      running = false; cancelAnimationFrame(raf);
      if (D.kind === 'photo' && S.shots && S.shots.length && !S.picked) { pickPhoto(() => { S.picked = true; result(r, better, line0()); }); return; }
      result(r, better, line0());
    }, 700);
    function line0() { return mem ? `${t('tries')}: ${S.tries} · 🃏 ${S.total * 2}` : `${t('points')}: ${S.score}${S.total && D.kind !== 'catch' ? ' / ' + S.total : ''}`; }
  }
  function result(r, better, line) {
    {
      const ph = D.kind === 'photo' && S.best ? `<div class="polaroid">${photoHTML(S.best)}</div><p class="say" style="font-size:16px">${esc(fill(t('photoAlbum')))}</p>` : '';
      dialog(`<div class="panel" style="text-align:center"><h2 style="text-shadow:none">${esc(t('finish'))}</h2>
        <div class="stars3">${'<b>★</b>'.repeat(r) + '★'.repeat(3 - r)}</div>
        <p class="say" style="font-size:20px">${esc(line)} ${better ? '· ' + esc(t('newRecord')) : ''}</p>${ph}</div>
        <div class="row" style="justify-content:center"><button class="big" id="rN">${esc(t('next'))}</button><button class="soft" id="rA">${esc(t('again'))}</button></div>`);
      speak(`${t('finish')} ${line}`);
      byId('rA').onclick = () => { closeDialog(); stop(); open(C, D); };
      byId('rN').onclick = () => quizDialog(key('quizQ'), key('quizA'), C, D.id, () => factDialog(key('fact'), { txt: toLand() }, () => { closeDialog(); stop(); Country.open(C); }));
    }
  }
  // Foto als HTML: echtes Bild (data) oder Zusammenstellung (comp) als SVG
  function photoHTML(o) {
    if (o.data) return `<div style="background-image:url(${o.data})"></div>`;
    if (!o.comp) return '<div></div>';
    const [x, y, w, h] = o.comp.v;
    const inner = o.comp.parts.map(p => p.emo ? `<text x="${p.x}" y="${p.y - p.size * 0.1}" font-size="${p.size}" text-anchor="middle">${p.emo}</text>`
      : p.cx !== undefined ? `<g transform="translate(${p.cx} 0)${p.flip ? ' scale(-1 1)' : ''}"><image href="${p.src}" x="${-p.w * p.ax}" y="${p.yb - p.h}" width="${p.w}" height="${p.h}"/></g>`
      : `<image href="${p.src}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" preserveAspectRatio="none"/>`).join('');
    return `<div><svg viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">${inner}</svg></div>`;
  }
  function pickPhoto(done) {   // Kind sucht aus, welches Foto ins Fotoalbum kommt (gelungene Fotos dieser Runde + bisheriges Album-Foto)
    const k = C + '_' + D.id, old = SAVE.photos && SAVE.photos[k] && (SAVE.photos[k].data || SAVE.photos[k].comp) ? SAVE.photos[k] : null, q = t('photoPick');
    const opts = S.shots.map(s => ({ data: s.data, comp: s.comp })); if (old) opts.push({ data: old.data, comp: old.comp, old: true });
    dialog(`<div class="panel" style="text-align:center"><p class="qline pickq"><span class="say">${esc(q)}</span><span class="spk" role="button" tabindex="0" aria-label="${esc(t('readAloud'))}" data-say="${esc(q)}">🔊</span></p>
      <div class="pickrow">${opts.map((o, i) => `<button class="pick${o.old ? ' old' : ''}" data-i="${i}">${photoHTML(o)}${o.old ? `<span>${esc(t('photoOld'))}</span>` : ''}</button>`).join('')}</div></div>`);
    speak(q);
    byId('dialog').querySelectorAll('.pick').forEach(b => b.addEventListener('click', () => {
      const o = opts[+b.dataset.i]; SFX.click();
      SAVE.photos = SAVE.photos || {}; SAVE.photos[k] = o.data ? { data: o.data } : { comp: o.comp }; store(); S.best = SAVE.photos[k];
      done();
    }));
  }
  function stop() { running = false; cancelAnimationFrame(raf); if (K) hudOn(false); releaseAll(); INPUT.on = {}; }
  return { open };
})();
