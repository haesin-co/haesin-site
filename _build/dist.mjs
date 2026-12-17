// Cloudflare Pages용: 공개할 파일만 dist 폴더에 모읍니다 (원본·안내 파일 제외)
import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.cwd(), OUT = path.join(ROOT, 'dist');
const SKIP = new Set(['_build', 'content', 'functions', 'dist', 'node_modules', 'README.txt', 'netlify.toml', '.git', '.github', '.gitignore']);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
for (const name of fs.readdirSync(ROOT)) {
  if (SKIP.has(name) || name.startsWith('.')) continue;
  fs.cpSync(path.join(ROOT, name), path.join(OUT, name), { recursive: true });
}
// 관리자 화면은 검색엔진에 노출하지 않음
fs.writeFileSync(path.join(OUT, '_headers'), '/admin/*\n  X-Robots-Tag: noindex, nofollow\n');
console.log('dist ready:', fs.readdirSync(OUT).length, 'items');
