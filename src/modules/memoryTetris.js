// ============================================================================
// MODULE A: 256GB UNIFIED MEMORY 'TETRIS' SIMULATOR (Upgrades Baseline Mem Lab)
// ============================================================================
(function (App) {
  const TOTAL_GB = 256;
  const BANDWIDTH_GBS = 1228;
  const CONTEXT_STEPS = [4, 16, 32, 64, 128];
  const KV_PREC = {
    fp16: { label: 'FP16', mult: 1.0, badge: '정밀도 최고 · 대용량' },
    q8: { label: 'Q8', mult: 0.52, badge: '품질 무손실 · 48% 절감' },
    q4: { label: 'Q4', mult: 0.28, badge: '초장문 특화 · 72% 절감' },
  };

  const defaultCatalog = [
    {
      id: 'deepseek-r1',
      name: 'DeepSeek-V3/R1급 MoE (Q4)',
      short: 'DeepSeek MoE',
      hfId: 'mlx-community/DeepSeek-R1-0528-3bit',
      gb: 168,
      activeGb: 22,
      kvPer1kFp16: 0.24,
      type: 'llm',
      color: '#00e5ff',
      desc: '671B MoE (활성 ~37B) · 최강 추론 플래그십',
    },
    {
      id: 'qwen3-235b',
      name: 'Qwen3-235B-A22B (MoE Q4)',
      short: 'Qwen3-235B',
      hfId: 'mlx-community/Qwen3-235B-A22B-4bit',
      gb: 132,
      activeGb: 14,
      kvPer1kFp16: 0.22,
      type: 'llm',
      color: '#22d3ee',
      desc: '235B MoE (활성 22B) · 코딩·에이전트 스위트스팟',
    },
    {
      id: 'dense-70b-q4',
      name: 'Dense 70B (Q4_K_M / MLX-4bit)',
      short: '70B Q4',
      hfId: 'mlx-community/Llama-3.3-70B-Instruct-4bit',
      gb: 42,
      activeGb: 42,
      kvPer1kFp16: 0.32,
      type: 'llm',
      color: '#38bdf8',
      desc: '고속 Dense 70B · 낮은 메모리 점유',
    },
    {
      id: 'dense-70b-q8',
      name: 'Dense 70B (Q8 High-Bit)',
      short: '70B Q8',
      hfId: 'mlx-community/Llama-3.3-70B-Instruct-8bit',
      gb: 76,
      activeGb: 76,
      kvPer1kFp16: 0.32,
      type: 'llm',
      color: '#60a5fa',
      desc: '무손실급 8-bit Dense 70B · 정밀 문장 생성',
    },
    {
      id: 'vlm-72b',
      name: 'Qwen2.5-VL 72B (VLM Q4)',
      short: 'VLM 72B',
      hfId: 'mlx-community/Qwen2.5-VL-72B-Instruct-4bit',
      gb: 46,
      activeGb: 46,
      kvPer1kFp16: 0.34,
      type: 'vlm',
      color: '#818cf8',
      desc: '비전-언어 멀티모달 · UI/문서/차트 분석',
    },
    {
      id: 'flux-controlnet',
      name: 'Flux.1 Dev + ControlNet',
      short: 'Flux+CN',
      hfId: 'ComfyUI/flux1-dev',
      gb: 24,
      activeGb: 0,
      kvPer1kFp16: 0,
      type: 'image',
      color: '#b388ff',
      desc: '서브 이미지 생성 상주 파이프라인 (ComfyUI MPS)',
    },
    {
      id: 'sdxl-turbo',
      name: 'SDXL + IP-Adapter + LoRA',
      short: 'SDXL Pipe',
      hfId: 'ComfyUI/sdxl-base',
      gb: 16,
      activeGb: 0,
      kvPer1kFp16: 0,
      type: 'image',
      color: '#c084fc',
      desc: '초고속 서브 이미지 생성 (경량 상주)',
    },
    {
      id: 'embed-rerank',
      name: 'BGE-M3 Embed + Reranker',
      short: 'Embed/Rerank',
      hfId: 'BAAI/bge-m3',
      gb: 4,
      activeGb: 0,
      kvPer1kFp16: 0,
      type: 'util',
      color: '#10f5a0',
      desc: '로컬 RAG 임베딩 & 리랭킹 상시 서비스',
    },
  ];

  App.modules['memory-tetris'] = {
    render(container) {
      let catalog = [...defaultCatalog];
      let activeIds = ['qwen3-235b', 'flux-controlnet', 'embed-rerank'];
      let wiredLimitGB = App.state.wiredLimitGB || 224;
      let osReserveGB = App.state.osReserveGB || 18;
      let contextIdx = 2; // 32K
      let kvPrec = 'q8';

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header & Presets -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE A // 256GB Unified Memory Tetris Lab</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">256GB 통합 메모리 '테트리스' 시뮬레이터</h2>
              <p class="text-sm text-slate-400 mt-1">1셀 = 1GB 정밀 매트릭스 위에 모델을 배치(클릭 또는 드래그)하고 컨텍스트·KV 정밀도·<code class="text-amber-300">wired_limit</code> 한계선을 실시간 테스트하세요.</p>
            </div>

            <div class="flex flex-wrap gap-2">
              <button data-mt-preset="coding-flux" class="mt-preset-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-cyan-500/20 border-cyan-400/50 text-cyan-200 hover:bg-cyan-500/30 transition cursor-pointer">
                ⚡ 코딩 에이전트 + 서브 Flux
              </button>
              <button data-mt-preset="moe-max" class="mt-preset-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">
                🧠 초대형 MoE 풀파워
              </button>
              <button data-mt-preset="multi-vlm" class="mt-preset-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">
                👁️ 멀티 에이전트 + VLM
              </button>
              <button data-mt-preset="oom-stress" class="mt-preset-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-red-500/15 border-red-400/40 text-red-300 hover:bg-red-500/25 transition cursor-pointer">
                💥 OOM 스트레스 (128K)
              </button>
            </div>
          </div>

          <!-- Top Live Telemetry KPIs -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div class="glass-card rounded-2xl p-4">
              <div class="font-mono text-[10px] text-slate-400 uppercase">FREE VRAM (WIRED HEADROOM)</div>
              <div id="mt-kpi-free" class="font-mono text-2xl font-bold text-emerald-300 mt-1 tabular-nums">56 GB</div>
              <div id="mt-kpi-used-sub" class="font-mono text-[11px] text-slate-400 mt-0.5 tabular-nums">AI 168 GB / Wired 224 GB</div>
            </div>
            <div class="glass-card rounded-2xl p-4">
              <div class="font-mono text-[10px] text-slate-400 uppercase">ESTIMATED DECODE SPEED</div>
              <div id="mt-kpi-tps" class="font-mono text-2xl font-bold text-cyan-300 mt-1 tabular-nums">56.4 tok/s</div>
              <div id="mt-kpi-tps-formula" class="font-mono text-[10px] text-slate-400 mt-0.5 truncate tabular-nums">1228 GB/s ÷ 17.0GB × 0.78</div>
            </div>
            <div class="glass-card rounded-2xl p-4">
              <div class="font-mono text-[10px] text-slate-400 uppercase">DYNAMIC KV CACHE FOOTPRINT</div>
              <div id="mt-kpi-kv" class="font-mono text-2xl font-bold text-sky-300 mt-1 tabular-nums">8 GB</div>
              <div id="mt-kpi-kv-sub" class="font-mono text-[11px] text-slate-400 mt-0.5 tabular-nums">32K Context · Q8 Precision</div>
            </div>
            <div id="mt-status-card" class="glass-card rounded-2xl p-4 border-emerald-500/35 bg-emerald-500/10">
              <div class="font-mono text-[10px] text-emerald-300 uppercase font-bold">RESIDENCY STATUS</div>
              <div id="mt-status-badge" class="text-base font-bold text-emerald-200 mt-1">✅ 동시 상주 쾌적</div>
              <div id="mt-status-sub" class="text-[11px] text-emerald-200/80 mt-0.5">Zero Swap · Metal Wired 안정</div>
            </div>
          </div>

          <!-- OOM / Wired Warning Banner -->
          <div id="mt-alert-banner" class="hidden rounded-2xl border px-4 py-3 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <span id="mt-alert-icon" class="text-xl">🚨</span>
              <div>
                <div id="mt-alert-title" class="text-sm font-bold text-red-200"></div>
                <div id="mt-alert-desc" class="text-xs text-red-200/80"></div>
              </div>
            </div>
            <button id="mt-auto-fix-btn" class="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 font-mono text-xs font-bold text-white shrink-0 cursor-pointer">
              🔧 자동 최적화 (Q4 KV + Limit↑)
            </button>
          </div>

          <!-- Main 12-Col Workspace: Left Tetris Grid, Right Palette & Controls -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <!-- Left 7 Cols: 256GB Interactive Matrix + Stacked Bar -->
            <div class="xl:col-span-7 glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-mono text-[11px] text-cyan-300 font-bold uppercase">256GB UNIFIED MEMORY MATRIX (1 CELL = 1 GB · 16GB/ROW)</div>
                  <div class="text-xs text-slate-400">우측 모델 카드를 여기로 드래그하거나 클릭해서 배치 · 노란 점선 핸들을 위아래로 드래그해 한계선 조절</div>
                </div>
                <span id="mt-hover-readout" class="font-mono text-[11px] text-slate-300 bg-black/50 border border-white/10 px-2.5 py-1 rounded-lg tabular-nums">셀에 마우스를 올려 검사</span>
              </div>

              <!-- Grid + Scale Axis Wrapper -->
              <div id="mt-dropzone" class="relative rounded-2xl bg-[#05080f] border border-white/10 p-3 sm:p-4 transition-colors">
                <div class="flex gap-2.5 items-stretch">
                  <!-- Y-Axis GB Markers -->
                  <div class="flex flex-col justify-between font-mono text-[10px] text-slate-500 text-right pr-1 select-none tabular-nums w-9 shrink-0">
                    <span>256G</span>
                    <span>192G</span>
                    <span>128G</span>
                    <span>64G</span>
                    <span>0G</span>
                  </div>

                  <!-- 16x16 Interactive Tetris Grid + Wired Limit Line -->
                  <div class="relative flex-1" id="mt-grid-wrap">
                    <div id="mt-grid" class="tetris-grid"></div>
                    <!-- Wired Limit Draggable Line -->
                    <div id="mt-wired-line" class="wired-limit-line" style="bottom: 87.5%;">
                      <div id="mt-wired-handle" class="wired-limit-handle" title="위아래로 드래그하여 iogpu.wired_limit_mb 조절">
                        ⇅ wired_limit: <span id="mt-wired-line-val">224GB (87.5%)</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Overflow SWAP Strip (only visible when > 256GB) -->
                <div id="mt-overflow-strip" class="hidden mt-3 rounded-xl bg-red-500/15 border border-red-500/50 p-2.5 flex items-center justify-between">
                  <span class="font-mono text-xs font-bold text-red-300">🚨 SSD SWAP OVERFLOW (256GB 초과분)</span>
                  <span id="mt-overflow-gb" class="font-mono text-xs font-bold text-red-200 tabular-nums">+0 GB</span>
                </div>

                <!-- Legend -->
                <div id="mt-legend" class="flex flex-wrap gap-2 mt-4 pt-3 border-t border-white/10 font-mono text-[11px]"></div>
              </div>

              <!-- Baseline-Compatible Stacked Bar + Copyable sysctl Command -->
              <div class="rounded-2xl bg-black/45 border border-white/10 p-4 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span id="mt-bar-summary" class="text-emerald-300 font-bold tabular-nums">총 점유: 186 / 256 GB</span>
                  <div class="flex items-center gap-2">
                    <code id="mt-sysctl-cmd" class="text-amber-300 bg-amber-500/10 border border-amber-400/25 px-2.5 py-1 rounded-lg text-[11px]">sudo sysctl iogpu.wired_limit_mb=229376</code>
                    <button id="mt-copy-sysctl" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-cyan-500/25 border border-white/15 text-[11px] text-white cursor-pointer transition">복사</button>
                  </div>
                </div>
                <div id="mt-stacked-bar" class="h-8 w-full rounded-xl bg-slate-900 border border-white/10 overflow-hidden flex p-1 gap-1"></div>
              </div>
            </div>

            <!-- Right 5 Cols: Dynamic Sliders + Model Palette + Custom Adder -->
            <div class="xl:col-span-5 space-y-4">
              <!-- Dynamic Runtime Controls -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
                <div class="font-mono text-[11px] text-amber-300 font-bold uppercase">DYNAMIC RUNTIME PARAMETERS</div>

                <!-- Context Length -->
                <div class="space-y-2">
                  <div class="flex justify-between items-center text-xs">
                    <span class="text-slate-300 font-semibold">컨텍스트 길이 (Context Window)</span>
                    <span id="mt-ctx-val" class="font-mono font-bold text-cyan-300 tabular-nums">32K tokens</span>
                  </div>
                  <input id="mt-ctx-slider" type="range" min="0" max="4" step="1" value="2" class="w-full" />
                  <div class="flex justify-between font-mono text-[10px] text-slate-500">
                    <span>4K</span><span>16K</span><span>32K</span><span>64K</span><span>128K</span>
                  </div>
                </div>

                <!-- KV Cache Precision Toggle -->
                <div class="space-y-2">
                  <div class="flex justify-between items-center text-xs">
                    <span class="text-slate-300 font-semibold">KV Cache 양자화 정밀도</span>
                    <span id="mt-kv-note" class="font-mono text-[10px] text-sky-300">품질 무손실 · 48% 절감</span>
                  </div>
                  <div class="grid grid-cols-3 gap-2">
                    <button data-kv="fp16" class="mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer">FP16 (1.0×)</button>
                    <button data-kv="q8" class="mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-sky-500/20 border-sky-400/60 text-sky-200 transition cursor-pointer">Q8 (0.52×)</button>
                    <button data-kv="q4" class="mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer">Q4 (0.28×)</button>
                  </div>
                </div>

                <!-- Wired Limit & OS Reserve Sliders -->
                <div class="space-y-3 pt-2 border-t border-white/10">
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center gap-2 font-mono text-[11px]">
                      <span class="text-amber-300 whitespace-nowrap">iogpu.wired_limit_mb</span>
                      <span id="mt-wired-val" class="font-bold text-white tabular-nums whitespace-nowrap">224GB (87.5%)</span>
                    </div>
                    <input id="mt-wired-slider" type="range" min="192" max="238" step="2" value="${wiredLimitGB}" class="w-full range-amber" />
                  </div>
                  <div class="space-y-1.5">
                    <div class="flex justify-between items-center gap-2 font-mono text-[11px]">
                      <span class="text-slate-300 whitespace-nowrap">macOS 기본 점유</span>
                      <span id="mt-os-val" class="font-bold text-white tabular-nums whitespace-nowrap">${osReserveGB} GB</span>
                    </div>
                    <input id="mt-os-slider" type="range" min="12" max="32" step="2" value="${osReserveGB}" class="w-full" />
                  </div>
                </div>
              </div>

              <!-- Model Block Palette -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
                <div class="flex items-center justify-between">
                  <div class="font-mono text-[11px] text-cyan-300 font-bold uppercase">MODEL BLOCK PALETTE (클릭/드래그 배치)</div>
                  <button id="mt-clear-btn" class="font-mono text-[10px] text-slate-400 hover:text-red-300 transition cursor-pointer">모두 비우기</button>
                </div>
                <div id="mt-palette" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>

                <!-- Add Custom Model Block -->
                <div class="pt-3 border-t border-white/10 space-y-2.5">
                  <div class="font-mono text-[10px] text-emerald-300 font-bold uppercase">+ 커스텀 모델 블록 추가</div>
                  <div class="grid grid-cols-12 gap-2">
                    <input id="mt-custom-name" type="text" placeholder="모델명 (예: Llama-4-Scout)" class="col-span-6 px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white placeholder-slate-500 focus:border-cyan-400 outline-none" />
                    <input id="mt-custom-gb" type="number" min="2" max="220" value="32" title="총 가중치 GB" class="col-span-2 px-2 py-1.5 rounded-lg bg-black/50 border border-white/15 font-mono text-xs text-white text-center outline-none" />
                    <select id="mt-custom-type" class="col-span-2 px-1.5 py-1.5 rounded-lg bg-black/50 border border-white/15 font-mono text-[11px] text-slate-200 outline-none">
                      <option value="llm">LLM</option>
                      <option value="image">IMG</option>
                      <option value="util">UTIL</option>
                    </select>
                    <button id="mt-custom-add" class="col-span-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 font-mono text-xs font-bold text-emerald-200 transition cursor-pointer">추가</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      const gridEl = container.querySelector('#mt-grid');
      const gridWrap = container.querySelector('#mt-grid-wrap');
      const wiredLineEl = container.querySelector('#mt-wired-line');
      const wiredHandle = container.querySelector('#mt-wired-handle');
      const dropzone = container.querySelector('#mt-dropzone');

      // Pre-build 256 grid cells (index 0 = top-left cell #255, index 255 = bottom-right cell #0 so blocks stack bottom-up)
      const cellEls = [];
      for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 16; c++) {
          const gbIdx = (15 - r) * 16 + c; // 0 at bottom-left, 255 at top-right
          const cell = document.createElement('div');
          cell.className = 'tetris-cell';
          cell.dataset.gb = gbIdx;
          cell.addEventListener('mouseenter', () => {
            const owner = cell.dataset.owner || '여유 통합 메모리 (Free)';
            container.querySelector('#mt-hover-readout').textContent = `GB #${gbIdx + 1} · ${owner}`;
          });
          gridEl.appendChild(cell);
          cellEls[gbIdx] = cell;
        }
      }

      function computeAndRender() {
        const ctxK = CONTEXT_STEPS[contextIdx];
        const kvInfo = KV_PREC[kvPrec];
        const activeModels = activeIds.map((id) => catalog.find((m) => m.id === id)).filter(Boolean);

        // Calculate weights and dynamic KV cache across loaded LLM/VLM models
        let modelGB = 0;
        let kvGBFloat = 0;
        let primaryLlm = null;

        activeModels.forEach((m) => {
          modelGB += m.gb;
          if (m.kvPer1kFp16 > 0) {
            kvGBFloat += m.kvPer1kFp16 * ctxK * kvInfo.mult;
            if (!primaryLlm || m.gb > primaryLlm.gb) primaryLlm = m;
          }
        });

        const kvGB = activeModels.some((m) => m.kvPer1kFp16 > 0) ? Math.max(1, Math.round(kvGBFloat)) : 0;
        const totalAiGB = modelGB + kvGB;
        const totalSystemGB = totalAiGB + osReserveGB;
        const freeWiredGB = wiredLimitGB - totalAiGB;
        const overflowGB = Math.max(0, totalSystemGB - TOTAL_GB);

        // Determine status
        let status = 'safe';
        if (totalSystemGB > TOTAL_GB) status = 'oom';
        else if (totalAiGB > wiredLimitGB) status = 'wired_warn';

        // Estimate tok/s based on M5 Ultra 1,228 GB/s bandwidth
        let estTps = 0;
        let formulaText = 'LLM 모델 미탑재';
        if (primaryLlm) {
          const activeReadGB = Math.max(2, primaryLlm.activeGb + kvGB * 0.35);
          const eff = ctxK >= 64 ? 0.72 : 0.78;
          let rawTps = (BANDWIDTH_GBS / activeReadGB) * eff;
          if (status === 'wired_warn') rawTps *= 0.54;
          if (status === 'oom') rawTps *= 0.11;
          estTps = Math.max(0.8, Math.min(185, rawTps));
          formulaText = `${BANDWIDTH_GBS} GB/s ÷ ${activeReadGB.toFixed(1)}GB × ${eff}${status === 'wired_warn' ? ' × 0.54(Paging)' : status === 'oom' ? ' × 0.11(SWAP!)' : ''}`;
        }

        // Paint 256 cells
        // Bottom-up: [0 .. totalAiGB) = AI models + KV Cache
        // Top-down: [256 - osReserveGB .. 256) = macOS Reserve
        const cellMeta = new Array(TOTAL_GB).fill(null);

        // First mark OS Reserve from top (255 downward)
        for (let i = TOTAL_GB - osReserveGB; i < TOTAL_GB; i++) {
          if (i >= 0 && i < TOTAL_GB) {
            cellMeta[i] = { owner: `macOS 시스템 기본 점유 (${osReserveGB}GB)`, kind: 'os' };
          }
        }

        // Stack AI models bottom-up
        let cursor = 0;
        activeModels.forEach((m) => {
          for (let k = 0; k < m.gb; k++) {
            if (cursor < TOTAL_GB) {
              const collidingOs = cellMeta[cursor] && cellMeta[cursor].kind === 'os';
              const overWired = cursor >= wiredLimitGB;
              cellMeta[cursor] = {
                owner: `${m.name} (${m.gb}GB)${collidingOs ? ' [⚠️ OOM 충돌]' : overWired ? ' [⚠️ Wired 초과]' : ''}`,
                kind: collidingOs ? 'oom' : overWired ? 'warn' : 'model',
                color: m.color,
              };
            }
            cursor++;
          }
        });

        // Stack KV Cache on top of model weights
        for (let k = 0; k < kvGB; k++) {
          if (cursor < TOTAL_GB) {
            const collidingOs = cellMeta[cursor] && cellMeta[cursor].kind === 'os';
            const overWired = cursor >= wiredLimitGB;
            cellMeta[cursor] = {
              owner: `KV Cache ${ctxK}K ${kvInfo.label} (${kvGB}GB)${collidingOs ? ' [⚠️ OOM 충돌]' : overWired ? ' [⚠️ Wired 초과]' : ''}`,
              kind: collidingOs ? 'oom' : overWired ? 'warn-kv' : 'kv',
              color: '#0ea5e9',
            };
          }
          cursor++;
        }

        for (let i = 0; i < TOTAL_GB; i++) {
          const el = cellEls[i];
          const meta = cellMeta[i];
          el.className = 'tetris-cell';
          el.style.backgroundColor = '';
          el.style.borderColor = '';
          if (!meta) {
            el.dataset.owner = i >= wiredLimitGB ? 'Wired Limit 상단 여유 (OS 풀)' : '여유 GPU 통합 메모리';
          } else if (meta.kind === 'os') {
            el.classList.add('os-reserve');
            el.dataset.owner = meta.owner;
          } else if (meta.kind === 'oom') {
            el.classList.add('oom-cell');
            el.style.backgroundColor = '#ff3b45';
            el.style.borderColor = '#fecaca';
            el.dataset.owner = meta.owner;
          } else if (meta.kind === 'warn' || meta.kind === 'warn-kv') {
            if (meta.kind === 'warn-kv') el.classList.add('kv-cell');
            el.style.backgroundColor = '#f59e0b';
            el.style.borderColor = '#fde68a';
            el.dataset.owner = meta.owner;
          } else if (meta.kind === 'kv') {
            el.classList.add('kv-cell');
            el.style.backgroundColor = '#0284c7';
            el.style.borderColor = '#38bdf8';
            el.dataset.owner = meta.owner;
          } else {
            el.style.backgroundColor = meta.color;
            el.style.borderColor = 'rgba(255,255,255,0.22)';
            el.dataset.owner = meta.owner;
          }
        }

        // Update Wired Limit line position
        const wiredPct = (wiredLimitGB / TOTAL_GB) * 100;
        wiredLineEl.style.bottom = `${wiredPct}%`;
        container.querySelector('#mt-wired-line-val').textContent = `${wiredLimitGB}GB (${wiredPct.toFixed(1)}%)`;
        container.querySelector('#mt-wired-val').textContent = `${wiredLimitGB}GB (${wiredPct.toFixed(1)}%)`;
        container.querySelector('#mt-os-val').textContent = `${osReserveGB} GB`;
        container.querySelector('#mt-ctx-val').textContent = `${ctxK}K tokens`;
        container.querySelector('#mt-kv-note').textContent = kvInfo.badge;

        // Update KPIs
        const freeEl = container.querySelector('#mt-kpi-free');
        freeEl.textContent = freeWiredGB >= 0 ? `${freeWiredGB} GB` : `${freeWiredGB} GB`;
        freeEl.className = `font-mono text-2xl font-bold mt-1 tabular-nums ${
          status === 'oom' ? 'text-red-400' : status === 'wired_warn' ? 'text-amber-300' : 'text-emerald-300'
        }`;
        container.querySelector('#mt-kpi-used-sub').textContent = `AI ${totalAiGB} GB / Wired ${wiredLimitGB} GB (OS ${osReserveGB}G)`;

        const tpsEl = container.querySelector('#mt-kpi-tps');
        tpsEl.textContent = primaryLlm ? `${estTps.toFixed(1)} tok/s` : '—';
        tpsEl.className = `font-mono text-2xl font-bold mt-1 tabular-nums ${
          status === 'oom' ? 'text-red-400' : status === 'wired_warn' ? 'text-amber-300' : 'text-cyan-300'
        }`;
        container.querySelector('#mt-kpi-tps-formula').textContent = formulaText;

        container.querySelector('#mt-kpi-kv').textContent = `${kvGB} GB`;
        container.querySelector('#mt-kpi-kv-sub').textContent = `${ctxK}K Context · ${kvInfo.label} Precision`;

        // Status Card & Alert Banner
        const statusCard = container.querySelector('#mt-status-card');
        const statusBadge = container.querySelector('#mt-status-badge');
        const statusSub = container.querySelector('#mt-status-sub');
        const alertBanner = container.querySelector('#mt-alert-banner');
        const overflowStrip = container.querySelector('#mt-overflow-strip');

        if (status === 'oom') {
          statusCard.className = 'glass-card rounded-2xl p-4 oom-flash';
          statusBadge.textContent = '🚨 OOM / SSD SWAP 위험';
          statusBadge.className = 'text-base font-bold text-red-300 mt-1';
          statusSub.textContent = `물리 256GB 초과 (+${overflowGB}GB) · 속도 89% 급락`;
          statusSub.className = 'text-[11px] text-red-200 mt-0.5';

          alertBanner.className = 'rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 oom-flash';
          container.querySelector('#mt-alert-icon').textContent = '🚨';
          container.querySelector('#mt-alert-title').textContent = `CRITICAL: 256GB 통합 메모리 한계 초과 (+${overflowGB}GB SSD Swap 발생)`;
          container.querySelector('#mt-alert-desc').textContent = 'macOS 커널과 AI 가중치가 충돌해 NVMe 스왑이 발생하며 tok/s가 1/9 수준으로 붕괴합니다. 모델을 제거하거나 KV 정밀도를 Q4로 낮추세요.';
          overflowStrip.classList.remove('hidden');
          container.querySelector('#mt-overflow-gb').textContent = `+${overflowGB} GB SWAP`;
        } else if (status === 'wired_warn') {
          statusCard.className = 'glass-card rounded-2xl p-4 border-amber-400/50 bg-amber-500/10';
          statusBadge.textContent = '⚠️ Wired Limit 초과';
          statusBadge.className = 'text-base font-bold text-amber-200 mt-1';
          statusSub.textContent = `Metal GPU 한계(+${totalAiGB - wiredLimitGB}GB) 초과 · 페이징 지연`;
          statusSub.className = 'text-[11px] text-amber-200/80 mt-0.5';

          alertBanner.className = 'rounded-2xl border border-amber-400/50 bg-amber-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3';
          container.querySelector('#mt-alert-icon').textContent = '⚠️';
          container.querySelector('#mt-alert-title').textContent = `WARNING: iogpu.wired_limit_mb (${wiredLimitGB}GB) 초과 — Metal 페이징 경고`;
          container.querySelector('#mt-alert-desc').textContent = `물리 RAM 여유는 있지만 GPU 상주 한계선을 넘었습니다. wired_limit_mb를 ${Math.min(238, totalAiGB + 4)}GB 이상으로 상향하거나 KV Cache를 압축하세요.`;
          overflowStrip.classList.add('hidden');
        } else {
          statusCard.className = 'glass-card rounded-2xl p-4 border-emerald-500/35 bg-emerald-500/10';
          statusBadge.textContent = '✅ 동시 상주 쾌적';
          statusBadge.className = 'text-base font-bold text-emerald-200 mt-1';
          statusSub.textContent = `Zero Swap · Wired 여유 ${freeWiredGB}GB`;
          statusSub.className = 'text-[11px] text-emerald-200/80 mt-0.5';
          alertBanner.className = 'hidden';
          overflowStrip.classList.add('hidden');
        }

        // Legend
        const legendItems = [
          ...activeModels.map((m) => `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/5 border border-white/10"><span class="w-2.5 h-2.5 rounded-sm" style="background:${m.color}"></span>${m.short} ${m.gb}G</span>`),
          kvGB > 0 ? `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/30 text-sky-200"><span class="w-2.5 h-2.5 rounded-sm bg-sky-500"></span>KV ${kvGB}G</span>` : '',
          `<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300"><span class="w-2.5 h-2.5 rounded-sm bg-slate-500"></span>macOS ${osReserveGB}G</span>`,
        ];
        container.querySelector('#mt-legend').innerHTML = legendItems.join('');

        // Baseline-Compatible Stacked Bar & sysctl command
        const wiredMB = wiredLimitGB * 1024;
        container.querySelector('#mt-sysctl-cmd').textContent = `sudo sysctl iogpu.wired_limit_mb=${wiredMB}`;
        container.querySelector('#mt-bar-summary').textContent =
          status === 'oom'
            ? `총 점유: ${totalSystemGB} / 256 GB (🚨 +${overflowGB}GB 초과)`
            : `총 점유: ${totalSystemGB} / 256 GB (AI ${totalAiGB}G + OS ${osReserveGB}G · 여유 ${Math.max(0, 256 - totalSystemGB)}G)`;
        container.querySelector('#mt-bar-summary').className =
          status === 'oom' ? 'text-red-400 font-bold tabular-nums' : status === 'wired_warn' ? 'text-amber-300 font-bold tabular-nums' : 'text-emerald-300 font-bold tabular-nums';

        const denom = Math.max(TOTAL_GB, totalSystemGB);
        const barSegs = [
          ...activeModels.map((m) => ({ gb: m.gb, color: m.color, label: `${m.short} ${m.gb}G` })),
          ...(kvGB > 0 ? [{ gb: kvGB, color: '#0284c7', label: `KV ${kvGB}G` }] : []),
          { gb: osReserveGB, color: '#475569', label: `OS ${osReserveGB}G` },
        ];
        container.querySelector('#mt-stacked-bar').innerHTML = barSegs
          .map(
            (s) =>
              `<div class="h-full rounded-md transition-all duration-300 flex items-center justify-center overflow-hidden px-1" style="width:${(s.gb / denom) * 100}%;background:${s.color}">${
                s.gb >= 18 ? `<span class="font-mono text-[10px] font-bold text-slate-950 truncate">${s.label}</span>` : ''
              }</div>`
          )
          .join('');

        // Render Palette
        const paletteEl = container.querySelector('#mt-palette');
        paletteEl.innerHTML = catalog
          .map((m) => {
            const on = activeIds.includes(m.id);
            return `
              <div draggable="true" data-model-id="${m.id}" class="mt-model-card group rounded-xl p-2.5 border transition cursor-pointer select-none ${
                on
                  ? 'bg-white/[0.08] border-cyan-400/55 shadow-lg'
                  : 'bg-black/35 border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
              }">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:${m.color}"></span>
                    <span class="text-xs font-bold text-white truncate">${m.name}</span>
                  </div>
                  <span class="font-mono text-[11px] font-bold shrink-0 tabular-nums ${on ? 'text-cyan-300' : 'text-slate-400'}">${m.gb}G</span>
                </div>
                <div class="flex items-center justify-between gap-2 mt-1.5">
                  <span class="text-[10px] text-slate-400 truncate">${m.desc}</span>
                  <span class="font-mono text-[10px] font-bold shrink-0 ${on ? 'text-emerald-300' : 'text-slate-500'}">${on ? '✓ 상주' : '+ 추가'}</span>
                </div>
              </div>
            `;
          })
          .join('');

        paletteEl.querySelectorAll('.mt-model-card').forEach((card) => {
          card.addEventListener('click', () => {
            const id = card.dataset.modelId;
            if (activeIds.includes(id)) activeIds = activeIds.filter((x) => x !== id);
            else activeIds.push(id);
            computeAndRender();
          });
          card.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', card.dataset.modelId);
          });
        });

        // Sync to Global ClusterStore (HUD + Prompt X-Ray + D-Day Builder)
        App.updateState(
          {
            wiredLimitGB,
            osReserveGB,
            totalUsedGB: totalSystemGB,
            kvCacheGB: kvGB,
            estimatedTps: primaryLlm ? Number(estTps.toFixed(1)) : 60.0,
            memoryStatus: status,
            primaryModelName: primaryLlm ? primaryLlm.name : 'Qwen3-235B-A22B-4bit',
            primaryModelHfId: primaryLlm ? primaryLlm.hfId : 'mlx-community/Qwen3-235B-A22B-4bit',
            hasSubImageModel: activeModels.some((m) => m.type === 'image'),
            contextK: ctxK,
            kvPrecision: kvPrec,
          },
          'memory:update'
        );
      }

      // Dropzone support
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('border-cyan-400/70', 'bg-cyan-500/5');
      });
      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('border-cyan-400/70', 'bg-cyan-500/5');
      });
      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('border-cyan-400/70', 'bg-cyan-500/5');
        const id = e.dataTransfer.getData('text/plain');
        if (id && !activeIds.includes(id)) {
          activeIds.push(id);
          computeAndRender();
          App.showToast('모델 블록을 256GB 메모리에 배치했습니다.', 'cyan');
        }
      });

      // Vertical Drag on Wired Limit Handle
      let draggingWired = false;
      wiredHandle.addEventListener('pointerdown', (e) => {
        draggingWired = true;
        wiredHandle.setPointerCapture(e.pointerId);
        e.preventDefault();
      });
      window.addEventListener('pointermove', (e) => {
        if (!draggingWired) return;
        const rect = gridWrap.getBoundingClientRect();
        const ratioFromBottom = 1 - (e.clientY - rect.top) / rect.height;
        const gb = Math.max(192, Math.min(238, Math.round((ratioFromBottom * TOTAL_GB) / 2) * 2));
        if (gb !== wiredLimitGB) {
          wiredLimitGB = gb;
          container.querySelector('#mt-wired-slider').value = gb;
          computeAndRender();
        }
      });
      window.addEventListener('pointerup', () => {
        draggingWired = false;
      });

      // Control Listeners
      container.querySelector('#mt-ctx-slider').addEventListener('input', (e) => {
        contextIdx = Number(e.target.value);
        computeAndRender();
      });

      container.querySelectorAll('.mt-kv-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          kvPrec = btn.dataset.kv;
          container.querySelectorAll('.mt-kv-btn').forEach((b) => {
            const on = b.dataset.kv === kvPrec;
            b.className = on
              ? 'mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-sky-500/20 border-sky-400/60 text-sky-200 transition cursor-pointer'
              : 'mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer';
          });
          computeAndRender();
        });
      });

      container.querySelector('#mt-wired-slider').addEventListener('input', (e) => {
        wiredLimitGB = Number(e.target.value);
        computeAndRender();
      });

      container.querySelector('#mt-os-slider').addEventListener('input', (e) => {
        osReserveGB = Number(e.target.value);
        computeAndRender();
      });

      container.querySelector('#mt-clear-btn').addEventListener('click', () => {
        activeIds = [];
        computeAndRender();
      });

      container.querySelector('#mt-copy-sysctl').addEventListener('click', () => {
        App.copyText(`sudo sysctl iogpu.wired_limit_mb=${wiredLimitGB * 1024}`, 'sysctl 명령어가 복사되었습니다!');
      });

      container.querySelector('#mt-auto-fix-btn').addEventListener('click', () => {
        kvPrec = 'q4';
        wiredLimitGB = 232;
        container.querySelector('#mt-wired-slider').value = 232;
        container.querySelectorAll('.mt-kv-btn').forEach((b) => {
          const on = b.dataset.kv === 'q4';
          b.className = on
            ? 'mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-sky-500/20 border-sky-400/60 text-sky-200 transition cursor-pointer'
            : 'mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer';
        });
        // If still over 256GB, drop last non-primary model
        const ctxK = CONTEXT_STEPS[contextIdx];
        while (activeIds.length > 1) {
          const sum = activeIds.reduce((acc, id) => {
            const m = catalog.find((x) => x.id === id);
            return acc + (m ? m.gb + Math.round(m.kvPer1kFp16 * ctxK * 0.28) : 0);
          }, 0);
          if (sum + osReserveGB <= TOTAL_GB && sum <= wiredLimitGB) break;
          activeIds.pop();
        }
        computeAndRender();
        App.showToast('KV Q4 압축 및 Wired Limit 최적화 완료!', 'emerald');
      });

      // Custom Model Add
      container.querySelector('#mt-custom-add').addEventListener('click', () => {
        const nameInput = container.querySelector('#mt-custom-name');
        const gbInput = container.querySelector('#mt-custom-gb');
        const typeInput = container.querySelector('#mt-custom-type');
        const name = nameInput.value.trim() || `Custom Model #${catalog.length - defaultCatalog.length + 1}`;
        const gb = Math.max(2, Math.min(220, Number(gbInput.value) || 24));
        const type = typeInput.value;
        const id = 'custom-' + Date.now();
        const colors = { llm: '#34d399', image: '#f472b6', util: '#fbbf24' };
        catalog.push({
          id,
          name: `${name} (Custom)`,
          short: name.slice(0, 12),
          hfId: `local/${name.toLowerCase().replace(/\s+/g, '-')}`,
          gb,
          activeGb: type === 'llm' ? Math.round(gb * 0.6) : 0,
          kvPer1kFp16: type === 'llm' ? 0.26 : 0,
          type,
          color: colors[type] || '#34d399',
          desc: `사용자 커스텀 ${type.toUpperCase()} 블록`,
        });
        activeIds.push(id);
        nameInput.value = '';
        computeAndRender();
        App.showToast(`${name} (${gb}GB) 블록이 추가되었습니다.`, 'emerald');
      });

      // Presets
      const presets = {
        'coding-flux': { ids: ['qwen3-235b', 'flux-controlnet', 'embed-rerank'], ctx: 2, kv: 'q8', wired: 224 },
        'moe-max': { ids: ['deepseek-r1', 'embed-rerank'], ctx: 3, kv: 'q8', wired: 228 },
        'multi-vlm': { ids: ['dense-70b-q8', 'vlm-72b', 'flux-controlnet', 'embed-rerank'], ctx: 2, kv: 'q8', wired: 226 },
        'oom-stress': { ids: ['deepseek-r1', 'dense-70b-q8', 'flux-controlnet'], ctx: 4, kv: 'fp16', wired: 224 },
      };

      container.querySelectorAll('.mt-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = presets[btn.dataset.mtPreset];
          if (!p) return;
          activeIds = [...p.ids];
          contextIdx = p.ctx;
          kvPrec = p.kv;
          wiredLimitGB = p.wired;
          container.querySelector('#mt-ctx-slider').value = p.ctx;
          container.querySelector('#mt-wired-slider').value = p.wired;
          container.querySelectorAll('.mt-kv-btn').forEach((b) => {
            const on = b.dataset.kv === kvPrec;
            b.className = on
              ? 'mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-sky-500/20 border-sky-400/60 text-sky-200 transition cursor-pointer'
              : 'mt-kv-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer';
          });
          computeAndRender();
        });
      });

      computeAndRender();
    },
  };
})(window.ClusterApp);
