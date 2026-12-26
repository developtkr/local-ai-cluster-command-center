// ============================================================================
// MODULE C: M5 ULTRA ROI & KEPCO PROGRESSIVE ELECTRICITY LAB
// ============================================================================
(function (App) {
  const API_PRESETS = {
    flagship: {
      label: '플래그십 API (Claude Opus 4.6 / GPT-5 / Gemini Pro)',
      inUsd: 5.0,
      outUsd: 25.0,
      imgUsd: 0.045,
    },
    mid: {
      label: '미들티어 API (Claude Sonnet 4.6 / GPT-5-Mini급)',
      inUsd: 3.0,
      outUsd: 15.0,
      imgUsd: 0.03,
    },
    custom: {
      label: '직접 단가 입력',
      inUsd: 4.0,
      outUsd: 18.0,
      imgUsd: 0.035,
    },
  };

  // KEPCO Residential Low-Voltage Progressive Model (주택용 저압)
  function calcKepcoBill(kwh, isSummer) {
    const t1Max = isSummer ? 300 : 200;
    const t2Max = isSummer ? 450 : 400;
    const k = Math.max(0, kwh);

    let tier = 1;
    let basic = 910;
    if (k > t2Max) {
      tier = 3;
      basic = 7300;
    } else if (k > t1Max) {
      tier = 2;
      basic = 1600;
    }

    const k1 = Math.min(k, t1Max);
    const k2 = Math.max(0, Math.min(k, t2Max) - t1Max);
    const k3 = Math.max(0, k - t2Max);

    const energyCharge = k1 * 120.0 + k2 * 214.6 + k3 * 307.3;
    const climateCharge = k * 9.0; // 기후환경요금
    const fuelAdj = k * 5.0; // 연료비조정액
    const subtotal = basic + energyCharge + climateCharge + fuelAdj;
    const total = subtotal * 1.132; // 부가세 10% + 전력산업기반기금 3.2%

    return {
      kwh: k,
      tier,
      basic,
      energyCharge,
      climateCharge,
      fuelAdj,
      subtotal,
      total: Math.round(total),
      t1Max,
      t2Max,
    };
  }

  App.modules['roi-kepco'] = {
    render(container) {
      const cfg = {
        capexKRW: App.state.hardwareCostKRW || 14919000,
        inputMDay: 4.5,
        outputMDay: 1.2,
        evalMDay: 2.5,
        imgPerDay: 20,
        activeDays: 26,
        preset: 'flagship',
        inUsd: 5.0,
        outUsd: 25.0,
        imgUsd: 0.045,
        fxRate: 1380,
        baseHomeKwh: 320,
        isSummer: false,
        fullHours: 2.5,
        medHours: 6.0,
      };

      let hoverMonth = null;
      let latestMetrics = null;

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE C // ROI & KEPCO Progressive Tariff Lab</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">M5 Ultra '본전 뽑기' ROI & 한국 누진세 계산기</h2>
              <p class="text-sm text-slate-400 mt-1">기존 가정 전기사용량 위에 AI 클러스터의 <strong class="text-slate-200">한계 소비전력(Marginal kWh)</strong>을 얹어 한전 3단계 누진세와 클라우드 API 대비 손익분기점을 정밀 분석합니다.</p>
            </div>
            <div class="flex items-center gap-2">
              <button data-roi-season="normal" class="roi-season-btn px-3 py-2 rounded-xl font-mono text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer">기타계절 (200/400kWh)</button>
              <button data-roi-season="summer" class="roi-season-btn px-3 py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer">하계 7~8월 (300/450kWh)</button>
            </div>
          </div>

          <!-- Top 4 KPI Cards -->
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div class="glass-card rounded-2xl p-4 border-cyan-500/30">
              <div class="font-mono text-[10px] text-cyan-400 uppercase font-bold">BREAK-EVEN POINT (손익분기점)</div>
              <div id="roi-kpi-bep" class="font-mono text-2xl font-bold text-cyan-300 mt-1 tabular-nums">12.4개월</div>
              <div id="roi-kpi-bep-sub" class="text-[11px] text-slate-400 mt-0.5 tabular-nums">투자금 ₩14,919,000 회수 시점</div>
            </div>
            <div class="glass-card rounded-2xl p-4">
              <div class="font-mono text-[10px] text-amber-400 uppercase font-bold">월 추가 전기세 (한계요금)</div>
              <div id="roi-kpi-elec" class="font-mono text-2xl font-bold text-amber-300 mt-1 tabular-nums">+₩26,400</div>
              <div id="roi-kpi-elec-sub" class="font-mono text-[11px] text-slate-400 mt-0.5 tabular-nums">+78.2 kWh/월 · 2→3단계</div>
            </div>
            <div class="glass-card rounded-2xl p-4">
              <div class="font-mono text-[10px] text-emerald-400 uppercase font-bold">월간 순절감액 (클라우드 - 전기세)</div>
              <div id="roi-kpi-save" class="font-mono text-2xl font-bold text-emerald-300 mt-1 tabular-nums">+₩1,195,000</div>
              <div id="roi-kpi-save-sub" class="font-mono text-[11px] text-slate-400 mt-0.5 tabular-nums">동일 클라우드 API: ₩1,221,400/월</div>
            </div>
            <div class="glass-card rounded-2xl p-4 border-emerald-500/30 bg-emerald-500/5">
              <div class="font-mono text-[10px] text-emerald-300 uppercase font-bold">3년(36개월) 누적 ROI</div>
              <div id="roi-kpi-roi3" class="font-mono text-2xl font-bold text-white mt-1 tabular-nums">+188%</div>
              <div id="roi-kpi-roi3-sub" class="font-mono text-[11px] text-emerald-300 mt-0.5 tabular-nums">36개월 순이익 +₩28,100,000</div>
            </div>
          </div>

          <!-- Tier Jump Warning Banner -->
          <div id="roi-tier-banner" class="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2"></div>

          <!-- Main 12-Col Grid: Left 7 Cols Chart & KEPCO Meter, Right 5 Cols Controls -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <!-- Left 7 Cols: 48-Month Interactive Break-Even Chart + KEPCO Meter -->
            <div class="xl:col-span-7 space-y-5">
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="font-mono text-[11px] text-cyan-400 uppercase font-bold">1–48 MONTH CUMULATIVE TCO CURVE</div>
                    <h3 class="text-base font-bold text-white">로컬 클러스터 vs 클라우드 API 누적 지출 곡선</h3>
                  </div>
                  <div class="flex items-center gap-3 font-mono text-[11px]">
                    <span class="flex items-center gap-1.5 text-cyan-300"><span class="w-3 h-1 bg-cyan-400 rounded-full"></span>로컬 (장비+전기세)</span>
                    <span class="flex items-center gap-1.5 text-amber-300"><span class="w-3 h-1 bg-amber-400 rounded-full"></span>클라우드 API</span>
                  </div>
                </div>

                <div class="relative rounded-2xl bg-[#05080f] border border-white/10 p-2 overflow-hidden">
                  <canvas id="roi-chart" class="w-full block cursor-crosshair" style="height: 310px;"></canvas>
                  <div id="roi-tooltip" class="hidden pointer-events-none absolute top-3 left-3 rounded-xl bg-[#070d18]/95 border border-cyan-400/45 px-3 py-2 font-mono text-[11px] shadow-2xl space-y-0.5 tabular-nums"></div>
                </div>
              </div>

              <!-- KEPCO 3-Tier Progressive Meter & Breakdown -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="font-mono text-[11px] text-amber-400 uppercase font-bold">KEPCO RESIDENTIAL PROGRESSIVE METER</div>
                    <h3 class="text-base font-bold text-white">한전 주택용 누진 3구간 한계전력 시각화</h3>
                  </div>
                  <span id="roi-total-kwh-badge" class="font-mono text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2.5 py-1 rounded-lg tabular-nums">합계 398 kWh</span>
                </div>

                <div class="space-y-2">
                  <div class="relative h-9 rounded-xl bg-slate-900 border border-white/15 overflow-hidden flex">
                    <div id="roi-bar-home" class="h-full bg-slate-600/90 transition-all duration-200 flex items-center justify-center font-mono text-[10px] font-bold text-white overflow-hidden"></div>
                    <div id="roi-bar-cluster" class="h-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-200 flex items-center justify-center font-mono text-[10px] font-bold text-slate-950 overflow-hidden"></div>
                    <!-- Tier Threshold Lines (against 750 kWh max axis) -->
                    <div id="roi-t1-marker" class="absolute top-0 bottom-0 border-l-2 border-dashed border-emerald-400/80 pointer-events-none" style="left:26.7%"></div>
                    <div id="roi-t2-marker" class="absolute top-0 bottom-0 border-l-2 border-dashed border-red-400/90 pointer-events-none" style="left:53.3%"></div>
                  </div>
                  <div class="flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
                    <span>0 kWh</span>
                    <span id="roi-t1-lbl" class="text-emerald-300">1→2단계 (200kWh · ₩214.6)</span>
                    <span id="roi-t2-lbl" class="text-red-300">2→3단계 (400kWh · ₩307.3)</span>
                    <span>750 kWh</span>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div class="rounded-xl bg-black/45 border border-white/10 p-3">
                    <div class="font-mono text-[10px] text-slate-400">기존 가정 전기요금</div>
                    <div id="roi-bill-before" class="font-mono text-base font-bold text-slate-200 mt-0.5 tabular-nums">₩54,200</div>
                    <div id="roi-tier-before" class="font-mono text-[10px] text-slate-400 mt-0.5">2단계 적용</div>
                  </div>
                  <div class="rounded-xl bg-black/45 border border-amber-500/30 p-3">
                    <div class="font-mono text-[10px] text-amber-300">AI 클러스터 합산 요금</div>
                    <div id="roi-bill-after" class="font-mono text-base font-bold text-amber-200 mt-0.5 tabular-nums">₩80,600</div>
                    <div id="roi-tier-after" class="font-mono text-[10px] text-amber-300 mt-0.5">2단계 유지</div>
                  </div>
                  <div class="rounded-xl bg-black/45 border border-cyan-500/25 p-3">
                    <div class="font-mono text-[10px] text-cyan-300">클러스터 월 전력 구성</div>
                    <div id="roi-cluster-kwh" class="font-mono text-base font-bold text-cyan-200 mt-0.5 tabular-nums">78.2 kWh</div>
                    <div id="roi-cluster-breakdown" class="font-mono text-[10px] text-slate-400 mt-0.5">M5U 66.7 + M1/SW 11.5</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Right 5 Cols: Interactive Sliders & Pricing Controls -->
            <div class="xl:col-span-5 space-y-4">
              <!-- CapEx & Cloud API Pricing -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
                <div class="font-mono text-[11px] text-cyan-300 font-bold uppercase">1. HARDWARE CAPEX & CLOUD API RATE</div>

                <div class="space-y-2">
                  <div class="flex justify-between items-center text-xs">
                    <span class="text-slate-300 font-semibold">M5 Ultra 하드웨어 투자금 (원)</span>
                    <input id="roi-capex-num" type="number" step="10000" value="${cfg.capexKRW}" class="w-36 px-2.5 py-1 rounded-lg bg-black/55 border border-cyan-400/40 font-mono text-xs font-bold text-cyan-200 text-right tabular-nums outline-none" />
                  </div>
                  <input id="roi-capex-slider" type="range" min="8000000" max="25000000" step="100000" value="${cfg.capexKRW}" class="w-full" />
                </div>

                <!-- API Preset Buttons -->
                <div class="grid grid-cols-3 gap-1.5">
                  <button data-api-p="flagship" class="roi-api-btn py-2 px-2 rounded-xl text-[11px] font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer">플래그십 API</button>
                  <button data-api-p="mid" class="roi-api-btn py-2 px-2 rounded-xl text-[11px] font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer">미들티어 API</button>
                  <button data-api-p="custom" class="roi-api-btn py-2 px-2 rounded-xl text-[11px] font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer">직접 입력</button>
                </div>

                <div class="grid grid-cols-3 gap-2 font-mono text-[11px]">
                  <label class="space-y-1">
                    <span class="text-slate-400 text-[10px]">Input ($/1M)</span>
                    <input id="roi-in-usd" type="number" step="0.25" min="0" value="${cfg.inUsd}" class="w-full px-2 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white tabular-nums outline-none" />
                  </label>
                  <label class="space-y-1">
                    <span class="text-slate-400 text-[10px]">Output ($/1M)</span>
                    <input id="roi-out-usd" type="number" step="0.5" min="0" value="${cfg.outUsd}" class="w-full px-2 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white tabular-nums outline-none" />
                  </label>
                  <label class="space-y-1">
                    <span class="text-slate-400 text-[10px]">환율 (₩/$)</span>
                    <input id="roi-fx" type="number" step="10" min="900" max="2000" value="${cfg.fxRate}" class="w-full px-2 py-1.5 rounded-lg bg-black/50 border border-white/15 text-white tabular-nums outline-none" />
                  </label>
                </div>
              </div>

              <!-- Daily Workload Sliders -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3.5">
                <div class="flex items-center justify-between">
                  <div class="font-mono text-[11px] text-emerald-300 font-bold uppercase">2. DAILY AI WORKLOAD VOLUME</div>
                  <span id="roi-cloud-mo-tag" class="font-mono text-[11px] font-bold text-amber-300 tabular-nums">월 ₩0 상당</span>
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">일일 Input 토큰</span><span id="roi-v-in" class="text-cyan-300 font-bold tabular-nums">${cfg.inputMDay} M/일</span></div>
                  <input id="roi-sl-in" type="range" min="0.2" max="25" step="0.1" value="${cfg.inputMDay}" class="w-full" />
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">일일 Output 토큰</span><span id="roi-v-out" class="text-cyan-300 font-bold tabular-nums">${cfg.outputMDay} M/일</span></div>
                  <input id="roi-sl-out" type="range" min="0.1" max="8" step="0.1" value="${cfg.outputMDay}" class="w-full" />
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">배치 평가(Eval) 실행량</span><span id="roi-v-eval" class="text-violet-300 font-bold tabular-nums">${cfg.evalMDay} M/일</span></div>
                  <input id="roi-sl-eval" type="range" min="0" max="20" step="0.5" value="${cfg.evalMDay}" class="w-full" />
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">서브 이미지 생성 (Flux/SDXL)</span><span id="roi-v-img" class="text-violet-300 font-bold tabular-nums">${cfg.imgPerDay} 장/일</span></div>
                  <input id="roi-sl-img" type="range" min="0" max="150" step="5" value="${cfg.imgPerDay}" class="w-full" />
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">월 가동 일수</span><span id="roi-v-days" class="text-slate-200 font-bold tabular-nums">${cfg.activeDays} 일/월</span></div>
                  <input id="roi-sl-days" type="range" min="15" max="30" step="1" value="${cfg.activeDays}" class="w-full" />
                </div>
              </div>

              <!-- KEPCO Power Duty Cycle -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3.5">
                <div class="font-mono text-[11px] text-amber-300 font-bold uppercase">3. KEPCO 가정 전력 & M5U 가동 패턴</div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">기존 가정 월 전기사용량</span><span id="roi-v-home" class="text-amber-300 font-bold tabular-nums">${cfg.baseHomeKwh} kWh</span></div>
                  <input id="roi-sl-home" type="range" min="150" max="650" step="10" value="${cfg.baseHomeKwh}" class="w-full range-amber" />
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">M5U 풀로드 시간 (~420W)</span><span id="roi-v-full" class="text-red-300 font-bold tabular-nums">${cfg.fullHours} h/일</span></div>
                  <input id="roi-sl-full" type="range" min="0" max="12" step="0.5" value="${cfg.fullHours}" class="w-full range-coral" />
                </div>

                <div class="space-y-1">
                  <div class="flex justify-between font-mono text-xs"><span class="text-slate-300">M5U 중부하 시간 (~165W)</span><span id="roi-v-med" class="text-cyan-300 font-bold tabular-nums">${cfg.medHours} h/일</span></div>
                  <input id="roi-sl-med" type="range" min="0" max="16" step="0.5" value="${cfg.medHours}" class="w-full" />
                </div>

                <div class="rounded-xl bg-black/40 border border-white/10 px-3 py-2 flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                  <span id="roi-v-idle">M5U 유휴(15W): 15.5h/일</span>
                  <span class="text-emerald-300">M1 24h(6W) + SW(10W) 포함</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      const chartCanvas = container.querySelector('#roi-chart');
      const chartCtx = chartCanvas.getContext('2d');
      const tooltipEl = container.querySelector('#roi-tooltip');

      function recalc() {
        // Clamp hours <= 24
        if (cfg.fullHours + cfg.medHours > 24) {
          cfg.medHours = Math.max(0, 24 - cfg.fullHours);
          container.querySelector('#roi-sl-med').value = cfg.medHours;
        }
        const idleHours = Math.max(0, 24 - cfg.fullHours - cfg.medHours);

        // Monthly Cloud API Cost (KRW)
        const evalIn = cfg.evalMDay * 0.75;
        const evalOut = cfg.evalMDay * 0.25;
        const dailyUsd =
          (cfg.inputMDay + evalIn) * cfg.inUsd +
          (cfg.outputMDay + evalOut) * cfg.outUsd +
          cfg.imgPerDay * cfg.imgUsd;
        const monthlyCloudKRW = Math.round(dailyUsd * cfg.activeDays * cfg.fxRate);

        // Monthly Cluster Electricity (kWh)
        const m5DailyWh = cfg.fullHours * 420 + cfg.medHours * 165 + idleHours * 15;
        const m5MonthKwh = (m5DailyWh * 30) / 1000;
        const m1AndSwMonthKwh = ((6 + 10) * 24 * 30) / 1000; // 11.52 kWh/mo
        const clusterKwh = m5MonthKwh + m1AndSwMonthKwh;

        const before = calcKepcoBill(cfg.baseHomeKwh, cfg.isSummer);
        const after = calcKepcoBill(cfg.baseHomeKwh + clusterKwh, cfg.isSummer);
        const marginalElecKRW = Math.max(0, after.total - before.total);

        const monthlyNetSave = monthlyCloudKRW - marginalElecKRW;
        const bepMonths = monthlyNetSave > 0 ? cfg.capexKRW / monthlyNetSave : Infinity;
        const profit36 = monthlyNetSave * 36 - cfg.capexKRW;
        const roi36Pct = cfg.capexKRW > 0 ? (profit36 / cfg.capexKRW) * 100 : 0;

        latestMetrics = {
          capexKRW: cfg.capexKRW,
          monthlyCloudKRW,
          marginalElecKRW,
          monthlyNetSave,
          bepMonths,
          profit36,
          roi36Pct,
          clusterKwh,
          m5MonthKwh,
          m1AndSwMonthKwh,
          before,
          after,
        };

        // Update Labels
        container.querySelector('#roi-v-in').textContent = `${cfg.inputMDay.toFixed(1)} M/일`;
        container.querySelector('#roi-v-out').textContent = `${cfg.outputMDay.toFixed(1)} M/일`;
        container.querySelector('#roi-v-eval').textContent = `${cfg.evalMDay.toFixed(1)} M/일`;
        container.querySelector('#roi-v-img').textContent = `${cfg.imgPerDay} 장/일`;
        container.querySelector('#roi-v-days').textContent = `${cfg.activeDays} 일/월`;
        container.querySelector('#roi-v-home').textContent = `${cfg.baseHomeKwh} kWh`;
        container.querySelector('#roi-v-full').textContent = `${cfg.fullHours.toFixed(1)} h/일`;
        container.querySelector('#roi-v-med').textContent = `${cfg.medHours.toFixed(1)} h/일`;
        container.querySelector('#roi-v-idle').textContent = `M5U 유휴(15W): ${idleHours.toFixed(1)}h/일`;
        container.querySelector('#roi-cloud-mo-tag').textContent = `클라우드 월 ${App.fmtKRW(monthlyCloudKRW)}`;

        // Update KPIs
        const bepEl = container.querySelector('#roi-kpi-bep');
        if (!isFinite(bepMonths) || bepMonths > 99) {
          bepEl.textContent = '회수 불가';
          bepEl.className = 'font-mono text-2xl font-bold text-red-400 mt-1 tabular-nums';
        } else {
          bepEl.textContent = `${bepMonths.toFixed(1)}개월`;
          bepEl.className = `font-mono text-2xl font-bold mt-1 tabular-nums ${
            bepMonths <= 18 ? 'text-emerald-300' : bepMonths <= 36 ? 'text-cyan-300' : 'text-amber-300'
          }`;
        }
        container.querySelector('#roi-kpi-bep-sub').textContent = `투자금 ${App.fmtKRW(cfg.capexKRW)} 기준`;

        container.querySelector('#roi-kpi-elec').textContent = `+${App.fmtKRW(marginalElecKRW)}`;
        container.querySelector('#roi-kpi-elec-sub').textContent = `+${clusterKwh.toFixed(1)} kWh/월 · ${before.tier}→${after.tier}단계`;

        const saveEl = container.querySelector('#roi-kpi-save');
        saveEl.textContent = `${monthlyNetSave >= 0 ? '+' : ''}${App.fmtKRW(monthlyNetSave)}`;
        saveEl.className = `font-mono text-2xl font-bold mt-1 tabular-nums ${monthlyNetSave >= 0 ? 'text-emerald-300' : 'text-red-400'}`;
        container.querySelector('#roi-kpi-save-sub').textContent = `클라우드 월 ${App.fmtKRW(monthlyCloudKRW)} 절감`;

        const roiEl = container.querySelector('#roi-kpi-roi3');
        roiEl.textContent = `${roi36Pct >= 0 ? '+' : ''}${Math.round(roi36Pct)}%`;
        roiEl.className = `font-mono text-2xl font-bold mt-1 tabular-nums ${roi36Pct >= 0 ? 'text-emerald-300' : 'text-red-400'}`;
        container.querySelector('#roi-kpi-roi3-sub').textContent = `36개월 순손익 ${profit36 >= 0 ? '+' : ''}${App.fmtMan(profit36)}`;

        // Tier Jump Warning Banner
        const tierBanner = container.querySelector('#roi-tier-banner');
        if (after.tier > before.tier) {
          const isTier3 = after.tier === 3;
          tierBanner.className = `rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${
            isTier3 ? 'border-red-400/50 bg-red-500/12 text-red-200' : 'border-amber-400/50 bg-amber-500/10 text-amber-200'
          }`;
          tierBanner.innerHTML = `
            <div class="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              <span>${isTier3 ? '🚨' : '⚠️'}</span>
              <span>누진 구간 상승 경고: 기존 ${before.tier}단계(${before.kwh}kWh) → 클러스터 합산 <strong class="font-mono">${after.tier}단계(${after.kwh.toFixed(1)}kWh)</strong> 진입! ${
                isTier3 ? '기본요금 ₩7,300 & 최고구간 ₩307.3/kWh 적용' : '기본요금 ₩1,600 & 2단계 ₩214.6/kWh 적용'
              }</span>
            </div>
            <span class="font-mono text-xs font-bold tabular-nums">실효 한계단가 ₩${Math.round(marginalElecKRW / Math.max(1, clusterKwh))}/kWh</span>
          `;
        } else {
          tierBanner.className = 'rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-emerald-200';
          tierBanner.innerHTML = `
            <div class="flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
              <span>✅</span>
              <span>누진 구간 유지: 기존 <strong>${before.tier}단계</strong> 그대로 유지됩니다 (합계 ${after.kwh.toFixed(1)} kWh). ${
                after.tier === 3 ? '이미 3단계 구간이므로 추가 전력은 kWh당 ~₩363(세금포함)으로 계산됩니다.' : '추가 기본요금 인상 없이 안정적으로 운용 가능합니다.'
              }</span>
            </div>
            <span class="font-mono text-xs font-bold tabular-nums">실효 한계단가 ₩${Math.round(marginalElecKRW / Math.max(1, clusterKwh))}/kWh</span>
          `;
        }

        // KEPCO 3-Tier Horizontal Meter (axis max = 750 kWh)
        const maxAxis = 750;
        const homePct = Math.min(100, (cfg.baseHomeKwh / maxAxis) * 100);
        const clusPct = Math.min(100 - homePct, (clusterKwh / maxAxis) * 100);
        container.querySelector('#roi-bar-home').style.width = `${homePct}%`;
        container.querySelector('#roi-bar-home').textContent = homePct > 16 ? `가정 ${cfg.baseHomeKwh}kWh` : '';
        container.querySelector('#roi-bar-cluster').style.width = `${clusPct}%`;
        container.querySelector('#roi-bar-cluster').textContent = clusPct > 13 ? `+${Math.round(clusterKwh)}kWh` : '';
        container.querySelector('#roi-t1-marker').style.left = `${(before.t1Max / maxAxis) * 100}%`;
        container.querySelector('#roi-t2-marker').style.left = `${(before.t2Max / maxAxis) * 100}%`;
        container.querySelector('#roi-t1-lbl').textContent = `1→2단계 (${before.t1Max}kWh · ₩214.6)`;
        container.querySelector('#roi-t2-lbl').textContent = `2→3단계 (${before.t2Max}kWh · ₩307.3)`;
        container.querySelector('#roi-total-kwh-badge').textContent = `합계 ${after.kwh.toFixed(1)} kWh (${after.tier}단계)`;

        container.querySelector('#roi-bill-before').textContent = App.fmtKRW(before.total);
        container.querySelector('#roi-tier-before').textContent = `${before.tier}단계 · 기본요금 ${App.fmtKRW(before.basic)}`;
        container.querySelector('#roi-bill-after').textContent = App.fmtKRW(after.total);
        container.querySelector('#roi-tier-after').textContent = `${after.tier}단계 · 기본요금 ${App.fmtKRW(after.basic)}`;
        container.querySelector('#roi-cluster-kwh').textContent = `${clusterKwh.toFixed(1)} kWh/월`;
        container.querySelector('#roi-cluster-breakdown').textContent = `M5U ${m5MonthKwh.toFixed(1)} + M1/SW ${m1AndSwMonthKwh.toFixed(1)}`;

        App.updateState({ hardwareCostKRW: cfg.capexKRW }, 'roi:update');
        drawChart();
      }

      function drawChart() {
        if (!latestMetrics) return;
        const dpr = window.devicePixelRatio || 1;
        const rect = chartCanvas.getBoundingClientRect();
        if (rect.width === 0) return;
        if (chartCanvas.width !== Math.round(rect.width * dpr) || chartCanvas.height !== Math.round(rect.height * dpr)) {
          chartCanvas.width = Math.round(rect.width * dpr);
          chartCanvas.height = Math.round(rect.height * dpr);
        }
        chartCtx.save();
        chartCtx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;
        chartCtx.clearRect(0, 0, W, H);

        const padL = 66;
        const padR = 24;
        const padT = 26;
        const padB = 34;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const maxMonths = 48;
        const local48 = latestMetrics.capexKRW + latestMetrics.marginalElecKRW * maxMonths;
        const cloud48 = latestMetrics.monthlyCloudKRW * maxMonths;
        const maxY = Math.max(local48, cloud48, 20000000) * 1.12;

        const xOf = (m) => padL + (m / maxMonths) * plotW;
        const yOf = (val) => padT + plotH - (val / maxY) * plotH;

        // Grid lines Y
        chartCtx.font = '10px "JetBrains Mono", monospace';
        chartCtx.textAlign = 'right';
        for (let i = 0; i <= 4; i++) {
          const val = (maxY / 4) * i;
          const y = yOf(val);
          chartCtx.strokeStyle = 'rgba(255,255,255,0.06)';
          chartCtx.lineWidth = 1;
          chartCtx.beginPath();
          chartCtx.moveTo(padL, y);
          chartCtx.lineTo(W - padR, y);
          chartCtx.stroke();
          chartCtx.fillStyle = '#64748b';
          chartCtx.fillText(`${Math.round(val / 10000).toLocaleString('ko-KR')}만`, padL - 8, y + 3);
        }

        // Grid lines X (every 6 months)
        chartCtx.textAlign = 'center';
        for (let m = 0; m <= 48; m += 6) {
          const x = xOf(m);
          chartCtx.strokeStyle = 'rgba(255,255,255,0.04)';
          chartCtx.beginPath();
          chartCtx.moveTo(x, padT);
          chartCtx.lineTo(x, H - padB);
          chartCtx.stroke();
          chartCtx.fillStyle = '#64748b';
          chartCtx.fillText(`${m}M`, x, H - 12);
        }

        // Shaded Savings Polygon after Break-Even
        const bep = latestMetrics.bepMonths;
        if (isFinite(bep) && bep > 0 && bep < maxMonths) {
          const bepCost = latestMetrics.capexKRW + latestMetrics.marginalElecKRW * bep;
          chartCtx.beginPath();
          chartCtx.moveTo(xOf(bep), yOf(bepCost));
          chartCtx.lineTo(xOf(maxMonths), yOf(cloud48));
          chartCtx.lineTo(xOf(maxMonths), yOf(local48));
          chartCtx.closePath();
          const grad = chartCtx.createLinearGradient(xOf(bep), 0, xOf(maxMonths), 0);
          grad.addColorStop(0, 'rgba(16, 245, 160, 0.06)');
          grad.addColorStop(1, 'rgba(16, 245, 160, 0.22)');
          chartCtx.fillStyle = grad;
          chartCtx.fill();
        }

        // Cloud Curve (Amber)
        chartCtx.beginPath();
        chartCtx.strokeStyle = '#ffb020';
        chartCtx.lineWidth = 2.8;
        chartCtx.moveTo(xOf(0), yOf(0));
        chartCtx.lineTo(xOf(maxMonths), yOf(cloud48));
        chartCtx.stroke();

        // Local Curve (Cyan)
        chartCtx.beginPath();
        chartCtx.strokeStyle = '#00e5ff';
        chartCtx.lineWidth = 3;
        chartCtx.shadowColor = 'rgba(0, 229, 255, 0.5)';
        chartCtx.shadowBlur = 10;
        chartCtx.moveTo(xOf(0), yOf(latestMetrics.capexKRW));
        chartCtx.lineTo(xOf(maxMonths), yOf(local48));
        chartCtx.stroke();
        chartCtx.shadowBlur = 0;

        // Break-Even Marker
        if (isFinite(bep) && bep > 0 && bep <= maxMonths) {
          const bx = xOf(bep);
          const by = yOf(latestMetrics.capexKRW + latestMetrics.marginalElecKRW * bep);

          chartCtx.save();
          chartCtx.setLineDash([5, 4]);
          chartCtx.strokeStyle = '#10f5a0';
          chartCtx.lineWidth = 1.6;
          chartCtx.beginPath();
          chartCtx.moveTo(bx, padT);
          chartCtx.lineTo(bx, H - padB);
          chartCtx.stroke();
          chartCtx.restore();

          // Glowing Dot
          chartCtx.beginPath();
          chartCtx.arc(bx, by, 7, 0, Math.PI * 2);
          chartCtx.fillStyle = '#10f5a0';
          chartCtx.shadowColor = '#10f5a0';
          chartCtx.shadowBlur = 14;
          chartCtx.fill();
          chartCtx.shadowBlur = 0;
          chartCtx.strokeStyle = '#060911';
          chartCtx.lineWidth = 2;
          chartCtx.stroke();

          // Pill Label
          const txt = `BEP ${bep.toFixed(1)}개월`;
          const tw = 96;
          const px = Math.max(padL + 4, Math.min(W - padR - tw, bx - tw / 2));
          const py = Math.max(padT + 4, by - 32);
          chartCtx.fillStyle = 'rgba(6, 20, 18, 0.94)';
          chartCtx.strokeStyle = '#10f5a0';
          chartCtx.lineWidth = 1.2;
          chartCtx.beginPath();
          chartCtx.roundRect(px, py, tw, 22, 7);
          chartCtx.fill();
          chartCtx.stroke();
          chartCtx.fillStyle = '#6ee7b7';
          chartCtx.font = 'bold 10.5px "JetBrains Mono", monospace';
          chartCtx.textAlign = 'center';
          chartCtx.fillText(txt, px + tw / 2, py + 14.5);
        }

        // Hover Crosshair
        if (hoverMonth !== null) {
          const hx = xOf(hoverMonth);
          const lVal = latestMetrics.capexKRW + latestMetrics.marginalElecKRW * hoverMonth;
          const cVal = latestMetrics.monthlyCloudKRW * hoverMonth;
          chartCtx.strokeStyle = 'rgba(255,255,255,0.28)';
          chartCtx.lineWidth = 1;
          chartCtx.beginPath();
          chartCtx.moveTo(hx, padT);
          chartCtx.lineTo(hx, H - padB);
          chartCtx.stroke();

          [
            { y: yOf(lVal), color: '#00e5ff' },
            { y: yOf(cVal), color: '#ffb020' },
          ].forEach((pt) => {
            chartCtx.beginPath();
            chartCtx.arc(hx, pt.y, 4.5, 0, Math.PI * 2);
            chartCtx.fillStyle = pt.color;
            chartCtx.fill();
          });
        }

        chartCtx.restore();
      }

      // Hover interaction on Canvas
      chartCanvas.addEventListener('mousemove', (e) => {
        if (!latestMetrics) return;
        const rect = chartCanvas.getBoundingClientRect();
        const padL = 66;
        const padR = 24;
        const ratio = (e.clientX - rect.left - padL) / (rect.width - padL - padR);
        const m = Math.max(1, Math.min(48, Math.round(ratio * 48)));
        hoverMonth = m;
        const lVal = latestMetrics.capexKRW + latestMetrics.marginalElecKRW * m;
        const cVal = latestMetrics.monthlyCloudKRW * m;
        const diff = cVal - lVal;
        tooltipEl.innerHTML = `
          <div class="text-white font-bold">${m}개월 차 누적 비교</div>
          <div class="text-cyan-300">로컬: ${App.fmtKRW(lVal)}</div>
          <div class="text-amber-300">클라우드: ${App.fmtKRW(cVal)}</div>
          <div class="${diff >= 0 ? 'text-emerald-300' : 'text-red-300'} font-bold">${diff >= 0 ? '순이익 +' : '미회수 '}${App.fmtKRW(diff)}</div>
        `;
        tooltipEl.classList.remove('hidden');
        drawChart();
      });
      chartCanvas.addEventListener('mouseleave', () => {
        hoverMonth = null;
        tooltipEl.classList.add('hidden');
        drawChart();
      });

      // Bindings
      const capexNum = container.querySelector('#roi-capex-num');
      const capexSl = container.querySelector('#roi-capex-slider');
      capexNum.addEventListener('input', () => {
        cfg.capexKRW = Math.max(0, Number(capexNum.value) || 0);
        capexSl.value = Math.min(25000000, Math.max(8000000, cfg.capexKRW));
        recalc();
      });
      capexSl.addEventListener('input', () => {
        cfg.capexKRW = Number(capexSl.value);
        capexNum.value = cfg.capexKRW;
        recalc();
      });

      container.querySelectorAll('.roi-season-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          cfg.isSummer = btn.dataset.roiSeason === 'summer';
          container.querySelectorAll('.roi-season-btn').forEach((b) => {
            const on = (b.dataset.roiSeason === 'summer') === cfg.isSummer;
            b.className = on
              ? 'roi-season-btn px-3 py-2 rounded-xl font-mono text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer'
              : 'roi-season-btn px-3 py-2 rounded-xl font-mono text-xs font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer';
          });
          recalc();
        });
      });

      container.querySelectorAll('.roi-api-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pKey = btn.dataset.apiP;
          cfg.preset = pKey;
          const p = API_PRESETS[pKey];
          if (pKey !== 'custom') {
            cfg.inUsd = p.inUsd;
            cfg.outUsd = p.outUsd;
            cfg.imgUsd = p.imgUsd;
            container.querySelector('#roi-in-usd').value = cfg.inUsd;
            container.querySelector('#roi-out-usd').value = cfg.outUsd;
          }
          container.querySelectorAll('.roi-api-btn').forEach((b) => {
            const on = b.dataset.apiP === pKey;
            b.className = on
              ? 'roi-api-btn py-2 px-2 rounded-xl text-[11px] font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer'
              : 'roi-api-btn py-2 px-2 rounded-xl text-[11px] font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer';
          });
          recalc();
        });
      });

      const bindNum = (sel, key) => {
        container.querySelector(sel).addEventListener('input', (e) => {
          cfg[key] = Number(e.target.value) || 0;
          recalc();
        });
      };
      bindNum('#roi-in-usd', 'inUsd');
      bindNum('#roi-out-usd', 'outUsd');
      bindNum('#roi-fx', 'fxRate');
      bindNum('#roi-sl-in', 'inputMDay');
      bindNum('#roi-sl-out', 'outputMDay');
      bindNum('#roi-sl-eval', 'evalMDay');
      bindNum('#roi-sl-img', 'imgPerDay');
      bindNum('#roi-sl-days', 'activeDays');
      bindNum('#roi-sl-home', 'baseHomeKwh');
      bindNum('#roi-sl-full', 'fullHours');
      bindNum('#roi-sl-med', 'medHours');

      App.on('module:activated', (id) => {
        if (id === 'roi-kepco') setTimeout(drawChart, 30);
      });
      window.addEventListener('resize', () => {
        if (App.state.activeModule === 'roi-kepco') drawChart();
      });

      recalc();
    },
  };
})(window.ClusterApp);
