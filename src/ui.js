// ===== Menüs: Start, Figurenwahl, Reisekarte, Norwegen, Dialoge =====
const CHARS = [
  { id: 'kai', name: 'Kai', img: 'kai_card', ready: true },
  { id: 'bali', name: 'Bali', img: 'bali_card', ready: true },
  { id: 'luna', name: 'Luna', ready: false },
  { id: 'mateo', name: 'Mateo', ready: false },
];
const COUNTRY_IDS = ['norway','france','switzerland','italy','egypt','india','china','indonesia','australia','hawaii','mexico'];

function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  stopSpeak();
  if (id === 'scrTitle') renderTitle();
  if (id === 'scrChar') renderChars();
  if (id === 'scrMap') renderMap();
  if (id === 'scrNorway') renderNorway();
  if (id === 'scrMap' || id === 'scrNorway' || id === 'scrCountry') refreshWallet();
}
const GO = { title: 'scrTitle', map: 'scrMap', char: 'scrChar', norway: 'scrNorway' };
document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { SFX.click(); show(GO[b.dataset.go]); }));

// ---------- Vorlese-Schalter oben rechts ----------
const ttsBtn = document.getElementById('ttsBtn');
function refreshToggles() {
  ttsBtn.classList.toggle('on', SAVE.tts); document.body.classList.toggle('tts', SAVE.tts);
  document.getElementById('soundBtn').classList.toggle('on', SAVE.sound);
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === SAVE.lang));
}
// Vollbild: Knopf auf der Startseite (fsBtn) und kleiner Knopf oben rechts während der Spiele und im Vollbild (fsFloat) – beide schalten rein und raus.
const FS = (() => {
  const d = document, el = d.documentElement, f = d.getElementById('fsFloat');
  const can = !!(el.requestFullscreen || el.webkitRequestFullscreen) && !!(d.fullscreenEnabled || d.webkitFullscreenEnabled);   // iPhone: nein
  const isFull = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const toggle = () => {
    try {
      if (isFull()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else { const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); const lock = () => { try { const p = screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) {} }; if (r && r.then) r.then(lock).catch(() => {}); else lock(); }
    } catch (e) {}
  };
  let vis = () => {};
  const upd = () => { f.classList.toggle('full', isFull()); vis(); };
  d.addEventListener('fullscreenchange', upd); d.addEventListener('webkitfullscreenchange', upd);
  f.addEventListener('click', e => { e.stopPropagation(); f.blur(); toggle(); });
  // zeigen, solange ein Spiel läuft (Pause-Knopf sichtbar) ODER Vollbild an ist (damit man überall wieder herauskommt)
  const pb = d.querySelector('.pausebtn');
  vis = () => f.classList.toggle('on', can && (isFull() || (!!pb && pb.classList.contains('on'))));
  if (pb) new MutationObserver(vis).observe(pb, { attributes: true, attributeFilter: ['class'] }); vis();
  return { toggle, can };
})();
// Zurück-Knopf oben links: sichtbar, solange der Pause-Knopf sichtbar ist (also in jedem Spiel).
// Er macht dasselbe wie "Zurück" im Pause-Fenster (bzw. im Start-Fenster eines Spiels).
(function () {
  const pb = byId('pauseBtn'), bb = byId('backBtn'), hud = byId('hud');
  const upd = () => {
    const on = pb.classList.contains('on'); bb.classList.toggle('vis', on);
    hud.style.left = on ? (bb.offsetLeft + bb.offsetWidth + 10) + 'px' : '';   // Anzeige oben rechts neben den Knopf schieben
  };
  new MutationObserver(upd).observe(pb, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', upd);
  bb.addEventListener('click', e => {
    e.stopPropagation(); bb.blur(); SFX.click();
    const open = byId('pB') || byId('dlgBack'); if (open) { open.click(); return; }
    if (INPUT.on && INPUT.on.pause) INPUT.on.pause();
    const b = byId('pB'); if (b) b.click();
  });
})();
ttsBtn.addEventListener('click', e => { e.stopPropagation(); SAVE.tts = !SAVE.tts; store(); refreshToggles(); if (!SAVE.tts) stopSpeak(); else speak(t('readAloud')); });

// ---------- Startbildschirm ----------
function renderTitle() {
  document.getElementById('newBtn').style.display = SAVE.char ? '' : 'none';
  const bb = document.getElementById('bookBtn'); if (BOOK_URL) { bb.href = BOOK_URL; bb.style.display = ''; }
  const sh = IMG.ship && IMG.ship.frames[0]; if (sh) document.getElementById('titleShip').src = sh.img.src;
  refreshToggles(); applyTexts();
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { SFX.click(); SAVE.lang = b.dataset.lang; store(); refreshToggles(); applyTexts(); }));
document.getElementById('soundBtn').addEventListener('click', () => { SAVE.sound = !SAVE.sound; store(); refreshToggles(); SFX.click(); });
document.getElementById('fsBtn').addEventListener('click', () => FS.toggle());
document.getElementById('playBtn').addEventListener('click', () => { audio(); SFX.click(); openChar(); });
function openChar() {   // Figurenwahl, vorausgefüllt mit der gespeicherten Figur und dem Namen
  if (SAVE.char) pickedChar = SAVE.char; byId('nameIn').value = SAVE.name || ''; show('scrChar');
}
document.getElementById('newBtn').addEventListener('click', () => {
  SFX.click();
  dialog(`<div class="panel"><p class="say" style="font-size:20px">${esc(t('confirmNew'))}</p></div>
    <div class="row"><button class="big" id="dlgYes">${esc(t('yes'))}</button><button class="soft" id="dlgNo">${esc(t('no'))}</button></div>`);
  byId('dlgYes').onclick = () => { const keep = { lang: SAVE.lang, tts: SAVE.tts, sound: SAVE.sound }; SAVE = Object.assign(defaultSave(), keep); store(); closeDialog(); show('scrChar'); };
  byId('dlgNo').onclick = closeDialog;
});

