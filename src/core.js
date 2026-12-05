// ===== Grundlagen: Speichern, Sprache, Vorlesen, Töne, Bilder, Eingabe, Zeichenfläche =====
const BOOK_URL = ''; // Amazon-Link zum Buch hier eintragen, dann erscheint der Knopf "Das Buch zum Spiel"

// ---------- Speichern (auf dem Gerät) ----------
const SAVE_KEY = 'bsa_save_v1';
function defaultSave() {
  const nl = (navigator.language || 'de').slice(0, 2);
  return { lang: TEXT[nl] ? nl : 'en', tts: false, sound: true, char: null, name: '', progress: {},
    wallet: 0, items: {}, souvenirs: {}, taken: {}, photos: {} };
}
let SAVE = defaultSave();
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) SAVE = Object.assign(defaultSave(), s); } catch (e) {}
function store() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) {} }
function prog(country, sect) {
  SAVE.progress[country] = SAVE.progress[country] || {};
  return (SAVE.progress[country][sect] = SAVE.progress[country][sect] || {});
}

// ---------- Spardose, Sammelsachen, Souvenirs ----------
// wallet = Münzen. items = Sammelsachen zum Verkaufen (fish, crystal, vcoin). souvenirs = gekaufte Dinge {id: Anzahl}.
// taken = Münzen, die schon eingesammelt sind (jede Münze gibt es nur einmal). photos = gemachte Fotos fürs Fotoalbum {id: {b: Helligkeit, cam: Bildausschnitt}}.
function addItem(k, n) { SAVE.items[k] = (SAVE.items[k] || 0) + n; store(); }
function coinTaken(id) { return !!SAVE.taken[id]; }
function takeCoin(id, value) {   // value = wie viele Münzen sie wert ist; Wikinger-Münzen landen als Sammelsache
  if (SAVE.taken[id]) return false; SAVE.taken[id] = 1;
  if (value === 'vcoin') SAVE.items.vcoin = (SAVE.items.vcoin || 0) + 1; else SAVE.wallet += value || 1;
  store(); SFX.coin(); return true;
}
function coinsFound(prefix, n) { let c = 0; for (let i = 0; i < n; i++) if (SAVE.taken[prefix + i]) c++; return c; }
// Münze zeichnen (dreht sich), kind = 'coin' oder 'vcoin'
function drawCoin(x, y, now, size, kind, phase) {
  const a = IMG[kind || 'coin']; if (!a) return;
  const f = a.frames[Math.floor(now / 1000 * a.fps + (phase || 0)) % a.frames.length];
  const s = (size || 44) / a.frames[0].h;
  ctx.save(); ctx.shadowColor = 'rgba(255,220,90,.85)'; ctx.shadowBlur = 14;
  drawSprite(f, x, y + (size || 44) / 2, false, 1, s); ctx.restore();
}
function iconSrc(name) { const a = IMG['icon_' + name] || IMG[name]; return a ? a.frames[0].img.src : ''; }
function iconImg(name, cls) { return `<img class="${cls || 'ico'}" src="${iconSrc(name)}" alt="">`; }
function hudCoins(found, total) {   // Anzeige oben: Münzen dieses Levels
  const el = byId('hudCoins'); if (!el) return;
  if (total === undefined) { el.style.display = 'none'; return; }
  el.style.display = ''; const txt = `${found} / ${total}`;
  if (el.dataset.v !== txt) { el.dataset.v = txt; el.innerHTML = iconImg('coins', 'hico') + ' ' + txt; }
}

