import {handle} from '../server/cloud/worker/index.mjs';
const secure = (response) => {
 const headers = new Headers(response.headers);
 headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
 return new Response(response.body, {status:response.status,statusText:response.statusText,headers});
};
export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname === '/health' || url.pathname.startsWith('/api/emoji/')) {
   const origin = request.headers.get('Origin');
   if (origin && origin !== url.origin) return secure(new Response('Forbidden',{status:403}));
   return secure(await handle(request,env));
  }
  if (url.pathname === '/robots.txt') return secure(new Response('User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}}));
  return secure(await env.ASSETS.fetch(request));
 }
};
