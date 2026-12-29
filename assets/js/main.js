/* 주식회사 해신 · 공통 동작 */
var LANG = (document.documentElement.lang || 'ko').slice(0, 2); // ko · en · zh
var TXT = { ko: { close: '메뉴 닫기', open: '메뉴 열기', video: '해신 양식장 영상', subject: '홈페이지 문의' }, en: { close: 'Close menu', open: 'Open menu', video: 'Haesin farm video', subject: 'Website inquiry' }, zh: { close: '关闭菜单', open: '打开菜单', video: '海神养殖场视频', subject: '网站咨询' } }[LANG] || {};
(function () {
  var body = document.body;
  var head = document.querySelector('.site-head');
  var btn = document.querySelector('.menu-btn');
  var drawer = document.getElementById('drawer');

  // 회사소개를 탭별 페이지로 나눔: 예전 주소(about.html#certs 등)로 들어오면 새 페이지로
  if (/\/about(\.html)?$/.test(location.pathname)) {
    var moved = { overview: 'overview.html', certs: 'certs.html', sites: 'sites.html', ci: 'ci.html' }[location.hash.slice(1)];
    if (moved) location.replace(moved);
  }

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

  // 모바일 상단 국기 버튼: 눌러서 언어 목록 열고 닫기
  var lm = document.querySelector('.lang-m');
  if (lm) {
    var lmb = lm.querySelector('.lang-m-btn');
    var setLang = function (open) { lm.classList.toggle('open', open); lmb.setAttribute('aria-expanded', open); };
    lmb.addEventListener('click', function (e) { e.stopPropagation(); setLang(!lm.classList.contains('open')); if (lm.classList.contains('open')) setMenu(false); });
    document.addEventListener('click', function (e) { if (!lm.contains(e.target)) setLang(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setLang(false); });
    btn.addEventListener('click', function () { setLang(false); });
  }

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

  // 메인 페이지 모션: 숫자가 올라가고, 스크롤하면 내용이 차례로 떠오름
  var hero = document.querySelector('.hero');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && !calm && 'IntersectionObserver' in window) {
    // 숫자 세기 (연도·숫자 없는 글은 그대로)
    var countUp = function (el, wait) {
      var t = el.textContent, m = t.match(/\d[\d,]*(\.\d+)?/);
      if (!m || /^(19|20)\d\d$/.test(m[0])) return;
      var end = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0, comma = m[0].indexOf(',') > -1;
      var fmt = function (n) { var s = n.toFixed(dec); if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return t.slice(0, m.index) + s + t.slice(m.index + m[0].length); };
      el.textContent = fmt(0);
      setTimeout(function () {
        var t0 = null, dur = 1800;
        requestAnimationFrame(function step(ts) { if (!t0) t0 = ts; var k = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4); el.textContent = k < 1 ? fmt(end * e) : t; if (k < 1) requestAnimationFrame(step); });
      }, wait || 0);
    };
    hero.querySelectorAll('.stats b').forEach(function (b, i) { countUp(b, 650 + i * 120); });

    document.documentElement.classList.add('mo');
    var groups = [['.head', 0], ['.split > *', .15], ['.chain > a', .12], ['.figs > li', .1], ['.grid > li', .12], ['.brands > .brand', .1], ['.awards > .award', .1], ['.certs > li', .04], ['.news > *', .12], ['.cta', 0], ['.shot', 0], ['.cap', 0]];
    var items = [];
    groups.forEach(function (g) {
      document.querySelectorAll('.hero ~ .band').forEach(function (sec) {
        sec.querySelectorAll(g[0]).forEach(function (el, i) {
          if (el.classList.contains('rv')) return;
          el.classList.add('rv');
          if (/chain|brand|award|shot|cta/.test(g[0])) el.classList.add('zoom-in');
          el.style.setProperty('--d', (i * g[1]).toFixed(2) + 's');
          items.push(el);
        });
      });
    });
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, d = parseFloat(el.style.getPropertyValue('--d')) || 0;
        ro.unobserve(el);
        el.classList.add('in');
        if (el.parentNode.classList.contains('figs')) countUp(el.querySelector('b'), 200 + d * 1000);
        // 끝나면 원래 마우스 효과가 다시 동작하도록 정리
        setTimeout(function () { el.classList.remove('rv', 'in', 'zoom-in'); el.style.removeProperty('--d'); }, 2200 + d * 1000);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    items.forEach(function (el) { ro.observe(el); });
  }

  // 사진 슬라이드: 몇 초마다 넘어가고, 점을 누르거나 옆으로 밀어서 넘길 수 있음
  document.querySelectorAll('[data-slides]').forEach(function (box) {
    var imgs = box.querySelectorAll(':scope > img');
    if (imgs.length < 2) { if (imgs[0]) imgs[0].classList.add('on'); return; }
    var cur = 0, timer = null, still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dots = document.createElement('div'); dots.className = 'dots';
    imgs.forEach(function (im, i) {
      if (i) im.removeAttribute('loading');
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', (i + 1) + ' / ' + imgs.length);
      b.addEventListener('click', function () { show(i); play(); });
      dots.appendChild(b);
    });
    box.appendChild(dots);
    function show(i) {
      cur = (i + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) { im.classList.toggle('on', k === cur); });
      dots.querySelectorAll('button').forEach(function (b, k) { if (k === cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    function play() { clearInterval(timer); if (!still) timer = setInterval(function () { show(cur + 1); }, 2000); }
    box.addEventListener('mouseenter', function () { clearInterval(timer); });
    box.addEventListener('mouseleave', play);
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { show(cur + (dx < 0 ? 1 : -1)); play(); } x0 = null; });
    show(0); play();
  });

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
          // 탭 줄만 옆으로 밀어 현재 탭이 보이게 (scrollIntoView는 페이지 스크롤을 멈춰 세우므로 쓰지 않음)
          var ul = a.closest('ul');
          if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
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

// 메인 주요 수상: 공 버튼을 누르면 해당 트로피·내역 표시 (가만히 두면 4초마다 다음 상)
(function () {
  var box = document.querySelector('[data-trophy]'); if (!box) return;
  var tabs = [].slice.call(box.querySelectorAll('[role="tab"]'));
  var panels = [].slice.call(box.querySelectorAll('[role="tabpanel"]'));
  var cur = 0, timer = null;
  function show(i, focus) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === cur); t.tabIndex = k === cur ? 0 : -1; });
    panels.forEach(function (p, k) { p.hidden = k !== cur; });
    if (focus) tabs[cur].focus();
  }
  function stop() { clearInterval(timer); timer = null; }
  tabs.forEach(function (t, k) { t.addEventListener('click', function () { stop(); show(k); }); });
  // PC(마우스): 버튼에 올리기만 해도 아래 내용 전환 (스쳐 지나갈 때 깜빡임 방지로 0.12초 대기)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var hov = null;
    tabs.forEach(function (t, k) {
      t.addEventListener('mouseenter', function () { clearTimeout(hov); hov = setTimeout(function () { stop(); if (k !== cur) show(k); }, 120); });
      t.addEventListener('mouseleave', function () { clearTimeout(hov); });
    });
  }
  box.querySelector('[role="tablist"]').addEventListener('keydown', function (e) {
    var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); stop(); show(cur + d, true); }
  });
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function start() { if (!timer) timer = setInterval(function () { show(cur + 1); }, 4000); }
  var touched = false;
  box.addEventListener('pointerdown', function () { touched = true; });
  box.addEventListener('mouseenter', stop);
  box.addEventListener('mouseleave', function () { if (!touched) start(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && !touched) start(); else stop(); }); }).observe(box);
  else start();
})();