// ---------- Texte ----------
function t(key) { const v = TEXT[SAVE.lang][key]; return v === undefined ? TEXT.de[key] : v; }
// Platzhalter in Texten: {name} = Name, den das Kind eingegeben hat · {fig} = gewählte Spielfigur (Kai/Bali …)
// Fürwörter passend zur Figur: {er}/{Er}/{ihn} (DE), {he}/{He}/{him}/{his} (EN), {lo} (ES: búsca{lo} -> búscalo/búscala)
const GIRLS = { bali: 1, luna: 1 };
function fill(s) {
  const c = SAVE.char || 'kai', g = !!GIRLS[c], fig = c.charAt(0).toUpperCase() + c.slice(1);
  const P = { name: SAVE.name || 'Kai', fig, er: g ? 'sie' : 'er', Er: g ? 'Sie' : 'Er', ihn: g ? 'sie' : 'ihn',
    he: g ? 'she' : 'he', He: g ? 'She' : 'He', him: g ? 'her' : 'him', his: g ? 'her' : 'his', lo: g ? 'la' : 'lo' };
  return String(s).replace(/\{(name|fig|er|Er|ihn|he|He|him|his|lo)\}/g, (m, k) => P[k]);
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function applyTexts(root) {
  (root || document).querySelectorAll('[data-t]').forEach(el => { el.textContent = fill(t(el.dataset.t)); });
  (root || document).querySelectorAll('[data-tc]').forEach(el => { el.textContent = t('countries')[+el.dataset.tc]; });
  document.documentElement.lang = SAVE.lang;
}

// ---------- Vorlesen ----------
function speak(text, force) {
  if ((!SAVE.tts && !force) || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = VOICE_LANG[SAVE.lang]; u.rate = 0.95;
    // Deutsch: zuerst eine österreichische Stimme, sonst irgendeine deutsche
    const vs = speechSynthesis.getVoices(), norm = v => (v.lang || '').replace('_', '-'), pref = { de: 'de-AT' }[SAVE.lang];
    const v = (pref && vs.find(v => norm(v) === pref)) || vs.find(v => norm(v).startsWith(VOICE_LANG[SAVE.lang].slice(0, 2)));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  } catch (e) {}
}
function stopSpeak() { try { speechSynthesis.cancel(); } catch (e) {} }
// Kleiner Lautsprecher: liest den Text immer vor (auch wenn Vorlesen oben aus ist). pos = 'tr' (oben rechts) oder 'tl' (oben links)
function spk(text, pos) { return `<span class="spk mini ${pos || 'tr'}" role="button" tabindex="0" aria-label="🔊" data-say="${esc(text)}">🔊</span>`; }
function spkHit(e) { const s = e.target.closest && e.target.closest('.spk.mini'); if (!s) return; e.preventDefault(); e.stopPropagation(); audio(); speak(s.dataset.say, true); }
document.addEventListener('click', spkHit, true);
document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') spkHit(e); }, true);
document.addEventListener('click', e => {
  const el = e.target.closest('.say');
  if (el && SAVE.tts) speak(el.textContent);
});

// ---------- Töne (selbst erzeugt, keine Dateien) ----------
let AC = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(freq, dur, type, vol, slide) {
  if (!SAVE.sound) return; const ac = audio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, n);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, n + dur);
  g.gain.setValueAtTime(vol || 0.15, n); g.gain.exponentialRampToValueAtTime(0.001, n + dur);
  o.connect(g); g.connect(ac.destination); o.start(n); o.stop(n + dur + 0.02);
}
const SFX = {
  click: () => tone(660, 0.07, 'triangle', 0.12),
  jump: () => tone(330, 0.22, 'sine', 0.18, 660),
  star: () => { tone(988, 0.09, 'triangle', 0.14); setTimeout(() => tone(1319, 0.14, 'triangle', 0.14), 70); },
  hit: () => { tone(160, 0.25, 'sawtooth', 0.12, 60); tone(90, 0.3, 'square', 0.06, 50); },
  throw: () => tone(500, 0.12, 'sine', 0.05, 250),
  count: () => tone(523, 0.15, 'square', 0.08),
  go: () => tone(1046, 0.3, 'square', 0.09),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.15), i * 120)),
  right: () => [659, 880].forEach((f, i) => setTimeout(() => tone(f, 0.18, 'triangle', 0.15), i * 110)),
  wrong: () => tone(220, 0.3, 'triangle', 0.12, 180),
  coin: () => { tone(1568, 0.08, 'square', 0.07); setTimeout(() => tone(2093, 0.18, 'square', 0.07), 80); },
  cash: () => [1319, 1568, 2093].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.12), i * 90)),
};

