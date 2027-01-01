# 태전테크민턴 동호인 대기판 v1.0 (독립 PWA)

`work/club_queue/SPEC.md` 확정 구상 + `downloads/club_queue_mockup_main_v3.png` 시안 그대로 만든 독립 웹앱입니다.

## 구성
| 파일 | 역할 |
|---|---|
| `index.html` | 앱 전체 (HTML + CSS + JS 단일 파일) |
| `sw.js` | 오프라인 PWA 서비스 워커 (`club-queue-` 캐시) |
| `manifest.webmanifest` | 홈 화면 아이콘·전체화면 설정 |
| `icon-192.png` · `icon-512.png` · `icon-maskable-512.png` · `apple-touch-icon.png` · `favicon-32.png` | 앱 아이콘 |
| `fonts/NotoSansKR-VF.woff` · `fonts/fredoka.woff` | 오프라인에서도 시안과 같은 글꼴(한글 100~900 가변, 숫자 Fredoka) |

## 저장소
- 기본: `localStorage` 즉시 저장 (`club_queue_state_v1`) → 새로고침·오프라인에서도 그대로 유지.
- 설정(⚙️) > Firebase 설정에 `firebaseConfig` JSON(필수: `apiKey`, `databaseURL`)을 넣고 [연결]을 누르면 Realtime Database `clubQueue/state` 로 실시간 동기화로 전환됩니다.
  - RTDB 가 숫자 키 객체를 배열로 돌려주는 특성을 감안해 `arrify()` 로 정규화합니다.
  - Firebase SDK(compat)는 설정이 있을 때만 CDN에서 불러옵니다. 설정이 없으면 외부 요청 0건(완전 오프라인).

## 데이터 규칙
- 오늘 게임 수·출석·코트·대기 줄은 **새벽 3시** 기준으로 리셋(날짜 키 계산 시 3시간을 뺀다).
- 체육관 `A·B·C` 별로 코트 수·배치(가로×세로)·미세조정 위치(`freePositions`)를 독립 저장. 회원 명부·경기 기록은 공통.
- `[+ 1일 입장]` 은 `40A이세종` 한 줄을 나이(40)·급수(A)·이름(이세종)으로 파싱해 게스트로 등록(성별·셔틀콕은 함께 선택).
- 랭킹은 월별 게임수(전월/이번달) · 등록 회원만 집계 · 감사콕 없음.
- 경기 종료 → `10초 되돌리기` 토스트.

## 배포 (다음 단계)
1. `caran-tech/club-queue` 저장소에 이 폴더 내용을 그대로 올리고 GitHub Pages 활성화 → `https://caran-tech.github.io/club-queue/`
2. (선택) 새 Firebase 프로젝트(`techminton-club-queue`)의 RTDB를 만들고 ⚙️ 설정에 `firebaseConfig` 입력.
3. 아이패드/갤럭시 탭 브라우저에서 주소를 열고 "홈 화면에 추가".
