// ============================================================================
// MODULE H: 2026 MULTI-AXIS MODEL PERFORMANCE & COMPARISON SCENARIO ARENA
// Radar Chart + Pareto Scatter + Benchmark Bars + RAM/SSD Residency Breakdown
// ============================================================================
(function (App) {
  // Comprehensive Late-2026 (Dec 2026) Multi-Axis Benchmark & Hardware Profile Dataset
  const CONTENDERS = [
    {
      id: 'glm-53-flash',
      catalogId: 'glm-53-flash',
      name: 'GLM-5.3-Flash (oQ5e)',
      short: 'GLM-5.3 oQ5e',
      vendor: 'Zhipu AI',
      quant: 'oMLX oQ5e (5-bit)',
      color: '#00e5ff',
      ramGB: 184,
      ssdOffloadGB: 0,
      swapGB: 0,
      fit256: 'safe', // 'safe' | 'engram' | 'overflow'
      fitLabel: '✅ 256G RAM 풀상주',
      decodeTps: 68,
      prefillTps: 1850,
      deepSwe: 66.9,
      tb21: 88.2,
      tb41: 32.8,
      quantRetention: 98.5,
      klNote: 'oQ5e (5-bit급) · 사실상 무손실',
      modalities: 'Text · Image · Video (1M)',
      // 6-Axis Radar Scores (0..100 normalized for visual comparison)
      radar: {
        coding: 89,
        agent: 92,
        reasoning: 88,
        decode: 62,
        prefillKv: 82,
        fitQuality: 96,
      },
      summary: '2.5-bit 타협 없이 5-bit급 품질(184GB)로 256GB에 넉넉히 상주. 멀티모달 + 비동기 에이전트/도구 호출 최상위 균형.',
    },
    {
      id: 'deepseek-v41-oq25h',
      catalogId: 'deepseek-v41-flash',
      name: 'DeepSeek-V4.1-Flash (oQ2.5h + Engram)',
      short: 'DS-V4.1 oQ2.5h',
      vendor: 'DeepSeek',
      quant: 'oQ2.5h + SSD Engram',
      color: '#ffb020',
      ramGB: 210,
      ssdOffloadGB: 180,
      swapGB: 0,
      fit256: 'engram',
      fitLabel: '⚡ RAM 210G + SSD Engram 180G',
      decodeTps: 84,
      prefillTps: 2350,
      deepSwe: 72.1,
      tb21: 88.9,
      tb41: 52.0,
      quantRetention: 93.8,
      klNote: 'oQ4e 대비 KL ~0.00227 · DSpark MTP 60~92 t/s',
      modalities: 'Text · ViT Vision (1M DSA)',
      radar: {
        coding: 95,
        agent: 94,
        reasoning: 96,
        decode: 74,
        prefillKv: 86,
        fitQuality: 81,
      },
      summary: '196B Engram을 내장 SSD로 행(Row) 스트리밍하고 MoE 핵심만 RAM 상주. 코딩·터미널·수학 최강이지만 96K+ 장문 KV 여유는 빡빡함.',
    },
    {
      id: 'qwen38-flash-next',
      catalogId: 'qwen38-flash-next',
      name: 'Qwen3.8-Flash-Next (Q6 / oQ5e)',
      short: 'Qwen3.8-Next Q6',
      vendor: 'Alibaba Qwen',
      quant: 'oMLX Q6 (6-bit)',
      color: '#10f5a0',
      ramGB: 112,
      ssdOffloadGB: 0,
      swapGB: 0,
      fit256: 'safe',
      fitLabel: '✅ 256G 여유 상주 (112G)',
      decodeTps: 132,
      prefillTps: 5200,
      deepSwe: 58.7,
      tb21: 86.1,
      tb41: 25.3,
      quantRetention: 99.1,
      klNote: 'Q6 초고정밀 · SWE-Pro 62.5% / Multi 81%',
      modalities: 'Text · Vision (262K→1M)',
      radar: {
        coding: 85,
        agent: 83,
        reasoning: 80,
        decode: 91,
        prefillKv: 99,
        fitQuality: 98,
      },
      summary: 'M5 Ultra에서 Prefill 5,000+ tok/s · Decode 130+ tok/s 폭발적 체감 속도. 112GB만 차지해 Qwen4·이미지 모델과 동시 상주 최고.',
    },
    {
      id: 'qwen4-35b-a3b',
      catalogId: 'qwen4-35b-a3b',
      name: 'Qwen4-35B-A3B (Dec 2026 · oQ4e)',
      short: 'Qwen4-35B',
      vendor: 'Alibaba Qwen',
      quant: 'oQ4e-mtp (PLE)',
      color: '#38bdf8',
      ramGB: 34,
      ssdOffloadGB: 12,
      swapGB: 0,
      fit256: 'safe',
      fitLabel: '✅ 34G 초경량 (M4 24G도 가능)',
      decodeTps: 158,
      prefillTps: 6100,
      deepSwe: 61.8,
      tb21: 85.7,
      tb41: 21.2,
      quantRetention: 97.6,
      klNote: 'Dec 2026 신작 · 3.8B 활성 · 1M Native',
      modalities: 'Text · Image · Video (1M)',
      radar: {
        coding: 82,
        agent: 80,
        reasoning: 78,
        decode: 97,
        prefillKv: 98,
        fitQuality: 95,
      },
      summary: '2026년 12월 최신작. 단 34GB로 1M 네이티브 멀티모달 + DeepSWE 61.8% 달성. M5U 초고속 서브 워커 겸 M4 오프라인 1순위.',
    },
    {
      id: 'qwen3-coder-next',
      catalogId: 'qwen3-coder-next',
      name: 'Qwen3-Coder-Next (6-bit)',
      short: 'Qwen3-Coder 6b',
      vendor: 'Alibaba Qwen',
      quant: 'MLX 6-bit',
      color: '#2dd4bf',
      ramGB: 62,
      ssdOffloadGB: 0,
      swapGB: 0,
      fit256: 'safe',
      fitLabel: '✅ 62G 초고속 IDE 전용',
      decodeTps: 168,
      prefillTps: 5600,
      deepSwe: 56.4,
      tb21: 82.5,
      tb41: 23.0,
      quantRetention: 99.0,
      klNote: '3B 활성 · 실시간 IDE 자동완성 특화',
      modalities: 'Code / Text (256K)',
      radar: {
        coding: 84,
        agent: 78,
        reasoning: 70,
        decode: 99,
        prefillKv: 95,
        fitQuality: 97,
      },
      summary: '단 3B 활성으로 168 tok/s 초고속 스트리밍. Cursor/IDE 자동완성·즉각 리팩토링용으로 대형 추론 모델과 함께 띄우기 완벽.',
    },
    {
      id: 'minimax-m25',
      catalogId: 'minimax-m25',
      name: 'MiniMax-M2.5 (4-bit)',
      short: 'MiniMax-M2.5',
      vendor: 'MiniMax',
      quant: 'MLX 4-bit',
      color: '#a78bfa',
      ramGB: 129,
      ssdOffloadGB: 0,
      swapGB: 0,
      fit256: 'safe',
      fitLabel: '✅ 129G 쾌적 상주',
      decodeTps: 118,
      prefillTps: 3100,
      deepSwe: 60.5,
      tb21: 83.4,
      tb41: 26.8,
      quantRetention: 96.8,
      klNote: '230B-A10B · 표준 mlx-lm 100% 호환',
      modalities: 'Text · Agent (256K)',
      radar: {
        coding: 83,
        agent: 86,
        reasoning: 82,
        decode: 86,
        prefillKv: 88,
        fitQuality: 94,
      },
      summary: '표준 mlx-lm에서 별도 오프로드 없이 돌아가는 230B급 고속 MoE. 10B 활성으로 118 tok/s와 멀티에이전트 병렬성에 강점.',
    },
    {
      id: 'deepseek-v41-oq4e-ref',
      catalogId: 'deepseek-v41-flash',
      name: 'DeepSeek-V4.1 (oQ4e 원본 · 512G 기준 / 256G 스왑 시)',
      short: 'DS-V4.1 oQ4e (512G)',
      vendor: 'DeepSeek (Ref)',
      quant: 'oQ4e-mtp (Full 4-bit)',
      color: '#b388ff',
      ramGB: 238,
      ssdOffloadGB: 0,
      swapGB: 227,
      fit256: 'overflow',
      fitLabel: '❌ 256G 불가 (465GB · 스왑 시 2 t/s)',
      decodeTps: 2.1,
      prefillTps: 95,
      deepSwe: 74.2,
      tb21: 90.6,
      tb41: 58.0,
      quantRetention: 99.6,
      klNote: '512GB Mac 기준 최고점 (256G에선 SSD 스왑 붕괴!)',
      modalities: 'Text · ViT Vision (1M)',
      radar: {
        coding: 99,
        agent: 98,
        reasoning: 99,
        decode: 8,
        prefillKv: 14,
        fitQuality: 15,
      },
      summary: '512GB Mac Studio 기준 이론상 끝판왕(DeepSWE 74.2% / TB2.1 90.6%). 단 256GB에서 강제 실행 시 227GB 스왑으로 2 tok/s 붕괴!',
    },
    {
      id: 'deepseek-v41-gguf2bit',
      catalogId: 'deepseek-v41-flash',
      name: 'DeepSeek-V4.1 (일반 2-bit GGUF · 비권장 함정)',
      short: 'DS-V4.1 일반 2-bit',
      vendor: 'Naive 2-bit Quant',
      quant: 'UD-IQ2_XXS (No Engram)',
      color: '#ff5a5f',
      ramGB: 195,
      ssdOffloadGB: 0,
      swapGB: 0,
      fit256: 'safe',
      fitLabel: '⚠️ 256G 진입은 되나 지능 급락',
      decodeTps: 42,
      prefillTps: 920,
      deepSwe: 46.8,
      tb21: 69.5,
      tb41: 16.5,
      quantRetention: 71.5,
      klNote: '2-bit 함정(Trap) · 코딩/도구 호출 일관성 급감',
      modalities: 'Text Only (Degraded)',
      radar: {
        coding: 58,
        agent: 55,
        reasoning: 61,
        decode: 46,
        prefillKv: 52,
        fitQuality: 32,
      },
      summary: 'Engram 오프로드 없이 무작정 2-bit GGUF로 압축한 케이스. 메모리는 들어가지만 논리·테스트 작성·도구 호출이 크게 망가짐.',
    },
  ];

  const SCENARIOS = [
    {
      id: 'flagship-256',
      title: '1. 256GB 플래그십 정면 대결',
      badge: '가장 인기',
      ids: ['glm-53-flash', 'deepseek-v41-oq25h', 'qwen38-flash-next'],
      winner: '용도별 3파전: 무타협=GLM-5.3 · 극한추론=DS-V4.1 · 속도=Qwen3.8',
      takeaway:
        'M5 Ultra 256GB의 3대 핵심 선택지입니다. 2.5-bit 미세 열화가 싫다면 GLM-5.3-Flash(oQ5e 184G), 최고 코딩/수학 추론이 필요하면 DeepSeek-V4.1-Flash(oQ2.5h + Engram SSD), 5,000+ tok/s 프리필과 멀티 상주를 원하면 Qwen3.8-Flash-Next(112G)가 답입니다.',
      scatterMode: 'decode_vs_swe',
    },
    {
      id: 'quant-truth',
      title: '2. DeepSeek-V4.1 양자화 열화 진실',
      badge: '양자화 검증',
      ids: ['deepseek-v41-oq4e-ref', 'deepseek-v41-oq25h', 'deepseek-v41-gguf2bit', 'glm-53-flash'],
      winner: 'oQ2.5h+Engram(93.8% 보존·84 t/s) vs 일반 2-bit(71.5% 붕괴)',
      takeaway:
        '일반 2-bit GGUF는 지능이 급락하지만, oMLX의 Engram SSD 오프로드 + oQ2.5h 조합은 핵심 MoE만 보정 압축해 oQ4e 원본 대비 KL ~0.00227 수준으로 성능을 방어합니다. 반면 원본 oQ4e(465GB)를 256GB에 억지로 올리면 스왑으로 2 tok/s로 추락합니다.',
      scatterMode: 'ram_vs_retention',
    },
    {
      id: 'coding-agent',
      title: '3. 자율 코딩 에이전트 (IDE / 터미널)',
      badge: 'Claude Code급',
      ids: ['deepseek-v41-oq25h', 'glm-53-flash', 'qwen38-flash-next', 'qwen3-coder-next'],
      winner: '장기 터미널=DS-V4.1 (TB4.1 52%+) · 초고속 IDE=Qwen3.8 / Coder',
      takeaway:
        '터미널 자율 실행(Terminal-Bench 4.1 / DeepSWE v1.1)은 DeepSeek-V4.1-Flash와 GLM-5.3-Flash가 최상위이고, 수만 토큰 코드베이스를 매 턴 넣는 IDE 루프에서는 Prefill 5,000+ tok/s의 Qwen3.8-Flash-Next와 168 tok/s의 Qwen3-Coder-Next가 체감 반응성이 압도적입니다.',
      scatterMode: 'prefill_vs_swe',
    },
    {
      id: 'multimodal-1m',
      title: '4. 1M 초장문 + 네이티브 멀티모달',
      badge: 'Dec 2026 신작',
      ids: ['qwen4-35b-a3b', 'glm-53-flash', 'qwen38-flash-next', 'deepseek-v41-oq25h'],
      winner: '가성비 멀티모달=Qwen4-35B (34G·158 t/s) · 대형=GLM-5.3 (184G)',
      takeaway:
        '2026년 12월 출시된 Qwen4-35B-A3B는 단 34GB 메모리로 텍스트·이미지·비디오 + 1M 네이티브 컨텍스트 + DeepSWE 61.8%를 찍어내는 괴물입니다. M5U에서는 서브 멀티모달 워커로, M4 24GB 맥북에서는 오프라인 주력으로 완벽합니다.',
      scatterMode: 'decode_vs_swe',
    },
    {
      id: 'ssd-architecture',
      title: '5. RAM vs SSD Engram vs 스왑 붕괴',
      badge: '스토리지 계층',
      ids: ['glm-53-flash', 'deepseek-v41-oq25h', 'deepseek-v41-oq4e-ref', 'qwen4-35b-a3b'],
      winner: '핵심 Weight=RAM 100% 상주 · Engram/PLE 룩업만 내장 SSD 스트리밍',
      takeaway:
        '일반 Weight가 256GB RAM을 넘어 SSD 스왑에 빠지면 1,228 GB/s → 6 GB/s로 떨어져 2 tok/s로 붕괴합니다(보라색 막대). 반면 DeepSeek-V4.1의 196B Engram이나 Qwen4의 PLE처럼 작은 행만 랜덤 조회하는 테이블은 내장 SSD 오프로딩 시 60~158 tok/s가 유지됩니다.',
      scatterMode: 'decode_vs_swe',
    },
  ];

  const RADAR_AXES = [
    { key: 'coding', label: '코딩 (DeepSWE)' },
    { key: 'agent', label: '터미널·에이전트' },
    { key: 'reasoning', label: '심층 추론·수학' },
    { key: 'decode', label: '디코드 속도' },
    { key: 'prefillKv', label: '프리필·KV 효율' },
    { key: 'fitQuality', label: '256G 무손실 적합' },
  ];

  const BAR_METRICS = [
    { id: 'deepSwe', label: 'DeepSWE v1.1 (%)', unit: '%', max: 100, desc: '실전 멀티파일 소프트웨어 엔지니어링 해결률' },
    { id: 'tb21', label: 'Terminal-Bench 2.1 (%)', unit: '%', max: 100, desc: '터미널 기반 자율 에이전트 실행 정확도' },
    { id: 'tb41', label: 'Terminal-Bench 4.1 (%)', unit: '%', max: 70, desc: '2026 고난도 장기 자율 터미널 벤치마크' },
    { id: 'decodeTps', label: 'M5U Decode 속도 (tok/s)', unit: ' tok/s', max: 180, desc: 'M5 Ultra 256GB (oMLX/MTP) 실구동 출력 속도' },
    { id: 'prefillTps', label: 'M5U Prefill 속도 (tok/s)', unit: ' tok/s', max: 6500, desc: '대형 프롬프트/코드베이스 입력 처리 속도' },
    { id: 'quantRetention', label: '양자화 품질 보존율 (%)', unit: '%', max: 100, desc: '원본 고정밀 모델 대비 실효 지능 보존 비율' },
  ];

  App.modules['model-showdown'] = {
    render(container) {
      let curScenarioId = 'flagship-256';
      let selectedIds = [...SCENARIOS[0].ids];
      let curMetricId = 'deepSwe';
      let scatterMode = 'decode_vs_swe';
      let hoveredBubble = null;

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE H // Multi-Axis Model Comparison Arena</span>
                <span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 font-mono text-[10px] font-bold text-amber-300">DEC 2026 BENCHMARKS</span>
              </div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">2026 모델 비교 시나리오 & 다각도 성능 아레나</h2>
              <p class="text-sm text-slate-400 mt-1">M5 Ultra 256GB 실전 비교 시나리오별로 <strong class="text-slate-200">6축 레이더 · 속도vs지능 파레토 · 실측 벤치마크 · RAM/SSD Engram 계층 배치</strong>를 한눈에 비교합니다.</p>
            </div>
            <button id="ms-go-tetris" class="btn-cta-ink px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 font-mono text-xs shadow-lg hover:brightness-110 transition cursor-pointer shrink-0 whitespace-nowrap">
              🧱 메모리 테트리스로 이동 →
            </button>
          </div>

          <!-- 5 Comparison Scenario Selector Cards -->
          <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="font-mono text-[11px] text-cyan-300 font-bold uppercase">SELECT COMPARISON SCENARIO (5대 핵심 비교 시나리오)</div>
              <span class="font-mono text-[10.5px] text-slate-400">시나리오를 고르거나 아래 모델 칩으로 직접 최대 4개 조합 비교</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2.5" id="ms-scenario-grid">
              ${SCENARIOS.map(
                (sc) => `
                  <button data-sc-id="${sc.id}" class="ms-sc-btn text-left p-3 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-1.5 ${
                    sc.id === curScenarioId
                      ? 'bg-cyan-500/18 border-cyan-400/65 shadow-lg'
                      : 'bg-black/40 border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
                  }">
                    <span class="inline-block w-fit px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${
                      sc.id === curScenarioId ? 'bg-cyan-400/20 text-cyan-200' : 'bg-white/5 text-slate-400'
                    }">${sc.badge}</span>
                    <span class="text-xs font-bold text-white leading-snug">${sc.title}</span>
                  </button>
                `
              ).join('')}
            </div>

            <!-- Active Scenario Verdict Box -->
            <div class="rounded-2xl bg-gradient-to-r from-cyan-500/10 via-emerald-500/5 to-transparent border border-cyan-400/30 p-4 space-y-1.5">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono text-[10.5px] text-emerald-300 font-bold uppercase">SCENARIO VERDICT</span>
                <span id="ms-sc-winner" class="font-mono text-xs font-bold text-amber-300"></span>
              </div>
              <p id="ms-sc-takeaway" class="text-xs sm:text-sm text-slate-200 leading-relaxed"></p>
            </div>

            <!-- Direct Model Toggle Chips (Max 4) -->
            <div class="flex flex-wrap items-center gap-2 pt-1">
              <span class="font-mono text-[10.5px] text-slate-400 mr-1">비교 모델 (최대 4개):</span>
              <div id="ms-model-chips" class="flex flex-wrap gap-1.5"></div>
            </div>
          </div>

          <!-- ROW 1: 6-Axis Radar Chart + Speed vs Intelligence Pareto Scatter -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <!-- Left 6 Cols: 6-Axis Radar Canvas -->
            <div class="xl:col-span-6 glass-panel rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-mono text-[11px] text-cyan-400 font-bold uppercase">6-AXIS PERFORMANCE RADAR</div>
                  <h3 class="text-base font-bold text-white">6각 다각도 성능 프로필 비교</h3>
                </div>
                <div id="ms-radar-legend" class="flex flex-wrap gap-2 font-mono text-[10px]"></div>
              </div>
              <div class="rounded-2xl bg-[#05080f] border border-white/10 p-2 flex items-center justify-center">
                <canvas id="ms-radar-canvas" class="w-full block" style="height: 310px;"></canvas>
              </div>
            </div>

            <!-- Right 6 Cols: Pareto Frontier Scatter Canvas -->
            <div class="xl:col-span-6 glass-panel rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-mono text-[11px] text-emerald-400 font-bold uppercase">PARETO FRONTIER TRADE-OFF MAP</div>
                  <h3 class="text-base font-bold text-white">속도 · 지능 · 양자화 품질 산점도</h3>
                </div>
                <div class="flex flex-wrap gap-1">
                  <button data-scatter="decode_vs_swe" class="ms-scat-btn px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer">Decode vs DeepSWE</button>
                  <button data-scatter="prefill_vs_swe" class="ms-scat-btn px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer">Prefill vs DeepSWE</button>
                  <button data-scatter="ram_vs_retention" class="ms-scat-btn px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer">RAM vs 양자화보존</button>
                </div>
              </div>
              <div class="relative rounded-2xl bg-[#05080f] border border-white/10 p-2">
                <canvas id="ms-scatter-canvas" class="w-full block cursor-crosshair" style="height: 310px;"></canvas>
                <div id="ms-scatter-tip" class="hidden pointer-events-none absolute top-3 right-3 rounded-xl bg-[#070d18]/95 border border-cyan-400/50 px-3 py-2 font-mono text-[10.5px] shadow-2xl space-y-0.5 max-w-[230px]"></div>
              </div>
            </div>
          </div>

          <!-- ROW 2: Multi-Metric Benchmark Bars + RAM vs SSD Engram Residency Map -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <!-- Left 6 Cols: Interactive Benchmark Bar Showdown -->
            <div class="xl:col-span-6 glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
              <div>
                <div class="font-mono text-[11px] text-amber-300 font-bold uppercase">QUANTITATIVE BENCHMARK SHOWDOWN</div>
                <h3 class="text-base font-bold text-white">지표별 실측 벤치마크 비교 (클릭하여 정렬 전환)</h3>
              </div>

              <div class="flex flex-wrap gap-1.5" id="ms-metric-tabs">
                ${BAR_METRICS.map(
                  (m) =>
                    `<button data-m-id="${m.id}" class="ms-metric-btn px-2.5 py-1.5 rounded-xl font-mono text-[10.5px] font-bold border transition cursor-pointer whitespace-nowrap ${
                      m.id === curMetricId
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }">${m.label}</button>`
                ).join('')}
              </div>

              <div id="ms-metric-desc" class="text-xs text-slate-400"></div>
              <div id="ms-bench-bars" class="space-y-3"></div>
            </div>

            <!-- Right 6 Cols: Storage Hierarchy & RAM vs SSD Engram Residency Visualizer -->
            <div class="xl:col-span-6 glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-mono text-[11px] text-violet-300 font-bold uppercase">MEMORY VS SSD RESIDENCY ARCHITECTURE</div>
                  <h3 class="text-base font-bold text-white">256GB RAM · 내장 SSD(Engram) · 스왑 계층 분석</h3>
                </div>
                <div class="flex items-center gap-2.5 font-mono text-[9.5px] text-slate-400">
                  <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-cyan-400"></span>256G RAM</span>
                  <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-amber-400"></span>SSD Engram</span>
                  <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-red-500"></span>스왑 붕괴</span>
                </div>
              </div>

              <div id="ms-residency-list" class="space-y-3"></div>

              <div class="rounded-xl bg-black/45 border border-white/10 p-3 text-[11.5px] text-slate-300 leading-relaxed">
                <strong class="text-cyan-300">💡 핵심 원리:</strong> 일반 MoE/Dense 가중치는 <code class="text-cyan-200">1,228 GB/s</code> 256GB RAM에 100% 상주해야 하며, 넘쳐서 SSD 스왑이 발생하면 <code class="text-red-300">~2 tok/s</code>로 붕괴합니다. 반면 <code class="text-amber-300">Engram / PLE</code> 룩업 테이블만 내장 SSD에서 행(Row) 단위로 읽으면 <code class="text-emerald-300">60~158 tok/s</code>가 유지됩니다.
              </div>
            </div>
          </div>

          <!-- ROW 3: Side-by-Side Contender Deep Spec Cards -->
          <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3.5">
            <div class="font-mono text-[11px] text-cyan-300 font-bold uppercase">HEAD-TO-HEAD DETAILED SCORECARD</div>
            <div id="ms-scorecards" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5"></div>
          </div>
        </div>
      `;

      const radarCanvas = container.querySelector('#ms-radar-canvas');
      const radarCtx = radarCanvas.getContext('2d');
      const scatterCanvas = container.querySelector('#ms-scatter-canvas');
      const scatterCtx = scatterCanvas.getContext('2d');
      const scatterTip = container.querySelector('#ms-scatter-tip');
      let scatterPoints = [];

      function getSelectedContenders() {
        return selectedIds.map((id) => CONTENDERS.find((c) => c.id === id)).filter(Boolean);
      }

      function renderChips() {
        const chipsEl = container.querySelector('#ms-model-chips');
        chipsEl.innerHTML = CONTENDERS.map((c) => {
          const on = selectedIds.includes(c.id);
          return `
            <button data-c-id="${c.id}" class="ms-chip-btn px-2.5 py-1 rounded-xl font-mono text-[11px] font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
              on ? 'bg-white/12 text-white shadow' : 'bg-black/35 border-white/10 text-slate-400 hover:border-white/25'
            }" style="${on ? `border-color:${c.color};` : ''}">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${c.color}"></span>
              <span>${c.short}</span>
            </button>
          `;
        }).join('');

        chipsEl.querySelectorAll('.ms-chip-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.cId;
            if (selectedIds.includes(id)) {
              if (selectedIds.length <= 1) {
                App.showToast('최소 1개 모델은 선택되어 있어야 합니다.', 'amber');
                return;
              }
              selectedIds = selectedIds.filter((x) => x !== id);
            } else {
              if (selectedIds.length >= 4) {
                selectedIds.shift();
              }
              selectedIds.push(id);
            }
            refreshAll();
          });
        });
      }

      function renderScenarioHeader() {
        const sc = SCENARIOS.find((s) => s.id === curScenarioId) || SCENARIOS[0];
        container.querySelector('#ms-sc-winner').textContent = sc.winner;
        container.querySelector('#ms-sc-takeaway').textContent = sc.takeaway;

        container.querySelectorAll('.ms-sc-btn').forEach((btn) => {
          const on = btn.dataset.scId === curScenarioId;
          btn.className = `ms-sc-btn text-left p-3 rounded-2xl border transition cursor-pointer flex flex-col justify-between gap-1.5 ${
            on
              ? 'bg-cyan-500/18 border-cyan-400/65 shadow-lg'
              : 'bg-black/40 border-white/10 hover:border-white/25 hover:bg-white/[0.04]'
          }`;
        });
      }

      function drawRadar() {
        const list = getSelectedContenders();
        const legendEl = container.querySelector('#ms-radar-legend');
        legendEl.innerHTML = list
          .map(
            (c) =>
              `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/50 border border-white/10 text-slate-200"><span class="w-2 h-2 rounded-full" style="background:${c.color}"></span>${c.short}</span>`
          )
          .join('');

        const dpr = window.devicePixelRatio || 1;
        const rect = radarCanvas.getBoundingClientRect();
        if (rect.width === 0) return;
        if (radarCanvas.width !== Math.round(rect.width * dpr) || radarCanvas.height !== Math.round(rect.height * dpr)) {
          radarCanvas.width = Math.round(rect.width * dpr);
          radarCanvas.height = Math.round(rect.height * dpr);
        }

        radarCtx.save();
        radarCtx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;
        radarCtx.clearRect(0, 0, W, H);

        const cx = W / 2;
        const cy = H / 2 + 4;
        const maxR = Math.min(W * 0.34, H * 0.37);
        const n = RADAR_AXES.length;

        const ptOf = (axisIdx, ratio) => {
          const angle = -Math.PI / 2 + (axisIdx * 2 * Math.PI) / n;
          return { x: cx + Math.cos(angle) * maxR * ratio, y: cy + Math.sin(angle) * maxR * ratio, angle };
        };

        // Concentric hex grid rings (25%, 50%, 75%, 100%)
        [0.25, 0.5, 0.75, 1.0].forEach((r) => {
          radarCtx.beginPath();
          for (let i = 0; i < n; i++) {
            const p = ptOf(i, r);
            if (i === 0) radarCtx.moveTo(p.x, p.y);
            else radarCtx.lineTo(p.x, p.y);
          }
          radarCtx.closePath();
          radarCtx.strokeStyle = r === 1 ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.07)';
          radarCtx.lineWidth = 1;
          radarCtx.stroke();
        });

        // Axis spokes & labels
        RADAR_AXES.forEach((ax, i) => {
          const p = ptOf(i, 1.0);
          radarCtx.beginPath();
          radarCtx.moveTo(cx, cy);
          radarCtx.lineTo(p.x, p.y);
          radarCtx.strokeStyle = 'rgba(255,255,255,0.09)';
          radarCtx.stroke();

          const lp = ptOf(i, 1.22);
          radarCtx.fillStyle = '#cbd5e1';
          radarCtx.font = 'bold 10.5px "Pretendard", "JetBrains Mono", sans-serif';
          radarCtx.textAlign = Math.abs(lp.x - cx) < 12 ? 'center' : lp.x > cx ? 'left' : 'right';
          radarCtx.textBaseline = 'middle';
          radarCtx.fillText(ax.label, lp.x, lp.y);
        });

        // Draw each contender polygon
        list.forEach((c) => {
          radarCtx.beginPath();
          RADAR_AXES.forEach((ax, i) => {
            const val = (c.radar[ax.key] || 0) / 100;
            const p = ptOf(i, val);
            if (i === 0) radarCtx.moveTo(p.x, p.y);
            else radarCtx.lineTo(p.x, p.y);
          });
          radarCtx.closePath();
          radarCtx.fillStyle = c.color + '26';
          radarCtx.fill();
          radarCtx.strokeStyle = c.color;
          radarCtx.lineWidth = 2.4;
          radarCtx.shadowColor = c.color + '88';
          radarCtx.shadowBlur = 10;
          radarCtx.stroke();
          radarCtx.shadowBlur = 0;

          // Vertex dots
          RADAR_AXES.forEach((ax, i) => {
            const p = ptOf(i, (c.radar[ax.key] || 0) / 100);
            radarCtx.beginPath();
            radarCtx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
            radarCtx.fillStyle = c.color;
            radarCtx.fill();
          });
        });

        radarCtx.restore();
      }

      function drawScatter() {
        const dpr = window.devicePixelRatio || 1;
        const rect = scatterCanvas.getBoundingClientRect();
        if (rect.width === 0) return;
        if (scatterCanvas.width !== Math.round(rect.width * dpr) || scatterCanvas.height !== Math.round(rect.height * dpr)) {
          scatterCanvas.width = Math.round(rect.width * dpr);
          scatterCanvas.height = Math.round(rect.height * dpr);
        }

        scatterCtx.save();
        scatterCtx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;
        scatterCtx.clearRect(0, 0, W, H);

        const padL = 52;
        const padR = 26;
        const padT = 26;
        const padB = 38;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const modes = {
          decode_vs_swe: {
            xLabel: 'M5 Ultra Decode 속도 (tok/s) →',
            yLabel: 'DeepSWE v1.1 (%)',
            xMax: 185,
            yMin: 40,
            yMax: 80,
            getX: (c) => c.decodeTps,
            getY: (c) => c.deepSwe,
          },
          prefill_vs_swe: {
            xLabel: 'M5 Ultra Prefill 속도 (tok/s) →',
            yLabel: 'DeepSWE v1.1 (%)',
            xMax: 6600,
            yMin: 40,
            yMax: 80,
            getX: (c) => c.prefillTps,
            getY: (c) => c.deepSwe,
          },
          ram_vs_retention: {
            xLabel: '실사용 RAM 점유 (GB) →',
            yLabel: '양자화 품질 보존율 (%)',
            xMax: 256,
            yMin: 65,
            yMax: 102,
            getX: (c) => c.ramGB,
            getY: (c) => c.quantRetention,
          },
        };
        const cfg = modes[scatterMode] || modes.decode_vs_swe;

        const xOf = (v) => padL + (Math.max(0, Math.min(cfg.xMax, v)) / cfg.xMax) * plotW;
        const yOf = (v) => padT + plotH - ((Math.max(cfg.yMin, Math.min(cfg.yMax, v)) - cfg.yMin) / (cfg.yMax - cfg.yMin)) * plotH;

        // Sweet-spot quadrant highlight (top-right for speed vs intelligence; top-left for RAM vs retention)
        scatterCtx.fillStyle = 'rgba(16, 245, 160, 0.05)';
        if (scatterMode === 'ram_vs_retention') {
          scatterCtx.fillRect(padL, padT, plotW * 0.78, plotH * 0.35);
          scatterCtx.fillStyle = 'rgba(110, 231, 183, 0.55)';
          scatterCtx.font = 'bold 9.5px "JetBrains Mono", monospace';
          scatterCtx.textAlign = 'left';
          scatterCtx.fillText('★ 256GB SWEET SPOT (고품질 · 여유 RAM)', padL + 8, padT + 14);
        } else {
          scatterCtx.fillRect(padL + plotW * 0.45, padT, plotW * 0.55, plotH * 0.52);
          scatterCtx.fillStyle = 'rgba(110, 231, 183, 0.55)';
          scatterCtx.font = 'bold 9.5px "JetBrains Mono", monospace';
          scatterCtx.textAlign = 'right';
          scatterCtx.fillText('★ PARETO FRONTIER (고지능 · 고속)', W - padR - 8, padT + 14);
        }

        // Grid lines
        scatterCtx.font = '10px "JetBrains Mono", monospace';
        for (let i = 0; i <= 4; i++) {
          const yVal = cfg.yMin + ((cfg.yMax - cfg.yMin) / 4) * i;
          const y = yOf(yVal);
          scatterCtx.strokeStyle = 'rgba(255,255,255,0.06)';
          scatterCtx.beginPath();
          scatterCtx.moveTo(padL, y);
          scatterCtx.lineTo(W - padR, y);
          scatterCtx.stroke();
          scatterCtx.fillStyle = '#64748b';
          scatterCtx.textAlign = 'right';
          scatterCtx.fillText(`${Math.round(yVal)}%`, padL - 7, y + 3);

          const xVal = (cfg.xMax / 4) * i;
          const x = xOf(xVal);
          scatterCtx.strokeStyle = 'rgba(255,255,255,0.04)';
          scatterCtx.beginPath();
          scatterCtx.moveTo(x, padT);
          scatterCtx.lineTo(x, H - padB);
          scatterCtx.stroke();
          scatterCtx.fillStyle = '#64748b';
          scatterCtx.textAlign = 'center';
          scatterCtx.fillText(`${Math.round(xVal)}`, x, H - padB + 14);
        }

        // Axis titles
        scatterCtx.fillStyle = '#94a3b8';
        scatterCtx.font = 'bold 10px "JetBrains Mono", monospace';
        scatterCtx.textAlign = 'center';
        scatterCtx.fillText(cfg.xLabel, padL + plotW / 2, H - 8);

        // Plot ALL contenders (selected ones vivid + glowing, unselected dimmed for full context!)
        scatterPoints = [];
        const placedLabels = [];
        CONTENDERS.forEach((c) => {
          const isSel = selectedIds.includes(c.id);
          const x = xOf(cfg.getX(c));
          const y = yOf(cfg.getY(c));
          const r = isSel ? Math.max(8, Math.min(18, 6 + c.ramGB / 22)) : 6;
          scatterPoints.push({ c, x, y, r });

          scatterCtx.save();
          scatterCtx.globalAlpha = isSel ? 1.0 : 0.28;
          scatterCtx.beginPath();
          scatterCtx.arc(x, y, r, 0, Math.PI * 2);
          scatterCtx.fillStyle = c.color + (isSel ? 'cc' : '88');
          if (isSel) {
            scatterCtx.shadowColor = c.color;
            scatterCtx.shadowBlur = 14;
          }
          scatterCtx.fill();
          scatterCtx.shadowBlur = 0;
          scatterCtx.strokeStyle = hoveredBubble && hoveredBubble.id === c.id ? '#ffffff' : '#05080f';
          scatterCtx.lineWidth = hoveredBubble && hoveredBubble.id === c.id ? 2.5 : 1.6;
          scatterCtx.stroke();

          if (isSel) {
            scatterCtx.fillStyle = '#f8fafc';
            scatterCtx.font = 'bold 10px "JetBrains Mono", monospace';
            const alignRight = x > W - 125;
            const lx = alignRight ? x - r - 6 : x + r + 6;
            let ly = y + 3;
            for (const prev of placedLabels) {
              if (Math.abs(prev.lx - lx) < 95 && Math.abs(prev.ly - ly) < 15) {
                ly = prev.ly + (ly >= prev.ly ? 16 : -16);
              }
            }
            ly = Math.max(padT + 14, Math.min(H - padB - 6, ly));
            placedLabels.push({ lx, ly });
            scatterCtx.textAlign = alignRight ? 'right' : 'left';
            scatterCtx.fillText(c.short, lx, ly);
          }
          scatterCtx.restore();
        });

        scatterCtx.restore();
      }

      function renderBenchmarkBars() {
        const list = getSelectedContenders();
        const metric = BAR_METRICS.find((m) => m.id === curMetricId) || BAR_METRICS[0];
        container.querySelector('#ms-metric-desc').textContent = `${metric.label} — ${metric.desc}`;

        const sorted = [...list].sort((a, b) => (b[metric.id] || 0) - (a[metric.id] || 0));
        container.querySelector('#ms-bench-bars').innerHTML = sorted
          .map((c, idx) => {
            const val = c[metric.id] || 0;
            const pct = Math.max(2, Math.min(100, (val / metric.max) * 100));
            const formatted = metric.id === 'prefillTps' ? val.toLocaleString('ko-KR') : val;
            return `
              <div class="rounded-xl bg-black/45 border border-white/10 p-3 space-y-1.5">
                <div class="flex items-center justify-between gap-2 font-mono text-xs">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="px-1.5 py-0.5 rounded text-[9.5px] font-bold ${
                      idx === 0 ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40' : 'bg-white/5 text-slate-400'
                    }">#${idx + 1}</span>
                    <span class="font-bold text-white truncate">${c.name}</span>
                  </div>
                  <span class="font-bold tabular-nums shrink-0" style="color:${c.color}">${formatted}${metric.unit}</span>
                </div>
                <div class="h-3 rounded-full bg-slate-900 border border-white/10 overflow-hidden">
                  <div class="h-full rounded-full transition-all duration-300" style="width:${pct}%;background:${c.color};box-shadow:0 0 10px ${c.color}66;"></div>
                </div>
                <div class="flex justify-between font-mono text-[10px] text-slate-500">
                  <span>${c.klNote}</span>
                  <span>${c.fitLabel}</span>
                </div>
              </div>
            `;
          })
          .join('');
      }

      function renderResidencyMap() {
        const list = getSelectedContenders();
        const maxAxis = 480; // GB total scale for clear comparison including 465GB oQ4e overflow

        container.querySelector('#ms-residency-list').innerHTML = list
          .map((c) => {
            const ramPct = Math.min(100, (c.ramGB / maxAxis) * 100);
            const ssdPct = Math.min(100 - ramPct, (c.ssdOffloadGB / maxAxis) * 100);
            const swapPct = Math.min(100 - ramPct - ssdPct, (c.swapGB / maxAxis) * 100);
            const line256Pct = (256 / maxAxis) * 100;

            return `
              <div class="rounded-xl bg-black/45 border border-white/10 p-3 space-y-2">
                <div class="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span class="font-bold text-white">${c.short}</span>
                  <span class="text-[11px] font-bold tabular-nums ${
                    c.fit256 === 'overflow' ? 'text-red-400' : c.fit256 === 'engram' ? 'text-amber-300' : 'text-emerald-300'
                  }">${c.fitLabel}</span>
                </div>
                <div class="relative h-6 rounded-lg bg-slate-900 border border-white/10 overflow-hidden flex">
                  <div class="h-full bg-cyan-400/90 flex items-center justify-center font-mono text-[9.5px] font-bold text-slate-950 overflow-hidden" style="width:${ramPct}%">${c.ramGB >= 55 ? `RAM ${c.ramGB}G` : ''}</div>
                  ${
                    c.ssdOffloadGB > 0
                      ? `<div class="h-full bg-amber-400/90 flex items-center justify-center font-mono text-[9.5px] font-bold text-slate-950 overflow-hidden" style="width:${ssdPct}%">${c.ssdOffloadGB >= 50 ? `SSD Engram ${c.ssdOffloadGB}G` : ''}</div>`
                      : ''
                  }
                  ${
                    c.swapGB > 0
                      ? `<div class="h-full bg-red-500/95 flex items-center justify-center font-mono text-[9.5px] font-bold text-white overflow-hidden" style="width:${swapPct}%">SWAP +${c.swapGB}G (2 t/s)</div>`
                      : ''
                  }
                  <div class="absolute top-0 bottom-0 border-l-2 border-dashed border-white/75 pointer-events-none" style="left:${line256Pct}%" title="256GB Unified RAM 물리 경계"></div>
                </div>
                <div class="flex justify-between font-mono text-[10px] text-slate-400 tabular-nums">
                  <span>실측 속도: <strong style="color:${c.color}">${c.decodeTps} tok/s</strong> (Prefill ${c.prefillTps.toLocaleString('ko-KR')} t/s)</span>
                  <span>256GB 물리선 기준</span>
                </div>
              </div>
            `;
          })
          .join('');
      }

      function renderScorecards() {
        const list = getSelectedContenders();
        container.querySelector('#ms-scorecards').innerHTML = list
          .map((c) => {
            const canLoad = c.fit256 !== 'overflow' && c.id !== 'deepseek-v41-gguf2bit';
            return `
              <div class="glass-card rounded-2xl p-4 flex flex-col justify-between gap-3" style="border-color:${c.color}55;">
                <div class="space-y-2.5">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <div class="font-mono text-[10px] text-slate-400">${c.vendor} · ${c.quant}</div>
                      <h4 class="text-sm font-bold text-white leading-snug mt-0.5">${c.short}</h4>
                    </div>
                    <span class="w-3 h-3 rounded-full shrink-0 mt-1" style="background:${c.color};box-shadow:0 0 10px ${c.color};"></span>
                  </div>

                  <div class="grid grid-cols-2 gap-1.5 font-mono text-[10.5px] tabular-nums">
                    <div class="rounded-lg bg-black/45 border border-white/10 p-2">
                      <div class="text-[9px] text-slate-500">DeepSWE / TB2.1</div>
                      <div class="font-bold text-white">${c.deepSwe}% / ${c.tb21}%</div>
                    </div>
                    <div class="rounded-lg bg-black/45 border border-white/10 p-2">
                      <div class="text-[9px] text-slate-500">M5U Decode</div>
                      <div class="font-bold" style="color:${c.color}">${c.decodeTps} tok/s</div>
                    </div>
                    <div class="rounded-lg bg-black/45 border border-white/10 p-2">
                      <div class="text-[9px] text-slate-500">Prefill 속도</div>
                      <div class="font-bold text-emerald-300">${c.prefillTps.toLocaleString('ko-KR')} t/s</div>
                    </div>
                    <div class="rounded-lg bg-black/45 border border-white/10 p-2">
                      <div class="text-[9px] text-slate-500">품질 보존율</div>
                      <div class="font-bold text-amber-300">${c.quantRetention}%</div>
                    </div>
                  </div>

                  <div class="font-mono text-[10px] text-cyan-300">${c.modalities}</div>
                  <p class="text-[11.5px] text-slate-300 leading-relaxed">${c.summary}</p>
                </div>

                ${
                  canLoad
                    ? `<button data-ms-load="${c.catalogId}" class="ms-load-btn w-full py-2 rounded-xl bg-white/10 hover:bg-cyan-500/25 border border-white/15 hover:border-cyan-400/50 font-mono text-[11px] font-bold text-cyan-200 transition cursor-pointer">🧱 256GB 테트리스에 배치</button>`
                    : `<div class="w-full py-2 rounded-xl bg-red-500/10 border border-red-500/30 font-mono text-[10.5px] font-bold text-red-300 text-center">⚠️ 256GB 실전 비권장 (비교 기준)</div>`
                }
              </div>
            `;
          })
          .join('');

        container.querySelectorAll('.ms-load-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            App.emit('tetris:add-model', { modelId: btn.dataset.msLoad, solo: true, navigate: true });
          });
        });
      }

      function refreshAll() {
        renderScenarioHeader();
        renderChips();
        drawRadar();
        drawScatter();
        renderBenchmarkBars();
        renderResidencyMap();
        renderScorecards();
      }

      // Bindings
      container.querySelectorAll('.ms-sc-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          curScenarioId = btn.dataset.scId;
          const sc = SCENARIOS.find((s) => s.id === curScenarioId);
          if (sc) {
            selectedIds = [...sc.ids];
            scatterMode = sc.scatterMode;
            container.querySelectorAll('.ms-scat-btn').forEach((b) => {
              const on = b.dataset.scatter === scatterMode;
              b.className = on
                ? 'ms-scat-btn px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer'
                : 'ms-scat-btn px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer';
            });
          }
          refreshAll();
        });
      });

      container.querySelectorAll('.ms-metric-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          curMetricId = btn.dataset.mId;
          container.querySelectorAll('.ms-metric-btn').forEach((b) => {
            const on = b.dataset.mId === curMetricId;
            b.className = on
              ? 'ms-metric-btn px-2.5 py-1.5 rounded-xl font-mono text-[10.5px] font-bold border transition cursor-pointer whitespace-nowrap bg-amber-500/20 border-amber-400/60 text-amber-200'
              : 'ms-metric-btn px-2.5 py-1.5 rounded-xl font-mono text-[10.5px] font-bold border transition cursor-pointer whitespace-nowrap bg-white/5 border-white/10 text-slate-300 hover:bg-white/10';
          });
          renderBenchmarkBars();
        });
      });

      container.querySelectorAll('.ms-scat-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          scatterMode = btn.dataset.scatter;
          container.querySelectorAll('.ms-scat-btn').forEach((b) => {
            const on = b.dataset.scatter === scatterMode;
            b.className = on
              ? 'ms-scat-btn px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold border bg-cyan-500/20 border-cyan-400/60 text-cyan-200 cursor-pointer'
              : 'ms-scat-btn px-2.5 py-1 rounded-lg font-mono text-[10px] font-bold border bg-white/5 border-white/10 text-slate-300 cursor-pointer';
          });
          drawScatter();
        });
      });

      // Scatter hover tooltip
      scatterCanvas.addEventListener('mousemove', (e) => {
        const rect = scatterCanvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        let hit = null;
        for (const pt of scatterPoints) {
          const dist = Math.hypot(mx - pt.x, my - pt.y);
          if (dist <= pt.r + 7) {
            hit = pt.c;
            break;
          }
        }
        hoveredBubble = hit;
        if (hit) {
          scatterTip.innerHTML = `
            <div class="font-bold text-white">${hit.name}</div>
            <div style="color:${hit.color}">DeepSWE ${hit.deepSwe}% · TB2.1 ${hit.tb21}%</div>
            <div class="text-emerald-300">Decode ${hit.decodeTps} t/s · Prefill ${hit.prefillTps.toLocaleString('ko-KR')} t/s</div>
            <div class="text-slate-300">RAM ${hit.ramGB}G${hit.ssdOffloadGB ? ` + Engram ${hit.ssdOffloadGB}G` : ''} · 보존 ${hit.quantRetention}%</div>
          `;
          scatterTip.classList.remove('hidden');
        } else {
          scatterTip.classList.add('hidden');
        }
        drawScatter();
      });
      scatterCanvas.addEventListener('mouseleave', () => {
        hoveredBubble = null;
        scatterTip.classList.add('hidden');
        drawScatter();
      });

      container.querySelector('#ms-go-tetris').addEventListener('click', () => App.navigateTo('memory-tetris'));

      App.on('module:activated', (id) => {
        if (id === 'model-showdown') {
          setTimeout(() => {
            drawRadar();
            drawScatter();
          }, 30);
        }
      });
      window.addEventListener('resize', () => {
        if (App.state.activeModule === 'model-showdown') {
          drawRadar();
          drawScatter();
        }
      });

      refreshAll();
    },
  };
})(window.ClusterApp);
