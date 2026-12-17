// 해신 사이트 조립: src/*.html (첫 줄 JSON 메타) + 공통 머리글·바닥글 → haesin-site/*.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOARDS, esc, loadPosts, showDate } from './content.mjs';
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src');
const OUT = process.argv[2];

const MENU = [
  { key: 'about', label: '회사소개', href: 'about.html', sub: [['개요·비전', 'about.html#overview'], ['CEO 인사말', 'about.html#ceo'], ['연혁', 'history.html'], ['인증·수상', 'about.html#certs'], ['사업장 안내', 'about.html#sites'], ['CI', 'about.html#ci']] },
  { key: 'biz', label: '사업분야', href: 'aquaculture.html', sub: [['해삼 양식', 'aquaculture.html'], ['가공·수출', 'processing.html'], ['해양바이오 소재', 'bio.html'], ['브랜드', 'brands.html']] },
  { key: 'rnd', label: '연구개발', href: 'rnd.html', sub: [['기업부설연구소', 'rnd.html#lab'], ['산학협력', 'rnd.html#partners'], ['특허·상표', 'rnd.html#ip']] },
  { key: 'news', label: '홍보센터', href: 'news.html', sub: [['공지사항', 'news.html#notice'], ['회사 소식', 'news.html#press'], ['수상·협약', 'news.html#awards'], ['홍보영상', 'news.html#video']] },
];

