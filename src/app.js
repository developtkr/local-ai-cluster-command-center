// ============================================================================
// UNIFIED COMMAND CENTER SHELL, DOCK NAVIGATION & LIVE TELEMETRY HUD
// ============================================================================
(function (App) {
  const NAV_GROUPS = [
    {
      title: 'BASELINE ARCHITECTURE',
      items: [
        { id: 'wiring', badge: '01', label: '물리배선 상상도', sub: 'Iso · Rear · Thermal', isLab: false },
        { id: 'bom', badge: '02', label: '케이블 BOM 리스트', sub: 'Shopping & Specs', isLab: false },
        { id: 'topology', badge: '03', label: '3단 트래픽 시뮬레이터', sub: '5 Live Scenarios', isLab: false },
        { id: 'bandwidth', badge: '04', label: '대역폭 병목 레이스', sub: '1,228 vs 68 GB/s', isLab: false },
      ],
    },
    {
      title: 'ENGINEERING LABS (NEW)',
      items: [
        { id: 'memory-tetris', badge: 'A', label: '256GB 메모리 테트리스', sub: 'VRAM · KV · OOM', isLab: true },
        { id: 'prompt-xray', badge: 'B', label: '프롬프트 X-Ray 레이스', sub: 'Hit/Miss Waterfall', isLab: true },
        { id: 'roi-kepco', badge: 'C', label: 'ROI & 한전 누진세 랩', sub: 'BEP · 3-Tier KEPCO', isLab: true },
        { id: 'desk-thermal', badge: 'D', label: '책상 열역학 시뮬레이터', sub: '60fps Airflow CFD', isLab: true },
        { id: 'dday-builder', badge: 'E', label: 'D-Day 부트스트랩 빌더', sub: '4 Scripts + Checklist', isLab: true },
      ],
    },
  ];

  const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

  App.navigateTo = function (moduleId) {
    if (!App.modules[moduleId]) return;
    App.state.activeModule = moduleId;

    document.querySelectorAll('.module-pane').forEach((pane) => {
      pane.classList.toggle('active', pane.id === `pane-${moduleId}`);
    });
    document.querySelectorAll('[data-nav-id]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.navId === moduleId);
    });

    const item = ALL_ITEMS.find((x) => x.id === moduleId);
    const crumbEl = document.getElementById('hud-active-title');
    if (crumbEl && item) {
      crumbEl.textContent = `${item.badge} // ${item.label}`;
    }

    // Scroll main viewport smoothly to top when switching module
    window.scrollTo({ top: 0, behavior: 'instant' });
    App.emit('module:activated', moduleId);
  };

  function updateLiveHud() {
    const s = App.state;
    const memEl = document.getElementById('hud-mem-pill');
    const thEl = document.getElementById('hud-th-pill');
    const capEl = document.getElementById('hud-capex-pill');
    const dockMem = document.getElementById('dock-stat-mem');
    const dockTps = document.getElementById('dock-stat-tps');
    const dockPwr = document.getElementById('dock-stat-pwr');

    if (memEl) {
      const tone =
        s.memoryStatus === 'oom'
          ? 'border-red-400/60 bg-red-500/15 text-red-200'
          : s.memoryStatus === 'wired_warn'
          ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
          : 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200';
      memEl.className = `px-2.5 py-1 rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition cursor-pointer hover:brightness-125 ${tone}`;
      memEl.textContent = `VRAM ${s.totalUsedGB}/256G · ${s.estimatedTps} tok/s`;
    }
    if (thEl) {
      const warn = s.wallClearanceCm < 10 || s.recircRisk === 'CRITICAL';
      const tone = warn
        ? 'border-red-400/60 bg-red-500/15 text-red-200'
        : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200';
      thEl.className = `px-2.5 py-1 rounded-lg border font-mono text-[11px] font-semibold tabular-nums transition cursor-pointer hover:brightness-125 ${tone}`;
      thEl.textContent = `${s.m5Watts}W · ${s.socTempC}°C · ${s.wallClearanceCm}cm`;
    }
    if (capEl) {
      capEl.textContent = `CAPEX ${App.fmtKRW(s.hardwareCostKRW)}`;
    }
    if (dockMem) dockMem.textContent = `${s.totalUsedGB} / 256 GB`;
    if (dockTps) dockTps.textContent = `${s.estimatedTps} tok/s`;
    if (dockPwr) dockPwr.textContent = `${s.m5Watts}W · ${s.noiseDb} dBA`;
  }

  function init() {
    // Render Left Command Dock
    const dockNav = document.getElementById('dock-nav-groups');
    dockNav.innerHTML = NAV_GROUPS.map(
      (g) => `
        <div class="space-y-1">
          <div class="px-2.5 pb-1 font-mono text-[10px] font-bold tracking-wider text-slate-500 uppercase">${g.title}</div>
          ${g.items
            .map(
              (item) => `
                <button data-nav-id="${item.id}" class="dock-item ${item.isLab ? 'lab-item' : ''}">
                  <span class="dock-badge">${item.badge}</span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[12.5px] font-semibold leading-tight truncate">${item.label}</span>
                    <span class="block font-mono text-[9.5px] text-slate-500 truncate mt-0.5">${item.sub}</span>
                  </span>
                </button>
              `
            )
            .join('')}
        </div>
      `
    ).join('');

    // Render Compact Horizontal Dock for < lg screens
    const mobileNav = document.getElementById('mobile-dock-bar');
    mobileNav.innerHTML = ALL_ITEMS.map(
      (item) => `
        <button data-nav-id="${item.id}" class="dock-item ${item.isLab ? 'lab-item' : ''} !w-auto shrink-0 !py-1.5 !px-2.5">
          <span class="dock-badge !w-5 !h-5 !text-[9px]">${item.badge}</span>
          <span class="text-xs font-semibold whitespace-nowrap">${item.label}</span>
        </button>
      `
    ).join('');

    // Mount all 9 module panes
    const host = document.getElementById('module-host');
    host.innerHTML = ALL_ITEMS.map(
      (item) => `<section id="pane-${item.id}" class="module-pane" data-module="${item.id}"></section>`
    ).join('');

    ALL_ITEMS.forEach((item) => {
      const pane = document.getElementById(`pane-${item.id}`);
      if (App.modules[item.id] && pane) {
        App.modules[item.id].render(pane);
      }
    });

    // Bind Navigation clicks
    document.querySelectorAll('[data-nav-id]').forEach((btn) => {
      btn.addEventListener('click', () => App.navigateTo(btn.dataset.navId));
    });

    // HUD Quick Jumps
    document.getElementById('hud-mem-pill')?.addEventListener('click', () => App.navigateTo('memory-tetris'));
    document.getElementById('hud-th-pill')?.addEventListener('click', () => App.navigateTo('desk-thermal'));
    document.getElementById('hud-capex-pill')?.addEventListener('click', () => App.navigateTo('roi-kepco'));

    // Subscribe to Live HUD updates
    App.on('hud:update', updateLiveHud);
    updateLiveHud();

    // Support URL hash deep linking or default to 'wiring'
    const initialHash = window.location.hash.replace('#', '');
    const validInitial = ALL_ITEMS.some((x) => x.id === initialHash) ? initialHash : 'wiring';
    App.navigateTo(validInitial);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.ClusterApp);
