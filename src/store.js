// ============================================================================
// SHARED CLUSTER COMMAND CENTER STORE & UTILITIES
// ============================================================================
window.ClusterApp = window.ClusterApp || {};

(function (App) {
  const listeners = new Map();

  // Shared cross-module telemetry & configuration state
  const state = {
    activeModule: 'wiring',
    hardwareCostKRW: 14919000,

    // Synced from Module A (Memory Tetris)
    wiredLimitGB: 224,
    osReserveGB: 18,
    totalUsedGB: 192,
    kvCacheGB: 6,
    estimatedTps: 121.8,
    memoryStatus: 'safe', // 'safe' | 'wired_warn' | 'oom'
    primaryModelName: 'Qwen3.8-Flash-Next (177B-A6B · oQ5e/Q6)',
    primaryModelHfId: 'mlx-community/Qwen3.8-Flash-Next-6bit',
    activeModelIds: ['qwen38-flash-next', 'qwen4-35b-a3b', 'qwen-image-21', 'qwen3-rag-stack'],
    hasSubImageModel: true,
    contextK: 32,
    kvPrecision: 'q8',

    // Synced between Module 01 (Wiring Thermal) & Module D (Desk Thermal)
    m5LoadPct: 35,
    m5Watts: 178,
    wallClearanceCm: 18,
    ambientTempC: 23,
    socTempC: 54,
    exhaustTempC: 42,
    fanRpm: 1520,
    noiseDb: 21,
    recircRisk: 'LOW',
  };

  App.state = state;

  App.on = function (event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return () => listeners.get(event).delete(fn);
  };

  App.emit = function (event, payload) {
    if (!listeners.has(event)) return;
    listeners.get(event).forEach((fn) => {
      try {
        fn(payload, state);
      } catch (err) {
        console.error('[ClusterApp Event Error]', event, err);
      }
    });
  };

  App.updateState = function (patch, sourceEvent = 'state:change') {
    Object.assign(state, patch);
    App.emit(sourceEvent, patch);
    App.emit('hud:update', state);
  };

  // Toast Notification
  let toastTimer = null;
  App.showToast = function (msg, tone = 'cyan') {
    const el = document.getElementById('toast');
    const msgEl = document.getElementById('toast-msg');
    const dotEl = document.getElementById('toast-dot');
    if (!el || !msgEl) return;
    msgEl.textContent = msg;
    const dotColors = {
      cyan: 'bg-cyan-400',
      emerald: 'bg-emerald-400',
      amber: 'bg-amber-400',
      coral: 'bg-red-400',
    };
    if (dotEl) {
      dotEl.className = `w-2 h-2 rounded-full animate-pulse ${dotColors[tone] || dotColors.cyan}`;
    }
    el.classList.remove('translate-y-16', 'opacity-0');
    el.classList.add('translate-y-0', 'opacity-100');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.add('translate-y-16', 'opacity-0');
      el.classList.remove('translate-y-0', 'opacity-100');
    }, 2400);
  };

  // Clipboard Copy
  App.copyText = function (text, successMsg = '클립보드에 복사되었습니다!') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => App.showToast(successMsg, 'emerald'),
        () => fallbackCopy(text, successMsg)
      );
    } else {
      fallbackCopy(text, successMsg);
    }
  };

  function fallbackCopy(text, successMsg) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      App.showToast(successMsg, 'emerald');
    } catch (e) {
      App.showToast('복사에 실패했습니다.', 'coral');
    }
  }

  // Download generated script/yaml file
  App.downloadFile = function (filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    App.showToast(`${filename} 다운로드를 시작했습니다.`, 'cyan');
  };

  // Format KRW
  App.fmtKRW = function (n) {
    const sign = n < 0 ? '-' : '';
    return `${sign}₩${Math.round(Math.abs(n)).toLocaleString('ko-KR')}`;
  };

  App.fmtMan = function (n) {
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n);
    if (abs >= 100000000) return `${sign}${(abs / 100000000).toFixed(2)}억원`;
    if (abs >= 10000) return `${sign}${Math.round(abs / 10000).toLocaleString('ko-KR')}만원`;
    return App.fmtKRW(n);
  };

  // Safe localStorage wrapper
  App.storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch (e) {}
    },
  };

  App.modules = {};
})(window.ClusterApp);