/* 인증서 크게 보기 */
(function () {
  var view = document.querySelector('.cert-view');
  var items = document.querySelectorAll('.cert-grid button');
  if (!view || !view.showModal) return;
  var img = view.querySelector('img'), now = 0, startX = 0;
  function show(n) {
    now = (n + items.length) % items.length;
    var name = items[now].querySelector('.cert-name').textContent;
    img.src = items[now].querySelector('img').src.replace('-s.jpg', '.jpg');
    img.alt = name;
    view.querySelector('b').textContent = name;
    view.querySelector('p span').textContent = (now + 1) + ' / ' + items.length;
  }
  items.forEach(function (b, n) {
    b.addEventListener('click', function () { show(n); view.showModal(); document.documentElement.style.overflow = 'hidden'; });
  });
  view.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
  view.querySelector('.cv-x').addEventListener('click', function () { view.close(); });
  view.querySelector('.cv-prev').addEventListener('click', function () { show(now - 1); });
  view.querySelector('.cv-next').addEventListener('click', function () { show(now + 1); });
  view.addEventListener('click', function (e) { if (e.target === view) view.close(); });
  view.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(now - 1);
    if (e.key === 'ArrowRight') show(now + 1);
  });
  view.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  view.addEventListener('touchend', function (e) {
    var d = e.changedTouches[0].clientX - startX;
    if (Math.abs(d) > 50) show(now + (d < 0 ? 1 : -1));
  });
})();
