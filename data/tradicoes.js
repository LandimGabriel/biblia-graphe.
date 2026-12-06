/* Bíblia Graphé — como as principais tradições protestantes entendem os temas em que divergem.
   notas: "livro:referência da nota" → tema (mostra a seção no painel de estudo daquele versículo). */
window.TRADICOES = {
  ordem: ['presbiteriana', 'batista', 'reformada', 'luterana', 'anglicana', 'metodista', 'pentecostal'],
  tradicoes: {
    presbiteriana: { nome: 'Presbiterianos', doc: 'Confissão de Westminster' },
    batista: { nome: 'Batistas', doc: 'Confissão de 1689 · Declaração da CBB' },
    reformada: { nome: 'Reformados continentais', doc: 'Confissão Belga · Heidelberg · Dort' },
    luterana: { nome: 'Luteranos', doc: 'Confissão de Augsburgo · Catecismo Menor' },
    anglicana: { nome: 'Anglicanos', doc: '39 Artigos de Religião' },
    metodista: { nome: 'Metodistas', doc: 'Artigos de Religião de Wesley' },
    pentecostal: { nome: 'Assembleia de Deus', doc: 'Declaração de Fé das ADs' },
  },
  temas: {
    batismo: {
      nome: 'o batismo', intro: 'Quem deve ser batizado, de que modo e o que o batismo significa.',
      pos: {
        presbiteriana: 'Sinal e selo da aliança da graça, que une o batizado a Cristo e à igreja visível. São batizados os que professam a fé e também os filhos de pais crentes, como os filhos de Abraão recebiam a circuncisão. A aspersão e a efusão são modos adequados (CFW 28).',
        batista: 'Ordenança para quem se arrependeu e professa fé pessoal em Cristo; por isso não se batizam bebês. O modo é a imersão, que retrata a morte, o sepultamento e a ressurreição com Cristo (1689, cap. 29).',
        reformada: 'Como os presbiterianos: o batismo é sinal e selo das promessas de Deus, e os filhos dos crentes o recebem por pertencerem à aliança (Catecismo de Heidelberg, P. 74; Confissão Belga, art. 34).',
        luterana: 'Não é apenas um sinal: pela Palavra unida à água, Deus concede o perdão dos pecados, livra da morte e do diabo e dá a salvação a todos os que creem. Os bebês são batizados (Catecismo Menor, IV; Confissão de Augsburgo, art. 9).',
        anglicana: 'Sinal de profissão de fé e também sinal da regeneração, pelo qual os que o recebem corretamente são enxertados na Igreja. O batismo de crianças deve ser mantido (39 Artigos, art. 27).',
        metodista: 'Sinal de profissão de fé e sinal da regeneração; o batismo de crianças é mantido na Igreja (Artigos de Religião, art. 17). Em geral, aceita-se aspersão, efusão ou imersão.',
        pentecostal: 'Ordenança para quem já creu, feita por imersão, em nome do Pai, do Filho e do Espírito Santo. É testemunho público da fé, não meio de salvação. Crianças pequenas não são batizadas, mas apresentadas ao Senhor.',
      },
    },
    ceia: {
      nome: 'a Ceia do Senhor', intro: 'O que acontece quando a igreja come o pão e bebe o cálice.',
      pos: {
        presbiteriana: 'Cristo está presente de modo real, mas espiritual: o pão e o vinho continuam sendo pão e vinho, e pela fé os crentes são alimentados pelo corpo e pelo sangue de Cristo, por ação do Espírito Santo (CFW 29.7).',
        batista: 'A Confissão de 1689 (30.7) ensina a mesma presença espiritual de Westminster. Muitos batistas hoje, porém, entendem a Ceia sobretudo como memorial e proclamação da morte de Cristo.',
        reformada: 'Presença espiritual: assim como o pão e o vinho sustentam o corpo, Cristo alimenta a alma com seu corpo e sangue, recebidos pela fé por obra do Espírito (Catecismo de Heidelberg, P. 75-79; Confissão Belga, art. 35).',
        luterana: 'Presença real: o verdadeiro corpo e sangue de Cristo estão presentes com o pão e o vinho e são recebidos por todos os que comungam, para o perdão dos pecados (Confissão de Augsburgo, art. 10; Catecismo Menor, VI).',
        anglicana: 'O corpo de Cristo é dado, recebido e comido na Ceia somente de modo celestial e espiritual, e o meio pelo qual é recebido é a fé. A transubstanciação é rejeitada (39 Artigos, art. 28).',
        metodista: 'Os Artigos de Wesley repetem o artigo anglicano: o corpo de Cristo é recebido de modo celestial e espiritual, pela fé, e a transubstanciação é rejeitada (art. 18). A Ceia é um meio de graça a ser buscado com frequência.',
        pentecostal: 'Ordenança memorial: o pão e o vinho são símbolos do corpo e do sangue de Cristo, celebrados pelos crentes em memória da sua morte até que ele venha.',
      },
    },
    eleicao: {
      nome: 'a eleição e a graça', intro: 'Por que alguns creem: a escolha de Deus e a resposta humana.',
      pos: {
        presbiteriana: 'Eleição incondicional: antes da fundação do mundo, Deus escolheu em Cristo um povo para a salvação, por pura graça, e não por prever fé ou obras. A fé é fruto da eleição, não sua causa (CFW 3.5; 10.2).',
        batista: 'A Confissão de 1689 ensina a mesma eleição incondicional de Westminster (cap. 3). A Declaração Doutrinária da Convenção Batista Brasileira afirma a eleição em Cristo pela graça, sem mérito humano, e destaca a responsabilidade de cada pessoa de crer.',
        reformada: 'Eleição incondicional, definida no Sínodo de Dort (1618-1619) contra os arminianos: Deus escolheu os seus por graça, a obra de Cristo é eficaz para eles, a graça vence a resistência do pecador e os santos perseveram (Cânones de Dort; Confissão Belga, art. 16).',
        luterana: 'Deus elegeu os seus para a salvação somente por graça, e isso é consolo para o crente. Mas os luteranos não ensinam que Deus predestinou alguém à condenação: quem se perde, perde-se por resistir à graça (Fórmula de Concórdia, art. 11).',
        anglicana: 'O artigo 17 afirma a predestinação para a vida, decretada antes da fundação do mundo, e a apresenta como consolo para os piedosos. Há anglicanos de leitura mais calvinista e outros de leitura mais arminiana.',
        metodista: 'Visão arminiana: pela graça preveniente, Deus capacita todas as pessoas a responder ao evangelho; a eleição é em Cristo e está ligada à fé que Deus conhece de antemão. A graça pode ser resistida (João Wesley).',
        pentecostal: 'Visão arminiana: Deus quer que todos se salvem, a graça é oferecida a todos e pode ser rejeitada; a eleição é em Cristo, e eleitos são os que nele creem.',
      },
    },
    perseveranca: {
      nome: 'a segurança da salvação', intro: 'Quem verdadeiramente crê pode perder a salvação?',
      pos: {
        presbiteriana: 'Não. Os que Deus chamou eficazmente e justificou não podem cair total nem finalmente do estado de graça. Perseverarão até o fim, não por força própria, mas pela fidelidade de Deus e pela intercessão de Cristo (CFW 17).',
        batista: 'Não. A Confissão de 1689 (cap. 17) ensina a perseverança dos santos, e a segurança da salvação dos regenerados é uma das convicções mais comuns entre os batistas.',
        reformada: 'Não. Deus preserva os seus: eles podem cair em pecados graves, mas não perdem a fé por completo e são restaurados (Cânones de Dort, cap. 5).',
        luterana: 'É possível cair. O crente tem plena certeza da salvação em Cristo, mas pode cair da graça pela incredulidade e pelo pecado deliberado, e ser restaurado pelo arrependimento (Confissão de Augsburgo, art. 12).',
        anglicana: 'O artigo 16 ensina que, depois de receber o Espírito Santo, é possível afastar-se da graça e cair em pecado, e também levantar-se de novo pelo arrependimento. Há anglicanos calvinistas e arminianos neste ponto.',
        metodista: 'É possível cair. O crente pode afastar-se da graça e se perder se abandonar a fé; por isso a vida cristã exige vigilância e busca contínua da santificação (Artigos de Religião, art. 12).',
        pentecostal: 'É possível perder. A salvação é segura para quem permanece em Cristo, mas pode ser perdida por quem o abandona deliberadamente.',
      },
    },
    governo: {
      nome: 'o governo da igreja', intro: 'Quem governa a igreja local e como as igrejas se relacionam.',
      pos: {
        presbiteriana: 'Governo por presbíteros eleitos pela igreja, reunidos em concílios: conselho da igreja local, presbitério, sínodo e supremo concílio. As decisões dos concílios maiores valem para as igrejas (CFW 31).',
        batista: 'Governo congregacional: cada igreja local é autônoma, e a assembleia dos membros tem a palavra final, sob a liderança de pastores e diáconos. As igrejas cooperam em associações e convenções, que não têm autoridade sobre elas (1689, cap. 26).',
        reformada: 'Governo presbiteral-sinodal, com pastores, presbíteros e diáconos, e igrejas ligadas por classes e sínodos (Confissão Belga, art. 30-32).',
        luterana: 'A Confissão de Augsburgo exige ministros chamados de forma regular para pregar e administrar os sacramentos (art. 14), mas não fixa um modelo único: há igrejas luteranas com bispos e outras com governo sinodal, como no Brasil.',
        anglicana: 'Governo episcopal, com bispos, presbíteros e diáconos; o bispo ordena os ministros e supervisiona as igrejas da diocese (39 Artigos, art. 36).',
        metodista: 'Governo conexional: as igrejas são ligadas por conferências, com bispos que supervisionam e nomeiam os pastores para as igrejas locais.',
        pentecostal: 'Cada igreja ou ministério é dirigido por um pastor-presidente, com presbíteros, evangelistas e diáconos, e se liga a convenções estaduais e nacionais. O modelo varia entre os ministérios.',
      },
    },
    dons: {
      nome: 'os dons do Espírito', intro: 'Línguas, profecia e curas continuam hoje? O que é o batismo no Espírito Santo?',
      pos: {
        presbiteriana: 'Predomina o cessacionismo: os dons de revelação e de sinais confirmaram o ministério dos apóstolos e cessaram com a conclusão das Escrituras (CFW 1.1, 1.6). Todo crente recebe o Espírito na conversão. Há também presbiterianos continuístas, que creem que os dons continuam, sem acrescentar nada à Bíblia.',
        batista: 'Há batistas cessacionistas e continuístas. Em geral, não veem o batismo no Espírito como uma segunda experiência: todo crente é batizado no Espírito ao se unir a Cristo (1Co 12.13). Existem também igrejas batistas renovadas, abertas aos dons.',
        reformada: 'Majoritariamente cessacionista quanto aos dons de revelação, com ênfase na Palavra e nos sacramentos como meios ordinários da graça.',
        luterana: 'A ênfase está nos meios da graça, a Palavra e os sacramentos, pelos quais o Espírito age. Os luteranos confessionais desconfiam de buscar experiências espirituais fora da Palavra; há também correntes carismáticas no luteranismo.',
        anglicana: 'Posição variada: há anglicanos tradicionais e um movimento carismático forte, sobretudo na África e na América Latina.',
        metodista: 'Wesley valorizava a experiência do Espírito e a santificação. Muitas igrejas metodistas, inclusive no Brasil, são abertas aos dons espirituais, com ênfases diferentes.',
        pentecostal: 'Continuísta: todos os dons de 1Coríntios 12 continuam hoje. O batismo no Espírito Santo é uma experiência distinta e posterior à conversão, que dá poder para testemunhar, e tem como evidência inicial o falar em línguas.',
      },
    },
    sabado: {
      nome: 'o dia de descanso', intro: 'Como o quarto mandamento se aplica ao cristão.',
      pos: {
        presbiteriana: 'Sábado cristão: o quarto mandamento é moral e permanente. Desde a ressurreição, o dia de descanso passou a ser o domingo, o Dia do Senhor, dedicado ao culto e às obras de necessidade e misericórdia (CFW 21.7-8).',
        batista: 'A Confissão de 1689 (22.7-8) ensina o mesmo que Westminster. Muitos batistas hoje veem o domingo como dia de culto e descanso, sem a observância estrita do sábado.',
        reformada: 'O Catecismo de Heidelberg (P. 103) resume o mandamento em participar fielmente do culto no dia de descanso e em descansar das más obras todos os dias, começando já nesta vida o descanso eterno.',
        luterana: 'O culto no domingo é um costume da igreja ligado à ressurreição, e não uma obrigação da lei de Moisés; o cristão é livre quanto aos dias, mas deve ouvir e honrar a Palavra (Confissão de Augsburgo, art. 28; Catecismo Menor).',
        anglicana: 'O domingo é o Dia do Senhor, dia de culto e de descanso; a guarda do dia é valorizada, em geral com menos rigor que entre os puritanos.',
        metodista: 'O domingo é o Dia do Senhor, dedicado ao culto e às boas obras; Wesley defendia uma guarda séria do dia.',
        pentecostal: 'O domingo é o dia de culto, por causa da ressurreição; rejeita-se a obrigação de guardar o sábado do sétimo dia.',
      },
    },
    fim: {
      nome: 'a volta de Cristo e o milênio', intro: 'A segunda vinda, o juízo e o reino de mil anos de Apocalipse 20.',
      pos: {
        presbiteriana: 'Cristo voltará de modo visível para ressuscitar os mortos, julgar o mundo e consumar o reino (CFW 33). Quanto ao milênio, predominam o amilenismo (o milênio é o reinado atual de Cristo) e o pós-milenismo.',
        batista: 'Os batistas variam: há amilenistas, pré-milenistas históricos e pré-milenistas dispensacionalistas, que esperam o arrebatamento da Igreja antes da Grande Tribulação. A Confissão de 1689 afirma a volta visível e o juízo final (cap. 32).',
        reformada: 'Predomina o amilenismo: o milênio representa o reinado de Cristo desde a sua ressurreição até a sua volta, quando haverá o juízo final (Confissão Belga, art. 37).',
        luterana: 'Amilenista: a Confissão de Augsburgo (art. 17) rejeita a ideia de um reino terreno dos santos antes da ressurreição dos mortos; Cristo voltará para o juízo final.',
        anglicana: 'Afirmam a volta de Cristo e o juízo final, como nos Credos; não há posição oficial sobre o milênio, e predomina a leitura amilenista.',
        metodista: 'Afirmam a volta de Cristo e o juízo final; não há posição oficial sobre o milênio.',
        pentecostal: 'Pré-milenista e dispensacionalista: arrebatamento da Igreja antes da Grande Tribulação, volta visível de Cristo e reino literal de mil anos na terra.',
      },
    },
  },
  notas: {
    '39:3:13-17': 'batismo', '43:2:38-39': 'batismo', '43:16:31-34': 'batismo', '40:10:13-16': 'batismo', '44:6:3-4': 'batismo', '0:17:9-14': 'batismo',
    '39:26:26-29': 'ceia', '41:22:19-20': 'ceia', '42:6:53-56': 'ceia',
    '43:13:48': 'eleicao', '44:8:29-30': 'eleicao', '44:9:10-13': 'eleicao', '44:9:14-18': 'eleicao', '42:6:37': 'eleicao', '42:6:44': 'eleicao', '39:20:28': 'eleicao',
    '42:10:27-29': 'perseveranca', '41:22:31-32': 'perseveranca', '44:8:35-39': 'perseveranca',
    '43:14:23': 'governo', '43:15:1-29': 'governo', '39:18:15-20': 'governo',
    '43:2:1-4': 'dons', '43:8:14-17': 'dons', '43:19:1-7': 'dons',
    '40:2:27-28': 'sabado', '0:2:2-3': 'sabado', '44:14:5-6': 'sabado',
    '39:24:34': 'fim',
  },
};

