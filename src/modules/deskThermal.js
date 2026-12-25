// ============================================================================
// MODULE D: DESK THERMAL & AIRFLOW 60FPS PARTICLE SIMULATOR
// ============================================================================
(function (App) {
  const WORKLOAD_PRESETS = [
    { id: 'idle', label: 'Idle (20W)', watts: 20 },
    { id: 'decode', label: 'LLM Decode (140W)', watts: 140 },
    { id: 'burst', label: 'Prefill + Image (320W)', watts: 320 },
    { id: 'peak', label: 'Sustained Peak (480W)', watts: 480 },
  ];

  App.modules['desk-thermal'] = {
    render(container) {
      let viewMode = 'top'; // 'top' | 'side'
      let clearanceCm = App.state.wallClearanceCm || 18; // 2..40 cm
      let watts = App.state.m5Watts || 178; // 20..480 W
      let ambientC = App.state.ambientTempC || 23; // 16..34 °C
      let m5PosXRatio = 0.72; // horizontal position in top-down view (draggable!)
      let isDraggingM5 = false;
      let rafId = null;

      // Fluid particles pool
      const particles = [];
      const MAX_PARTICLES = 210;

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE D // Desk Thermodynamics & Airflow Lab</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">책상 위 열역학 & 배기 파티클 시뮬레이터</h2>
              <p class="text-sm text-slate-400 mt-1">M5 Ultra를 직접 드래그하거나 벽면 이격 거리를 조절해 <strong class="text-red-300">10cm 미만 열기 재순환(Heat Recirculation) 와류</strong>와 팬 소음 변화를 실시간 확인하세요.</p>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <button data-th-view="top" class="th-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer whitespace-nowrap">📐 Top-Down (평면)</button>
              <button data-th-view="side" class="th-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer whitespace-nowrap">🔬 Side-Elevation (측면)</button>
            </div>
          </div>

          <!-- Recirculation Danger Banner -->
          <div id="th-recirc-banner" class="hidden rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 oom-flash">
            <div class="flex items-center gap-3">
              <span class="text-xl">🔥</span>
              <div>
                <div id="th-recirc-title" class="text-sm font-bold text-red-200"></div>
                <div id="th-recirc-desc" class="text-xs text-red-200/85"></div>
              </div>
            </div>
            <button id="th-fix-clearance" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 font-mono text-xs font-bold text-white cursor-pointer">
              ↔ 권장 20cm 이격 적용
            </button>
          </div>

          <!-- Main 12-Col Stage + Telemetry -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <!-- Left 8 Cols: 60fps Interactive Canvas -->
            <div class="xl:col-span-8 glass-panel rounded-3xl p-4 space-y-3 flex flex-col">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/35 font-mono text-[10px] font-bold text-cyan-300">60FPS AIRFLOW ENGINE</span>
                  <span id="th-drag-hint" class="font-mono text-[11px] text-slate-400">💡 캔버스에서 M5 Ultra를 드래그해 벽면 거리를 직접 바꿀 수 있습니다</span>
                </div>
                <span id="th-clearance-pill" class="font-mono text-xs font-bold text-emerald-300 tabular-nums">벽면 이격: 18 cm</span>
              </div>

              <div class="relative flex-1 rounded-2xl bg-[#05080f] border border-white/10 overflow-hidden min-h-[380px]">
                <canvas id="th-canvas" class="w-full h-full block cursor-grab active:cursor-grabbing" style="height: 390px;"></canvas>
              </div>

              <!-- Quick Workload Preset Chips -->
              <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div class="flex flex-wrap gap-1.5">
                  ${WORKLOAD_PRESETS.map(
                    (w) =>
                      `<button data-th-w="${w.watts}" class="th-w-btn px-2.5 py-1.5 rounded-xl font-mono text-[11px] font-semibold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer whitespace-nowrap">${w.label}</button>`
                  ).join('')}
                </div>
                <div class="flex items-center gap-3 font-mono text-[10px] text-slate-400">
                  <span class="flex items-center gap-1 text-cyan-300"><span class="w-2 h-2 rounded-full bg-cyan-400"></span>하단 흡기</span>
                  <span class="flex items-center gap-1 text-amber-300"><span class="w-2 h-2 rounded-full bg-amber-400"></span>후면 배기</span>
                  <span class="flex items-center gap-1 text-red-400"><span class="w-2 h-2 rounded-full bg-red-500"></span>열기 재순환 와류</span>
                </div>
              </div>
            </div>

            <!-- Right 4 Cols: Controls + Thermal & Acoustic Telemetry -->
            <div class="xl:col-span-4 space-y-4 flex flex-col justify-between">
              <!-- Sliders Panel -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
                <div class="font-mono text-[11px] text-cyan-300 font-bold uppercase">ENVIRONMENT & PLACEMENT</div>

                <!-- Wall Clearance -->
                <div class="space-y-1.5">
                  <div class="flex justify-between font-mono text-xs">
                    <span class="text-slate-300">벽면 이격 거리</span>
                    <span id="th-v-clear" class="font-bold text-emerald-300 tabular-nums">${clearanceCm} cm</span>
                  </div>
                  <input id="th-sl-clear" type="range" min="2" max="40" step="1" value="${clearanceCm}" class="w-full range-emerald" />
                  <div class="flex justify-between font-mono text-[10px] text-slate-500">
                    <span class="text-red-400">2cm (위험)</span>
                    <span class="text-amber-300">10cm 경계</span>
                    <span class="text-emerald-400">20cm+ 권장</span>
                    <span>40cm</span>
                  </div>
                </div>

                <!-- Power Load -->
                <div class="space-y-1.5">
                  <div class="flex justify-between font-mono text-xs">
                    <span class="text-slate-300">M5 Ultra 소비전력 (열부하)</span>
                    <span id="th-v-watts" class="font-bold text-amber-300 tabular-nums">${watts} W</span>
                  </div>
                  <input id="th-sl-watts" type="range" min="20" max="480" step="5" value="${watts}" class="w-full range-coral" />
                </div>

                <!-- Ambient Room Temp -->
                <div class="space-y-1.5">
                  <div class="flex justify-between font-mono text-xs">
                    <span class="text-slate-300">실내 온도 (Ambient)</span>
                    <span id="th-v-amb" class="font-bold text-sky-300 tabular-nums">${ambientC}°C</span>
                  </div>
                  <input id="th-sl-amb" type="range" min="16" max="34" step="1" value="${ambientC}" class="w-full" />
                  <div class="grid grid-cols-3 gap-1.5 pt-1">
                    <button data-amb="20" class="th-amb-btn py-1 rounded-lg font-mono text-[11px] border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">❄️ 겨울 20°C</button>
                    <button data-amb="23" class="th-amb-btn py-1 rounded-lg font-mono text-[11px] border bg-cyan-500/20 border-cyan-400/50 text-cyan-200 cursor-pointer">🌤️ 평소 23°C</button>
                    <button data-amb="28" class="th-amb-btn py-1 rounded-lg font-mono text-[11px] border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer">☀️ 여름 28°C</button>
                  </div>
                </div>
              </div>

              <!-- Live Telemetry Cards -->
              <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3.5">
                <div class="flex items-center justify-between">
                  <div class="font-mono text-[11px] text-amber-300 font-bold uppercase">REAL-TIME THERMAL TELEMETRY</div>
                  <span id="th-risk-badge" class="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">LOW RISK</span>
                </div>

                <div class="grid grid-cols-2 gap-2.5">
                  <div class="rounded-xl bg-black/45 border border-white/10 p-3">
                    <div class="font-mono text-[10px] text-slate-400">배기 온도 (EXHAUST)</div>
                    <div id="th-t-exhaust" class="font-mono text-xl font-bold text-amber-300 mt-0.5 tabular-nums">42.0°C</div>
                  </div>
                  <div class="rounded-xl bg-black/45 border border-white/10 p-3">
                    <div class="font-mono text-[10px] text-slate-400">예상 SoC 다이 온도</div>
                    <div id="th-t-soc" class="font-mono text-xl font-bold text-cyan-300 mt-0.5 tabular-nums">56.0°C</div>
                  </div>
                  <div class="rounded-xl bg-black/45 border border-white/10 p-3">
                    <div class="font-mono text-[10px] text-slate-400">팬 속도 (DUAL BLOWER)</div>
                    <div id="th-rpm" class="font-mono text-lg font-bold text-white mt-0.5 tabular-nums">1,480 RPM</div>
                  </div>
                  <div class="rounded-xl bg-black/45 border border-white/10 p-3">
                    <div class="font-mono text-[10px] text-slate-400">예상 소음 (50cm 거리)</div>
                    <div id="th-db" class="font-mono text-lg font-bold text-emerald-300 mt-0.5 tabular-nums">20.5 dBA</div>
                  </div>
                </div>

                <!-- Acoustic Noise Bar -->
                <div class="space-y-1.5">
                  <div class="flex justify-between font-mono text-[10px] text-slate-400">
                    <span>ACOUSTIC NOISE GAUGE</span>
                    <span id="th-db-label" class="text-emerald-300">무소음 / 정숙</span>
                  </div>
                  <div class="h-2.5 rounded-full bg-slate-900 border border-white/10 overflow-hidden">
                    <div id="th-db-bar" class="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500 transition-all duration-200" style="width: 24%"></div>
                  </div>
                  <div id="th-recirc-stat" class="font-mono text-[10px] text-slate-400 tabular-nums">재순환 열유입: +0.0°C · 흡기 온도 23.0°C</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      const canvas = container.querySelector('#th-canvas');
      const ctx = canvas.getContext('2d');
      let m5HitBox = { x: 0, y: 0, w: 0, h: 0 };

      function computeThermals(emit = true) {
        const recircFactor = Math.max(0, Math.min(1, (11 - clearanceCm) / 9)); // >0 below 11cm, strong below 10cm
        const loadFrac = watts / 480;
        const deltaRecirc = Math.pow(recircFactor, 1.4) * (0.25 + 0.75 * loadFrac) * 19.5;
        const intakeC = ambientC + deltaRecirc;
        const exhaustC = intakeC + 6 + loadFrac * 33 + recircFactor * 5.5;
        const socC = Math.min(104, intakeC + 14 + loadFrac * 58 + recircFactor * 12);

        // Fan curve (Mac Studio dual centrifugal blowers: 1300 RPM idle -> 3900 RPM thermal peak)
        const rpmBase = 1300 + loadFrac * 950;
        const rpmThermal = Math.max(0, socC - 66) * 58;
        const fanRpm = Math.round(Math.min(3950, rpmBase + rpmThermal));

        // Acoustic dBA (17 dBA baseline -> ~46 dBA at max RPM)
        const noiseDb = Number((17.0 + Math.pow((fanRpm - 1300) / 2650, 1.55) * 29.0).toFixed(1));

        let risk = 'LOW';
        let riskLabel = 'LOW (안전)';
        let riskCls = 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300';
        if (socC >= 93 || (clearanceCm < 6 && watts >= 300)) {
          risk = 'CRITICAL';
          riskLabel = 'CRITICAL (스로틀링 위험)';
          riskCls = 'bg-red-500/20 border-red-400/70 text-red-300';
        } else if (socC >= 82 || clearanceCm < 10) {
          risk = 'HIGH';
          riskLabel = 'HIGH (재순환 / 팬 급상승)';
          riskCls = 'bg-amber-500/20 border-amber-400/60 text-amber-200';
        } else if (socC >= 70) {
          risk = 'MODERATE';
          riskLabel = 'MODERATE (고부하 정상)';
          riskCls = 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200';
        }

        // Update UI
        container.querySelector('#th-v-clear').textContent = `${clearanceCm} cm`;
        container.querySelector('#th-v-clear').className = `font-bold tabular-nums ${
          clearanceCm < 10 ? 'text-red-400' : clearanceCm < 15 ? 'text-amber-300' : 'text-emerald-300'
        }`;
        container.querySelector('#th-clearance-pill').textContent = `벽면 이격: ${clearanceCm} cm ${clearanceCm < 10 ? '⚠️ 위험' : clearanceCm >= 15 ? '✅ 안전' : '⚡ 주의'}`;
        container.querySelector('#th-clearance-pill').className = `font-mono text-xs font-bold tabular-nums ${
          clearanceCm < 10 ? 'text-red-400' : clearanceCm < 15 ? 'text-amber-300' : 'text-emerald-300'
        }`;
        container.querySelector('#th-v-watts').textContent = `${watts} W`;
        container.querySelector('#th-v-amb').textContent = `${ambientC}°C`;

        container.querySelector('#th-t-exhaust').textContent = `${exhaustC.toFixed(1)}°C`;
        container.querySelector('#th-t-soc').textContent = `${socC.toFixed(1)}°C`;
        container.querySelector('#th-t-soc').className = `font-mono text-xl font-bold mt-0.5 tabular-nums ${
          socC >= 90 ? 'text-red-400' : socC >= 78 ? 'text-amber-300' : 'text-cyan-300'
        }`;
        container.querySelector('#th-rpm').textContent = `${fanRpm.toLocaleString('ko-KR')} RPM`;
        container.querySelector('#th-db').textContent = `${noiseDb.toFixed(1)} dBA`;
        container.querySelector('#th-db').className = `font-mono text-lg font-bold mt-0.5 tabular-nums ${
          noiseDb >= 36 ? 'text-red-400' : noiseDb >= 27 ? 'text-amber-300' : 'text-emerald-300'
        }`;
        container.querySelector('#th-db-bar').style.width = `${Math.min(100, ((noiseDb - 15) / 33) * 100)}%`;
        container.querySelector('#th-db-label').textContent =
          noiseDb < 22 ? '무소음 / 도서관 수준' : noiseDb < 30 ? '정숙 / 속삭임 수준' : noiseDb < 38 ? '팬 풍절음 인지됨' : '강한 배기 소음 (고속 회전)';
        container.querySelector('#th-recirc-stat').textContent = `재순환 열유입: +${deltaRecirc.toFixed(1)}°C · 흡기 온도 ${intakeC.toFixed(1)}°C`;

        const riskBadge = container.querySelector('#th-risk-badge');
        riskBadge.textContent = riskLabel;
        riskBadge.className = `px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${riskCls}`;

        // Recirculation Alert Banner when clearance < 10cm
        const banner = container.querySelector('#th-recirc-banner');
        if (clearanceCm < 10) {
          banner.classList.remove('hidden');
          container.querySelector('#th-recirc-title').textContent = `열기 재순환(Heat Recirculation) 와류 감지 — 벽면 이격 ${clearanceCm}cm (< 10cm 위험 구역)`;
          container.querySelector('#th-recirc-desc').textContent = `후면 배기 열기가 벽에 반사되어 하단 흡기구로 되돌아가고 있습니다 (+${deltaRecirc.toFixed(1)}°C 흡기 상승 · 예상 SoC ${socC.toFixed(1)}°C · ${noiseDb.toFixed(1)} dBA).`;
        } else {
          banner.classList.add('hidden');
        }

        if (emit) {
          App.updateState(
            {
              m5Watts: watts,
              wallClearanceCm: clearanceCm,
              ambientTempC: ambientC,
              socTempC: Math.round(socC),
              exhaustTempC: Math.round(exhaustC),
              fanRpm,
              noiseDb,
              recircRisk: risk,
            },
            'thermal:watts-from-desk'
          );
        }

        return { recircFactor, loadFrac, intakeC, exhaustC, socC, fanRpm, noiseDb };
      }

      function spawnParticle(W, H, metrics) {
        const isRecirc = clearanceCm < 10 && Math.random() < metrics.recircFactor * 0.72;
        if (viewMode === 'top') {
          const wallY = 38;
          const gapPx = 8 + (clearanceCm / 40) * 112;
          const m5W = 92;
          const m5H = 92;
          const m5X = Math.max(W * 0.56, Math.min(W - m5W - 24, W * m5PosXRatio - m5W / 2));
          const m5Y = wallY + gapPx;

          if (Math.random() < 0.45) {
            // Cold Intake particle converging from front/sides toward M5U center
            const angle = Math.PI * 0.15 + Math.random() * Math.PI * 0.7;
            const dist = 68 + Math.random() * 55;
            return {
              kind: 'intake',
              x: m5X + m5W / 2 + Math.cos(angle) * dist,
              y: m5Y + m5H / 2 + Math.sin(angle) * dist,
              tx: m5X + m5W / 2,
              ty: m5Y + m5H / 2,
              life: 0,
              maxLife: 45 + Math.random() * 35,
              temp: 0,
            };
          }
          // Hot Exhaust particle emerging from rear (top edge of M5U facing wall)
          return {
            kind: isRecirc ? 'recirc' : 'exhaust',
            x: m5X + 14 + Math.random() * (m5W - 28),
            y: m5Y + 2,
            vx: (Math.random() - 0.5) * 0.9,
            vy: -(1.4 + metrics.loadFrac * 2.6 + Math.random() * 0.8),
            sideDir: Math.random() < 0.5 ? -1 : 1,
            bounced: false,
            life: 0,
            maxLife: 65 + Math.random() * 45,
            temp: Math.min(1, 0.25 + metrics.loadFrac * 0.75 + metrics.recircFactor * 0.25),
          };
        } else {
          // Side-Elevation view: Wall on the right (wallX = W - 46)
          const deskY = H * 0.65;
          const wallX = W - 46;
          const gapPx = 10 + (clearanceCm / 40) * 165;
          const m5W = 110;
          const m5H = 68;
          const m5X = wallX - gapPx - m5W;
          const m5Y = deskY - m5H - 6;

          if (Math.random() < 0.45) {
            // Cold air entering under bottom foot from left
            return {
              kind: 'intake',
              x: m5X - 75 - Math.random() * 45,
              y: deskY - 8 - Math.random() * 28,
              tx: m5X + m5W * 0.45,
              ty: deskY - 5,
              life: 0,
              maxLife: 45 + Math.random() * 30,
              temp: 0,
            };
          }
          // Hot air exhausting rightward from rear grille toward wall
          return {
            kind: isRecirc ? 'recirc' : 'exhaust',
            x: m5X + m5W - 2,
            y: m5Y + 18 + Math.random() * (m5H - 30),
            vx: 1.6 + metrics.loadFrac * 2.8 + Math.random() * 0.8,
            vy: (Math.random() - 0.6) * 0.7,
            bounced: false,
            life: 0,
            maxLife: 70 + Math.random() * 45,
            temp: Math.min(1, 0.25 + metrics.loadFrac * 0.75 + metrics.recircFactor * 0.25),
          };
        }
      }

      function drawAndStep() {
        const metrics = computeThermals(false);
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

        // Ensure particle pool
        while (particles.length < MAX_PARTICLES) {
          particles.push(spawnParticle(W, H, metrics));
        }

        if (viewMode === 'top') {
          drawTopDownScene(W, H, metrics);
        } else {
          drawSideScene(W, H, metrics);
        }

        ctx.restore();
      }

      function drawTopDownScene(W, H, metrics) {
        const wallY = 38;
        const gapPx = 8 + (clearanceCm / 40) * 112;
        const m5W = 92;
        const m5H = 92;
        const m5X = Math.max(W * 0.56, Math.min(W - m5W - 24, W * m5PosXRatio - m5W / 2));
        const m5Y = wallY + gapPx;
        m5HitBox = { x: m5X, y: m5Y, w: m5W, h: m5H };

        // Wall Boundary (Top)
        ctx.fillStyle = '#141c2c';
        ctx.fillRect(0, 0, W, wallY);
        ctx.strokeStyle = clearanceCm < 10 ? '#ff5a5f' : '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, wallY);
        ctx.lineTo(W, wallY);
        ctx.stroke();

        // Wall diagonal hatch
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        for (let x = -20; x < W + 20; x += 14) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + 18, wallY);
          ctx.stroke();
        }
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('WALL BOUNDARY // 후면 벽면 경계', 16, 23);

        // Desk Surface
        ctx.fillStyle = '#0c1220';
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(18, wallY + 4, W - 36, H - wallY - 22, 16);
        ctx.fill();
        ctx.stroke();

        // Heat Wall Hotspot Glow behind M5U
        const heatIntensity = Math.min(0.85, 0.14 + metrics.loadFrac * 0.45 + metrics.recircFactor * 0.35);
        const heatGrad = ctx.createRadialGradient(m5X + m5W / 2, wallY + 8, 6, m5X + m5W / 2, wallY + 12, 95 + metrics.loadFrac * 55);
        heatGrad.addColorStop(0, `rgba(255, 70, 65, ${heatIntensity})`);
        heatGrad.addColorStop(0.55, `rgba(255, 160, 32, ${heatIntensity * 0.45})`);
        heatGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = heatGrad;
        ctx.fillRect(18, wallY + 4, W - 36, H - wallY - 22);

        // Desk Objects: Main Monitor (Top-Left-Center)
        const monW = Math.min(200, W * 0.28);
        const monX = W * 0.24;
        ctx.fillStyle = '#111a2e';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(monX, wallY + 28, monW, 30, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('4K/5K Studio Monitor', monX + monW / 2, wallY + 47);

        // M4 MacBook (Left)
        ctx.fillStyle = '#131926';
        ctx.strokeStyle = '#ffb020';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(42, H * 0.48, 108, 76, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 10.5px "Space Grotesk", sans-serif';
        ctx.fillText('M4 MacBook', 96, H * 0.48 + 34);
        ctx.fillStyle = '#ffb020';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillText('24GB Client', 96, H * 0.48 + 50);

        // UGREEN USB-C KVM Switch (Center)
        const kvmX = monX + monW * 0.55;
        const kvmY = H * 0.44;
        ctx.fillStyle = '#0d1f1b';
        ctx.strokeStyle = '#10f5a0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(kvmX, kvmY, 84, 34, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx.fillText('UGREEN KVM', kvmX + 42, kvmY + 20);

        // M1 Mac mini (Under-desk dashed silhouette)
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.fillStyle = 'rgba(16, 245, 160, 0.06)';
        ctx.strokeStyle = 'rgba(16, 245, 160, 0.55)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(m5X - 116, H * 0.66, 86, 86, 12);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText('M1 mini', m5X - 73, H * 0.66 + 40);
        ctx.font = '8.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('(책상 하부 · 6W)', m5X - 73, H * 0.66 + 55);

        // Clearance Dimension Arrow between Wall & M5U
        const dimX = m5X + m5W + 18;
        ctx.strokeStyle = clearanceCm < 10 ? '#ff5a5f' : '#10f5a0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(dimX, wallY + 2);
        ctx.lineTo(dimX, m5Y);
        ctx.stroke();
        ctx.fillStyle = clearanceCm < 10 ? '#ff5a5f' : '#6ee7b7';
        ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${clearanceCm}cm`, dimX + 6, (wallY + m5Y) / 2 + 4);

        // Step & Render Particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.life++;
          if (p.kind === 'intake') {
            p.x += (p.tx - p.x) * 0.065;
            p.y += (p.ty - p.y) * 0.065;
            const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.8;
            ctx.fillStyle = `rgba(0, 229, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Exhaust or Recirculation
            p.x += p.vx;
            p.y += p.vy;
            if (p.y <= wallY + 6) {
              p.y = wallY + 6;
              p.bounced = true;
              if (p.kind === 'recirc') {
                // Curl around sides and swoop BACK into M5U bottom intake!
                p.vx = p.sideDir * (2.2 + metrics.recircFactor * 2.1);
                p.vy = 1.1 + metrics.recircFactor * 1.4;
              } else {
                p.vx = (p.x < m5X + m5W / 2 ? -1 : 1) * (1.2 + Math.random() * 1.4);
                p.vy = 0.25;
              }
            } else if (p.bounced && p.kind === 'recirc') {
              // Pull back toward M5U lower sides / front intake!
              const dx = m5X + m5W / 2 - p.x;
              const dy = m5Y + m5H + 8 - p.y;
              if (p.y > m5Y + m5H * 0.45) {
                p.vx += dx * 0.012;
                p.vy += dy * 0.008;
              } else {
                p.vy += 0.14;
              }
            }

            const alpha = Math.max(0, 1 - p.life / p.maxLife) * 0.92;
            const color = p.bounced && p.kind === 'recirc'
              ? `rgba(255, 68, 79, ${alpha})`
              : p.temp > 0.65
              ? `rgba(255, 98, 72, ${alpha})`
              : `rgba(255, 176, 32, ${alpha})`;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.bounced && p.kind === 'recirc' ? 3.1 : 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          if (p.life >= p.maxLife || p.x < 10 || p.x > W - 10 || p.y > H - 10) {
            particles[i] = spawnParticle(W, H, metrics);
          }
        }

        // Draw Draggable M5 Ultra Box ON TOP
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = clearanceCm < 10 ? '#ff5a5f' : '#00e5ff';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = clearanceCm < 10 ? 'rgba(255,90,95,0.65)' : 'rgba(0,229,255,0.55)';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.roundRect(m5X, m5Y, m5W, m5H, 16);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Exhaust vent grille strip on top edge
        ctx.fillStyle = '#070b12';
        ctx.fillRect(m5X + 14, m5Y + 4, m5W - 28, 6);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px "Space Grotesk", sans-serif';
        ctx.fillText('M5 Ultra', m5X + m5W / 2, m5Y + 42);
        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(`${watts}W · ${metrics.socC.toFixed(0)}°C`, m5X + m5W / 2, m5Y + 58);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '8.5px "JetBrains Mono", monospace';
        ctx.fillText('↕ DRAG ME', m5X + m5W / 2, m5Y + 76);
      }

      function drawSideScene(W, H, metrics) {
        const deskY = H * 0.65;
        const wallX = W - 46;
        const gapPx = 10 + (clearanceCm / 40) * 165;
        const m5W = 110;
        const m5H = 68;
        const m5X = wallX - gapPx - m5W;
        const m5Y = deskY - m5H - 6;
        m5HitBox = { x: m5X, y: m5Y, w: m5W, h: m5H };

        // Wall (Right vertical boundary)
        ctx.fillStyle = '#141c2c';
        ctx.fillRect(wallX, 0, W - wallX, H);
        ctx.strokeStyle = clearanceCm < 10 ? '#ff5a5f' : '#334155';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(wallX, 0);
        ctx.lineTo(wallX, H);
        ctx.stroke();

        ctx.save();
        ctx.translate(wallX + 26, H * 0.36);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('WALL // 후면 벽면', 0, 0);
        ctx.restore();

        // Heat Glow on Wall & behind M5U
        const heatIntensity = Math.min(0.85, 0.16 + metrics.loadFrac * 0.45 + metrics.recircFactor * 0.35);
        const hGrad = ctx.createRadialGradient(wallX - 6, m5Y + m5H * 0.5, 6, wallX - 10, m5Y + m5H * 0.5, 110 + metrics.loadFrac * 45);
        hGrad.addColorStop(0, `rgba(255, 70, 65, ${heatIntensity})`);
        hGrad.addColorStop(0.55, `rgba(255, 165, 32, ${heatIntensity * 0.4})`);
        hGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = hGrad;
        ctx.fillRect(0, 0, wallX, deskY);

        // Desk Surface Slab
        ctx.fillStyle = '#1b2436';
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1.5;
        ctx.fillRect(24, deskY, wallX - 24, 16);
        ctx.strokeRect(24, deskY, wallX - 24, 16);
        ctx.fillStyle = '#64748b';
        ctx.font = '9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('DESK TOP SURFACE // 책상 상판', 32, deskY + 11.5);

        // Monitor Silhouette (Left)
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(70, deskY - 145, 18, 108, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(76, deskY - 37, 8, 37);
        ctx.fillRect(54, deskY - 6, 52, 6);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Monitor', 79, deskY - 154);

        // UGREEN KVM on Desk
        ctx.fillStyle = '#0d1f1b';
        ctx.strokeStyle = '#10f5a0';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(142, deskY - 18, 62, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '8.5px "JetBrains Mono", monospace';
        ctx.fillText('KVM', 173, deskY - 6);

        // M1 Mac mini mounted under desk
        ctx.fillStyle = '#162235';
        ctx.strokeStyle = '#10f5a0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(m5X - 30, deskY + 24, 96, 26, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6ee7b7';
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
        ctx.fillText('M1 mini (6W)', m5X + 18, deskY + 41);

        // Clearance Dimension Line above gap
        const dimY = m5Y - 22;
        ctx.strokeStyle = clearanceCm < 10 ? '#ff5a5f' : '#10f5a0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(m5X + m5W, dimY);
        ctx.lineTo(wallX - 2, dimY);
        ctx.stroke();
        ctx.fillStyle = clearanceCm < 10 ? '#ff5a5f' : '#6ee7b7';
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`← ${clearanceCm} cm →`, (m5X + m5W + wallX) / 2, dimY - 6);

        // Step & Render Side-Elevation Airflow Particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.life++;
          if (p.kind === 'intake') {
            p.x += (p.tx - p.x) * 0.065;
            p.y += (p.ty - p.y) * 0.085;
            const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.85;
            ctx.fillStyle = `rgba(0, 229, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
            ctx.fill();
          } else {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x >= wallX - 6) {
              p.x = wallX - 6;
              p.bounced = true;
              if (p.kind === 'recirc') {
                // Deflect DOWN toward desk surface, then sweep LEFT right back under the M5 Ultra foot!
                p.vx = -(1.4 + metrics.recircFactor * 2.1);
                p.vy = 2.0 + metrics.recircFactor * 1.4;
              } else {
                // Natural thermal buoyancy: rises UP along wall!
                p.vx = -0.35;
                p.vy = -(1.8 + metrics.loadFrac * 1.5);
              }
            } else if (p.bounced && p.kind === 'recirc') {
              if (p.y >= deskY - 6) {
                p.y = deskY - 6;
                p.vy = -0.15;
                p.vx = -(2.2 + metrics.recircFactor * 1.5); // rushes straight under bottom intake!
              }
            } else if (!p.bounced) {
              // Slight natural buoyancy upward
              p.vy -= 0.025;
            }

            const alpha = Math.max(0, 1 - p.life / p.maxLife) * 0.92;
            const color = p.bounced && p.kind === 'recirc'
              ? `rgba(255, 62, 74, ${alpha})`
              : p.temp > 0.65
              ? `rgba(255, 98, 72, ${alpha})`
              : `rgba(255, 176, 32, ${alpha})`;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.bounced && p.kind === 'recirc' ? 3.2 : 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          if (p.life >= p.maxLife || p.y < 10 || p.x < 15 || p.y > deskY + 2) {
            particles[i] = spawnParticle(W, H, metrics);
          }
        }

        // Draw M5 Ultra Side Elevation + Bottom Intake Foot Gap
        ctx.fillStyle = '#070b12';
        ctx.fillRect(m5X + 18, deskY - 6, m5W - 36, 6); // Circular bottom pedestal foot (intake gap!)
        ctx.save();
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = clearanceCm < 10 ? '#ff5a5f' : '#00e5ff';
        ctx.lineWidth = 2.4;
        ctx.shadowColor = clearanceCm < 10 ? 'rgba(255,90,95,0.65)' : 'rgba(0,229,255,0.55)';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.roundRect(m5X, m5Y, m5W, m5H, 10);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Rear Exhaust Grille on Right Face
        ctx.fillStyle = '#05080f';
        ctx.fillRect(m5X + m5W - 8, m5Y + 14, 6, m5H - 28);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px "Space Grotesk", sans-serif';
        ctx.fillText('M5 Ultra', m5X + m5W / 2 - 2, m5Y + 29);
        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillText(`${watts}W · ${metrics.socC.toFixed(0)}°C`, m5X + m5W / 2 - 2, m5Y + 46);
        ctx.fillStyle = '#67e8f9';
        ctx.font = 'bold 9px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText('하단 흡기 갭 ↘', m5X - 10, deskY - 8);
      }

      // Mouse / Pointer Dragging on M5 Ultra in Canvas
      canvas.addEventListener('pointerdown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (x >= m5HitBox.x - 16 && x <= m5HitBox.x + m5HitBox.w + 16 && y >= m5HitBox.y - 16 && y <= m5HitBox.y + m5HitBox.h + 16) {
          isDraggingM5 = true;
          canvas.setPointerCapture(e.pointerId);
        }
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!isDraggingM5) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (viewMode === 'top') {
          const wallY = 38;
          const gapPx = Math.max(8, Math.min(120, y - wallY - 46));
          clearanceCm = Math.max(2, Math.min(40, Math.round(((gapPx - 8) / 112) * 40)));
          m5PosXRatio = Math.max(0.56, Math.min(0.88, x / rect.width));
        } else {
          const wallX = rect.width - 46;
          const gapPx = Math.max(10, Math.min(175, wallX - (x + 55)));
          clearanceCm = Math.max(2, Math.min(40, Math.round(((gapPx - 10) / 165) * 40)));
        }
        container.querySelector('#th-sl-clear').value = clearanceCm;
        computeThermals(true);
      });
      window.addEventListener('pointerup', () => {
        isDraggingM5 = false;
      });

      // Controls Bindings
      container.querySelectorAll('.th-view-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewMode = btn.dataset.thView;
          particles.length = 0; // Reset particle coordinate frame cleanly
          container.querySelectorAll('.th-view-btn').forEach((b) => {
            const on = b.dataset.thView === viewMode;
            b.className = on
              ? 'th-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer whitespace-nowrap'
              : 'th-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer whitespace-nowrap';
          });
        });
      });

      container.querySelector('#th-sl-clear').addEventListener('input', (e) => {
        clearanceCm = Number(e.target.value);
        computeThermals(true);
      });
      container.querySelector('#th-sl-watts').addEventListener('input', (e) => {
        watts = Number(e.target.value);
        computeThermals(true);
      });
      container.querySelector('#th-sl-amb').addEventListener('input', (e) => {
        ambientC = Number(e.target.value);
        computeThermals(true);
      });

      container.querySelectorAll('.th-w-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          watts = Number(btn.dataset.thW);
          container.querySelector('#th-sl-watts').value = watts;
          computeThermals(true);
        });
      });

      container.querySelectorAll('.th-amb-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          ambientC = Number(btn.dataset.amb);
          container.querySelector('#th-sl-amb').value = ambientC;
          container.querySelectorAll('.th-amb-btn').forEach((b) => {
            const on = Number(b.dataset.amb) === ambientC;
            b.className = on
              ? 'th-amb-btn py-1 rounded-lg font-mono text-[11px] border bg-cyan-500/20 border-cyan-400/50 text-cyan-200 cursor-pointer'
              : 'th-amb-btn py-1 rounded-lg font-mono text-[11px] border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 cursor-pointer';
          });
          computeThermals(true);
        });
      });

      container.querySelector('#th-fix-clearance').addEventListener('click', () => {
        clearanceCm = 20;
        container.querySelector('#th-sl-clear').value = 20;
        computeThermals(true);
        App.showToast('M5 Ultra 후면 이격 거리를 권장 20cm로 조정했습니다.', 'emerald');
      });

      // Sync from Module 01 Wiring Thermal Slider
      App.on('thermal:load-sync', ({ m5Watts }) => {
        watts = Math.max(20, Math.min(480, m5Watts));
        const sl = container.querySelector('#th-sl-watts');
        if (sl) sl.value = watts;
        computeThermals(false);
      });

      function loop() {
        if (App.state.activeModule === 'desk-thermal') {
          drawAndStep();
        }
        rafId = requestAnimationFrame(loop);
      }

      computeThermals(false);
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    },
  };
})(window.ClusterApp);
