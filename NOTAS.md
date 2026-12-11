# Notas de estudo da Bíblia Graphé: instruções para o Claude Code

> **Versão 1.4: trabalhe só no ramo `v1.4`, nunca no `main`.** Cada envio ao `main` publica o site e gasta créditos do Netlify.
> Antes de começar: `git fetch origin v1.4 && git checkout v1.4 && git pull --rebase origin v1.4`.
> Ao terminar cada livro: `node tools/validar.js` (precisa terminar com `problemas: 0`), commit e `git pull --rebase origin v1.4 && git push origin v1.4`.

## Prioridade agora (1.6): Tarefa F, o Novo Testamento inteiro

> Esta tarefa passa na frente de tudo e substitui a Tarefa B e a parte do Novo Testamento da Tarefa E. A meta é **nenhum capítulo do Novo Testamento sem estudo**, num nível de seminário teológico, escrito para a igreja.

### O que conta como "bem elaborado" nesta tarefa

- **Todos os capítulos** de cada livro com nota, e **2 a 4 notas por capítulo** nas passagens que realmente pedem estudo. Nas cartas densas (Romanos, Efésios, Hebreus), pode passar disso.
- Cada nota com **4 a 6 parágrafos** em `e`, seguindo o argumento do autor: o que o texto diz, por que diz (o fio da carta), o que significa no conjunto da Bíblia e o que muda na vida da igreja.
- **Grego** em `w` (2 a 4 palavras centrais, com lema, transliteração, Strong e o sentido no contexto). Explique quando a gramática pesa: tempo verbal, genitivo, partícula, ordem das palavras.
- **Contexto histórico** em `h`: a cidade, a igreja, o problema que motivou a carta, o mundo greco-romano e judaico.
- **Teologia bíblica e sistemática**: ligue ao Antigo Testamento (`x`), mostre a doutrina (justificação, união com Cristo, santificação, igreja, sacramentos, escatologia) e cite as confissões em `cf` onde ajudarem.
- **Textos difíceis com honestidade**, com `v` apresentando as leituras de forma justa e mostrando onde a interpretação da Bíblia Graphé se apoia: por exemplo, 1Co 7; 11.2-16; 12 a 14 (dons, `v` com continuísmo e cessacionismo); 15.29; 2Co 5.1-10; Gl 3 (lei e promessa); Ef 1.3-14 (eleição); Fp 2.5-11 (*kenosis*); Cl 2.11-12 (`pb: 1`); 2Ts 2.1-12; 1Tm 2.8-15; Hb 6.4-8 e 10.26-31; Tg 2.14-26 com Rm 3.28; 1Pe 3.18-22; 2Pe 1.20-21; 1Jo 5.6-8 (com nota textual sobre 1Jo 5.7); Jd 9 e 14.
- `tm` em todas as notas, e `m` quando a carta citar lugares (Corinto, Éfeso, Filipos, Colossos, Tessalônica, Roma, Creta).

### Metas por livro

| Arquivo | Livro | Notas |
|---|---|---|
| notes-1corintios.js | 1 Coríntios (16 cap.) | ~55 |
| notes-2corintios.js | 2 Coríntios (13) | ~35 |
| notes-galatas.js | Gálatas (6) | ~25 |
| notes-efesios.js | Efésios (6) | ~30 |
| notes-filipenses.js | Filipenses (4) | ~18 |
| notes-colossenses.js | Colossenses (4) | ~18 |
| notes-1tessalonicenses.js | 1 Tessalonicenses (5) | ~14 |
| notes-2tessalonicenses.js | 2 Tessalonicenses (3) | ~8 |
| notes-1timoteo.js | 1 Timóteo (6) | ~18 |
| notes-2timoteo.js | 2 Timóteo (4) | ~14 |
| notes-tito.js | Tito (3) | ~9 |
| notes-filemom.js | Filemom (1) | ~4 |
| notes-hebreus.js | Hebreus (13) | ~50 |
| notes-tiago.js | Tiago (5) | ~18 |
| notes-1pedro.js | 1 Pedro (5) | ~18 |
| notes-2pedro.js | 2 Pedro (3) | ~10 |
| notes-1joao.js | 1 João (5) | ~18 |
| notes-2joao.js e notes-3joao.js | 2 e 3 João | ~3 cada |
| notes-judas.js | Judas (1) | ~6 |

E os capítulos que ainda estão sem nota nos livros que já têm: **Marcos 11**, **Lucas 20 e 21**, **Atos 21 a 25** (2 a 3 notas cada, nos arquivos existentes, sem mudar o `r` das notas atuais).

