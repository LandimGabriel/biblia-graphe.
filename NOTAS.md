# Notas de estudo da Bíblia Graphé: instruções para o Claude Code

> **Versão 1.4: trabalhe só no ramo `v1.4`, nunca no `main`.** Cada envio ao `main` publica o site e gasta créditos do Netlify.
> Antes de começar: `git fetch origin v1.4 && git checkout v1.4 && git pull --rebase origin v1.4`.
> Ao terminar cada livro: `node tools/validar.js` (precisa terminar com `problemas: 0`), commit e `git pull --rebase origin v1.4 && git push origin v1.4`.

## O que você pode mexer

Somente os arquivos `data/notes-*.js`. Não altere `index.html`, `sw.js`, `js/`, `styles.css`, `data/temas.js`, `data/tradicoes.js` nem `data/gravuras.js`: outras sessões estão trabalhando neles ao mesmo tempo. Os arquivos dos livros novos já existem e estão ligados ao app, só que vazios.

## O padrão da Bíblia Graphé

- Bíblia de estudo **reformada e conservadora**, alinhada às igrejas **presbiterianas e batistas**: Escritura inerrante e suficiente, graça soberana, justificação somente pela fé, Cristo no centro de toda a Bíblia.
- Onde presbiterianos e batistas divergem (batismo, governo da igreja, aliança), apresente **as duas posições com respeito**, com `pb: 1`.
- Outras leituras (arminiana, católica, dispensacionalista, crítica) aparecem de forma **honesta e justa**, em `v`, sem caricatura. Quando uma delas contraria o texto, mostre isso com as Escrituras, sem tom de ataque.
- Escreva em **português do Brasil**, claro, para um leigo interessado. Explique termos técnicos na primeira vez.
- **Nunca copie** comentários, bíblias de estudo ou traduções com direitos autorais (ARA, NVI, NAA, ESV, notas de Genebra modernas etc.). Escreva com suas palavras. Citações bíblicas: frases curtas, de preferência da Almeida 1911 ou da Bíblia Livre.
- Profundidade de verdade: exegese do texto, contexto histórico e literário, ligação com o resto da Bíblia e aplicação. Nada de enchimento.

## Formato de cada nota

```js
{ r:'3:16', t:'Título curto da nota',
  e:'Explicação principal. 3 a 6 parágrafos (cerca de 250 a 450 palavras), separados por \n\n. Pode usar *itálico* e **negrito**.',
  w:[['ἠγάπησεν','ēgápēsen','G25','aoristo indicativo ativo, 3ª p. sing.','"Amou". O aoristo olha o amor de Deus como um ato completo, visto de uma vez.']],
  h:'Contexto histórico e cultural (quando ajudar a entender).',
  s:'Simbologia e imagens (quando houver).',
  tx:'Crítica textual (só quando houver variante relevante).',
  v:[['Presbiterianos','...'],['Batistas','...'],['Arminianos','...']],   // interpretações, quando houver divergência real
  pb:1,                                    // só quando v traz presbiterianos e batistas
  cf:'Nas confissões: CFW 3.1; Confissão de 1689, 3.1; Catecismo de Heidelberg, P. 1.',
  x:'Jo 1.1; Rm 5.8; 1Jo 4.9-10',          // referências cruzadas separadas por ponto e vírgula
  m:['jerusalem'],                         // lugares do mapa (somente ids que existem em data/geo.js)
  tm:['graca','justificacao'] }            // temas (somente ids de data/temas.js)
```

