// ============================================================================
// MODULE G: TB5 NVME MODEL VAULT & MULTI-AGENT CONCURRENCY LAB
// ============================================================================
(function (App) {
  const INTERFACES = [
    { id: 'tb5', name: 'Thunderbolt 5 NVMe / 내장 SSD', gbs: 6.0, color: '#00e5ff', note: '80~120Gbps 직결 · 최고속 콜드 스왑' },
    { id: 'tb4', name: 'Thunderbolt 4 / USB4 외장 SSD', gbs: 3.0, color: '#10f5a0', note: '40Gbps 외장 인클로저' },
    { id: 'lan10', name: '10GbE NAS 유선 로딩', gbs: 1.1, color: '#ffb020', note: 'Cat6a 10GbE 네트워크 마운트' },
    { id: 'usb3', name: 'USB 3.2 Gen2 (10Gbps)', gbs: 0.95, color: '#fb923c', note: '일반 외장 SSD 케이블' },
    { id: 'lan1', name: '1GbE 일반 NAS (비권장)', gbs: 0.11, color: '#ff5a5f', note: '대형 모델 로딩 시 수십 분 대기' },
  ];

  const AGENT_ROLES = [
    'Cursor IDE (실시간 자동완성)',
    'Claude Code / Aider 에이전트',
    'Open WebUI 대화 세션',
    '백그라운드 PR 코드 리뷰어',
    '문서/코드 RAG 요약 워커',
    '자동 테스트 생성/디버거',
    '리서치 브라우징 에이전트',
    '배치 Eval 평가 파이프라인',
  ];

  App.modules['vault-concurrency'] = {
    render(container) {
      // Part 1 State: TB5 Model Vault (uses true diskGb including Engram/PLE tables!)
      let ssdTB = 4; // 2 | 4 | 8 TB
      let vaultIds = ['glm-53-flash', 'deepseek-v41-flash', 'qwen38-flash-next', 'qwen4-35b-a3b', 'qwen3-coder-next', 'flux2-dev', 'qwen-image-21', 'qwen3-rag-stack'];
      let extraAssetsGB = 180; // ComfyUI LoRAs, ControlNets, Datasets
      let loadModelId = 'deepseek-v41-flash';
      let raceAnimId = null;

      // Part 2 State: Multi-Agent Concurrency
      let concModelId = 'qwen38-flash-next';
      let agentCount = 4;
      let agentCtxK = 32;
      let agentKvPrec = 'q8';

      const llmModels = App.MODEL_CATALOG.filter((m) => m.activeGb > 0);

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE G // TB5 Storage Vault & Multi-Agent Concurrency</span>
              <span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 font-mono text-[10px] font-bold text-amber-300">NEW ENGINEERING LAB</span>
            </div>
            <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">TB5 모델 볼트 플래너 & 멀티에이전트 동시성 시뮬레이터</h2>
            <p class="text-sm text-slate-400 mt-1">Thunderbolt 5 외장 NVMe 모델 라이브러리 용량·콜드 로딩 시간 비교와, 여러 코딩·리서치 에이전트가 M5 Ultra를 동시 호출할 때의 배치 처리량/KV 폭발 한계를 분석합니다.</p>
          </div>

          <!-- =============================================================== -->
          <!-- PART 1: TB5 NVME MODEL VAULT & COLD-SWAP LOADING RACE           -->
          <!-- =============================================================== -->
          <div class="glass-panel rounded-3xl p-4 sm:p-6 space-y-5">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div class="font-mono text-[11px] text-amber-300 font-bold uppercase">PART 1 // THUNDERBOLT 5 NVME MODEL VAULT</div>
                <h3 class="text-base sm:text-lg font-bold text-white">외장 TB5 NVMe 모델 라이브러리 용량 & 콜드 로딩 시간 레이스</h3>
              </div>
              <div class="flex items-center gap-2">
                <span class="font-mono text-[11px] text-slate-400">SSD 용량:</span>
                ${[2, 4, 8]
                  .map(
                    (tb) =>
                      `<button data-ssd-tb="${tb}" class="vc-tb-btn px-3 py-1.5 rounded-xl font-mono text-xs font-bold border transition cursor-pointer ${
                        tb === ssdTB
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }">${tb} TB</button>`
                  )
                  .join('')}
              </div>
            </div>

            <!-- Storage Bar -->
            <div class="rounded-2xl bg-black/45 border border-white/10 p-4 space-y-2.5">
              <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums">
                <span id="vc-ssd-summary" class="text-amber-200 font-bold">사용량: 0 GB / 4,000 GB</span>
                <span id="vc-ssd-free" class="text-emerald-300">여유 공간: 3,000 GB</span>
              </div>
              <div id="vc-ssd-bar" class="h-7 rounded-xl bg-slate-900 border border-white/10 overflow-hidden flex p-1 gap-0.5"></div>
            </div>

            <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <!-- Left 6 Cols: Vault Library Checkboxes -->
              <div class="xl:col-span-6 space-y-2.5">
                <div class="flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>TB5 볼트에 상시 보관할 2026 모델 선택</span>
                  <span id="vc-vault-count" class="text-cyan-300 tabular-nums">8 / 12 선택</span>
                </div>
                <div id="vc-vault-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-2"></div>
                <div class="flex items-center justify-between rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-xs">
                  <span class="text-slate-300">LoRA · ControlNet · 데이터셋 예약 공간</span>
                  <div class="flex items-center gap-2">
                    <input id="vc-extra-sl" type="range" min="0" max="1000" step="20" value="${extraAssetsGB}" class="w-24 range-amber" />
                    <span id="vc-extra-val" class="font-mono text-amber-300 font-bold tabular-nums w-14 text-right">${extraAssetsGB} GB</span>
                  </div>
                </div>
              </div>

              <!-- Right 6 Cols: Cold-Load Time Race -->
              <div class="xl:col-span-6 rounded-2xl bg-[#05080f] border border-white/10 p-4 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-[11px] text-cyan-300 font-bold">로딩 테스트 모델:</span>
                    <select id="vc-load-select" class="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 font-mono text-xs text-white outline-none cursor-pointer">
                      ${App.MODEL_CATALOG.map(
                        (m) => `<option value="${m.id}" ${m.id === loadModelId ? 'selected' : ''}>${m.short} (${m.gb} GB)</option>`
                      ).join('')}
                    </select>
                  </div>
                  <button id="vc-run-load-btn" style="color:#040812" class="btn-cta-ink px-3.5 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 font-mono text-xs shadow-md cursor-pointer whitespace-nowrap">
                    ▶ 콜드 로딩 레이스
                  </button>
                </div>

                <div id="vc-load-bars" class="space-y-3"></div>
                <div id="vc-load-verdict" class="rounded-xl bg-cyan-500/10 border border-cyan-400/25 px-3 py-2 font-mono text-[11px] text-cyan-200"></div>
              </div>
            </div>
          </div>

          <!-- =============================================================== -->
          <!-- PART 2: MULTI-AGENT CONTINUOUS BATCHING CONCURRENCY SIMULATOR   -->
          <!-- =============================================================== -->
          <div class="glass-panel rounded-3xl p-4 sm:p-6 space-y-5">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div class="font-mono text-[11px] text-emerald-400 font-bold uppercase">PART 2 // MULTI-AGENT CONTINUOUS BATCHING LAB</div>
                <h3 class="text-base sm:text-lg font-bold text-white">멀티에이전트 동시 요청(1~8 Agents) 처리량 & KV 폭발 시뮬레이터</h3>
                <p class="text-xs text-slate-400 mt-0.5">Cursor · Claude Code · WebUI · 백그라운드 리뷰어가 동시에 M5 Ultra를 호출할 때 총 처리량과 에이전트당 체감 속도를 분석합니다.</p>
              </div>
              <div class="flex items-center gap-2 shrink-0">
                <span class="font-mono text-[11px] text-slate-400">기준 LLM:</span>
                <select id="vc-conc-model" class="px-3 py-1.5 rounded-xl bg-black/60 border border-cyan-400/40 font-mono text-xs text-cyan-200 outline-none cursor-pointer">
                  ${llmModels
                    .map((m) => `<option value="${m.id}" ${m.id === concModelId ? 'selected' : ''}>${m.short} (${m.gb}G · ${m.paramsActive} 활성)</option>`)
                    .join('')}
                </select>
              </div>
            </div>

            <!-- Concurrency KPIs -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div class="glass-card rounded-2xl p-3.5">
                <div class="font-mono text-[10px] text-slate-400 uppercase">에이전트당 체감 속도</div>
                <div id="vc-kpi-per" class="font-mono text-2xl font-bold text-emerald-300 mt-0.5 tabular-nums">45.2 tok/s</div>
                <div id="vc-kpi-per-sub" class="font-mono text-[10px] text-slate-400 mt-0.5">사람 읽기 속도(15 t/s) 대비 3.0×</div>
              </div>
              <div class="glass-card rounded-2xl p-3.5">
                <div class="font-mono text-[10px] text-slate-400 uppercase">클러스터 총 합산 처리량</div>
                <div id="vc-kpi-agg" class="font-mono text-2xl font-bold text-cyan-300 mt-0.5 tabular-nums">180.8 tok/s</div>
                <div class="font-mono text-[10px] text-slate-400 mt-0.5">Continuous Batching 가중치 재사용</div>
              </div>
              <div class="glass-card rounded-2xl p-3.5">
                <div class="font-mono text-[10px] text-slate-400 uppercase">동시 KV + 모델 총 점유</div>
                <div id="vc-kpi-mem" class="font-mono text-2xl font-bold text-sky-300 mt-0.5 tabular-nums">108 GB</div>
                <div id="vc-kpi-mem-sub" class="font-mono text-[10px] text-slate-400 mt-0.5 tabular-nums">모델 72G + 4×KV 18G + OS 18G</div>
              </div>
              <div id="vc-kpi-safe-card" class="glass-card rounded-2xl p-3.5 border-emerald-500/35 bg-emerald-500/10">
                <div class="font-mono text-[10px] text-emerald-300 uppercase font-bold">안전 최대 동시 에이전트</div>
                <div id="vc-kpi-max" class="font-mono text-2xl font-bold text-white mt-0.5 tabular-nums">8+ Agents</div>
                <div id="vc-kpi-max-sub" class="text-[11px] text-emerald-200/80 mt-0.5">Wired Limit 내 무중단 동시 처리</div>
              </div>
            </div>

            <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <!-- Left 7 Cols: Scaling Curve Canvas -->
              <div class="xl:col-span-7 rounded-2xl bg-[#05080f] border border-white/10 p-4 flex flex-col justify-between gap-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="font-mono text-[11px] text-cyan-300 font-bold uppercase">1–8 CONCURRENT AGENTS THROUGHPUT CURVE</span>
                  <div class="flex items-center gap-3 font-mono text-[10.5px]">
                    <span class="flex items-center gap-1.5 text-cyan-300"><span class="w-3 h-1 bg-cyan-400 rounded-full"></span>총 처리량 (Agg tok/s)</span>
                    <span class="flex items-center gap-1.5 text-emerald-300"><span class="w-3 h-1 bg-emerald-400 rounded-full"></span>에이전트당 (Per tok/s)</span>
                  </div>
                </div>
                <canvas id="vc-conc-canvas" class="w-full block" style="height: 265px;"></canvas>
              </div>

              <!-- Right 5 Cols: Sliders & Active Agent Slots -->
              <div class="xl:col-span-5 space-y-4">
                <div class="rounded-2xl bg-black/45 border border-white/10 p-4 space-y-3.5">
                  <div class="space-y-1">
                    <div class="flex justify-between font-mono text-xs">
                      <span class="text-slate-300">동시 실행 에이전트 수</span>
                      <span id="vc-v-agents" class="text-cyan-300 font-bold tabular-nums">${agentCount} Agents</span>
                    </div>
                    <input id="vc-sl-agents" type="range" min="1" max="8" step="1" value="${agentCount}" class="w-full" />
                  </div>

                  <div class="space-y-1">
                    <div class="flex justify-between font-mono text-xs">
                      <span class="text-slate-300">에이전트당 평균 컨텍스트</span>
                      <span id="vc-v-ctx" class="text-sky-300 font-bold tabular-nums">${agentCtxK}K tokens</span>
                    </div>
                    <input id="vc-sl-ctx" type="range" min="8" max="64" step="8" value="${agentCtxK}" class="w-full" />
                  </div>

                  <div class="grid grid-cols-3 gap-1.5 pt-1">
                    ${['fp16', 'q8', 'q4']
                      .map(
                        (k) =>
                          `<button data-vc-kv="${k}" class="vc-kv-btn py-1.5 rounded-xl font-mono text-xs font-bold border transition cursor-pointer ${
                            k === agentKvPrec
                              ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                              : 'bg-white/5 border-white/10 text-slate-300'
                          }">${k.toUpperCase()} KV</button>`
                      )
                      .join('')}
                  </div>
                </div>

                <!-- Live Active Agent Slots -->
                <div class="rounded-2xl bg-black/45 border border-white/10 p-3.5 space-y-2">
                  <div class="font-mono text-[10px] text-slate-400 uppercase font-bold">ACTIVE CONCURRENT SESSIONS</div>
                  <div id="vc-agent-slots" class="grid grid-cols-2 gap-1.5"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      const concCanvas = container.querySelector('#vc-conc-canvas');
      const concCtx = concCanvas.getContext('2d');

      function renderVault() {
        const capGB = ssdTB * 1000;
        const selectedModels = vaultIds.map((id) => App.MODEL_CATALOG.find((m) => m.id === id)).filter(Boolean);
        const modelsGB = selectedModels.reduce((s, m) => s + (m.diskGb || m.gb), 0);
        const totalGB = modelsGB + extraAssetsGB;
        const freeGB = capGB - totalGB;

        container.querySelector('#vc-vault-count').textContent = `${selectedModels.length} / ${App.MODEL_CATALOG.length} 선택`;
        container.querySelector('#vc-extra-val').textContent = `${extraAssetsGB} GB`;
        container.querySelector('#vc-ssd-summary').textContent = `볼트 점유: ${totalGB.toLocaleString('ko-KR')} GB / ${capGB.toLocaleString('ko-KR')} GB (${Math.round((totalGB / capGB) * 100)}%)`;
        container.querySelector('#vc-ssd-free').textContent = freeGB >= 0 ? `여유 공간: ${freeGB.toLocaleString('ko-KR')} GB` : `⚠️ 용량 초과 (${Math.abs(freeGB)} GB 부족)`;
        container.querySelector('#vc-ssd-free').className = freeGB >= 0 ? 'text-emerald-300 font-bold' : 'text-red-400 font-bold';

        const denom = Math.max(capGB, totalGB);
        const segs = [
          ...selectedModels.map((m) => ({ gb: m.diskGb || m.gb, color: m.color, label: m.short })),
          ...(extraAssetsGB > 0 ? [{ gb: extraAssetsGB, color: '#64748b', label: 'Assets' }] : []),
        ];
        container.querySelector('#vc-ssd-bar').innerHTML = segs
          .map(
            (s) =>
              `<div title="${s.label} (${s.gb}GB)" class="h-full rounded-sm transition-all duration-300" style="width:${(s.gb / denom) * 100}%;background:${s.color}"></div>`
          )
          .join('');

        const grid = container.querySelector('#vc-vault-grid');
        grid.innerHTML = App.MODEL_CATALOG.map((m) => {
          const on = vaultIds.includes(m.id);
          return `
            <button data-v-id="${m.id}" class="vc-vault-item text-left px-3 py-2 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
              on ? 'bg-white/[0.07] border-amber-400/50 text-white' : 'bg-black/35 border-white/10 text-slate-400 hover:border-white/25'
            }">
              <span class="flex items-center gap-2 min-w-0">
                <span class="w-2 h-2 rounded-sm shrink-0" style="background:${m.color}"></span>
                <span class="text-xs font-semibold truncate">${m.short}</span>
              </span>
              <span class="font-mono text-[11px] font-bold tabular-nums shrink-0 ${on ? 'text-amber-300' : 'text-slate-500'}">${m.diskGb || m.gb}G</span>
            </button>
          `;
        }).join('');

        grid.querySelectorAll('.vc-vault-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.vId;
            if (vaultIds.includes(id)) vaultIds = vaultIds.filter((x) => x !== id);
            else vaultIds.push(id);
            renderVault();
          });
        });
      }

      function renderColdLoadBars(progressMap = null) {
        const model = App.MODEL_CATALOG.find((m) => m.id === loadModelId) || App.MODEL_CATALOG[0];
        const maxSec = model.gb / INTERFACES[INTERFACES.length - 1].gbs;
        const barsEl = container.querySelector('#vc-load-bars');

        barsEl.innerHTML = INTERFACES.map((iface) => {
          const sec = model.gb / iface.gbs;
          const timeStr = sec >= 60 ? `${(sec / 60).toFixed(1)}분 (${Math.round(sec)}초)` : `${sec.toFixed(1)}초`;
          // Visual fill either animated progress (0..100%) or relative speed bar
          const pct = progressMap ? Math.min(100, (progressMap[iface.id] || 0) * 100) : Math.max(4, Math.min(100, (iface.gbs / 6.0) * 100));
          return `
            <div class="space-y-1">
              <div class="flex justify-between items-center font-mono text-[11px]">
                <span class="text-slate-200 font-semibold">${iface.name} <span class="text-slate-500">(${iface.gbs} GB/s)</span></span>
                <span class="font-bold tabular-nums" style="color:${iface.color}">${timeStr}</span>
              </div>
              <div class="h-3 rounded-full bg-slate-900 border border-white/10 overflow-hidden">
                <div class="h-full rounded-full transition-all duration-100" style="width:${pct}%;background:${iface.color};box-shadow:0 0 10px ${iface.color}66;"></div>
              </div>
            </div>
          `;
        }).join('');

        const tb5Sec = model.gb / 6.0;
        const nas1Sec = model.gb / 0.11;
        container.querySelector('#vc-load-verdict').textContent = `⚡ ${model.short} (${model.gb}GB) 콜드 로딩: TB5 NVMe는 단 ${tb5Sec.toFixed(1)}초 완료 — 1GbE NAS(${(nas1Sec / 60).toFixed(1)}분) 대비 ${Math.round(nas1Sec / tb5Sec)}배 빠름!`;
      }

      function runColdLoadRace() {
        if (raceAnimId) cancelAnimationFrame(raceAnimId);
        const model = App.MODEL_CATALOG.find((m) => m.id === loadModelId) || App.MODEL_CATALOG[0];
        const t0 = performance.now();
        // Scale time so TB5 finishes in ~1.2 seconds visually
        const tb5Real = model.gb / 6.0;
        const speedScale = tb5Real / 1.15;

        function step(now) {
          const elapsedSimSec = ((now - t0) / 1000) * speedScale;
          const progressMap = {};
          let allFastDone = true;
          INTERFACES.forEach((iface) => {
            const need = model.gb / iface.gbs;
            progressMap[iface.id] = Math.min(1, elapsedSimSec / need);
            if (iface.id !== 'lan1' && progressMap[iface.id] < 1) allFastDone = false;
          });
          renderColdLoadBars(progressMap);
          if (!allFastDone && elapsedSimSec < tb5Real * 8) {
            raceAnimId = requestAnimationFrame(step);
          }
        }
        raceAnimId = requestAnimationFrame(step);
      }

      // Part 2 Concurrency Math
      function evalConcurrency(model, nAgents, ctxK, prec) {
        const kvMult = prec === 'fp16' ? 1.0 : prec === 'q8' ? 0.52 : 0.28;
        const wiredGB = App.state.wiredLimitGB || 224;
        const osGB = App.state.osReserveGB || 18;
        const kvPerAgent = Math.max(0.5, model.kvPer1kFp16 * ctxK * kvMult);
        const totalKv = kvPerAgent * nAgents;
        const totalAi = model.gb + totalKv;
        const totalSys = totalAi + osGB;

        // Continuous Batching on Apple Silicon UMA:
        // Active weights are read ONCE per batch step, while each active agent adds its KV cache read + compute overhead!
        const batchReadGB = model.activeGb + totalKv * 0.42;
        const computeFactor = 1 / (1 + (nAgents - 1) * 0.085);
        let aggTps = (1228 / Math.max(2, batchReadGB)) * 0.78 * nAgents * computeFactor;
        // Cap realistic GPU compute ceiling on 64-core M5 Ultra
        aggTps = Math.min(aggTps, 260 + (12 / Math.max(3, model.activeGb)) * 75);

        let status = 'safe';
        if (totalSys > 256) {
          status = 'oom';
          aggTps *= 0.14;
        } else if (totalAi > wiredGB) {
          status = 'wired_warn';
          aggTps *= 0.55;
        }

        const perAgentTps = aggTps / nAgents;
        return { aggTps, perAgentTps, totalKv, totalAi, totalSys, status, wiredGB, osGB };
      }

      function renderConcurrency() {
        const model = llmModels.find((m) => m.id === concModelId) || llmModels[0];
        const cur = evalConcurrency(model, agentCount, agentCtxK, agentKvPrec);

        // Compute max safe concurrent agents
        let maxSafe = 0;
        for (let n = 1; n <= 12; n++) {
          const r = evalConcurrency(model, n, agentCtxK, agentKvPrec);
          if (r.status === 'safe' && r.perAgentTps >= 12) maxSafe = n;
        }

        container.querySelector('#vc-v-agents').textContent = `${agentCount} Agents`;
        container.querySelector('#vc-v-ctx').textContent = `${agentCtxK}K tokens`;

        container.querySelector('#vc-kpi-per').textContent = `${cur.perAgentTps.toFixed(1)} tok/s`;
        container.querySelector('#vc-kpi-per').className = `font-mono text-2xl font-bold mt-0.5 tabular-nums ${
          cur.status === 'oom' ? 'text-red-400' : cur.perAgentTps >= 20 ? 'text-emerald-300' : 'text-amber-300'
        }`;
        container.querySelector('#vc-kpi-per-sub').textContent = `사람 읽기(15 t/s) 대비 ${(cur.perAgentTps / 15).toFixed(1)}×`;

        container.querySelector('#vc-kpi-agg').textContent = `${cur.aggTps.toFixed(1)} tok/s`;
        container.querySelector('#vc-kpi-mem').textContent = `${Math.round(cur.totalSys)} GB`;
        container.querySelector('#vc-kpi-mem').className = `font-mono text-2xl font-bold mt-0.5 tabular-nums ${
          cur.status === 'oom' ? 'text-red-400' : cur.status === 'wired_warn' ? 'text-amber-300' : 'text-sky-300'
        }`;
        container.querySelector('#vc-kpi-mem-sub').textContent = `모델 ${model.gb}G + ${agentCount}×KV ${Math.round(cur.totalKv)}G + OS ${cur.osGB}G`;

        const safeCard = container.querySelector('#vc-kpi-safe-card');
        container.querySelector('#vc-kpi-max').textContent = maxSafe >= 12 ? '12+ Agents' : `${maxSafe} Agents`;
        if (cur.status === 'oom') {
          safeCard.className = 'glass-card rounded-2xl p-3.5 oom-flash';
          container.querySelector('#vc-kpi-max-sub').textContent = '🚨 동시 KV 256GB 초과! 스왑 발생';
        } else if (cur.status === 'wired_warn') {
          safeCard.className = 'glass-card rounded-2xl p-3.5 border-amber-400/50 bg-amber-500/10';
          container.querySelector('#vc-kpi-max-sub').textContent = '⚠️ Wired Limit 초과 — KV Q4 압축 권장';
        } else {
          safeCard.className = 'glass-card rounded-2xl p-3.5 border-emerald-500/35 bg-emerald-500/10';
          container.querySelector('#vc-kpi-max-sub').textContent = '✅ 쾌적한 멀티에이전트 병렬 구간';
        }

        // Render active agent slots
        container.querySelector('#vc-agent-slots').innerHTML = AGENT_ROLES.map((role, idx) => {
          const active = idx < agentCount;
          return `
            <div class="px-2.5 py-1.5 rounded-lg border font-mono text-[10px] truncate flex items-center gap-1.5 ${
              active
                ? cur.status === 'oom'
                  ? 'bg-red-500/15 border-red-400/45 text-red-200'
                  : 'bg-cyan-500/12 border-cyan-400/40 text-cyan-100'
                : 'bg-black/30 border-white/5 text-slate-600'
            }">
              <span class="w-1.5 h-1.5 rounded-full shrink-0 ${active ? (cur.status === 'oom' ? 'bg-red-400' : 'bg-emerald-400 animate-pulse') : 'bg-slate-700'}"></span>
              <span class="truncate">#${idx + 1} ${role}</span>
            </div>
          `;
        }).join('');

        drawConcChart(model);
      }

      function drawConcChart(model) {
        const dpr = window.devicePixelRatio || 1;
        const rect = concCanvas.getBoundingClientRect();
        if (rect.width === 0) return;
        if (concCanvas.width !== Math.round(rect.width * dpr) || concCanvas.height !== Math.round(rect.height * dpr)) {
          concCanvas.width = Math.round(rect.width * dpr);
          concCanvas.height = Math.round(rect.height * dpr);
        }
        concCtx.save();
        concCtx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;
        concCtx.clearRect(0, 0, W, H);

        const padL = 46;
        const padR = 20;
        const padT = 22;
        const padB = 30;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const pts = [];
        let maxY = 120;
        for (let n = 1; n <= 8; n++) {
          const r = evalConcurrency(model, n, agentCtxK, agentKvPrec);
          pts.push({ n, ...r });
          if (r.aggTps > maxY) maxY = r.aggTps;
        }
        maxY = Math.ceil((maxY * 1.15) / 50) * 50;

        const xOf = (n) => padL + ((n - 1) / 7) * plotW;
        const yOf = (v) => padT + plotH - (v / maxY) * plotH;

        // Horizontal grid
        concCtx.font = '10px "JetBrains Mono", monospace';
        concCtx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
          const val = Math.round((maxY / 4) * i);
          const y = yOf(val);
          concCtx.strokeStyle = 'rgba(255,255,255,0.06)';
          concCtx.beginPath();
          concCtx.moveTo(padL, y);
          concCtx.lineTo(W - padR, y);
          concCtx.stroke();
          concCtx.fillStyle = '#64748b';
          concCtx.fillText(`${val}`, padL - 7, y + 3);
        }

        // X Labels
        concCtx.textAlign = 'center';
        pts.forEach((p) => {
          const x = xOf(p.n);
          concCtx.fillStyle = p.n === agentCount ? '#00e5ff' : '#64748b';
          concCtx.fillText(`${p.n}x`, x, H - 10);
        });

        // OOM Cliff shading if any point hits OOM
        const firstOom = pts.find((p) => p.status === 'oom');
        if (firstOom) {
          const ox = xOf(firstOom.n);
          concCtx.fillStyle = 'rgba(255, 90, 95, 0.12)';
          concCtx.fillRect(ox, padT, W - padR - ox, plotH);
          concCtx.strokeStyle = '#ff5a5f';
          concCtx.setLineDash([4, 4]);
          concCtx.beginPath();
          concCtx.moveTo(ox, padT);
          concCtx.lineTo(ox, H - padB);
          concCtx.stroke();
          concCtx.setLineDash([]);
          concCtx.fillStyle = '#fca5a5';
          concCtx.font = 'bold 9.5px "JetBrains Mono", monospace';
          concCtx.fillText('KV OOM CLIFF', Math.min(W - padR - 40, ox + 42), padT + 12);
        }

        // Selected Agent vertical highlight
        const sx = xOf(agentCount);
        concCtx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
        concCtx.lineWidth = 1.5;
        concCtx.beginPath();
        concCtx.moveTo(sx, padT);
        concCtx.lineTo(sx, H - padB);
        concCtx.stroke();

        // Aggregate Curve (Cyan)
        concCtx.beginPath();
        concCtx.strokeStyle = '#00e5ff';
        concCtx.lineWidth = 2.8;
        pts.forEach((p, i) => {
          if (i === 0) concCtx.moveTo(xOf(p.n), yOf(p.aggTps));
          else concCtx.lineTo(xOf(p.n), yOf(p.aggTps));
        });
        concCtx.stroke();

        // Per-Agent Curve (Emerald)
        concCtx.beginPath();
        concCtx.strokeStyle = '#10f5a0';
        concCtx.lineWidth = 2.6;
        pts.forEach((p, i) => {
          if (i === 0) concCtx.moveTo(xOf(p.n), yOf(p.perAgentTps));
          else concCtx.lineTo(xOf(p.n), yOf(p.perAgentTps));
        });
        concCtx.stroke();

        // Active dots
        const activePt = pts[agentCount - 1];
        [
          { y: yOf(activePt.aggTps), c: '#00e5ff' },
          { y: yOf(activePt.perAgentTps), c: '#10f5a0' },
        ].forEach((d) => {
          concCtx.beginPath();
          concCtx.arc(sx, d.y, 5.5, 0, Math.PI * 2);
          concCtx.fillStyle = d.c;
          concCtx.fill();
          concCtx.strokeStyle = '#05080f';
          concCtx.lineWidth = 2;
          concCtx.stroke();
        });

        concCtx.restore();
      }

      // Bindings
      container.querySelectorAll('.vc-tb-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ssdTB = Number(btn.dataset.ssdTb);
          container.querySelectorAll('.vc-tb-btn').forEach((b) => {
            const on = Number(b.dataset.ssdTb) === ssdTB;
            b.className = on
              ? 'vc-tb-btn px-3 py-1.5 rounded-xl font-mono text-xs font-bold border transition cursor-pointer bg-amber-500/20 border-amber-400/60 text-amber-200'
              : 'vc-tb-btn px-3 py-1.5 rounded-xl font-mono text-xs font-bold border transition cursor-pointer bg-white/5 border-white/10 text-slate-300 hover:bg-white/10';
          });
          renderVault();
        });
      });

      container.querySelector('#vc-extra-sl').addEventListener('input', (e) => {
        extraAssetsGB = Number(e.target.value);
        renderVault();
      });

      container.querySelector('#vc-load-select').addEventListener('change', (e) => {
        loadModelId = e.target.value;
        renderColdLoadBars();
      });
      container.querySelector('#vc-run-load-btn').addEventListener('click', runColdLoadRace);

      container.querySelector('#vc-conc-model').addEventListener('change', (e) => {
        concModelId = e.target.value;
        renderConcurrency();
      });
      container.querySelector('#vc-sl-agents').addEventListener('input', (e) => {
        agentCount = Number(e.target.value);
        renderConcurrency();
      });
      container.querySelector('#vc-sl-ctx').addEventListener('input', (e) => {
        agentCtxK = Number(e.target.value);
        renderConcurrency();
      });
      container.querySelectorAll('.vc-kv-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          agentKvPrec = btn.dataset.vcKv;
          container.querySelectorAll('.vc-kv-btn').forEach((b) => {
            const on = b.dataset.vcKv === agentKvPrec;
            b.className = on
              ? 'vc-kv-btn py-1.5 rounded-xl font-mono text-xs font-bold border transition cursor-pointer bg-sky-500/20 border-sky-400/60 text-sky-200'
              : 'vc-kv-btn py-1.5 rounded-xl font-mono text-xs font-bold border transition cursor-pointer bg-white/5 border-white/10 text-slate-300';
          });
          renderConcurrency();
        });
      });

      App.on('module:activated', (id) => {
        if (id === 'vault-concurrency') setTimeout(renderConcurrency, 30);
      });
      App.on('memory:update', () => {
        if (App.state.activeModule === 'vault-concurrency') renderConcurrency();
      });
      window.addEventListener('resize', () => {
        if (App.state.activeModule === 'vault-concurrency') renderConcurrency();
      });

      renderVault();
      renderColdLoadBars();
      renderConcurrency();
    },
  };
})(window.ClusterApp);
