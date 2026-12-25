const V='sj-1798161793';
const CORE=["./", "app.css", "app.js", "apple-touch-icon.png", "data-en-modules.js", "data-en-qa.js", "data-en-toolkit.js", "data-extra.js", "data-hi-modules.js", "data-kn-modules.js", "data-kn-qa.js", "data-tr.js", "fonts.css", "fonts/noto-sans-bengali-bengali-400-normal.woff2", "fonts/noto-sans-bengali-bengali-700-normal.woff2", "fonts/noto-sans-devanagari-devanagari-400-normal.woff2", "fonts/noto-sans-devanagari-devanagari-700-normal.woff2", "fonts/noto-sans-kannada-kannada-400-normal.woff2", "fonts/noto-sans-kannada-kannada-700-normal.woff2", "fonts/noto-sans-latin-400-normal.woff2", "fonts/noto-sans-latin-700-normal.woff2", "fonts/noto-sans-latin-ext-400-normal.woff2", "fonts/noto-sans-latin-ext-700-normal.woff2", "fonts/noto-sans-tamil-tamil-400-normal.woff2", "fonts/noto-sans-tamil-tamil-700-normal.woff2", "fonts/noto-sans-telugu-telugu-400-normal.woff2", "fonts/noto-sans-telugu-telugu-700-normal.woff2", "fonts/noto-serif-latin-400-italic.woff2", "fonts/noto-serif-latin-400-normal.woff2", "fonts/noto-serif-latin-700-italic.woff2", "fonts/noto-serif-latin-700-normal.woff2", "fonts/noto-serif-latin-ext-400-italic.woff2", "fonts/noto-serif-latin-ext-400-normal.woff2", "fonts/noto-serif-latin-ext-700-italic.woff2", "fonts/noto-serif-latin-ext-700-normal.woff2", "icon-192.png", "index.html", "manifest.webmanifest", "media.js", "prabhupada.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='sj-media').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET') return;
  if(u.origin!==location.origin) return; // audio/video stream from GitHub directly
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
    if(res.ok&&/\/(photos|files)\//.test(u.pathname)){const c=res.clone();caches.open('sj-media').then(x=>x.put(e.request,c));}
    return res;}).catch(()=>caches.match('index.html'))));
});
