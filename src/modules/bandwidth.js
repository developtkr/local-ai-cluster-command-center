// ============================================================================
// MODULE 04: BANDWIDTH BOTTLENECK RACE & HIGHWAY PIPES (Baseline Section 4A)
// ============================================================================
(function (App) {
  const tokens = [
    'M5 ',
    'Ultra ',
    '단독 ',
    '추론은 ',
    '1,228 GB/s ',
    '풀 ',
    '대역폭을 ',
    '활용해 ',
    '병목 ',
    '없이 ',
    '압도적인 ',
    '속도로 ',
    '스트리밍됩니다.',
  ];

  App.modules.bandwidth = {
    render(container) {
      let rA = null;
      let rB = null;

      container.innerHTML = `
        <div class="space-y-6">
          <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-red-400 uppercase tracking-widest">04 // Bandwidth Bottleneck Race</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">대역폭 병목 레이스 — 왜 분산 클러스터링을 피하는가?</h2>
              <p class="text-sm text-slate-400 mt-1">대역폭 격차(1,228 vs 120 vs 68 GB/s)와 RDMA 미지원 때문에 메모리 분산보다 역할 분리형 3단 구조가 압도적으로 유리합니다.</p>
            </div>
            <button id="jump-memory-tetris" class="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 font-mono text-xs font-bold text-cyan-200 transition cursor-pointer shrink-0">
              🧱 Module A 256GB 메모리 테트리스 랩 →
            </button>
          </div>

          <!-- Interactive Bandwidth Race (Baseline Preserved) -->
          <div class="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base sm:text-lg font-bold text-white">M5 Ultra 단독 (1,228 GB/s) vs 3대 분산 클러스터링 속도 비교</h3>
                <p class="text-xs text-slate-400 mt-0.5">M4(120 GB/s)·M1(68 GB/s)을 메모리 합치기(Exo/Distributed MLX)로 묶으면 파이프라인 대기(Stall)로 속도가 1/3 토막 납니다.</p>
              </div>
              <button id="run-race-btn" class="btn-cta-ink px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 text-xs shadow-lg transition active:scale-95 cursor-pointer shrink-0 whitespace-nowrap">
                ▶ 토큰 생성 레이스 실행
              </button>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div class="rounded-2xl bg-black/45 border border-red-500/25 p-4 space-y-2.5">
                <div class="flex justify-between items-center">
                  <span class="text-xs font-bold text-red-300">❌ 분산 클러스터 (M5U+M4+M1 파이프라인)</span>
                  <span id="race-a-tps" class="font-mono text-sm font-bold text-red-400 tabular-nums">0.0 tok/s</span>
                </div>
                <div class="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div id="race-a-bar" class="h-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-150" style="width:0%"></div>
                </div>
                <div id="race-a-out" class="font-mono text-xs text-red-200/85 min-h-[56px]">실행 버튼을 눌러 비교해 보세요...</div>
                <div class="flex justify-between font-mono text-[10px] text-slate-500 pt-1 border-t border-white/5">
                  <span>병목: M1 68 GB/s + TCP Sync Stall</span>
                  <span id="race-a-time" class="tabular-nums">-- ms</span>
                </div>
              </div>

              <div class="rounded-2xl bg-black/45 border border-cyan-500/30 p-4 space-y-2.5">
                <div class="flex justify-between items-center">
                  <span class="text-xs font-bold text-cyan-300">✅ M5 Ultra 단독 (1,228 GB/s 로컬 추론)</span>
                  <span id="race-b-tps" class="font-mono text-sm font-bold text-cyan-300 tabular-nums">0.0 tok/s</span>
                </div>
                <div class="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div id="race-b-bar" class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-100" style="width:0%"></div>
                </div>
                <div id="race-b-out" class="font-mono text-xs text-cyan-100 min-h-[56px]">실행 버튼을 눌러 비교해 보세요...</div>
                <div class="flex justify-between font-mono text-[10px] text-slate-500 pt-1 border-t border-white/5">
                  <span>Zero-Hop Unified Memory · 0% Stall</span>
                  <span id="race-b-time" class="tabular-nums">-- ms</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Visual Bandwidth Highway Comparison Pipes -->
          <div class="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-mono text-[11px] text-cyan-400 uppercase font-bold">MEMORY BANDWIDTH HIGHWAY COMPARISON</div>
                <h3 class="text-base font-bold text-white mt-0.5">노드별 메모리 대역폭 물리 격차 (LLM Decode 속도 결정 요인)</h3>
              </div>
              <span class="font-mono text-xs text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2.5 py-1 rounded-lg">18.1× 격차</span>
            </div>

            <div class="space-y-3.5">
              <div class="space-y-1.5">
                <div class="flex justify-between font-mono text-xs">
                  <span class="text-cyan-300 font-bold">Node A — M5 Ultra (256GB Unified)</span>
                  <span class="text-white font-bold tabular-nums">1,228 GB/s (100% 기준)</span>
                </div>
                <div class="h-7 rounded-xl bg-slate-900 border border-cyan-400/30 overflow-hidden p-1">
                  <div class="h-full rounded-lg pipe-fast" style="width:100%"></div>
                </div>
              </div>

              <div class="space-y-1.5">
                <div class="flex justify-between font-mono text-xs">
                  <span class="text-amber-300 font-bold">Node C — M4 MacBook (24GB Unified)</span>
                  <span class="text-amber-200 tabular-nums">120 GB/s (9.8% · 1/10.2)</span>
                </div>
                <div class="h-7 rounded-xl bg-slate-900 border border-amber-400/25 overflow-hidden p-1">
                  <div class="h-full rounded-lg pipe-med" style="width:14%"></div>
                </div>
              </div>

              <div class="space-y-1.5">
                <div class="flex justify-between font-mono text-xs">
                  <span class="text-red-300 font-bold">Node B — M1 Mac mini (16GB Unified)</span>
                  <span class="text-red-300 tabular-nums">68 GB/s (5.5% · 1/18.1)</span>
                </div>
                <div class="h-7 rounded-xl bg-slate-900 border border-red-400/25 overflow-hidden p-1">
                  <div class="h-full rounded-lg pipe-slow" style="width:8.5%"></div>
                </div>
              </div>

              <div class="space-y-1.5">
                <div class="flex justify-between font-mono text-xs">
                  <span class="text-slate-400 font-bold">Interconnect — 10GbE LAN (Non-RDMA TCP)</span>
                  <span class="text-slate-400 tabular-nums">1.25 GB/s (0.1% · 1/982)</span>
                </div>
                <div class="h-5 rounded-lg bg-slate-900 border border-white/10 overflow-hidden p-1">
                  <div class="h-full rounded bg-slate-500/70" style="width:2%"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#run-race-btn').addEventListener('click', () => {
        clearInterval(rA);
        clearInterval(rB);
        let iA = 0;
        let iB = 0;
        const t0 = performance.now();
        const outA = container.querySelector('#race-a-out');
        const outB = container.querySelector('#race-b-out');
        const barA = container.querySelector('#race-a-bar');
        const barB = container.querySelector('#race-b-bar');
        const tpsA = container.querySelector('#race-a-tps');
        const tpsB = container.querySelector('#race-b-tps');
        const timeA = container.querySelector('#race-a-time');
        const timeB = container.querySelector('#race-b-time');

        outA.textContent = '';
        outB.textContent = '';
        barA.style.width = '0%';
        barB.style.width = '0%';
        timeA.textContent = 'Running...';
        timeB.textContent = 'Running...';

        rB = setInterval(() => {
          if (iB < tokens.length) {
            outB.textContent += tokens[iB++];
            barB.style.width = Math.round((iB / tokens.length) * 100) + '%';
            tpsB.textContent = (58 + Math.random() * 4).toFixed(1) + ' tok/s';
          } else {
            clearInterval(rB);
            tpsB.textContent = '60.4 tok/s';
            timeB.textContent = Math.round(performance.now() - t0) + ' ms (완료!)';
          }
        }, 70);

        rA = setInterval(() => {
          if (iA < tokens.length) {
            outA.textContent += tokens[iA++];
            barA.style.width = Math.round((iA / tokens.length) * 100) + '%';
            tpsA.textContent = (15 + Math.random() * 3).toFixed(1) + ' tok/s';
          } else {
            clearInterval(rA);
            tpsA.textContent = '17.1 tok/s';
            timeA.textContent = Math.round(performance.now() - t0) + ' ms (3.5× 지연)';
          }
        }, 240);
      });

      container.querySelector('#jump-memory-tetris').addEventListener('click', () => App.navigateTo('memory-tetris'));
    },
  };
})(window.ClusterApp);