### Regra de cobertura: toda perícope com estudo

Não basta ter nota em todo capítulo. **Cada perícope** (cada seção que as Bíblias de estudo separam com um título, como "A parábola do semeador" ou "A armadura de Deus") precisa de pelo menos uma nota. Antes de escrever um livro, liste as perícopes dele e confira quais já têm nota.

### Tarefa G: adensar os livros do Novo Testamento que já têm notas

Hoje eles cobrem os capítulos, mas deixam muitas perícopes sem estudo. Acrescente notas novas (sem mudar o `r` das existentes) até chegar perto de:

| Livro | Hoje | Meta |
|---|---|---|
| Apocalipse | 92 | ~140 |
| Mateus | 60 | ~110 |
| Marcos | 35 | ~65 |
| Lucas | 50 | ~110 |
| João | 70 | ~110 |
| Atos | 45 | ~95 |
| Romanos | 70 | ~90 |

### Sessões em paralelo (cada uma mexe só nos seus arquivos)

- **F1:** 1 Coríntios, 2 Coríntios, Marcos 11, Lucas 20 e 21. Depois, Tarefa G em **Marcos**.
- **F2:** Gálatas, Efésios, Filipenses, Colossenses, Atos 21 a 25. Depois, Tarefa G em **Atos**.
- **F3:** Hebreus, Tiago, 1 Pedro, 2 Pedro, Judas. Depois, Tarefa G em **Romanos**.
- **F4:** 1 e 2 Tessalonicenses, 1 e 2 Timóteo, Tito, Filemom, 1, 2 e 3 João. Depois, Tarefa G em **João**.
- **F5:** Tarefa G em **Apocalipse** primeiro, depois **Mateus** e **Lucas**.

Envie **ao terminar cada livro** (`git pull --rebase origin v1.4`, `node tools/validar.js` com `problemas: 0`, commit e push). Se o limite do dia estiver acabando, envie o que já estiver pronto antes de parar.

## Antes (1.5, feito): Tarefa D, Gênesis primeiro

> **O tema `tipologia` foi retirado do app.** Não use mais esse id em `tm` (o validador recusa). As ligações com Cristo continuam, escritas dentro da própria nota.

Quem começa a Bíblia pelos planos anuais lê Gênesis primeiro e não volta depois: se um versículo importante estiver sem nota quando a pessoa passar por ele, uma nota lançada depois não será lida. Por isso **Gênesis passa na frente de tudo**, e cada versículo importante precisa ter nota: faça a Tarefa D antes de continuar as Tarefas A, B, C e E. Gênesis já ficou pronto (211 notas). **Agora o Novo Testamento vem primeiro**, nesta ordem: terminar Romanos (Tarefa A), Apocalipse (Tarefa C), as cartas da Tarefa B e as cartas do Novo Testamento da Tarefa E. Depois, os livros do Antigo Testamento da Tarefa E.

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
  tm:['graca','justificacao'],             // temas (somente ids de data/temas.js)
  q:['Charles Spurgeon','Citação curta, traduzida para o português.','Sermão nº 1234, "Título do sermão" (1875)'] }  // opcional: voz de um pregador clássico
