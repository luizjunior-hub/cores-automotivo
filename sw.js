// Guarda o app no celular para funcionar sem internet na obra.
// Com internet o app sempre pega a versão mais nova; a cópia guardada só é usada sem sinal.
const VERSAO = 'cores-auto-v2';
const ARQUIVOS = [
  './', './index.html', './app.js', './cores.js', './catalise.js', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Com internet: busca a versão nova e guarda. Sem internet: usa a cópia guardada.
  e.respondWith(
    fetch(e.request)
      .then(r => { const c = r.clone(); caches.open(VERSAO).then(cc => cc.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
  );
});
