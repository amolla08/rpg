# 직업 생존 RPG

Minecraft Bedrock용 직업 생존 RPG 애드온입니다.

## 소스 구조

실행 진입점은 루트의 `main.js`입니다. 유지보수를 위해 원본 코드를 기능별 소스 조각으로 나누고, 빌드 시 이 조각들을 기존과 같은 순서와 동일한 모듈 스코프로 합쳐 `main.js`를 생성합니다.

- `src/00-bootstrap-and-config.js`: 초기화 및 공통 설정
- `src/01-job-progression.js`: 직업·경험치·레벨
- `src/02-storage.js`: 6개 직업 연계 거래소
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
- `blocks/`: 행동팩의 특수 광석 블록 등록 정의
- `resource_pack/`: 원본 리소스팩 ZIP

## 빌드

Node.js가 설치된 환경에서 저장소 루트에서 실행합니다.

```sh
npm install
npm run build:addon
```

빌드는 `main.js`를 다시 생성하고, 행동팩과 리소스팩을 각각 설치 가능한 `.mcpack`으로 만든 뒤 두 팩을 함께 담은 `.mcaddon`을 생성합니다. 리소스팩 ZIP 내부의 최상위 폴더는 제거하여 `manifest.json`이 리소스팩 루트에 오도록 처리합니다.

생성 결과:
- `dist/직업 생존 RPG.mcpack`
- `dist/Volcano RPG - 광석 텍스처.mcpack`
- `dist/직업 생존 RPG.mcaddon`

빌드 과정에서 행동팩의 `main.js`, 6종 특수 광석 블록 정의, 리소스팩 manifest/텍스처 파일, 그리고 최종 `.mcaddon` 안의 두 `.mcpack` 존재 여부를 검사합니다.

## 참고

이 빌드 검사는 압축 파일 구조와 JSON 연결을 확인합니다. Minecraft 게임 내 로딩 및 실제 블록 렌더링은 게임에서 별도로 테스트해야 합니다.
