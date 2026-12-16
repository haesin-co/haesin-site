// 홍보센터 글 읽기: content/<게시판>/*.md (관리자 화면에서 저장한 파일) → 목록·상세 페이지용 데이터
import fs from 'node:fs';
import path from 'node:path';

export const BOARDS = {
  notice: { label: '공지사항', anchor: 'news.html#notice' },
  press: { label: '회사 소식', anchor: 'news.html#press' },
  awards: { label: '수상·협약', anchor: 'news.html#awards' },
};

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// 관리자 화면이 쓰는 머리말(YAML) 중 이 사이트에서 쓰는 형태만 읽음: key: 값 / "따옴표" / '따옴표' / 여러 줄(| >)
function parseFront(src) {
  const out = {};
  const lines = src.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    const [, key, rawVal] = m;
    let v = rawVal.trim();
    if (/^[|>][+-]?$/.test(v)) {
      const fold = v[0] === '>';
      const buf = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1] === '')) buf.push(lines[++i].replace(/^\s{2}/, ''));
      v = fold ? buf.join(' ').replace(/\s+/g, ' ').trim() : buf.join('\n').trim();
    } else if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
      try { v = JSON.parse(v); } catch { v = v.slice(1, -1); }
    } else if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) {
      v = v.slice(1, -1).replace(/''/g, "'");
    }
    out[key] = v;
  }
  return out;
}

// 본문 마크다운 → HTML (관리자 화면의 서식 버튼이 만드는 범위: 제목, 굵게, 기울임, 링크, 이미지, 목록, 인용, 구분선)
function inline(s) {
  let t = esc(s);
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, alt, src) => `<img src="${src}" alt="${alt}" loading="lazy">`);
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, txt, href) => {
    const ext = /^https?:\/\//.test(href);
    return `<a href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${txt}</a>`;
  });
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/ {2,}\n|\\\n/g, '<br>\n');
  return t;
}

export function markdown(md = '') {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let para = [], list = null;
  const flushP = () => { if (para.length) { html.push(`<p>${inline(para.join('\n'))}</p>`); para = []; } };
  const flushL = () => { if (list) { html.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`); list = null; } };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;
    if (!line.trim()) { flushP(); flushL(); continue; }
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) { flushP(); flushL(); const lv = Math.min(4, m[1].length + 1); html.push(`<h${lv}>${inline(m[2])}</h${lv}>`); continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(line)) { flushP(); flushL(); html.push('<hr>'); continue; }
    if ((m = line.match(/^>\s?(.*)$/))) {
      flushP(); flushL();
      const q = [m[1]];
      while (i + 1 < lines.length && /^>/.test(lines[i + 1])) q.push(lines[++i].replace(/^>\s?/, ''));
      html.push(`<blockquote>${markdown(q.join('\n'))}</blockquote>`);
      continue;
    }
    if ((m = line.match(/^\s*([-*+]|\d+[.)])\s+(.*)$/))) {
      flushP();
      const tag = /\d/.test(m[1]) ? 'ol' : 'ul';
      if (!list || list.tag !== tag) { flushL(); list = { tag, items: [] }; }
      list.items.push(m[2]);
      continue;
    }
    if (list && /^\s{2,}\S/.test(line)) { list.items[list.items.length - 1] += ' ' + line.trim(); continue; }
    flushL();
    para.push(line);
  }
  flushP(); flushL();
  return html.join('\n');
}

export function loadPosts(siteDir) {
  const posts = {};
  for (const board of Object.keys(BOARDS)) {
    const dir = path.join(siteDir, 'content', board);
    const list = [];
    if (fs.existsSync(dir)) {
      for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.md'))) {
        const raw = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^﻿/, '');
        const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
        if (!m) { console.warn('머리말이 없어 건너뜀:', board, f); continue; }
        const fm = parseFront(m[1]);
        if (!fm.title) { console.warn('제목이 없어 건너뜀:', board, f); continue; }
        if (String(fm.draft) === 'true') continue;
        const slug = f.replace(/\.md$/, '').replace(/[^\w-]/g, '-');
        const date = String(fm.date || '').slice(0, 10);
        const body = m[2].trim();
        list.push({
          board, slug, title: fm.title, date, tag: fm.tag || '', summary: fm.summary || '', thumbnail: fm.thumbnail || '',
          body, html: body ? markdown(body) : '', url: body ? `news-${board}-${slug}.html` : '',
        });
      }
    }
    list.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.slug.localeCompare(a.slug));
    posts[board] = list;
  }
  return posts;
}

// 날짜 표시: 2026-12-07 → 2026.12 (일까지 보이려면 slice(0, 10)으로)
export const showDate = (d) => (d || '').slice(0, 7).replace(/-/g, '.');
