// ===== Fotoalbum für Abu =====
// Pro Land 1 Foto (11 Länder). Knopf oben (Reisekarte, Norwegen-Seite) öffnet das Album.
// Zuerst liegt das Album zugeklappt da – antippen = aufklappen. Eine Doppelseite = 2 Länder, blättern mit ◀ ▶, Pfeiltasten oder Wischen.
// Die Fotorahmen zeichnet das Spiel selbst auf die leeren Seiten (schräg wie das Buch). Bilder: tools/make_album.py
// Fotos kommen aus SAVE.photos (z. B. norway_aurora = {b: Helligkeit, cam: Bildausschnitt}).
const Album = (function () {
  // Welches Foto gehört zu welchem Land (Reihenfolge wie COUNTRY_IDS). key = Name in SAVE.photos, img = Bild für das Foto
  const PHOTOS = { norway: { key: 'norway_aurora', img: 'assets/bg/nordlicht.jpg' } };
  const IW = 1590, IH = 847;   // Grösse des offenen Albums (Bild album_open.webp)
  // Seiten im offenen Album: Mitte des Fotos (x, y), Schräge wie das Buch: sx = nach rechts kippen je Pixel nach unten, sy = Anstieg nach rechts
  const PAGES = [{ x: 495, y: 300, sx: 0.1, sy: -0.03 }, { x: 1065, y: 275, sx: 0.2, sy: -0.06 }];
  const PW = 390, PH = 250;    // Foto-Grösse auf der Seite (ohne weissen Rand)
  const imgClosed = loadImage('assets/sprites/album_closed.webp'), imgOpen = loadImage('assets/sprites/album_open.webp');
  const photoImg = {};
  const cvs = byId('albCv'), c2 = cvs.getContext('2d');
  let on = false, raf = 0, back = null, opened = false, openT = 0, spread = 0, fadeT = 1, swipeX = null;
  const SPREADS = Math.ceil(COUNTRY_IDS.length / 2);

  function photoOf(i) {
    const id = COUNTRY_IDS[i], p = PHOTOS[id];
    if (!p) {   // neue Länder: Foto aus dem Foto-Abschnitt, als kleines Bild im Spielstand gespeichert (SAVE.photos.<land>_<abschnitt>.data)
      const def = typeof COUNTRY_DEF !== 'undefined' && COUNTRY_DEF[id]; if (!def || !def.photo) return null;
      const s = SAVE.photos && SAVE.photos[id + '_' + def.photo]; if (!s || !(s.data || s.comp)) return null;
      if (s.comp) {   // Foto als Zusammenstellung (Spiel direkt als Datei geöffnet): Teile werden einzeln gezeichnet
        for (const p of s.comp.parts) if (p.src && !photoImg[p.src]) photoImg[p.src] = loadImage(p.src);
        return { comp: s.comp, b: 0.6, img: { complete: true, naturalWidth: 1 } };
      }
      if (!photoImg[s.data]) photoImg[s.data] = loadImage(s.data);
      return { img: photoImg[s.data], b: 0.6, cam: 0.5, full: true };
    }
    const s = SAVE.photos && SAVE.photos[p.key]; if (!s) return null;
    if (!photoImg[p.img]) photoImg[p.img] = loadImage(p.img);
    return { img: photoImg[p.img], b: s.b || 1, cam: s.cam === undefined ? 0.5 : s.cam };
  }
  function count() { let n = 0; for (let i = 0; i < COUNTRY_IDS.length; i++) if (photoOf(i)) n++; return n; }
  function names() {   // Text für den Lautsprecher: Länder dieser Doppelseite
    const nm = t('countries'), out = [];
    for (const i of [spread * 2, spread * 2 + 1]) if (i < COUNTRY_IDS.length) out.push(nm[i] + (photoOf(i) ? '' : ': ' + t('noPhoto')));
    return out.join('. ');
  }
  function refreshTop() {
    byId('albCount').textContent = `📷 ${count()} / ${COUNTRY_IDS.length}`;
    byId('albSpk').dataset.say = opened ? names() : t('albumHint');
    byId('albHint').style.display = opened ? 'none' : '';
    byId('albPrev').style.visibility = opened && spread > 0 ? 'visible' : 'hidden';
    byId('albNext').style.visibility = opened && spread < SPREADS - 1 ? 'visible' : 'hidden';
  }

  // ---------- Zeichnen ----------
  function resizeCv() {
    const r = cvs.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(r.width * d); cvs.height = Math.round(r.height * d);
  }
  function fit(w, h, top, k) {   // Bild w x h einpassen (unter der oberen Leiste), k = Anteil der Fläche
    const cw = cvs.width, ch = cvs.height - top, s = Math.min(cw / w, ch / h) * k;
    return { s, x: (cw - w * s) / 2, y: top + (ch - h * s) / 2 };
  }
  function corner(x, y, dx, dy, L) {   // goldene Fotoecke (Dreieck)
    c2.beginPath(); c2.moveTo(x, y); c2.lineTo(x + dx * L, y); c2.lineTo(x, y + dy * L); c2.closePath(); c2.fill();
  }
  function drawPage(i, pg) {
    if (i >= COUNTRY_IDS.length) return;
    const ph = photoOf(i), name = t('countries')[i], B = 14;
    c2.save(); c2.translate(pg.x, pg.y); c2.transform(1, pg.sy, pg.sx, 1, 0, 0);
    // Rahmen
    c2.shadowColor = 'rgba(80,50,20,.35)'; c2.shadowBlur = 14; c2.shadowOffsetY = 5;
    c2.fillStyle = ph ? '#fffdf8' : 'rgba(255,255,255,.35)';
    c2.fillRect(-PW / 2 - B, -PH / 2 - B, PW + B * 2, PH + B * 2);
    c2.shadowColor = 'transparent';
    if (ph && ph.comp) {
      const [vx, vy, vw, vh] = ph.comp.v, k = Math.max(PW / vw, PH / vh);
      c2.save(); c2.beginPath(); c2.rect(-PW / 2, -PH / 2, PW, PH); c2.clip();
      if ('filter' in c2) c2.filter = 'brightness(1.05) saturate(1.15)';
      c2.translate(-PW / 2 - (vx + vw / 2) * k + PW / 2, -PH / 2 - (vy + vh / 2) * k + PH / 2); c2.scale(k, k);
      for (const p of ph.comp.parts) {
        if (p.emo) { c2.font = `${p.size}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; c2.textAlign = 'center'; c2.fillStyle = '#000'; c2.fillText(p.emo, p.x, p.y - p.size * 0.1); continue; }
        const im = photoImg[p.src]; if (!im || !im.complete || !im.naturalWidth) continue;
        if (p.cx !== undefined) { c2.save(); c2.translate(p.cx, 0); if (p.flip) c2.scale(-1, 1); c2.drawImage(im, -p.w * p.ax, p.yb - p.h, p.w, p.h); c2.restore(); }
        else c2.drawImage(im, p.x, p.y, p.w, p.h);
      }
      if ('filter' in c2) c2.filter = 'none';
      c2.restore();
    } else if (ph && ph.img.complete && ph.img.naturalWidth) {
      const iw = ph.img.naturalWidth, ih = ph.img.naturalHeight, sh = ph.full ? Math.min(ih, iw * PH / PW) : ih * 0.92, sw = sh * PW / PH;
      const sx = Math.max(0, Math.min(iw - sw, (iw - sw) * ph.cam)), sy = ph.full ? (ih - sh) / 2 : ih * 0.02;
      if ('filter' in c2) c2.filter = `brightness(${(0.9 + ph.b * 0.25).toFixed(2)}) saturate(1.15)`;
      c2.drawImage(ph.img, sx, sy, sw, sh, -PW / 2, -PH / 2, PW, PH);
      if ('filter' in c2) c2.filter = 'none';
    } else {   // noch kein Foto: gestrichelter Rahmen mit "?"
      c2.setLineDash([12, 9]); c2.lineWidth = 3; c2.strokeStyle = 'rgba(120,90,60,.45)';
      c2.strokeRect(-PW / 2, -PH / 2, PW, PH); c2.setLineDash([]);
      c2.fillStyle = 'rgba(120,90,60,.4)'; c2.font = '700 120px Fredoka, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle';
      c2.fillText('?', 0, 6);
    }
    // goldene Fotoecken
    c2.fillStyle = ph ? '#d9a521' : 'rgba(217,165,33,.45)';
    const X = PW / 2 + 4, Y = PH / 2 + 4, L = 42;
    corner(-X, -Y, 1, 1, L); corner(X, -Y, -1, 1, L); corner(-X, Y, 1, -1, L); corner(X, Y, -1, -1, L);
    // Ländername
    c2.fillStyle = ph ? '#5a3a1e' : 'rgba(90,58,30,.45)'; c2.font = '600 40px Fredoka, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'alphabetic';
    c2.fillText(name, 0, PH / 2 + B + 58);
    c2.restore();
  }
  function draw(now) {
    if (!on) return;
    const top = byId('albTop').getBoundingClientRect().bottom * (cvs.width / Math.max(1, cvs.getBoundingClientRect().width));
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, cvs.width, cvs.height);
    const k = opened ? Math.min(1, (now - openT) / 350) : 0;
    if (k < 1 && imgClosed.complete && imgClosed.naturalWidth) {   // zugeklappt (wippt leicht), beim Öffnen kleiner und durchsichtig
      const f = fit(imgClosed.naturalWidth, imgClosed.naturalHeight, top, 0.82), bob = Math.sin(now / 600) * 6 * f.s;
      const sc = 1 - 0.15 * k;
      c2.save(); c2.globalAlpha = 1 - k;
      c2.translate(f.x + imgClosed.naturalWidth * f.s / 2, f.y + imgClosed.naturalHeight * f.s / 2 + bob); c2.scale(f.s * sc, f.s * sc);
      c2.drawImage(imgClosed, -imgClosed.naturalWidth / 2, -imgClosed.naturalHeight / 2);
      c2.restore();
    }
    if (k > 0 && imgOpen.complete && imgOpen.naturalWidth) {
      const f = fit(IW, IH, top, 0.96), sc = 0.85 + 0.15 * k;
      c2.save(); c2.globalAlpha = k;
      c2.translate(f.x + IW * f.s / 2, f.y + IH * f.s / 2); c2.scale(f.s * sc, f.s * sc); c2.translate(-IW / 2, -IH / 2);
      c2.drawImage(imgOpen, 0, 0, IW, IH);
      fadeT = Math.min(1, fadeT + 0.08);
      c2.globalAlpha = k * fadeT;
      drawPage(spread * 2, PAGES[0]); drawPage(spread * 2 + 1, PAGES[1]);
      c2.restore();
    }
    raf = requestAnimationFrame(draw);
  }

  // ---------- Bedienung ----------
  function openBook() { if (opened) return; opened = true; openT = performance.now(); SFX.click(); tone(300, 0.25, 'sine', 0.06, 500); refreshTop(); speak(names()); }
  function turn(d) {
    if (!opened) return;
    const n = Math.max(0, Math.min(SPREADS - 1, spread + d)); if (n === spread) return;
    spread = n; fadeT = 0; tone(900, 0.06, 'triangle', 0.05); tone(600, 0.1, 'sine', 0.04); refreshTop(); speak(names());
  }
  cvs.addEventListener('pointerdown', e => { swipeX = e.clientX; });
  cvs.addEventListener('pointerup', e => {
    const dx = swipeX === null ? 0 : e.clientX - swipeX; swipeX = null;
    if (!opened) { openBook(); return; }
    if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1);
  });
  addEventListener('keydown', e => {
    if (!on) return;
    if (e.code === 'ArrowRight') turn(1); else if (e.code === 'ArrowLeft') turn(-1);
    else if ((e.code === 'Space' || e.code === 'Enter') && !opened) { e.preventDefault(); openBook(); }
    else if (e.code === 'Escape') close();
  });
  byId('albPrev').addEventListener('click', () => turn(-1));
  byId('albNext').addEventListener('click', () => turn(1));
  byId('albSpk').addEventListener('click', e => { e.stopPropagation(); audio(); speak(byId('albSpk').dataset.say, true); });
  byId('albBack').addEventListener('click', () => { SFX.click(); close(); });
  addEventListener('resize', () => { if (on) resizeCv(); });

  function open(onBack) {
    back = onBack || null; opened = false; spread = 0; fadeT = 1;
    show('scrAlbum'); on = true; resizeCv(); applyTexts(byId('scrAlbum')); refreshTop();
    speak(t('albumHint'));
    cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
  }
  function close() { on = false; cancelAnimationFrame(raf); stopSpeak(); const b = back; back = null; if (b) b(); else show('scrMap'); }

  // Album-Knöpfe auf Reisekarte und Norwegen-Seite
  document.querySelectorAll('[data-album]').forEach(b => b.addEventListener('click', () => {
    SFX.click(); const from = document.querySelector('.screen.on'); const id = from ? from.id : 'scrMap';
    open(() => show(id));
  }));
  return { open };
})();
