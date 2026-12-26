# Local AI Cluster Command Center (M5 Ultra 256GB · 2026 Edition)

3-Node 로컬 AI 클러스터(**M5 Ultra 256GB** · **M1 Mac mini 16GB** · **M4 MacBook 24GB**) 통합 인터랙티브 아키텍처 & 엔지니어링 커맨드 센터입니다.

## Live Demo
- GitHub Pages: https://developtkr.github.io/local-ai-cluster-command-center/

## Included Modules (12 Interactive Modules + ⌘K Command Palette)
- **01 물리배선 상상도**: 아이소메트릭 책상 상판/하부 트레이 투시, 후면 포트 배선도, 발열·전력 분석, 케이블 필터, 클릭 인스펙터, 사용자 이미지 비교 뷰어
- **02 케이블 BOM 리스트**: 체크 가능한 물리배선 쇼핑 리스트 (`localStorage` 저장)
- **03 3단 트래픽 시뮬레이터**: 5가지 실전 운용 시나리오 실시간 패킷 애니메이션
- **04 대역폭 병목 레이스**: M5 Ultra 단독(`1,228 GB/s`) vs 분산 클러스터링 속도 비교
- **Module A — 256GB 메모리 테트리스 랩**: 2026 최신 모델 팔레트, 1GB 셀 매트릭스, `iogpu.wired_limit_mb` 한계선, KV Cache 동적 팽창 & OOM 시뮬레이터
- **Module B — 프롬프트 X-Ray 패킷 레이스**: LAN/Tailscale, Cache Hit vs Miss 동시 레이스 및 실시간 레이턴시 워터폴
- **Module C — ROI & 한전 누진세 랩**: 한국전력 3단계 누진제 한계전력 계산 및 48개월 손익분기점(BEP) 누적 곡선
- **Module D — 책상 열역학 & 배기 시뮬레이터**: Top-Down / Side-Elevation 60fps 기류 파티클 및 `< 10cm` 열기 재순환 와류 시각화
- **Module E — D-Day 원클릭 부트스트랩 빌더**: 3-노드 스택 토글, 실시간 포트 토폴로지, 4종 실행 스크립트 자동 생성·복사·다운로드 & D-Day 체크리스트
- **Module F — 2026 모델 아스널 & 256GB 호환성 매트릭스**: `Qwen3.5-122B-A10B`, `Qwen3-Coder-Next`, `MiniMax-M2.5`, `GLM-4.7`, `DeepSeek-V3.2`, `gpt-oss-120b`, `Qwen3-VL-235B`, `FLUX.2`, `Qwen-Image-2.1`, `Qwen3-Embedding/Reranker`, M4 오프라인 `Gemma-4-26B-A4B`, 512GB+ 초과 참고표, 원클릭 테트리스 적재
- **Module G — TB5 NVMe 모델 볼트 & 멀티에이전트 동시성 랩**: 외장 TB5 SSD 용량 플래너, 인터페이스별 콜드 로딩 레이스, 1~8 동시 에이전트 Continuous Batching 처리량 및 KV OOM Cliff 시뮬레이터

## Build Locally
```bash
node build.mjs
```
