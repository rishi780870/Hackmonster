// HackMonster Sound Engine - All sounds synthesized via Web Audio API
// No external audio files = zero risk of missing/broken assets

(function() {
  let audioCtx = null;
  let soundEnabled = localStorage.getItem('hm_sound') !== 'off';

  function getCtx() {
    if (!audioCtx) {
      try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return null;
      }
    }
    return audioCtx;
  }

  // Resume audio context on first user interaction (required by browsers)
  document.addEventListener('click', () => {
    const ctx = getCtx();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }, { once: true });

  function tone(freq, duration, type = 'sine', vol = 0.15, delay = 0) {
    if (!soundEnabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
      gain.gain.setValueAtTime(vol, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + duration);
    } catch (e) { /* silently fail - sound is non-critical */ }
  }

  window.HMSound = {
    keypress() {
      tone(800 + Math.random() * 200, 0.03, 'square', 0.04);
    },
    click() {
      tone(600, 0.05, 'sine', 0.08);
    },
    success() {
      tone(523, 0.1, 'sine', 0.12);
      tone(659, 0.1, 'sine', 0.12, 0.1);
      tone(784, 0.15, 'sine', 0.12, 0.2);
    },
    error() {
      tone(200, 0.15, 'sawtooth', 0.1);
      tone(150, 0.2, 'sawtooth', 0.1, 0.1);
    },
    flagCapture() {
      tone(523, 0.08, 'square', 0.1);
      tone(659, 0.08, 'square', 0.1, 0.08);
      tone(784, 0.08, 'square', 0.1, 0.16);
      tone(1046, 0.2, 'square', 0.12, 0.24);
    },
    achievement() {
      tone(440, 0.1, 'triangle', 0.1);
      tone(554, 0.1, 'triangle', 0.1, 0.1);
      tone(659, 0.1, 'triangle', 0.1, 0.2);
      tone(880, 0.3, 'triangle', 0.15, 0.3);
    },
    alert() {
      tone(880, 0.08, 'square', 0.08);
      tone(440, 0.08, 'square', 0.08, 0.1);
      tone(880, 0.08, 'square', 0.08, 0.2);
    },
    notification() {
      tone(700, 0.08, 'sine', 0.08);
      tone(900, 0.1, 'sine', 0.08, 0.08);
    },
    toggle(state) {
      soundEnabled = state;
      localStorage.setItem('hm_sound', state ? 'on' : 'off');
      if (state) this.click();
    },
    isEnabled() { return soundEnabled; }
  };

  // Auto-attach keypress sound to terminal/SQL inputs and click sound to buttons
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) {
      window.HMSound.keypress();
    }
  });

  document.addEventListener('click', (e) => {
    if (e.target.matches('.btn, .nav-link, button') || e.target.closest('.btn, button')) {
      window.HMSound.click();
    }
  });
})();
