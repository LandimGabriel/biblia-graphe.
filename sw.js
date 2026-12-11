/* Bíblia Graphé — service worker: app offline e notificações */
const VERSION = 'graphe-v1.5.1';
const SHELL = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/core.js', 'js/reader.js', 'js/maps.js', 'js/tools.js', 'js/cloud.js', 'js/home.js', 'js/words.js', 'js/leitura.js', 'js/selecao.js', 'js/imagem.js', 'js/sync.js', 'js/amigos.js', 'js/estudos.js', 'js/tutorial.js',
  'data/config.js', 'data/brand.js', 'data/books.js', 'data/geo.js', 'data/plans.js', 'data/votd.js', 'data/palavras.js', 'data/gravuras.js', 'data/fotos.js', 'data/tradicoes.js', 'data/temas.js', 'data/fundos.js',
  'data/notes-genesis.js', 'data/notes-salmos.js', 'data/notes-mateus.js', 'data/notes-marcos.js', 'data/notes-lucas.js', 'data/notes-joao.js', 'data/notes-atos.js', 'data/notes-romanos.js',
  'data/notes-1corintios.js', 'data/notes-2corintios.js', 'data/notes-galatas.js', 'data/notes-efesios.js', 'data/notes-filipenses.js', 'data/notes-colossenses.js', 'data/notes-hebreus.js', 'data/notes-tiago.js', 'data/notes-apocalipse.js',
  'data/notes-exodo.js', 'data/notes-levitico.js', 'data/notes-numeros.js', 'data/notes-deuteronomio.js', 'data/notes-josue.js', 'data/notes-juizes.js', 'data/notes-1samuel.js', 'data/notes-jo-livro.js', 'data/notes-isaias.js', 'data/notes-daniel.js', 'data/notes-jonas.js', 'data/notes-1tessalonicenses.js', 'data/notes-1timoteo.js', 'data/notes-2timoteo.js', 'data/notes-1pedro.js', 'data/notes-2pedro.js', 'data/notes-1joao.js', 'data/notes-judas.js', 'data/notes-2tessalonicenses.js', 'data/notes-tito.js', 'data/notes-filemom.js', 'data/notes-2joao.js', 'data/notes-3joao.js',
  'fonts/bitter.woff', 'fonts/bitter-italic.woff', 'fonts/inter-400.woff', 'fonts/inter-600.woff', 'fonts/cardo.woff',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png', 'icons/badge-96.png'
];
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter((k) => k !== VERSION);
    await Promise.all(old.map((k) => caches.delete(k)));
    await self.clients.claim();
    /* versão nova: recarrega as janelas abertas para que tudo venha da mesma versão (sem precisar fechar e abrir o app) */
    if (old.length) (await self.clients.matchAll({ type: 'window' })).forEach((c) => { try { c.navigate(c.url); } catch (err) {} });
  })());
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.url === LIB) { /* biblioteca do login: guarda depois do primeiro uso */
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); } return r; })));
    return;
  }
  if (url.origin !== location.origin) return; /* textos bíblicos e Supabase seguem direto */
  if (req.mode === 'navigate') {
    /* a página vem do mesmo pacote que os scripts; a versão nova chega pela atualização do service worker */
    e.respondWith(caches.match('index.html').then((hit) => hit || fetch(req).then((r) => { const cp = r.clone(); caches.open(VERSION).then((c) => c.put('index.html', cp)); return r; })));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok) { const cp = r.clone(); caches.open(VERSION).then((c) => c.put(req, cp)); }
    return r;
  })));
});

/* notificação diária (enviada pela função send-daily do Supabase) */
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Bíblia Graphé';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || 'Seu versículo do dia está pronto.',
    icon: 'icons/icon-192.png', badge: 'icons/badge-96.png',
    tag: d.tag || 'graphe-diario', renotify: !!(d.tag && /^(chat|pedido)-/.test(d.tag)),
    data: { url: d.url || './' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.postMessage({ type: 'open-url', url: target }); return c.focus(); }
    }
    return self.clients.openWindow(target);
  }));
});
