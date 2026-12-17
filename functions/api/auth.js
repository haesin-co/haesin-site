// 관리자 로그인 1단계: GitHub 로그인 화면으로 보냄 (Cloudflare Pages Functions)
// GitHub OAuth App '해신 홈페이지 관리자 (Cloudflare)'의 Client ID (공개값). 비밀키는 Cloudflare 설정의 GITHUB_CLIENT_SECRET에만 둠
const CLIENT_ID = 'Ov23liAdfLCJLWIFtOqC';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const state = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', (env.GITHUB_CLIENT_ID || CLIENT_ID));
  gh.searchParams.set('redirect_uri', `${url.origin}/api/callback`);
  gh.searchParams.set('scope', 'repo,user');
  gh.searchParams.set('state', state);
  return new Response(null, {
    status: 302,
    headers: {
      Location: gh.toString(),
      'Set-Cookie': `oauth_state=${state}; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
}
