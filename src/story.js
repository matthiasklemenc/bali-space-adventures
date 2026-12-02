// ===== Vorgeschichte auf Aurora 61 (Bildergeschichte wie im Buch) =====
// Kommt einmal nach der Figurenwahl (SAVE.storySeen) und jederzeit über den Knopf "Geschichte" auf dem Startbildschirm.
// Bilder: docs/assets/story/s1..s9 (Ausschnitte aus dem Buch, Seiten "Aurora 61" und "Welcome back", Raumschiff vom Cover).
// Texte: story1..story9 in i18n_more.js. Antippen / Leertaste / ▶ = weiter, ◀ = zurück, "Überspringen" = direkt zur Reisekarte.
const Story = (function () {
  const PAGES = ['s1_aurora', 's2_read', 's3_camera', 's4_station', 's5_city', 's6_ships', 's7_cockpit', 's8_fly', 's9_earth'];
  let i = 0, onEnd = null, on = false;
  const pre = {};
  function preload(n) { if (n < PAGES.length && !pre[n]) pre[n] = loadImage('assets/story/' + PAGES[n] + '.jpg'); }
  function render() {
    const src = 'assets/story/' + PAGES[i] + '.jpg', txt = fill(t('story' + (i + 1)));
    byId('stImg').src = src; byId('stBg').style.backgroundImage = `url(${src})`;
    byId('stText').textContent = txt; byId('stSpk').dataset.say = txt;
    byId('stNum').textContent = `${i + 1} / ${PAGES.length}`;
    byId('stPrev').style.visibility = i > 0 ? 'visible' : 'hidden';
    byId('stNext').textContent = i < PAGES.length - 1 ? '▶' : '🚀';
    byId('stImg').classList.remove('in'); void byId('stImg').offsetWidth; byId('stImg').classList.add('in');
    preload(i + 1); speak(txt);
  }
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
  byId('storyBtn').addEventListener('click', () => { audio(); SFX.click(); open(() => show('scrTitle')); });
  return { open };
})();