// ---------- Figurenwahl ----------
let pickedChar = 'kai';
function renderChars() {
  const box = byId('cards');
  box.innerHTML = CHARS.map(c => {
    const A = c.img && (IMG_BASE[c.img] || IMG[c.img]), f = A && A.frames[0];   // Originalbild der Figur (nicht das ersetzte)
    return `<button class="char ${c.ready ? '' : 'lock'} ${pickedChar === c.id ? 'sel' : ''}" data-c="${c.id}">
      ${c.ready ? '' : `<span class="tag">${esc(t('soon'))}</span>`}
      ${f ? `<img src="${f.img.src}" alt="">` : '<span class="q">?</span>'}
      <span class="nm">${c.name}</span></button>`;
  }).join('');
  box.querySelectorAll('.char').forEach(b => b.addEventListener('click', () => {
    const c = CHARS.find(x => x.id === b.dataset.c); if (!c.ready) { speak(c.name + ': ' + t('soon')); return; }
    SFX.click(); pickedChar = c.id; const inp = byId('nameIn'); if (!inp.value || CHARS.some(x => x.name === inp.value)) inp.value = c.name; renderChars(); speak(c.name);
  }));
  const inp = byId('nameIn'); if (!inp.value) inp.value = SAVE.name || 'Kai';
  applyTexts(byId('scrChar'));
}
byId('charNext').addEventListener('click', () => {
  SFX.click(); saveChar(); show('scrMap');
});
function saveChar() { SAVE.char = pickedChar; SAVE.name = (byId('nameIn').value || 'Kai').trim().slice(0, 16) || 'Kai'; store(); applyChar(); }
// "Die Geschichte" auf der Figurenwahl: erst Figur + Name merken, dann die Geschichte für diese Figur zeigen, danach zurück zur Figurenwahl
byId('storyBtn').addEventListener('click', () => { audio(); SFX.click(); saveChar(); Story.open(() => openChar()); });

