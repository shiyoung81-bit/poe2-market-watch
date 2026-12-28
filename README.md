# POE2 Market Watch KR

GitHub Pages 정적 웹앱입니다. 모바일/PC 브라우저와 PWA 홈 화면 추가를 지원합니다.

예정 주소: https://shiyoung81-bit.github.io/poe2-market-watch/

## 배포
`.github/workflows/pages.yml`이 main 브랜치의 변경을 GitHub Pages로 배포합니다. 저장소 Settings → Pages에서 Source를 GitHub Actions로 지정해야 합니다.

## 기능
- 한국 카카오게임즈 PoE2 거래소 리그/옵션 데이터 요청
- 아이템명, 희귀도, 가격, 거래소 옵션 ID 검색
- 매물 상세와 최저가/중앙값/최고가 분석
- 화폐 교환 API 요청
- 즐겨찾기와 가격 기록(localStorage)
- 모바일 반응형/PWA

## 실제 데이터 주의사항
한국 PoE2 공식 사이트 도메인은 https://poe2.kakaogames.com 입니다. 웹앱은 해당 도메인의 거래 API를 브라우저에서 직접 요청합니다. 공식 서버의 CORS, 로그인 세션 또는 API 요청 정책으로 외부 도메인에서 막힐 수 있습니다. 이 상태는 배포 후 브라우저에서 실제 확인해야 하며, 조회가 실패하면 오류를 표시하고 공식 거래소로 이동할 수 있게 합니다. 가격을 임의로 생성하지 않습니다.

즐겨찾기와 가격 기록은 사용하는 브라우저의 로컬 저장소에 저장되며 기기 간 동기화되지 않습니다. 비밀번호는 설정하지 않았습니다.

공식 거래소: https://poe2.kakaogames.com/trade2

비공식 보조 도구이며 카카오게임즈 및 Grinding Gear Games와 제휴하지 않습니다.
