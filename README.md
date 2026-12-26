# 직업 생존 RPG

Minecraft Bedrock용 직업 생존 RPG 행동 팩입니다.

## 소스 구조

실행 진입점은 루트의 `main.js`입니다. 유지보수를 위해 원본 코드를 기능별 소스 조각으로 나누고, 빌드 시 이 조각들을 **기존과 같은 순서와 동일한 모듈 스코프**로 합쳐 `main.js`를 생성합니다. 따라서 각 조각은 독립 ES 모듈이 아니라 빌드 대상 소스 파일입니다.

- `src/00-bootstrap-and-config.js`: 초기화 및 공통 설정
- `src/01-job-progression.js`: 직업·경험치·레벨
- `src/02-storage.js`: 6개 직업 연계 거래소 (채널당 거래 슬롯 1개)
- `src/03-catalog-and-job-selection.js`: 도감 및 직업 선택
- `src/04-starter-dungeon-and-admin.js`: 시험 던전 및 관리자 명령
- `src/05-job-passives.js`: 직업별 상시 능력
- `src/06-job-events-and-professions.js`: 직업별 이벤트와 행동 판정
- `src/07-special-minerals.js`: 특수 광물 및 태양석
- `src/08-volcano-terrain.js`: 화산 지형
- `src/09-volcano-shrine-forge.js`: 화산 신전 및 대장장이 강화방
- `src/10-volcano-auto-door.js`: 자동문 및 통과 제어
- `src/11-volcano-dungeon-and-repair.js`: 화산 던전 및 보수·청크 관리
- `src/12-fatigue.js`: 피로도·휴식 회복·탈진 시스템
- `src/13-town.js`: 중앙 마을·상점·화폐·여관·마을 귀환·탐험 지도

## 빌드

Node.js가 설치된 환경에서 저장소 루트에서 실행합니다.

```sh
npm install
npm run build:addon
``

위 명령은 먼저 기능별 소스 조각을 합쳐 `main.js`를 생성한 뒤, 설치용 파일을 `dist/` 폴더에 만듭니다. `직업 생존 RPG.mcpack`은 행동 팩 단독 설치 파일이고, `직업 생존 RPG.mcaddon`은 마인크래프트에서 바로 가져올 수 있는 통합 설치 파일입니다. `.mcaddon` 내부에는 `.mcpack`이 들어가며, `.mcpack` 내부 루트에는 `manifest.json`과 `main.js`만 포함됩니다. 소스 조각을 수정한 뒤에는 `npm run build:addon`을 다시 실행하세요.

## 실행 전 참고

`manifest.json`의 Script API 의존성은 현재 작성된 기준값이며, 사용 중인 Minecraft Bedrock 버전과 맞는지 확인한 뒤 적용하세요.
