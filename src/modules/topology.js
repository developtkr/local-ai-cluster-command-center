// ============================================================================
// MODULE 03: LIVE 3-TIER TRAFFIC SIMULATOR (Baseline Section 3)
// ============================================================================
(function (App) {
  const simScenarios = {
    lan: {
      title: '집 내부망 코딩 & 대형 LLM 추론',
      latency: '~1.2 ms',
      desc: 'M4 맥북에서 보낸 API 요청이 M1 게이트웨이(LiteLLM)를 거쳐 M5 Ultra MLX 서버로 전달됩니다.',
      m4: 'CODING CLIENT',
      m1: 'LiteLLM Routing',
      m5: 'MLX STREAMING',
      packets: [
        { path: 'sim-m4-m1', color: '#ffb020', speed: 0.013, rev: false },
        { path: 'sim-m1-m5', color: '#10f5a0', speed: 0.015, rev: false },
        { path: 'sim-m1-m5', color: '#00e5ff', speed: 0.017, rev: true },
        { path: 'sim-m4-m1', color: '#00e5ff', speed: 0.015, rev: true },
      ],
      logs: [
        '[M4] POST http://m1-gw.local:4000/v1/chat',
        '[M1] LiteLLM -> M5 Ultra (10GbE LAN)',
        '[M5U] KV Cache 92% Hit · 64.2 tok/s',
      ],
    },
    hybrid: {
      title: '대형 LLM + 서브 이미지 생성(ComfyUI) 병렬',
      latency: '~1.5 ms',
      desc: '256GB 통합 메모리 덕분에 대형 LLM(160GB)을 유지한 채 ComfyUI/Flux(28GB)를 동시에 돌립니다.',
      m4: 'CHAT + IMG UI',
      m1: 'Multi-Route Proxy',
      m5: 'LLM + COMFYUI',
      packets: [
        { path: 'sim-m4-m1', color: '#ffb020', speed: 0.012, rev: false },
        { path: 'sim-m1-m5', color: '#10f5a0', speed: 0.014, rev: false },
        { path: 'sim-m5-loop', color: '#00e5ff', speed: 0.018, rev: false },
        { path: 'sim-m5-loop', color: '#b388ff', speed: 0.014, rev: true },
      ],
      logs: [
        '[M5U] VRAM: LLM(160G) + KV(32G) + Flux(28G)',
        '[M5U] Within 224GB Limit — Zero Swap',
        '[M4] 1024x1024 PNG received via 10GbE',
      ],
    },
    vpn: {
      title: '외부 카페/회사 Tailscale 원격 접속',
      latency: '~22 ms',
      desc: '외부에서도 Tailscale WireGuard 암호화 터널로 M1 서브넷 라우터를 거쳐 집 M5 Ultra에 접속합니다.',
      m4: 'REMOTE (CAFE)',
      m1: 'Tailscale Router',
      m5: 'MLX STREAMING',
      packets: [
        { path: 'sim-m4-vpn', color: '#b388ff', speed: 0.009, rev: false },
        { path: 'sim-m1-m5', color: '#10f5a0', speed: 0.014, rev: false },
        { path: 'sim-m1-m5', color: '#00e5ff', speed: 0.015, rev: true },
        { path: 'sim-m4-vpn', color: '#00e5ff', speed: 0.01, rev: true },
      ],
      logs: [
        '[M4] MagicDNS: m1-gw.tailnet resolved',
        '[VPN] WireGuard E2E Tunnel (22ms)',
        '[M5U] Streaming tokens to remote M4',
      ],
    },
    reboot: {
      title: 'M5 Ultra 모델 교체 / 재부팅 중 무중단 유지',
      latency: 'Fallback OK',
      desc: 'M5 Ultra가 모델을 교체하거나 재부팅하는 동안에도 M1 게이트웨이(Open WebUI/DB)는 살아있어 클라우드 API로 자동 우회합니다.',
      m4: 'SEAMLESS UI',
      m1: 'CLOUD FALLBACK',
      m5: 'RELOADING MODEL',
      packets: [
        { path: 'sim-m4-m1', color: '#ffb020', speed: 0.012, rev: false },
        { path: 'sim-m4-m1', color: '#10f5a0', speed: 0.012, rev: true },
      ],
      logs: [
        '[M5U] Unloading model / restarting...',
        '[M1] Open WebUI & DB 100% Online',
        '[M1] Auto-fallback to Cloud API active',
      ],
    },
    offline: {
      title: '비행기/오프라인 M4 단독 비상 모드',
      latency: '0.0 ms (Local)',
      desc: '인터넷이 끊긴 환경에서는 M4 맥북 자체 24GB 통합 메모리로 14B~32B Q4 양자화 모델을 구동합니다.',
      m4: 'LOCAL 24GB Q4',
      m1: 'STANDBY (~6W)',
      m5: 'IDLE',
      packets: [{ path: 'sim-m4-loop', color: '#ffb020', speed: 0.015, rev: false }],
      logs: [
        '[M4] Offline detected -> Local MLX mode',
        '[M4] Running 14B-Q4 @ 21.5 tok/s',
        '[M4] Ready to sync when back online',
      ],
    },
  };

  let rafId = null;
  let simPackets = [];

  App.modules.topology = {
    render(container) {
      container.innerHTML = `
        <div class="space-y-6">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-cyan-400 uppercase tracking-widest">03 // Live 3-Tier Traffic Simulator</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">3단 역할 분리 실시간 트래픽 시뮬레이터</h2>
              <p class="text-sm text-slate-400 mt-1">M4(클라이언트) → M1(24/7 게이트웨이) → M5 Ultra(256GB 추론 서버)의 5가지 실전 운용 시나리오를 확인하세요.</p>
            </div>
            <button id="jump-prompt-xray" class="px-3.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 font-mono text-xs font-bold text-emerald-300 transition cursor-pointer shrink-0">
              ⚡ Module B 프롬프트 X-Ray 워터폴로 이동 →
            </button>
          </div>

          <div class="glass-panel rounded-3xl p-4 sm:p-6 space-y-5">
            <div class="flex flex-wrap gap-2" id="scenario-buttons">
              <button data-scenario="lan" class="scenario-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 transition cursor-pointer">1. 집 내부망 코딩 & 대형 LLM</button>
              <button data-scenario="hybrid" class="scenario-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">2. LLM + ComfyUI 병렬</button>
              <button data-scenario="vpn" class="scenario-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">3. 외부 카페 Tailscale 접속</button>
              <button data-scenario="reboot" class="scenario-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">4. M5U 모델 교체 중 무중단</button>
              <button data-scenario="offline" class="scenario-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">5. 비행기/오프라인 M4 단독</button>
            </div>

            <div class="grid grid-cols-1 xl:grid-cols-12 gap-5">
              <!-- Topology SVG -->
              <div class="xl:col-span-8 rounded-2xl bg-[#060910] border border-white/10 p-3 flex items-center justify-center">
                <svg viewBox="0 0 820 340" class="w-full h-auto select-none">
                  <rect x="275" y="20" width="525" height="300" rx="18" fill="rgba(15,23,42,0.35)" stroke="rgba(0,229,255,0.2)" stroke-dasharray="6 5" />
                  <text x="295" y="44" fill="#64748b" font-family="JetBrains Mono" font-size="10.5">HOME LOCAL NETWORK (10GbE / 1GbE)</text>

                  <path id="sim-m4-m1" d="M 185 175 L 345 175" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3" />
                  <path id="sim-m4-vpn" d="M 125 120 C 175 45, 355 45, 410 120" fill="none" stroke="rgba(179,136,255,0.22)" stroke-width="2.5" stroke-dasharray="6 5" />
                  <path id="sim-m1-m5" d="M 480 175 L 620 175" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="3.5" />
                  <path id="sim-m5-loop" d="M 700 105 C 755 55, 795 105, 755 145" fill="none" stroke="rgba(0,229,255,0.18)" stroke-width="2.5" />
                  <path id="sim-m4-loop" d="M 105 235 C 65 295, 175 295, 145 235" fill="none" stroke="rgba(255,176,32,0.2)" stroke-width="2.5" />

                  <g id="sim-packet-layer"></g>

                  <!-- M4 -->
                  <g transform="translate(50, 120)">
                    <rect x="0" y="0" width="135" height="110" rx="14" fill="#0d121d" stroke="#ffb020" stroke-width="1.8" />
                    <text x="67" y="42" text-anchor="middle" fill="#ffffff" font-family="Space Grotesk" font-size="13" font-weight="700">M4 MacBook</text>
                    <text x="67" y="62" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="10">24GB · Client</text>
                    <text id="sim-m4-txt" x="67" y="88" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono" font-size="9">ACTIVE CLIENT</text>
                  </g>

                  <!-- M1 -->
                  <g transform="translate(345, 120)">
                    <rect x="0" y="0" width="135" height="110" rx="14" fill="#0d121d" stroke="#10f5a0" stroke-width="1.8" />
                    <text x="67" y="42" text-anchor="middle" fill="#ffffff" font-family="Space Grotesk" font-size="13" font-weight="700">M1 Mac mini</text>
                    <text x="67" y="62" text-anchor="middle" fill="#10f5a0" font-family="JetBrains Mono" font-size="10">16GB · 24/7 GW</text>
                    <text id="sim-m1-txt" x="67" y="88" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono" font-size="9">LiteLLM + WebUI</text>
                  </g>

                  <!-- M5U -->
                  <g transform="translate(620, 105)">
                    <rect x="0" y="0" width="150" height="135" rx="16" fill="#0a1324" stroke="#00e5ff" stroke-width="2.2" />
                    <text x="75" y="46" text-anchor="middle" fill="#ffffff" font-family="Space Grotesk" font-size="14" font-weight="700">M5 Ultra Studio</text>
                    <text x="75" y="66" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="10">256GB · 1,228 GB/s</text>
                    <text x="75" y="86" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono" font-size="9.5">MLX / ComfyUI</text>
                    <text id="sim-m5-txt" x="75" y="114" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="9.5" font-weight="700">MLX STREAMING</text>
                  </g>
                </svg>
              </div>

              <!-- Telemetry HUD -->
              <div class="xl:col-span-4 glass-card rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div class="space-y-2.5">
                  <div class="flex items-center justify-between">
                    <span class="font-mono text-[10px] text-cyan-400">LIVE SCENARIO HUD</span>
                    <span id="sim-latency" class="font-mono text-xs font-bold text-emerald-300 tabular-nums">~1.2 ms</span>
                  </div>
                  <h3 id="sim-title" class="text-base font-bold text-white">집 내부망 코딩 & 대형 LLM 추론</h3>
                  <p id="sim-desc" class="text-xs text-slate-400 leading-relaxed"></p>
                </div>
                <div class="rounded-xl bg-black/50 border border-white/10 p-3 font-mono text-[11px] space-y-1.5 text-slate-300" id="sim-logs"></div>
              </div>
            </div>
          </div>

          <!-- Architectural Principle Summary Cards -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="glass-card rounded-2xl p-4 border-amber-500/20">
              <div class="font-mono text-[10px] text-amber-400 uppercase font-bold">TIER 1 // CLIENT</div>
              <div class="text-sm font-bold text-white mt-1">M4 MacBook (24GB · 120 GB/s)</div>
              <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">일상 개발·브라우저·IDE 집중. 오프라인/비행 시에만 14B~32B 경량 Q4 모델 비상 로컬 실행.</p>
            </div>
            <div class="glass-card rounded-2xl p-4 border-emerald-500/20">
              <div class="font-mono text-[10px] text-emerald-400 uppercase font-bold">TIER 2 // 24/7 GATEWAY</div>
              <div class="text-sm font-bold text-white mt-1">M1 Mac mini (16GB · ~6W)</div>
              <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">LiteLLM, Open WebUI, Vector DB, Tailscale 라우터를 6W 초저전력으로 무중단 상시 유지.</p>
            </div>
            <div class="glass-card rounded-2xl p-4 border-cyan-500/25">
              <div class="font-mono text-[10px] text-cyan-400 uppercase font-bold">TIER 3 // HEAVY INFERENCE</div>
              <div class="text-sm font-bold text-white mt-1">M5 Ultra (256GB · 1,228 GB/s)</div>
              <p class="text-xs text-slate-400 mt-1.5 leading-relaxed">헤드리스 전담 서버. 대형 MoE LLM + 롱컨텍스트 KV 캐시 + ComfyUI 서브 이미지 생성 독점 수행.</p>
            </div>
          </div>
        </div>
      `;

      const simPacketLayer = container.querySelector('#sim-packet-layer');

      function setSimScenario(key) {
        const sc = simScenarios[key];
        container.querySelectorAll('.scenario-btn').forEach((b) => {
          const active = b.dataset.scenario === key;
          b.className = active
            ? 'scenario-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 transition cursor-pointer'
            : 'scenario-btn px-3 py-2 rounded-xl text-xs font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer';
        });
        container.querySelector('#sim-title').textContent = sc.title;
        container.querySelector('#sim-latency').textContent = sc.latency;
        container.querySelector('#sim-desc').textContent = sc.desc;
        container.querySelector('#sim-m4-txt').textContent = sc.m4;
        container.querySelector('#sim-m1-txt').textContent = sc.m1;
        container.querySelector('#sim-m5-txt').textContent = sc.m5;
        container.querySelector('#sim-logs').innerHTML = sc.logs
          .map((l) => `<div><span class="text-cyan-400 mr-1.5">›</span>${l}</div>`)
          .join('');

        simPacketLayer.innerHTML = '';
        simPackets = sc.packets.map((p, idx) => {
          const pathEl = container.querySelector('#' + p.path);
          const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          c.setAttribute('r', '5.5');
          c.setAttribute('fill', p.color);
          simPacketLayer.appendChild(c);
          return { pathEl, len: pathEl.getTotalLength(), c, t: (idx * 0.25) % 1, speed: p.speed, rev: p.rev };
        });
      }

      function animateSim() {
        if (App.state.activeModule === 'topology') {
          simPackets.forEach((p) => {
            p.t = (p.t + p.speed) % 1;
            const pt = p.pathEl.getPointAtLength(p.rev ? p.len * (1 - p.t) : p.len * p.t);
            p.c.setAttribute('cx', pt.x);
            p.c.setAttribute('cy', pt.y);
          });
        }
        rafId = requestAnimationFrame(animateSim);
      }

      container.querySelectorAll('.scenario-btn').forEach((b) =>
        b.addEventListener('click', () => setSimScenario(b.dataset.scenario))
      );
      container.querySelector('#jump-prompt-xray').addEventListener('click', () => App.navigateTo('prompt-xray'));

      setSimScenario('lan');
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(animateSim);
    },
  };
})(window.ClusterApp);
