// ===== Start =====
cv.style.display = 'none';
applyTexts();
loadSprites().then(() => {
  refreshWallet(); const on = document.querySelector('.screen.on'); if (!on || on.id === 'scrTitle') show('scrTitle');
  // PROBE neuer Spiele (noch nicht in den Ländern eingeschaltet): index.html#probe=gondola oder #probe=masks
  const pr = (location.hash.match(/probe=(\w+)/) || [])[1];
  const PROBE = { gondola: { id: 'gondola', kind: 'gondola', scene: 'it_canal', length: 9000, speed: 260 }, masks: { id: 'masks', kind: 'masks', scene: 'it_sanmarco', lysImg: [0.485, 0.39] } };
  if (PROBE[pr]) Mini.open('italy', PROBE[pr]);
});
show('scrTitle');
if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; } catch (e) {} }
