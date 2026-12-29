// 해신 사이트 조립: src/*.html (첫 줄 JSON 메타) + 공통 머리글·바닥글 → haesin-site/*.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOARDS, esc, loadPosts, showDate } from './content.mjs';
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src');
const OUT = process.argv[2];

// 언어별 문구. ko는 루트, en·cn은 같은 이름의 파일을 en/ · cn/ 폴더에 만듦 (src/en, src/cn)
const LANGS = {
  ko: {
    dir: '', html: 'ko', og: 'ko_KR', name: '주식회사 해신', fullName: '주식회사 해신 Haesin Co.,Ltd.', homeTitle: '주식회사 해신 | K-수산물의 가치를 끝까지',
    menu: [
      { key: 'about', label: '회사소개', href: 'about.html', sub: [['CEO 인사말', 'about.html'], ['개요·비전', 'overview.html'], ['연혁', 'history.html'], ['인증·수상', 'certs.html'], ['사업장 안내', 'sites.html'], ['CI', 'ci.html']] },
      { key: 'biz', label: '사업분야', href: 'aquaculture.html', sub: [['해삼 양식', 'aquaculture.html'], ['가공·수출', 'processing.html'], ['해양바이오 소재', 'bio.html'], ['브랜드', 'brands.html']] },
      { key: 'rnd', label: '연구개발', href: 'rnd.html', sub: [['기업부설연구소', 'rnd.html#lab'], ['산학협력', 'rnd.html#partners'], ['특허·상표', 'rnd.html#ip']] },
      { key: 'news', label: '홍보센터', href: 'news.html', sub: [['공지사항', 'news.html#notice'], ['회사 소식', 'news.html#press'], ['수상·협약', 'news.html#awards'], ['홍보영상', 'news.html#video']] },
    ],
    t: { skip: '본문 바로가기', home: '주식회사 해신 홈', langLabel: '언어', contact: '문의하기', drawerContact: 'B2B·수출 문의하기', menuOpen: '메뉴 열기', mainNav: '주 메뉴', footNav: '바닥 메뉴', privacy: '개인정보처리방침', ceo: '대표이사 김운봉', addr: '전남광주통합특별시 고흥군 도양읍 도양해안로 442', yt: '유튜브', blog: '네이버 블로그', store: '공식 스토어', kakao: '카카오톡 채널', ytQuick: '유튜브 채널', tel: '전화 문의 070-8065-5175', kakaoQuick: '카카오톡 상담', ogAlt: '주식회사 해신 - 해삼에서 시작하는 해양바이오 기업' },
  },
  en: {
    dir: 'en/', html: 'en', og: 'en_US', name: 'Haesin Co., Ltd.', fullName: 'Haesin Co., Ltd.', homeTitle: 'Haesin Co., Ltd. | Marine Bio Company Rooted in Sea Cucumber',
    menu: [
      { key: 'about', label: 'Company', href: 'about.html', sub: [['CEO Message', 'about.html'], ['Overview', 'overview.html'], ['History', 'history.html'], ['Certifications & Awards', 'certs.html'], ['Locations', 'sites.html'], ['CI', 'ci.html']] },
      { key: 'biz', label: 'Business', href: 'aquaculture.html', sub: [['Sea Cucumber Farming', 'aquaculture.html'], ['Processing & Export', 'processing.html'], ['Marine Bio Materials', 'bio.html'], ['Brands', 'brands.html']] },
      { key: 'rnd', label: 'R&D', href: 'rnd.html', sub: [['Research Institute', 'rnd.html#lab'], ['University Partners', 'rnd.html#partners'], ['Patents & Trademarks', 'rnd.html#ip']] },
      { key: 'news', label: 'Media', href: 'news.html', sub: [['Promotional Video', 'news.html#video'], ['News (Korean)', 'news.html#korean']] },
    ],
    t: { skip: 'Skip to content', home: 'Haesin Co., Ltd. home', langLabel: 'Language', contact: 'Contact Us', drawerContact: 'B2B & Export Inquiry', menuOpen: 'Open menu', mainNav: 'Main menu', footNav: 'Footer menu', privacy: 'Privacy Policy', ceo: 'CEO Kim Woon-bong', addr: '442 Doyanghaean-ro, Doyang-eup, Goheung-gun, Jeonnam-Gwangju Integrated Special City, Republic of&nbsp;Korea', yt: 'YouTube', blog: 'Naver Blog', store: 'Official Store', kakao: 'KakaoTalk Channel', ytQuick: 'YouTube channel', tel: 'Call +82-70-8065-5175', kakaoQuick: 'KakaoTalk chat', ogAlt: 'Haesin Co., Ltd. - Marine bio company rooted in sea cucumber' },
  },
  cn: {
    dir: 'cn/', html: 'zh-CN', og: 'zh_CN', name: '株式会社海神', fullName: '株式会社海神 Haesin Co., Ltd.', homeTitle: '株式会社海神 | 源自海参的海洋生物企业',
    menu: [
      { key: 'about', label: '公司介绍', href: 'about.html', sub: [['CEO致辞', 'about.html'], ['公司概况', 'overview.html'], ['发展历程', 'history.html'], ['认证与荣誉', 'certs.html'], ['经营场所', 'sites.html'], ['CI', 'ci.html']] },
      { key: 'biz', label: '业务领域', href: 'aquaculture.html', sub: [['海参养殖', 'aquaculture.html'], ['加工与出口', 'processing.html'], ['海洋生物原料', 'bio.html'], ['品牌', 'brands.html']] },
      { key: 'rnd', label: '研究开发', href: 'rnd.html', sub: [['企业附属研究所', 'rnd.html#lab'], ['产学合作', 'rnd.html#partners'], ['专利与商标', 'rnd.html#ip']] },
      { key: 'news', label: '宣传中心', href: 'news.html', sub: [['宣传视频', 'news.html#video'], ['公司新闻（韩文）', 'news.html#korean']] },
    ],
    t: { skip: '跳至正文', home: '株式会社海神 首页', langLabel: '语言', contact: '联系我们', drawerContact: 'B2B·出口咨询', menuOpen: '打开菜单', mainNav: '主菜单', footNav: '底部菜单', privacy: '隐私政策', ceo: '代表理事 Kim Woon-bong', addr: '韩国 全南光州统合特别市 高兴郡 道阳邑 道阳海岸路 442', yt: 'YouTube', blog: 'Naver 博客', store: '官方商店', kakao: 'KakaoTalk 频道', ytQuick: 'YouTube 频道', tel: '电话咨询 +82-70-8065-5175', kakaoQuick: 'KakaoTalk 咨询', ogAlt: '株式会社海神 - 源自海参的海洋生物企业' },
  },
};
const MENU = LANGS.ko.menu;
// 로고: 국문 페이지는 국문 가로형, 영문·중문 페이지는 국영문 가로형(한국 회사임을 보여 줌). 공식 로고 PNG 기반
LANGS.ko.logo = { c: 'logo.png?v=2', w: 'logo-white.png?v=2', width: 1115 };
LANGS.en.logo = LANGS.cn.logo = { c: 'logo-koen.png?v=1', w: 'logo-koen-white.png?v=1', width: 1065, height: 300 };
LANGS.ko.logo.height = 258;
const LANG_BTN = [['ko', 'KOR'], ['en', 'ENG'], ['cn', '中文']];
// 지금 페이지의 다른 언어판 주소 (그 언어에 없는 페이지면 그 언어 첫 화면)
const HAS = { ko: null, en: new Set(), cn: new Set() };
function langHref(from, to, file) {
  const up = LANGS[from].dir ? '../' : '';
  const f = to === 'ko' || HAS[to].has(file) ? file : 'index.html';
  return up + LANGS[to].dir + f;
}

