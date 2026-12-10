/* Bíblia Graphé — núcleo: utilidades, armazenamento, textos bíblicos, referências */
'use strict';
/* esconde o painel flutuante do Netlify (páginas de pré-visualização) */
(function () {
  const kill = () => document.querySelectorAll('iframe[src*="netlify.com"]').forEach((f) => { const p = f.parentElement; f.remove(); if (p && p !== document.body && !p.children.length) p.remove(); });
  try { new MutationObserver(kill).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  document.addEventListener('DOMContentLoaded', kill);
})();
const G = (window.G = window.G || {});

/* ---------- utilidades ---------- */
G.$ = (s, r = document) => r.querySelector(s);
G.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
G.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
G.stripDia = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
G.norm = (s) => G.stripDia(s).toLowerCase();
G.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
G.todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
G.daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);

/* texto simples com ênfase: *itálico*, **negrito**, parágrafos com linha em branco */
G.rich = (s) => {
  if (!s) return '';
  return String(s).split(/\n\s*\n/).map((p) => '<p>' + G.esc(p)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>') + '</p>').join('');
};

G.inline = (s) => G.esc(s || '').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');

/* ---------- armazenamento leve (dados do usuário) ---------- */
G.store = {
  get(k, d) { try { const v = localStorage.getItem('graphe:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('graphe:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};

/* ---------- IndexedDB (textos grandes) ---------- */
G.idb = (() => {
  let dbp = null;
  const open = () => {
    if (!dbp) {
      dbp = new Promise((res, rej) => {
        try {
          const r = indexedDB.open('graphe', 1);
          r.onupgradeneeded = () => r.result.createObjectStore('kv');
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        } catch (e) { rej(e); }
      });
    }
    return dbp;
  };
  const tx = (mode, fn) => open().then((db) => new Promise((res, rej) => {
    const t = db.transaction('kv', mode); const st = t.objectStore('kv'); const q = fn(st);
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  }));
  return {
    get: (k) => tx('readonly', (s) => s.get(k)).catch(() => undefined),
    set: (k, v) => tx('readwrite', (s) => s.put(v, k)).catch(() => undefined),
    del: (k) => tx('readwrite', (s) => s.delete(k)).catch(() => undefined),
  };
})();

/* ---------- livros e referências ---------- */
G.BOOKS = window.BOOKS || [];
G.bookIndex = {}; G.bookExact = {};
(function buildIndex() {
  const add = (k, i) => {
    const e = String(k).toLowerCase().replace(/[\s.]/g, ''); if (e && !(e in G.bookExact)) G.bookExact[e] = i;
    const n = G.norm(k).replace(/[\s.]/g, ''); if (n && !(n in G.bookIndex)) G.bookIndex[n] = i;
  };
  G.BOOKS.forEach((b, i) => { add(b.abbr, i); add(b.name, i); (b.alt || []).forEach((a) => add(a, i)); });
  G.BOOKS.forEach((b, i) => add(b.osis, i));
  const jo = G.BOOKS.findIndex((b) => b.id === 'jo'); if (jo >= 0) G.bookIndex.jo = jo; /* "Jo" = João; "Jó" exato = Jó */
})();
G.findBook = (s) => {
  const e = String(s).toLowerCase().replace(/[\s.]/g, ''); if (e in G.bookExact) return G.bookExact[e];
  const n = G.norm(s).replace(/[\s.]/g, ''); return n in G.bookIndex ? G.bookIndex[n] : -1;
};
G.refLabel = (b, c, v, v2) => {
  const B = G.BOOKS[b]; if (!B) return '';
  let s = B.abbr + ' ' + (B.ch === 1 && v ? '' : c); if (v) s += (B.ch === 1 ? '' : '.') + v; if (v2 && v2 !== v) s += '-' + v2; return s;
};
G.refLong = (b, c, v, v2) => {
  const B = G.BOOKS[b]; if (!B) return '';
  let s = B.name + ' ' + c; if (v) s += '.' + v; if (v2 && v2 !== v) s += '-' + v2; return s;
};
/* "Jo 1.1-3; Hb 11.3; 5.1; Sl 110" -> [{b,c,v,v2,c2,label}] */
G.parseRefs = (str) => {
  const out = []; let lastB = -1;
  String(str || '').split(/;/).forEach((part) => {
    const p = part.trim(); if (!p) return;
    const m = p.match(/^((?:[1-3]\s?)?[A-Za-zÀ-ÿ]+)?\s*(\d+)(?:[.:](\d+))?(?:\s*[-–]\s*(\d+)(?:[.:](\d+))?)?/);
    if (!m) return;
    let b = m[1] ? G.findBook(m[1]) : lastB;
    if (b < 0) return; lastB = b;
    let c = +m[2]; let v = m[3] ? +m[3] : 0; let v2 = 0, c2 = c;
    if (m[4]) { if (m[5]) { c2 = +m[4]; v2 = +m[5]; } else if (v) { v2 = +m[4]; } else { c2 = +m[4]; } }
    if (G.BOOKS[b] && G.BOOKS[b].ch === 1 && !m[3]) { v = c; v2 = m[4] && !m[5] ? +m[4] : 0; c = 1; c2 = 1; } /* Jd 24, Ob 10-15 */
    if (!G.BOOKS[b] || c < 1 || c > G.BOOKS[b].ch) return;
    out.push({ b, c, v, v2, c2, label: m[1] ? p : G.BOOKS[b].abbr + ' ' + p });
  });
  return out;
};

/* ---------- traduções ---------- */
G.TR = {
  livre: {
    id: 'livre', short: 'BL', name: 'Bíblia Livre',
    full: 'Bíblia Livre (Almeida 1819, revisão 2018)',
    desc: 'Português atual, baseada na Almeida. Recomendada.',
    credit: 'Bíblia Livre (Almeida 1819, rev. 2018), licença Creative Commons BY (fonte: midvash/bible-data).',
    est: 3936656, type: 'json',
    urls: [
      'https://cdn.jsdelivr.net/gh/midvash/bible-data@main/versions/pt/almeida-livre/almeida-livre.json',
      'https://raw.githubusercontent.com/midvash/bible-data/main/versions/pt/almeida-livre/almeida-livre.json',
    ],
  },
  bpm: {
    id: 'bpm', short: 'BPM', name: 'Bíblia Portuguesa Mundial',
    full: 'Bíblia Portuguesa Mundial (domínio público)',
    desc: 'Tradução moderna e fiel ao original, em estilo formal.',
    credit: 'Bíblia Portuguesa Mundial, domínio público (fonte: eBible.org via projeto open-bibles).',
    est: 7421724, type: 'usfx',
    urls: [
      'https://raw.githubusercontent.com/seven1m/open-bibles/3c3298f0e12b14f279c3080851e07745d8403d0a/por-bpm.usfx.xml',
      'https://raw.githubusercontent.com/seven1m/open-bibles/master/por-bpm.usfx.xml',
    ],
  },
  almeida: {
    id: 'almeida', short: 'ALM', name: 'Almeida 1911',
    full: 'Almeida Revista e Corrigida (1911), com ortografia atualizada',
    desc: 'A Almeida clássica, com a grafia atualizada para hoje.',
    credit: 'Texto: João Ferreira de Almeida, Revista e Corrigida, edição de 1911, domínio público, com ortografia atualizada pela Bíblia Graphé (fonte: projeto open-bibles).',
    est: 7120909, type: 'usfx', ver: 'v3', orto: 'data/orto1911.json',
    urls: [
      'https://raw.githubusercontent.com/seven1m/open-bibles/3c3298f0e12b14f279c3080851e07745d8403d0a/por-arc1911.usfx.xml',
      'https://raw.githubusercontent.com/seven1m/open-bibles/master/por-arc1911.usfx.xml',
    ],
  },
  bdl: {
    id: 'bdl', short: 'BDL', name: 'Bíblia Desbloqueada Literal',
    full: 'Bíblia Desbloqueada Literal (Wycliffe Associates)',
    desc: 'Bem literal, em português moderno. Boa para estudo.',
    credit: 'Bíblia Desbloqueada Literal, Wycliffe Associates, licença CC BY-SA 4.0 (fonte: Door43 via projeto open-bibles).',
    est: 5431187, type: 'usfx',
    urls: [
      'https://raw.githubusercontent.com/seven1m/open-bibles/3c3298f0e12b14f279c3080851e07745d8403d0a/por-bdl.usfx.xml',
      'https://raw.githubusercontent.com/seven1m/open-bibles/master/por-bdl.usfx.xml',
    ],
  },
  nbv: {
    id: 'nbv', short: 'NBV', name: 'Nova Bíblia Viva',
    full: 'Biblica® Open Nova Bíblia Viva (2007)',
    desc: 'Linguagem bem simples, para leitura corrida e iniciantes.',
    credit: 'Biblica® Open Nova Bíblia Viva™, © 2007, 2010 Biblica, Inc., licença CC BY-SA 4.0 (fonte: open.bible via projeto open-bibles).',
    est: 6304737, type: 'usfx',
    urls: [
      'https://raw.githubusercontent.com/seven1m/open-bibles/3c3298f0e12b14f279c3080851e07745d8403d0a/por-onbv.usfx.xml',
      'https://raw.githubusercontent.com/seven1m/open-bibles/master/por-onbv.usfx.xml',
    ],
  },
  /* ---------- outros idiomas (1.5): domínio público ---------- */
  kjv: {
    id: 'kjv', short: 'KJV', name: 'King James Version', lang: 'en',
    full: 'King James Version (1611/1769), domínio público',
    desc: 'A clássica Bíblia inglesa da Reforma.',
    credit: 'King James Version (1769), domínio público (fonte: midvash/bible-data).',
    est: 6749364, type: 'json',
    urls: [
      'https://cdn.jsdelivr.net/gh/midvash/bible-data@9586bd8228a747962df1ee8692730422fb7eb2ec/versions/en/kjv/kjv.json',
      'https://raw.githubusercontent.com/midvash/bible-data/9586bd8228a747962df1ee8692730422fb7eb2ec/versions/en/kjv/kjv.json',
    ],
  },
  web: {
    id: 'web', short: 'WEB', name: 'World English Bible', lang: 'en',
    full: 'World English Bible, domínio público',
    desc: 'Inglês moderno, tradução fiel e fácil de ler.',
    credit: 'World English Bible, domínio público (fonte: eBible.org via midvash/bible-data).',
    est: 6649063, type: 'json',
    urls: [
      'https://cdn.jsdelivr.net/gh/midvash/bible-data@9586bd8228a747962df1ee8692730422fb7eb2ec/versions/en/web/web.json',
      'https://raw.githubusercontent.com/midvash/bible-data/9586bd8228a747962df1ee8692730422fb7eb2ec/versions/en/web/web.json',
    ],
  },
  rv1909: {
    id: 'rv1909', short: 'RV1909', name: 'Reina-Valera 1909', lang: 'es',
    full: 'Reina-Valera 1909, domínio público',
    desc: 'A Reina-Valera clássica, em espanhol.',
    credit: 'Reina-Valera 1909, domínio público (fonte: eBible.org via projeto open-bibles).',
    est: 11293720, type: 'usfx', fix: 'caps',
    urls: [
      'https://raw.githubusercontent.com/seven1m/open-bibles/3c3298f0e12b14f279c3080851e07745d8403d0a/spa-rv1909.usfx.xml',
      'https://cdn.jsdelivr.net/gh/seven1m/open-bibles@3c3298f0e12b14f279c3080851e07745d8403d0a/spa-rv1909.usfx.xml',
    ],
  },
  lsg: {
    id: 'lsg', short: 'LSG', name: 'Louis Segond 1910', lang: 'fr',
    full: 'Louis Segond 1910, domínio público',
    desc: 'A tradução francesa protestante mais conhecida.',
    credit: 'Louis Segond (1910), domínio público (fonte: midvash/bible-data).',
    est: 6868218, type: 'json', fix: 'apos',
    urls: [
      'https://cdn.jsdelivr.net/gh/midvash/bible-data@9586bd8228a747962df1ee8692730422fb7eb2ec/versions/fr/lsg/lsg.json',
      'https://raw.githubusercontent.com/midvash/bible-data/9586bd8228a747962df1ee8692730422fb7eb2ec/versions/fr/lsg/lsg.json',
    ],
  },
};
/* idiomas das traduções (a interface e os estudos continuam em português) */
G.LANGS = [['pt', 'Português'], ['en', 'English · Inglês'], ['es', 'Español · Espanhol'], ['fr', 'Français · Francês']];
G.trLang = (id) => (G.TR[id] && G.TR[id].lang) || 'pt';
G.trByLang = () => G.LANGS.map(([l, nome]) => [l, nome, Object.values(G.TR).filter((t) => (t.lang || 'pt') === l)]).filter((x) => x[2].length);
/* tradução que acompanha a principal no modo paralelo */
G.other = (tr) => { const p = G.settings && G.settings.tr2; return p && p !== tr && G.TR[p] ? p : (tr === 'livre' ? 'almeida' : 'livre'); };
G.bibleKey = (id) => 'bible:' + ((G.TR[id] && G.TR[id].ver) || 'v1') + ':' + id;

G.bibles = {};

G.fetchText = async (urls, est, onProgress) => {
  let lastErr = null;
  for (const url of urls) {
    try {
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      if (!r.body || !r.body.getReader) { const t = await r.text(); onProgress && onProgress(1); return t; }
      const reader = r.body.getReader(); const chunks = []; let got = 0;
      for (;;) {
        const { done, value } = await reader.read(); if (done) break;
        chunks.push(value); got += value.length;
        onProgress && onProgress(Math.min(got / est, 0.99));
      }
      const all = new Uint8Array(got); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
      onProgress && onProgress(1);
      return new TextDecoder('utf-8').decode(all);
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Falha no download');
};

const USFX_CODES = ['GEN','EXO','LEV','NUM','DEU','JOS','JDG','RUT','1SA','2SA','1KI','2KI','1CH','2CH','EZR','NEH','EST','JOB','PSA','PRO','ECC','SNG','ISA','JER','LAM','EZK','DAN','HOS','JOL','AMO','OBA','JON','MIC','NAM','HAB','ZEP','HAG','ZEC','MAL','MAT','MRK','LUK','JHN','ACT','ROM','1CO','2CO','GAL','EPH','PHP','COL','1TH','2TH','1TI','2TI','TIT','PHM','HEB','JAS','1PE','2PE','1JN','2JN','3JN','JUD','REV'];
const USFX_ALT = { EZE: 'EZK', JOE: 'JOL', NAH: 'NAM', SOL: 'SNG', SON: 'SNG', JOH: 'JHN', MAR: 'MRK', PHI: 'PHP', JAM: 'JAS', PSM: 'PSA', PRV: 'PRO', ECL: 'ECC', ESG: 'EST' };
const decodeEnt = (s) => s.replace(/&(#x?[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (m, e) => {
  const k = e.toLowerCase();
  if (k === 'amp') return '&'; if (k === 'lt') return '<'; if (k === 'gt') return '>'; if (k === 'quot') return '"'; if (k === 'apos') return "'";
  if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
  return m;
});

const USFX_EXTRA = /^(TOB|JDT|ESG|WIS|SIR|BAR|LJE|S3Y|SUS|BEL|1MA|2MA|3MA|4MA|1ES|2ES|MAN|PS2|DAG|EZA|5EZ|6EZ|PSS|ODA|LAO|JUB|ENO|1MQ|2MQ|3MQ|REP|4BA|FRT|BAK|OTH|INT|CNC|GLO|TDX|NDX|XX[A-G])$/;
G.parseUSFX = (xml) => {
  const books = Array.from({ length: 66 }, () => []);
  xml = xml
    .replace(/<f\b[^>]*>[\s\S]*?<\/f>/g, ' ')
    .replace(/<x\b[^>]*>[\s\S]*?<\/x>/g, ' ')
    .replace(/<h>[\s\S]*?<\/h>/g, ' ')
    .replace(/<toc\b[^>]*>[\s\S]*?<\/toc>/g, ' ')
    .replace(/<(s|d|rem|ide|id|cl)\b[^>]*\/>/g, ' ')
    .replace(/<(s|d|rem|ide|id|cl)(\s[^>]*)?>[\s\S]*?<\/\1>/g, ' ');
  const re = /<book\s+id="([^"]+)"[^>]*>|<c\s+id="([^"]+)"[^>]*\/?>|<v\s+id="([^"]+)"[^>]*\/?>|<ve\s*\/>|<\/book>|<[^>]+>|([^<]+)/g;
  let m, bi = -1, order = -1, c = 0, v = 0, inV = false;
  while ((m = re.exec(xml))) {
    if (m[1] !== undefined) {
      const code = m[1].toUpperCase(); const k = USFX_ALT[code] || code; c = 0; v = 0; inV = false;
      /* livros deuterocanônicos e extras (Tobias, Macabeus etc.) não entram */
      if (USFX_EXTRA.test(code)) { bi = -1; continue; }
      order++; const idx = USFX_CODES.indexOf(k); bi = idx >= 0 ? idx : (order < 66 ? order : -1);
    } else if (m[2] !== undefined) { c = parseInt(m[2], 10) || c; v = 0; inV = false; }
    else if (m[3] !== undefined) { v = parseInt(m[3], 10) || v; inV = bi >= 0 && c > 0; }
    else if (m[0] === '<ve/>' || /^<ve\s*\/>$/.test(m[0]) || m[0] === '</book>') { inV = false; }
    else if (m[4] !== undefined && inV) {
      const ch = (books[bi][c - 1] = books[bi][c - 1] || []);
      ch[v - 1] = (ch[v - 1] || '') + m[4];
    }
  }
  books.forEach((bk) => bk.forEach((ch, ci) => {
    if (!ch) { bk[ci] = []; return; }
    for (let i = 0; i < ch.length; i++) ch[i] = ch[i] ? decodeEnt(ch[i]).replace(/\s+/g, ' ').trim() : '';
  }));
  return books;
};

G.parseBibleJSON = (txt) => {
  const j = JSON.parse(txt); const books = Array.from({ length: 66 }, () => []);
  (j.books || []).forEach((bk, i) => {
    const bi = (bk.bookId || i + 1) - 1; if (bi < 0 || bi > 65) return;
    (bk.chapters || []).forEach((ch, ci) => {
      const cn = (ch.chapter || ci + 1) - 1; const arr = [];
      (ch.verses || []).forEach((vv, vi) => { const n = (vv.number || vv.verse || vi + 1) - 1; arr[n] = String(vv.text || '').replace(/\s+/g, ' ').trim(); });
      for (let k = 0; k < arr.length; k++) if (arr[k] == null) arr[k] = '';
      books[bi][cn] = arr;
    });
  });
  return books;
};

G.hasBible = async (id) => !!(G.bibles[id] || (await G.idb.get(G.bibleKey(id))));

G.loadBible = async (id, onProgress) => {
  if (G.bibles[id]) return G.bibles[id];
  let data = await G.idb.get(G.bibleKey(id));
  if (!data) {
    const t = G.TR[id];
    const txt = await G.fetchText(t.urls, t.est, onProgress);
    data = t.type === 'usfx' ? G.parseUSFX(txt) : G.parseBibleJSON(txt);
    if (t.fix === 'apos') data.forEach((bk) => bk.forEach((ch) => ch.forEach((v, i) => { ch[i] = v.replace(/''/g, '’'); })));
    /* letra capitular da edição impressa: "EN el principio" → "En el principio" (só a 1ª palavra do capítulo) */
    if (t.fix === 'caps') data.forEach((bk) => bk.forEach((ch) => { if (ch[0]) ch[0] = ch[0].replace(/(^|[^A-Za-zÀ-ÿ])([A-ZÁÉÍÓÚÑÜ])([A-ZÁÉÍÓÚÑÜ]+)(?![A-Za-zÀ-ÿ])/, (m, a, b, c) => a + b + c.toLowerCase()); }));
    const ok = data.filter((bk) => bk.length > 0).length;
    if (ok < 60) throw new Error('Texto incompleto (' + ok + ' livros)');
    if (t.orto) { /* ortografia atualizada (Almeida 1911) */
      const map = await (await fetch(t.orto)).json();
      const W = /[A-Za-zÀ-ÖØ-öø-ÿ]+(?:[’'][A-Za-zÀ-ÖØ-öø-ÿ]+)?/g;
      data.forEach((bk) => bk.forEach((ch) => ch.forEach((v, i) => { ch[i] = v.replace(W, (w) => map[w] || w).replace(/\b([Ee])is-que\b/g, '$1is que'); })));
    }
    await G.idb.set(G.bibleKey(id), data);
    if (t.ver) G.idb.del && G.idb.del('bible:v1:' + id);
  }
  G.bibles[id] = data;
  return data;
};

G.verseText = (tr, b, c, v) => {
  const bk = G.bibles[tr]; if (!bk || !bk[b] || !bk[b][c - 1]) return '';
  return bk[b][c - 1][v - 1] || '';
};
G.chapterLen = (tr, b, c) => { const bk = G.bibles[tr]; return bk && bk[b] && bk[b][c - 1] ? bk[b][c - 1].length : 0; };

/* ---------- referências cruzadas (OpenBible.info, CC BY) ---------- */
G.XREF_URLS = [
  'https://cdn.jsdelivr.net/gh/anagent/bible_databases@master/cross_references.txt',
  'https://raw.githubusercontent.com/anagent/bible_databases/master/cross_references.txt',
];
G.xrefs = null;
G.parseXrefs = (txt) => {
  const osis = {}; G.BOOKS.forEach((b, i) => { osis[b.osis] = i; });
  const pr = (s) => { const m = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)$/.exec(s); if (!m || !(m[1] in osis)) return null; return osis[m[1]] + '.' + m[2] + '.' + m[3]; };
  const tmp = Object.create(null);
  const lines = txt.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i]; if (!L || L.charCodeAt(0) === 70 /* F(rom) */) continue;
    const p = L.split('\t'); if (p.length < 3) continue;
    const votes = parseInt(p[2], 10); if (!(votes > 0)) continue;
    const from = pr(p[0].trim()); if (!from) continue;
    const toParts = p[1].trim().split('-'); const a = pr(toParts[0]); if (!a) continue;
    let to = a; if (toParts[1]) { const z = pr(toParts[1]); if (z) to = a + '-' + z; }
    (tmp[from] = tmp[from] || []).push([votes, to]);
  }
  const out = Object.create(null);
  for (const k in tmp) out[k] = tmp[k].sort((x, y) => y[0] - x[0]).slice(0, 10).map((x) => x[1]).join(';');
  return out;
};
G.loadXrefs = () => {
  if (G.xrefs) return Promise.resolve(G.xrefs);
  if (G._xp) return G._xp;
  G._xp = (async () => {
    let x = await G.idb.get('xref:v1');
    if (!x) { const txt = await G.fetchText(G.XREF_URLS, 3723922); x = G.parseXrefs(txt); await G.idb.set('xref:v1', x); }
    G.xrefs = x; return x;
  })().catch((e) => { G._xp = null; throw e; });
  return G._xp;
};
/* "b.c.v" ou "b.c.v-b.c.v" -> objeto */
G.decodeKeyRef = (s) => {
  const [a, z] = s.split('-'); const [b, c, v] = a.split('.').map(Number);
  let c2 = c, v2 = 0; if (z) { const q = z.split('.').map(Number); if (q[0] === b) { c2 = q[1]; v2 = q[2]; } }
  return { b, c, v, c2, v2: c2 === c ? v2 : 0 };
};

/* ---------- notas de estudo ---------- */
G.NOTES = window.NOTES || {};
G.noteIndex = {}; /* "b.c" -> [{note, c, v1, v2}] */
(function indexNotes() {
  Object.keys(G.NOTES).forEach((bk) => {
    const b = +bk;
    (G.NOTES[bk] || []).forEach((n, i) => {
      const m = /^(\d+):(\d+)(?:-(\d+))?$/.exec(n.r || ''); if (!m) return;
      const c = +m[1], v1 = +m[2], v2 = m[3] ? +m[3] : v1;
      n._b = b; n._c = c; n._v1 = v1; n._v2 = v2; n._id = b + '.' + c + '.' + v1 + '.' + i;
      (G.noteIndex[b + '.' + c] = G.noteIndex[b + '.' + c] || []).push(n);
    });
  });
})();
G.notesFor = (b, c, v) => (G.noteIndex[b + '.' + c] || []).filter((n) => v >= n._v1 && v <= n._v2);
G.noteStarts = (b, c) => { const s = new Set(); (G.noteIndex[b + '.' + c] || []).forEach((n) => s.add(n._v1)); return s; };
G.noteCount = (b) => (G.NOTES[b] || []).length;

/* ---------- dados do usuário ---------- */
/* Cada conta tem seus próprios dados no aparelho ('user@<id>'); sem conta, 'user'.
   Assim duas pessoas que usam o mesmo celular não misturam foto, grifos e progresso. */
G.authUid = () => { try { const s = JSON.parse(localStorage.getItem('graphe-auth') || 'null'); return (s && s.user && s.user.id) || ''; } catch (e) { return ''; } };
const USER_BASE = () => ({ hl: {}, notes: {}, fav: {}, plan: null, days: [], stats: {}, medals: {}, log: [], read: {}, seenNotes: {}, imgs: [], plansDone: 0 });
const userKey = (uid) => (uid ? 'user@' + uid : 'user');
const loadUserData = (uid) => {
  let d = G.store.get(userKey(uid), null); if (d) return d;
  if (!uid) return {};
  const accs = G.store.get('accounts', []);
  if (accs.length) return {};
  /* primeira conta neste aparelho: herda o que já foi feito sem conta */
  d = G.store.get('user', {}); const v = Object.assign({}, d); delete v.avatar; G.store.set('user', v);
  return d;
};
G.userUid = G.authUid();
G.user = Object.assign(USER_BASE(), loadUserData(G.userUid));
if (G.user.avatar && !G.user.avatarV && !G.userUid) delete G.user.avatar;
const rememberAccount = (uid) => { if (!uid) return; const a = G.store.get('accounts', []); if (!a.includes(uid)) { a.push(uid); G.store.set('accounts', a); } };
G.saveUser = (quiet) => { G.store.set(userKey(G.userUid), G.user); rememberAccount(G.userUid); if (quiet !== true && G.onUserSaved) G.onUserSaved(); };
G.switchUser = (uid) => {
  uid = uid || ''; if (uid === G.userUid) return false;
  G.store.set(userKey(G.userUid), G.user);
  const d = loadUserData(uid);
  Object.keys(G.user).forEach((k) => delete G.user[k]);
  Object.assign(G.user, USER_BASE(), d); G.userUid = uid;
  G.store.set(userKey(uid), G.user); rememberAccount(uid);
  return true;
};
if (G.userUid) rememberAccount(G.userUid);
G.settings = Object.assign({ theme: 'auto', size: 19, flow: false, tr: 'livre', tr2: '', parallel: false, audioRate: 1, font: 'serif' }, G.store.get('settings', {}));
G.saveSettings = () => G.store.set('settings', G.settings);
/* ícones de linha, no mesmo traço da barra de navegação */
G.ICO = {
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  copy: 'M9 9h10.5v11.5H9zM15 9V4.5H4.5V16H9',
  share: 'M12 15V4M8 8l4-4 4 4M5 13v6.5h14V13',
  image: 'M4 5h16v14H4zM4 16l5-5 4.5 4.5L16 13l4 4M15.5 10a1.5 1.5 0 1 0 0-.01',
  send: 'M20.5 3.5L3.5 10.5l7 2.8 2.8 7.2 7.2-17zM10.5 13.3l10-9.8',
  pen: 'M4 20l4-1 10-10-3-3L5 16l-1 4zM14 7l3 3',
  book: 'M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V19.5',
  speaker: 'M4 9.5v5h3.5L12 18V6L7.5 9.5H4zM15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.5 7.5 0 0 1 0 10.4',
  chat: 'M4.5 5h15v10.5H10l-4.5 3.5v-3.5h-1z',
  userPlus: 'M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3.5 20c0-3.4 2.7-6 6-6 1.5 0 2.9.5 3.9 1.4M18 13v6M15 16h6',
  flame: 'M12 3c1 3 4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.8 1.6-3.7.2 1.4.9 2.2 1.9 2.4C11 8 11 5.5 12 3z',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 16.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 19.5h2M19.5 14v2',
  none: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM6 18L18 6',
  check: 'M4 12.5l5 5L20 6.5',
  plus: 'M12 5v14M5 12h14',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  study: 'M3 9l9-5 9 5-9 5-9-5zM7 11.5V16c3 2 7 2 10 0v-4.5',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  bell: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9zM10 20.5a2.2 2.2 0 0 0 4 0',
  contacts: 'M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 8v6M22 11h-6',
};
G.ico = (name, cls) => '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (G.ICO[name] || '') + '"/></svg>';

/* fontes de leitura: [id, nome, família CSS, descrição] */
G.FONTS = [
  ['serif', 'Bitter', "Bitter, Georgia, serif", 'serifada, padrão'],
  ['literata', 'Literata', "Literata, Georgia, serif", 'feita para livros digitais'],
  ['lora', 'Lora', "Lora, Georgia, serif", 'elegante e suave'],
  ['merriweather', 'Merriweather', "Merriweather, Georgia, serif", 'firme em telas pequenas'],
  ['garamond', 'EB Garamond', "'EB Garamond', Garamond, serif", 'clássica, de Bíblia impressa'],
  ['sans', 'Inter', "Inter, system-ui, sans-serif", 'sem serifa, moderna'],
  ['atkinson', 'Atkinson Hyperlegible', "'Atkinson Hyperlegible', system-ui, sans-serif", 'para quem enxerga pouco'],
];
G.vkey = (b, c, v) => b + '.' + c + '.' + v;

/* ---------- interface utilitária ---------- */
G.toast = (msg, ms = 2200) => {
  const t = G.$('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(G._tt); G._tt = setTimeout(() => t.classList.remove('show'), ms);
};
/* pilha de camadas sobrepostas, integrada ao botão voltar do Android */
G.layers = [];
G.pushLayer = (close) => {
  G.layers.push(close);
  try { history.pushState({ layer: G.layers.length }, ''); } catch (e) {}
};
G.popLayer = (fromHistory) => {
  const close = G.layers.pop(); if (close) close();
  if (!fromHistory) { G._skipPop = true; try { history.back(); } catch (e) { G._skipPop = false; } }
};
window.addEventListener('popstate', () => {
  if (G._skipPop) { G._skipPop = false; return; }
  if (G.layers.length) G.popLayer(true);
});
G.confirm = (msg, okLabel = 'Confirmar') => new Promise((res) => {
  const el = document.createElement('div'); el.className = 'modal-wrap';
  el.innerHTML = '<div class="modal small" role="dialog"><p>' + G.esc(msg) + '</p><div class="row end"><button class="btn ghost" data-a="no">Cancelar</button><button class="btn" data-a="ok">' + G.esc(okLabel) + '</button></div></div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('open'));
  el.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]'); if (!a && e.target !== el) return;
    el.remove(); res(a && a.dataset.a === 'ok');
  });
});

/* ---------- logotipo "Graphé" (curvas vetoriais; letras na cor do texto, acento dourado) ---------- */
G.wordmarkSVG = (cls) => {
  const W = window.BRAND && window.BRAND.wordmark; if (!W) return '<span>Graphé</span>';
  return '<svg class="' + (cls || '') + '" viewBox="0 0 ' + W.w + ' ' + W.h + '" role="img" aria-label="Graphé">' +
    W.paths.map((p) => '<path d="' + p.d + '" fill="' + (p.a ? 'var(--accent)' : 'currentColor') + '"/>').join('') + '</svg>';
};

G.promptText = (title, value = '', okLabel = 'Salvar') => new Promise((res) => {
  const el = document.createElement('div'); el.className = 'modal-wrap';
  el.innerHTML = '<form class="modal small" role="dialog"><p><b>' + G.esc(title) + '</b></p><input class="inp" maxlength="60" value="' + G.esc(value) + '"><div class="row end top"><button type="button" class="btn ghost" data-a="no">Cancelar</button><button class="btn" data-a="ok">' + G.esc(okLabel) + '</button></div></form>';
  document.body.appendChild(el); requestAnimationFrame(() => { el.classList.add('open'); const i = el.querySelector('input'); i.focus(); i.select(); });
  const done = (v) => { el.remove(); res(v); };
  el.addEventListener('submit', (e) => { e.preventDefault(); done(el.querySelector('input').value.trim()); });
  el.addEventListener('click', (e) => { if (e.target === el || (e.target.closest('[data-a]') && e.target.closest('[data-a]').dataset.a === 'no')) done(null); });
});