// ---------- Reisekarte ----------
// Positionen der Nummern auf dem Kartenbild (in Prozent, Bild 2000 x 810)
const MAP_PINS = [[1061,138],[986,257],[1011,257],[1032,273],[1138,348],[1406,398],[1578,261],[1643,549],[1800,680],[111,521],[443,401]].map(([x, y]) => [x / 20, y / 8.1]);
let shipFlying = false;
function fitMap() {
  const box = byId('mapBox'), inn = byId('mapIn'); if (!box || !box.clientWidth) return;
  const r = 2000 / 810, w = Math.min(box.clientWidth, box.clientHeight * r);
  inn.style.width = w + 'px'; inn.style.height = (w / r) + 'px';
}
addEventListener('resize', fitMap);
function placeShip(i, animate) {
  const s = byId('mapShip'); const p = i === null || i === undefined ? [54, 10] : MAP_PINS[i];
  if (!animate) { s.style.transition = 'none'; requestAnimationFrame(() => { s.style.transition = ''; }); }
  s.style.left = p[0] + '%'; s.style.top = p[1] + '%';
}
function highlight(i, on) {
  const tile = byId('countryTiles').querySelectorAll('.tile')[i], pin = byId('mapPins').children[i];
  if (tile) tile.classList.toggle('hl', on); if (pin) pin.classList.toggle('hl', on);
}
function chooseCountry(i) {
  if (shipFlying) return;
  const open = countryOpen(COUNTRY_IDS[i]);
  speak(t('countries')[i] + (open ? '' : '. ' + t('locked')));
  if (!open) { SFX.wrong(); highlight(i, true); setTimeout(() => highlight(i, false), 900); return; }
  SFX.click(); highlight(i, true); shipFlying = true;
  const same = SAVE.mapPos === i; SAVE.mapPos = i; store();
  placeShip(i, true); tone(220, 1.2, 'sine', 0.05, 660);
  setTimeout(() => { shipFlying = false; highlight(i, false); if (i === 0) show('scrNorway'); else Country.open(COUNTRY_IDS[i]); }, same ? 350 : 1450);
}
function renderMap() {
  const names = t('countries');
  const tiles = COUNTRY_IDS.map((id, i) => {
    const open = countryOpen(id); const st = open ? sectionStars(id) : 0;
    return `<button class="tile ${open ? '' : 'lock'}" data-i="${i}"><img src="assets/countries/${id}.jpg" alt=""><span class="num">${i + 1}</span>
      ${st ? `<span class="st">★ ${st}</span>` : ''}<span class="lbl">${esc(names[i])}</span></button>`;
  });
  byId('tilesTop').innerHTML = tiles.slice(0, 6).join(''); byId('tilesBottom').innerHTML = tiles.slice(6).join('');
  byId('mapPins').innerHTML = MAP_PINS.map((p, i) => `<button class="pin" data-i="${i}" aria-label="${esc(names[i])}" style="left:${p[0]}%;top:${p[1]}%"></button>`).join('');
  const sh = IMG.ship && IMG.ship.frames[0]; if (sh) byId('mapShip').src = sh.img.src;
  ['countryTiles', 'mapPins'].forEach(id => byId(id).querySelectorAll('[data-i]').forEach(b => {
    const i = +b.dataset.i;
    b.addEventListener('mouseenter', () => highlight(i, true));
    b.addEventListener('mouseleave', () => highlight(i, false));
    b.addEventListener('focus', () => highlight(i, true));
    b.addEventListener('blur', () => highlight(i, false));
    b.addEventListener('click', () => chooseCountry(i));
  }));
  applyTexts(byId('scrMap'));
  requestAnimationFrame(() => { fitMap(); placeShip(SAVE.mapPos, false); });
}
function sectionStars(c) { const p = SAVE.progress[c] || {}; let s = 0; for (const k in p) s += p[k].rating || 0; return s; }

