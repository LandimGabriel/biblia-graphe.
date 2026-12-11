# Gravuras da Bíblia Graphé — instruções para o Claude Code

> **Versão 1.4: trabalhe no ramo `v1.4`, nunca no `main`.** Cada envio ao `main` publica o site e gasta créditos do Netlify. No ramo `v1.4` nada é publicado; no fim, o Gabriel junta tudo no `main` de uma vez.
>
> Comandos: `git fetch origin v1.4 && git checkout v1.4 && git pull --rebase origin v1.4` antes de começar; ao terminar cada parte, `node tools/validar.js` (precisa dar `problemas: 0`) e `git pull --rebase origin v1.4 && git push origin v1.4`. Outras sessões enviam ao mesmo ramo: mexa só em `img/` e nos arquivos `data/gravuras.js` e `data/fundos.js`.

**Prioridade agora (1.6): Novo Testamento.** Antes de Gênesis e do restante do lote 1.4, faça as gravuras do Novo Testamento que estão em `data/gravuras-sugestoes.json`:

1. **A gravura principal (`ref: 'intro'`) de cada livro do Novo Testamento que ainda não tem**: 1 e 2 Coríntios, Gálatas, Efésios, Filipenses, Colossenses, 1 e 2 Tessalonicenses, 1 e 2 Timóteo, Tito, Filemom, Tiago, 1 e 2 Pedro, 1, 2 e 3 João e Judas. Nas cartas, onde não há cena, use o retrato do autor ou do destinatário numa **série coerente de gravuras de apóstolos** em domínio público (Albrecht Dürer, Martin Schongauer, Lucas van Leyden) ou uma cena de Atos ligada à igreja da carta (Paulo em Corinto, em Éfeso, em Filipos, em Tessalônica).
2. As sugestões marcadas com `"lote": "1.6"`: **os milagres e as parábolas** dos Evangelhos, **as criaturas e visões do Apocalipse** (os seres viventes, os anjos, o dragão, as bestas, as bodas do Cordeiro, o lago de fogo) e, para acompanhar Ap 4, os serafins de Isaías 6 e os querubins de Ezequiel 1, além de Marcos 11, Lucas 20 e 21, Atos 21 a 26 e cenas das cartas.
   - Em Apocalipse, prefira a série de xilogravuras de **Albrecht Dürer (1498)**, que cobre quase todas as visões, e complete com Doré e Carolsfeld. Mostre as criaturas como o texto as descreve, sem acrescentar detalhes que a Bíblia não dá.
   - Se uma cena não tiver gravura boa em domínio público, pule e registre no relatório final.
3. As demais sugestões do Novo Testamento do lote 1.4 (Mateus, Marcos, Lucas, João, Atos e Apocalipse).

Depois volte ao lote 1.5 (Gênesis) e ao restante do lote 1.4.

**Lote 1.5: Gênesis.** As 24 sugestões marcadas com `"lote": "1.5"` no topo de `data/gravuras-sugestoes.json` vêm primeiro. Elas acompanham os estudos novos de Gênesis: a criação, a queda e a expulsão do Éden com os espinhos e cardos, a coroa de espinhos de Mt 27 (que responde a Gn 3.18), Melquisedeque, o sacrifício de Isaque, a escada de Jacó, a história de José e a bênção de Judá. Confira em `data/gravuras.js` se a passagem já tem gravura antes de baixar outra. Gênesis deve terminar com pelo menos uma gravura em cada passagem-chave da lista. Depois continue o lote 1.4 do ponto em que parou.

**Lote 1.4:** `data/gravuras-sugestoes.json` traz 159 sugestões, cobrindo quase todos os livros. **Apocalipse deve ser o livro mais ilustrado**: além das 26 sugestões dele, aproveite toda a série de Albrecht Dürer (1498), as xilogravuras de Lucas Cranach para o Novo Testamento de Lutero (1522), as de Hans Holbein (1523), as gravuras de Matthäus Merian (1630), Doré e Schnorr von Carolsfeld, sempre que a cena for fiel ao texto. Pule o que não tiver gravura boa em domínio público e liste no fim.

**Imagens leves:** o Netlify cobra pela transferência de dados. Use no máximo **1200 px de largura** e JPG com qualidade em torno de 75, mirando **menos de 250 KB** por arquivo.

**Fidelidade:** anjos, demônios, querubins e seres viventes só quando a imagem seguir a descrição bíblica (por exemplo, Ez 1 e Ap 4 com quatro rostos e asas). Nada de anjos-bebê, cenas de lendas fora da Bíblia ou imagens que retratem Deus Pai.

Objetivo: colocar gravuras clássicas em **domínio público** (Gustave Doré, Julius Schnorr von Carolsfeld, xilogravuras do século XIX) nas introduções dos livros e em passagens em que uma imagem ajuda a entender o texto.

O app já está pronto para exibir as imagens. Falta só baixar os arquivos e preencher `data/gravuras.js`.

## Onde cada coisa fica

