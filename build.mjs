#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.join(__dirname, 'src');

const css = fs.readFileSync(path.join(srcDir, 'styles.css'), 'utf8');

const jsOrder = [
  'modelCatalog.js',
  'store.js',
  'modules/wiring.js',
  'modules/bom.js',
  'modules/topology.js',
  'modules/bandwidth.js',
  'modules/memoryTetris.js',
  'modules/promptXray.js',
  'modules/roiKepco.js',
  'modules/deskThermal.js',
  'modules/ddayBuilder.js',
  'modules/modelArsenal.js',
  'modules/vaultConcurrency.js',
  'modules/modelShowdown.js',
  'app.js',
];

const bundledJs = jsOrder
  .map((rel) => {
    const code = fs.readFileSync(path.join(srcDir, rel), 'utf8');
    return `/* === ${rel} === */\n${code}`;
  })
  .join('\n\n');

const html = `<!DOCTYPE html>
<html lang="ko" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LOCAL AI CLUSTER COMMAND CENTER // M5 Ultra 256GB (2026 Edition)</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />

  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
            display: ['Space Grotesk', 'Pretendard', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          },
          colors: {
            obsidian: '#060911',
            panel: '#0b101b',
            lanCyan: '#00e5ff',
            tbAmber: '#ffb020',
            kvmEmerald: '#10f5a0',
            pwrCoral: '#ff5a5f',
            vpnViolet: '#b388ff',
          },
        },
      },
    };
  </script>

  <style>
${css}
  </style>
</head>
<body class="antialiased selection:bg-cyan-500/30 selection:text-cyan-200">

  <!-- Toast Notification -->
  <div id="toast" class="fixed bottom-6 right-6 z-50 translate-y-16 opacity-0 pointer-events-none glass-panel px-4 py-3 rounded-xl border border-cyan-400/40 flex items-center gap-3 shadow-2xl">
    <span id="toast-dot" class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
    <span id="toast-msg" class="text-sm font-medium text-slate-100">복사되었습니다.</span>
  </div>

  <!-- Global Quick Command Palette (Cmd+K / Ctrl+K) -->
  <div id="cmdk-modal" class="hidden fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
    <div id="cmdk-backdrop" class="fixed inset-0 bg-black/70 backdrop-blur-sm"></div>
    <div class="relative z-10 w-full max-w-xl glass-panel rounded-2xl border border-cyan-400/40 shadow-2xl overflow-hidden">
      <div class="flex items-center gap-2.5 px-4 py-3 border-b border-white/10 bg-black/40">
        <span class="font-mono text-xs text-cyan-400 font-bold">⌘K</span>
        <input id="cmdk-input" type="text" placeholder="모듈 이동, 2026.12 모델 배치(GLM-5.3, DeepSeek-V4.1, Qwen4, Qwen3.8...), 스쿼드 검색..." class="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none" />
        <button id="cmdk-close-btn" class="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 font-mono text-[10px] text-slate-300 cursor-pointer">ESC</button>
      </div>
      <div id="cmdk-results" class="p-2 max-h-[55vh] overflow-y-auto space-y-1"></div>
      <div class="px-4 py-2 border-t border-white/10 bg-black/40 flex items-center justify-between font-mono text-[10px] text-slate-500">
        <span>↑↓ 이동 · Enter 실행 · ESC 닫기</span>
        <span>12 Modules · 13 Verified Dec 2026 Models</span>
      </div>
    </div>
  </div>

  <!-- Left Unified Command Dock (Desktop >= 1024px) -->
  <aside class="hidden lg:flex fixed top-0 left-0 bottom-0 w-[236px] z-40 flex-col justify-between border-r border-white/10 bg-[#070b14]/92 backdrop-blur-xl px-3 py-3.5">
    <div class="space-y-3.5 overflow-y-auto pr-0.5 flex-1">
      <!-- Brand Header -->
      <div class="px-2 pb-3 border-b border-white/10">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400/25 to-emerald-400/20 border border-cyan-400/45 flex items-center justify-center shrink-0">
            <svg class="w-4 h-4 text-cyan-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <rect x="9" y="9" width="6" height="6" rx="1" />
              <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
            </svg>
          </div>
          <div class="min-w-0 leading-tight">
            <div class="font-display text-[11.5px] font-bold tracking-wider text-white uppercase truncate">AI CLUSTER CMD</div>
            <div class="font-mono text-[9.5px] text-cyan-300 truncate">M5U 256G · 2026 ED.</div>
          </div>
        </div>
        <div class="mt-2.5 flex items-center justify-between font-mono text-[9.5px] text-slate-400 bg-black/45 border border-white/10 rounded-lg px-2 py-1">
          <span>30c/64c · 1,228 GB/s</span>
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
        </div>
      </div>

      <!-- Navigation Groups -->
      <nav id="dock-nav-groups" class="space-y-2.5"></nav>
    </div>

    <!-- Bottom Live Hardware Telemetry + Snapshot Export -->
    <div class="mt-2.5 pt-2.5 border-t border-white/10 space-y-2 px-1 shrink-0">
      <div class="rounded-xl bg-black/50 border border-white/10 p-2.5 font-mono text-[10.5px] space-y-1 tabular-nums">
        <div class="flex justify-between"><span class="text-slate-400">VRAM</span><span id="dock-stat-mem" class="text-cyan-300 font-bold">162 / 256 GB</span></div>
        <div class="flex justify-between"><span class="text-slate-400">DECODE</span><span id="dock-stat-tps" class="text-emerald-300 font-bold">112.4 tok/s</span></div>
        <div class="flex justify-between"><span class="text-slate-400">THERMAL</span><span id="dock-stat-pwr" class="text-amber-300 font-bold">178W · 21 dBA</span></div>
      </div>
      <button id="dock-export-btn" class="w-full py-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 font-mono text-[10px] font-semibold text-slate-300 hover:text-cyan-200 transition cursor-pointer">
        📋 설정 스냅샷 복사 (MD)
      </button>
    </div>
  </aside>

  <!-- Main Workspace Wrapper -->
  <div class="lg:pl-[236px] min-h-screen flex flex-col min-w-0 w-full max-w-full overflow-x-hidden">
    <!-- Top Live Telemetry Bar -->
    <header class="sticky top-0 z-30 border-b border-white/10 bg-[#060911]/85 backdrop-blur-xl px-4 sm:px-6 py-2.5 w-full">
      <div class="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-2.5 min-w-0">
        <div class="flex items-center gap-2.5 min-w-0">
          <span class="lg:hidden font-display text-xs font-bold tracking-wider text-cyan-300">M5U CMD</span>
          <span id="hud-active-title" class="font-mono text-xs font-bold text-slate-200 truncate">01 // 물리배선 상상도</span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button id="cmdk-open-btn" title="빠른 검색 (Cmd+K / Ctrl+K)" class="px-2.5 py-1 rounded-lg border border-white/15 bg-white/5 hover:bg-white/10 font-mono text-[11px] font-semibold text-slate-300 transition cursor-pointer flex items-center gap-1.5">
            <span>🔍 빠른 검색</span>
            <kbd class="px-1 py-0.2 rounded bg-black/60 border border-white/15 text-[9.5px] text-cyan-300">⌘K</kbd>
          </button>
          <button id="hud-mem-pill" title="Module A 메모리 테트리스로 이동" class="px-2.5 py-1 rounded-lg border border-cyan-400/35 bg-cyan-500/10 font-mono text-[11px] font-semibold text-cyan-200 tabular-nums cursor-pointer">
            VRAM 162/256G · 112.4 tok/s
          </button>
          <button id="hud-th-pill" title="Module D 책상 열역학 랩으로 이동" class="px-2.5 py-1 rounded-lg border border-emerald-400/35 bg-emerald-500/10 font-mono text-[11px] font-semibold text-emerald-200 tabular-nums cursor-pointer">
            178W · 54°C · 18cm
          </button>
          <button id="hud-capex-pill" title="Module C ROI 계산기로 이동" class="hidden sm:inline-flex px-2.5 py-1 rounded-lg border border-amber-400/35 bg-amber-500/10 font-mono text-[11px] font-semibold text-amber-200 tabular-nums cursor-pointer hover:brightness-125 transition">
            CAPEX ₩14,919,000
          </button>
        </div>
      </div>

      <!-- Mobile / Tablet Horizontal Dock -->
      <div id="mobile-dock-bar" class="lg:hidden flex items-center gap-1.5 overflow-x-auto pt-2.5 pb-0.5"></div>
    </header>

    <!-- Active Module Stage -->
    <main class="flex-1 min-w-0 w-full px-4 sm:px-6 py-6">
      <div id="module-host" class="max-w-[1320px] mx-auto w-full min-w-0"></div>
    </main>

    <footer class="border-t border-white/10 py-5 px-4 text-center text-[11px] font-mono text-slate-500">
      LOCAL AI CLUSTER COMMAND CENTER (2026 ED.) // M5 ULTRA (30c/64c/256GB · 1,228 GB/s) · M1 MAC MINI (16GB · ~6W) · M4 MACBOOK (24GB · 120 GB/s)
    </footer>
  </div>

  <script>
${bundledJs}
  </script>
</body>
</html>
`;

const outPath = path.join(__dirname, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built standalone bundle -> ${outPath} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