/* ---------- 1.4: católicos, ortodoxos e os pontos em que a Reforma diverge de Roma ----------
   pos.catolica e pos.ortodoxa: a posição de cada igreja, descrita com fidelidade às suas fontes.
   contra: controvérsias, com a resposta bíblica dada pelos reformadores e pelas confissões protestantes. */
(function (T) {
  Object.assign(T.tradicoes, {
    protestantes: { nome: 'Protestantes', doc: 'Pontos em que presbiterianos, batistas, reformados, luteranos, anglicanos, metodistas e pentecostais concordam' },
    catolica: { nome: 'Igreja Católica Romana', doc: 'Concílio de Trento · Catecismo da Igreja Católica', fora: 1 },
    ortodoxa: { nome: 'Igreja Ortodoxa', doc: 'Sete concílios ecumênicos · Confissão de Dositeu (1672)', fora: 1 },
  });
  T.ordemFora = ['catolica', 'ortodoxa'];
  T.aviso = 'Estas igrejas são descritas com respeito, a partir dos seus próprios documentos; muitos de seus membros são pessoas sinceras e tementes a Deus. A Bíblia Graphé é fiel à Reforma e, em cada controvérsia, mostra por que os protestantes entendem que esses ensinos não têm base nas Escrituras ou as contradizem.';
  const add = (id, o) => { const t = T.temas[id]; Object.assign(t.pos, o.pos || {}); if (o.contra) t.contra = o.contra; if (o.chaves) t.chaves = o.chaves; };
  add('batismo', {
    pos: {
      catolica: 'Sacramento necessário para a salvação: pelo próprio rito realizado (*ex opere operato*), apaga o pecado original e todos os pecados, faz nascer de novo e incorpora à Igreja. Batizam-se os bebês, por imersão ou infusão (Catecismo, 1213, 1257, 1263).',
      ortodoxa: 'O batismo regenera e une a Cristo. É feito por tríplice imersão, também em bebês, que logo em seguida recebem a crismação e a comunhão.',
    },
    contra: [{ ponto: 'O batismo, pelo próprio rito, apaga os pecados e faz nascer de novo, e por isso é necessário para a salvação.', resposta: 'A Escritura liga a salvação à fé em Cristo, e o batismo a acompanha como sinal e selo, não como causa. Abraão foi justificado antes de receber a circuncisão, que era o sinal da justiça que já tinha pela fé (Rm 4.9-11). O ladrão na cruz foi salvo sem ser batizado. Paulo distingue batizar de anunciar o evangelho, que é o que salva (1Co 1.17-18), e Pedro esclarece que o que salva não é a água que lava a sujeira do corpo, mas a resposta de uma boa consciência para com Deus, pela ressurreição de Cristo (1Pe 3.21).', refs: 'Rm 4.9-11; Lc 23.42-43; 1Co 1.17-18; 1Pe 3.21; Ef 2.8-9; At 10.44-48' }],
  });
  add('ceia', {
    pos: {
      catolica: 'Transubstanciação: na consagração, toda a substância do pão e do vinho se converte no corpo e no sangue de Cristo, permanecendo só a aparência. A missa torna presente o sacrifício da cruz, oferecido de modo incruento em propiciação pelos vivos e pelos mortos, e a hóstia consagrada é adorada (Trento, sessões 13 e 22; Catecismo, 1366-1367, 1376-1378).',
      ortodoxa: 'O pão e o vinho são realmente transformados no corpo e no sangue de Cristo, embora a Igreja evite explicar o modo com termos filosóficos. A Divina Liturgia é um sacrifício incruento. Usa pão fermentado, e todos, inclusive as crianças batizadas, comungam do pão e do cálice.',
    },
    contra: [
      { ponto: 'Transubstanciação: o pão e o vinho deixam de existir e se tornam o corpo físico de Cristo.', resposta: 'Quando Jesus disse "isto é o meu corpo", ele estava à mesa com o seu corpo, e falava como em "eu sou a porta" ou "a pedra era Cristo": o sinal recebe o nome da coisa significada (1Co 10.4). Depois da consagração, Paulo continua chamando o elemento de pão (1Co 11.26-28). E o corpo glorificado de Cristo está no céu até a sua volta (At 3.21), de onde ele nos alimenta pelo Espírito.', refs: '1Co 11.23-28; 1Co 10.4; Jo 10.9; At 3.21; Jo 6.63' },
      { ponto: 'A missa é sacrifício propiciatório, oferecido continuamente pelos vivos e pelos mortos.', resposta: 'Hebreus insiste que Cristo se ofereceu "uma vez por todas" e que, por uma única oferta, aperfeiçoou para sempre os que são santificados. "Onde há remissão destes, já não há oferta pelo pecado." A Ceia é memória e comunhão desse sacrifício único e completo, não a sua repetição.', refs: 'Hb 7.27; Hb 9.25-28; Hb 10.10-18; Jo 19.30' },
    ],
  });
  add('eleicao', {
    pos: {
      catolica: 'Deus predestina para a glória por graça, mas não predestina ninguém ao inferno; a liberdade humana coopera com a graça, que pode ser aceita ou recusada. Dentro da Igreja convivem escolas diferentes, como tomistas e molinistas (Catecismo, 600, 1037).',
      ortodoxa: 'Sinergia: a salvação é cooperação entre a graça de Deus e a vontade livre do homem. Rejeita a predestinação incondicional; Deus predestina conforme prevê a resposta de cada um.',
    },
  });
  add('perseveranca', {
    pos: {
      catolica: 'A graça santificante é perdida pelo pecado mortal e recuperada pelo sacramento da penitência (confissão). Ninguém pode ter certeza infalível da própria salvação, a não ser por revelação especial (Trento, sessão 6; Catecismo, 1033, 1446, 1861).',
      ortodoxa: 'A salvação é um caminho de toda a vida, a deificação (*theosis*); é possível cair, e a certeza da salvação é vista com cautela.',
    },
    contra: [{ ponto: 'O pecado mortal faz perder a salvação, e o cristão não pode ter certeza dela.', resposta: 'João escreveu "para que saibais que tendes a vida eterna". Quem está em Cristo não está mais sob condenação, foi aperfeiçoado para sempre pela única oferta de Cristo e é guardado pelo poder de Deus. A segurança não está em nossa constância, mas na obra e na intercessão de Cristo.', refs: '1Jo 5.11-13; Rm 8.1; Rm 8.33-39; Hb 10.14; Jo 10.27-29; 1Pe 1.3-5' }],
  });
  add('governo', {
    pos: {
      catolica: 'Governo hierárquico: o papa, bispo de Roma e sucessor de Pedro, tem poder pleno, supremo e universal sobre a Igreja; os bispos governam as dioceses em comunhão com ele (Catecismo, 880-892). Veja o tema "o papa e a autoridade de Pedro".',
      ortodoxa: 'Bispos em sucessão apostólica, em igrejas autocéfalas (independentes) unidas na mesma fé. O patriarca de Constantinopla é o primeiro entre iguais, sem jurisdição sobre as demais; a autoridade maior está nos concílios.',
    },
  });
  add('dons', {
    pos: {
      catolica: 'Os carismas continuam, e a Renovação Carismática Católica é reconhecida. A Igreja também aprova milagres ligados aos santos e algumas aparições de Maria, consideradas revelações privadas.',
      ortodoxa: 'Os dons continuam, sobretudo na vida dos santos e dos monges, mas a Igreja desconfia do entusiasmo e valoriza a sobriedade espiritual e a liturgia.',
    },
    contra: [{ ponto: 'Aparições de Maria e revelações privadas trazendo novas mensagens e devoções.', resposta: 'Deus falou de modo final no Filho, e a fé foi entregue aos santos "de uma vez por todas". Toda mensagem, ainda que de um anjo, deve ser julgada pelo evangelho já recebido; e as Escrituras bastam para tornar o homem de Deus perfeito.', refs: 'Hb 1.1-2; Jd 3; Gl 1.8; 2Tm 3.16-17; Dt 18.10-12' }],
  });
  add('sabado', {
    pos: {
      catolica: 'O domingo é o dia do Senhor; participar da missa no domingo e nos dias santos de guarda é preceito da Igreja (Catecismo, 2180-2181).',
      ortodoxa: 'O domingo é celebrado como o dia da ressurreição, com a Divina Liturgia; o sábado também conserva lugar especial no calendário litúrgico.',
    },
  });
  add('fim', {
    pos: {
      catolica: 'Amilenista: rejeita o reino milenar terreno (Catecismo, 676). Ensina um juízo particular logo após a morte, o purgatório para os que precisam de purificação, a volta de Cristo e o juízo final.',
      ortodoxa: 'Amilenista: Cristo voltará para julgar os vivos e os mortos. Não aceita o purgatório como Roma o define, mas ora pelos mortos à espera da ressurreição.',
    },
  });
  Object.assign(T.temas, {
    justificacao: {
      nome: 'a justificação', intro: 'Como o pecador é aceito por Deus: somente pela fé, ou pela fé com as obras e os sacramentos?',
      pos: {
        protestantes: 'Somente pela fé (*sola fide*): Deus perdoa os pecados e aceita o pecador como justo apenas por causa da justiça de Cristo, imputada (creditada) a ele e recebida somente pela fé. As boas obras são fruto da justificação, nunca a sua causa (Confissão de Augsburgo, art. 4; CFW 11; Catecismo de Heidelberg, P. 60).',
        catolica: 'A justificação é a infusão da graça que torna a pessoa justa por dentro. Começa no batismo, cresce pelas boas obras feitas na graça, que merecem aumento de graça e a vida eterna, pode ser perdida pelo pecado mortal e recuperada pela confissão. O Concílio de Trento condenou quem ensina que somos justificados somente pela fé (sessão 6, cânones 9, 11, 24 e 32; Catecismo, 1989-1992, 2010). A Declaração Conjunta com os luteranos (1999) aproximou a linguagem, mas não revogou Trento.',
        ortodoxa: 'Usa pouco a linguagem de tribunal. Entende a salvação como cura e deificação (*theosis*), participação na natureza divina (2Pe 1.4), pela cooperação entre a graça e o esforço humano. Rejeita o "somente pela fé" (Confissão de Dositeu, decreto 13).',
      },
      contra: [
        { ponto: 'A justificação é uma justiça infundida, que cresce pelas obras e pode ser merecida.', resposta: 'Na Bíblia, "justificar" é declarar justo num tribunal, o oposto de condenar (Dt 25.1; Rm 8.33-34). Deus "justifica o ímpio" sem obras, creditando-lhe justiça (Rm 4.5-8). A justiça que salva não é nossa, mas a que vem de Deus pela fé em Cristo (Fp 3.9), porque ele, que não conheceu pecado, foi feito pecado por nós (2Co 5.21). E se fosse pelas obras, "a graça já não seria graça" (Rm 11.6).', refs: 'Rm 3.21-28; Rm 4.4-8; Rm 11.6; Gl 2.16; Fp 3.8-9; 2Co 5.21; Ef 2.8-9' },
        { ponto: 'Tiago 2.24 mostra que a pessoa é justificada pelas obras, e não somente pela fé.', resposta: 'Tiago combate uma fé apenas de palavras, que não produz nada (Tg 2.14-17), e mostra que a fé verdadeira se prova pelas obras. Abraão foi declarado justo pela fé em Gênesis 15.6, muitos anos antes de oferecer Isaque (Gn 22), ato que demonstrou a fé que ele já tinha. Paulo e Tiago combatem erros diferentes: a fé que justifica nunca está sozinha, mas só ela justifica.', refs: 'Tg 2.14-26; Gn 15.6; Rm 4.1-3; Gl 5.6; Ef 2.10' },
      ],
    },
    escritura: {
      nome: 'a Escritura e a tradição', intro: 'Qual é a autoridade final da fé: só a Bíblia, ou a Bíblia junto com a Tradição e o Magistério?',
      pos: {
        protestantes: 'Somente a Escritura (*sola Scriptura*): a Bíblia é a única regra infalível de fé e prática, suficiente e clara no necessário para a salvação. Credos, concílios e pais da igreja têm valor, mas estão sempre abaixo dela e são julgados por ela. O cânon é de 66 livros; luteranos e anglicanos leem os apócrifos para edificação, mas não os usam para firmar doutrina (CFW 1; Confissão Belga, art. 6-7; 39 Artigos, art. 6).',
        catolica: 'Escritura e Tradição formam um único depósito da fé e devem ser recebidas com igual reverência; o Magistério (o papa e os bispos em comunhão com ele) é quem interpreta com autoridade (Dei Verbum, 9-10; Catecismo, 80-85, 95). O cânon inclui os deuterocanônicos (Tobias, Judite, Sabedoria, Eclesiástico, Baruc, 1 e 2 Macabeus e acréscimos a Ester e Daniel), definidos em Trento (1546).',
        ortodoxa: 'A Escritura é lida dentro da Tradição viva da Igreja: concílios ecumênicos, pais, liturgia e ícones. O cânon do Antigo Testamento é ainda maior que o católico, embora alguns livros sejam tidos como "lidos na igreja" e não no mesmo nível.',
      },
      contra: [
        { ponto: 'A Tradição tem a mesma autoridade da Escritura, e só o Magistério pode interpretá-la.', resposta: 'Jesus julgou as tradições dos líderes religiosos pela Escritura e condenou as que a anulavam (Mc 7.8-13). Os bereanos conferiam até o ensino de um apóstolo com as Escrituras e foram elogiados (At 17.11). A Escritura basta para tornar o homem de Deus perfeito (2Tm 3.16-17), e a fé foi entregue aos santos de uma vez por todas (Jd 3). As "tradições" de 2 Tessalonicenses 2.15 são o ensino dos apóstolos, que hoje temos registrado no Novo Testamento, e não doutrinas definidas séculos depois.', refs: 'Mc 7.8-13; At 17.11; 2Tm 3.15-17; Jd 3; Is 8.20; Gl 1.8' },
        { ponto: 'Os livros deuterocanônicos (apócrifos) são Escritura inspirada.', resposta: 'Esses livros não faziam parte da Bíblia hebraica que Jesus e os apóstolos receberam, as Escrituras confiadas aos judeus (Rm 3.2), dividida em Lei, Profetas e Salmos (Lc 24.44). O Novo Testamento nunca os cita como Escritura. Jerônimo, tradutor da Vulgata, os distinguiu dos livros canônicos, e o próprio autor de 2 Macabeus pede desculpas se seu relato estiver fraco (2Mc 15.38), algo estranho a um texto inspirado.', refs: 'Rm 3.1-2; Lc 24.44; Mt 23.35' },
      ],
    },
    papado: {
      nome: 'o papa e a autoridade de Pedro', intro: 'Cristo deu a Pedro e aos seus sucessores o governo de toda a Igreja?',
      pos: {
        protestantes: 'Cristo é o único cabeça da Igreja (Ef 1.22; Cl 1.18). Pedro foi um apóstolo de destaque e o primeiro a pregar a judeus e gentios, mas não recebeu um poder que passasse a sucessores. A autoridade dos apóstolos permanece hoje no ensino deles, registrado nas Escrituras (CFW 25.6; 1689, 26.4).',
        catolica: 'Jesus fez de Pedro a pedra sobre a qual edificou a Igreja e lhe deu as chaves do Reino. O bispo de Roma é seu sucessor, tem o primado sobre toda a Igreja e, quando define solenemente (*ex cathedra*) uma doutrina de fé ou de moral, é infalível (Concílio Vaticano I, 1870; Catecismo, 881-882, 891).',
        ortodoxa: 'Honra Pedro e reconhece que Roma teve primazia de honra antes da separação de 1054, mas rejeita a jurisdição universal e a infalibilidade do papa. A autoridade maior está nos concílios ecumênicos e no consenso dos bispos.',
      },
      contra: [
        { ponto: 'Pedro é a pedra da Igreja, e o papa herda o seu primado.', resposta: 'Os protestantes leem "esta pedra" de modos diferentes (a confissão de Pedro, o próprio Cristo, ou Pedro como primeiro pregador), mas nenhum texto fala em sucessores de Pedro, nem em Roma. As chaves de ligar e desligar também foram dadas aos discípulos (Mt 18.18). Pedro se chama "presbítero com eles" e aponta Cristo como a pedra (1Pe 5.1; 2.4-8). Paulo o repreendeu em público (Gl 2.11-14), e no concílio de Jerusalém foi Tiago quem deu a palavra final (At 15.13-21). O fundamento da Igreja é Cristo, com os apóstolos e profetas (1Co 3.11; Ef 2.20).', refs: 'Mt 16.13-20; Mt 18.18; 1Pe 5.1-4; 1Pe 2.4-8; Gl 2.11-14; At 15.13-21; Ef 2.19-22' },
        { ponto: 'O papa é infalível quando define doutrina.', resposta: 'Só a Palavra de Deus é infalível (Jo 17.17). Todo ensino humano, mesmo de apóstolos e anjos, deve ser provado por ela (Gl 1.8; 1Ts 5.21). A própria história mostra papas que erraram em doutrina: o papa Honório I foi condenado como herege pelo Terceiro Concílio de Constantinopla (681).', refs: 'Jo 17.17; Gl 1.6-9; 1Ts 5.21; At 17.11' },
      ],
    },
    maria: {
      nome: 'Maria', intro: 'Como honrar a mãe do Senhor sem ultrapassar o que a Bíblia ensina?',
      pos: {
        protestantes: 'Maria é bem-aventurada entre as mulheres, exemplo de fé e de obediência ("cumpra-se em mim segundo a tua palavra"), e mãe do Senhor; os reformadores aceitavam o título "mãe de Deus" no sentido do Concílio de Éfeso (431), porque o filho dela é Deus. Todos confessam a concepção virginal. Lutero e Calvino ainda mantinham a virgindade perpétua, mas a maioria dos protestantes hoje entende que Maria teve outros filhos. Rejeitam a imaculada conceição, a assunção como dogma, a intercessão de Maria e o culto a ela.',
        catolica: 'Maria é Mãe de Deus, sempre virgem, concebida sem pecado original (dogma da Imaculada Conceição, 1854) e elevada ao céu em corpo e alma (dogma da Assunção, 1950). É invocada como advogada, auxiliadora e medianeira, e recebe uma veneração especial, que a Igreja distingue da adoração devida só a Deus (Catecismo, 491-493, 966-971).',
        ortodoxa: 'Maria é a *Theotókos* (Mãe de Deus), sempre virgem, honrada acima dos querubins e serafins; a Igreja celebra a sua dormição e trasladação ao céu. Não aceita o dogma católico da Imaculada Conceição, mas a considera sem pecado pessoal, e a invoca na liturgia.',
      },
      contra: [
        { ponto: 'Maria foi concebida sem pecado e viveu sem pecado.', resposta: 'Maria chama Deus de "meu Salvador" (Lc 1.47), e só pecadores precisam de salvador. A Bíblia afirma que todos pecaram, com a única exceção de Cristo (Rm 3.23; Hb 4.15). Depois do parto, Maria ofereceu o sacrifício de purificação previsto na Lei (Lc 2.22-24; Lv 12.6-8).', refs: 'Lc 1.46-47; Rm 3.23; Hb 4.15; Lc 2.22-24' },
        { ponto: 'Maria intercede por nós e deve ser invocada como medianeira.', resposta: 'Há "um só Mediador entre Deus e os homens, Cristo Jesus, homem" (1Tm 2.5), que vive sempre para interceder pelos que por ele se chegam a Deus (Hb 7.25). Temos acesso direto ao trono da graça (Hb 4.16). Quando uma mulher louvou o ventre de Maria, Jesus respondeu: "Antes, bem-aventurados os que ouvem a palavra de Deus e a guardam" (Lc 11.27-28).', refs: '1Tm 2.5; Hb 7.25; Hb 4.14-16; Lc 11.27-28; Jo 2.5' },
        { ponto: 'Maria permaneceu sempre virgem e Jesus não teve irmãos.', resposta: 'Mateus diz que José "não a conheceu enquanto ela não deu à luz um filho" (Mt 1.25), e os Evangelhos falam várias vezes dos irmãos e irmãs de Jesus, citando seus nomes (Mt 13.55-56; Jo 7.5; Gl 1.19). Mesmo os reformadores que mantinham a virgindade perpétua não a tinham como dogma necessário à fé.', refs: 'Mt 1.24-25; Mt 13.55-56; Mc 6.3; Jo 7.3-5; Gl 1.19' },
      ],
    },
    santos: {
      nome: 'os santos, as imagens e as relíquias', intro: 'Podemos pedir a intercessão dos santos que já morreram e venerar imagens?',
      pos: {
        protestantes: 'Todos os que estão em Cristo são santos (1Co 1.2; Fp 1.1). Os fiéis do passado são lembrados como exemplo (Hb 11; 13.7), mas não são invocados. Os reformados retiram imagens do culto por causa do segundo mandamento; os luteranos admitem imagens como ilustração, sem veneração.',
        catolica: 'Os santos canonizados intercedem pelos fiéis e podem ser invocados. É lícito venerar (prestar honra, *dulia*) os santos, suas imagens e relíquias, distinguindo isso da adoração (*latria*), devida só a Deus: a honra dada à imagem passa a quem ela representa (Segundo Concílio de Niceia, 787; Trento, sessão 25; Catecismo, 956, 2132).',
        ortodoxa: 'Os ícones são parte central da fé e do culto, venerados com beijos, velas e inclinações, como definiu o Segundo Concílio de Niceia. Os santos e a Theotókos são invocados na liturgia e nas orações.',
      },
      contra: [
        { ponto: 'Orar aos santos que já morreram para que intercedam por nós.', resposta: 'Em toda a Bíblia a oração é dirigida somente a Deus. A Lei proíbe consultar os mortos (Dt 18.10-12). Os apóstolos e os anjos recusaram honra religiosa (At 10.25-26; At 14.14-15; Ap 19.10; Ap 22.8-9). Temos um único Mediador e livre acesso ao Pai por meio dele.', refs: '1Tm 2.5; Hb 4.14-16; Dt 18.10-12; At 10.25-26; Ap 19.10; Mt 6.9' },
        { ponto: 'Venerar imagens, ícones e relíquias.', resposta: 'O segundo mandamento proíbe tanto fazer imagens para o culto quanto curvar-se diante delas (Êx 20.4-5). No Sinai o povo não viu forma alguma, justamente para não fazer imagens (Dt 4.15-19). Quando a serpente de bronze, feita por ordem de Deus, virou objeto de culto, o rei Ezequias a destruiu e foi elogiado (2Rs 18.3-4). Deus é Espírito e quer ser adorado em espírito e em verdade (Jo 4.24).', refs: 'Êx 20.4-6; Dt 4.15-19; 2Rs 18.3-4; Jo 4.23-24; 1Jo 5.21' },
      ],
    },
    purgatorio: {
      nome: 'o purgatório e a oração pelos mortos', intro: 'O que acontece com o crente que morre, e podemos ajudá-lo com orações e missas?',
      pos: {
        protestantes: 'Não existe purgatório. Ao morrer, a alma do crente, aperfeiçoada em santidade, vai imediatamente para a presença de Cristo; o sangue dele purifica de todo pecado. Por isso não se ora pelos mortos nem existem indulgências, cuja venda foi o estopim das 95 teses de Lutero, em 1517 (CFW 32.1; Breve Catecismo, P. 37; 39 Artigos, art. 22).',
        catolica: 'Os que morrem na graça de Deus, mas ainda não completamente purificados, passam depois da morte por uma purificação, o purgatório. As orações, as missas e as indulgências aplicadas pelos mortos os ajudam (Catecismo, 1030-1032, 1471, 1479). Cita 2 Macabeus 12.46, 1 Coríntios 3.15 e Mateus 12.32.',
        ortodoxa: 'Não aceita o purgatório nem as indulgências como Roma os ensina, mas ora pelos mortos e crê que, no estado intermediário, as orações da Igreja os beneficiam até a ressurreição.',
      },
      contra: [
        { ponto: 'Os salvos precisam passar por uma purificação após a morte.', resposta: 'Cristo "fez a purificação dos pecados" (Hb 1.3) e "com uma única oferta aperfeiçoou para sempre os que estão sendo santificados" (Hb 10.14). Para os que estão em Cristo não há condenação nenhuma (Rm 8.1). O ladrão arrependido ouviu: "hoje estarás comigo no paraíso" (Lc 23.43), e Paulo diz que deixar o corpo é habitar com o Senhor (2Co 5.8; Fp 1.23). O fogo de 1 Coríntios 3.15 prova as obras dos que edificam a igreja no dia do juízo; não é um lugar de purificação das almas. E 2 Macabeus não faz parte das Escrituras.', refs: 'Hb 1.3; Hb 10.14; Rm 8.1; Lc 23.42-43; 2Co 5.6-8; Fp 1.21-23; 1Jo 1.7' },
        { ponto: 'As indulgências e as missas diminuem as penas pelos pecados.', resposta: 'O perdão é dado de graça, "sem dinheiro e sem preço" (Is 55.1; Rm 3.24). Quando Simão quis comprar um dom de Deus, Pedro o repreendeu duramente (At 8.20). A pena dos nossos pecados foi paga inteiramente por Cristo: "Está consumado" (Jo 19.30).', refs: 'Is 55.1; Rm 3.24; At 8.18-24; Jo 19.30; Cl 2.13-14' },
      ],
    },
  });
  T.grupos = [
    { nome: 'Onde os protestantes divergem entre si', temas: ['batismo', 'ceia', 'eleicao', 'perseveranca', 'governo', 'dons', 'sabado', 'fim'] },
    { nome: 'Onde a Reforma diverge de Roma e do Oriente', temas: ['justificacao', 'escritura', 'papado', 'maria', 'santos', 'purgatorio'] },
  ];
  Object.assign(T.notas, {
    '39:16:13-20': 'papado', '41:1:26-38': 'maria', '41:1:46-55': 'maria', '39:13:55-56': 'maria', '40:6:3': 'maria',
    '0:15:6': 'justificacao', '44:3:24-26': 'justificacao', '44:3:28': 'justificacao', '44:4:3-5': 'justificacao', '44:5:1': 'justificacao', '41:18:9-14': 'justificacao',
    '43:17:11': 'escritura', '40:7:1-23': 'escritura', '42:5:39': 'escritura', '41:23:39-43': 'purgatorio', '41:16:19-31': 'purgatorio',
    '42:4:23-24': 'santos', '39:27:51': 'santos',
  });
})(window.TRADICOES);