// ---------- Norwegen: Abschnitte ----------
const NORWAY_SECTIONS = ['oslo', 'bergen', 'troll', 'sled', 'aurora'];
function renderNorway() {
  const names = t('sections');
  byId('sectTiles').innerHTML = NORWAY_SECTIONS.map((id, i) => {
    const open = true; const p = (SAVE.progress.norway || {})[id] || {};
    const sub = open ? (id === 'aurora' ? (p.sparks ? `✨ ${p.sparks}` : '') : p.best ? `${t('best')}: ${p.best.toFixed(1)} s` : p.museum ? t('museumDoneShort') : '') : t('soon');
    return `<button class="tile sect ${open ? '' : 'lock'}" data-s="${id}"><span class="num">${i + 1}</span>
      ${p.rating ? `<span class="st">${'★'.repeat(p.rating)}</span>` : ''}
      <span class="t">${esc(names[i])}</span><span class="s">${esc(sub)}</span></button>`;
  }).join('');
  byId('sectTiles').querySelectorAll('.tile').forEach(b => b.addEventListener('click', () => {
    const i = NORWAY_SECTIONS.indexOf(b.dataset.s); speak(t('sections')[i]);
    if (b.dataset.s === 'oslo') { SFX.click(); Oslo.intro(); }
    else if (b.dataset.s === 'sled') { SFX.click(); SledRace.intro(); } else if (b.dataset.s === 'bergen') { SFX.click(); BoatRide.intro(); } else if (b.dataset.s === 'troll') { SFX.click(); TrollWorld.intro(); } else if (b.dataset.s === 'aurora') { SFX.click(); AuroraFlight.intro(); } else SFX.wrong();
  }));
  applyTexts(byId('scrNorway'));
}

// ---------- Dialog ----------
function byId(id) { return document.getElementById(id); }
function dialog(html) { byId('dialog').innerHTML = html; byId('overlay').classList.add('on'); }
function closeDialog() { byId('overlay').classList.remove('on'); byId('dialog').innerHTML = ''; stopSpeak(); }
function bigMsg(text, ms) { const m = byId('bigMsg'); m.textContent = text; m.classList.add('on'); clearTimeout(bigMsg.h); bigMsg.h = setTimeout(() => m.classList.remove('on'), ms || 1000); }

