주식회사 해신 신규 홈페이지 (정적 HTML 사이트)
=================================================

■ 구성
  index.html        메인
  about.html        회사소개 (개요·비전 / CEO 인사말 / 인증·수상 / 사업장 안내)
  history.html      연혁
  aquaculture.html  해삼 양식 (해상 / 육상 / 스마트 생산관리 / 사계절 공급)
  processing.html   가공·수출
  bio.html          해양바이오 소재
  brands.html       브랜드 (본해 · 한건원 · 루세니아 · 해리옴, 공식 스토어 연결)
  rnd.html          연구개발
  news.html         홍보센터 (공지사항 / 회사 소식 / 수상·협약 / 홍보영상) — 목록은 content 폴더의 글로 자동 생성
  news-*.html       글별 상세 페이지 (자동 생성, 직접 고치지 마세요)
  content/          홍보센터 글 (공지사항 notice / 회사 소식 press / 수상·협약 awards), 글 하나 = 파일 하나
  admin/            관리자 화면 (주소/admin). 설정은 admin/config.yml
  netlify.toml      Netlify 호스팅 설정 (글 저장 시 자동으로 사이트 다시 만들기)
  sitemap.xml, robots.txt  검색엔진용 (자동 생성)
  contact.html      문의하기
  privacy.html      개인정보처리방침
  assets/css/style.css   디자인 (색상·글꼴·반응형)
  assets/js/main.js      메뉴, 동영상, 확대 보기, 문의 양식
  assets/img/            사진·로고

■ 화면 크기
  PC 1024px 이상 / 태블릿 768~1023px / 모바일 767px 이하에 맞춰 자동으로 바뀝니다.

■ 새 도메인에 올리는 방법
  [관리자 화면을 쓸 경우 — 권장] 아래 "관리자 화면 개설" 순서대로 GitHub + Netlify에 올립니다.
  [관리자 화면 없이] 이 폴더 전체를 아무 웹호스팅의 웹 루트에 올려도 사이트는 그대로 열립니다.
  이때는 /admin 에서 글을 쓸 수 없고, 글을 바꾸려면 아래 "글을 파일로 직접 고치기"를 따릅니다.

■ 공개 전에 꼭 바꿀 것
  1) 각 페이지 <head>의 주소 https://www.haesin.kr → 실제 새 도메인
     (원본 조립 스크립트의 SITE_URL 한 곳만 바꾸면 전체에 반영됩니다)
  2) 문의 양식: 지금은 방문자의 메일 프로그램을 여는 방식입니다.
     접수 내용을 바로 받으려면 Formspree, 구글 폼, 호스팅사 메일 기능 등과 연결하세요.
  3) 개인정보처리방침: 기본 문안이므로 보관 기간·책임자를 회사 기준으로 확인하세요.
  4) ENG / 中文 메뉴는 현재 기존 사이트 영문·중문 페이지로 연결됩니다.
  5) 대시보드 이미지(assets/img/dashboard.png)는 '이상' 경보·오프라인 장비가 보이는 화면입니다.
     정상 상태일 때 다시 캡처해 같은 이름으로 바꿔 넣는 것을 권장합니다.

■ 내용 수정
  글자는 각 .html 파일을 메모장이나 VS Code로 열어 바꾸면 됩니다.
  사진은 assets/img 안의 같은 이름 파일로 교체하면 됩니다.

■ 공통 머리글·바닥글 수정 (선택)
  _build 폴더는 메뉴·바닥글을 모든 페이지에 한 번에 반영하는 원본입니다.
  _build\src의 페이지나 _build\build.mjs를 고친 뒤, Node.js가 설치된 PC에서 이 폴더를 연 상태로
  node _build\build.mjs .   를 실행하면 각 .html이 다시 만들어집니다. 웹호스팅에는 _build 폴더를 올리지 않아도 됩니다.