const ICONS = {
  wave: '<path d="M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2S19 15 21 15M3 19c2 0 2-2 4.5-2S10 19 12 19s2-2 4.5-2S19 19 21 19M12 3c-2.5 3-4 5-4 7a4 4 0 0 0 8 0c0-2-1.5-4-4-7Z"/>',
  factory: '<path d="M3 21V10l6 3V10l6 3V6h6v15H3ZM7 17h2M12 17h2M17 17h1"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8L3 12Z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3M20 16V6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z"/>',
  shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>',
  doc: '<path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z"/>',
  chat: '<path d="M12 4C6.5 4 3 7.3 3 11c0 2.4 1.5 4.5 3.8 5.7L6 20l4-2.3c.6.1 1.3.2 2 .2 5.5 0 9-3.3 9-7s-3.5-7-9-7Z"/>',
  yt: '<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3V9Z"/>',
  blog: '<path d="M4 4h16v12H9l-5 4V4Z"/><path d="M8 9h8M8 12h5"/>',
  store: '<path d="M4 9h16l-1-5H5L4 9ZM5 9v11h14V9M9 20v-6h6v6"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

const VER = Date.now().toString(36); // CSS·JS를 고치면 다시 조립해 브라우저가 새 파일을 받게 함
// 사이트 주소: SITE_URL 환경변수 > Netlify(URL) > Cloudflare Pages > 기본값. 도메인 연결 후에는 기본값만 바꾸면 됨
const SITE_URL = (process.env.SITE_URL || process.env.URL || (process.env.CF_PAGES ? 'https://haesin-co.pages.dev' : 'https://www.haesin.kr')).replace(/\/$/, '');

function header(nav) {
  const gnb = MENU.map(m => `<li${m.key === nav ? ' class="on"' : ''}><a href="${m.href}">${m.label}</a><ul class="sub">${m.sub.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></li>`).join('');
  const drawer = MENU.map(m => `<li><a href="${m.href}">${m.label}</a><div class="sub">${m.sub.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</div></li>`).join('');
  return `<a class="skip" href="#main">본문 바로가기</a>
<header class="site-head">
  <div class="wrap">
    <a class="logo" href="index.html" aria-label="주식회사 해신 홈"><img class="c" src="assets/img/logo.png?v=2" alt="주식회사 해신" width="1115" height="258"><img class="w" src="assets/img/logo-white.png?v=2" alt="" width="1115" height="258"></a>
    <nav aria-label="주 메뉴"><ul class="gnb">${gnb}</ul></nav>
    <div class="util">
      <div class="lang" aria-label="언어"><a href="index.html" aria-current="true" lang="ko">KOR</a><a href="https://haesin.kr/en/home-en/" lang="en">ENG</a><a href="https://haesin.kr/cn/home-cn/" lang="zh">中文</a></div>
      <a class="btn primary" href="contact.html">문의하기</a>
      <button class="menu-btn" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="drawer"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer">
  <ul>${drawer}</ul>
  <div class="foot">
    <a class="btn primary" href="contact.html">B2B·수출 문의하기</a>
    <div class="lang"><a href="index.html" aria-current="true">KOR</a><a href="https://haesin.kr/en/home-en/">ENG</a><a href="https://haesin.kr/cn/home-cn/">中文</a></div>
  </div>
</div>`;
}

const footer = `<footer class="site-foot">
  <div class="wrap">
    <div class="top">
      <a class="logo" href="index.html"><img src="assets/img/logo-white.png?v=2" alt="주식회사 해신" width="1115" height="258"></a>
      <nav aria-label="바닥 메뉴">${MENU.map(m => `<a href="${m.href}">${m.label}</a>`).join('')}<a href="contact.html">문의하기</a><a href="privacy.html">개인정보처리방침</a></nav>
    </div>
    <div class="info">
      <address>
        <span>주식회사 해신 Haesin Co.,Ltd.</span><span>대표이사 김운봉</span><br>
        <span>전남광주통합특별시 고흥군 도양읍 도양해안로 442</span><br>
        <span>Tel. <a href="tel:070-8065-5175">070-8065-5175</a></span><span>Fax. 070-7966-4175</span><span>Email. <a href="mailto:a93308688@nate.com">a93308688@nate.com</a></span>
      </address>
      <div class="sns">
        <a href="https://www.youtube.com/@%EC%A3%BC%EC%8B%9D%ED%9A%8C%EC%82%AC%ED%95%B4%EC%8B%A0-hs" target="_blank" rel="noopener" aria-label="유튜브">${icon('yt')}</a>
        <a href="https://blog.naver.com/haesin__" target="_blank" rel="noopener" aria-label="네이버 블로그">${icon('blog')}</a>
        <a href="https://smartstore.naver.com/koreahs8688" target="_blank" rel="noopener" aria-label="공식 스토어">${icon('store')}</a>
        <a href="https://pf.kakao.com/_ixaXNb" target="_blank" rel="noopener" aria-label="카카오톡 채널">${icon('chat')}</a>
      </div>
    </div>
    <p class="copy">© 2022-2026 Haesin Co.,Ltd. All Rights Reserved.</p>
  </div>
</footer>
<div class="quick">
  <a class="yt" href="https://www.youtube.com/@%EC%A3%BC%EC%8B%9D%ED%9A%8C%EC%82%AC%ED%95%B4%EC%8B%A0-hs" target="_blank" rel="noopener" aria-label="유튜브 채널"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 6.8v10.4c0 .6.7 1 1.2.7l8.1-5.2c.5-.3.5-1.1 0-1.4l-8.1-5.2c-.5-.3-1.2.1-1.2.7Z"/></svg></a>
  <a class="tel" href="tel:070-8065-5175" aria-label="전화 문의 070-8065-5175">${icon('phone')}</a>
  <a class="kakao" href="https://pf.kakao.com/_ixaXNb" target="_blank" rel="noopener" aria-label="카카오톡 상담">${icon('chat')}</a>
</div>`;

// ── 줄바꿈 다듬기: 본문 글자에만 적용 (태그·속성·스크립트 제외) ──
// 가운뎃점 앞뒤로는 줄을 바꾸지 않고, 붙어 다녀야 할 말(1,200만 불 / 볼 수 있다 / 2025년 10월 등)은 묶음
const NB = '\u00a0', WJ = '\u2060';
function typoText(s) {
  return s
    .replace(/ · /g, NB + '· ')
    .replace(/([^\s])·(?=[^\s])/g, '$1' + WJ + '·' + WJ)
    .replace(/(\d)만 불/g, '$1만' + NB + '불')
    .replace(/(\d+)년 (\d+)월/g, '$1년' + NB + '$2월')
    .replace(/ 수 (있|없)/g, NB + '수 $1')
    .replace(/의 탑/g, '의' + NB + '탑')
    .replace(/장관 표창/g, '장관' + NB + '표창')
    .replace(/(한|일) (방울|년)/g, '$1' + NB + '$2')
    .replace(/수원 지점/g, '수원' + NB + '지점')
    .replace(/웰컴 투 팁스/g, '웰컴' + NB + '투' + NB + '팁스')
    .replace(/IR Build Up/g, 'IR' + NB + 'Build' + NB + 'Up')
    .replace(/([^\s(])\(/g, '$1' + WJ + '(')
    .replace(/\)(?=[가-힣])/g, ')' + WJ)
    .replace(/([^\s])~(?=[^\s])/g, '$1' + WJ + '~' + WJ)
    .replace(/(기술|노하우) 이전/g, '$1' + NB + '이전')
    .replace(/무역의 날/g, '무역의' + NB + '날')
    .replace(/진흥 유공/g, '진흥' + NB + '유공')
    .replace(/통상실시권 (설정|계약)/g, '통상실시권' + NB + '$1')
    .replace(/가정간편식 \(/g, '가정간편식' + NB + '(')
    .replace(/다졌습니다\. 이 /g, '다졌습니다. 이' + NB);
}
function typo(html) {
  const i = html.indexOf('<body');
  if (i < 0) return html;
  const body = html.slice(i).split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>)/);
  return html.slice(0, i) + body.map((part, k) => k % 2 ? part : part.replace(/>([^<]+)</g, (m, s) => '>' + typoText(s) + '<')).join('');
}

// ── 홍보센터 글: 목록·카드·상세 페이지 ──
const POSTS = loadPosts(OUT);
const rowHtml = (p) => {
  const inner = `<span class="tag">${esc(p.tag)}</span><h3>${esc(p.title)}</h3><time datetime="${esc(p.date)}">${showDate(p.date)}</time>`;
  return p.url ? `<li><a href="${p.url}">${inner}</a></li>` : `<li><div class="row">${inner}</div></li>`;
};
const cardHtml = (p, withSummary) => {
  const inner = `${p.thumbnail ? `<figure class="thumb"><img src="${esc(p.thumbnail)}" alt="" loading="lazy"></figure>` : ''}<span class="tag">${esc(p.tag)}</span><h3>${esc(p.title)}</h3>${withSummary && p.summary ? `<p>${esc(p.summary)}</p>` : ''}<time datetime="${esc(p.date)}">${showDate(p.date)}</time>`;
  return p.url ? `<a href="${p.url}">${inner}</a>` : `<div class="item">${inner}</div>`;
};
const empty = '<p class="empty">등록된 글이 없습니다.</p>';
function fillContent(body) {
  return body
    .replace(/\{\{board:(\w+)\}\}/g, (_, b) => POSTS[b]?.length ? `<ul class="board">${POSTS[b].map(rowHtml).join('')}</ul>` : empty)
    .replace(/\{\{cards:(\w+)\}\}/g, (_, b) => POSTS[b]?.length ? `<div class="news">${POSTS[b].map(p => cardHtml(p, true)).join('')}</div>` : empty)
    .replace(/\{\{latest:(\w+):(\d+)\}\}/g, (_, b, n) => `<div class="news">${(POSTS[b] || []).slice(0, +n).map(p => cardHtml(p, false)).join('')}</div>`);
}

function page({ file, title, desc, nav, home, body, ogImage }) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#234293">
<link rel="canonical" href="${SITE_URL}/${file === 'index.html' ? '' : file}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="주식회사 해신">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE_URL}${ogImage || '/assets/img/og-image.jpg?v=4'}">${ogImage ? '' : '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="600">'}
<meta property="og:image:alt" content="주식회사 해신 - 해삼에서 시작하는 해양바이오 기업">
<meta property="og:url" content="${SITE_URL}/${file === 'index.html' ? '' : file}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="assets/img/favicon-32.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="assets/css/style.css?v=${VER}">
</head>
<body${home ? ' class="is-home"' : ''}>
${header(nav)}
<main id="main">
${body.trim()}
</main>
${footer}
<script src="assets/js/main.js?v=${VER}"></script>
</body>
</html>
`;
}

const built = [];
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('.html'))) {
  const raw = fs.readFileSync(path.join(SRC, f), 'utf8');
  const nl = raw.indexOf('\n');
  const meta = JSON.parse(raw.slice(0, nl));
  const body = fillContent(raw.slice(nl + 1)).replace(/\{\{icon:(\w+)\}\}/g, (_, n) => icon(n));
  const title = meta.home ? '주식회사 해신 | K-수산물의 가치를 끝까지' : `${meta.title} | 주식회사 해신`;
  fs.writeFileSync(path.join(OUT, f), typo(page({ file: f, title, desc: meta.desc, nav: meta.nav, home: meta.home, body })));
  built.push(f);
  console.log('built', f);
}

// 상세 페이지: 지운 글의 옛 페이지는 먼저 정리
for (const f of fs.readdirSync(OUT)) if (/^news-(notice|press|awards)-.+\.html$/.test(f)) fs.unlinkSync(path.join(OUT, f));
for (const [board, list] of Object.entries(POSTS)) {
  list.forEach((p, i) => {
    if (!p.url) return;
    const newer = list.slice(0, i).reverse().find(x => x.url);
    const older = list.slice(i + 1).find(x => x.url);
    const plain = p.body.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#>*_`-]/g, '').replace(/\s+/g, ' ').trim();
    const desc = p.summary || plain.slice(0, 110) || `${BOARDS[board].label} | 주식회사 해신`;
    const nav = (q, label) => q ? `<a href="${q.url}"><span>${label}</span><b>${esc(q.title)}</b></a>` : `<span class="none"><span>${label}</span><b>${label === '이전 글' ? '이전 글이 없습니다' : '다음 글이 없습니다'}</b></span>`;
    const body = `
<section class="page-hero post-hero" style="background-image:url(assets/img/hero-farm.jpg)">
  <div class="wrap">
    <p class="crumb"><a href="index.html">홈</a> · <a href="news.html">홍보센터</a> · <a href="${BOARDS[board].anchor}">${BOARDS[board].label}</a></p>
    <h1>${esc(p.title)}</h1>
    <p class="meta">${p.tag ? `<span class="tag">${esc(p.tag)}</span>` : ''}<time datetime="${esc(p.date)}">${showDate(p.date)}</time></p>
  </div>
</section>
<section class="band">
  <div class="wrap">
    <article class="post">
      ${p.thumbnail ? `<figure class="post-thumb"><img src="${esc(p.thumbnail)}" alt=""></figure>` : ''}
      <div class="post-body">
${p.html}
      </div>
      <nav class="post-nav" aria-label="다른 글">${nav(older, '이전 글')}${nav(newer, '다음 글')}</nav>
      <p class="post-back"><a class="btn line" href="${BOARDS[board].anchor}">목록으로</a></p>
    </article>
  </div>
</section>`;
    fs.writeFileSync(path.join(OUT, p.url), typo(page({ file: p.url, title: `${esc(p.title)} | 주식회사 해신`, desc, nav: 'news', body, ogImage: p.thumbnail && p.thumbnail.startsWith('/') ? p.thumbnail : '' })));
    built.push(p.url);
  });
}
console.log('built', Object.values(POSTS).flat().filter(p => p.url).length, 'post pages');

// 검색엔진용 사이트맵
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${built.map(f => `  <url><loc>${SITE_URL}/${f === 'index.html' ? '' : f}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /admin/\nSitemap: ${SITE_URL}/sitemap.xml\n`);