// ---------- Lys, die Glühbirne aus dem Buch ----------
// Steht gut sichtbar neben bestimmten Dingen. Maus darüber (Computer) oder antippen (Handy) = Sprechblase mit der Frage.
// "Antwort" = Fenster mit der Antwort. Beim ersten Mal gibt es 1 Münze (gespeichert, jede Lys-Frage nur einmal).
// Solange Frage oder Antwort offen sind, ist das Spiel angehalten (hooks.pause / hooks.resume vom Level).
// Aufruf im Level bei jedem Bild: Lys.at(id, x, y, h, hooks) – x/y = Bildschirmpunkt (CSS-Pixel) unten in der Mitte, h = Höhe in CSS-Pixeln.
const Lys = (function () {
  let el = null, img = null, bub = null, cur = null, hk = null, isOpen = false, hover = false, hoverT = 0, src = '', pos = null;
  const coinId = id => 'lys.' + id;
  function ensure() {
    if (el) return;
    el = document.createElement('div'); el.className = 'lys'; el.setAttribute('role', 'button'); el.setAttribute('aria-label', 'Lys');
    img = document.createElement('img'); img.alt = ''; img.draggable = false; el.appendChild(img);
    bub = document.createElement('div'); bub.className = 'lysbub';
    document.body.append(el, bub);
    const block = e => e.stopPropagation();
    ['pointerdown', 'pointerup', 'touchstart'].forEach(ev => { el.addEventListener(ev, block); bub.addEventListener(ev, block); });
    el.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; hover = true; clearTimeout(hoverT); openBub(); });
    el.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; hover = false; leaveSoon(); });
    bub.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') clearTimeout(hoverT); });
    bub.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leaveSoon(); });
    el.addEventListener('click', e => { e.preventDefault(); audio(); if (!isOpen) openBub(); else if (!hover) closeBub(); });
  }
  function leaveSoon() { clearTimeout(hoverT); hoverT = setTimeout(() => { if (!hover) closeBub(); }, 400); }
  function place() {   // Sprechblase neben Lys, wo Platz ist
    if (!pos) return;
    const w = bub.offsetWidth, h = bub.offsetHeight, m = 8;
    let x = pos.x + pos.h * 0.45, y = pos.y - pos.h - 6;
    if (x + w > innerWidth - m) x = pos.x - pos.h * 0.45 - w;
    x = Math.max(m, Math.min(innerWidth - w - m, x));
    y = Math.max(m, Math.min(innerHeight - h - m, y));
    bub.style.left = x + 'px'; bub.style.top = y + 'px';
  }
  function openBub() {
    if (!cur || isOpen) return; isOpen = true;
    const q = t('lys_' + cur + '_q');
    bub.innerHTML = `${spk(q)}<p class="say lysq">${esc(q)}</p><a href="#" class="lysa">${esc(t('lysAnswer'))} ➜</a>`;
    bub.querySelector('.lysa').addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); answer(); });
    bub.classList.add('on'); place();
    if (hk && hk.pause) hk.pause();
    speak(q);
  }
  function closeBub(keepPaused) {
    if (!isOpen) return; isOpen = false; clearTimeout(hoverT);
    bub.classList.remove('on'); stopSpeak();
    if (!keepPaused && hk && hk.resume) hk.resume();
  }
  function answer() {
    const id = cur, h = hk; closeBub(true); hover = false;
    const a = t('lys_' + id + '_a'), first = takeCoin(coinId(id), 1);
    dialog(`<div class="panel"><button class="qx" id="lX" aria-label="X">✕</button><div class="speaker lysspk"><img src="${IMG.lys ? IMG.lys.frames[3].img.src : ''}" alt="">${esc(t('lysTitle'))}</div>
      <p class="say lysq2">${esc(t('lys_' + id + '_q'))}</p>
      <p class="say" style="font-size:18px;margin-top:8px">${esc(a)}</p>${spk(a, 'tl')}
      ${first ? `<p class="lyscoin">${iconImg('coins', 'hico')} ${esc(t('lysCoin'))}</p>` : ''}</div>
      <div class="row"><button class="big" id="lOk">${esc(t('next'))}</button></div>`);
    speak(a); if (first) refreshWallet();
    const close = () => { closeDialog(); if (h && h.resume) h.resume(); };
    byId('lOk').onclick = close; byId('lX').onclick = close;
  }
  function frame(now) {   // 1 normal, 2 blinzeln, 3 leuchten (offen / Maus darüber), 4 zwinkern (schon beantwortet, statt blinzeln)
    const fr = IMG.lys && IMG.lys.frames; if (!fr) return '';
    if (isOpen || hover) return fr[2].img.src;
    const ph = (now / 1000 + 0.7) % 3.4;
    if (ph < 0.18) return fr[coinTaken(coinId(cur)) ? 3 : 1].img.src;
    return fr[0].img.src;
  }
  function at(id, x, y, h, hooks) {
    x += CVX; y += CVY;   // Spielpunkt -> Bildschirmpunkt (Zeichenfläche kann oben/unten einen Rand haben)
    ensure(); if (cur !== id) { closeBub(); cur = id; } hk = hooks;
    const now = performance.now(), bob = isOpen ? 0 : Math.sin(now / 450) * h * 0.03;
    pos = { x, y, h };
    const s = frame(now); if (s && s !== src) { src = s; img.src = s; }
    const ar = IMG.lys ? IMG.lys.frames[0].w / IMG.lys.frames[0].h : 0.68;
    el.style.display = 'block'; el.style.height = h + 'px'; el.style.width = (h * ar) + 'px';
    el.style.left = (x - h * ar / 2) + 'px'; el.style.top = (y - h + bob) + 'px';
    if (isOpen) place();
  }
  function hide() { if (!el) return; if (isOpen) closeBub(true); hover = false; el.style.display = 'none'; cur = null; pos = null; }
  return { at, hide };
})();

