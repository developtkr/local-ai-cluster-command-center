// ============================================================================
// MODULE 01: INTERACTIVE PHYSICAL WIRING BLUEPRINT (Baseline Section 1)
// ============================================================================
(function (App) {
  const inspectorData = {
    m5: {
      title: 'Mac Studio M5 Ultra (64c / 256GB)',
      spec: '30c CPU · 64c GPU · 1,228 GB/s · 10GbE · TB5 · Headless Node',
      desc: '클러스터의 핵심 추론 엔진입니다. 일상 앱을 띄우지 않는 헤드리스 서버로 운용하여 256GB 통합 메모리를 대형 LLM과 서브 이미지 생성(ComfyUI)에 100% 몰아줍니다.',
      tip: '• 후면 배기구와 벽면 사이 최소 15~20cm 여유 공간 확보\n• Cat6a 10GbE 유선 직결 + 접지된 16A 고용량 멀티탭 연결 권장',
    },
    m1: {
      title: 'M1 Mac mini (16GB · 하부 브라켓)',
      spec: '68 GB/s · 1GbE · ~5~7W Idle · 24/7 Gateway',
      desc: '책상 하부 브라켓에 숨겨두고 24시간 켜두는 인프라 노드입니다. LiteLLM 프록시, Open WebUI, Tailscale 서브넷 라우터, Vector DB를 담당합니다.',
      tip: '• 책상 하부 마운트 브라켓으로 상판 공간을 완벽하게 비움\n• 반드시 1GbE 유선 랜선으로 스위치에 직결해 패킷 드롭 방지',
    },
    m4: {
      title: 'M4 MacBook (24GB · 메인 클라이언트)',
      spec: '120 GB/s · TB4 · Wi-Fi 6E · USB-C Single Cable',
      desc: '일상 코딩, 브라우저, 에디터 작업을 담당하는 메인 작업대입니다. USB-C KVM 스위치에 케이블 1개만 꽂아 모니터·키보드·트랙패드와 충전(PD)을 한 번에 해결합니다.',
      tip: '• 외출 시 케이블 1개만 뽑고 나가면 즉시 카페 원격(Tailscale) 전환\n• 비행기 등 오프라인 시 자체 24GB로 14B~32B 비상 모델 구동',
    },
    ssd: {
      title: 'Thunderbolt 5 외장 NVMe SSD',
      spec: '80~120 Gbps · Model Weights Vault (4TB~8TB)',
      desc: '수십~수백 GB에 달하는 대형 LLM(GGUF/MLX) 및 이미지 체크포인트 저장소입니다. M5 Ultra 바로 옆에 0.8m 짧은 TB5 케이블로 직결합니다.',
      tip: '• 인텔 공식 인증 TB5 0.8m 이하 케이블 사용 (긴 케이블은 속도 저하)\n• 알루미늄 방열판 케이스 제품 권장',
    },
    kvm: {
      title: 'USB-C KVM 스위치 허브 (UGREEN)',
      spec: '40Gbps USB4 · DP 1.4/2.1 · 1-Button Switch',
      desc: '평소에는 M4 맥북에 모니터·키보드·트랙패드를 연결해 쓰고, M5 Ultra 초기 세팅이나 장애 복구 시에만 버튼 하나로 화면을 즉시 전환합니다.',
      tip: '• 책상 위 손이 닿는 위치에 두고 M5 Ultra 비상용 HDMI/USB-C 선만 뒤로 깔끔하게 정리',
    },
    monitor: {
      title: '4K / 5K 메인 스튜디오 모니터',
      spec: 'DisplayPort / USB-C · Single Desk Ergonomics',
      desc: 'KVM 허브를 통해 M4 맥북의 메인 화면으로 동작하며, 필요 시 M5 Ultra의 로컬 콘솔 화면으로도 즉시 전환할 수 있습니다.',
      tip: '• 모니터 암을 사용하면 하부 공간이 넓어져 KVM과 배선 정리가 훨씬 깔끔해집니다.',
    },
    switch: {
      title: '10GbE / 2.5GbE 스위치 + Wi-Fi 6E 공유기',
      spec: 'Home LAN Backbone · Low Latency (<0.5ms)',
      desc: '책상 하부 케이블 트레이에 숨겨두는 네트워크 허브입니다. M5 Ultra(10GbE)와 M1 Mac mini(1GbE)를 최단 유선 경로로 묶어줍니다.',
      tip: '• 하부 트레이에 벨크로 타이로 고정하고 어댑터 선을 짧게 묶어 깔끔하게 유지',
    },
    ups: {
      title: '16A 고용량 서지보호 멀티탭 / UPS',
      spec: 'Max 3,500W · Overload Protection · Grounded',
      desc: 'M5 Ultra(최대 480W), 모니터, 스위치, M1, 맥북 충전을 모두 안전하게 받아내는 전원 허브입니다. 정전 대비 시 소형 UPS를 추가할 수 있습니다.',
      tip: '• 반드시 접지(Ground)가 되는 벽면 콘센트에 직결하고 문어발 연결 금지',
    },
    thermal: {
      title: 'M5 Ultra 후면 배기 공간 (15~20cm+)',
      spec: 'Peak 480W Thermal Clearance Zone',
      desc: 'M5 Ultra는 하단으로 찬 공기를 빨아들여 후면 타공망으로 뜨거운 공기를 배출합니다. 벽면에 바짝 붙이면 열기가 재유입되어 팬 소음과 쓰로틀링이 생깁니다.',
      tip: '• 뒤쪽 벽면과 최소 15~20cm 간격을 띄우고, 케이블 뭉치가 배기구를 가리지 않게 정리\n• Module D [책상 열역학 시뮬레이터]에서 10cm 미만 재순환 와류를 직접 테스트하세요.',
    },
    'cable-lan': {
      title: 'Cat6a 10GbE 유선 LAN 배선',
      spec: 'Cat6a 슬림 패치코드 1~2m (S/FTP 권장)',
      desc: 'M5 Ultra와 스위치(10GbE), M1과 스위치(1GbE)를 직결하는 핵심 데이터 라인입니다. 내부망 API 호출 지연시간을 1ms 미만으로 유지합니다.',
      tip: '• 꺾임이 적은 슬림형 Cat6a 케이블을 쓰면 하부 케이블 트레이 정리가 매우 편합니다.',
    },
    'cable-tb5': {
      title: 'Thunderbolt 5 고속 스토리지 케이블',
      spec: 'Intel 인증 TB5 0.8m (80/120Gbps · 240W)',
      desc: 'M5 Ultra와 외장 NVMe SSD를 연결해 대형 LLM 가중치를 초당 수 GB 속도로 로딩합니다.',
      tip: '• M5 Ultra 바로 옆에 SSD를 두고 0.8m 이내의 짧은 케이블로 직결하세요.',
    },
    'cable-kvm': {
      title: 'USB-C / DisplayPort KVM 배선',
      spec: 'USB4 40Gbps (1m) + 비상용 HDMI 2.1 (1.5m)',
      desc: 'M4 맥북 ↔ KVM ↔ 모니터를 연결하고, M5 Ultra에는 비상 유지보수용 HDMI 선을 1가닥만 물려둡니다.',
      tip: '• 영상 출력(DP Alt Mode)과 PD 충전을 지원하는 40Gbps 정품 케이블 필수',
    },
    'cable-power': {
      title: 'AC 전원 / UPS 배선',
      spec: '16A 고용량 서지보호 멀티탭 (접지 필수)',
      desc: '모든 장비의 전원을 하부 트레이의 고용량 멀티탭 1곳으로 집중시켜 바닥에 굴러다니는 선을 없앱니다.',
      tip: '• M5 Ultra 전원선은 굵고 튼튼하므로 트레이 안쪽 벨크로로 깔끔하게 고정',
    },
    'cable-vpn': {
      title: 'Wi-Fi 6E / Tailscale WireGuard 터널',
      spec: 'Zero-Config Mesh VPN · MagicDNS',
      desc: '집에서는 Wi-Fi 6E로, 외부 카페나 회사에서는 M1 서브넷 라우터를 통한 Tailscale VPN으로 자동 전환됩니다.',
      tip: '• 포트포워딩 없이 안전하게 외부에서 M5 Ultra 로컬 LLM API를 호출할 수 있습니다.',
    },
  };

  App.modules.wiring = {
    render(container) {
      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div class="space-y-2">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/25 font-mono text-[11px] text-cyan-300 tracking-wider uppercase">
                <span>01 // Flagship Interactive Blueprint</span>
                <span class="text-slate-500">·</span>
                <span>3-Mac Physical Wiring Concept</span>
              </div>
              <h1 class="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
                3-MAC 로컬 AI 클러스터 <span class="bg-gradient-to-r from-cyan-300 via-sky-400 to-emerald-300 bg-clip-text text-transparent">물리배선 상상도</span>
              </h1>
              <p class="text-sm text-slate-400 max-w-3xl">
                <strong class="text-slate-200">M5 Ultra (30c/64c/256GB) + M1 Mac mini (16GB) + M4 MacBook (24GB)</strong> —
                책상 상판과 하부 케이블 트레이 투시도, 후면 포트 핀아웃, 발열·전력 맵을 클릭하며 실제 배선을 설계하세요.
              </p>
            </div>

            <!-- View Switcher + Optional User Image Overlay -->
            <div class="flex flex-wrap items-center gap-2">
              <button data-bp-view="iso" class="bp-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 transition cursor-pointer">
                🧊 아이소메트릭 상상도
              </button>
              <button data-bp-view="rear" class="bp-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">
                🔌 후면 포트 배선도
              </button>
              <button data-bp-view="thermal" class="bp-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer">
                🔥 발열·전력 분석
              </button>
              <label class="cursor-pointer px-3.5 py-2 rounded-xl text-xs font-bold border bg-violet-500/15 border-violet-400/40 text-violet-200 hover:bg-violet-500/25 transition inline-flex items-center gap-1.5">
                <span>🖼️ 내 상상도 비교</span>
                <input id="custom-img-input" type="file" accept="image/*" class="hidden" />
              </label>
            </div>
          </div>

          <!-- Main Blueprint Workspace -->
          <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-5">
            <!-- Cable Filter Chips Bar -->
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div class="flex flex-wrap items-center gap-2" id="cable-filter-bar">
                <button data-filter="all" class="cable-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border bg-white/15 border-white/40 text-white transition cursor-pointer">
                  전체 배선
                </button>
                <button data-filter="lan" class="cable-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border bg-cyan-500/10 border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/20 transition cursor-pointer">
                  ● 유선 LAN (10GbE)
                </button>
                <button data-filter="tb5" class="cable-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border bg-amber-500/10 border-amber-400/30 text-amber-300 hover:bg-amber-500/20 transition cursor-pointer">
                  ● TB5 고속 스토리지
                </button>
                <button data-filter="kvm" class="cable-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border bg-emerald-500/10 border-emerald-400/30 text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer">
                  ● KVM / 디스플레이
                </button>
                <button data-filter="power" class="cable-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border bg-red-500/10 border-red-400/30 text-red-300 hover:bg-red-500/20 transition cursor-pointer">
                  ● 전원 / UPS
                </button>
                <button data-filter="vpn" class="cable-filter-btn px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border bg-violet-500/10 border-violet-400/30 text-violet-300 hover:bg-violet-500/20 transition cursor-pointer">
                  ● 무선 / Tailscale
                </button>
              </div>
              <span class="font-mono text-[11px] text-slate-400">장비 또는 케이블 클릭 시 우측 인스펙터 표시</span>
            </div>

            <!-- Canvas + Inspector Grid -->
            <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              <!-- Left 8 Cols: Interactive Blueprint Stage -->
              <div class="xl:col-span-8 relative rounded-2xl bg-[#060910] border border-white/10 overflow-hidden min-h-[430px] sm:min-h-[490px] flex flex-col justify-center">
                <!-- Optional User Image Overlay Layer -->
                <div id="custom-img-overlay" class="hidden absolute inset-0 z-30 bg-[#060910]/95 flex flex-col p-4">
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center gap-3">
                      <span class="font-mono text-xs text-violet-300 font-bold">내 상상도 이미지 비교 모드</span>
                      <div class="flex items-center gap-2 text-xs text-slate-400">
                        <span>투명도</span>
                        <input id="overlay-opacity" type="range" min="20" max="100" value="100" class="w-24" />
                      </div>
                    </div>
                    <button id="close-overlay-btn" class="px-3 py-1 rounded-lg bg-white/10 hover:bg-red-500/30 text-xs text-white font-mono cursor-pointer">✕ 닫기</button>
                  </div>
                  <div class="flex-1 flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/40">
                    <img id="custom-img-preview" alt="사용자 업로드 상상도" class="max-h-[420px] w-auto object-contain transition-opacity" />
                  </div>
                </div>

                <!-- VIEW A: ISOMETRIC 3D DESK & UNDER-DESK CUTAWAY BLUEPRINT -->
                <div id="bp-view-iso" class="bp-view w-full h-full flex items-center justify-center p-2">
                  <svg viewBox="0 0 900 540" class="w-full h-auto select-none">
                    <defs>
                      <linearGradient id="desk-top" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#1e2536" stop-opacity="0.92" />
                        <stop offset="100%" stop-color="#111622" stop-opacity="0.88" />
                      </linearGradient>
                      <linearGradient id="desk-edge" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stop-color="#2c3548" />
                        <stop offset="100%" stop-color="#181f2e" />
                      </linearGradient>
                      <linearGradient id="alu-body" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#64748b" />
                        <stop offset="45%" stop-color="#334155" />
                        <stop offset="100%" stop-color="#1e293b" />
                      </linearGradient>
                      <linearGradient id="screen-glow" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#0f1f38" />
                        <stop offset="100%" stop-color="#070d18" />
                      </linearGradient>
                      <filter id="neon-glow" x="-25%" y="-25%" width="150%" height="150%">
                        <feGaussianBlur stdDeviation="3.5" result="b" />
                        <feComposite in="SourceGraphic" in2="b" operator="over" />
                      </filter>
                    </defs>

                    <rect x="20" y="16" width="235" height="24" rx="6" fill="rgba(0,229,255,0.08)" stroke="rgba(0,229,255,0.3)" />
                    <text x="32" y="32" fill="#7dd3fc" font-family="JetBrains Mono" font-size="10.5" font-weight="600">TOP DESK // CLEAN WORKSPACE</text>

                    <polygon points="105,365 795,365 855,485 45,485" fill="rgba(10, 16, 28, 0.72)" stroke="rgba(16, 245, 160, 0.22)" stroke-dasharray="6 4" stroke-width="1.4" />
                    <rect x="115" y="295" width="14" height="190" rx="3" fill="#1e293b" stroke="#334155" />
                    <rect x="770" y="295" width="14" height="190" rx="3" fill="#1e293b" stroke="#334155" />

                    <rect x="142" y="352" width="265" height="24" rx="6" fill="rgba(10, 22, 24, 0.92)" stroke="rgba(16,245,160,0.4)" />
                    <text x="154" y="368" fill="#6ee7b7" font-family="JetBrains Mono" font-size="10.5" font-weight="600">UNDER-DESK X-RAY // CABLE TRAY</text>

                    <!-- Under-Desk Device 1: UPS -->
                    <g class="bp-selectable" data-inspect="ups" transform="translate(155, 405)">
                      <rect x="0" y="0" width="145" height="44" rx="8" fill="#141925" stroke="#ff5a5f" stroke-width="1.6" />
                      <circle cx="18" cy="22" r="4" fill="#ff5a5f" class="led-blink" />
                      <rect x="34" y="13" width="16" height="18" rx="3" fill="#070b12" stroke="#475569" />
                      <rect x="56" y="13" width="16" height="18" rx="3" fill="#070b12" stroke="#475569" />
                      <rect x="78" y="13" width="16" height="18" rx="3" fill="#070b12" stroke="#475569" />
                      <rect x="100" y="13" width="16" height="18" rx="3" fill="#070b12" stroke="#475569" />
                      <text x="72" y="60" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono" font-size="10" font-weight="700">16A 서지보호 멀티탭 / UPS</text>
                    </g>

                    <!-- Under-Desk Device 2: 10GbE Switch -->
                    <g class="bp-selectable" data-inspect="switch" transform="translate(365, 398)">
                      <rect x="0" y="0" width="175" height="48" rx="8" fill="#111a2c" stroke="#00e5ff" stroke-width="1.7" />
                      <rect x="14" y="16" width="14" height="12" rx="2" fill="#070b12" stroke="#00e5ff" />
                      <rect x="34" y="16" width="14" height="12" rx="2" fill="#070b12" stroke="#00e5ff" />
                      <rect x="54" y="16" width="14" height="12" rx="2" fill="#070b12" stroke="#38bdf8" />
                      <rect x="74" y="16" width="14" height="12" rx="2" fill="#070b12" stroke="#38bdf8" />
                      <circle cx="21" cy="11" r="2.2" fill="#00e5ff" class="led-blink-fast" />
                      <circle cx="41" cy="11" r="2.2" fill="#10f5a0" class="led-blink" />
                      <circle cx="61" cy="11" r="2.2" fill="#00e5ff" class="led-blink-fast" />
                      <text x="132" y="27" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono" font-size="9.5" font-weight="700">10GbE SW</text>
                      <text x="87" y="65" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono" font-size="10" font-weight="700">10GbE 스위치 + Wi-Fi 6E 공유기</text>
                    </g>

                    <!-- Under-Desk Device 3: M1 Mac mini -->
                    <g class="bp-selectable" data-inspect="m1" transform="translate(605, 400)">
                      <rect x="0" y="0" width="132" height="42" rx="10" fill="url(#alu-body)" stroke="#10f5a0" stroke-width="1.8" />
                      <rect x="16" y="34" width="100" height="5" rx="2" fill="#070b12" />
                      <circle cx="114" cy="20" r="3" fill="#10f5a0" class="led-blink" />
                      <text x="60" y="24" text-anchor="middle" fill="#ffffff" font-family="Space Grotesk" font-size="11.5" font-weight="700">M1 Mac mini</text>
                      <text x="66" y="59" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono" font-size="10" font-weight="700">M1 16GB (하부 브라켓 · ~6W)</text>
                    </g>

                    <!-- Desk Surface -->
                    <polygon points="115,175 785,175 845,295 55,295" fill="url(#desk-top)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" />
                    <polygon points="55,295 845,295 845,310 55,310" fill="url(#desk-edge)" stroke="rgba(255,255,255,0.12)" />

                    <!-- Rear Thermal Clearance Zone -->
                    <g class="bp-selectable" data-inspect="thermal">
                      <polygon points="620,108 775,108 795,168 605,168" fill="rgba(255, 90, 95, 0.1)" stroke="rgba(255, 90, 95, 0.55)" stroke-dasharray="5 4" stroke-width="1.4" />
                      <text x="700" y="132" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono" font-size="9.5" font-weight="700">후면 배기 공간 (15~20cm+)</text>
                      <text x="700" y="147" text-anchor="middle" fill="#ff5a5f" font-family="JetBrains Mono" font-size="9">Peak 480W 열기 배출 구역</text>
                    </g>

                    <!-- 4K/5K Studio Monitor -->
                    <g class="bp-selectable" data-inspect="monitor" transform="translate(275, 58)">
                      <rect x="78" y="112" width="24" height="34" fill="#475569" />
                      <polygon points="58,144 122,144 128,154 52,154" fill="#64748b" />
                      <rect x="0" y="0" width="180" height="114" rx="8" fill="#0f172a" stroke="#64748b" stroke-width="2" />
                      <rect x="6" y="6" width="168" height="100" rx="4" fill="url(#screen-glow)" />
                      <rect x="16" y="18" width="52" height="6" rx="3" fill="#00e5ff" opacity="0.65" />
                      <rect x="16" y="30" width="96" height="5" rx="2" fill="#334155" />
                      <rect x="16" y="40" width="78" height="5" rx="2" fill="#334155" />
                      <rect x="16" y="54" width="138" height="38" rx="4" fill="rgba(0,229,255,0.08)" stroke="rgba(0,229,255,0.25)" />
                      <text x="85" y="77" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono" font-size="9.5">4K/5K Studio Display</text>
                    </g>

                    <!-- M4 MacBook -->
                    <g class="bp-selectable" data-inspect="m4" transform="translate(105, 145)">
                      <polygon points="22,86 108,86 116,102 14,102" fill="#334155" stroke="#475569" />
                      <polygon points="18,10 112,10 106,72 12,72" fill="#0b1324" stroke="#ffb020" stroke-width="1.8" />
                      <text x="62" y="42" text-anchor="middle" fill="#fde68a" font-family="Space Grotesk" font-size="11.5" font-weight="700">M4 MacBook</text>
                      <text x="62" y="57" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="9">24GB Client</text>
                      <polygon points="12,72 106,72 118,86 22,86" fill="#64748b" />
                    </g>

                    <!-- Keyboard & Trackpad -->
                    <g class="bp-selectable" data-inspect="kvm" transform="translate(275, 232)">
                      <polygon points="6,0 134,0 140,26 0,26" fill="#1e293b" stroke="#475569" stroke-width="1.2" />
                      <text x="70" y="16" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono" font-size="8.5">Keyboard</text>
                      <polygon points="152,0 202,0 206,26 148,26" fill="#1e293b" stroke="#475569" stroke-width="1.2" />
                      <text x="177" y="16" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono" font-size="8">Trackpad</text>
                    </g>

                    <!-- USB-C KVM Switch -->
                    <g class="bp-selectable" data-inspect="kvm" transform="translate(495, 198)">
                      <rect x="0" y="0" width="90" height="34" rx="7" fill="#0f1f1c" stroke="#10f5a0" stroke-width="1.7" />
                      <circle cx="16" cy="17" r="4" fill="#10f5a0" class="led-blink" />
                      <text x="53" y="15" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono" font-size="9" font-weight="700">USB-C KVM</text>
                      <text x="53" y="26" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono" font-size="8">1-Btn Switch</text>
                    </g>

                    <!-- M5 Ultra Studio -->
                    <g class="bp-selectable" data-inspect="m5" transform="translate(615, 165)">
                      <polygon points="14,0 124,0 138,18 0,18" fill="#64748b" stroke="#94a3b8" stroke-width="1" />
                      <rect x="0" y="18" width="138" height="68" rx="8" fill="url(#alu-body)" stroke="#00e5ff" stroke-width="2" filter="url(#neon-glow)" />
                      <rect x="24" y="66" width="10" height="4" rx="1.5" fill="#070b12" />
                      <rect x="40" y="66" width="10" height="4" rx="1.5" fill="#070b12" />
                      <rect x="58" y="66" width="22" height="4" rx="1.5" fill="#070b12" />
                      <circle cx="116" cy="68" r="2.6" fill="#00e5ff" class="led-blink" />
                      <text x="69" y="42" text-anchor="middle" fill="#ffffff" font-family="Space Grotesk" font-size="13" font-weight="700">M5 Ultra Studio</text>
                      <text x="69" y="57" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="9.5" font-weight="600">64c · 256GB · Headless</text>
                    </g>

                    <!-- TB5 SSD -->
                    <g class="bp-selectable" data-inspect="ssd" transform="translate(768, 206)">
                      <rect x="0" y="0" width="56" height="42" rx="6" fill="#1f180b" stroke="#ffb020" stroke-width="1.6" />
                      <text x="28" y="18" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono" font-size="8.5" font-weight="700">TB5 SSD</text>
                      <text x="28" y="31" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="7.5">NVMe 8TB</text>
                    </g>

                    <!-- Cables: LAN -->
                    <g class="cable-group" data-cable-type="lan" data-inspect="cable-lan" style="color:#00e5ff">
                      <path d="M 684 251 L 684 328 L 490 328 L 490 398" fill="none" stroke="#00e5ff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.45" />
                      <path d="M 684 251 L 684 328 L 490 328 L 490 398" fill="none" stroke="#00e5ff" stroke-width="3.2" class="pulse-line" />
                      <path d="M 540 422 L 605 422" fill="none" stroke="#00e5ff" stroke-width="3" opacity="0.5" />
                      <path d="M 540 422 L 605 422" fill="none" stroke="#00e5ff" stroke-width="3" class="pulse-line" />
                    </g>

                    <!-- Cables: TB5 -->
                    <g class="cable-group" data-cable-type="tb5" data-inspect="cable-tb5" style="color:#ffb020">
                      <path d="M 753 224 L 768 224" fill="none" stroke="#ffb020" stroke-width="4" stroke-linecap="round" opacity="0.6" />
                      <path d="M 753 224 L 768 224" fill="none" stroke="#fde68a" stroke-width="3" class="pulse-line" />
                    </g>

                    <!-- Cables: KVM -->
                    <g class="cable-group" data-cable-type="kvm" data-inspect="cable-kvm" style="color:#10f5a0">
                      <path d="M 218 215 L 495 215" fill="none" stroke="#10f5a0" stroke-width="2.8" opacity="0.45" />
                      <path d="M 218 215 L 495 215" fill="none" stroke="#10f5a0" stroke-width="2.8" class="pulse-line" />
                      <path d="M 520 198 L 520 156 L 455 156" fill="none" stroke="#10f5a0" stroke-width="2.8" opacity="0.45" />
                      <path d="M 520 198 L 520 156 L 455 156" fill="none" stroke="#10f5a0" stroke-width="2.8" class="pulse-line" />
                      <path d="M 585 215 L 615 215" fill="none" stroke="#10f5a0" stroke-width="2.2" stroke-dasharray="4 3" opacity="0.7" />
                    </g>

                    <!-- Cables: Power -->
                    <g class="cable-group" data-cable-type="power" data-inspect="cable-power" style="color:#ff5a5f">
                      <path d="M 300 427 L 365 427" fill="none" stroke="#ff5a5f" stroke-width="2.6" opacity="0.45" />
                      <path d="M 300 427 L 365 427" fill="none" stroke="#ff5a5f" stroke-width="2.6" class="pulse-line-slow" />
                      <path d="M 225 405 L 225 342 L 652 342 L 652 251" fill="none" stroke="#ff5a5f" stroke-width="2.8" opacity="0.4" />
                      <path d="M 225 405 L 225 342 L 652 342 L 652 251" fill="none" stroke="#ff5a5f" stroke-width="2.8" class="pulse-line-slow" />
                      <path d="M 185 405 L 185 247" fill="none" stroke="#ff5a5f" stroke-width="2.2" opacity="0.4" />
                    </g>

                    <!-- Cables: VPN -->
                    <g class="cable-group" data-cable-type="vpn" data-inspect="cable-vpn" style="color:#b388ff">
                      <path d="M 140 155 C 140 50, 445 20, 455 398" fill="none" stroke="#b388ff" stroke-width="2.2" stroke-dasharray="7 6" opacity="0.55" />
                      <rect x="44" y="54" width="174" height="24" rx="12" fill="#17102b" stroke="#b388ff" stroke-opacity="0.6" />
                      <text x="131" y="70" text-anchor="middle" fill="#d8b4fe" font-family="JetBrains Mono" font-size="9.5" font-weight="600">Wi-Fi 6E / Tailscale VPN</text>
                    </g>
                  </svg>
                </div>

                <!-- VIEW B: REAR I/O PORT PINOUT -->
                <div id="bp-view-rear" class="bp-view hidden w-full h-full flex items-center justify-center p-3">
                  <svg viewBox="0 0 880 480" class="w-full h-auto select-none">
                    <text x="24" y="30" fill="#7dd3fc" font-family="JetBrains Mono" font-size="11" font-weight="700">REAR I/O PORT PINOUT // 정밀 후면 포트 배선도</text>

                    <g class="bp-selectable" data-inspect="m5" transform="translate(30, 55)">
                      <rect x="0" y="0" width="380" height="155" rx="14" fill="#0f172a" stroke="#00e5ff" stroke-width="1.8" />
                      <text x="18" y="26" fill="#ffffff" font-family="Space Grotesk" font-size="13" font-weight="700">Mac Studio M5 Ultra (Rear I/O)</text>
                      <rect x="18" y="40" width="344" height="26" rx="6" fill="#070b12" stroke="#334155" stroke-dasharray="4 4" />
                      <text x="190" y="57" text-anchor="middle" fill="#64748b" font-family="JetBrains Mono" font-size="9">REAR EXHAUST VENT (공기 배출구 — 막힘 금지)</text>
                      <rect x="22" y="84" width="30" height="16" rx="4" fill="#1f180b" stroke="#ffb020" stroke-width="1.5" />
                      <text x="37" y="114" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="8.5">TB5 #1</text>
                      <rect x="60" y="84" width="30" height="16" rx="4" fill="#0c1322" stroke="#475569" />
                      <text x="75" y="114" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5">TB5 #2</text>
                      <rect x="98" y="84" width="30" height="16" rx="4" fill="#0c1322" stroke="#475569" />
                      <text x="113" y="114" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5">TB5 #3</text>
                      <rect x="148" y="80" width="44" height="24" rx="4" fill="#082f49" stroke="#00e5ff" stroke-width="1.8" />
                      <text x="170" y="118" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="9" font-weight="700">10GbE</text>
                      <rect x="210" y="84" width="40" height="16" rx="3" fill="#064e3b" stroke="#10f5a0" stroke-width="1.5" />
                      <text x="230" y="114" text-anchor="middle" fill="#10f5a0" font-family="JetBrains Mono" font-size="8.5">HDMI(비상)</text>
                      <rect x="304" y="78" width="52" height="28" rx="6" fill="#2a0f14" stroke="#ff5a5f" stroke-width="1.8" />
                      <text x="330" y="96" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono" font-size="9" font-weight="700">AC IN</text>
                      <text x="330" y="120" text-anchor="middle" fill="#ff5a5f" font-family="JetBrains Mono" font-size="8.5">480W Max</text>
                    </g>

                    <g class="bp-selectable" data-inspect="switch" transform="translate(470, 55)">
                      <rect x="0" y="0" width="380" height="120" rx="14" fill="#0f172a" stroke="#38bdf8" stroke-width="1.6" />
                      <text x="18" y="26" fill="#ffffff" font-family="Space Grotesk" font-size="13" font-weight="700">10GbE Switch + Router</text>
                      <rect x="24" y="52" width="54" height="28" rx="4" fill="#082f49" stroke="#00e5ff" stroke-width="1.6" />
                      <text x="51" y="70" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="9">P1 10G</text>
                      <rect x="92" y="52" width="54" height="28" rx="4" fill="#082f49" stroke="#00e5ff" stroke-width="1.6" />
                      <text x="119" y="70" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono" font-size="9">P2 1G</text>
                      <rect x="160" y="52" width="54" height="28" rx="4" fill="#17102b" stroke="#b388ff" stroke-width="1.5" />
                      <text x="187" y="70" text-anchor="middle" fill="#d8b4fe" font-family="JetBrains Mono" font-size="9">WAN</text>
                      <rect x="304" y="52" width="52" height="28" rx="6" fill="#2a0f14" stroke="#ff5a5f" stroke-width="1.5" />
                      <text x="330" y="70" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono" font-size="9">DC IN</text>
                    </g>

                    <g class="bp-selectable" data-inspect="m1" transform="translate(470, 290)">
                      <rect x="0" y="0" width="380" height="120" rx="14" fill="#0f172a" stroke="#10f5a0" stroke-width="1.6" />
                      <text x="18" y="26" fill="#ffffff" font-family="Space Grotesk" font-size="13" font-weight="700">M1 Mac mini 16GB (Rear I/O)</text>
                      <rect x="24" y="52" width="54" height="28" rx="4" fill="#082f49" stroke="#00e5ff" stroke-width="1.6" />
                      <text x="51" y="70" text-anchor="middle" fill="#00e5ff" font-family="JetBrains Mono" font-size="9">1GbE</text>
                      <rect x="94" y="56" width="44" height="20" rx="4" fill="#0c1322" stroke="#475569" />
                      <text x="116" y="70" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono" font-size="8.5">TB3</text>
                      <rect x="304" y="52" width="52" height="28" rx="6" fill="#2a0f14" stroke="#ff5a5f" stroke-width="1.5" />
                      <text x="330" y="70" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono" font-size="9">AC (~6W)</text>
                    </g>

                    <g class="bp-selectable" data-inspect="kvm" transform="translate(30, 290)">
                      <rect x="0" y="0" width="380" height="120" rx="14" fill="#0f172a" stroke="#10f5a0" stroke-width="1.6" />
                      <text x="18" y="26" fill="#ffffff" font-family="Space Grotesk" font-size="13" font-weight="700">USB-C KVM Hub & TB5 SSD</text>
                      <rect x="22" y="54" width="70" height="24" rx="4" fill="#1f180b" stroke="#ffb020" stroke-width="1.5" />
                      <text x="57" y="70" text-anchor="middle" fill="#ffb020" font-family="JetBrains Mono" font-size="8.5">TB5 NVMe</text>
                      <rect x="110" y="54" width="76" height="24" rx="4" fill="#064e3b" stroke="#10f5a0" stroke-width="1.5" />
                      <text x="148" y="70" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono" font-size="8.5">PC1: M4</text>
                      <rect x="200" y="54" width="76" height="24" rx="4" fill="#064e3b" stroke="#10f5a0" stroke-width="1.5" />
                      <text x="238" y="70" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono" font-size="8.5">PC2: M5U</text>
                      <rect x="290" y="54" width="74" height="24" rx="4" fill="#064e3b" stroke="#10f5a0" stroke-width="1.5" />
                      <text x="327" y="70" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono" font-size="8.5">DP OUT</text>
                    </g>

                    <path d="M 67 178 L 67 344" fill="none" stroke="#ffb020" stroke-width="3" class="pulse-line" />
                    <path d="M 200 180 L 200 235 L 521 235 L 521 135" fill="none" stroke="#00e5ff" stroke-width="3" class="pulse-line" />
                    <path d="M 589 135 L 589 258 L 521 258 L 521 342" fill="none" stroke="#00e5ff" stroke-width="2.8" class="pulse-line" />
                    <path d="M 260 178 L 260 344" fill="none" stroke="#10f5a0" stroke-width="2.4" stroke-dasharray="5 4" />
                  </svg>
                </div>

                <!-- VIEW C: THERMAL & POWER LOAD ANALYZER -->
                <div id="bp-view-thermal" class="bp-view hidden w-full h-full p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div class="font-mono text-xs text-red-400 uppercase font-bold">THERMAL & POWER SIMULATOR</div>
                      <h3 class="text-lg font-bold text-white">실시간 부하별 발열 배기 & 소비전력 분석</h3>
                    </div>
                    <div class="flex items-center gap-3 bg-black/40 border border-white/10 px-4 py-2.5 rounded-xl shrink-0">
                      <span class="font-mono text-xs text-slate-400 whitespace-nowrap">LLM 부하율</span>
                      <input id="thermal-load-slider" type="range" min="0" max="100" value="${App.state.m5LoadPct}" class="w-28 sm:w-36" />
                      <span id="thermal-load-val" class="font-mono text-sm font-bold text-cyan-300 w-10 text-right tabular-nums shrink-0">${App.state.m5LoadPct}%</span>
                    </div>
                  </div>

                  <div class="rounded-2xl bg-black/50 border border-white/10 p-4 flex flex-col sm:flex-row items-center justify-around gap-3">
                    <div class="text-center space-y-1">
                      <div class="font-mono text-[10px] text-cyan-400 whitespace-nowrap">FRONT INTAKE (하단 흡기)</div>
                      <div class="px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/30 font-mono text-xs text-cyan-200 whitespace-nowrap">
                        시원한 실내 공기 유입 →
                      </div>
                    </div>

                    <div class="relative px-5 py-4 rounded-2xl bg-slate-900 border-2 border-cyan-400/60 text-center shrink-0">
                      <div class="font-display text-sm font-bold text-white whitespace-nowrap">M5 Ultra Studio</div>
                      <div id="thermal-m5-watt" class="font-mono text-xl font-bold text-amber-300 mt-1 tabular-nums">178 W</div>
                      <div id="thermal-temp-badge" class="font-mono text-[10px] text-slate-400 mt-0.5 whitespace-nowrap">배기 온도: 보통 (~42°C)</div>
                    </div>

                    <div class="text-center space-y-1">
                      <div class="font-mono text-[10px] text-red-400 whitespace-nowrap">REAR EXHAUST (후면 20cm+ 필수)</div>
                      <div id="thermal-exhaust-box" class="px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-400/40 font-mono text-xs text-red-300 whitespace-nowrap">
                        → 뜨거운 열기 배출 (벽면 밀착 금지)
                      </div>
                    </div>
                  </div>

                  <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div class="glass-card rounded-xl p-3">
                      <div class="font-mono text-[10px] text-cyan-400">M5 Ultra</div>
                      <div id="pwr-m5" class="font-mono text-lg font-bold text-white mt-0.5 tabular-nums">178 W</div>
                      <div class="text-[10px] text-slate-400">Idle 15W ~ Max 480W</div>
                    </div>
                    <div class="glass-card rounded-xl p-3">
                      <div class="font-mono text-[10px] text-emerald-400">M1 Mac mini</div>
                      <div class="font-mono text-lg font-bold text-white mt-0.5 tabular-nums">6 W</div>
                      <div class="text-[10px] text-slate-400">24시간 초저전력</div>
                    </div>
                    <div class="glass-card rounded-xl p-3">
                      <div class="font-mono text-[10px] text-amber-400">M4 MacBook PD</div>
                      <div id="pwr-m4" class="font-mono text-lg font-bold text-white mt-0.5 tabular-nums">28 W</div>
                      <div class="text-[10px] text-slate-400">충전/작업 부하</div>
                    </div>
                    <div class="glass-card rounded-xl p-3">
                      <div class="font-mono text-[10px] text-slate-400">Monitor + 10G SW</div>
                      <div class="font-mono text-lg font-bold text-white mt-0.5 tabular-nums">55 W</div>
                      <div class="text-[10px] text-slate-400">45W + 10W 상시</div>
                    </div>
                    <div class="glass-card rounded-xl p-3 border-red-500/35 bg-red-500/10 col-span-2 sm:col-span-1">
                      <div class="font-mono text-[10px] text-red-300 font-bold">TOTAL DRAW</div>
                      <div id="pwr-total" class="font-mono text-xl font-bold text-red-300 mt-0.5 tabular-nums">267 W</div>
                      <div class="text-[10px] text-red-200/80">16A 멀티탭 여유 충분</div>
                    </div>
                  </div>

                  <div class="flex items-center justify-between gap-3 rounded-xl bg-cyan-500/10 border border-cyan-400/25 px-4 py-2.5">
                    <span class="text-xs text-cyan-200">벽면 이격 거리 및 실시간 기류 파티클 와류까지 정밀 시뮬레이션 하시겠습니까?</span>
                    <button id="jump-desk-thermal" class="btn-cta-ink px-3.5 py-1.5 rounded-lg bg-cyan-400 font-mono text-[11px] shrink-0 hover:bg-cyan-300 transition cursor-pointer whitespace-nowrap">
                      Module D 열역학 랩 →
                    </button>
                  </div>
                </div>
              </div>

              <!-- Right 4 Cols: Clickable Hardware & Cable Inspector Panel -->
              <div class="xl:col-span-4 glass-card rounded-2xl p-5 flex flex-col justify-between gap-5">
                <div class="space-y-4">
                  <div class="flex items-center justify-between">
                    <span class="px-2.5 py-1 rounded-md bg-cyan-500/15 border border-cyan-400/30 font-mono text-[10px] font-bold text-cyan-300 uppercase">
                      HARDWARE & CABLE INSPECTOR
                    </span>
                    <span id="insp-badge" class="font-mono text-[10px] text-slate-400">SELECTED</span>
                  </div>

                  <div>
                    <h3 id="insp-title" class="text-lg font-bold text-white">Mac Studio M5 Ultra (64c / 256GB)</h3>
                    <div id="insp-spec" class="font-mono text-xs text-cyan-400 mt-1">30c CPU · 64c GPU · 1,228 GB/s · 10GbE · TB5 · Headless Node</div>
                  </div>

                  <p id="insp-desc" class="text-sm text-slate-300 leading-relaxed">
                    클러스터의 핵심 추론 엔진입니다. 일상 앱을 띄우지 않는 헤드리스 서버로 운용하여 256GB 통합 메모리를 대형 LLM과 서브 이미지 생성(ComfyUI)에 100% 몰아줍니다.
                  </p>

                  <div class="rounded-xl bg-black/45 border border-white/10 p-3.5 space-y-2">
                    <div class="font-mono text-[10px] text-emerald-400 uppercase font-bold">RECOMMENDED SPEC & TIP</div>
                    <p id="insp-tip" class="text-xs text-slate-300 leading-relaxed">
                      • 후면 배기구와 벽면 사이 최소 15~20cm 여유 공간 확보<br />
                      • Cat6a 10GbE 유선 직결 + 접지된 16A 고용량 멀티탭 연결 권장
                    </p>
                  </div>
                </div>

                <div class="border-t border-white/10 pt-4 space-y-2">
                  <div class="font-mono text-[10px] text-slate-400 uppercase">CABLE COLOR CODE LEGEND</div>
                  <div class="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                    <div class="text-cyan-300">━ Cat6a 10GbE LAN</div>
                    <div class="text-amber-300">━ TB5 NVMe (120Gbps)</div>
                    <div class="text-emerald-300">━ USB-C KVM / DP</div>
                    <div class="text-red-400">━ AC Power / UPS</div>
                    <div class="text-violet-300 col-span-2">┅ Wi-Fi 6E / Tailscale VPN</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Bind View Switcher
      container.querySelectorAll('.bp-view-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = btn.dataset.bpView;
          container.querySelectorAll('.bp-view-btn').forEach((b) => {
            const active = b.dataset.bpView === v;
            b.className = active
              ? 'bp-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 transition cursor-pointer'
              : 'bp-view-btn px-3.5 py-2 rounded-xl text-xs font-bold border bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 transition cursor-pointer';
          });
          container.querySelectorAll('.bp-view').forEach((el) => el.classList.add('hidden'));
          container.querySelector('#bp-view-' + v).classList.remove('hidden');
        });
      });

      // Custom Image Overlay
      const customInput = container.querySelector('#custom-img-input');
      const overlayBox = container.querySelector('#custom-img-overlay');
      const overlayImg = container.querySelector('#custom-img-preview');
      const overlayOpacity = container.querySelector('#overlay-opacity');

      customInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          overlayImg.src = ev.target.result;
          overlayBox.classList.remove('hidden');
          App.showToast('이미지를 비교 뷰어에 불러왔습니다.');
        };
        reader.readAsDataURL(file);
      });
      overlayOpacity.addEventListener('input', () => {
        overlayImg.style.opacity = overlayOpacity.value / 100;
      });
      container.querySelector('#close-overlay-btn').addEventListener('click', () => {
        overlayBox.classList.add('hidden');
      });

      // Cable Filter Chips & Inspector
      const cableGroups = container.querySelectorAll('.cable-group');
      function updateInspector(key) {
        const d = inspectorData[key];
        if (!d) return;
        container.querySelector('#insp-title').textContent = d.title;
        container.querySelector('#insp-spec').textContent = d.spec;
        container.querySelector('#insp-desc').textContent = d.desc;
        container.querySelector('#insp-tip').innerHTML = d.tip.replace(/\n/g, '<br />');
      }

      container.querySelectorAll('.cable-filter-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const f = btn.dataset.filter;
          container.querySelectorAll('.cable-filter-btn').forEach((b) => {
            b.classList.toggle('ring-1', b === btn);
            b.classList.toggle('ring-white/60', b === btn);
          });
          cableGroups.forEach((g) => {
            if (f === 'all') {
              g.classList.remove('cable-dimmed', 'cable-highlighted');
            } else if (g.dataset.cableType === f) {
              g.classList.remove('cable-dimmed');
              g.classList.add('cable-highlighted');
            } else {
              g.classList.add('cable-dimmed');
              g.classList.remove('cable-highlighted');
            }
          });
          if (f !== 'all' && inspectorData['cable-' + f]) {
            updateInspector('cable-' + f);
          }
        });
      });

      container.querySelectorAll('[data-inspect]').forEach((el) => {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          updateInspector(el.dataset.inspect);
        });
      });

      // Thermal & Power Slider (Synced with Store + Module D)
      const thermalSlider = container.querySelector('#thermal-load-slider');
      function renderThermalLoad(load, emit = true) {
        container.querySelector('#thermal-load-val').textContent = load + '%';
        const m5w = Math.round(15 + (480 - 15) * (load / 100));
        const m4w = Math.round(15 + 50 * (load / 100));
        const total = m5w + 6 + m4w + 55;
        container.querySelector('#thermal-m5-watt').textContent = m5w + ' W';
        container.querySelector('#pwr-m5').textContent = m5w + ' W';
        container.querySelector('#pwr-m4').textContent = m4w + ' W';
        container.querySelector('#pwr-total').textContent = total + ' W';

        const tempEl = container.querySelector('#thermal-temp-badge');
        if (load < 30) tempEl.textContent = '배기 온도: 저온 (~34°C · 무소음)';
        else if (load < 75) tempEl.textContent = '배기 온도: 보통 (~46°C · 정숙)';
        else tempEl.textContent = '배기 온도: 고부하 (~62°C · 후면 20cm+ 필수)';

        if (emit) {
          App.updateState({ m5LoadPct: load, m5Watts: m5w }, 'thermal:load-sync');
        }
      }

      thermalSlider.addEventListener('input', () => renderThermalLoad(Number(thermalSlider.value), true));
      App.on('thermal:watts-from-desk', ({ m5Watts }) => {
        const load = Math.max(0, Math.min(100, Math.round(((m5Watts - 15) / (480 - 15)) * 100)));
        thermalSlider.value = load;
        renderThermalLoad(load, false);
      });
      renderThermalLoad(App.state.m5LoadPct, false);

      const jumpBtn = container.querySelector('#jump-desk-thermal');
      if (jumpBtn) {
        jumpBtn.addEventListener('click', () => App.navigateTo('desk-thermal'));
      }
    },
  };
})(window.ClusterApp);
