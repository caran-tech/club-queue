# 태전테크민턴 동호인 대기판 v1.0 (독립 PWA)

`work/club_queue/SPEC.md` 확정 구상 + `downloads/club_queue_mockup_main_v3.png` 시안 그대로 만든 독립 웹앱입니다.
- 라이브: **https://caran-tech.github.io/club-queue/** (저장소 `caran-tech/club-queue` · `main` · GitHub Pages)

## 구성
| 파일 | 역할 |
|---|---|
| `index.html` | 앱 전체 (HTML + CSS + JS 단일 파일) |
| `sw.js` | 오프라인 PWA 서비스 워커 (`club-queue-` 캐시) |
| `manifest.webmanifest` | 홈 화면 아이콘·전체화면 설정 |
| `icon-192.png` · `icon-512.png` · `icon-maskable-512.png` · `apple-touch-icon.png` · `favicon-32.png` | 앱 아이콘 |
| `fonts/NotoSansKR-VF.woff` · `fonts/fredoka.woff` | 오프라인에서도 시안과 같은 글꼴(한글 100~900 가변, 숫자 Fredoka) |
| `.nojekyll` | GitHub Pages Jekyll 처리 생략 |

## 저장소 · Firebase
- **기본**: `localStorage` 즉시 저장 (`club_queue_state_v1`) → 새로고침·오프라인에서도 그대로 유지.
- **Firebase 기본 config 내장**: 동호인 대기판 전용 프로젝트 `techminton-club-queue` (asia-southeast1, 카란 계정 생성) 의 `firebaseConfig` 가 `DEFAULT_FB_CONFIG` 로 들어 있음. 앱을 열면 백그라운드로 RTDB `clubQueue/state` 연결을 시도한다.
  - RTDB 보안 규칙이 잠겨 있으면(`permission_denied`) **콘솔 오류 없이** `Firebase 규칙 잠김 · 로컬 저장 중` 상태로 localStorage 모드 유지.
  - 15초 간격으로 재시도하므로 **규칙이 열리면 자동으로 실시간 동기화로 전환**됨(첫 기기는 원격이 비었으면 이 기기 상태를 올리고, 다른 기기는 그 상태를 받음).
  - 오프라인이면 SDK 도 요청하지 않고(`navigator.onLine`) 로컬로 동작, `online` 이벤트에 다시 시도.
  - RTDB 가 숫자 키 객체를 배열로 돌려주는 특성을 감안해 `arrify()` 로 정규화.
  - ⚙️ 설정 > Firebase 설정에서 config 를 바꿔 저장하거나 비우면(로컬 전용) 언제든 전환 가능.

## 데이터 규칙
- 오늘 게임 수 · 출석 · 코트 · 대기 줄은 **새벽 3시** 기준으로 리셋(날짜 키 계산 시 3시간을 뺀다).
- 체육관 `A·B·C` 별로 코트 수 · 배치(가로×세로) · 미세조정 위치(`freePositions`)를 독립 저장. 회원 명부·경기 기록은 공통.
- `[+ 1일 입장]` 은 `40A이세종` 한 줄을 나이(40)·급수(A)·이름(이세종)으로 파싱해 게스트로 등록(성별·셔틀콕은 함께 선택).
- 랭킹은 월별 게임수(전월/이번달) · 등록 회원만 집계 · 감사콕 없음.
- 경기 종료 → `10초 되돌리기` 토스트.

## 사용 (아이패드 · 갤럭시 탭)
1. 브라우저에서 https://caran-tech.github.io/club-queue/ 를 연다.
2. "홈 화면에 추가" 하면 전체화면 앱처럼 실행되고 오프라인에서도 열린다.
