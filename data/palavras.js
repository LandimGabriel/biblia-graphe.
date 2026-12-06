/* Bíblia Graphé — palavras-chave do original para comparação.
   ocorre: versículos em que a palavra fica sublinhada no texto (w = formas em português que podem aparecer nas traduções). */
window.PALAVRAS = [
{ id:'adelphos', orig:'ἀδελφός', tl:'adelphós', strong:'G80', pt:'irmão',
  resumo:'Significa literalmente "do mesmo ventre". No NT cobre um leque de relações: irmão de sangue, meio-irmão, compatriota e irmão na fé. O contexto decide o sentido em cada caso.',
  sentidos:[
    { t:'Irmão de sangue', d:'Filhos dos mesmos pais: Pedro e André, Tiago e João.', x:'Mt 4.18; Mt 4.21; Jo 1.40-41' },
    { t:'Os irmãos de Jesus', d:'Os Evangelhos citam quatro irmãos pelo nome (Tiago, José, Simão e Judas) e "irmãs", sempre junto de Maria, a mãe.', x:'Mt 12.46-47; Mt 13.55-56; Mc 6.3; Jo 2.12; Jo 7.3-5; At 1.14; Gl 1.19' },
    { t:'Compatriota', d:'Pedro chama os judeus de "irmãos", e Paulo fala dos israelitas como seus "irmãos segundo a carne".', x:'At 2.29; At 3.17; Rm 9.3' },
    { t:'Irmão na fé', d:'Os discípulos que fazem a vontade do Pai são os irmãos de Cristo; os cristãos são irmãos entre si.', x:'Mt 12.49-50; Mt 23.8; At 1.15; Rm 8.29' } ],
  comparar:[
    { orig:'ἀνεψιός', tl:'anepsiós', strong:'G431', pt:'primo', d:'O grego tinha uma palavra própria para "primo", e Paulo a usa para Marcos, "primo de Barnabé". Ela nunca é usada para os irmãos de Jesus.', x:'Cl 4.10' },
    { orig:'συγγενής', tl:'syngenḗs', strong:'G4773', pt:'parente', d:'Para parentesco em geral, Lucas usa outra palavra: Isabel é "parenta" de Maria.', x:'Lc 1.36; Lc 2.44' } ],
  visoes:[
    ['Meios-irmãos (visão protestante)', 'Filhos de José e Maria nascidos depois de Jesus. Apoia-se no sentido normal da palavra, no "até que" de Mt 1.25, no "primogênito" de Lc 2.7 e no fato de aparecerem sempre com Maria. É a leitura de Helvídio (séc. IV) e da maioria dos protestantes desde o século XIX.'],
    ['Primos (visão católica)', 'Proposta por Jerônimo: seriam primos, já que em hebraico e aramaico "irmão" pode indicar parente próximo (Gn 13.8; 14.14, onde Ló, sobrinho de Abraão, é chamado "irmão"). Sustenta a virgindade perpétua de Maria. Lutero e vários reformadores também a aceitavam; Calvino tratava a questão como especulativa e evitava discuti-la.'],
    ['Filhos de José (visão ortodoxa)', 'Seriam filhos de um casamento anterior de José, viúvo, como sugere o escrito apócrifo Proto-evangelho de Tiago (séc. II). Leitura defendida por Epifânio.'] ],
  ocorre:[ { r:'Mt 12.46', w:['irmãos'] }, { r:'Mt 12.47', w:['irmãos'] }, { r:'Mt 13.55', w:['irmãos'] }, { r:'Mc 3.31', w:['irmãos'] }, { r:'Mc 6.3', w:['irmão'] }, { r:'Jo 2.12', w:['irmãos'] }, { r:'Jo 7.3', w:['irmãos'] }, { r:'Jo 7.5', w:['irmãos'] }, { r:'At 1.14', w:['irmãos'] } ] },

{ id:'petra', orig:'Πέτρος · πέτρα', tl:'Pétros · pétra', strong:'G4074 · G4073', pt:'Pedro · pedra',
  resumo:'Em Mt 16.18, Jesus faz um jogo de palavras: "tu és *Pétros* (Pedro), e sobre esta *pétra* (pedra, rocha) edificarei a minha igreja". Em aramaico, a língua que Jesus provavelmente falava, as duas palavras seriam a mesma: *Kêphā* (Cefas, Jo 1.42).',
  sentidos:[
    { t:'Pétros: o nome', d:'Nome dado por Jesus a Simão. Em grego clássico também podia significar "pedra solta".', x:'Mt 16.18; Jo 1.42; Mc 3.16' },
    { t:'Pétra: rocha', d:'A rocha firme sobre a qual se constrói; também a "pedra de tropeço".', x:'Mt 7.24-25; Mt 27.51; Rm 9.33; 1Pe 2.8' } ],
  visoes:[
    ['A confissão de Pedro', 'A rocha é a verdade confessada por Pedro: "Tu és o Cristo, o Filho do Deus vivo" (v. 16). Leitura de muitos pais da Igreja e da maioria dos reformadores.'],
    ['Pedro como apóstolo e confessor', 'A rocha é o próprio Pedro, não sozinho, mas como primeiro dos apóstolos que confessam a Cristo. Os apóstolos e profetas são o fundamento, e Cristo é a pedra angular (Ef 2.20; Ap 21.14). Leitura de muitos intérpretes protestantes atuais.'],
    ['Pedro e seus sucessores (visão católica)', 'A rocha é Pedro, e a promessa se estende aos bispos de Roma como sucessores dele. Protestantes respondem que o texto não fala de sucessão e que o próprio Pedro chama Cristo de pedra angular (1Pe 2.4-8).'] ],
  ocorre:[ { r:'Mt 16.18', w:['pedra','Pedro'] } ] },

{ id:'parthenos', orig:'עַלְמָה · παρθένος', tl:'ʿalmâ · parthénos', strong:'H5959 · G3933', pt:'virgem',
  resumo:'Is 7.14 usa *ʿalmâ*, "moça em idade de casar". Cerca de dois séculos antes de Cristo, a tradução judaica da Septuaginta verteu a palavra por *parthénos*, "virgem", e Mateus cita essa tradução ao anunciar o nascimento de Jesus.',
  sentidos:[
    { t:'ʿalmâ no AT', d:'Moça jovem, solteira, em idade de casar; o termo nunca é usado para mulher casada.', x:'Gn 24.43; Êx 2.8; Ct 6.8; Is 7.14' },
    { t:'parthénos no NT', d:'Virgem. Mateus e Lucas afirmam com clareza a concepção virginal pelo Espírito Santo.', x:'Mt 1.18-25; Lc 1.27, 34-35' } ],
  comparar:[ { orig:'בְּתוּלָה', tl:'bᵉtûlâ', strong:'H1330', pt:'virgem', d:'Termo hebraico mais técnico para virgindade, mas que também aparece com qualificação extra ("virgem, a quem nenhum homem havia conhecido").', x:'Gn 24.16; Jl 1.8' } ],
  visoes:[
    ['Profecia messiânica direta', 'Isaías anunciava o nascimento virginal do Emanuel. Leitura tradicional de muitos reformados.'],
    ['Duplo cumprimento', 'Houve um sinal imediato nos dias de Acaz (v. 15-16) e um cumprimento pleno em Cristo, como Mateus ensina. Leitura de muitos intérpretes evangélicos.'] ],
  ocorre:[ { r:'Is 7.14', w:['virgem'] }, { r:'Mt 1.23', w:['virgem'] }, { r:'Lc 1.27', w:['virgem'] } ] },

{ id:'hades', orig:'שְׁאוֹל · ᾅδης · γέεννα', tl:'šᵉʾôl · hádēs · géenna', strong:'H7585 · G86 · G1067', pt:'inferno, sepultura',
  resumo:'Muitas Bíblias usam a mesma palavra "inferno" para termos diferentes do original. *Šᵉʾôl* (AT) e *hádēs* (NT) designam o lugar ou estado dos mortos; *géenna* designa o lugar do castigo final.',
  sentidos:[
    { t:'Sheol / Hades: o mundo dos mortos', d:'A sepultura, o estado dos mortos. Jacó espera "descer ao Sheol"; Cristo não foi deixado no Hades.', x:'Gn 37.35; Sl 16.10; At 2.27, 31; Ap 1.18' },
    { t:'Hades como poder da morte', d:'"As portas do Hades" (Mt 16.18): a morte e seus poderes não vencerão a Igreja.', x:'Mt 16.18; Mt 11.23' },
    { t:'Hades e o castigo', d:'Na história do rico e Lázaro, o rico está "em tormentos" no Hades.', x:'Lc 16.23' },
    { t:'Geena: o castigo final', d:'Nome do vale de Hinom, ao sul de Jerusalém, onde se sacrificavam crianças a Moloque (Jr 7.31). Jesus o usa para o fogo eterno do juízo, com corpo e alma.', x:'Mt 5.22, 29-30; Mt 10.28; Mc 9.43-48' } ],
  comparar:[ { orig:'ταρταρόω', tl:'tartaróō', strong:'G5020', pt:'lançar no abismo', d:'Usado uma única vez, para os anjos que pecaram.', x:'2Pe 2.4' } ],
  ocorre:[ { r:'Sl 16.10', w:['inferno','sepultura','Sheol','morte'] }, { r:'Mt 5.22', w:['inferno','geena'] }, { r:'Mt 10.28', w:['inferno','geena'] }, { r:'Mt 16.18', w:['inferno','Hades','morte'] }, { r:'Lc 16.23', w:['inferno','Hades'] }, { r:'At 2.27', w:['inferno','Hades','morte'] } ] },

{ id:'agape', orig:'ἀγαπάω · φιλέω', tl:'agapáō · philéō', strong:'G25 · G5368', pt:'amar',
  resumo:'Os dois verbos significam "amar". *Agapáō* é o mais comum no NT, usado para o amor de Deus e o amor que se entrega; *philéō* destaca a afeição e a amizade. Mas os dois se sobrepõem bastante.',
  sentidos:[
    { t:'agapáō', d:'O amor de Deus pelo mundo, o amor ao próximo, o amor de Cristo pela Igreja.', x:'Jo 3.16; Jo 13.34; Ef 5.25' },
    { t:'philéō', d:'Afeição de amigo; mas também o amor do Pai pelo Filho e pelos discípulos.', x:'Jo 5.20; Jo 11.3; Jo 16.27; Jo 20.2' },
    { t:'Uso intercambiável', d:'João usa os dois verbos para o amor do Pai pelo Filho e para "o discípulo a quem Jesus amava".', x:'Jo 3.35; Jo 5.20; Jo 13.23; Jo 20.2' } ],
  ocorre:[ { r:'Jo 21.15', w:['amas','amo'] }, { r:'Jo 21.16', w:['amas','amo'] }, { r:'Jo 21.17', w:['amas','amo'] }, { r:'Jo 3.16', w:['amou'] } ] },

{ id:'logos', orig:'λόγος', tl:'lógos', strong:'G3056', pt:'palavra, Verbo',
  resumo:'*Lógos* significa palavra, mensagem, razão. João o usa como título do Filho eterno (Jo 1.1, 14). A Almeida traduz "Verbo"; a Bíblia Livre, "Palavra".',
  sentidos:[
    { t:'Palavra, mensagem', d:'O que se diz; a palavra de Deus pregada.', x:'Mt 7.24; Lc 8.11; At 4.31' },
    { t:'Conta, razão', d:'Prestar contas, dar a razão de algo.', x:'Mt 12.36; 1Pe 3.15' },
    { t:'O Verbo: Cristo', d:'O Filho eterno, que estava com Deus, era Deus e se fez carne.', x:'Jo 1.1, 14; 1Jo 1.1; Ap 19.13' } ],
  comparar:[ { orig:'ῥῆμα', tl:'rhḗma', strong:'G4487', pt:'palavra dita', d:'Palavra falada, declaração concreta; frequentemente sinônimo de *lógos*. Movimentos da confissão positiva dão a esta palavra um sentido especial que o NT não sustenta.', x:'Rm 10.17; Ef 6.17; Lc 1.37' } ],
  ocorre:[ { r:'Jo 1.1', w:['Verbo','Palavra'] }, { r:'Jo 1.14', w:['Verbo','Palavra'] } ] },

{ id:'dikaioo', orig:'δικαιόω', tl:'dikaióō', strong:'G1344', pt:'justificar',
  resumo:'Verbo de tribunal: declarar alguém justo. Não significa "tornar justo" internamente, mas pronunciar um veredicto. O uso em Lc 7.29 deixa isso claro: o povo "justificou a Deus", isto é, reconheceu que Deus é justo, e não o tornou justo.',
  sentidos:[
    { t:'Declarar justo diante de Deus (Paulo)', d:'O pecador é declarado justo pela fé, com base na obra de Cristo.', x:'Rm 3.24, 28; Rm 4.5; Rm 5.1; Gl 2.16' },
    { t:'Reconhecer como justo', d:'Declarar que alguém está certo, reconhecer sua justiça.', x:'Lc 7.29, 35; Rm 3.4' },
    { t:'Mostrar-se justo (Tiago)', d:'Tiago fala da fé que se demonstra verdadeira pelas obras: Abraão foi "justificado", isto é, mostrado justo, quando ofereceu Isaque.', x:'Tg 2.21-24' } ],
  visoes:[ ['Paulo e Tiago', 'Não se contradizem: Paulo combate a ideia de que obras sejam a base da justificação; Tiago combate uma fé morta, sem frutos. Os dois citam Gn 15.6. Somos justificados somente pela fé, mas a fé que justifica nunca está sozinha (CFW 11.2).'] ],
  ocorre:[ { r:'Rm 3.24', w:['justificados'] }, { r:'Rm 3.28', w:['justificado','justificada'] }, { r:'Rm 5.1', w:['justificados'] }, { r:'Lc 7.29', w:['justificaram','reconheceram'] } ] },

{ id:'baptizo', orig:'βαπτίζω', tl:'baptízō', strong:'G907', pt:'batizar',
  resumo:'Significa mergulhar, imergir, mas também lavar. É um dos termos centrais no debate entre presbiterianos e batistas sobre o modo do batismo.',
  sentidos:[
    { t:'Batismo cristão', d:'O rito ordenado por Cristo, em nome do Pai, do Filho e do Espírito Santo.', x:'Mt 28.19; At 2.38, 41; At 8.38; Rm 6.3-4' },
    { t:'Lavagem ritual', d:'Os fariseus "lavam" (literalmente "se batizam") ao voltar da praça, e "lavam" copos, jarros e vasos. Um fariseu estranha que Jesus não "se lavou" antes de comer.', x:'Mc 7.4; Lc 11.38' },
    { t:'Sentido figurado', d:'Ser "batizado" com o Espírito, com fogo, ou no sofrimento; Israel foi "batizado em Moisés" na nuvem e no mar.', x:'Mt 3.11; Mc 10.38; 1Co 10.2' } ],
  comparar:[ { orig:'βάπτω', tl:'báptō', strong:'G911', pt:'mergulhar', d:'O verbo simples, usado para molhar o pão no prato e tingir roupas.', x:'Jo 13.26; Lc 16.24' } ],
  visoes:[
    ['Presbiteriana', 'O verbo tem sentido amplo de "lavar" (Mc 7.4; Lc 11.38), e a aspersão e a efusão representam bem a purificação e o derramamento do Espírito. A imersão não é necessária (CFW 28.3).'],
    ['Batista reformada', 'O sentido básico é "mergulhar", e a imagem de sepultamento e ressurreição em Rm 6.4 e Cl 2.12 é mais bem representada pela imersão, considerada necessária (1689, 29.4).'] ],
  ocorre:[ { r:'Mt 3.11', w:['batizo','batizará'] }, { r:'Mc 7.4', w:['lavarem','lavam','lavagem','lavagens'] }, { r:'At 2.38', w:['batizado','batize'] } ] },

{ id:'ekklesia', orig:'ἐκκλησία', tl:'ekklēsía', strong:'G1577', pt:'igreja, assembleia',
  resumo:'Literalmente "os chamados para fora": assembleia convocada. Antes de designar a Igreja, era o nome da assembleia de cidadãos de uma cidade grega. A Septuaginta já a usava para a "congregação" de Israel.',
  sentidos:[
    { t:'A Igreja de Cristo', d:'O povo de Deus de todas as épocas e lugares, edificado por Cristo.', x:'Mt 16.18; Ef 1.22-23; Ef 5.25' },
    { t:'A igreja local', d:'A congregação reunida numa cidade ou numa casa.', x:'Mt 18.17; At 8.1; Rm 16.5' },
    { t:'Assembleia civil', d:'Em Éfeso, a multidão em tumulto e a assembleia legal da cidade são chamadas de *ekklēsía*.', x:'At 19.32, 39, 41' },
    { t:'A congregação de Israel', d:'Estêvão chama Israel no deserto de "a igreja (congregação) no deserto".', x:'At 7.38' } ],
  comparar:[ { orig:'קָהָל', tl:'qāhāl', strong:'H6951', pt:'assembleia', d:'A assembleia de Israel no AT; a Septuaginta a traduz com frequência por *ekklēsía*. A Igreja continua o povo de Deus do AT.', x:'Dt 9.10; Dt 31.30' } ],
  ocorre:[ { r:'Mt 16.18', w:['igreja'] }, { r:'Mt 18.17', w:['igreja'] }, { r:'At 7.38', w:['congregação','igreja','assembleia'] }, { r:'At 19.32', w:['ajuntamento','assembleia'] } ] },

{ id:'kosmos', orig:'κόσμος', tl:'kósmos', strong:'G2889', pt:'mundo',
  resumo:'Palavra com vários sentidos, decisiva em debates como o da extensão da expiação. Em João, aparece 78 vezes, quase sempre como a humanidade em rebelião contra Deus.',
  sentidos:[
    { t:'O universo criado', d:'Tudo o que Deus fez.', x:'Jo 1.10; Jo 17.24; At 17.24' },
    { t:'A humanidade', d:'As pessoas, judeus e gentios, sem distinção de povo.', x:'Jo 3.16-17; Jo 4.42; Rm 3.19' },
    { t:'O sistema em rebelião', d:'A humanidade organizada contra Deus, que odeia Cristo e seus discípulos.', x:'Jo 7.7; Jo 15.18-19; 1Jo 2.15-17' },
    { t:'"Todo mundo" (hipérbole)', d:'"Eis que o mundo vai após ele": uma multidão, não cada pessoa.', x:'Jo 12.19' } ],
  ocorre:[ { r:'Jo 3.16', w:['mundo'] }, { r:'Jo 12.19', w:['mundo'] }, { r:'Jo 17.9', w:['mundo'] } ] },

{ id:'psyche', orig:'נֶפֶשׁ · ψυχή', tl:'nepeš · psychḗ', strong:'H5315 · G5590', pt:'alma, vida',
  resumo:'A mesma palavra é traduzida ora por "alma", ora por "vida". No AT, *nepeš* é o ser vivo inteiro; no NT, *psychḗ* pode ser a vida física ou a pessoa interior que sobrevive à morte do corpo.',
  sentidos:[
    { t:'Ser vivente', d:'O homem tornou-se "alma vivente", um ser vivo; a mesma expressão é usada para os animais.', x:'Gn 2.7; Gn 1.24' },
    { t:'Vida', d:'"Quem quiser salvar a sua vida (*psychḗ*) perdê-la-á": a mesma palavra no mesmo versículo.', x:'Mt 16.25-26; Jo 10.11' },
    { t:'A alma distinta do corpo', d:'Os homens podem matar o corpo, mas não a alma.', x:'Mt 10.28; Ap 6.9' } ],
  ocorre:[ { r:'Gn 2.7', w:['alma','ser'] }, { r:'Mt 10.28', w:['alma'] }, { r:'Mt 16.25', w:['vida','alma'] }, { r:'Mt 16.26', w:['alma','vida'] } ] },

{ id:'pneuma', orig:'רוּחַ · πνεῦμα', tl:'rûaḥ · pneûma', strong:'H7307 · G4151', pt:'espírito, vento, sopro',
  resumo:'Em hebraico e em grego, a mesma palavra significa vento, sopro e espírito. Jesus explora esse duplo sentido com Nicodemos: "o vento (*pneûma*) sopra onde quer... assim é todo o que é nascido do Espírito (*pneûma*)".',
  sentidos:[
    { t:'Vento', d:'O vento que Deus faz soprar; o vento que sopra onde quer.', x:'Gn 8.1; Jo 3.8' },
    { t:'Sopro, fôlego', d:'O fôlego de vida; o sopro do Ressurreto sobre os discípulos.', x:'Ez 37.9-10; Jo 20.22' },
    { t:'O Espírito de Deus', d:'O Espírito Santo, pessoa divina, que paira sobre as águas e regenera.', x:'Gn 1.2; Jo 3.5-6; Jo 14.26' },
    { t:'Espírito humano', d:'O interior do homem.', x:'Lc 1.47; Rm 8.16' } ],
  ocorre:[ { r:'Gn 1.2', w:['Espírito','espírito'] }, { r:'Jo 3.8', w:['vento','Espírito'] } ] },

{ id:'hesed', orig:'חֶסֶד', tl:'ḥesed', strong:'H2617', pt:'misericórdia, benignidade, amor leal',
  resumo:'Uma das palavras mais ricas do AT, sem equivalente exato em português. É o amor leal da aliança: a fidelidade amorosa de Deus, que permanece mesmo quando o outro falha. As Bíblias traduzem por "misericórdia", "benignidade", "bondade" e "amor".',
  sentidos:[
    { t:'O caráter de Deus', d:'"Grande em misericórdia e fidelidade", na revelação do nome de Deus.', x:'Êx 34.6-7; Sl 103.8' },
    { t:'Amor que dura para sempre', d:'O refrão do Salmo 136: "porque a sua benignidade dura para sempre".', x:'Sl 136.1; Lm 3.22-23' },
    { t:'Lealdade entre pessoas', d:'A fidelidade de Rute a Noemi; a lealdade que Deus espera do seu povo.', x:'Rt 3.10; Os 6.6; Mq 6.8' } ],
  ocorre:[ { r:'Sl 23.6', w:['misericórdia','bondade','benignidade'] }, { r:'Sl 136.1', w:['benignidade','misericórdia','bondade'] }, { r:'Lm 3.22', w:['misericórdias','benignidades','bondades'] } ] },

{ id:'metanoia', orig:'μετανοέω', tl:'metanoéō', strong:'G3340', pt:'arrepender-se',
  resumo:'Literalmente "mudar de mente": uma mudança de mente e de direção diante de Deus, que envolve tristeza pelo pecado e volta para Deus. Não é apenas sentir remorso.',
  sentidos:[
    { t:'O chamado do evangelho', d:'"Arrependei-vos, porque é chegado o reino dos céus."', x:'Mt 3.2; Mt 4.17; Mc 1.15; At 2.38; At 17.30' },
    { t:'Alegria no céu', d:'Há alegria diante dos anjos por um pecador que se arrepende.', x:'Lc 15.7, 10' } ],
  comparar:[ { orig:'μεταμέλομαι', tl:'metamélomai', strong:'G3338', pt:'sentir remorso', d:'Judas "sentiu remorso" e devolveu as moedas, mas não houve arrependimento para a vida. Paulo distingue a tristeza segundo Deus da tristeza do mundo.', x:'Mt 27.3; 2Co 7.8-10' } ],
  ocorre:[ { r:'Mt 3.2', w:['arrependei','arrependam'] }, { r:'Mt 4.17', w:['arrependei','arrependam'] }, { r:'At 2.38', w:['arrependei','arrependam','arrependa'] } ] },

{ id:'porneia', orig:'πορνεία', tl:'porneía', strong:'G4202', pt:'imoralidade sexual, prostituição',
  resumo:'Termo amplo para relações sexuais ilícitas. É a palavra da chamada "cláusula de exceção" de Jesus sobre o divórcio, em Mateus.',
  sentidos:[
    { t:'Imoralidade sexual em geral', d:'Toda relação sexual fora do casamento.', x:'At 15.20; 1Co 6.18; Gl 5.19' },
    { t:'A exceção no divórcio', d:'"Quem repudiar sua mulher, não sendo por causa de *porneía*..."', x:'Mt 5.32; Mt 19.9' } ],
  comparar:[ { orig:'μοιχεία', tl:'moicheía', strong:'G3430', pt:'adultério', d:'Palavra específica para adultério, que aparece no mesmo versículo de Mt 19.9 ("comete adultério").', x:'Mt 15.19; Mt 19.9' } ],
  visoes:[
    ['Adultério e abandono', 'A infidelidade sexual (e, segundo Paulo, o abandono pelo cônjuge incrédulo, 1Co 7.15) são motivos legítimos de divórcio, com liberdade para novo casamento. Posição da CFW 24.5-6 (a Confissão de 1689 não trata do divórcio) e de muitos batistas reformados.'],
    ['Infidelidade no noivado', 'A exceção se referiria à infidelidade durante o noivado judaico, como a suspeita sobre Maria (Mt 1.19). Leitura de alguns intérpretes.'],
    ['Uniões ilícitas', 'Casamentos proibidos por parentesco (Lv 18). Leitura de parte da tradição católica e de alguns estudiosos.'] ],
  ocorre:[ { r:'Mt 5.32', w:['prostituição','fornicação','imoralidade','adultério'] }, { r:'Mt 19.9', w:['prostituição','fornicação','imoralidade'] } ] },

{ id:'hilasterion', orig:'ἱλαστήριον', tl:'hilastḗrion', strong:'G2435', pt:'propiciação, propiciatório',
  resumo:'A mesma palavra designa a tampa da arca da aliança (o "propiciatório", onde o sangue era aspergido no Dia da Expiação) e a obra de Cristo na cruz.',
  sentidos:[
    { t:'O propiciatório', d:'A tampa de ouro da arca, sob os querubins da glória.', x:'Hb 9.5; Êx 25.17-22; Lv 16.14-15' },
    { t:'Cristo, propiciação', d:'Deus o apresentou como propiciação, pela fé, no seu sangue.', x:'Rm 3.25' } ],
  comparar:[ { orig:'ἱλασμός', tl:'hilasmós', strong:'G2434', pt:'propiciação', d:'Termo aparentado, usado por João: Cristo é a propiciação pelos nossos pecados.', x:'1Jo 2.2; 1Jo 4.10' } ],
  ocorre:[ { r:'Rm 3.25', w:['propiciação','propiciatório','sacrifício'] } ] },

{ id:'monogenes', orig:'μονογενής', tl:'monogenḗs', strong:'G3439', pt:'unigênito, único',
  resumo:'Significa "único em seu gênero", singular. Hebreus chama Isaque de *monogenḗs* de Abraão, embora Abraão tivesse outro filho, Ismael: Isaque era o único filho da promessa. A palavra destaca a singularidade, não apenas o nascimento.',
  sentidos:[
    { t:'Filho ou filha única', d:'O filho único da viúva de Naim; a filha única de Jairo.', x:'Lc 7.12; Lc 8.42; Lc 9.38' },
    { t:'Único, singular', d:'Isaque, o filho singular da promessa.', x:'Hb 11.17; Gn 22.2' },
    { t:'O Filho único de Deus', d:'A relação eterna e incomparável do Filho com o Pai.', x:'Jo 1.14, 18; Jo 3.16, 18; 1Jo 4.9' } ],
  ocorre:[ { r:'Jo 1.14', w:['unigênito','único'] }, { r:'Jo 3.16', w:['unigênito','único'] }, { r:'Lc 7.12', w:['unigênito','único'] } ] },
];