- `r`: `'capítulo:versículo'` ou faixa `'3:16-18'`. Uma nota por passagem; não repita `r` no mesmo livro.
- `w`: 1 a 4 palavras do original, cada uma com 5 campos: original, transliteração, Strong (`G` grego, `H` hebraico; várias com ` · `), morfologia, sentido.
- `x`: use as abreviações do app (Gn, Êx, Lv, Nm, Dt, Js, Jz, Rt, 1Sm, 2Sm, 1Rs, 2Rs, 1Cr, 2Cr, Ed, Ne, Et, Jó, Sl, Pv, Ec, Ct, Is, Jr, Lm, Ez, Dn, Os, Jl, Am, Ob, Jn, Mq, Na, Hc, Sf, Ag, Zc, Ml, Mt, Mc, Lc, Jo, At, Rm, 1Co, 2Co, Gl, Ef, Fp, Cl, 1Ts, 2Ts, 1Tm, 2Tm, Tt, Fm, Hb, Tg, 1Pe, 2Pe, 1Jo, 2Jo, 3Jo, Jd, Ap) e o formato `Livro cap.vers` ou `cap.vers-vers`.
- `tm`: marque os temas que a nota realmente trata, pois a aba Estudos monta as páginas de tema a partir deles. Ids disponíveis: deus, trindade, cristo, espirito, criacao, escritura, pecado, graca, livre-arbitrio, arrependimento, justificacao, santificacao, perseveranca, casamento, divorcio, filhos, sexualidade, anjos, seres-celestiais, demonios, oracao, sofrimento, ansiedade, perdao, dinheiro, trabalho, igreja, batismo, ceia, adoracao, morte, volta, ressurreicao, juizo.
- Mantenha as notas em ordem de capítulo e versículo dentro do arquivo.

## Tarefa A: aprofundar as notas que já existem

Arquivos: `notes-genesis.js`, `notes-salmos.js`, `notes-mateus.js`, `notes-marcos.js`, `notes-lucas.js`, `notes-joao.js`, `notes-atos.js`, `notes-romanos.js` (278 notas hoje, com média de só 70 palavras em `e`).

1. **Nunca mude o `r` de uma nota existente** (outras partes do app apontam para ele). Pode melhorar todos os outros campos.
2. Leve cada `e` ao padrão acima (3 a 6 parágrafos). Acrescente `h`, `s`, `v` e `cf` onde fizer sentido, e `tm` em todas.
3. Acrescente notas novas nos versículos-chave que ainda não têm, até chegar perto de: Gênesis 80, Salmos 70, Mateus 60, Marcos 35, Lucas 50, João 70, Atos 45, Romanos 70.

## Tarefa B: lote novo

Arquivos já criados e vazios: `notes-1corintios.js` (~40 notas), `notes-2corintios.js` (~25), `notes-galatas.js` (~25), `notes-efesios.js` (~30), `notes-filipenses.js` (~20), `notes-colossenses.js` (~20), `notes-hebreus.js` (~40), `notes-tiago.js` (~20).

Cubra todos os capítulos, com os versículos teologicamente centrais (por exemplo: 1Co 11.23-26, 13, 15; Gl 2.16, 3.10-14; Ef 1.3-14, 2.1-10, 5.22-33, 6.10-18; Fp 2.5-11; Cl 1.15-20; Hb 1.1-4, 4.14-16, 6.4-8, 9, 11; Tg 2.14-26).

## Tarefa C: Apocalipse, o livro mais completo

Arquivo: `notes-apocalipse.js`, com **90 a 110 notas**, de modo que **todo capítulo tenha pelo menos 3 notas**.

- Explique símbolos (números, cores, animais, objetos) a partir do Antigo Testamento, sobretudo Daniel, Ezequiel, Zacarias e Êxodo, em `s`.
- Em `v`, apresente as escolas de forma justa quando divergirem: **idealista, preterista, historicista e futurista**, e, no milênio (Ap 20), **amilenismo, pós-milenismo, pré-milenismo histórico e dispensacionalismo**. A tradição reformada tende ao amilenismo, mas há reformados de todas as posições: mostre isso.
- Ressalte o consolo pastoral do livro: o Cordeiro vence, a igreja perseguida é guardada, Deus fará novas todas as coisas.
- Use `tm` (anjos, seres-celestiais, demonios, volta, juizo, ressurreicao, adoracao, sofrimento etc.).

## Como dividir em sessões do Claude Code

Cada sessão pega um bloco e envia ao terminar cada livro:

1. Tarefa A: Gênesis, Salmos, Mateus e Marcos.
2. Tarefa A: Lucas, João, Atos e Romanos.
3. Tarefa B: 1 e 2 Coríntios, Gálatas e Efésios.
4. Tarefa B: Filipenses, Colossenses, Hebreus e Tiago.
5. Tarefa C: Apocalipse.

No fim de cada sessão, informe quantas notas cada livro ficou tendo e o resultado de `node tools/validar.js`.
