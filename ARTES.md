# Pedido de artes — Patagonia Moto Racing (rodada 4)

Este documento especifica as artes, os nomes dos arquivos e o formato. O jogo carrega os PNGs pelo slug de cada piloto cadastrado. **Esta entrega cobre apenas as artes.**

## Rodada 4: três pilotos novos

A rodada 3 foi aprovada por inteiro (mapas, interface, objetos, RC0D3 e Avila). Agora entram três integrantes do moto grupo:

| Piloto | Slug | Foto |
|---|---|---|
| Moises "Knuckles" | `knuckles` | `imagens/Moises 'Knuckles'.jpg` |
| Peter "BadBoy" | `badboy` | `imagens/Peter 'BadBoy'.jpg` |
| Sulivan "Pazze" | `pazze` | `imagens/Sulivan 'Pazze'.jpg` |

### O mais importante: mesmo padrão e fidelidade à foto

1. **Mesmo padrão dos outros 10 pilotos.** Antes de desenhar, abra lado a lado `assets/riders/eder-front.png`, `boles-front.png`, `rcode-front.png` e `avila-front.png` e iguale: escala, ângulo 3/4, contorno escuro de 1 px, 3 a 4 tons por material, reflexos na pintura, rosto e capacete legíveis, luz vindo de cima à esquerda. Colocados em fila com os demais, os novos não podem destoar.
2. **Manter os detalhes originais da foto, do piloto e da moto**, como foi feito com RC0D3 e Avila: o modelo e o formato da moto, a cor exata, o farol, as rodas, os escapamentos, o capacete com suas cores e viseira, a roupa e o calçado. Quem é do grupo tem que olhar e reconhecer na hora de quem é a moto.
3. **Desenhar do zero**, sem recortar e colar partes de outros pilotos (foi isso que quebrou `ribeiro-front` e `torma-front` na rodada 2).

### Formato (igual aos demais)

| Arquivo | Altura | Enquadramento |
|---|---|---|
| `assets/riders/<slug>-front.png` | **150 px** (largura livre, ~90–125) | Moto em 3/4 de frente, **com a frente virada para a esquerda** (como todos os outros), rodas tocando a base |
| `assets/riders/<slug>-back.png` | **112 px** (largura **56–60 px**) | Vista exatamente por trás, centralizada, pneu tocando a base no centro, lanterna a ~53% da altura |

PNG com fundo transparente, pixels duros, sem antisserrilhado e sem halo. Recorte justo, sem margem transparente. Faróis amarelo-claros (`#fff0a0`).

### 4a. Moises "Knuckles" — `slug: knuckles`

- **Moto:** **Yamaha MT-09 preta**, naked agressiva. Frente característica com **dois faróis LED pequenos e estreitos** lado a lado sob uma carenagem angular, tanque com entradas de ar laterais e logo Yamaha prata, quadro e motor pretos, **escapamento curto prata/titânio** sob o motor, **rodas pretas** com discos de freio prata e retrovisores pequenos de "bico".
- **Piloto:** capacete **preto fosco** com viseira **escura**, camiseta **preta** de manga curta, **antebraços tatuados**, calça **bege/cáqui** e **tênis preto com faixas brancas**.
- **Cor de destaque no jogo:** azul-aço `#5a8cff` (um friso ou detalhe pequeno ajuda a reconhecê-lo).

### 4b. Peter "BadBoy" — `slug: badboy`

- **Moto:** **Yamaha XJ6 N preta**, naked. **Farol único grande** em forma de gota, com moldura preta e pequena bolha em cima, tanque preto brilhante com logo Yamaha, **carenagens laterais cinza-grafite angulares** abaixo do tanque, **coletor de escape dourado/bronze** aparente na frente do motor (4 tubos), escape curto sob o motor, **rodas pretas** de raios finos e discos prata.
- **Piloto:** capacete **vermelho, azul e branco** com grafismos e **viseira azul espelhada**, jaqueta de couro **preta com recortes vermelhos nos ombros** e logos brancos (estilo Texx), luvas pretas, **calça jeans azul-clara** e **botas caramelo** de amarrar.
- **Cor de destaque no jogo:** rosa-choque `#ff3070`.

### 4c. Sulivan "Pazze" — `slug: pazze`

- **Moto:** **Honda Hornet 600 dourada/laranja-metálica**, tanque e carenagem do farol em **dourado brilhante** com logo Honda, farol com o desenho triangular típico da Hornet, **garfo dourado**, motor cinza, **escapamento prata** sob o banco/motor, **rodas pretas com friso vermelho** no aro e retrovisores redondos pretos.
- **Piloto:** capacete **preto** com detalhe vermelho e **viseira transparente** (rosto visível), jaqueta de couro **preta com recortes vermelhos** e logos brancos, **calça preta com faixa lateral vermelha e branca**.
- **Cor de destaque no jogo:** laranja `#ff9a20`.

Os seis PNGs da rodada 4 estão em `assets/riders/`. Knuckles, BadBoy e Pazze ainda precisam ser cadastrados em `BIKES`, em `js/01-data.js`, para aparecer na seleção.

## Pendência antiga (opcional)

`ribeiro-front` e `torma-front`: o jogo usa as artes originais, que estão mais de frente que as outras. Se sobrar tempo, redesenhar em 3/4 **do zero** a partir das fotos em `imagens/`, mantendo o nome do arquivo.

## Checklist de entrega

- [x] `knuckles-front.png`, `knuckles-back.png`
- [x] `badboy-front.png`, `badboy-back.png`
- [x] `pazze-front.png`, `pazze-back.png`
- [ ] (opcional) `ribeiro-front.png` e `torma-front.png` em 3/4

Após cadastrar os pilotos, rode `node tools/serve.js` e abra `http://localhost:8080`. Na tela **Novo campeonato**, compare os novos sprites com os demais.

## Referência: estilo geral

- **Pixel art de 16 bits**, estilo arcade dos anos 90.
- Paleta do jogo: amarelo `#f8d020`, ciano `#9ef0ff`, azul-marinho `#101c58` / `#040818` e vermelho `#f04020`.
- Mapas, interface e objetos de pista já estão entregues e aprovados (`assets/maps/`, `assets/ui/`, `assets/sprites/`); não é preciso mexer neles.
