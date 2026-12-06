/* Bíblia Graphé — gravuras clássicas (domínio público).
   Preenchido pela automação descrita em GRAVURAS.md. Formato de cada item:
   {
     arquivo: 'img/gravuras/gn-22-sacrificio-isaque-dore.jpg', // caminho dentro do app
     livro: 'gn',                 // id do livro em data/books.js (gn, ex, ..., mt, jo, ap)
     ref: 'intro',                // 'intro' (introdução do livro), 'Gn 22' (capítulo) ou 'Gn 22.1-14' (passagem)
     titulo: 'O sacrifício de Isaque',
     artista: 'Gustave Doré',
     ano: '1866',
     fonte: 'https://commons.wikimedia.org/wiki/File:...',
     licenca: 'Domínio público'
   }
   Ordem importa: no capítulo e na passagem aparece a primeira gravura que combinar. */
window.GRAVURAS = [];