■ 관리자 화면 개설 (처음 한 번)
  비용: GitHub·Netlify 무료 요금제로 운영 가능 (가입할 때 요금 페이지를 한 번 확인하세요). 도메인 비용은 별도.
  계정 가입과 로그인은 회사 담당자가 직접 합니다. 메뉴 이름은 서비스 화면 개편에 따라 조금 다를 수 있습니다.

  1) GitHub (github.com)
     - 회사 메일로 계정을 만들고, 새 저장소(Repository)를 만듭니다. 예: haesin-site / Private(비공개) 가능.
     - 이 haesin-site 폴더 안의 파일 전체를 저장소에 올립니다. (GitHub Desktop 프로그램을 쓰면 편합니다)
     - admin/config.yml 의  repo: OWNER/REPO  를 실제 이름으로 바꿉니다. 예: repo: haesin-co/haesin-site

  2) Netlify (netlify.com)
     - GitHub 계정으로 가입 → Add new site → Import an existing project → GitHub → 위 저장소 선택.
     - 빌드 설정은 netlify.toml 에 들어 있어 그대로 Deploy 를 누르면 됩니다.
     - 발급된 임시 주소(○○○.netlify.app)로 사이트가 열리는지 확인합니다.

  3) 관리자 로그인 연결 (GitHub OAuth)
     - GitHub → Settings → Developer settings → OAuth Apps → New OAuth App
         Homepage URL: 사이트 주소 (예: https://○○○.netlify.app 또는 새 도메인)
         Authorization callback URL: https://api.netlify.com/auth/done
       → 만들어진 Client ID 와 Client secret(Generate) 을 복사합니다. secret 은 다른 곳에 적어 두지 마세요.
     - Netlify → 해당 사이트 → Site configuration → Access & security → OAuth
         → Install provider → GitHub → Client ID / Client secret 붙여넣기.
     - 사이트주소/admin 에 접속 → "GitHub 로 로그인" 이 되면 완료.

  4) 글을 쓸 직원 추가
     - 직원 각자 GitHub 계정을 만들고, 저장소 Settings → Collaborators 에서 초대(쓰기 권한)합니다.
     - 퇴사자는 같은 화면에서 빼면 바로 글쓰기 권한이 없어집니다.

  5) 도메인 연결
     - Netlify → Domain management → Add a domain → 새 도메인 입력 → 안내되는 DNS 값을 도메인 구입처에 입력.
     - _build\build.mjs 의 SITE_URL 과 admin/config.yml 의 site_url·display_url 을 새 도메인으로 바꿉니다.
     - HTTPS(보안 연결)는 Netlify 가 자동으로 붙입니다.

■ 관리자 화면 사용법 (사이트주소/admin)
  - 왼쪽에서 공지사항 / 회사 소식 / 수상·협약 중 하나를 고르고 "새로운 …" 버튼으로 글을 씁니다.
  - 제목·날짜·분류를 넣고, 내용 칸에서 굵게·링크·목록·사진 넣기 버튼을 씁니다.
  - 위쪽 "게시 → 지금 게시"를 누르면 1~2분 뒤 사이트에 반영됩니다.
  - 내용을 비워 두면 목록에 제목만 보이고, 눌러서 들어가는 상세 페이지는 만들지 않습니다.
  - 회사 소식의 최신 3건은 메인 화면 '해신의 최근 소식'에도 자동으로 올라갑니다.
  - 목록 날짜는 연.월(2026.12)로 표시됩니다. (일까지 보이려면 _build\content.mjs 의 showDate 한 줄 수정)
  - 사진은 assets/uploads 폴더에 저장됩니다. 너무 큰 사진(수 MB)은 줄여서 올리면 페이지가 빨리 열립니다.
  - 지운 글은 GitHub 저장소 기록(History)에서 되살릴 수 있습니다.

■ 글을 파일로 직접 고치기 (관리자 화면 없이)
  content\notice, content\press, content\awards 안에 .md 파일을 하나 복사해 내용을 바꾼 뒤
  node _build\build.mjs .   를 실행하면 목록·상세 페이지가 다시 만들어집니다.
  파일 맨 위 --- 사이의 title(제목), date(날짜 YYYY-MM-DD), tag(분류) 형식은 그대로 두세요.