| Arquivo | Para quê |
|---|---|
| `img/gravuras/` | As imagens em JPG |
| `data/gravuras.js` | A lista que diz qual imagem aparece em qual lugar, com os créditos |
| `data/gravuras-sugestoes.json` | Sugestões de lugar e de busca do lote atual |
| `sw.js` | Aumentar `VERSION` ao publicar, para os aparelhos atualizarem |

## Passo a passo

1. Leia `data/gravuras-sugestoes.json`. Cada item tem `livro`, `ref`, `titulo` e `busca`.
2. Para cada item, use a skill `wikimedia-engravings` (script `fetch_engraving.py`) para buscar no Wikimedia Commons pelo texto de `busca`. Pode trocar a sugestão se encontrar uma gravura que combine melhor com a passagem; confira o texto bíblico do trecho antes de decidir.
3. Aceite **somente** obras em domínio público (`PD-old`, `PD-Art`, `Public domain`). Recuse qualquer imagem com licença que exija atribuição complexa ou que não seja domínio público.
4. Redimensione para **no máximo 1200 px de largura**, JPG com qualidade em torno de 80 (o app é usado no celular, inclusive com dados móveis). Meta: cada arquivo abaixo de 250 KB.
5. Nome do arquivo: `<livro>-<capitulo>-<assunto>-<artista>.jpg`, tudo minúsculo, sem acentos e sem espaços. Exemplos: `gn-22-sacrificio-isaque-dore.jpg`, `ap-intro-joao-patmos-dore.jpg`.
6. Acrescente um item em `window.GRAVURAS` (`data/gravuras.js`) para cada imagem:

```js
{
  arquivo: 'img/gravuras/gn-22-sacrificio-isaque-dore.jpg',
  livro: 'gn',
  ref: 'Gn 22.1-14',
  titulo: 'A prova da fé de Abraão',
  artista: 'Gustave Doré',
  ano: '1866',
  fonte: 'https://commons.wikimedia.org/wiki/File:...',
  licenca: 'Domínio público'
}
```

### Regras do campo `ref`

- `'intro'` aparece no topo da introdução do livro ("Sobre o livro").
- `'Gn 22'` aparece no cabeçalho do capítulo.
- `'Gn 22.1-14'` aparece no cabeçalho do capítulo e no painel de estudo desses versículos.
- Abreviações iguais às de `data/books.js` (Gn, Êx, Lv, ..., Mt, Mc, Lc, Jo, At, Rm, ..., Ap). O `livro` é o `id` do livro (`gn`, `ex`, `mt`, `jo`, `ap`; Jó é `jo-b`).
- Se houver mais de uma gravura para o mesmo capítulo, a primeira da lista é a que aparece no cabeçalho.

7. Guarde os metadados completos (o `credits.json` da skill) junto, em `img/gravuras/credits.json`.
8. Não mexa em `sw.js`, `index.html` nem em `js/`: a versão 1.4 já foi ajustada.
9. Teste abrindo o app localmente (`npx serve .` ou `python3 -m http.server`) e confira: introdução de Gênesis, Gênesis 22, Apocalipse.

## Cuidados

- Não use imagens que retratem Deus Pai de forma figurativa se houver alternativa, por sensibilidade reformada (segundo mandamento); prefira cenas narrativas.
- Não use fotografias de pessoas reais nem obras com direitos autorais.
- Mantenha o crédito do artista e o link da fonte em todos os itens.

## Fundos para a imagem do versículo (1.4)

O app já desenha degradês e cenas simples. Falta um pacote pequeno de **fotos bonitas** para fundo da imagem de compartilhar.

1. Baixe **16 a 20 fotos** em `img/fundos/`: nascer do sol sobre montanhas, mar ao entardecer, mar da Galileia, campo de trigo, céu com nuvens e raios de sol, céu estrelado, oliveiras, deserto, campo de flores, floresta com luz, lago com reflexo, colinas verdes, uma cruz de madeira em silhueta no pôr do sol, uma Bíblia aberta com luz suave.
2. Licença: **somente domínio público ou CC0** (por exemplo, fotos do governo dos EUA no Wikimedia Commons, como National Park Service e Fish and Wildlife Service, ou fotos marcadas CC0). Nada de pessoas reconhecíveis, marcas ou texto na foto.
3. Formato: retrato, **1080 × 1350 px** (recorte central), JPG qualidade 70, **menos de 220 KB** cada. Nome: `img/fundos/<assunto>.jpg` (por exemplo `montanhas-aurora.jpg`).
4. Crie `data/fundos.js` com a lista (o app lê esse arquivo e mostra as fotos nas opções de fundo):

```js
window.FUNDOS = [
  { arquivo: 'img/fundos/montanhas-aurora.jpg', nome: 'Montanhas', cor: 'claro', fonte: 'https://commons.wikimedia.org/wiki/File:...', licenca: 'Domínio público' },
];
```

`cor` diz se a foto é `'claro'` ou `'escuro'` na região do meio (o app escolhe a cor do texto e escurece o fundo quando precisa).