// 모바일 상단 언어 선택용 국기 (그림 파일 없이 SVG로)
const star = (cx, cy, r, rot = 0) => { const pts = []; for (let i = 0; i < 10; i++) { const a = (rot - 90 + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.382 : r; pts.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2)); } return '<polygon fill="#ffde00" points="' + pts.join(' ') + '"/>'; };
const gwae = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})" fill="#000"><rect x="-2.3" y="-2.6" width="1" height="5.2"/><rect x="-.5" y="-2.6" width="1" height="5.2"/><rect x="1.3" y="-2.6" width="1" height="5.2"/></g>`;
const FLAG = {
  ko: '<rect width="36" height="24" fill="#fff"/><g transform="translate(18 12) rotate(33.69)"><path fill="#cd2e3a" d="M-6 0A6 6 0 0 1 6 0A3 3 0 0 1 0 0A3 3 0 0 0-6 0Z"/><path fill="#0047a0" d="M-6 0A6 6 0 0 0 6 0A3 3 0 0 1 0 0A3 3 0 0 0-6 0Z"/></g>' + gwae(8.6, 5.7, 33.69) + gwae(27.4, 18.3, 33.69) + gwae(27.4, 5.7, -33.69) + gwae(8.6, 18.3, -33.69),
  en: '<rect width="36" height="24" fill="#fff"/>' + Array.from({ length: 7 }, (_, i) => `<rect y="${(i * 2 * 24 / 13).toFixed(2)}" width="36" height="${(24 / 13).toFixed(2)}" fill="#b22234"/>`).join('') + '<rect width="15" height="12.92" fill="#3c3b6e"/>' + [[2.5,2.2],[6,2.2],[9.5,2.2],[13,2.2],[4.2,4.6],[7.7,4.6],[11.2,4.6],[2.5,7],[6,7],[9.5,7],[13,7],[4.2,9.4],[7.7,9.4],[11.2,9.4],[2.5,11.2],[6,11.2],[9.5,11.2],[13,11.2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".55" fill="#fff"/>`).join(''),
  cn: '<rect width="36" height="24" fill="#de2910"/>' + star(6, 6, 3.6) + star(12, 2.4, 1.2, 23) + star(14.4, 4.8, 1.2, 45) + star(14.4, 8.4, 1.2, 70) + star(12, 10.8, 1.2, 20),
};
const flag = (k) => `<svg class="flag" viewBox="0 0 36 24" aria-hidden="true">${FLAG[k]}</svg>`;
const LANG_NAME = { ko: '한국어', en: 'English', cn: '中文' };


// ───────── 주요 수상 (공 버튼 + 트로피/상장) : _build/trophy.json 한 곳에서 관리 ─────────
function pngSize(src){ const b=fs.readFileSync(new URL('../'+src.split('?')[0], import.meta.url)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }
const TROPHY = JSON.parse(fs.readFileSync(new URL('./trophy.json', import.meta.url), 'utf8')).items;
const TR_ICON = {
  tower: '<svg viewBox="0 0 120 160" aria-hidden="true"><rect x="26" y="140" width="68" height="16" rx="3" fill="#1b2c63"/><rect x="36" y="126" width="48" height="16" rx="2" fill="url(#tr-g)"/><polygon points="47,126 73,126 66,46 54,46" fill="url(#tr-g)"/><polygon points="60,46 66,46 73,126 60,126" fill="#000" opacity=".12"/><circle cx="60" cy="30" r="17" fill="url(#tr-g)"/><ellipse cx="60" cy="30" rx="7.5" ry="17" fill="none" stroke="#a86b0c" stroke-width="2"/><path d="M43 30h34M46 21h28M46 39h28" stroke="#a86b0c" stroke-width="2" fill="none"/></svg>',
  cup: '<svg viewBox="0 0 120 160" aria-hidden="true"><path d="M34 40H18c0 26 10 36 22 38M86 40h16c0 26-10 36-22 38" fill="none" stroke="url(#tr-g)" stroke-width="7" stroke-linecap="round"/><path d="M30 28h60v30c0 26-14 40-30 40S30 84 30 58z" fill="url(#tr-g)"/><path d="M60 28h30v30c0 26-14 40-30 40z" fill="#000" opacity=".1"/><polygon points="60,42 64.5,52 75,53 67,60 69.5,70.5 60,65 50.5,70.5 53,60 45,53 55.5,52" fill="#fff6d6"/><rect x="54" y="98" width="12" height="18" fill="url(#tr-g)"/><rect x="38" y="114" width="44" height="10" rx="2" fill="url(#tr-g)"/><rect x="30" y="124" width="60" height="22" rx="3" fill="#1b2c63"/><rect x="44" y="131" width="32" height="8" rx="1" fill="url(#tr-g)" opacity=".85"/></svg>',
  medal: '<svg viewBox="0 0 120 160" aria-hidden="true"><polygon points="38,8 60,8 74,66 54,72" fill="#234293"/><polygon points="82,8 60,8 46,66 66,72" fill="#4a6fd1"/><circle cx="60" cy="104" r="40" fill="url(#tr-g)"/><circle cx="60" cy="104" r="30" fill="none" stroke="#a86b0c" stroke-width="3"/><path d="M60 104m-40 0a40 40 0 0 0 80 0" fill="#000" opacity=".08"/><polygon points="60,84 65.5,96 79,97.5 69,106.5 72,120 60,113 48,120 51,106.5 41,97.5 54.5,96" fill="#fff6d6"/></svg>',
  cert: '<svg viewBox="0 0 120 160" aria-hidden="true"><rect x="14" y="20" width="92" height="124" rx="4" fill="url(#tr-g)"/><rect x="22" y="28" width="76" height="108" rx="2" fill="#fffdf5"/><rect x="26" y="32" width="68" height="100" rx="1" fill="none" stroke="#d9b04a" stroke-width="1.5"/><rect x="40" y="44" width="40" height="7" rx="2" fill="#234293"/><path d="M34 62h52M34 72h52M34 82h52M34 92h36" stroke="#c9cfdc" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="114" r="11" fill="#c8342d"/><circle cx="80" cy="114" r="7" fill="none" stroke="#f3b3ae" stroke-width="1.5"/></svg>',
};
const TR_LABEL = { ko: '주요 수상', en: 'Major awards', cn: '主要荣誉' };
function trophyHtml(lang) {
  const defs = '<svg class="tr-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><linearGradient id="tr-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b3"/><stop offset=".45" stop-color="#f2c14e"/><stop offset="1" stop-color="#c98a14"/></linearGradient></defs></svg>';
  const picks = TROPHY.map((a, i) => `<button type="button" role="tab" id="tr-t${i}" aria-controls="tr-p${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><span class="tr-ball">${TR_ICON[a.shape] || TR_ICON.cup}</span><em>${a[lang][0]}</em></button>`).join('');
  const panels = TROPHY.map((a, i) => {
    const [, kind, year, title, sub] = a[lang];
    const art = a.img ? `<img src="${a.img}" alt="" width="${pngSize(a.img)[0]}" height="${pngSize(a.img)[1]}" loading="lazy">` : (TR_ICON[a.shape] || TR_ICON.cup);
    const cls = a.shape === 'cert' ? ' is-cert' : (a.img && a.shape === 'tower' ? ' is-tall' : '');
    return `<div class="tr-panel${cls}" role="tabpanel" id="tr-p${i}" aria-labelledby="tr-t${i}"${i ? ' hidden' : ''}><div class="tr-stage"><i class="tr-glow"></i><span class="tr-cup">${art}<i class="tr-shine"></i></span><i class="tr-spark s1"></i><i class="tr-spark s2"></i><i class="tr-spark s3"></i></div><div class="tr-info"><p class="tr-kind">${kind} · ${year}</p><h3>${title}</h3><p>${sub}</p></div></div>`;
  }).join('');
  return `<div class="trophy" data-trophy>${defs}<div class="tr-picks" role="tablist" aria-label="${TR_LABEL[lang]}">${picks}</div><div class="tr-panels">${panels}</div></div>`;
}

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
// 사이트 주소: SITE_URL 환경변수 > 기본값(haesin.kr, 2026-12-17 연결)
const SITE_URL = (process.env.SITE_URL || 'https://haesin.kr').replace(/\/$/, '');

function header(nav, lang, file) {
  const L = LANGS[lang], t = L.t;
  const gnb = L.menu.map(m => `<li${m.key === nav ? ' class="on"' : ''}><a href="${m.href}">${m.label}</a><ul class="sub">${m.sub.map(([x, h]) => `<li><a href="${h}">${x}</a></li>`).join('')}</ul></li>`).join('');
  const drawer = L.menu.map(m => `<li><a href="${m.href}">${m.label}</a><div class="sub">${m.sub.map(([x, h]) => `<a href="${h}">${x}</a>`).join('')}</div></li>`).join('');
  const langs = (withLang) => LANG_BTN.map(([k, label]) => `<a href="${langHref(lang, k, file)}"${k === lang ? ' aria-current="true"' : ''}${withLang ? ` lang="${LANGS[k].html}" hreflang="${LANGS[k].html}"` : ''}>${label}</a>`).join('');
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="site-head">
  <div class="wrap">
    <a class="logo" href="index.html" aria-label="${t.home}"><img class="c" src="assets/img/${L.logo.c}" alt="${L.name}" width="${L.logo.width}" height="${L.logo.height}"><img class="w" src="assets/img/${L.logo.w}" alt="" width="${L.logo.width}" height="${L.logo.height}"></a>
    <nav aria-label="${t.mainNav}"><ul class="gnb">${gnb}</ul></nav>
    <div class="util">
      <div class="lang" aria-label="${t.langLabel}">${langs(true)}</div>
      <a class="btn primary" href="contact.html">${t.contact}</a>
      <div class="lang-m">
        <button class="lang-m-btn" type="button" aria-label="${t.langLabel}" aria-expanded="false" aria-haspopup="true">${flag(lang)}<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <ul class="lang-m-list">${LANG_BTN.map(([k]) => `<li><a href="${langHref(lang, k, file)}"${k === lang ? ' aria-current="true"' : ''} lang="${LANGS[k].html}" hreflang="${LANGS[k].html}">${flag(k)}<span>${LANG_NAME[k]}</span></a></li>`).join('')}</ul>
      </div>
      <button class="menu-btn" type="button" aria-label="${t.menuOpen}" aria-expanded="false" aria-controls="drawer"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="drawer" id="drawer">
  <ul>${drawer}</ul>
  <div class="foot">
    <a class="btn primary" href="contact.html">${t.drawerContact}</a>
  </div>
</div>`;
}

function footer(lang) {
  const L = LANGS[lang], t = L.t;
  const tel = lang === 'ko' ? '070-8065-5175' : '+82-70-8065-5175', fax = lang === 'ko' ? '070-7966-4175' : '+82-70-7966-4175';
  return `<footer class="site-foot">
  <div class="wrap">
    <div class="top">
      <a class="logo" href="index.html"><img src="assets/img/${L.logo.w}" alt="${L.name}" width="${L.logo.width}" height="${L.logo.height}"></a>
      <nav aria-label="${t.footNav}">${L.menu.map(m => `<a href="${m.href}">${m.label}</a>`).join('')}<a href="contact.html">${t.contact}</a><a href="privacy.html">${t.privacy}</a></nav>
    </div>
    <div class="info">
      <address>
        <span>${L.fullName}</span><span>${t.ceo}</span><br>
        <span>${t.addr}</span><br>
        <span>Tel. <a href="tel:+82-70-8065-5175">${tel}</a></span><span>Fax. ${fax}</span><span>Email. <a href="mailto:a93308688@nate.com">a93308688@nate.com</a></span>
      </address>
      <div class="sns">
        <a href="https://www.youtube.com/@%EC%A3%BC%EC%8B%9D%ED%9A%8C%EC%82%AC%ED%95%B4%EC%8B%A0-hs" target="_blank" rel="noopener" aria-label="${t.yt}">${icon('yt')}</a>
        <a href="https://blog.naver.com/haesin__" target="_blank" rel="noopener" aria-label="${t.blog}">${icon('blog')}</a>
        <a href="https://smartstore.naver.com/koreahs8688" target="_blank" rel="noopener" aria-label="${t.store}">${icon('store')}</a>
      </div>
    </div>
    <p class="copy">© 2022-2026 Haesin Co.,Ltd. All Rights Reserved.</p>
  </div>
</footer>
<div class="quick">
  <a class="yt" href="https://www.youtube.com/@%EC%A3%BC%EC%8B%9D%ED%9A%8C%EC%82%AC%ED%95%B4%EC%8B%A0-hs" target="_blank" rel="noopener" aria-label="${t.ytQuick}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 6.8v10.4c0 .6.7 1 1.2.7l8.1-5.2c.5-.3.5-1.1 0-1.4l-8.1-5.2c-.5-.3-1.2.1-1.2.7Z"/></svg></a>
  <a class="blog" href="https://blog.naver.com/haesin__" target="_blank" rel="noopener" aria-label="${t.blog}"><span aria-hidden="true">blog</span></a>
  <a class="store" href="https://smartstore.naver.com/koreahs8688" target="_blank" rel="noopener" aria-label="${t.store}">${icon('store')}</a>
</div>`;
}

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

// 중문: 문단 끝에 한두 글자만 다음 줄로 넘어가지 않게 마지막 다섯 글자를 묶음
function typoZh(html) {
  return html.replace(/([A-Za-z]{0,10}[\u4e00-\u9fff0-9]{2,5})([。）]*)(<\/(?:p|li|dd)>)/g, (m, t, end, tag) => t.replace(/(?<=.)(?=[\u4e00-\u9fff])|(?<=[\u4e00-\u9fff])(?=.)/g, WJ) + end + tag);
}

// ── 홍보센터 글: 목록·카드·상세 페이지 ──
const POSTS = loadPosts(OUT);
// 글 제목: " | " 로 나누면 화면에서 두 줄로 (창 제목·이전/다음 글에서는 한 줄)
const tHtml = (t) => String(t).split(/\s*\|\s*/).map(esc).join('<br>');
const tText = (t) => String(t).split(/\s*\|\s*/).join(' · ');
const rowHtml = (p) => {
  const inner = `<span class="tag">${esc(p.tag)}</span><h3>${tHtml(p.title)}</h3><time datetime="${esc(p.date)}">${showDate(p.date)}</time>`;
  return p.url ? `<li><a href="${p.url}">${inner}</a></li>` : `<li><div class="row">${inner}</div></li>`;
};
const cardHtml = (p, withSummary) => {
  const inner = `${p.thumbnail ? `<figure class="thumb"><img src="${esc(p.thumbnail)}" alt="" loading="lazy"></figure>` : ''}<span class="tag">${esc(p.tag)}</span><h3>${tHtml(p.title)}</h3>${withSummary && p.summary ? `<p>${esc(p.summary)}</p>` : ''}<time datetime="${esc(p.date)}">${showDate(p.date)}</time>`;
  return p.url ? `<a href="${p.url}">${inner}</a>` : `<div class="item">${inner}</div>`;
};
const empty = '<p class="empty">등록된 글이 없습니다.</p>';
function fillContent(body) {
  return body
    .replace(/\{\{board:(\w+)\}\}/g, (_, b) => POSTS[b]?.length ? `<ul class="board">${POSTS[b].map(rowHtml).join('')}</ul>` : empty)
    .replace(/\{\{cards:(\w+)\}\}/g, (_, b) => POSTS[b]?.length ? `<div class="news">${POSTS[b].map(p => cardHtml(p, true)).join('')}</div>` : empty)
    .replace(/\{\{latest:(\w+):(\d+)\}\}/g, (_, b, n) => POSTS[b]?.length ? `<div class="news">${POSTS[b].slice(0, +n).map(p => cardHtml(p, false)).join('')}</div>` : empty);
}

function page({ file, title, desc, nav, home, body, ogImage, lang = 'ko' }) {
  const L = LANGS[lang];
  const url = (lg) => `${SITE_URL}/${LANGS[lg].dir}${file === 'index.html' ? '' : file.replace(/\.html$/, '')}`;
  const alts = lang === 'ko' && !HAS.en.has(file) ? '' : Object.keys(LANGS).filter(k => k === 'ko' || HAS[k].has(file)).map(k => `\n<link rel="alternate" hreflang="${LANGS[k].html}" href="${url(k)}">`).join('');
  const html = `<!DOCTYPE html>
<html lang="${L.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#234293">
<link rel="canonical" href="${url(lang)}">${alts}
<meta property="og:type" content="website">
<meta property="og:locale" content="${L.og}">
<meta property="og:site_name" content="${L.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE_URL}${ogImage || '/assets/img/og-image.jpg?v=4'}">${ogImage ? '' : '\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="600">'}
<meta property="og:image:alt" content="${L.t.ogAlt}">
<meta property="og:url" content="${url(lang)}">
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
${header(nav, lang, file)}
<main id="main">
${body.trim()}
</main>
${footer(lang)}
<script src="assets/js/main.js?v=${VER}"></script>
</body>
</html>
`;
  // en/·cn/ 폴더 페이지는 공용 파일(사진·CSS·JS·아이콘)을 한 단계 위에서 읽음
  return L.dir ? html.replace(/((?:src|href)=")(assets\/|favicon\.ico|site\.webmanifest)/g, '$1../$2').replace(/url\((['"]?)assets\//g, 'url($1../assets/') : html;
}

function readSrc(dir) {
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.html')).map(f => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const nl = raw.indexOf('\n');
    return { f, meta: JSON.parse(raw.slice(0, nl)), body: raw.slice(nl + 1) };
  }) : [];
}
const SRCS = { ko: readSrc(SRC), en: readSrc(path.join(SRC, 'en')), cn: readSrc(path.join(SRC, 'cn')) };
for (const k of ['en', 'cn']) SRCS[k].forEach(p => HAS[k].add(p.f));

const built = [];
for (const lang of Object.keys(LANGS)) {
  const L = LANGS[lang];
  if (L.dir) fs.mkdirSync(path.join(OUT, L.dir), { recursive: true });
  for (const { f, meta, body: rawBody } of SRCS[lang]) {
    const body = fillContent(rawBody).replace(/\{\{icon:(\w+)\}\}/g, (_, n) => icon(n)).replace('{{trophy}}', () => trophyHtml(lang));
    const title = meta.home ? L.homeTitle : `${meta.title} | ${L.name}`;
    const html = page({ file: f, title, desc: meta.desc, nav: meta.nav, home: meta.home, body, lang });
    fs.writeFileSync(path.join(OUT, L.dir, f), lang === 'ko' ? typo(html) : lang === 'cn' ? typoZh(html) : html);
    built.push(L.dir + f);
  }
  console.log('built', lang, SRCS[lang].length, 'pages');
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
    const nav = (q, label) => q ? `<a href="${q.url}"><span>${label}</span><b>${esc(tText(q.title))}</b></a>` : `<span class="none"><span>${label}</span><b>${label === '이전 글' ? '이전 글이 없습니다' : '다음 글이 없습니다'}</b></span>`;
    const body = `
<section class="page-hero post-hero hero-wide hero-news" style="background-image:url(assets/img/news-hero.jpg?v=2)">
  <div class="wrap">
    <p class="crumb"><a href="index.html">홈</a> · <a href="news.html">홍보센터</a> · <a href="${BOARDS[board].anchor}">${BOARDS[board].label}</a></p>
    <h1>${tHtml(p.title)}</h1>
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
    fs.writeFileSync(path.join(OUT, p.url), typo(page({ file: p.url, title: `${esc(tText(p.title))} | 주식회사 해신`, desc, nav: 'news', body, ogImage: p.thumbnail && p.thumbnail.startsWith('/') ? p.thumbnail : '' })));
    built.push(p.url);
  });
}
console.log('built', Object.values(POSTS).flat().filter(p => p.url).length, 'post pages');

// 검색엔진용 사이트맵
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${built.map(f => `  <url><loc>${SITE_URL}/${f.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '')}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /admin/\nSitemap: ${SITE_URL}/sitemap.xml\n`);