// ---------- Info nach dem Quiz ("Schon gewusst?"): Text + Knopf, ✕ oben rechts macht dasselbe wie der Knopf ----------
function factDialog(textKey, btnKey, onClose) {
  dialog(`<div class="panel"><button class="qx" id="fX" aria-label="X">✕</button><div class="speaker">🤓 ${esc(t('factTitle'))}</div>
    <p class="say" style="font-size:19px;margin-top:4px">${esc(t(textKey))}</p></div>
    <div class="row"><button class="big" id="fN">${esc(typeof btnKey === 'object' ? btnKey.txt : t(btnKey))}</button></div>`);   // btnKey: Text-Schlüssel oder { txt: 'fertiger Text' }
  speak(t(textKey));
  byId('fN').onclick = onClose;
  byId('fX').onclick = () => { stopSpeak(); onClose(); };
}

// ---------- Quiz (für alle Level): Frage + 3 Antworten, jede Zeile mit eigenem Lautsprecher ----------
// qKey/aKey = Textschlüssel (erste Antwort ist die richtige), country/sect = wo gespeichert wird, onNext = weiter
function quizDialog(qKey, aKey, country, sect, onNext) {
  const ans = t(aKey).map((a, i) => ({ a, ok: i === 0 })).sort(() => Math.random() - 0.5);
  const spk = txt => `<span class="spk" role="button" tabindex="0" aria-label="${esc(t('readAloud'))}" data-say="${esc(txt)}">🔊</span>`;
  dialog(`<div class="panel"><button class="qx" id="qX" aria-label="X">✕</button><div class="speaker">💡 ${esc(t('quizTitle'))}</div>
    <p class="qline"><span class="say">${esc(t(qKey))}</span>${spk(t(qKey))}</p>
    ${ans.map((x, i) => `<button class="ans" data-i="${i}"><span>${esc(x.a)}</span>${spk(x.a)}</button>`).join('')}
    <div class="qfoot"><p id="qRes"></p><button class="big" id="qNext" style="display:none">${esc(t('next'))}</button></div></div>`);
  speak(t(qKey));
  const box = byId('dialog');
  box.querySelectorAll('.spk').forEach(s => {
    const go = e => { e.preventDefault(); e.stopPropagation(); audio(); speak(s.dataset.say, true); };
    s.addEventListener('click', go); s.addEventListener('pointerdown', e => e.stopPropagation());
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') go(e); });
  });
  let done = false;
  box.querySelectorAll('.ans').forEach(b => b.addEventListener('click', e => {
    if (e.target.closest('.spk') || done) return; done = true; const x = ans[+b.dataset.i];
    box.querySelectorAll('.ans').forEach((bb, i) => { if (ans[i].ok) bb.classList.add('ok'); });
    if (x.ok) { SFX.right(); byId('qRes').textContent = t('quizRight'); const p = prog(country, sect); p.quiz = true; store(); }
    else { b.classList.add('no'); SFX.wrong(); byId('qRes').textContent = t('quizWrong'); }
    setTimeout(() => speak(byId('qRes').textContent), 300);
    byId('qNext').style.display = '';
  }));
  byId('qNext').onclick = onNext;
  byId('qX').onclick = () => { stopSpeak(); onNext(); };   // X oben rechts: Frage überspringen, weiter wie mit "Weiter"
}
