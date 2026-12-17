/* 주식회사 해신 · 공통 동작 */
var LANG = (document.documentElement.lang || 'ko').slice(0, 2); // ko · en · zh
var TXT = { ko: { close: '메뉴 닫기', open: '메뉴 열기', video: '해신 양식장 영상', subject: '홈페이지 문의' }, en: { close: 'Close menu', open: 'Open menu', video: 'Haesin farm video', subject: 'Website inquiry' }, zh: { close: '关闭菜单', open: '打开菜单', video: '海神养殖场视频', subject: '网站咨询' } }[LANG] || {};
(function () {
  var body = document.body;
  var head = document.querySelector('.site-head');
  var btn = document.querySelector('.menu-btn');
  var drawer = document.getElementById('drawer');

  // 스크롤하면 머리글 배경 표시
  function onScroll() { head.classList.toggle('scrolled', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 모바일·태블릿 메뉴
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    drawer.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? TXT.close : TXT.open);
  }
  btn.addEventListener('click', function () { setMenu(!drawer.classList.contains('open')); });
  drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); closeZoom(); } });
  window.addEventListener('resize', function () { if (window.innerWidth > 1023) setMenu(false); });

  // 첫 화면 동영상: 사이트에 직접 올린 파일 (유튜브를 쓰지 않아 중국에서도 재생). 모바일은 가벼운 파일
  var v = document.querySelector('.hero .video[data-hero-video]');
  var me = document.querySelector('script[src*="main.js"]');
  if (v && me && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var base = me.getAttribute('src').replace(/js\/main\.js.*$/, '');
    var mv = document.createElement('video');
    mv.src = base + 'video/' + (window.matchMedia('(max-width: 767px)').matches ? 'hero-m.mp4?v=2' : 'hero.mp4?v=2');
    mv.muted = true; mv.loop = true; mv.autoplay = true; mv.playsInline = true;
    mv.setAttribute('muted', ''); mv.setAttribute('playsinline', ''); mv.setAttribute('preload', 'auto');
    mv.setAttribute('aria-hidden', 'true'); mv.title = TXT.video;
    mv.addEventListener('playing', function () { v.classList.add('on'); });
    v.appendChild(mv);
    var p = mv.play(); if (p && p.catch) p.catch(function () {});
  }

  // 대시보드 크게 보기
  var zoom = document.querySelector('.zoom');
  function closeZoom() { if (zoom) zoom.classList.remove('on'); }
  document.querySelectorAll('.shot').forEach(function (s) {
    s.addEventListener('click', function () {
      zoom.querySelector('img').src = s.querySelector('img').src;
      zoom.classList.add('on');
      zoom.querySelector('button').focus();
    });
  });
  if (zoom) zoom.addEventListener('click', closeZoom);

  // 하위 탭: 스크롤 위치에 맞춰 현재 탭 표시
  var tabs = document.querySelectorAll('.tabs a[href^="#"]');
  if (tabs.length && 'IntersectionObserver' in window) {
    var map = {};
    tabs.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          tabs.forEach(function (a) { a.removeAttribute('aria-current'); });
          var a = map[en.target.id];
          a.setAttribute('aria-current', 'true');
          a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }

  // 문의 양식: 메일 프로그램으로 전송 (서버 연결 전 임시 방식)
  var form = document.getElementById('inquiry');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form);
      // 항목 이름은 화면의 라벨 그대로 (영문·중문 페이지에서도 맞는 말로 나감)
      var lab = function (n) { var l = form.querySelector('label[for="' + n + '"]'); return l ? l.textContent.replace('*', '').trim() : n; };
      var lines = ['[' + TXT.subject + '] ' + d.get('type'), ''].concat(['company', 'name', 'phone', 'email', 'country'].map(function (n) { return lab(n) + ': ' + (d.get(n) || '-'); }), ['', d.get('message')]);
      var to = form.getAttribute('data-mailto');
      location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('[' + TXT.subject + '] ' + d.get('type') + ' - ' + d.get('company')) + '&body=' + encodeURIComponent(lines.join('\n'));
      form.querySelector('.form-msg').classList.add('on');
    });
  }
})();
