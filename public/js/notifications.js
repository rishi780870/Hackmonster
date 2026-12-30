// HackMonster Notification & Achievement Toast System
(function() {
  function ensureContainer() {
    let c = document.getElementById('hm-toast-container');
    if (!c) {
      c = document.createElement('div');
      c.id = 'hm-toast-container';
      c.style.cssText = 'position:fixed;top:80px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;';
      document.body.appendChild(c);
    }
    return c;
  }

  window.HMToast = {
    flag(message) {
      this.show(message, '🚩', 'var(--green)', true);
      if (window.HMSound) window.HMSound.flagCapture();
    },
    achievement(ach) {
      this.show(`<strong>${ach.icon} ${ach.name}</strong><br><span style="font-size:0.75rem;opacity:0.8">${ach.desc}</span>`, '🏆', 'var(--yellow)', true);
      if (window.HMSound) window.HMSound.achievement();
    },
    error(message) {
      this.show(message, '❌', 'var(--red)', false);
      if (window.HMSound) window.HMSound.error();
    },
    show(html, icon, color, big) {
      const c = ensureContainer();
      const toast = document.createElement('div');
      toast.style.cssText = `
        background: #0a120a;
        border: 1px solid ${color};
        box-shadow: 0 0 20px ${color}40;
        border-radius: 8px;
        padding: 14px 18px;
        min-width: 260px;
        max-width: 320px;
        font-family: 'Share Tech Mono', monospace;
        font-size: ${big ? '0.85rem' : '0.8rem'};
        color: ${color};
        display: flex;
        align-items: center;
        gap: 10px;
        animation: hmToastIn 0.4s ease-out;
        pointer-events: auto;
      `;
      toast.innerHTML = `<span style="font-size:1.4rem">${icon}</span><span>${html}</span>`;
      c.appendChild(toast);
      setTimeout(() => {
        toast.style.animation = 'hmToastOut 0.4s ease-in forwards';
        setTimeout(() => toast.remove(), 400);
      }, 4000);
    },
    processUnlocks(newUnlocks) {
      if (!newUnlocks || !newUnlocks.length) return;
      newUnlocks.forEach((ach, i) => {
        setTimeout(() => this.achievement(ach), i * 600);
      });
    }
  };

  const style = document.createElement('style');
  style.textContent = `
    @keyframes hmToastIn { from { transform: translateX(120%); opacity:0; } to { transform: translateX(0); opacity:1; } }
    @keyframes hmToastOut { from { transform: translateX(0); opacity:1; } to { transform: translateX(120%); opacity:0; } }
  `;
  document.head.appendChild(style);
})();

// Helper to capture a flag from any lab page
async function captureFlag(labId, flagInputId) {
  const flagInput = document.getElementById(flagInputId);
  const flag = flagInput ? flagInput.value.trim() : '';
  if (!flag) {
    HMToast.error('Enter a flag first!');
    return;
  }
  try {
    const res = await fetch(`/gamify/capture/${labId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ flag })
    });
    const data = await res.json();
    if (data.ok) {
      if (data.alreadyCaptured) {
        HMToast.show('Already captured this flag ✓', '✅', 'var(--green)', false);
      } else {
        HMToast.flag('FLAG CAPTURED! +100 points');
        HMToast.processUnlocks(data.newUnlocks);
      }
      const resultEl = document.getElementById('flag-result');
      if (resultEl) resultEl.innerHTML = `<div class="alert alert-success">✅ Correct! ${data.message}</div>`;
      // Auto-mark lab complete on flag capture
      try {
        await fetch(`/labs/complete/${labId}`, { method: 'POST' });
        const checkRes = await fetch('/gamify/check', { method: 'POST' });
        const checkData = await checkRes.json();
        HMToast.processUnlocks(checkData.newUnlocks);
      } catch(e) {}
      // Enable the complete button if present
      const completeBtn = document.getElementById('complete-btn-' + labId);
      if (completeBtn) {
        completeBtn.disabled = false;
        completeBtn.style.opacity = '1';
        completeBtn.style.cursor = 'pointer';
        completeBtn.title = '';
      }
    } else {
      HMToast.error(data.error || 'Wrong flag, keep trying!');
      const resultEl = document.getElementById('flag-result');
      if (resultEl) resultEl.innerHTML = `<div class="alert alert-danger">❌ ${data.error}</div>`;
    }
  } catch (e) {
    HMToast.error('Login required to capture flags!');
  }
}
