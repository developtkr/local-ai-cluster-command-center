# Local AI Cluster Command Center (M5 Ultra 256GB Edition)

3-Node 로컬 AI 클러스터(**M5 Ultra 256GB** · **M1 Mac mini 16GB** · **M4 MacBook 24GB**) 통합 인터랙티브 아키텍처 & 엔지니어링 커맨드 센터입니다.

## Live Demo
- GitHub Pages: https://developtkr.github.io/local-ai-cluster-command-center/

## Included Modules
- **01 물리배선 상상도**: 아이소메트릭 책상 상판/하부 트레이 투시, 후면 포트 배선도, 발열·전력 분석, 케이블 필터, 클릭 인스펙터, 사용자 이미지 비교 뷰어
- **02 케이블 BOM 리스트**: 체크 가능한 물리배선 쇼핑 리스트 (`localStorage` 저장)
- **03 3단 트래픽 시뮬레이터**: 5가지 실전 운용 시나리오 실시간 패킷 애니메이션
- **04 대역폭 병목 레이스**: M5 Ultra 단독(`1,228 GB/s`) vs 분산 클러스터링 속도 비교
- **Module A — 256GB 메모리 테트리스 랩**: 1GB 셀 매트릭스, `iogpu.wired_limit_mb` 한계선, KV Cache 동적 팽창 & OOM 시뮬레이터
- **Module B — 프롬프트 X-Ray 패킷 레이스**: LAN/Tailscale, Cache Hit vs Miss 동시 레이스 및 실시간 레이턴시 워터폴
- **Module C — ROI & 한전 누진세 랩**: 한국전력 3단계 누진제 한계전력 계산 및 48개월 손익분기점(BEP) 누적 곡선
- **Module D — 책상 열역학 & 배기 시뮬레이터**: Top-Down / Side-Elevation 60fps 기류 파티클 및 `< 10cm` 열기 재순환 와류 시각화
- **Module E — D-Day 원클릭 부트스트랩 빌더**: 3-노드 스택 토글, 실시간 포트 토폴로지, 4종 실행 스크립트 자동 생성·복사·다운로드 & D-Day 체크리스트

## Build Locally
```bash
node build.mjs
```
