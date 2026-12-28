# Cloudflare Worker 설정

이 Worker는 GitHub Pages의 브라우저가 카카오 거래소 API를 직접 호출할 때 발생하는 브라우저 CORS 문제를 우회하기 위한 동일 출처 중계 역할을 합니다. 카카오 계정 인증이나 접근 제한을 우회하지는 않습니다.

## 배포
1. Cloudflare 대시보드에 로그인합니다.
2. **Workers & Pages → Create → Create Worker**를 선택합니다.
3. Worker 이름을 `poe2-market-proxy`로 지정합니다.
4. 기본 코드를 모두 지우고 같은 저장소의 `cloudflare/worker.js` 내용을 붙여넣습니다.
5. **Deploy**를 누릅니다.
6. 배포된 주소를 복사합니다. 예: `https://poe2-market-proxy.<계정별-subdomain>.workers.dev`

## 연결
Worker 주소를 복사해 사이트의 API 주소 설정에 입력해야 합니다. 주소를 아직 모르는 상태에서는 사이트 코드에 임의 주소를 넣지 않습니다.

## 확인할 점
- Worker의 `/api/trade2/data/leagues` 주소가 JSON을 반환해야 합니다.
- JSON 대신 401/403이 오면 카카오 거래소가 인증을 요구하는 것입니다. 이 경우 브라우저 CORS만 고쳐서는 해결되지 않습니다.
- 404면 API 호스트 또는 경로가 변경된 것입니다.
- 이 Worker는 거래소 응답을 캐시하지 않으며 로그인 쿠키나 비밀번호를 수집하지 않습니다.