// ---------- Bilder ----------
const IMG = {}; // IMG[name] = {fps, frames:[{img,w,h,ax,dy}]}
function loadSprites() {
  const all = [];
  for (const k in SPRITES) {
    IMG[k] = { fps: SPRITES[k].fps, frames: SPRITES[k].frames.map(f => {
      const img = new Image(); all.push(new Promise(r => { img.onload = img.onerror = r; })); img.src = f.f;
      return { img, w: f.w, h: f.h, ax: f.ax, dy: f.dy || 0 };
    }) };
  }
  return Promise.all(all);
}
// Gewählte Figur: Bilder 'kai_xxx' werden durch '<figur>_xxx' ersetzt (z. B. bali_walk), wo es sie schon gibt – sonst bleibt das Kai-Bild.
// Hat die Figur weniger Bilder als Kai (z. B. Sprung), werden ihre Bilder wiederholt.
const IMG_BASE = {};
function applyChar() {
  for (const k in IMG) if (!(k in IMG_BASE)) IMG_BASE[k] = IMG[k];
  const c = (SAVE && SAVE.char) || 'kai';
  for (const k in IMG_BASE) {
    if (!k.startsWith('kai_')) continue;
    const alt = c !== 'kai' && IMG_BASE[c + k.slice(3)];
    if (!alt) { IMG[k] = IMG_BASE[k]; continue; }
    const n = IMG_BASE[k].frames.length, F = alt.frames;
    IMG[k] = { fps: alt.fps, frames: F.length >= n ? F : Array.from({ length: n }, (_, i) => F[i % F.length]) };
  }
}
function loadImage(src) { const i = new Image(); i.src = src; return i; }

// ---------- Zeichenfläche ----------
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const VH = 720; let VW = 1280, SC = 1, DPR = 1;
// Schmaler als 16:9 (z. B. enges Browserfenster): das ganze Spielbild wird kleiner (oben/unten dunkler Rand), statt links/rechts abgeschnitten.
// Breiter (Handy quer) bleibt wie bisher: volle Höhe, mehr Bild in der Breite.
const MIN_AR = 16 / 9;
let CVX = 0, CVY = 0;   // wo die Zeichenfläche auf dem Bildschirm beginnt (CSS-Pixel)
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  const w = innerWidth, h = Math.min(innerHeight, Math.round(w / MIN_AR));
  CVX = 0; CVY = Math.round((innerHeight - h) / 2);
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.style.top = CVY + 'px'; cv.style.left = '0px';
  cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  SC = h / VH; VW = w / SC;
}
addEventListener('resize', resize); resize();
function drawSprite(f, x, y, flip, alpha, scale) {
  if (!f || !f.img || f.img.complete === false || !(f.img.naturalWidth || f.img.width)) return;
  const s = scale || 1;
  ctx.save(); if (alpha !== undefined) ctx.globalAlpha = alpha;
  ctx.translate(x, y); if (flip) ctx.scale(-1, 1); if (s !== 1) ctx.scale(s, s);
  ctx.drawImage(f.img, -f.w * f.ax, -f.h - f.dy, f.w, f.h);
  ctx.restore();
}

