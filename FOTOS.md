# Fotos reais dos lugares bíblicos: instruções para o Claude Code

> **Trabalhe no ramo `v1.4`, nunca no `main`.** Antes de começar: `git fetch origin v1.4 && git checkout v1.4 && git pull --rebase origin v1.4`. Ao terminar cada parte: `node tools/validar.js` (precisa dar `problemas: 0`), commit e `git pull --rebase origin v1.4 && git push origin v1.4`.
>
> Mexa só em `img/lugares/` e em `data/fotos.js`. Outras sessões trabalham nas notas e nas gravuras ao mesmo tempo.

O app já mostra as fotos: quando a pessoa toca num lugar do mapa, ou quando o versículo cita o lugar, o cartão do lugar abre com a foto no topo, e um toque na foto a amplia com o crédito. Falta baixar as fotos e preencher `data/fotos.js`.

## Que fotos usar

1. **Fotos antigas (prioridade):** as fotografias da **American Colony / Matson Collection** (Jerusalém, 1898 a 1946) e os **photochroms** coloridos da Detroit Publishing Co. (c. 1890 a 1900), ambos na Biblioteca do Congresso dos EUA e no Wikimedia Commons, sem restrições conhecidas (domínio público). Mostram os lugares como eram antes da cidade moderna, e são lindas.
2. **Fotos atuais:** no Wikimedia Commons, com licença **domínio público, CC0, CC BY ou CC BY-SA** (qualquer versão). Registre exatamente o **nome do autor** e a **licença**: o app mostra os dois no crédito, como as licenças exigem. Recuse fotos com licença "NC" (não comercial), "ND" (sem derivações) ou sem licença clara.
3. Prefira a vista que ajuda a entender o texto: o relevo, a distância, a água, as ruínas do tempo bíblico. Nada de foto com pessoas em destaque, marcas, placas ou texto grande.
4. Onde o local é incerto, a foto mostra o **local tradicional** e o título diz isso (por exemplo, "Getsêmani, local tradicional").

## Formato

- Paisagem, de preferência 3:2, **1200 px de largura**, JPG com qualidade em torno de 75, **menos de 220 KB** (o Netlify cobra pela transferência).
- Nome: `img/lugares/<lugar>-<assunto>-<ano ou c1900>.jpg`, minúsculo, sem acentos. Ex.: `img/lugares/getsemani-oliveiras-c1900.jpg`.
- Um item em `window.FOTOS` para cada foto. A primeira de cada lugar é a principal:

```js
{ lugar: 'getsemani', arquivo: 'img/lugares/getsemani-oliveiras-c1900.jpg', titulo: 'Oliveiras do Getsêmani, local tradicional',
  quando: 'c. 1900', autor: 'American Colony Photo Dept.', fonte: 'https://commons.wikimedia.org/wiki/File:...', licenca: 'Domínio público' },
```

- `lugar` é o `id` do lugar em `data/geo.js`. Guarde os metadados completos em `img/lugares/credits.json`.
- Uma ou duas fotos por lugar (de preferência uma antiga e uma atual).

## Lugares, em ordem de prioridade

| id | Lugar | O que mostrar |
|---|---|---|
| jerusalem | Jerusalém | A cidade antiga vista do monte das Oliveiras |
| oliveiras | Monte das Oliveiras | O monte visto da cidade, com o vale do Cedrom |
| getsemani | Getsêmani | As oliveiras antigas do jardim (local tradicional) |
| golgota | Gólgota | Igreja do Santo Sepulcro e o Jardim do Túmulo (as duas propostas) |
| templo | Monte do Templo | A esplanada vista de cima; o muro ocidental |
| siloe | Tanque de Siloé | Os degraus escavados; o túnel de Ezequias |
| betesda | Tanque de Betesda | As ruínas dos reservatórios |
| belem | Belém | A cidade nas colinas; campos dos pastores |
| nazare | Nazaré | A vila nas colinas da Galileia (foto antiga) |
| margalileia | Mar da Galileia | O lago visto das colinas |
| cafarnaum | Cafarnaum | A sinagoga de pedra branca e a casa de Pedro |
| jordao | Rio Jordão | O rio entre a vegetação |
| jerico | Jericó | Tel es-Sultan (a Jericó antiga) e o oásis |
| marmorto | Mar Morto | As margens de sal |
| engedi | En-Gedi | A cachoeira e as cavernas |
| tabor | Monte Tabor | O monte arredondado na planície |
| hermom | Monte Hermom | O monte com neve |
| cesfilipe | Cesareia de Filipe | As fontes de Banias e a gruta |
| cesareia | Cesareia | O aqueduto e o teatro romanos à beira-mar |
| carmelo | Monte Carmelo | A serra sobre o mar |
| megido | Megido | O tel e a planície de Jezreel |
| siquem | Siquém | Monte Gerizim e o poço de Jacó |
| hebrom | Hebrom | O edifício sobre a caverna de Macpela |
| betania | Betânia | A vila e o túmulo tradicional de Lázaro |
| jope | Jope | O porto antigo |
| berseba | Berseba | O tel com o poço antigo |
| nebo | Monte Nebo | A vista do monte para a terra prometida |
| sinai | Monte Sinai | Jebel Musa (local tradicional) |
| egito | Egito | As pirâmides de Gizé e o Nilo |
| babilonia | Babilônia | As ruínas e a Porta de Ishtar |
| ninive | Nínive | Os muros reconstruídos |
| ur | Ur | O zigurate |
| damasco | Damasco | A Rua Direita (At 9.11) |
| efeso | Éfeso | O teatro e a biblioteca de Celso |
| corinto | Corinto | O templo de Apolo e a tribuna (bema) |
| atenas | Atenas | O Areópago, com a Acrópole ao fundo |
| filipos | Filipos | As ruínas do fórum |
| patmos | Patmos | A ilha vista do mar |
| roma | Roma | O Fórum Romano |
| laodiceia | Laodiceia | As ruínas e os canos de água |
| malta | Malta | A baía de São Paulo |

## Ao terminar

Informe quantas fotos entraram, quais lugares ficaram sem foto boa e o resultado de `node tools/validar.js`.
