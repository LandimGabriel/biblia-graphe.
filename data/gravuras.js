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
window.GRAVURAS = [
  {
    "arquivo": "img/gravuras/gn-intro-abraao-caminho-canaa-dore.jpg",
    "livro": "gn",
    "ref": "intro",
    "titulo": "Abraão a caminho de Canaã",
    "artista": "Gustave Doré",
    "ano": "1866",
    "fonte": "https://commons.wikimedia.org/wiki/File:011.Abraham_Goes_to_the_Land_of_Canaan.jpg",
    "licenca": "Domínio público"
  },
  {
    "arquivo": "img/gravuras/gn-3-expulsao-eden-dore.jpg",
    "livro": "gn",
    "ref": "Gn 3.22-24",
    "titulo": "Adão e Eva expulsos do Éden",
    "artista": "Gustave Doré",
    "ano": "1866",
    "fonte": "https://commons.wikimedia.org/wiki/File:003.Adam_and_Eve_Are_Driven_out_of_Eden.jpg",
    "licenca": "Domínio público"
  },
  {
    "arquivo": "img/gravuras/gn-4-caim-abel-dore.jpg",
    "livro": "gn",
    "ref": "Gn 4.8",
    "titulo": "Caim mata Abel",
    "artista": "Gustave Doré",
    "ano": "1866",
    "fonte": "https://commons.wikimedia.org/wiki/File:005.Cain_Slays_Abel.jpg",
    "licenca": "Domínio público"
  },
  {
    "arquivo": "img/gravuras/gn-7-diluvio-dore.jpg",
    "livro": "gn",
    "ref": "Gn 7",
    "titulo": "O dilúvio",
    "artista": "Gustave Doré",
    "ano": "1866",
    "fonte": "https://commons.wikimedia.org/wiki/File:006.The_World_Is_Destroyed_by_Water.jpg",
    "licenca": "Domínio público"
  },
  {
    "arquivo": "img/gravuras/gn-8-pomba-arca-dore.jpg",
    "livro": "gn",
    "ref": "Gn 8.6-12",
    "titulo": "A pomba enviada da arca",
    "artista": "Gustave Doré",
    "ano": "1866",
    "fonte": "https://commons.wikimedia.org/wiki/File:008.A_Dove_Is_Sent_Forth_from_the_Ark.jpg",
    "licenca": "Domínio público"
  },
  {
    "arquivo": "img/gravuras/gn-11-torre-babel-dore.jpg",
    "livro": "gn",
    "ref": "Gn 11.1-9",
    "titulo": "A torre de Babel",
    "artista": "Gustave Doré",
    "ano": "1866",
    "fonte": "https://commons.wikimedia.org/wiki/File:010.The_Tower_of_Babel.jpg",
    "licenca": "Domínio público"
  },
  {
    "arquivo": "img/gravuras/jo-b-intro-jo-monte-cinzas-neefs.jpg",
    "livro": "jo-b",
    "ref": "intro",
    "titulo": "Jó no monte de cinzas, visitado pela mulher e pelos amigos",
    "artista": "Jacob Neefs (atribuída), segundo Gerard Seghers",
    "ano": "séc. XVII",
    "fonte": "https://commons.wikimedia.org/wiki/File:Job_op_de_mesthoop,_RP-P-OB-68.081.jpg",
    "licenca": "Domínio público (CC0)"
  }
];
