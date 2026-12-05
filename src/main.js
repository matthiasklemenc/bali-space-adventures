// ===== Start =====
cv.style.display = 'none';
applyTexts();
loadSprites().then(() => {
  applyChar();
  refreshWallet(); const on = document.querySelector('.screen.on'); if (!on || on.id === 'scrTitle') show('scrTitle');
});
show('scrTitle');
if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; } catch (e) {} }
