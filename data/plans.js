/* Bíblia Graphé — planos de leitura. seq: [livro (0 = Gênesis), capítulo inicial, capítulo final] */
(function () {
  const all = (from, to) => { const s = []; for (let b = from; b <= to; b++) s.push([b, 1, window.BOOKS[b].ch]); return s; };
  window.PLANS = [
    {
      id: 'cronologico', name: 'Cronológico em 1 ano', sub: 'Na ordem aproximada dos acontecimentos', days: 365,
      desc: 'Jó junto aos patriarcas, os Salmos ao lado de Davi, os profetas no período dos reis, as cartas de Paulo intercaladas com Atos.',
      seq: [[0,1,11],[17,1,42],[0,12,50],[1,1,40],[2,1,27],[3,1,36],[4,1,34],[18,90,90],[5,1,24],[6,1,21],[7,1,4],[8,1,31],[9,1,24],[12,1,29],[18,1,89],[18,91,150],[10,1,11],[13,1,9],[19,1,31],[20,1,12],[21,1,8],[10,12,22],[13,10,20],[11,1,14],[13,21,25],[30,1,1],[28,1,3],[31,1,4],[29,1,9],[27,1,14],[11,15,17],[13,26,28],[22,1,66],[32,1,7],[11,18,25],[13,29,36],[33,1,3],[35,1,3],[34,1,3],[23,1,52],[24,1,5],[25,1,48],[26,1,12],[14,1,6],[36,1,2],[37,1,14],[16,1,10],[14,7,10],[15,1,13],[38,1,4],
        [39,1,28],[40,1,16],[41,1,24],[42,1,21],[43,1,12],[58,1,5],[43,13,14],[47,1,6],[43,15,17],[51,1,5],[52,1,3],[43,18,19],[45,1,16],[46,1,13],[44,1,16],[43,20,28],[48,1,6],[49,1,4],[50,1,4],[56,1,1],[53,1,6],[55,1,3],[59,1,5],[57,1,13],[54,1,4],[60,1,3],[64,1,1],[61,1,5],[62,1,1],[63,1,1],[65,1,22]],
    },
    { id: 'canonico', name: 'Bíblia em 1 ano', sub: 'De Gênesis a Apocalipse', days: 365, desc: 'Toda a Bíblia na ordem dos livros, cerca de 3 capítulos por dia.', seq: all(0, 65) },
    {
      id: 'fundamentos', name: 'Fundamentos da fé', sub: 'Ordem de estudo · 90 dias', days: 90,
      desc: 'Um caminho para quem quer firmar a base: João, Gênesis, Romanos, o Êxodo e a Lei, Salmos-chave, o Servo de Isaías, Atos, as cartas centrais e a consumação em Apocalipse.',
      seq: [[42,1,21],[0,1,50],[44,1,16],[1,1,20],[18,1,2],[18,8,8],[18,16,16],[18,19,19],[18,22,23],[18,32,32],[18,46,46],[18,51,51],[18,90,90],[18,103,103],[18,110,110],[18,119,119],[18,139,139],[22,40,55],[43,1,28],[48,1,6],[47,1,6],[57,1,13],[58,1,5],[59,1,5],[61,1,5],[65,1,3],[65,19,22]],
    },
    { id: 'nt90', name: 'Novo Testamento em 90 dias', sub: 'Cerca de 3 capítulos por dia', days: 90, desc: 'Os 260 capítulos do Novo Testamento em três meses.', seq: all(39, 65) },
    { id: 'evangelhos', name: 'Evangelhos em 30 dias', sub: 'Mateus, Marcos, Lucas e João', days: 30, desc: 'A vida e a obra de Cristo pelos quatro Evangelhos.', seq: [[39,1,28],[40,1,16],[41,1,24],[42,1,21]] },
    { id: 'salmos', name: 'Salmos em 30 dias', sub: 'Cinco salmos por dia', days: 30, desc: 'O hinário de Israel e da Igreja, para orar e cantar.', seq: [[18,1,150]] },
  ];
})();
