// ============================================================================
// MODULE 02: PHYSICAL WIRING BOM (Baseline Section 2)
// ============================================================================
(function (App) {
  const bomItems = [
    {
      id: 'b1',
      category: 'LAN',
      name: 'Cat6a 슬림 패치코드 LAN 케이블 × 2',
      spec: 'Cat6a S/FTP · 1m~2m',
      desc: '스위치 ↔ M5 Ultra (10GbE) / 스위치 ↔ M1 Mac mini (1GbE) 초저지연 유선 직결',
      estKRW: 18000,
    },
    {
      id: 'b2',
      category: 'STORAGE',
      name: 'Thunderbolt 5 인증 케이블 × 1',
      spec: 'Intel 인증 TB5 · 0.8m (120Gbps)',
      desc: 'M5 Ultra ↔ 외장 NVMe SSD 고속 모델 가중치 로딩용',
      estKRW: 48000,
    },
    {
      id: 'b3',
      category: 'KVM',
      name: 'USB4 / TB4 KVM 입력 케이블 × 2',
      spec: '40Gbps · 240W PD · 1m',
      desc: 'M4 MacBook ↔ USB-C KVM 허브 단일 케이블 연결 (화면+데이터+충전)',
      estKRW: 44000,
    },
    {
      id: 'b4',
      category: 'POWER',
      name: '16A 고용량 서지보호 멀티탭 (또는 UPS)',
      spec: '16A / 3,500W · 개별스위치 · 접지',
      desc: 'M5 Ultra 피크 480W 및 전체 클러스터 장비의 안전한 전원 공급',
      estKRW: 39000,
    },
    {
      id: 'b5',
      category: 'DESK',
      name: '책상 하부 무타공 케이블 트레이 + 벨크로',
      spec: '철제 메쉬 트레이 60~80cm',
      desc: '10GbE 스위치, 공유기, 멀티탭, 여분 케이블을 책상 아래로 완벽 은닉',
      estKRW: 35000,
    },
    {
      id: 'b6',
      category: 'MOUNT',
      name: 'M1 Mac mini 하부 마운트 브라켓 (선택)',
      spec: '알루미늄/스틸 언더데스크 마운트',
      desc: '상시 켜두는 M1 맥미니를 책상 아래에 깔끔하게 고정해 상판 공간 확보',
      estKRW: 28000,
    },
  ];

  App.modules.bom = {
    render(container) {
      let bomState = App.storage.get('m5u_bom_state', {});

      container.innerHTML = `
        <div class="space-y-6">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div class="font-mono text-xs text-amber-400 uppercase tracking-widest">02 // Physical Wiring BOM</div>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-white mt-1">물리 배선 쇼핑 리스트 & 케이블 규격표</h2>
              <p class="text-sm text-slate-400 mt-1">기기 도착 전에 미리 구비해 두면 깔끔한 원-데스크 배선이 완성되는 필수 파츠입니다. (체크 상태 자동 저장)</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="font-mono text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-400/30 px-3.5 py-2 rounded-xl tabular-nums">
                준비 완료: <span id="bom-count" class="font-bold">0 / 6</span>
              </div>
              <button id="bom-copy-md" class="px-3 py-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/15 font-mono text-xs text-slate-200 transition cursor-pointer">
                📋 리스트 복사
              </button>
              <button id="bom-reset" class="px-3 py-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/15 font-mono text-xs text-slate-300 transition cursor-pointer">
                ↺ 초기화
              </button>
            </div>
          </div>

          <!-- Progress & Estimated Sub-Cost Strip -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="glass-card rounded-2xl p-4 space-y-2">
              <div class="font-mono text-[10px] text-slate-400 uppercase">BOM COMPLETION</div>
              <div class="flex items-center gap-3">
                <div class="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div id="bom-progress-bar" class="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300" style="width:0%"></div>
                </div>
                <span id="bom-pct" class="font-mono text-sm font-bold text-emerald-300 tabular-nums">0%</span>
              </div>
            </div>
            <div class="glass-card rounded-2xl p-4">
              <div class="font-mono text-[10px] text-slate-400 uppercase">ESTIMATED ACCESSORY COST</div>
              <div id="bom-total-krw" class="font-mono text-xl font-bold text-white mt-1 tabular-nums">₩212,000</div>
              <div class="text-[11px] text-slate-400">케이블·트레이·멀티탭 예상 합계 (스위치/SSD 제외)</div>
            </div>
            <div class="glass-card rounded-2xl p-4">
              <div class="font-mono text-[10px] text-slate-400 uppercase">REMAINING TO BUY</div>
              <div id="bom-remain-krw" class="font-mono text-xl font-bold text-amber-300 mt-1 tabular-nums">₩212,000</div>
              <div class="text-[11px] text-slate-400">미체크 품목 예상 잔여 비용</div>
            </div>
          </div>

          <!-- BOM Table -->
          <div class="glass-panel rounded-3xl overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-white/10 bg-black/40 font-mono text-[11px] text-slate-400 uppercase">
                    <th class="py-3.5 px-4 w-14 text-center">체크</th>
                    <th class="py-3.5 px-4">품목 & 수량</th>
                    <th class="py-3.5 px-4">권장 규격 / 길이</th>
                    <th class="py-3.5 px-4">연결 구간 & 이유</th>
                    <th class="py-3.5 px-4 text-right">예상가</th>
                  </tr>
                </thead>
                <tbody id="bom-tbody" class="divide-y divide-white/5 text-sm"></tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      function renderTable() {
        const tbody = container.querySelector('#bom-tbody');
        tbody.innerHTML = bomItems
          .map((item) => {
            const checked = !!bomState[item.id];
            return `
              <tr class="hover:bg-white/[0.03] transition cursor-pointer bom-row" data-bom-id="${item.id}">
                <td class="py-3.5 px-4 text-center">
                  <span class="inline-flex w-5 h-5 rounded-md items-center justify-center border ${
                    checked
                      ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold'
                      : 'border-slate-500 text-transparent'
                  }">✓</span>
                </td>
                <td class="py-3.5 px-4 font-semibold ${checked ? 'text-emerald-300 line-through' : 'text-white'}">${item.name}</td>
                <td class="py-3.5 px-4 font-mono text-xs text-cyan-300">${item.spec}</td>
                <td class="py-3.5 px-4 text-xs text-slate-400">${item.desc}</td>
                <td class="py-3.5 px-4 text-right font-mono text-xs tabular-nums ${checked ? 'text-slate-500 line-through' : 'text-amber-300'}">${App.fmtKRW(item.estKRW)}</td>
              </tr>
            `;
          })
          .join('');

        const doneItems = bomItems.filter((i) => bomState[i.id]);
        const done = doneItems.length;
        const pct = Math.round((done / bomItems.length) * 100);
        const totalKRW = bomItems.reduce((s, i) => s + i.estKRW, 0);
        const remainKRW = bomItems.filter((i) => !bomState[i.id]).reduce((s, i) => s + i.estKRW, 0);

        container.querySelector('#bom-count').textContent = `${done} / ${bomItems.length}`;
        container.querySelector('#bom-pct').textContent = `${pct}%`;
        container.querySelector('#bom-progress-bar').style.width = `${pct}%`;
        container.querySelector('#bom-total-krw').textContent = App.fmtKRW(totalKRW);
        container.querySelector('#bom-remain-krw').textContent = App.fmtKRW(remainKRW);

        container.querySelectorAll('.bom-row').forEach((row) => {
          row.addEventListener('click', () => {
            const id = row.dataset.bomId;
            bomState[id] = !bomState[id];
            App.storage.set('m5u_bom_state', bomState);
            renderTable();
          });
        });
      }

      container.querySelector('#bom-copy-md').addEventListener('click', () => {
        const lines = [
          '# 3-Mac Local AI Cluster Physical Wiring BOM',
          ...bomItems.map((i) => `- [${bomState[i.id] ? 'x' : ' '}] ${i.name} (${i.spec}) — ${i.desc}`),
        ];
        App.copyText(lines.join('\n'), 'BOM 체크리스트가 마크다운으로 복사되었습니다!');
      });

      container.querySelector('#bom-reset').addEventListener('click', () => {
        bomState = {};
        App.storage.set('m5u_bom_state', bomState);
        renderTable();
        App.showToast('BOM 체크 상태를 초기화했습니다.', 'amber');
      });

      renderTable();
    },
  };
})(window.ClusterApp);
