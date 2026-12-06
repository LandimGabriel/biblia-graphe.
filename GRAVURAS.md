# Gravuras da Bíblia Graphé — instruções para o Claude Code

> **Versão 1.3: trabalhe no ramo `v1.3`, nunca no `main`.** Cada envio ao `main` publica o site e gasta créditos do Netlify. No ramo `v1.3` nada é publicado; no fim, o Gabriel junta tudo no `main` de uma vez.
>
> Comandos: `git fetch origin v1.3 && git checkout v1.3` antes de começar; `git push origin v1.3` ao terminar.

**Lote atual:** `data/gravuras-sugestoes.json` traz 59 sugestões novas (as anteriores já estão no app). Pule as que não tiverem gravura boa em domínio público e liste-as no fim.

**Imagens leves:** o Netlify cobra pela transferência de dados. Use no máximo **1200 px de largura** e JPG com qualidade em torno de 75, mirando **menos de 250 KB** por arquivo.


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
8. Não mexa na versão do `sw.js` no ramo `v1.3`: ela já foi ajustada para a 1.3.
9. Teste abrindo o app localmente (`npx serve .` ou `python3 -m http.server`) e confira: introdução de Gênesis, Gênesis 22, Apocalipse.

## Cuidados

- Não use imagens que retratem Deus Pai de forma figurativa se houver alternativa, por sensibilidade reformada (segundo mandamento); prefira cenas narrativas.
- Não use fotografias de pessoas reais nem obras com direitos autorais.
- Mantenha o crédito do artista e o link da fonte em todos os itens.
