// ============================================================================
// UNIFIED COMMAND CENTER SHELL, DOCK NAVIGATION, LIVE HUD & ⌘K COMMAND PALETTE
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
      title: 'ENGINEERING LABS (2026)',
      items: [
        { id: 'memory-tetris', badge: 'A', label: '256GB 메모리 테트리스', sub: '2026 MoE · KV · OOM', isLab: true },
        { id: 'prompt-xray', badge: 'B', label: '프롬프트 X-Ray 레이스', sub: 'Hit/Miss Waterfall', isLab: true },
        { id: 'roi-kepco', badge: 'C', label: 'ROI & 한전 누진세 랩', sub: 'BEP · 3-Tier KEPCO', isLab: true },
        { id: 'desk-thermal', badge: 'D', label: '책상 열역학 시뮬레이터', sub: '60fps Airflow CFD', isLab: true },
        { id: 'dday-builder', badge: 'E', label: 'D-Day 부트스트랩 빌더', sub: '4 Scripts + Checklist', isLab: true },
        { id: 'model-arsenal', badge: 'F', label: '2026 모델 아스널', sub: 'GLM-5.3 · DS-V4.1 · Qwen4', isLab: true },
        { id: 'vault-concurrency', badge: 'G', label: 'TB5 볼트 & 동시성 랩', sub: 'Cold Swap · 8-Agents', isLab: true },
        { id: 'model-showdown', badge: 'H', label: '성능 & 비교 아레나', sub: '6-Axis · Pareto · Engram', isLab: true },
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

  // Export live Markdown Cluster Briefing Snapshot
  function copyClusterSnapshot() {
    const s = App.state;
    const loadedNames = (s.activeModelIds || [])
      .map((id) => App.MODEL_CATALOG.find((m) => m.id === id))
      .filter(Boolean)
      .map((m) => `- ${m.name} (${m.gb}GB · \`${m.hfId}\`)`);

    const md = [
      '# Local AI Cluster Command Center — Configuration Snapshot',
      '',
      '## Hardware Baseline',
      `- **Node A (Heavy Inference)**: M5 Ultra (30c/64c · 256GB · 1,228 GB/s · CapEx ${App.fmtKRW(s.hardwareCostKRW)})`,
      '- **Node B (24/7 Gateway)**: M1 Mac mini (16GB · ~6W · LiteLLM + Open WebUI + Vector DB + Tailscale)',
      '- **Node C (Client Workstation)**: M4 MacBook (24GB · 120 GB/s · Offline Gemma-4-26B-A4B / Qwen3.5)',
      '',
      '## Active 256GB Memory Layout',
      `- **Total Used**: ${s.totalUsedGB} / 256 GB (KV ${s.kvCacheGB}GB @ ${s.contextK}K ${s.kvPrecision.toUpperCase()} · OS ${s.osReserveGB}GB)`,
      `- **Wired Limit**: \`sudo sysctl iogpu.wired_limit_mb=${s.wiredLimitGB * 1024}\` (${s.wiredLimitGB}GB)`,
      `- **Estimated Primary Decode**: ${s.estimatedTps} tok/s (${s.primaryModelName})`,
      ...loadedNames,
      '',
      '## Thermal & Airflow Profile',
      `- **M5U Power / SoC / Exhaust**: ${s.m5Watts}W · ${s.socTempC}°C SoC · ${s.exhaustTempC}°C Exhaust`,
      `- **Wall Clearance / Acoustics**: ${s.wallClearanceCm}cm · ${s.fanRpm} RPM · ${s.noiseDb} dBA (Risk: ${s.recircRisk})`,
    ].join('\n');

    App.copyText(md, '현재 클러스터 설정 스냅샷(Markdown)이 복사되었습니다!');
  }

  // Global Quick Command Palette (Cmd+K / Ctrl+K)
  function initCommandPalette() {
    const modal = document.getElementById('cmdk-modal');
    const input = document.getElementById('cmdk-input');
    const listEl = document.getElementById('cmdk-results');
    const backdrop = document.getElementById('cmdk-backdrop');
    if (!modal || !input || !listEl) return;

    let selectedIdx = 0;
    let currentEntries = [];

    function buildEntries(query) {
      const q = query.trim().toLowerCase();
      const entries = [];

      // 1. Modules
      ALL_ITEMS.forEach((m) => {
        entries.push({
          group: '모듈 이동',
          badge: m.badge,
          title: m.label,
          sub: m.sub,
          tone: m.isLab ? 'emerald' : 'cyan',
          run: () => App.navigateTo(m.id),
        });
      });

      // 2. 2026 Squad Presets
      (App.RECOMMENDED_SQUADS || []).forEach((sq) => {
        entries.push({
          group: '2026 추천 스쿼드 적재',
          badge: 'SQ',
          title: sq.name,
          sub: `${sq.badge} — ${sq.desc}`,
          tone: 'amber',
          run: () => App.emit('tetris:load-squad', { squadId: sq.id, navigate: true }),
        });
      });

      // 3. 2026 Models (add to Memory Tetris)
      (App.MODEL_CATALOG || []).forEach((m) => {
        entries.push({
          group: '2026 모델 테트리스 배치',
          badge: `${m.gb}G`,
          title: m.name,
          sub: `${m.vendor} · ${m.hfId}`,
          tone: 'cyan',
          run: () => App.emit('tetris:add-model', { modelId: m.id, navigate: true }),
        });
      });

      // 4. Utility Action
      entries.push({
        group: '빠른 실행',
        badge: 'MD',
        title: '현재 클러스터 설정 스냅샷 복사 (Markdown)',
        sub: '메모리 배치, sysctl, 열역학, 투자금 요약 리포트 클립보드 복사',
        tone: 'emerald',
        run: copyClusterSnapshot,
      });

      if (!q) return entries.slice(0, 14);
      return entries.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.sub.toLowerCase().includes(q) ||
          e.group.toLowerCase().includes(q) ||
          e.badge.toLowerCase().includes(q)
      );
    }

    function renderResults() {
      currentEntries = buildEntries(input.value);
      if (selectedIdx >= currentEntries.length) selectedIdx = 0;

      if (currentEntries.length === 0) {
        listEl.innerHTML = `<div class="py-8 text-center font-mono text-xs text-slate-500">일치하는 모듈이나 모델이 없습니다.</div>`;
        return;
      }

      listEl.innerHTML = currentEntries
        .map((e, i) => {
          const active = i === selectedIdx;
          return `
            <button data-cmdk-idx="${i}" class="cmdk-row w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition cursor-pointer ${
              active ? 'bg-cyan-500/20 border border-cyan-400/50' : 'border border-transparent hover:bg-white/[0.05]'
            }">
              <div class="flex items-center gap-3 min-w-0">
                <span class="font-mono text-[10px] font-bold px-2 py-1 rounded-lg bg-black/55 border border-white/10 text-cyan-300 shrink-0">${e.badge}</span>
                <div class="min-w-0">
                  <div class="text-xs font-bold text-white truncate">${e.title}</div>
                  <div class="font-mono text-[10px] text-slate-400 truncate">${e.sub}</div>
                </div>
              </div>
              <span class="font-mono text-[9.5px] text-slate-500 shrink-0 whitespace-nowrap">${e.group}</span>
            </button>
          `;
        })
        .join('');

      listEl.querySelectorAll('.cmdk-row').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.cmdkIdx);
          const target = currentEntries[idx];
          closePalette();
          if (target) target.run();
        });
      });
    }

    function openPalette() {
      modal.classList.remove('hidden');
      input.value = '';
      selectedIdx = 0;
      renderResults();
      setTimeout(() => input.focus(), 10);
    }

    function closePalette() {
      modal.classList.add('hidden');
    }

    input.addEventListener('input', () => {
      selectedIdx = 0;
      renderResults();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(1, currentEntries.length);
        renderResults();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + Math.max(1, currentEntries.length)) % Math.max(1, currentEntries.length);
        renderResults();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const target = currentEntries[selectedIdx];
        closePalette();
        if (target) target.run();
      } else if (e.key === 'Escape') {
        closePalette();
      }
    });

    backdrop.addEventListener('click', closePalette);
    document.getElementById('cmdk-open-btn')?.addEventListener('click', openPalette);
    document.getElementById('cmdk-close-btn')?.addEventListener('click', closePalette);

    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.classList.contains('hidden')) openPalette();
        else closePalette();
      } else if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closePalette();
      }
    });
  }

  function init() {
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

    const mobileNav = document.getElementById('mobile-dock-bar');
    mobileNav.innerHTML = ALL_ITEMS.map(
      (item) => `
        <button data-nav-id="${item.id}" class="dock-item ${item.isLab ? 'lab-item' : ''} !w-auto shrink-0 !py-1.5 !px-2.5">
          <span class="dock-badge !w-5 !h-5 !text-[9px]">${item.badge}</span>
          <span class="text-xs font-semibold whitespace-nowrap">${item.label}</span>
        </button>
      `
    ).join('');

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

    document.querySelectorAll('[data-nav-id]').forEach((btn) => {
      btn.addEventListener('click', () => App.navigateTo(btn.dataset.navId));
    });

    document.getElementById('hud-mem-pill')?.addEventListener('click', () => App.navigateTo('memory-tetris'));
    document.getElementById('hud-th-pill')?.addEventListener('click', () => App.navigateTo('desk-thermal'));
    document.getElementById('hud-capex-pill')?.addEventListener('click', () => App.navigateTo('roi-kepco'));
    document.getElementById('dock-export-btn')?.addEventListener('click', copyClusterSnapshot);

    initCommandPalette();

    App.on('hud:update', updateLiveHud);
    updateLiveHud();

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
