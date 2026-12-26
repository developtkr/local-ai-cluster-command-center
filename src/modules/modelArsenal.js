// ============================================================================
// MODULE F: 2026 MODEL ARSENAL & 256GB COMPATIBILITY MATRIX
// ============================================================================
(function (App) {
  const FILTERS = [
    { id: 'all', label: '전체 보기' },
    { id: 'best', label: '🥇 256GB 베스트 픽' },
    { id: 'coding', label: '💻 코딩 에이전트' },
    { id: 'reasoning', label: '🧠 대형 추론 MoE' },
    { id: 'vision', label: '👁️ VLM · 이미지' },
    { id: 'rag', label: '🔍 RAG 임베딩' },
    { id: 'm4', label: '📱 M4 24GB 오프라인' },
    { id: 'over256', label: '⛔ 512GB+ 한계 참고' },
  ];

  const TONE_BADGE = {
    emerald: 'bg-emerald-500/15 border-emerald-400/45 text-emerald-300',
    cyan: 'bg-cyan-500/15 border-cyan-400/45 text-cyan-200',
    amber: 'bg-amber-500/15 border-amber-400/45 text-amber-200',
    violet: 'bg-violet-500/15 border-violet-400/45 text-violet-200',
    coral: 'bg-red-500/15 border-red-400/50 text-red-300',
  };

  App.modules['model-arsenal'] = {
    render(container) {
      let curFilter = 'all';
      let searchQuery = '';
      let sortBy = 'recommended';

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE F // 2026 Open-Weight Model Arsenal</span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 font-mono text-[10px] font-bold text-emerald-300">UPDATED DEC 2026</span>
              </div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">2026 최신 로컬 모델 아스널 & 256GB 호환성 매트릭스</h2>
              <p class="text-sm text-slate-400 mt-1">Apple Silicon MLX(<code class="text-cyan-300">mlx-community</code>) 기준 256GB M5 Ultra(1,228 GB/s)와 24GB M4 맥북에 최적화된 최신 오픈웨이트 모델 추천 리스트입니다.</p>
            </div>
            <div class="flex flex-wrap gap-2 shrink-0">
              <button id="ma-go-showdown" class="px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 font-mono text-xs font-bold text-amber-200 transition cursor-pointer whitespace-nowrap">
                ⚔️ 다각도 성능 비교 (H) →
              </button>
              <button id="ma-go-tetris" class="btn-cta-ink px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 font-mono text-xs shadow-lg hover:brightness-110 transition cursor-pointer whitespace-nowrap">
                🧱 256GB 메모리 테트리스 →
              </button>
            </div>
          </div>

          <!-- 2026 Recommended One-Click Squads -->
          <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="font-mono text-[11px] text-amber-300 font-bold uppercase">2026 RECOMMENDED 256GB SQUAD RECIPES</div>
                <h3 class="text-base font-bold text-white">목적별 256GB 원클릭 추천 모델 조합 (클릭 시 Module A 메모리 테트리스에 즉시 적재)</h3>
              </div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              ${App.RECOMMENDED_SQUADS.filter((sq) => sq.id !== 'extreme-397b-stress')
                .map((sq) => {
                  const pills = sq.ids
                    .map((id) => App.MODEL_CATALOG.find((m) => m.id === id))
                    .filter(Boolean)
                    .map(
                      (m) =>
                        `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/50 border border-white/10 font-mono text-[9.5px] text-slate-200"><span class="w-1.5 h-1.5 rounded-full" style="background:${m.color}"></span>${m.short}</span>`
                    )
                    .join('');
                  return `
                    <div class="glass-card rounded-2xl p-3.5 flex flex-col justify-between gap-3">
                      <div class="space-y-2">
                        <div class="flex items-start justify-between gap-2">
                          <div class="text-xs font-bold text-white leading-snug">${sq.name}</div>
                        </div>
                        <div class="inline-block px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-400/30 font-mono text-[10px] font-bold text-cyan-300 tabular-nums">${sq.badge}</div>
                        <p class="text-[11.5px] text-slate-400 leading-relaxed">${sq.desc}</p>
                        <div class="flex flex-wrap gap-1 pt-0.5">${pills}</div>
                      </div>
                      <button data-load-sq="${sq.id}" class="ma-load-sq-btn w-full py-2 rounded-xl bg-white/10 hover:bg-cyan-500/25 border border-white/15 hover:border-cyan-400/50 font-mono text-[11px] font-bold text-cyan-200 transition cursor-pointer">
                        ⚡ 이 스쿼드 테트리스에 적재
                      </button>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>

          <!-- Filter + Search + Sort Bar -->
          <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-5 overflow-hidden">
            <div class="flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-3 border-b border-white/10 pb-4 min-w-0">
              <div class="flex flex-wrap gap-1.5 min-w-0" id="ma-filter-bar">
                ${FILTERS.map(
                  (f) =>
                    `<button data-ma-f="${f.id}" class="ma-filter-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                      f.id === curFilter
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }">${f.label}</button>`
                ).join('')}
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <input id="ma-search" type="text" placeholder="모델·벤더·HF ID 검색..." class="w-48 px-3 py-1.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white placeholder-slate-500 focus:border-cyan-400 outline-none" />
                <select id="ma-sort" class="px-2.5 py-1.5 rounded-xl bg-black/50 border border-white/15 font-mono text-xs text-slate-200 outline-none cursor-pointer">
                  <option value="recommended">추천순</option>
                  <option value="tps">예상 tok/s 빠른순</option>
                  <option value="light">메모리 경량순</option>
                  <option value="heavy">메모리 대형순</option>
                </select>
              </div>
            </div>

            <!-- Section 1: M5 Ultra 256GB Model Grid -->
            <div id="ma-m5-section" class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="font-mono text-[11px] text-cyan-300 font-bold uppercase">NODE A // M5 ULTRA 256GB (1,228 GB/S) RECOMMENDED MODELS</div>
                <span id="ma-m5-count" class="font-mono text-[11px] text-slate-400 tabular-nums">12 models</span>
              </div>
              <div id="ma-m5-grid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"></div>
            </div>

            <!-- Section 2: M4 MacBook 24GB Offline Models -->
            <div id="ma-m4-section" class="space-y-3 pt-4 border-t border-white/10">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-mono text-[11px] text-amber-300 font-bold uppercase">NODE C // M4 MACBOOK 24GB (120 GB/S) OFFLINE / AIRPLANE PICKS</div>
                  <div class="text-xs text-slate-400">비행기·외부 인터넷 단절 시 M4 맥북 단독으로 40+ tok/s를 뽑아주는 2026 초경량 MoE 추천</div>
                </div>
              </div>
              <div id="ma-m4-grid" class="grid grid-cols-1 md:grid-cols-3 gap-4"></div>
            </div>

            <!-- Section 3: 512GB+ Reference (Transparently Showing 256GB Ceiling) -->
            <div id="ma-over-section" class="space-y-3 pt-4 border-t border-white/10">
              <div>
                <div class="font-mono text-[11px] text-red-400 font-bold uppercase">REFERENCE // 256GB 물리 한계 초과 (512GB+ Mac Studio 전용 모델)</div>
                <div class="text-xs text-slate-400">아래 초대형 4-bit 모델은 256GB를 초과하므로 스왑 붕괴를 피하기 위해 256GB 대체 스윗스팟 모델을 선택하세요.</div>
              </div>
              <div class="w-full min-w-0 overflow-x-auto rounded-2xl border border-red-500/20 bg-black/40">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-white/10 font-mono text-[10.5px] text-slate-400 uppercase bg-black/40">
                      <th class="py-3 px-3">모델명</th>
                      <th class="py-3 px-3">파라미터</th>
                      <th class="py-3 px-3">4-bit 크기</th>
                      <th class="py-3 px-3">권장 RAM</th>
                      <th class="py-3 px-3">256GB 대안 & 이유</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-white/5">
                    ${App.OVER_256G_REFERENCE.map(
                      (r) => `
                        <tr class="hover:bg-white/[0.02]">
                          <td class="py-3 px-3 font-bold text-red-200">${r.name}</td>
                          <td class="py-3 px-3 font-mono text-slate-300">${r.params}</td>
                          <td class="py-3 px-3 font-mono text-red-400 font-bold tabular-nums whitespace-nowrap">~${r.gb4bit} GB</td>
                          <td class="py-3 px-3 font-mono text-amber-300">${r.reqRam}</td>
                          <td class="py-3 px-3 text-slate-400">${r.reason}</td>
                        </tr>
                      `
                    ).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `;

      function renderLists() {
        const q = searchQuery.trim().toLowerCase();
        const loadedIds = App.state.activeModelIds || [];

        const showM5 = curFilter !== 'm4' && curFilter !== 'over256';
        const showM4 = curFilter === 'all' || curFilter === 'm4';
        const showOver = curFilter === 'all' || curFilter === 'over256';

        container.querySelector('#ma-m5-section').classList.toggle('hidden', !showM5);
        container.querySelector('#ma-m4-section').classList.toggle('hidden', !showM4);
        container.querySelector('#ma-over-section').classList.toggle('hidden', !showOver);

        if (showM5) {
          let list = App.MODEL_CATALOG.filter((m) => {
            const matchFilter = curFilter === 'all' || (m.tags && m.tags.includes(curFilter));
            const matchQuery =
              !q ||
              m.name.toLowerCase().includes(q) ||
              m.vendor.toLowerCase().includes(q) ||
              m.hfId.toLowerCase().includes(q) ||
              m.desc.toLowerCase().includes(q);
            return matchFilter && matchQuery;
          });

          if (sortBy === 'tps') {
            list = [...list].sort((a, b) => App.calcModelTps(b) - App.calcModelTps(a));
          } else if (sortBy === 'light') {
            list = [...list].sort((a, b) => a.gb - b.gb);
          } else if (sortBy === 'heavy') {
            list = [...list].sort((a, b) => b.gb - a.gb);
          }

          container.querySelector('#ma-m5-count').textContent = `${list.length} models`;
          const grid = container.querySelector('#ma-m5-grid');

          if (list.length === 0) {
            grid.innerHTML = `<div class="col-span-full py-10 text-center font-mono text-xs text-slate-500">검색 조건에 맞는 모델이 없습니다.</div>`;
          } else {
            grid.innerHTML = list
              .map((m) => {
                const isLoaded = loadedIds.includes(m.id);
                const estTps = App.calcModelTps(m, 4);
                const memPct = Math.min(100, Math.round((m.gb / 256) * 100));
                const badgeCls = TONE_BADGE[m.tierTone] || TONE_BADGE.cyan;
                const cmd =
                  m.type === 'image'
                    ? `# ComfyUI MPS GGUF checkpoint: ${m.hfId}\npython main.py --listen 0.0.0.0 --port 8188 --highvram`
                    : m.id === 'deepseek-v41-flash'
                    ? `omlx serve --model ${m.hfId} --engram-ssd-offload --ced-prefill --host 0.0.0.0 --port 8080`
                    : m.id === 'glm-53-flash' || m.id === 'qwen4-35b-a3b'
                    ? `omlx serve --model ${m.hfId} --host 0.0.0.0 --port 8080`
                    : `mlx_lm.server --model ${m.hfId} --host 0.0.0.0 --port 8080`;

                return `
                  <div class="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3.5 ${isLoaded ? 'border-cyan-400/50 bg-cyan-500/[0.05]' : ''}">
                    <div class="space-y-2.5">
                      <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                          <div class="font-mono text-[10px] text-slate-400">${m.vendor} · ${m.quant}</div>
                          <h4 class="text-sm font-bold text-white leading-snug mt-0.5">${m.name}</h4>
                        </div>
                        <span class="px-2 py-0.5 rounded-md border font-mono text-[9.5px] font-bold shrink-0 whitespace-nowrap ${badgeCls}">${m.tier}</span>
                      </div>

                      <!-- Spec Metrics Strip -->
                      <div class="grid grid-cols-3 gap-1.5 rounded-xl bg-black/45 border border-white/10 p-2 font-mono text-center tabular-nums">
                        <div>
                          <div class="text-[9px] text-slate-500">VRAM 점유</div>
                          <div class="text-xs font-bold text-white">${m.gb} GB</div>
                        </div>
                        <div>
                          <div class="text-[9px] text-slate-500">활성 / 총량</div>
                          <div class="text-xs font-bold text-cyan-300">${m.paramsActive}/${m.paramsTotal}</div>
                        </div>
                        <div>
                          <div class="text-[9px] text-slate-500">M5U 예상속도</div>
                          <div class="text-xs font-bold text-emerald-300">${estTps > 0 ? `${estTps} t/s` : m.contextMax}</div>
                        </div>
                      </div>

                      <!-- 256GB Occupancy Bar -->
                      <div class="space-y-1">
                        <div class="flex justify-between font-mono text-[9.5px] text-slate-400 tabular-nums">
                          <span>256GB 대비 점유율</span>
                          <span>${memPct}% (최대 ${m.contextMax})</span>
                        </div>
                        <div class="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                          <div class="h-full rounded-full" style="width:${memPct}%;background:${m.color}"></div>
                        </div>
                      </div>

                      <p class="text-xs text-slate-300 leading-relaxed">${m.desc}</p>
                      <div class="font-mono text-[10px] text-slate-500 truncate bg-black/40 border border-white/5 px-2 py-1 rounded-lg" title="${m.hfId}">${m.hfId}</div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                      <button data-ma-add="${m.id}" class="ma-add-btn py-2 px-2 rounded-xl font-mono text-[11px] font-bold border transition cursor-pointer ${
                        isLoaded
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                          : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-400/40 text-cyan-200'
                      }">
                        ${isLoaded ? '✓ 테트리스 상주 중' : '🧱 테트리스에 배치'}
                      </button>
                      <button data-ma-cmd="${encodeURIComponent(cmd)}" class="ma-cmd-btn py-2 px-2 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 font-mono text-[11px] font-semibold text-slate-200 transition cursor-pointer">
                        📋 실행 명령 복사
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('');

            grid.querySelectorAll('.ma-add-btn').forEach((btn) => {
              btn.addEventListener('click', () => {
                App.emit('tetris:add-model', { modelId: btn.dataset.maAdd, navigate: true });
              });
            });
            grid.querySelectorAll('.ma-cmd-btn').forEach((btn) => {
              btn.addEventListener('click', () => {
                App.copyText(decodeURIComponent(btn.dataset.maCmd), 'MLX / ComfyUI 실행 명령어가 복사되었습니다!');
              });
            });
          }
        }

        if (showM4) {
          const m4Grid = container.querySelector('#ma-m4-grid');
          m4Grid.innerHTML = App.M4_OFFLINE_MODELS.map((m) => {
            const pct = Math.round((m.gb / 24) * 100);
            const cmd = `mlx_lm.server --model ${m.hfId} --port 11434`;
            return `
              <div class="glass-card rounded-2xl p-4 border-amber-500/25 flex flex-col justify-between gap-3">
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono text-[10px] text-amber-300">${m.vendor}</span>
                    <span class="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-400/35 font-mono text-[10px] font-bold text-amber-200 tabular-nums">${m.gb}GB / 24GB</span>
                  </div>
                  <h4 class="text-sm font-bold text-white">${m.name}</h4>
                  <div class="flex items-center justify-between font-mono text-xs tabular-nums">
                    <span class="text-slate-400">${m.paramsTotal} (${m.paramsActive} 활성)</span>
                    <span class="text-emerald-300 font-bold">M4 ~${m.m4Tps} tok/s</span>
                  </div>
                  <div class="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                    <div class="h-full rounded-full bg-amber-400" style="width:${pct}%"></div>
                  </div>
                  <p class="text-xs text-slate-300 leading-relaxed">${m.desc}</p>
                  <div class="font-mono text-[10px] text-slate-500 truncate">${m.hfId}</div>
                </div>
                <button data-m4-cmd="${encodeURIComponent(cmd)}" class="ma-m4-cmd w-full py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 font-mono text-[11px] font-bold text-amber-200 transition cursor-pointer">
                  📋 M4 오프라인 실행 명령 복사
                </button>
              </div>
            `;
          }).join('');

          m4Grid.querySelectorAll('.ma-m4-cmd').forEach((btn) => {
            btn.addEventListener('click', () => {
              App.copyText(decodeURIComponent(btn.dataset.m4Cmd), 'M4 MacBook 오프라인 실행 명령어가 복사되었습니다!');
            });
          });
        }
      }

      container.querySelectorAll('.ma-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          curFilter = btn.dataset.maF;
          container.querySelectorAll('.ma-filter-btn').forEach((b) => {
            const on = b.dataset.maF === curFilter;
            b.className = on
              ? 'ma-filter-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
              : 'ma-filter-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer whitespace-nowrap bg-white/5 border-white/10 text-slate-300 hover:bg-white/10';
          });
          renderLists();
        });
      });

      container.querySelector('#ma-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderLists();
      });
      container.querySelector('#ma-sort').addEventListener('change', (e) => {
        sortBy = e.target.value;
        renderLists();
      });
      container.querySelectorAll('.ma-load-sq-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          App.emit('tetris:load-squad', { squadId: btn.dataset.loadSq, navigate: true });
        });
      });
      container.querySelector('#ma-go-tetris').addEventListener('click', () => App.navigateTo('memory-tetris'));
      container.querySelector('#ma-go-showdown').addEventListener('click', () => App.navigateTo('model-showdown'));

      App.on('memory:update', () => renderLists());

      renderLists();
    },
  };
})(window.ClusterApp);
