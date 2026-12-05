// ===== Vorgeschichte auf Aurora 61 (Bildergeschichte wie im Buch) =====
// Knopf "Die Geschichte" auf der Figurenwahl (erst Figur wählen, dann Geschichte – Bilder passen zur Figur).
// Bilder: docs/assets/story/<name>.jpg = für alle gleich (Planet, Raumschiff, Erde).
// Seiten mit der Spielfigur: docs/assets/story/<figur>/<name>.jpg (z. B. story/kai/s2_read.jpg). Bali = Buchbilder (story/s2_read.jpg …).
// Fehlt das Bild für die Figur, steht dort "Bild folgt".
// Texte: story1..story9 in i18n_more.js. Antippen / Leertaste / ▶ = weiter, ◀ = zurück, "Überspringen" = direkt zur Reisekarte.
const Story = (function () {
  const PAGES = ['s1_aurora', 's2_read', 's3_camera', 's4_station', 's5_city', 's6_ships', 's7_cockpit', 's8_fly', 's9_earth'];
  const WITH_CHAR = { s2_read: 1, s3_camera: 1, s4_station: 1, s5_city: 1, s6_ships: 1, s7_cockpit: 1 };   // Seiten, auf denen die Spielfigur zu sehen ist
  let i = 0, onEnd = null, on = false;
  const pre = {};
  function srcOf(n) { const p = PAGES[n], c = SAVE.char || 'kai'; return 'assets/story/' + (WITH_CHAR[p] && c !== 'bali' ? c + '/' : '') + p + '.jpg'; }
  function preload(n) { if (n < PAGES.length && !pre[n]) { const im = new Image(); im.onerror = () => { im.bad = true; }; im.src = srcOf(n); pre[n] = im; } }
  function render() {
    const src = srcOf(i), txt = fill(t('story' + (i + 1) + (i === 0 && SAVE.char === 'bali' ? 'bali' : ''))), im = byId('stImg');
    byId('stMiss').style.display = 'none'; im.style.display = '';
    im.onerror = () => { im.style.display = 'none'; byId('stMiss').style.display = ''; byId('stBg').style.backgroundImage = 'none'; };
    im.src = src; byId('stBg').style.backgroundImage = `url(${src})`;
    byId('stText').textContent = txt; byId('stSpk').dataset.say = sayText(txt);
    byId('stNum').textContent = `${i + 1} / ${PAGES.length}`;
    byId('stPrev').style.visibility = i > 0 ? 'visible' : 'hidden';
    byId('stNext').textContent = i < PAGES.length - 1 ? '▶' : '🚀';
    byId('stImg').classList.remove('in'); void byId('stImg').offsetWidth; byId('stImg').classList.add('in');
    preload(i + 1); speak(sayText(txt));
  }
  // Vorlesen: Zahl vor einem Punkt ("Aurora 61.") würde als Ordnungszahl gelesen und ohne Pause weitergehen -> Punkt durch Pause ersetzen
  function sayText(x) { return x.replace(/(\d)\.(\s)/g, '$1 …$2'); }
  function go(d) {
    if (!on) return;
    if (i + d >= PAGES.length) { end(); return; }
    if (i + d < 0) return;
    i += d; SFX.click(); render();
  }
  function end() {
    if (!on) return; on = false; stopSpeak();
    SAVE.storySeen = true; store();
    tone(220, 1.2, 'sine', 0.05, 880);
    const f = onEnd; onEnd = null; (f || (() => show('scrMap')))();
  }
  function open(then) {
    onEnd = then || null; i = 0; on = true; preload(0); preload(1);
    show('scrStory'); applyTexts(byId('scrStory')); render();
  }
  byId('stNext').addEventListener('click', e => { e.stopPropagation(); go(1); });
  byId('stPrev').addEventListener('click', e => { e.stopPropagation(); go(-1); });
  byId('stSkip').addEventListener('click', e => { e.stopPropagation(); SFX.click(); end(); });
  byId('stSpk').addEventListener('click', e => { e.stopPropagation(); audio(); speak(byId('stSpk').dataset.say, true); });
  let sx = null, swiped = false;   // Wischen nach links = weiter, nach rechts = zurück; Antippen = weiter
  byId('stStage').addEventListener('pointerdown', e => { sx = e.clientX; swiped = false; });
  byId('stStage').addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 60) { swiped = true; go(e.clientX < sx ? 1 : -1); } sx = null; });
  byId('stStage').addEventListener('click', () => { if (swiped) { swiped = false; return; } go(1); });
  addEventListener('keydown', e => {
    if (!on) return;
    if (e.code === 'ArrowRight' || e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); go(1); }
    else if (e.code === 'ArrowLeft') go(-1); else if (e.code === 'Escape') end();
  });
  return { open };
})();
