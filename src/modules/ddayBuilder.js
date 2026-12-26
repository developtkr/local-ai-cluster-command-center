// ============================================================================
// MODULE E: D-DAY ONE-CLICK BOOTSTRAP MISSION CONTROL (Upgrades Baseline S5)
// ============================================================================
(function (App) {
  const STACK_DEFS = {
    m5: [
      { id: 'mlx', name: 'oMLX / MLX Server (Engram · MTP · :8080)', svgLabel: 'oMLX / MLX Server', port: ':8080', desc: 'DeepSeek-V4.1 Engram SSD 오프로드 + Qwen4/GLM-5.3 고속 추론', defaultOn: true },
      { id: 'llamacpp', name: 'llama.cpp Server (GGUF)', svgLabel: 'llama.cpp GGUF', port: ':8081', desc: 'GGUF 양자화 모델 병행/백업 런타임', defaultOn: false },
      { id: 'comfyui', name: 'ComfyUI (FLUX.2 / Qwen-Image-2.1)', svgLabel: 'ComfyUI (MPS)', port: ':8188', desc: 'FLUX.2 · Qwen-Image-2.1 GGUF 서브 이미지 서버', defaultOn: true },
      { id: 'wired', name: 'iogpu.wired_limit_mb 영구 튜닝', svgLabel: 'wired_limit LaunchD', port: 'sysctl', desc: 'LaunchDaemon으로 부팅 시 GPU 상한 자동 해금', defaultOn: true },
      { id: 'pmset', name: 'Headless 전원 / SSH / 화면공유', svgLabel: 'Headless pmset/SSH', port: ':22', desc: 'pmset 절전 차단 + 정전 자동재시작 + WoL', defaultOn: true },
      { id: 'static10g', name: '10GbE 고정 IP (192.168.0.50)', svgLabel: '10GbE Static IP', port: '10GbE', desc: '유선 10GbE 인터페이스 고정 IPv4 바인딩', defaultOn: true },
    ],
    m1: [
      { id: 'litellm', name: 'LiteLLM Proxy Gateway', svgLabel: 'LiteLLM Proxy', port: ':4000', desc: '단일 OpenAI 호환 라우터 + 클라우드 폴백', defaultOn: true },
      { id: 'openwebui', name: 'Open WebUI', svgLabel: 'Open WebUI', port: ':3000', desc: '사내/개인용 채팅·RAG 통합 웹 콘솔', defaultOn: true },
      { id: 'vectordb', name: 'Vector DB (pgvector / Milvus Lite)', svgLabel: 'Vector DB (pgvector)', port: ':5432', desc: '로컬 문서 임베딩 및 롱컨텍스트 RAG 저장소', defaultOn: true },
      { id: 'tsRouter', name: 'Tailscale Subnet Router', svgLabel: 'Tailscale Router', port: 'VPN', desc: '외부에서 192.168.0.0/24 내부망 무설정 접근', defaultOn: true },
      { id: 'orbstack', name: 'OrbStack / Docker Compose', svgLabel: 'OrbStack Docker', port: 'Docker', desc: '경량 컨테이너 런타임 (M1 16GB 메모리 절약)', defaultOn: true },
    ],
    m4: [
      { id: 'tsClient', name: 'Tailscale Client + MagicDNS', svgLabel: 'Tailscale Client', port: 'Tailnet', desc: '외출 시 자동 암호화 터널링 (m1-gw.tailnet)', defaultOn: true },
      { id: 'ideEnv', name: 'OpenAI 호환 환경변수 & IDE 연동', svgLabel: 'IDE / OpenAI SDK', port: 'SDK', desc: 'Cursor / Claude Code / Python SDK 엔드포인트', defaultOn: true },
      { id: 'offline', name: 'oMLX / MLX 오프라인 비상 (Qwen4-35B / Qwen3.8-27B)', svgLabel: 'Offline Qwen4/3.8', port: ':11434', desc: '비행기·단절 시 M4 24GB 자체 Qwen4-35B-A3B (46 tok/s)', defaultOn: true },
    ],
  };

  // Baseline D-Day Checklist Items Preserved Verbatim + Seamless Integration
  const ddayItems = [
    { id: 'd1', title: '카드 일시불 한도 & FDS 차단 여부 사전 확인', desc: '출고 직전 본승인 튕김으로 순번이 밀리는 것 방지' },
    { id: 'd2', title: 'Cat6a 랜선 · 16A 멀티탭 · 하부 트레이 세팅', desc: '책상 하부 배선 공간을 미리 정리해 두기' },
    { id: 'd3', title: 'M5 Ultra 후면 배기 공간(15~20cm+) 확보', desc: '최대 480W 피크 발열 배출 동선 체크' },
    { id: 'd4', title: 'M1 Mac mini에 LiteLLM · Open WebUI · Tailscale 사전 구축', desc: 'M5U 도착 즉시 엔드포인트만 연결하면 완료' },
  ];

  App.modules['dday-builder'] = {
    render(container) {
      const enabled = {};
      Object.values(STACK_DEFS)
        .flat()
        .forEach((s) => {
          enabled[s.id] = s.defaultOn;
        });

      let activeTab = 'setup_m5_ultra.sh';
      let ddayState = App.storage.get('m5u_dday_state', {});

      container.innerHTML = `
        <div class="space-y-6">
          <!-- Header -->
          <div class="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-emerald-400 uppercase tracking-widest">MODULE E // D-Day One-Click Bootstrap Mission Control</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">D-Day '원클릭 부트스트랩' 스택 빌더 & 체크리스트</h2>
              <p class="text-sm text-slate-400 mt-1">각 노드의 소프트웨어 스택을 토글하면 상단 아키텍처 포트 연결과 하단 실행 스크립트 4종이 실시간으로 자동 조립됩니다.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button id="dd-copy-btn" class="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-cyan-500/25 border border-white/15 font-mono text-xs font-bold text-white transition cursor-pointer">
                📋 현재 스크립트 복사
              </button>
              <button id="dd-dl-btn" class="btn-cta-ink px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 font-mono text-xs shadow-lg hover:brightness-110 transition cursor-pointer whitespace-nowrap">
                ⬇️ 현재 파일 다운로드
              </button>
            </div>
          </div>

          <!-- Live Mini Architecture Diagram -->
          <div class="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="font-mono text-[11px] text-cyan-300 font-bold uppercase">LIVE STACK ARCHITECTURE & PORT TOPOLOGY</span>
              <span id="dd-sync-pill" class="font-mono text-[11px] text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2.5 py-1 rounded-lg tabular-nums">
                Module A 연동: ${App.state.wiredLimitGB}GB Wired · ${App.state.primaryModelName}
              </span>
            </div>
            <div class="rounded-2xl bg-[#05080f] border border-white/10 p-2 overflow-x-auto">
              <svg id="dd-arch-svg" viewBox="0 0 920 232" class="w-full min-w-[640px] h-auto select-none"></svg>
            </div>
          </div>

          <!-- 3-Node Stack Builder Columns -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <!-- Node A: M5 Ultra -->
            <div class="glass-panel rounded-3xl p-4 space-y-3 border-cyan-500/25">
              <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div>
                  <div class="font-mono text-[10px] text-cyan-400 font-bold">NODE A // 192.168.0.50</div>
                  <h3 class="text-sm font-bold text-white">M5 Ultra Mac Studio (256GB)</h3>
                </div>
                <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">INFERENCE</span>
              </div>
              <div id="dd-col-m5" class="space-y-2"></div>
            </div>

            <!-- Node B: M1 Mac mini -->
            <div class="glass-panel rounded-3xl p-4 space-y-3 border-emerald-500/25">
              <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div>
                  <div class="font-mono text-[10px] text-emerald-400 font-bold">NODE B // 192.168.0.10</div>
                  <h3 class="text-sm font-bold text-white">M1 Mac mini (16GB · 24/7)</h3>
                </div>
                <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">GATEWAY</span>
              </div>
              <div id="dd-col-m1" class="space-y-2"></div>
            </div>

            <!-- Node C: M4 MacBook -->
            <div class="glass-panel rounded-3xl p-4 space-y-3 border-amber-500/25">
              <div class="flex items-center justify-between border-b border-white/10 pb-2.5">
                <div>
                  <div class="font-mono text-[10px] text-amber-400 font-bold">NODE C // WORKSTATION</div>
                  <h3 class="text-sm font-bold text-white">M4 MacBook (24GB · Client)</h3>
                </div>
                <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/30">CLIENT</span>
              </div>
              <div id="dd-col-m4" class="space-y-2"></div>
            </div>
          </div>

          <!-- Auto-Generated Executable Script Viewer (4 Tabs) -->
          <div class="glass-panel rounded-3xl overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-black/50 border-b border-white/10">
              <div class="flex flex-wrap gap-1.5" id="dd-script-tabs">
                <button data-dd-tab="setup_m5_ultra.sh" class="dd-tab-btn px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border bg-cyan-500/20 text-cyan-200 border-cyan-400/45 cursor-pointer">1. setup_m5_ultra.sh</button>
                <button data-dd-tab="setup_m1_infra.sh" class="dd-tab-btn px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border border-transparent text-slate-400 hover:text-white cursor-pointer">2. setup_m1_infra.sh</button>
                <button data-dd-tab="litellm_config.yaml" class="dd-tab-btn px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border border-transparent text-slate-400 hover:text-white cursor-pointer">3. litellm_config.yaml</button>
                <button data-dd-tab="m4_client_env.sh" class="dd-tab-btn px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border border-transparent text-slate-400 hover:text-white cursor-pointer">4. m4_client_env.sh</button>
              </div>
              <div class="flex items-center gap-2">
                <span id="dd-line-count" class="font-mono text-[11px] text-slate-400 tabular-nums">0 lines</span>
                <button id="dd-copy-btn-2" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-cyan-500/25 border border-white/15 font-mono text-[11px] text-slate-200 cursor-pointer">📋 복사</button>
                <button id="dd-dl-btn-2" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 font-mono text-[11px] text-emerald-200 cursor-pointer">⬇️ 저장</button>
              </div>
            </div>
            <div class="p-4 sm:p-5 bg-[#05080f] overflow-x-auto max-h-[430px] overflow-y-auto">
              <pre id="dd-code-viewer" class="code-pre text-xs sm:text-[12.5px] leading-relaxed text-slate-200"></pre>
            </div>
          </div>

          <!-- Integrated Baseline D-Day Prep Checklist -->
          <div class="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 class="text-base sm:text-lg font-bold text-white">🚀 M5 Ultra 도착 전 D-Day 준비 체크리스트</h3>
                <p class="text-xs text-slate-400">클릭 시 완료 상태가 브라우저에 자동 저장됩니다. (기존 브리핑 체크 상태 호환)</p>
              </div>
              <div class="flex items-center gap-3">
                <div class="w-36 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div id="dday-bar" class="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300" style="width:0%"></div>
                </div>
                <span id="dday-pct" class="font-mono text-sm font-bold text-cyan-300 w-10 text-right tabular-nums">0%</span>
              </div>
            </div>
            <div id="dday-list" class="grid grid-cols-1 md:grid-cols-2 gap-3"></div>
          </div>
        </div>
      `;

      function generateScripts() {
        const wiredGB = App.state.wiredLimitGB || 224;
        const wiredMB = wiredGB * 1024;
        const hfModel = App.state.primaryModelHfId || 'mlx-community/Qwen3.8-Flash-Next-6bit';
        const m5Ip = '192.168.0.50';
        const m1Host = enabled.tsClient && enabled.tsRouter ? 'm1-gw.tailnet' : '192.168.0.10';
        const hasCoderActive = (App.state.activeModelIds || []).includes('qwen3-coder-next');
        const isDeepSeekV41 = (App.state.activeModelIds || []).includes('deepseek-v41-flash');

        // 1. setup_m5_ultra.sh
        const m5Lines = [
          '#!/usr/bin/env bash',
          '# =============================================================================',
          '# Node A: M5 Ultra Mac Studio (256GB Unified Memory) Headless Bootstrap',
          '# Idempotent Setup Script — Generated by Local AI Cluster Command Center',
          '# =============================================================================',
          'set -euo pipefail',
          '',
          'log() { printf "\\n\\033[1;36m[M5-ULTRA]\\033[0m %s\\n" "$1"; }',
          '',
          '# 0. Homebrew & uv (Idempotency Guard)',
          'if ! command -v brew >/dev/null 2>&1; then',
          '  log "Installing Homebrew..."',
          '  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"',
          'fi',
          'command -v uv >/dev/null 2>&1 || brew install uv',
        ];

        if (enabled.pmset) {
          m5Lines.push(
            '',
            '# 1. Headless Power Management, SSH & Screen Sharing',
            'log "Configuring pmset (no-sleep, auto-restart on power loss, Wake-on-LAN)..."',
            'sudo pmset -a sleep 0 displaysleep 10 disksleep 0 autorestart 1 womp 1',
            'sudo systemsetup -setremotelogin on >/dev/null 2>&1 || true',
            'log "SSH enabled on :22 (Headless remote administration ready)"'
          );
        }

        if (enabled.wired) {
          m5Lines.push(
            '',
            `# 2. Persistent GPU Wired Memory Limit (${wiredGB}GB = ${wiredMB}MB — synced from Memory Tetris Lab)`,
            `log "Unlocking iogpu.wired_limit_mb=${wiredMB} (${wiredGB}GB) with LaunchDaemon..."`,
            `sudo sysctl iogpu.wired_limit_mb=${wiredMB}`,
            'PLIST_PATH="/Library/LaunchDaemons/com.localai.wiredlimit.plist"',
            'if [ ! -f "$PLIST_PATH" ] || ! grep -q "' + wiredMB + '" "$PLIST_PATH"; then',
            '  sudo tee "$PLIST_PATH" >/dev/null <<EOF',
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
            '<plist version="1.0"><dict>',
            '  <key>Label</key><string>com.localai.wiredlimit</string>',
            '  <key>ProgramArguments</key><array>',
            '    <string>/usr/sbin/sysctl</string>',
            `    <string>iogpu.wired_limit_mb=${wiredMB}</string>`,
            '  </array>',
            '  <key>RunAtLoad</key><true/>',
            '</dict></plist>',
            'EOF',
            '  sudo chown root:wheel "$PLIST_PATH" && sudo chmod 644 "$PLIST_PATH"',
            '  sudo launchctl bootstrap system "$PLIST_PATH" 2>/dev/null || true',
            'fi'
          );
        }

        if (enabled.static10g) {
          m5Lines.push(
            '',
            `# 3. Static 10GbE IP Binding (${m5Ip})`,
            'ETH_SVC="$(networksetup -listallnetworkservices | grep -iE "Ethernet|10Gb" | head -n 1 || echo "Ethernet")"',
            `log "Binding static 10GbE IP ${m5Ip} on interface: $ETH_SVC"`,
            `sudo networksetup -setmanual "$ETH_SVC" ${m5Ip} 255.255.255.0 192.168.0.1`,
            'sudo networksetup -setdnsservers "$ETH_SVC" 1.1.1.1 8.8.8.8'
          );
        }

        if (enabled.mlx) {
          m5Lines.push(
            '',
            '# 4. oMLX & MLX Inference Server (Supports DeepSeek-V4.1 Engram SSD Offload, Qwen4 PLE/MTP, GLM-5.3)',
            'mkdir -p "$HOME/ai-stack/mlx"',
            'if [ ! -d "$HOME/ai-stack/mlx/.venv" ]; then',
            '  uv venv "$HOME/ai-stack/mlx/.venv" --python 3.12',
            'fi',
            'uv pip install --python "$HOME/ai-stack/mlx/.venv/bin/python" -U mlx-lm mlx-vlm omlx',
            `log "Ready! Active model from Memory Tetris: ${hfModel}"`,
            isDeepSeekV41
              ? '# DeepSeek-V4.1-Flash (oQ2.5h + Engram SSD Offload + DSpark MTP) via oMLX:'
              : '# Standard MLX / oMLX server launch command:',
            isDeepSeekV41
              ? '# omlx serve --model "Jundot/DeepSeek-V4.1-Flash-1214-oQ2.5h-ngram-mtp" --engram-ssd-offload --ced-prefill --host 0.0.0.0 --port 8080'
              : `# $HOME/ai-stack/mlx/.venv/bin/mlx_lm.server --model "${hfModel}" --host 0.0.0.0 --port 8080`
          );
        }

        if (enabled.llamacpp) {
          m5Lines.push(
            '',
            '# 5. llama.cpp Server (GGUF Backup Runtime on :8081)',
            'command -v llama-server >/dev/null 2>&1 || brew install llama.cpp',
            'log "llama-server ready (:8081). Example:"',
            '# llama-server -m /Volumes/TB5_NVMe/models/model.gguf --host 0.0.0.0 --port 8081 -ngl 99 -fa'
          );
        }

        if (enabled.comfyui) {
          m5Lines.push(
            '',
            '# 6. ComfyUI (Apple Silicon MPS Sub Image Server on :8188)',
            'if [ ! -d "$HOME/ai-stack/ComfyUI" ]; then',
            '  git clone https://github.com/comfyanonymous/ComfyUI.git "$HOME/ai-stack/ComfyUI"',
            'fi',
            'if [ ! -d "$HOME/ai-stack/ComfyUI/.venv" ]; then',
            '  uv venv "$HOME/ai-stack/ComfyUI/.venv" --python 3.12',
            '  uv pip install --python "$HOME/ai-stack/ComfyUI/.venv/bin/python" torch torchvision torchaudio -r "$HOME/ai-stack/ComfyUI/requirements.txt"',
            'fi',
            'log "ComfyUI ready (:8188). Recommended 2026 GGUF weights: FLUX.2-dev / Qwen-Image-2.1"',
            '# python main.py --listen 0.0.0.0 --port 8188 --highvram'
          );
        }

        m5Lines.push('', 'log "Node A (M5 Ultra) bootstrap complete!"');

        // 2. setup_m1_infra.sh
        const m1Lines = [
          '#!/usr/bin/env bash',
          '# =============================================================================',
          '# Node B: M1 Mac mini (16GB · ~6W 24/7 Always-On Infra Gateway)',
          '# =============================================================================',
          'set -euo pipefail',
          '',
          'log() { printf "\\n\\033[1;32m[M1-INFRA]\\033[0m %s\\n" "$1"; }',
          'sudo pmset -a sleep 0 disksleep 0 autorestart 1 womp 1',
          'mkdir -p "$HOME/cluster-infra" && cd "$HOME/cluster-infra"',
        ];

        if (enabled.orbstack) {
          m1Lines.push(
            '',
            '# 1. OrbStack (Low-overhead Docker runtime for 16GB M1)',
            'if ! command -v docker >/dev/null 2>&1; then',
            '  log "Installing OrbStack..."',
            '  brew install --cask orbstack',
            '  open -a OrbStack && sleep 5',
            'fi'
          );
        }

        if (enabled.tsRouter) {
          m1Lines.push(
            '',
            '# 2. Tailscale Subnet Router (Exposes 192.168.0.0/24 securely)',
            'command -v tailscale >/dev/null 2>&1 || brew install tailscale',
            'log "Advertising home LAN subnet 192.168.0.0/24 via Tailscale..."',
            'sudo tailscale up --advertise-routes=192.168.0.0/24 --accept-dns=true --hostname=m1-gw'
          );
        }

        const hasCompose = enabled.litellm || enabled.openwebui || enabled.vectordb;
        if (hasCompose) {
          m1Lines.push('', '# 3. Generate docker-compose.yml for selected M1 services', 'cat <<\'YAML\' > docker-compose.yml', 'services:');
          if (enabled.litellm) {
            m1Lines.push(
              '  litellm:',
              '    image: ghcr.io/berriai/litellm:main-stable',
              '    restart: unless-stopped',
              '    ports: ["4000:4000"]',
              '    volumes: ["./litellm_config.yaml:/app/config.yaml:ro"]',
              '    command: ["--config", "/app/config.yaml", "--port", "4000"]',
              '    environment:',
              '      - LITELLM_MASTER_KEY=sk-home-cluster',
              '      - GEMINI_API_KEY=${GEMINI_API_KEY:-}'
            );
          }
          if (enabled.openwebui) {
            m1Lines.push(
              '  open-webui:',
              '    image: ghcr.io/open-webui/open-webui:main',
              '    restart: unless-stopped',
              '    ports: ["3000:8080"]',
              '    volumes: ["open-webui-data:/app/backend/data"]',
              '    environment:',
              enabled.litellm
                ? '      - OPENAI_API_BASE_URL=http://litellm:4000/v1'
                : `      - OPENAI_API_BASE_URL=http://${m5Ip}:8080/v1`,
              '      - OPENAI_API_KEY=sk-home-cluster'
            );
          }
          if (enabled.vectordb) {
            m1Lines.push(
              '  pgvector:',
              '    image: pgvector/pgvector:pg16',
              '    restart: unless-stopped',
              '    ports: ["5432:5432"]',
              '    environment:',
              '      - POSTGRES_USER=localai',
              '      - POSTGRES_PASSWORD=localai-secret',
              '      - POSTGRES_DB=rag_vectors',
              '    volumes: ["pgvector-data:/var/lib/postgresql/data"]'
            );
          }
          m1Lines.push('volumes:');
          if (enabled.openwebui) m1Lines.push('  open-webui-data:');
          if (enabled.vectordb) m1Lines.push('  pgvector-data:');
          m1Lines.push('YAML', '', 'log "Starting M1 always-on stack..."', 'docker compose up -d');
        } else {
          m1Lines.push('', '# (No containerized M1 services selected — toggle LiteLLM / Open WebUI / Vector DB above)');
        }
        m1Lines.push('', 'log "Node B (M1 Mac mini) setup complete!"');

        // 3. litellm_config.yaml
        const yamlLines = [
          '# =============================================================================',
          '# Node B (M1 Mac mini) — LiteLLM Proxy Configuration (:4000)',
          `# Primary M5 Ultra Target: ${m5Ip} (${App.state.primaryModelName})`,
          '# =============================================================================',
          'model_list:',
        ];

        if (enabled.mlx) {
          yamlLines.push(
            '  - model_name: local-main',
            '    litellm_params:',
            `      model: openai/${hfModel}`,
            `      api_base: http://${m5Ip}:8080/v1`,
            '      api_key: "sk-local-m5u"',
            '      timeout: 180'
          );
          if (hasCoderActive && hfModel !== 'mlx-community/Qwen3-Coder-Next-4bit') {
            yamlLines.push(
              '  - model_name: local-coder-fast',
              '    litellm_params:',
              '      model: openai/mlx-community/Qwen3-Coder-Next-4bit',
              `      api_base: http://${m5Ip}:8082/v1`,
              '      api_key: "sk-local-m5u"',
              '      timeout: 120'
            );
          }
        }
        if (enabled.llamacpp) {
          yamlLines.push(
            '  - model_name: local-gguf',
            '    litellm_params:',
            '      model: openai/gguf-local',
            `      api_base: http://${m5Ip}:8081/v1`,
            '      api_key: "sk-local-gguf"',
            '      timeout: 180'
          );
        }
        yamlLines.push(
          '  - model_name: cloud-fallback',
          '    litellm_params:',
          '      model: gemini/gemini-2.5-pro',
          '      api_key: os.environ/GEMINI_API_KEY',
          '',
          'router_settings:',
          '  routing_strategy: simple-shuffle',
          '  num_retries: 2',
          '  fallbacks:',
          enabled.mlx
            ? '    - {"local-main": ["cloud-fallback"]}'
            : enabled.llamacpp
            ? '    - {"local-gguf": ["cloud-fallback"]}'
            : '    - {"cloud-fallback": []}',
          '',
          'litellm_settings:',
          '  drop_params: true',
          '  request_timeout: 180'
        );
        if (enabled.comfyui) {
          yamlLines.push('', `# Note: Sub Image ComfyUI API endpoint on M5U -> http://${m5Ip}:8188`);
        }

        // 4. m4_client_env.sh
        const m4Lines = [
          '#!/usr/bin/env bash',
          '# =============================================================================',
          '# Node C: M4 MacBook (24GB Workstation) Client & Offline Fallback Setup',
          '# =============================================================================',
          'set -euo pipefail',
          '',
        ];
        if (enabled.tsClient) {
          m4Lines.push(
            '# 1. Tailscale Client (Zero-config remote access from cafe/office)',
            'command -v tailscale >/dev/null 2>&1 || brew install --cask tailscale',
            'echo "[M4] Ensure Tailscale is signed in -> MagicDNS resolves m1-gw.tailnet"',
            ''
          );
        }
        if (enabled.ideEnv) {
          const baseUrl = enabled.litellm ? `http://${m1Host}:4000/v1` : `http://${m5Ip}:8080/v1`;
          m4Lines.push(
            '# 2. OpenAI-Compatible Environment Variables (Cursor / Continue / Python SDK)',
            'ZSHRC="$HOME/.zshrc"',
            'if ! grep -q "LOCAL_CLUSTER_BASE_URL" "$ZSHRC" 2>/dev/null; then',
            '  cat <<EOF >> "$ZSHRC"',
            '',
            '# --- Local 3-Mac AI Cluster ---',
            `export LOCAL_CLUSTER_BASE_URL="${baseUrl}"`,
            'export OPENAI_BASE_URL="$LOCAL_CLUSTER_BASE_URL"',
            'export OPENAI_API_KEY="sk-home-cluster"',
            'EOF',
            'fi',
            `echo "[M4] Endpoint exported -> ${baseUrl}"`,
            '# Quick Python verification:',
            `# python3 -c 'from openai import OpenAI; c=OpenAI(base_url="${baseUrl}", api_key="sk-home-cluster"); print(c.models.list())'`,
            ''
          );
        }
        if (enabled.offline) {
          m4Lines.push(
            '# 3. Offline / Airplane Emergency Fallback (M4 24GB — Dec 2026 Picks)',
            '# Option A: oMLX / MLX Native (Fastest on M4 120 GB/s)',
            'command -v uv >/dev/null 2>&1 || brew install uv',
            'uv tool install mlx-lm || true',
            '# Dec 2026 Top Picks for 24GB M4 MacBook:',
            '#   1) Qwen4-35B-A3B (oQ4e + PLE offload, 1M ctx, ~46 tok/s): omlx serve --model mlx-community/Qwen4-35B-A3B-oQ4e-mtp --port 11434',
            '#   2) Qwen3.8-27B Dense 4-bit (17GB, Text/Img/Vid):          mlx_lm.server --model mlx-community/Qwen3.8-27B-4bit --port 11434',
            '#   3) Gemma-4-26B-A4B MoE 4-bit (16GB, ~42 tok/s):           mlx_lm.server --model mlx-community/gemma-4-26b-a4b-it-4bit --port 11434',
            'echo "[M4] Offline fallback commands ready on :11434"'
          );
        }

        return {
          'setup_m5_ultra.sh': m5Lines.join('\n'),
          'setup_m1_infra.sh': m1Lines.join('\n'),
          'litellm_config.yaml': yamlLines.join('\n'),
          'm4_client_env.sh': m4Lines.join('\n'),
        };
      }

      function renderMiniTopology() {
        const svg = container.querySelector('#dd-arch-svg');
        const m4Pills = STACK_DEFS.m4.filter((s) => enabled[s.id]);
        const m1Pills = STACK_DEFS.m1.filter((s) => enabled[s.id]);
        const m5Pills = STACK_DEFS.m5.filter((s) => enabled[s.id]);

        const linkM4M1Active = enabled.ideEnv || enabled.tsClient;
        const linkVpnActive = enabled.tsClient && enabled.tsRouter;
        const linkM1M5Mlx = enabled.mlx;
        const linkM1M5Llama = enabled.llamacpp;
        const linkM1M5Comfy = enabled.comfyui;

        const renderPills = (list, x, startY, color) =>
          list
            .slice(0, 6)
            .map(
              (s, i) => `
                <rect x="${x + 12}" y="${startY + i * 24}" width="196" height="19" rx="5" fill="${color}18" stroke="${color}66" />
                <text x="${x + 20}" y="${startY + i * 24 + 13}" fill="#e2e8f0" font-family="JetBrains Mono" font-size="9">${s.svgLabel}</text>
                <text x="${x + 201}" y="${startY + i * 24 + 13}" text-anchor="end" fill="${color}" font-family="JetBrains Mono" font-size="9" font-weight="700">${s.port}</text>
              `
            )
            .join('');

        svg.innerHTML = `
          <!-- Links M4 -> M1 -->
          <path d="M 244 105 L 350 105" fill="none" stroke="${linkVpnActive ? '#b388ff' : '#ffb020'}" stroke-width="2.6" opacity="${linkM4M1Active ? 0.85 : 0.12}" stroke-dasharray="${linkVpnActive ? '6 4' : 'none'}" />
          ${
            linkM4M1Active
              ? `<rect x="256" y="84" width="84" height="17" rx="5" fill="#0b101b" stroke="${linkVpnActive ? '#b388ff' : '#ffb020'}" />
                 <text x="298" y="96" text-anchor="middle" fill="${linkVpnActive ? '#d8b4fe' : '#fde68a'}" font-family="JetBrains Mono" font-size="8.5" font-weight="700">${
                   enabled.litellm ? (linkVpnActive ? 'VPN :4000' : 'LAN :4000') : ':8080 Direct'
                 }</text>`
              : ''
          }

          <!-- Links M1 -> M5U -->
          <path d="M 570 82 L 676 82" fill="none" stroke="#00e5ff" stroke-width="2.8" opacity="${linkM1M5Mlx ? 0.9 : 0.1}" />
          ${
            linkM1M5Mlx
              ? `<rect x="583" y="62" width="80" height="16" rx="5" fill="#0b101b" stroke="#00e5ff" />
                 <text x="623" y="73" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono" font-size="8.5" font-weight="700">MLX :8080</text>`
              : ''
          }

          <path d="M 570 112 L 676 112" fill="none" stroke="#38bdf8" stroke-width="2.2" opacity="${linkM1M5Llama ? 0.85 : 0.08}" />
          ${
            linkM1M5Llama
              ? `<rect x="583" y="94" width="80" height="15" rx="4" fill="#0b101b" stroke="#38bdf8" />
                 <text x="623" y="105" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono" font-size="8" font-weight="700">GGUF :8081</text>`
              : ''
          }

          <path d="M 570 142 L 676 142" fill="none" stroke="#b388ff" stroke-width="2.4" opacity="${linkM1M5Comfy ? 0.85 : 0.08}" />
          ${
            linkM1M5Comfy
              ? `<rect x="583" y="124" width="80" height="16" rx="5" fill="#0b101b" stroke="#b388ff" />
                 <text x="623" y="135" text-anchor="middle" fill="#d8b4fe" font-family="JetBrains Mono" font-size="8.5" font-weight="700">MPS :8188</text>`
              : ''
          }

          <!-- Node C: M4 -->
          <rect x="24" y="14" width="220" height="204" rx="14" fill="#0d1321" stroke="#ffb020" stroke-width="1.6" />
          <text x="36" y="36" fill="#fde68a" font-family="Space Grotesk" font-size="12.5" font-weight="700">Node C · M4 MacBook</text>
          <text x="36" y="50" fill="#94a3b8" font-family="JetBrains Mono" font-size="9">24GB Workstation (${m4Pills.length}/3 active)</text>
          ${renderPills(m4Pills, 24, 62, '#ffb020')}

          <!-- Node B: M1 -->
          <rect x="350" y="14" width="220" height="204" rx="14" fill="#0d1321" stroke="#10f5a0" stroke-width="1.6" />
          <text x="362" y="36" fill="#6ee7b7" font-family="Space Grotesk" font-size="12.5" font-weight="700">Node B · M1 Mac mini</text>
          <text x="362" y="50" fill="#94a3b8" font-family="JetBrains Mono" font-size="9">192.168.0.10 (${m1Pills.length}/5 active)</text>
          ${renderPills(m1Pills, 350, 62, '#10f5a0')}

          <!-- Node A: M5U -->
          <rect x="676" y="14" width="220" height="204" rx="14" fill="#091526" stroke="#00e5ff" stroke-width="2" />
          <text x="688" y="36" fill="#7dd3fc" font-family="Space Grotesk" font-size="12.5" font-weight="700">Node A · M5 Ultra 256G</text>
          <text x="688" y="50" fill="#94a3b8" font-family="JetBrains Mono" font-size="9">192.168.0.50 (${m5Pills.length}/6 active)</text>
          ${renderPills(m5Pills, 676, 62, '#00e5ff')}
        `;
      }

      function renderStackColumns() {
        const colMeta = [
          { key: 'm5', el: container.querySelector('#dd-col-m5'), accent: 'cyan' },
          { key: 'm1', el: container.querySelector('#dd-col-m1'), accent: 'emerald' },
          { key: 'm4', el: container.querySelector('#dd-col-m4'), accent: 'amber' },
        ];

        colMeta.forEach(({ key, el, accent }) => {
          const activeBorder =
            accent === 'cyan'
              ? 'bg-cyan-500/12 border-cyan-400/50'
              : accent === 'emerald'
              ? 'bg-emerald-500/12 border-emerald-400/50'
              : 'bg-amber-500/12 border-amber-400/50';
          const pillColor =
            accent === 'cyan' ? 'text-cyan-300' : accent === 'emerald' ? 'text-emerald-300' : 'text-amber-300';

          el.innerHTML = STACK_DEFS[key]
            .map((s) => {
              const on = !!enabled[s.id];
              return `
                <button data-stack-id="${s.id}" class="dd-stack-card w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                  on ? activeBorder : 'bg-black/35 border-white/10 opacity-60 hover:opacity-90'
                }">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-white">${s.name}</span>
                    <span class="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/50 ${on ? pillColor : 'text-slate-500'}">${s.port}</span>
                  </div>
                  <div class="flex items-center justify-between gap-2 mt-1">
                    <span class="text-[11px] text-slate-400">${s.desc}</span>
                    <span class="font-mono text-[10px] font-bold shrink-0 ${on ? 'text-emerald-300' : 'text-slate-500'}">${on ? 'ON' : 'OFF'}</span>
                  </div>
                </button>
              `;
            })
            .join('');
        });

        container.querySelectorAll('.dd-stack-card').forEach((btn) => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.stackId;
            enabled[id] = !enabled[id];
            refreshAll();
          });
        });
      }

      function renderCodeViewer() {
        const scripts = generateScripts();
        const code = scripts[activeTab] || '';
        container.querySelector('#dd-code-viewer').textContent = code;
        container.querySelector('#dd-line-count').textContent = `${code.split('\n').length} lines`;
        container.querySelector('#dd-sync-pill').textContent = `Module A 연동: ${App.state.wiredLimitGB}GB Wired · ${App.state.primaryModelName}`;

        container.querySelectorAll('.dd-tab-btn').forEach((b) => {
          const on = b.dataset.ddTab === activeTab;
          b.className = on
            ? 'dd-tab-btn px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border bg-cyan-500/20 text-cyan-200 border-cyan-400/45 cursor-pointer'
            : 'dd-tab-btn px-3 py-1.5 rounded-lg font-mono text-xs font-semibold border border-transparent text-slate-400 hover:text-white cursor-pointer';
        });
      }

      function renderDdayChecklist() {
        container.querySelector('#dday-list').innerHTML = ddayItems
          .map((item) => {
            const done = !!ddayState[item.id];
            return `
              <button data-dday-id="${item.id}" class="dday-btn text-left p-4 rounded-2xl border transition flex items-start gap-3 cursor-pointer ${
                done ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-white/[0.03] border-white/10 hover:border-white/20'
              }">
                <div class="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                  done ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold' : 'border-slate-500 text-transparent'
                }">✓</div>
                <div>
                  <div class="text-sm font-bold ${done ? 'text-emerald-200 line-through' : 'text-white'}">${item.title}</div>
                  <div class="text-xs text-slate-400 mt-0.5">${item.desc}</div>
                </div>
              </button>
            `;
          })
          .join('');

        const pct = Math.round((ddayItems.filter((i) => ddayState[i.id]).length / ddayItems.length) * 100);
        container.querySelector('#dday-bar').style.width = `${pct}%`;
        container.querySelector('#dday-pct').textContent = `${pct}%`;

        container.querySelectorAll('.dday-btn').forEach((b) => {
          b.addEventListener('click', () => {
            ddayState[b.dataset.ddayId] = !ddayState[b.dataset.ddayId];
            App.storage.set('m5u_dday_state', ddayState);
            renderDdayChecklist();
          });
        });
      }

      function refreshAll() {
        renderStackColumns();
        renderMiniTopology();
        renderCodeViewer();
      }

      container.querySelectorAll('.dd-tab-btn').forEach((b) => {
        b.addEventListener('click', () => {
          activeTab = b.dataset.ddTab;
          renderCodeViewer();
        });
      });

      const doCopy = () => {
        const scripts = generateScripts();
        App.copyText(scripts[activeTab], `${activeTab} 스크립트가 복사되었습니다!`);
      };
      const doDownload = () => {
        const scripts = generateScripts();
        App.downloadFile(activeTab, scripts[activeTab]);
      };

      container.querySelector('#dd-copy-btn').addEventListener('click', doCopy);
      container.querySelector('#dd-copy-btn-2').addEventListener('click', doCopy);
      container.querySelector('#dd-dl-btn').addEventListener('click', doDownload);
      container.querySelector('#dd-dl-btn-2').addEventListener('click', doDownload);

      App.on('memory:update', () => renderCodeViewer());

      refreshAll();
      renderDdayChecklist();
    },
  };
})(window.ClusterApp);
