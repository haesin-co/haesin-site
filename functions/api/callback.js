// 관리자 로그인 2단계: GitHub에서 돌아오면 토큰을 받아 관리자 화면(Decap CMS)에 전달
// GitHub OAuth App '해신 홈페이지 관리자 (Cloudflare)'의 Client ID (공개값). 비밀키는 Cloudflare 설정의 GITHUB_CLIENT_SECRET에만 둠
const CLIENT_ID = 'Ov23liAdfLCJLWIFtOqC';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)oauth_state=([^;]+)/);
  let status = 'error', content = { error: '로그인 확인에 실패했습니다. 다시 시도해 주세요.' };
  if (code && state && cookie && cookie[1] === state) {
    const r = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'User-Agent': 'haesin-site-admin' },
      body: JSON.stringify({ client_id: (env.GITHUB_CLIENT_ID || CLIENT_ID), client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${url.origin}/api/callback` }),
    });
    const data = await r.json();
    if (data.access_token) { status = 'success'; content = { token: data.access_token, provider: 'github' }; }
    else content = { error: data.error_description || data.error || '토큰 발급 실패' };
  }
  const msg = JSON.stringify(`authorization:github:${status}:${JSON.stringify(content)}`);
  const origin = JSON.stringify(url.origin);
  const html = `<!doctype html><meta charset="utf-8"><title>로그인 중…</title><p>로그인 중입니다…</p><script>
(function () {
  if (!window.opener) { document.body.textContent = '이 창을 닫고 관리자 화면에서 다시 로그인해 주세요.'; return; }
  function receive(e) {
    if (e.origin !== ${origin}) return;          // 같은 사이트의 관리자 화면에만 전달
    window.opener.postMessage(${msg}, e.origin);
    window.removeEventListener('message', receive);
  }
  window.addEventListener('message', receive);
  window.opener.postMessage('authorizing:github', ${origin});
})();
</script>`;
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Set-Cookie': 'oauth_state=; Path=/api; Max-Age=0', 'Cache-Control': 'no-store' },
  });
}
