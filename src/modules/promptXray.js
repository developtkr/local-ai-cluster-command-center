// ============================================================================
// MODULE B: PROMPT X-RAY — LOCAL AI PACKET RACE & LATENCY WATERFALL
// ============================================================================
(function (App) {
  const SCENARIOS = {
    chat: {
      name: '일반 대화',
      promptTok: 1200,
      outputTok: 260,
      ragMs: 4,
      prefillMissMs: 420,
      prefillHitMs: 75,
      imageMs: 0,
      desc: '짧은 대화 컨텍스트(1.2K) 질의응답 · 초저지연 스트리밍',
    },
    rag32k: {
      name: '롱컨텍스트 RAG (32K)',
      promptTok: 32000,
      outputTok: 420,
      ragMs: 58,
      prefillMissMs: 4850,
      prefillHitMs: 265,
      imageMs: 0,
      desc: 'M1 Vector DB 문서 검색 + 32K 컨텍스트 주입 · KV Cache Hit 시 TTFT 18배 단축',
    },
    coding: {
      name: '코딩 에이전트 멀티턴',
      promptTok: 18500,
      outputTok: 580,
      ragMs: 32,
      prefillMissMs: 2740,
      prefillHitMs: 160,
      imageMs: 0,
      desc: 'IDE 코드베이스 컨텍스트(18.5K) + 멀티턴 도구 호출 · Prefix Cache 극대화',
    },
    pipeline: {
      name: 'LLM + 서브 이미지 파이프라인',
      promptTok: 4200,
      outputTok: 240,
      ragMs: 18,
      prefillMissMs: 880,
      prefillHitMs: 120,
      imageMs: 3400,
      desc: 'M5U에서 2026 LLM 프롬프트 생성 후 동일 메모리 상주 FLUX.2 / Qwen-Image-2.1로 1024px 렌더링',
    },
  };

  App.modules['prompt-xray'] = {
    render(container) {
      let network = 'lan'; // 'lan' | 'vpn'
      let cacheMode = 'hit'; // 'hit' | 'miss'
      let scenarioKey = 'rag32k';
      let speedMult = 1.5; // Visual simulation playback multiplier
      let mode = 'single'; // 'single' | 'race'
      let runState = null;
      let rafId = null;

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE B // Prompt X-Ray Packet Race</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">프롬프트 X-Ray: 로컬 AI 패킷 레이스</h2>
              <p class="text-sm text-slate-400 mt-1">M4 맥북에서 발사된 요청이 M1 게이트웨이와 M5 Ultra 추론 엔진을 통과하며 돌아오는 전 과정을 밀리초(ms) 단위로 추적합니다.</p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button id="xr-send-btn" class="btn-cta-ink px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-xs shadow-lg hover:brightness-110 active:scale-95 transition cursor-pointer whitespace-nowrap">
                ▶ 요청 발사 (Send Prompt)
              </button>
              <button id="xr-race-btn" class="btn-cta-ink px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-xs shadow-lg hover:brightness-110 active:scale-95 transition cursor-pointer whitespace-nowrap">
                ⚡ Cache Hit vs Miss 동시 레이스 비교
              </button>
            </div>
          </div>

          <!-- Controls Bar -->
          <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <!-- Network Toggle -->
              <div class="space-y-1.5">
                <div class="font-mono text-[10px] text-slate-400 uppercase">접속 네트워크 환경</div>
                <div class="grid grid-cols-2 gap-1.5">
                  <button data-xr-net="lan" class="xr-net-btn py-2 px-2.5 rounded-xl text-xs font-semibold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 transition cursor-pointer">🏠 집 내부망 (LAN)</button>
                  <button data-xr-net="vpn" class="xr-net-btn py-2 px-2.5 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer">☕ 외부 (Tailscale)</button>
                </div>
              </div>

              <!-- KV Cache Toggle -->
              <div class="space-y-1.5">
                <div class="font-mono text-[10px] text-slate-400 uppercase">프롬프트 KV Cache 상태</div>
                <div class="grid grid-cols-2 gap-1.5">
                  <button data-xr-cache="hit" class="xr-cache-btn py-2 px-2.5 rounded-xl text-xs font-semibold border bg-emerald-500/20 border-emerald-400/60 text-emerald-200 transition cursor-pointer">⚡ KV Cache HIT</button>
                  <button data-xr-cache="miss" class="xr-cache-btn py-2 px-2.5 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer">❄️ KV Cache MISS</button>
                </div>
              </div>

              <!-- Playback Speed & Synced M5U tok/s -->
              <div class="space-y-1.5">
                <div class="flex justify-between font-mono text-[10px] text-slate-400 uppercase">
                  <span>애니메이션 배속</span>
                  <span id="xr-synced-tps" class="text-cyan-300 tabular-nums truncate">연동: ${App.state.primaryModelName.split(' ')[0]} · ${App.state.estimatedTps} tok/s</span>
                </div>
                <div class="grid grid-cols-3 gap-1.5">
                  <button data-xr-spd="0.6" class="xr-spd-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer">0.6× 정밀</button>
                  <button data-xr-spd="1.5" class="xr-spd-btn py-2 rounded-xl font-mono text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer">1.5× 표준</button>
                  <button data-xr-spd="3.0" class="xr-spd-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer">3.0× 고속</button>
                </div>
              </div>
            </div>

            <!-- Scenario Selector -->
            <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
              <div class="flex flex-wrap gap-2">
                ${Object.entries(SCENARIOS)
                  .map(
                    ([k, sc]) =>
                      `<button data-xr-sc="${k}" class="xr-sc-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        k === scenarioKey
                          ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }">${sc.name}</button>`
                  )
                  .join('')}
              </div>
              <span id="xr-sc-desc" class="text-xs text-slate-400">${SCENARIOS[scenarioKey].desc}</span>
            </div>

            <!-- Luminous Packet Canvas Stage -->
            <div class="relative rounded-2xl bg-[#05080f] border border-white/10 overflow-hidden">
              <div class="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-black/40">
                <div class="flex items-center gap-2.5">
                  <span id="xr-mode-badge" class="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">SINGLE TRACE</span>
                  <span id="xr-live-phase" class="font-mono text-xs text-slate-300">대기 중 — 요청 발사 또는 동시 레이스를 눌러 시작하세요.</span>
                </div>
                <span id="xr-clock" class="font-mono text-sm font-bold text-cyan-300 tabular-nums">0 ms</span>
              </div>
              <canvas id="xr-canvas" class="w-full block" style="height: 300px;"></canvas>
            </div>
          </div>

          <!-- Synchronized Latency Waterfall Chart -->
          <div class="glass-panel rounded-3xl p-4 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="font-mono text-[11px] text-cyan-400 uppercase font-bold">SYNCHRONIZED LATENCY WATERFALL (MS)</div>
                <h3 class="text-base font-bold text-white mt-0.5">구간별 실시간 레이턴시 워터폴 분해</h3>
              </div>
              <div id="xr-delta-pill" class="hidden px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/45 font-mono text-xs font-bold text-emerald-300 tabular-nums"></div>
            </div>

            <div id="xr-waterfall" class="space-y-3"></div>
          </div>
        </div>
      `;

      const canvas = container.querySelector('#xr-canvas');
      const ctx = canvas.getContext('2d');

      function computePlan(useCacheHit) {
        const sc = SCENARIOS[scenarioKey];
        const tps = Math.max(8, App.state.estimatedTps || 56);
        const rttMs = network === 'lan' ? 1.4 : 24.0;
        const m1Ms = 6 + sc.ragMs; // LiteLLM proxy + Vector DB RAG
        const prefillMs = useCacheHit ? sc.prefillHitMs : sc.prefillMissMs;
        const decodeMs = Math.round((sc.outputTok / tps) * 1000);
        const imgMs = sc.imageMs;

        // Build cumulative start/end timestamps
        const stages = [
          { id: 'net_up', label: network === 'lan' ? 'Network RTT (LAN / Wi-Fi 6E)' : 'Network RTT (Tailscale VPN)', ms: rttMs, visualMs: Math.max(180, rttMs * 12), color: network === 'lan' ? '#00e5ff' : '#b388ff', nodeFrom: 0, nodeTo: 1 },
          { id: 'm1', label: 'M1 Gateway (LiteLLM + Vector RAG)', ms: m1Ms, visualMs: Math.max(240, m1Ms * 5), color: '#10f5a0', nodeFrom: 1, nodeTo: 2 },
          { id: 'prefill', label: `M5U TTFT (Prefill · ${useCacheHit ? 'Cache HIT' : 'Cache MISS'})`, ms: prefillMs, visualMs: Math.max(160, prefillMs * 0.55), color: useCacheHit ? '#10f5a0' : '#ffb020', nodeFrom: 2, nodeTo: 3 },
          { id: 'decode', label: `M5U Token Decode (${sc.outputTok} tok @ ${tps.toFixed(1)} tok/s)`, ms: decodeMs, visualMs: Math.max(550, decodeMs * 0.35), color: '#00e5ff', nodeFrom: 3, nodeTo: 0 },
        ];
        if (imgMs > 0) {
          stages.push({ id: 'img', label: 'M5U Sub Image Gen (FLUX.2 / Qwen-Image-2.1)', ms: imgMs, visualMs: imgMs * 0.45, color: '#b388ff', nodeFrom: 3, nodeTo: 3 });
        }

        let accMs = 0;
        let accVis = 0;
        stages.forEach((s) => {
          s.startMs = accMs;
          accMs += s.ms;
          s.endMs = accMs;
          s.visStart = accVis;
          accVis += s.visualMs;
          s.visEnd = accVis;
        });

        return {
          cacheHit: useCacheHit,
          stages,
          totalMs: accMs,
          totalVis: accVis,
        };
      }

      function renderWaterfall(progressSimMs) {
        const wfEl = container.querySelector('#xr-waterfall');
        const deltaEl = container.querySelector('#xr-delta-pill');

        const hitPlan = runState ? runState.hitPlan : computePlan(true);
        const missPlan = runState ? runState.missPlan : computePlan(false);
        const activePlan = mode === 'race' ? missPlan : runState ? runState.primaryPlan : computePlan(cacheMode === 'hit');
        const scaleMaxMs = Math.max(1, mode === 'race' ? Math.max(hitPlan.totalMs, missPlan.totalMs) : activePlan.totalMs);

        if (mode === 'race') {
          const savedMs = missPlan.totalMs - hitPlan.totalMs;
          const ttftHit = hitPlan.stages.find((s) => s.id === 'prefill').ms;
          const ttftMiss = missPlan.stages.find((s) => s.id === 'prefill').ms;
          const pct = Math.round(((ttftMiss - ttftHit) / ttftMiss) * 100);
          deltaEl.textContent = `⚡ Cache HIT 절감: -${(savedMs / 1000).toFixed(2)}s (TTFT -${pct}% · ${(ttftMiss / ttftHit).toFixed(1)}× 빠름)`;
          deltaEl.classList.remove('hidden');
        } else {
          deltaEl.classList.add('hidden');
        }

        const stageDefs = [
          { id: 'net_up', title: network === 'lan' ? '1. Network RTT (Home LAN)' : '1. Network RTT (Tailscale VPN)' },
          { id: 'm1', title: '2. M1 Gateway & Embedding / RAG' },
          { id: 'prefill', title: '3. M5U TTFT (Prompt Prefill)' },
          { id: 'decode', title: '4. M5U Token Decode Stream' },
          { id: 'img', title: '5. Sub Image Gen (ComfyUI Flux)' },
        ];

        const rowsHtml = stageDefs
          .map((def) => {
            if (mode === 'race') {
              const sHit = hitPlan.stages.find((x) => x.id === def.id);
              const sMiss = missPlan.stages.find((x) => x.id === def.id);
              if (!sHit && !sMiss) {
                return `
                  <div class="rounded-xl bg-black/30 border border-white/5 px-3.5 py-2 flex items-center justify-between opacity-45">
                    <span class="font-mono text-xs text-slate-400">${def.title}</span>
                    <span class="font-mono text-[11px] text-slate-500">비활성 (현재 시나리오 미포함)</span>
                  </div>
                `;
              }
              const pHit = getStageFill(sHit, progressSimMs.hit);
              const pMiss = getStageFill(sMiss, progressSimMs.miss);
              return `
                <div class="rounded-xl bg-black/40 border border-white/10 p-3 space-y-2">
                  <div class="flex flex-wrap justify-between items-center gap-2 font-mono text-xs">
                    <span class="font-bold text-slate-200">${def.title}</span>
                    <div class="flex items-center gap-3 tabular-nums">
                      <span class="text-emerald-300">HIT: ${pHit.curMs.toFixed(def.id === 'net_up' ? 1 : 0)} ms</span>
                      <span class="text-amber-300">MISS: ${pMiss.curMs.toFixed(def.id === 'net_up' ? 1 : 0)} ms</span>
                    </div>
                  </div>
                  <div class="space-y-1.5">
                    <div class="h-3 rounded-full bg-slate-900 overflow-hidden relative">
                      <div class="h-full rounded-full transition-none" style="margin-left:${(sHit.startMs / scaleMaxMs) * 100}%;width:${Math.max(0.8, (pHit.curMs / scaleMaxMs) * 100)}%;background:#10f5a0;box-shadow:0 0 10px rgba(16,245,160,0.5);"></div>
                    </div>
                    <div class="h-3 rounded-full bg-slate-900 overflow-hidden relative">
                      <div class="h-full rounded-full transition-none" style="margin-left:${(sMiss.startMs / scaleMaxMs) * 100}%;width:${Math.max(0.8, (pMiss.curMs / scaleMaxMs) * 100)}%;background:#ffb020;box-shadow:0 0 10px rgba(255,176,32,0.45);"></div>
                    </div>
                  </div>
                </div>
              `;
            } else {
              const st = activePlan.stages.find((x) => x.id === def.id);
              if (!st) {
                return `
                  <div class="rounded-xl bg-black/30 border border-white/5 px-3.5 py-2 flex items-center justify-between opacity-45">
                    <span class="font-mono text-xs text-slate-400">${def.title}</span>
                    <span class="font-mono text-[11px] text-slate-500">비활성 (이미지 파이프라인 선택 시 활성화)</span>
                  </div>
                `;
              }
              const prog = getStageFill(st, progressSimMs.single);
              return `
                <div class="rounded-xl bg-black/40 border border-white/10 p-3 space-y-1.5">
                  <div class="flex justify-between items-center font-mono text-xs">
                    <span class="font-semibold text-slate-200">${st.label}</span>
                    <span class="font-bold tabular-nums" style="color:${st.color}">${prog.curMs.toFixed(def.id === 'net_up' ? 1 : 0)} ms</span>
                  </div>
                  <div class="h-3.5 rounded-full bg-slate-900 overflow-hidden relative">
                    <div class="h-full rounded-full" style="margin-left:${(st.startMs / scaleMaxMs) * 100}%;width:${Math.max(0.8, (prog.curMs / scaleMaxMs) * 100)}%;background:${st.color};box-shadow:0 0 12px ${st.color}88;"></div>
                  </div>
                </div>
              `;
            }
          })
          .join('');

        // Total E2E row
        const totalHtml =
          mode === 'race'
            ? `
            <div class="rounded-xl bg-cyan-500/10 border border-cyan-400/35 p-3.5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
              <span class="font-bold text-white">6. TOTAL E2E RESPONSE TIME</span>
              <div class="flex items-center gap-4 tabular-nums">
                <span class="text-emerald-300 font-bold">⚡ HIT: ${(Math.min(hitPlan.totalMs, progressSimMs.hit) / 1000).toFixed(2)}s</span>
                <span class="text-amber-300 font-bold">❄️ MISS: ${(Math.min(missPlan.totalMs, progressSimMs.miss) / 1000).toFixed(2)}s</span>
              </div>
            </div>
          `
            : `
            <div class="rounded-xl bg-cyan-500/10 border border-cyan-400/35 p-3.5 flex items-center justify-between font-mono text-xs">
              <span class="font-bold text-white">6. TOTAL E2E RESPONSE TIME</span>
              <span class="text-cyan-300 text-sm font-bold tabular-nums">${(Math.min(activePlan.totalMs, progressSimMs.single) / 1000).toFixed(2)} s (${Math.round(Math.min(activePlan.totalMs, progressSimMs.single))} ms)</span>
            </div>
          `;

        wfEl.innerHTML = rowsHtml + totalHtml;
      }

      function getStageFill(stage, curSimMs) {
        if (!stage) return { ratio: 0, curMs: 0 };
        if (curSimMs <= stage.startMs) return { ratio: 0, curMs: 0 };
        if (curSimMs >= stage.endMs) return { ratio: 1, curMs: stage.ms };
        const ratio = (curSimMs - stage.startMs) / Math.max(0.001, stage.ms);
        return { ratio, curMs: curSimMs - stage.startMs };
      }

      function drawCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0) return;
        if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
          canvas.width = Math.round(rect.width * dpr);
          canvas.height = Math.round(rect.height * dpr);
        }
        ctx.save();
        ctx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;

        ctx.clearRect(0, 0, W, H);

        // Background subtle grid
        ctx.strokeStyle = 'rgba(255,255,255,0.03)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 36) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, H);
          ctx.stroke();
        }

        const nodes = [
          { x: W * 0.11, title: 'M4 MacBook', sub: 'IDE / Client', accent: '#ffb020' },
          { x: W * 0.35, title: network === 'lan' ? 'Home LAN 10G' : 'Tailscale VPN', sub: network === 'lan' ? '1.4ms Wi-Fi/LAN' : '24ms WireGuard', accent: network === 'lan' ? '#00e5ff' : '#b388ff' },
          { x: W * 0.61, title: 'M1 Mac mini', sub: 'LiteLLM + VectorDB', accent: '#10f5a0' },
          { x: W * 0.87, title: 'M5 Ultra 256G', sub: SCENARIOS[scenarioKey].imageMs > 0 ? 'MLX + ComfyUI' : 'Prefill → Decode', accent: '#00e5ff' },
        ];

        const tracks =
          mode === 'race'
            ? [
                { y: 146, label: '⚡ KV CACHE HIT', color: '#10f5a0', plan: runState ? runState.hitPlan : computePlan(true), simMs: runState ? runState.hitSimMs : 0 },
                { y: 236, label: '❄️ KV CACHE MISS', color: '#ffb020', plan: runState ? runState.missPlan : computePlan(false), simMs: runState ? runState.missSimMs : 0 },
              ]
            : [
                { y: 186, label: cacheMode === 'hit' ? '⚡ KV CACHE HIT' : '❄️ KV CACHE MISS', color: cacheMode === 'hit' ? '#10f5a0' : '#ffb020', plan: runState ? runState.primaryPlan : computePlan(cacheMode === 'hit'), simMs: runState ? runState.singleSimMs : 0 },
              ];

        const nodeTopY = 16;
        const nodeH = 56;
        const nodeBottomY = nodeTopY + nodeH;
        const maxTrackY = tracks[tracks.length - 1].y;

        // 1. Vertical drop-conduits from Top Hardware Nodes down to packet tracks
        nodes.forEach((n) => {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(n.x, nodeBottomY);
          ctx.lineTo(n.x, maxTrackY);
          ctx.stroke();
          ctx.restore();
        });

        // 2. Top Hardware Node Cards (always completely clear of packet lanes!)
        nodes.forEach((n, idx) => {
          const nw = Math.min(148, W * 0.19);
          const nx = n.x - nw / 2;

          let isLit = false;
          if (runState) {
            tracks.forEach((tr) => {
              const pos = getPacketPosition(tr.plan, tr.simMs, nodes);
              if (pos.activeNode === idx) isLit = true;
            });
          }

          ctx.save();
          ctx.fillStyle = isLit ? '#111f38' : '#0b101b';
          ctx.strokeStyle = isLit ? n.accent : 'rgba(255,255,255,0.18)';
          ctx.lineWidth = isLit ? 2.2 : 1.3;
          if (isLit) {
            ctx.shadowColor = n.accent;
            ctx.shadowBlur = 16;
          }
          roundRect(ctx, nx, nodeTopY, nw, nodeH, 12, true, true);
          ctx.restore();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px "Space Grotesk", "Pretendard", sans-serif';
          ctx.fillText(n.title, n.x, nodeTopY + 23);
          ctx.fillStyle = n.accent;
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillText(n.sub, n.x, nodeTopY + 41);
        });

        // 3. Packet Tracks, Animated Comets & Status Badges (rendered on top with zero occlusion)
        tracks.forEach((tr) => {
          // Track label pill cleanly positioned above its own rail
          ctx.fillStyle = tr.color + '20';
          ctx.strokeStyle = tr.color + '70';
          ctx.lineWidth = 1;
          roundRect(ctx, 14, tr.y - 34, 128, 20, 6, true, true);
          ctx.fillStyle = tr.color;
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(tr.label, 22, tr.y - 21);

          // Base rail line
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(255,255,255,0.14)';
          ctx.lineWidth = 3;
          ctx.moveTo(nodes[0].x, tr.y);
          ctx.lineTo(nodes[3].x, tr.y);
          ctx.stroke();

          // Node junction dots on rail
          nodes.forEach((n) => {
            ctx.beginPath();
            ctx.arc(n.x, tr.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.lineWidth = 1.2;
            ctx.fill();
            ctx.stroke();
          });

          if (runState) {
            const p = getPacketPosition(tr.plan, tr.simMs, nodes);
            ctx.beginPath();
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 3.5;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 12;
            ctx.moveTo(p.segStartX, tr.y);
            ctx.lineTo(p.x, tr.y);
            ctx.stroke();
            ctx.shadowBlur = 0;

            const grad = ctx.createRadialGradient(p.x, tr.y, 1, p.x, tr.y, 17);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.35, p.color);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, tr.y, 17, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = 'rgba(6,9,17,0.94)';
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 1.2;
            const badgeW = 114;
            const bx = Math.max(12, Math.min(W - badgeW - 12, p.x - badgeW / 2));
            roundRect(ctx, bx, tr.y + 13, badgeW, 20, 6, true, true);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(p.tag, bx + badgeW / 2, tr.y + 26.5);
          }
        });

        ctx.restore();
      }

      function getPacketPosition(plan, simMs, nodes) {
        if (simMs >= plan.totalMs) {
          return { x: nodes[0].x, segStartX: nodes[0].x, color: '#10f5a0', tag: `DONE ${(plan.totalMs / 1000).toFixed(2)}s`, activeNode: 0 };
        }
        const st = plan.stages.find((s) => simMs >= s.startMs && simMs < s.endMs) || plan.stages[0];
        const ratio = Math.max(0, Math.min(1, (simMs - st.startMs) / Math.max(0.001, st.ms)));
        if (st.id === 'net_up') {
          const x = nodes[0].x + (nodes[1].x - nodes[0].x) * ratio;
          return { x, segStartX: nodes[0].x, color: st.color, tag: 'NET RTT →', activeNode: 1 };
        }
        if (st.id === 'm1') {
          const x = nodes[1].x + (nodes[2].x - nodes[1].x) * ratio;
          return { x, segStartX: nodes[1].x, color: st.color, tag: 'M1 RAG/GW →', activeNode: 2 };
        }
        if (st.id === 'prefill') {
          // Move from M1 into M5U and pulse inside M5U during prefill
          const travel = Math.min(1, ratio * 3);
          const x = nodes[2].x + (nodes[3].x - nodes[2].x) * travel;
          return { x, segStartX: nodes[2].x, color: st.color, tag: `PREFILL ${Math.round(ratio * 100)}%`, activeNode: 3 };
        }
        if (st.id === 'decode') {
          // Stream tokens back from M5U to M4!
          const x = nodes[3].x - (nodes[3].x - nodes[0].x) * ratio;
          return { x, segStartX: nodes[3].x, color: st.color, tag: `DECODE ${Math.round(ratio * 100)}%`, activeNode: ratio > 0.7 ? 0 : 3 };
        }
        // Sub Image Gen at M5U
        return { x: nodes[3].x, segStartX: nodes[3].x, color: st.color, tag: `FLUX IMG ${Math.round(ratio * 100)}%`, activeNode: 3 };
      }

      function roundRect(c, x, y, w, h, r, fill, stroke) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.arcTo(x + w, y, x + w, y + h, r);
        c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r);
        c.arcTo(x, y, x + w, y, r);
        c.closePath();
        if (fill) c.fill();
        if (stroke) c.stroke();
      }

      function startSimulation(simMode) {
        mode = simMode;
        const hitPlan = computePlan(true);
        const missPlan = computePlan(false);
        const primaryPlan = cacheMode === 'hit' ? hitPlan : missPlan;

        container.querySelector('#xr-mode-badge').textContent =
          mode === 'race' ? 'DUAL RACE: HIT vs MISS' : `SINGLE TRACE · ${cacheMode.toUpperCase()}`;

        runState = {
          startPerf: performance.now(),
          hitPlan,
          missPlan,
          primaryPlan,
          singleSimMs: 0,
          hitSimMs: 0,
          missSimMs: 0,
          done: false,
        };
      }

      function tick() {
        if (App.state.activeModule === 'prompt-xray') {
          if (runState && !runState.done) {
            const elapsedMs = (performance.now() - runState.startPerf) * speedMult;
            // Map real elapsed ms directly to simulated ms (scaled gently so even 8s runs finish smoothly in ~4-5s)
            const simClock = elapsedMs * 1.15;

            if (mode === 'race') {
              runState.hitSimMs = Math.min(runState.hitPlan.totalMs, simClock);
              runState.missSimMs = Math.min(runState.missPlan.totalMs, simClock);
              const maxT = Math.max(runState.hitPlan.totalMs, runState.missPlan.totalMs);
              container.querySelector('#xr-clock').textContent = `${Math.round(Math.min(simClock, maxT))} ms`;
              container.querySelector('#xr-live-phase').textContent =
                runState.hitSimMs >= runState.hitPlan.totalMs && runState.missSimMs < runState.missPlan.totalMs
                  ? '⚡ Cache HIT 완료! Cache MISS는 아직 Prefill/Decode 진행 중...'
                  : simClock >= maxT
                  ? '✅ 동시 레이스 완료! 아래 워터폴에서 TTFT 차이를 확인하세요.'
                  : '🚀 Cache HIT vs MISS 동시 패킷 전송 중...';
              if (simClock >= maxT) runState.done = true;
            } else {
              runState.singleSimMs = Math.min(runState.primaryPlan.totalMs, simClock);
              container.querySelector('#xr-clock').textContent = `${Math.round(runState.singleSimMs)} ms`;
              const curStage = runState.primaryPlan.stages.find((s) => runState.singleSimMs >= s.startMs && runState.singleSimMs < s.endMs);
              container.querySelector('#xr-live-phase').textContent = curStage
                ? `진행 중: ${curStage.label}`
                : '✅ 요청 완료 — E2E 응답 수신 완료';
              if (simClock >= runState.primaryPlan.totalMs) runState.done = true;
            }

            renderWaterfall({
              single: runState.singleSimMs,
              hit: runState.hitSimMs,
              miss: runState.missSimMs,
            });
          }
          drawCanvas();
        }
        rafId = requestAnimationFrame(tick);
      }

      // Bindings
      container.querySelectorAll('.xr-net-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          network = btn.dataset.xrNet;
          container.querySelectorAll('.xr-net-btn').forEach((b) => {
            const on = b.dataset.xrNet === network;
            b.className = on
              ? 'xr-net-btn py-2 px-2.5 rounded-xl text-xs font-semibold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 transition cursor-pointer'
              : 'xr-net-btn py-2 px-2.5 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer';
          });
          startSimulation(mode);
        });
      });

      container.querySelectorAll('.xr-cache-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          cacheMode = btn.dataset.xrCache;
          container.querySelectorAll('.xr-cache-btn').forEach((b) => {
            const on = b.dataset.xrCache === cacheMode;
            b.className = on
              ? `xr-cache-btn py-2 px-2.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  cacheMode === 'hit'
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                }`
              : 'xr-cache-btn py-2 px-2.5 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 transition cursor-pointer';
          });
          startSimulation('single');
        });
      });

      container.querySelectorAll('.xr-spd-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          speedMult = Number(btn.dataset.xrSpd);
          container.querySelectorAll('.xr-spd-btn').forEach((b) => {
            const on = Number(b.dataset.xrSpd) === speedMult;
            b.className = on
              ? 'xr-spd-btn py-2 rounded-xl font-mono text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer'
              : 'xr-spd-btn py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer';
          });
        });
      });

      container.querySelectorAll('.xr-sc-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          scenarioKey = btn.dataset.xrSc;
          container.querySelectorAll('.xr-sc-btn').forEach((b) => {
            const on = b.dataset.xrSc === scenarioKey;
            b.className = on
              ? 'xr-sc-btn px-3 py-1.5 rounded-xl text-xs font-semibold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 transition cursor-pointer'
              : 'xr-sc-btn px-3 py-1.5 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer';
          });
          container.querySelector('#xr-sc-desc').textContent = SCENARIOS[scenarioKey].desc;
          startSimulation(mode);
        });
      });

      container.querySelector('#xr-send-btn').addEventListener('click', () => startSimulation('single'));
      container.querySelector('#xr-race-btn').addEventListener('click', () => startSimulation('race'));

      App.on('memory:update', ({ estimatedTps, primaryModelName }) => {
        const el = container.querySelector('#xr-synced-tps');
        if (el) el.textContent = `연동: ${(primaryModelName || 'Qwen3.5').split(' ')[0]} · ${estimatedTps} tok/s`;
      });

      // Initial preview waterfall & idle canvas
      const initHit = computePlan(true);
      const initMiss = computePlan(false);
      renderWaterfall({ single: initHit.totalMs, hit: initHit.totalMs, miss: initMiss.totalMs });
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(tick);
    },
  };
})(window.ClusterApp);