// ---------- Eingabe: Tastatur, Touch-Knöpfe, Controller ----------
// Zwei Aktionen: "duck" (halten) und "act" (drücken: werfen / springen je nach Spiel)
const INPUT = { duck: false, act: false, left: false, right: false, on: {} };
function setAct(name, v) {
  if (INPUT[name] === v) return; INPUT[name] = v;
  const b = document.getElementById(name + 'Btn'); if (b) b.classList.toggle('down', v);
  const h = INPUT.on[name + (v ? 'Down' : 'Up')]; if (h) h();
}
function setButtons(duck, act) {
  const set = (id, o) => { const b = document.getElementById(id); b.querySelector('.ic').textContent = o.ic; b.querySelector('.lb').dataset.t = o.lb; b.setAttribute('aria-label', t(o.lb)); };
  set('duckBtn', duck); set('actBtn', act); applyTexts();
}
function releaseAll() { ['duck', 'act', 'left', 'right'].forEach(n => setAct(n, false)); }
const KEYS = { duck: ['ArrowDown', 'KeyS', 'ShiftLeft', 'ShiftRight'], act: ['Space', 'ArrowUp', 'KeyW', 'KeyX', 'Enter'], left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'] };
function keyAct(code) { for (const k in KEYS) if (KEYS[k].includes(code)) return k; return null; }
addEventListener('keydown', e => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if ((e.code === 'Escape' || e.code === 'KeyP') && INPUT.on.pause) { INPUT.on.pause(); return; }
  const a = keyAct(e.code); if (!a || (!INPUT.on[a + 'Down'] && !INPUT.on.move)) return;
  if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();   // sonst "drückt" die Leertaste einen angeklickten Knopf
  e.preventDefault(); if (e.repeat) return;
  if (INPUT[a]) setAct(a, false);   // falls die Taste/der Knopf "hängen geblieben" ist: neu auslösen
  setAct(a, true);
});
addEventListener('keyup', e => { const a = keyAct(e.code); if (a) setAct(a, false); });
['duck', 'act', 'left', 'right'].forEach(name => {
  const b = document.getElementById(name + 'Btn'); if (!b) return;
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} audio(); setAct(name, true); });
  const up = () => setAct(name, false); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
});
// Tippen auf das Spielfeld: linke Hälfte = ducken (halten), rechte Hälfte = Aktion
const canvasPtr = {};
cv.addEventListener('pointerdown', e => {
  if (!INPUT.on.duckDown || INPUT.on.noCanvas) return; audio();
  const n = e.clientX < innerWidth / 2 ? 'duck' : 'act'; canvasPtr[e.pointerId] = n; setAct(n, true);
});
const cvUp = e => { const n = canvasPtr[e.pointerId]; if (n) { setAct(n, false); delete canvasPtr[e.pointerId]; } };
cv.addEventListener('pointerup', cvUp); cv.addEventListener('pointercancel', cvUp);
// Controller (z. B. Switch Pro Controller): A = Aktion, B = ducken, Steuerkreuz unten = ducken, + = Pause
let padPrev = {};
function pollPad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue;
    const pr = i => !!(p.buttons[i] && p.buttons[i].pressed);
    const act = pr(1) || pr(3), duck = pr(0) || pr(2) || pr(13) || (p.axes[1] > 0.6);
    const st = pr(9), left = pr(14) || p.axes[0] < -0.5, right = pr(15) || p.axes[0] > 0.5;
    if (act !== !!padPrev.act) setAct('act', act);
    if (duck !== !!padPrev.duck) setAct('duck', duck);
    if (left !== !!padPrev.left) setAct('left', left);
    if (right !== !!padPrev.right) setAct('right', right);
    if (st && !padPrev.st && INPUT.on.pause) INPUT.on.pause();
    padPrev = { act, duck, st, left, right }; break;
  }
}

// ---------- Spracherkennung (Kai zurückrufen) ----------
// Geht nur über https oder localhost (nicht als Datei) und nicht in Firefox. Chrome schickt die Aufnahme zum Erkennen an Google.
// Das Mikrofon ist nur an, solange auf einen Ruf gewartet wird.
const Voice = (function () {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const WORDS = { de: ['komm', 'zuruck', 'zurueck'], en: ['come', 'back'], es: ['ven', 'vuelve', 'regresa', 'vuelvas', 'regreses'] };
  const LANG = { de: 'de-AT', en: 'en-US', es: 'es-MX' };
  let rec = null, cb = null, on = false, denied = false, lastHit = 0;
  const ok = () => !!SR && window.isSecureContext && location.protocol !== 'file:' && !denied;
  function hit(text) {
    const w = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/);
    const all = [].concat(WORDS.de, WORDS.en, WORDS.es);
    return w.some(x => x && all.some(k => x.startsWith(k)));   // Wort beginnt mit komm/zurück/come/back/ven/vuelve/regresa – in jeder der 3 Sprachen
  }
  function listen(fn) {
    cb = fn; if (!ok()) return; on = true;
    if (!rec) {
      rec = new SR(); rec.continuous = true; rec.interimResults = true;
      rec.onresult = e => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          if (hit(e.results[i][0].transcript) && performance.now() - lastHit > 2800) { lastHit = performance.now(); if (cb) cb(); break; }
        }
      };
      rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { denied = true; on = false; const m = byId('micHint'); if (m) m.remove(); } };
      rec.onend = () => { if (on) try { rec.start(); } catch (x) {} };   // Chrome hört nach einer Weile von selbst auf -> neu starten
    }
    rec.lang = LANG[SAVE.lang] || 'de-AT';
    try { rec.start(); } catch (x) {}
  }
  function stop() { on = false; cb = null; if (rec) try { rec.stop(); } catch (x) {} }
  return { ok, listen, stop };
})();
