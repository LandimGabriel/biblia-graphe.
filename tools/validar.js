// Bíblia Graphé — confere os dados de estudo antes de enviar.
// Uso: node tools/validar.js   (deve terminar com "problemas: 0")
const path = require('path'); const fs = require('fs');
const R = path.resolve(__dirname, '..');
global.window = {}; global.document = { addEventListener() {} };
global.localStorage = { getItem() { return null; }, setItem() {} }; global.indexedDB = undefined;
global.history = { pushState() {} }; global.addEventListener = () => {}; window.addEventListener = () => {};
require(R + '/data/books.js'); require(R + '/data/geo.js'); require(R + '/data/plans.js');
fs.readdirSync(R + '/data').filter((f) => /^notes-.*\.js$/.test(f)).forEach((f) => require(R + '/data/' + f));
if (fs.existsSync(R + '/data/temas.js')) require(R + '/data/temas.js');
if (fs.existsSync(R + '/data/gravuras.js')) require(R + '/data/gravuras.js');
require(R + '/js/core.js'); const G = window.G;
const TEMAS = (window.TEMAS && window.TEMAS.temas) || {};
const places = new Set(((window.GEO && window.GEO.places) || []).map((p) => p.id));
const AUTORES = new Set(['Agostinho', 'Martinho Lutero', 'João Calvino', 'John Knox', 'Thomas Watson', 'John Owen', 'Richard Baxter', 'John Bunyan', 'Matthew Henry', 'Jonathan Edwards', 'George Whitefield', 'John Wesley', 'John Gill', 'Andrew Fuller', 'Charles Hodge', 'Charles Spurgeon', 'J. C. Ryle', "Robert Murray M'Cheyne", 'D. L. Moody', 'Abraham Kuyper', 'B. B. Warfield', 'E. M. Bounds', 'J. Gresham Machen', 'A. W. Pink']);
let bad = 0, total = 0, words = 0; const porLivro = {};
const fail = (...a) => { console.log(...a); bad++; };
for (const b in G.NOTES) {
  const seen = new Set();
  for (const n of G.NOTES[b]) {
    total++; porLivro[G.BOOKS[b].name] = (porLivro[G.BOOKS[b].name] || 0) + 1;
    const where = G.BOOKS[b].abbr + ' ' + n.r;
    if (n._c === undefined) { fail('referência inválida em r:', where); continue; }
    if (seen.has(n.r)) fail('nota repetida:', where); seen.add(n.r);
    if (n._c > G.BOOKS[b].ch) fail('capítulo fora do livro:', where);
    if (!n.t || !n.e) fail('falta t ou e:', where);
    if (n.x) { const parts = n.x.split(';').map((s) => s.trim()).filter(Boolean); const refs = G.parseRefs(n.x); if (refs.length !== parts.length) fail('x com referência que o app não entende:', where, '|', n.x); }
    (n.w || []).forEach((w) => { if (!Array.isArray(w) || w.length !== 5) fail('w precisa de 5 campos:', where, JSON.stringify(w).slice(0, 80)); });
    (n.v || []).forEach((v) => { if (!Array.isArray(v) || v.length !== 2) fail('v precisa de [rótulo, texto]:', where); });
    if (n.q !== undefined) {
      if (!Array.isArray(n.q) || n.q.length !== 3 || !n.q.every((x) => typeof x === 'string' && x.trim())) fail('q precisa de [autor, citação, fonte]:', where);
      else { if (!AUTORES.has(n.q[0])) fail('q com autor fora da lista de domínio público:', where, n.q[0]); if (n.q[1].split(/\s+/).length > 45) fail('q com citação longa demais (máx. 40 palavras):', where); }
    }
    (n.m || []).forEach((id) => { if (!places.has(id)) fail('m com lugar que não existe em data/geo.js:', where, id); });
    (n.tm || []).forEach((id) => { if (!TEMAS[id]) fail('tm com tema que não existe em data/temas.js:', where, id); });
    words += [n.e, n.h, n.s, n.tx, n.cf].concat((n.v || []).map((v) => v[1])).filter(Boolean).join(' ').split(/\s+/).length;
  }
}
(window.GRAVURAS || []).forEach((g) => {
  if (!g.arquivo || !fs.existsSync(R + '/' + g.arquivo)) fail('gravura sem arquivo:', g.arquivo);
  else if (fs.statSync(R + '/' + g.arquivo).size > 350 * 1024) fail('gravura acima de 350 KB:', g.arquivo);
  if (g.ref !== 'intro' && !G.parseRefs(g.ref).length) fail('gravura com ref inválida:', g.ref);
});
if (fs.existsSync(R + '/data/fotos.js')) require(R + '/data/fotos.js');
(window.FOTOS || []).forEach((f) => {
  if (!f.arquivo || !fs.existsSync(R + '/' + f.arquivo)) fail('foto sem arquivo:', f.arquivo);
  else if (fs.statSync(R + '/' + f.arquivo).size > 250 * 1024) fail('foto acima de 250 KB:', f.arquivo);
  if (!places.has(f.lugar)) fail('foto com lugar que não existe em data/geo.js:', f.lugar);
  if (!f.licenca || /\bNC\b|\bND\b|n[ãa]o comercial/i.test(f.licenca)) fail('foto sem licença aceita:', f.arquivo, f.licenca);
  if (!/dom[ií]nio p[uú]blico|CC0/i.test(f.licenca || '') && !f.autor) fail('foto com licença CC precisa do autor:', f.arquivo);
});
console.log(Object.entries(porLivro).map(([k, v]) => k + ' ' + v).join(' · '));
console.log('notas:', total, '· palavras aprox.:', words, '· problemas:', bad);
process.exit(bad ? 1 : 0);
