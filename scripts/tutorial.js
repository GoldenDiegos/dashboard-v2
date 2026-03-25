// tutorial.js – ORPEL Dashboard
// Guía de pasos y helpers de interfaz

const Tutorial = (function () {

  // ── Toast notifications ──────────────────────────────────────────────────
  function showToast(message, type = 'info', duration = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px;';
      document.body.appendChild(container);
    }

    const colors = { success: '#00D4AA', error: '#FF4D6A', warning: '#FFB830', info: '#0F6FFF' };
    const icons = { success: '✓', error: '✗', warning: '⚠', info: 'ℹ' };

    const toast = document.createElement('div');
    toast.style.cssText = `
      background: #0D1521;
      border: 1px solid ${colors[type]}44;
      border-left: 3px solid ${colors[type]};
      color: #F0F6FF;
      padding: 12px 18px;
      border-radius: 8px;
      font-size: 14px;
      max-width: 340px;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
      animation: slideIn 0.3s ease;
    `;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
      @keyframes fadeOut { from { opacity: 1; } to { opacity: 0; transform: translateY(8px); } }
    `;
    if (!document.getElementById('toast-styles')) {
      style.id = 'toast-styles';
      document.head.appendChild(style);
    }

    toast.innerHTML = `<span style="color:${colors[type]};font-weight:bold;font-size:16px;">${icons[type]}</span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // ── Confirmation modal ───────────────────────────────────────────────────
  function confirm(message, onConfirm, onCancel) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(8,12,20,0.85);z-index:10000;display:flex;align-items:center;justify-content:center;';

    overlay.innerHTML = `
      <div style="background:#0D1521;border:1px solid #1E3048;border-radius:12px;padding:32px;max-width:400px;width:90%;text-align:center;">
        <div style="font-size:32px;margin-bottom:16px;">⚠️</div>
        <p style="color:#F0F6FF;margin-bottom:24px;font-size:15px;line-height:1.5;">${message}</p>
        <div style="display:flex;gap:12px;justify-content:center;">
          <button id="modal-cancel" style="padding:10px 24px;border:1px solid #1E3048;background:transparent;color:#8BA5C0;border-radius:8px;cursor:pointer;font-size:14px;">Cancelar</button>
          <button id="modal-confirm" style="padding:10px 24px;border:none;background:#FF4D6A;color:white;border-radius:8px;cursor:pointer;font-size:14px;font-weight:600;">Confirmar</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    document.getElementById('modal-confirm').onclick = () => { overlay.remove(); if (onConfirm) onConfirm(); };
    document.getElementById('modal-cancel').onclick = () => { overlay.remove(); if (onCancel) onCancel(); };
    overlay.onclick = (e) => { if (e.target === overlay) { overlay.remove(); if (onCancel) onCancel(); } };
  }

  // ── Show inline errors ───────────────────────────────────────────────────
  function showErrors(containerId, errors) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = errors.map(e =>
      `<div style="color:#FF4D6A;font-size:13px;padding:6px 10px;background:#FF4D6A11;border-left:2px solid #FF4D6A;border-radius:4px;margin-bottom:4px;">⚠ ${e}</div>`
    ).join('');
  }

  function clearErrors(containerId) {
    const el = document.getElementById(containerId);
    if (el) el.innerHTML = '';
  }

  // ── Loading state ────────────────────────────────────────────────────────
  function setLoading(buttonId, loading, originalText) {
    const btn = document.getElementById(buttonId);
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? 'Procesando...' : originalText;
  }

  // ── Highlight active nav item ────────────────────────────────────────────
  function setActiveNav(page) {
    document.querySelectorAll('.nav-link').forEach(l => {
      l.classList.toggle('active', l.dataset.page === page);
    });
  }

  // ── Format number for display ────────────────────────────────────────────
  function formatNumber(n, decimals = 1) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return parseFloat(n).toFixed(decimals);
  }

  // ── Goal badge ────────────────────────────────────────────────────────────
  function goalBadge(met) {
    if (met === null) return '';
    return met
      ? '<span style="background:#00D4AA22;color:#00D4AA;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;">✓ META ALCANZADA</span>'
      : '<span style="background:#FF4D6A22;color:#FF4D6A;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;">✗ BAJO META</span>';
  }

  return { showToast, confirm, showErrors, clearErrors, setLoading, setActiveNav, formatNumber, goalBadge };
})();

window.Tutorial = Tutorial;