```

### Campo `q`: o que grandes pregadores disseram (opcional, 1.5)

O app mostra `q` num quadro "Na voz dos pregadores", no fim da nota. Regras:

- **Somente autores em domínio público** (mortos há mais de 70 anos), e o validador recusa qualquer outro nome. Escreva o nome exatamente assim: Agostinho, Martinho Lutero, João Calvino, John Knox, Thomas Watson, John Owen, Richard Baxter, John Bunyan, Matthew Henry, Jonathan Edwards, George Whitefield, John Wesley, John Gill, Andrew Fuller, Charles Hodge, Charles Spurgeon, J. C. Ryle, Robert Murray M'Cheyne, D. L. Moody, Abraham Kuyper, B. B. Warfield, E. M. Bounds, J. Gresham Machen, A. W. Pink.
- **Pregadores atuais ficam de fora** (Billy Graham, Augustus Nicodemus, Hernandes Dias Lopes, Yago Martins, Paulo Junior, Elizeu Rodrigues e outros): os textos deles têm direitos autorais, e uma frase atribuída a eles sem fonte conferida seria uma citação inventada.
- **Nunca invente nem "reconstrua" uma citação.** Use só frases que você consegue conferir na obra original (por exemplo, nos sermões de Spurgeon ou no comentário de Matthew Henry, em domínio público). Se puder buscar na web, confira em fontes como ccel.org ou spurgeongems.org. Se não tiver certeza da frase e da fonte, **não coloque `q`**.
- No máximo **40 palavras**, traduzidas por você para o português, com a fonte precisa (obra, sermão, capítulo). Uma por nota, e só nas notas em que a frase acrescenta algo. Não precisa ter em todas.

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

## Tarefa D (1.5, prioridade máxima): Gênesis completo, com Cristo do começo ao fim

Arquivo: `notes-genesis.js`. Hoje tem 80 notas. Meta: **180 a 200 notas**, com **pelo menos 3 em cada um dos 50 capítulos** e muitas mais nos capítulos 1 a 3, 6 a 9, 12, 15, 22, 28, 32, 37 e 49 a 50. Mantenha o `r` das notas que já existem e aprofunde as que ainda estiverem curtas.

1. **Cristo em Gênesis.** Em toda passagem que o Novo Testamento liga a Cristo ou que prepara o caminho para ele, escreva a ligação com cuidado dentro da própria nota (em `e` e em `s`). Sempre que puder, mostre o arco completo **Gênesis → Evangelhos → Apocalipse** e ponha as três pontas em `x`. Exemplos que precisam estar lá:
   - Gn 3.17-18, os espinhos da maldição → a coroa de espinhos (Mt 27.29; Jo 19.2-5) → "nunca mais haverá maldição" (Ap 22.3); com Gl 3.13. Faça desta uma nota especialmente bem escrita, com o hebraico de "espinhos" (קוֹץ, qôts) e o grego de "coroa de espinhos" em `w`.
   - Gn 1.1-3 → Jo 1.1-5 e 2Co 4.6 → Ap 21.23 e 22.5 (luz, Verbo, nova criação).
   - Gn 2.2-3, o descanso → Mt 11.28 e Hb 4.9-10.
   - Gn 2.9 e 3.22-24, a árvore da vida e os querubins na entrada → o véu rasgado (Mt 27.51; Hb 10.19-20) → Ap 2.7 e 22.2, 14.
   - Gn 2.10, o rio do Éden → Ez 47 → Jo 7.37-39 → Ap 22.1.
   - Gn 2.21-24, a noiva tirada do lado de Adão → Ef 5.31-32 e Jo 19.34 → as bodas do Cordeiro (Ap 19.7; 21.2).
   - Gn 3.8-9, "Onde estás?" → Lc 19.10.
   - Gn 3.15, o protoevangelho → Gl 4.4; Rm 16.20; Hb 2.14 → Ap 12.9 e 20.2, 10.
   - Gn 3.21, as vestes de pele → o sacrifício que cobre o pecado e a justiça de Cristo que nos veste (Is 61.10; Gl 3.27; Ap 19.8).
   - Gn 4.4-10, o sacrifício e o sangue de Abel → Hb 11.4 e 12.24; Mt 23.35.
   - Gn 5.24, Enoque → Hb 11.5 e Jd 14-15.
   - Gn 6 a 9, a arca e o dilúvio → Mt 24.37-39; 1Pe 3.20-21; 2Pe 3.5-7; o arco-íris → Ap 4.3 e 10.1.
   - Gn 11.1-9, Babel → Pentecostes (At 2.5-11) → a multidão de todas as línguas (Ap 7.9).
   - Gn 12.1-3 e 22.18, a bênção às nações por meio da semente → Gl 3.8, 16 → Ap 5.9.
   - Gn 14.18-20, Melquisedeque → Sl 110.4 → Hb 5 a 7.
   - Gn 15.6 → Rm 4 e Gl 3.6-9; Tg 2.23. Gn 15.17, Deus passa sozinho entre os animais: a aliança que só ele garante.
   - Gn 16 e 21, Agar e Sara → Gl 4.21-31.
   - Gn 19, Sodoma → Lc 17.28-32; 2Pe 2.6-9; Jd 7.
   - Gn 22, o sacrifício de Isaque → Jo 1.29; 3.16; Rm 8.32; Hb 11.17-19; o monte Moriá e Jerusalém (2Cr 3.1).
   - Gn 25.23 e 27, Jacó e Esaú → Rm 9.10-13 (com `v` para leituras reformada e arminiana) e Hb 12.16-17.
   - Gn 28.10-17, a escada de Jacó → Jo 1.51.
   - Gn 32.22-32, Jacó luta e recebe o nome Israel.
   - Gn 37 a 50, José como figura de Cristo: amado do pai, rejeitado pelos irmãos, vendido por prata, humilhado e depois exaltado, salvador dos que o traíram (At 7.9-14); e Gn 50.20 → At 2.23 e Rm 8.28.
   - Gn 38, Tamar, que entra na genealogia de Jesus (Mt 1.3).
   - Gn 49.8-12, o cetro de Judá e Siló → Ap 5.5 e 22.16.
2. **Dúvidas que quem começa a ler costuma ter.** Uma nota honesta para cada uma, com `v` quando os cristãos fiéis à Bíblia divergirem: os dias da criação (24 horas, dia-era, estrutura literária; há reformados em todas, mostre isso com justiça), Gn 1 e 2 como dois relatos, "façamos" (Gn 1.26) e a Trindade, a imagem de Deus, com quem Caim se casou, os filhos de Deus e os nefilins (Gn 6.1-4), as idades longas antes do dilúvio, o dilúvio global ou regional, a maldição de Canaã (Gn 9.25, e por que ela **nunca** justificou escravidão de povos), poligamia e pecados dos patriarcas narrados sem aprovação (Abraão, Jacó, Ló e as filhas, Judá), a circuncisão e o batismo (`pb: 1`).
3. Use `h` (contexto do antigo Oriente Próximo, sem tratar Gênesis como mito), `s` (símbolos), `cf` e, quando houver uma frase conferida, `q` (veja o campo `q`).
4. Trabalhe em partes (capítulos 1 a 11, 12 a 25, 26 a 36, 37 a 50) e envie ao terminar cada parte.

## Tarefa E (1.5): mais estudos pela Bíblia, com as dúvidas mais comuns

Arquivos já criados, vazios e ligados ao app. Comece pelos que vêm logo depois de Gênesis nos planos de leitura:

- Antigo Testamento: `notes-jo-livro.js` (Jó, ~30), `notes-exodo.js` (~50), `notes-levitico.js` (~25), `notes-numeros.js` (~25), `notes-deuteronomio.js` (~30), `notes-josue.js` (~20), `notes-juizes.js` (~20), `notes-1samuel.js` (~25), `notes-isaias.js` (~50), `notes-daniel.js` (~30), `notes-jonas.js` (~10).
- Novo Testamento: `notes-1tessalonicenses.js` (~15), `notes-1timoteo.js` (~20), `notes-2timoteo.js` (~15), `notes-1pedro.js` (~20), `notes-2pedro.js` (~12), `notes-1joao.js` (~20), `notes-judas.js` (~6).

Priorize o que o povo mais pergunta: por que Deus endureceu o coração de faraó, as leis do Levítico (o que vale hoje: lei moral, cerimonial e civil, CFW 19), a conquista de Canaã e o juízo sobre os cananeus, Jefté, o sofrimento de Jó, o Servo sofredor (Is 53), as 70 semanas de Daniel (com `v`), Jonas e o peixe, mulheres no ministério (1Tm 2, com respeito às posições), inspiração da Escritura (2Tm 3.16), Cristo pregando aos espíritos (1Pe 3.19), anjos que pecaram (2Pe 2.4; Jd 6), certeza da salvação (1Jo 5.13). Mostre a ligação com Cristo sempre que a passagem apontar para ele (o êxodo, a Páscoa, o maná, a rocha, a serpente de bronze, o tabernáculo, o Dia da Expiação, o profeta como Moisés).

## Como dividir em sessões do Claude Code

Cada sessão pega um bloco e envia ao terminar cada livro (ou cada parte de Gênesis):

0. Tarefa D: Gênesis (feita, 211 notas).
1. Tarefa A: Gênesis, Salmos, Mateus e Marcos (feita).
2. Tarefa A: Lucas, João e Atos feitos; falta terminar Romanos (51 de 70 notas).
3. Tarefa C: Apocalipse.
4. Tarefa B: 1 e 2 Coríntios, Gálatas e Efésios.
5. Tarefa B: Filipenses, Colossenses, Hebreus e Tiago.
6. Tarefa E: as cartas do Novo Testamento (1 Tessalonicenses, 1 e 2 Timóteo, 1 e 2 Pedro, 1 João e Judas).
7. Tarefa E: Jó, Êxodo, Levítico, Números e Deuteronômio.
8. Tarefa E: Josué, Juízes, 1 Samuel, Isaías, Daniel e Jonas.

No fim de cada sessão, informe quantas notas cada livro ficou tendo e o resultado de `node tools/validar.js`.
