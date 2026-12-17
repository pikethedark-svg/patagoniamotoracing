# Pedido de artes — Patagonia Moto Racing (rodada 3)

Este documento é para quem produz as artes (Codex). Ele diz o que criar, com que nome e em que formato. O jogo carrega os arquivos sozinho: basta salvar no caminho indicado, sem mexer em código. **Nenhum arquivo de `js/` precisa ser alterado.**

## Avaliação da rodada 2

**Aprovado e em uso no jogo:** `assets/ui/*` (painéis, botões, fundo de garagem, botões de toque), mapas `patagonia`, `desert` e `snow`, céu de `sakura`, os 26 objetos de `assets/sprites/` e a padronização dos pilotos antigos.

**Recusado** (guardado em `assets/_rascunhos/`, fora do jogo):

| Arquivo | Problema |
|---|---|
| `rcode-front/back.png`, `avila-front/back.png` | São rascunhos de formas chapadas, sem o detalhe, o contorno e o sombreamento dos outros 8 pilotos, e não lembram as motos das fotos. Precisam ter o **mesmo nível** de `eder-front.png` e `boles-front.png` (contorno de 1 px, 3–4 tons por material, carenagem com reflexos, rosto e capacete legíveis). |
| `sakura-far.png` | O Monte Fuji saiu como um **retângulo** com faixa cinza. Ele deve ser um **cone largo e simétrico** com o topo nevado em "dentes", ocupando ~1/3 da largura e com laterais em rampa suave. |

## Rodada 3: o que fazer (em ordem)

1. **Refazer RC0D3 e Avila** (seção 2). É a prioridade: aparecem o tempo todo na corrida.
2. **Refazer `sakura-far.png`** com o Fuji correto. Depois **adicionar `"far"` de volta** na lista de `sakura` em `assets/maps/maps.json`.
3. **Mapas que faltam** (seção 5): `beach`, `rain`, `lakes`, `city`, `mexico`, `fields`, `autumn`, `forest`, `tokyo`, `outback`, `sunset`, `rionight`. Para cada um: `sky` e `far`, e também `near` onde fizer sentido (cidades). Prioridade: `rionight` (a grande final), `beach` (primeira corrida) e `city`.
4. (Opcional) **Redesenhar `ribeiro-front` e `torma-front` em 3/4** do zero. A tentativa anterior colou partes da arte antiga e quebrou a imagem.
5. **Diferenciar `snow-far` de `patagonia-far`:** hoje usam o mesmo desenho de montanha com outra cor. A Noruega deve ter **fiorde** (água escura entre paredões íngremes); a Patagônia, a **cordilheira dos Andes** com picos agudos (estilo Fitz Roy) e estepe na frente.

Cada mapa novo precisa ter **silhueta própria e reconhecível**, não só trocar a cor de um desenho base.
## 1. Estilo geral (vale para tudo)

- **Pixel art de 16 bits**, estilo arcade dos anos 90: contorno escuro de 1 px, sombreamento em 3 a 4 tons por material e luz vindo de cima à esquerda.
- **PNG com fundo transparente**, pixels duros, sem antisserrilhado e sem halo nas bordas.
- Use como referência de padrão `assets/riders/eder-*.png` e `boles-*.png` (contraste e contorno) e o jogo rodando (`node tools/serve.js` → `http://localhost:8080`).
- Paleta do jogo: amarelo `#f8d020`, ciano `#9ef0ff`, azul-marinho `#101c58` / `#040818` e vermelho `#f04020`. O texto do jogo (fonte Press Start 2P) é desenhado **por cima** das artes de interface, então **não escreva texto** em painéis e botões de menu.

## 2. Pilotos novos

Mesmas regras da rodada 1:

| Arquivo | Altura | Enquadramento |
|---|---|---|
| `assets/riders/<slug>-front.png` | **150 px** (largura livre, ~90–125) | Moto em 3/4 de frente, **com a frente virada para a esquerda** (como todos os outros), rodas tocando a base |
| `assets/riders/<slug>-back.png` | **112 px** (largura **56–60 px**) | Vista exatamente por trás, centralizada, pneu tocando a base no centro, lanterna a ~53% da altura |

Recorte justo, sem margem transparente. Faróis amarelo-claros (`#fff0a0`).

### 2a. Vitor "RC0D3" — `slug: rcode`

- Arquivos: `assets/riders/rcode-front.png` e `rcode-back.png`
- Foto: `imagens/Vitor 'RC0D3'.jpg`
- Moto: **esportiva carenada preta fosca** (estilo 250 cc), farol único redondo central, para-brisa transparente, rodas prata e **vários adesivos de patrocínio** pequenos na carenagem (SixSixOne, Castrol, Shoei, Motul, Alpinestars). Em pixel art bastam manchas coloridas que lembrem adesivos.
- Piloto: capacete **preto escamoteável** com viseira clara levantada, **óculos de grau**, camiseta preta com recortes **vermelhos** nos ombros, calça jeans preta e tênis preto.
- Cor de destaque no jogo: verde-hacker `#40ff80`. Um detalhe pequeno nessa cor (adesivo ou friso) ajuda a reconhecê-lo.

### 2b. Volnei "Avila" — `slug: avila`

- Arquivos: `assets/riders/avila-front.png` e `avila-back.png`
- Foto: `imagens/Volnei 'Avila'.png`
- Moto: **Suzuki Hayabusa vermelha**, carenagem grande e arredondada, farol vertical duplo no centro, retrovisores na carenagem, rodas pretas.
- Piloto: capacete **branco com viseira iridescente** (azul → roxo), jaqueta preta, luvas pretas.
- Cor de destaque no jogo: roxo `#b070ff` (combina com a viseira).

Na ausência desses arquivos, os dois usam a arte provisória `legacy/red-sport`.

## 3. Padronização dos pilotos antigos

Comparei os 8 pilotos lado a lado, ampliados. **Escala, estilo e paleta já são coerentes**, então não é preciso redesenhar do zero. Os ajustes que deixam o conjunto uniforme:

| Piloto | Ajuste |
|---|---|
| `ribeiro-front` | Está quase de frente. Redesenhar em **3/4 com a frente para a esquerda**, como os demais. |
| `torma-front` | Ângulo mais frontal que os outros. Girar para 3/4. |
| Todos os `*-back` | A largura varia de 52 a 62 px, e na corrida as motos mais largas parecem maiores. Padronizar em **56–60 px**. |
| Antigos (`nerdi`, `presidente`, `foza`, `ribeiro`, `torma`, `emerson`) | Reforçar o contorno escuro de 1 px e o contraste para igualar ao `eder` e ao `boles`, que estão mais nítidos. **Manter a semelhança** com cada piloto (moto, cores e capacete). |

Se for refazer algum, use a foto correspondente em `imagens/` e mantenha o nome do arquivo.

## 4. Menus e botões

Salve em `assets/ui/` e liste cada arquivo em **`assets/ui/ui.json`**. Só os arquivos listados são usados; o que faltar continua com o visual atual.

```json
{
  "panel": { "slice": 24 },
  "button": { "slice": 18 },
  "button-on": { "slice": 18 },
  "menu-bg": {},
  "pad-left": {}, "pad-right": {}, "pad-acel": {}, "pad-freio": {}, "pad-turbo": {}, "pad-pause": {}
}
```

**Toda a arte de interface é feita em escala 3x** (1 pixel do jogo = 3 pixels da imagem). Isso pode ser pixel art ampliada 3x ou arte com mais detalhe.

| Arquivo | Tamanho sugerido | Tipo | Uso |
|---|---|---|---|
| `panel.png` | 96×96 | 9-slice (`slice` = borda em px da imagem) | Painéis de informação e HUD da corrida (posição, volta, velocidade, turbo). **Miolo semitransparente escuro**, porque fica por cima da pista. |
| `button.png` | 96×60 | 9-slice | Botão/linha de menu **não selecionado**. Escuro; o texto é **branco**. |
| `button-on.png` | 96×60 | 9-slice | Botão **selecionado**. Claro/dourado; o texto é **marrom-escuro `#2a1600`**. |
| `menu-bg.png` | 960×672 | Imagem inteira | Fundo das telas de piloto, opções, campeonato, oficina, resultado e classificação. Calmo e escuro, porque tem muito texto por cima (sugestão: garagem/box de corrida à noite, com o tema do moto grupo). |
| `pad-left.png`, `pad-right.png` | 192×192 | Ícone | Botões de toque ◀ ▶ |
| `pad-acel.png`, `pad-freio.png`, `pad-turbo.png` | 192×192 | Ícone | Botões ACEL (vermelho), FREIO (cinza) e TURBO (ciano). **Aqui o texto vai desenhado na arte.** |
| `pad-pause.png` | 192×192 | Ícone | Pausa (❚❚) |

Regras do 9-slice: os 4 cantos ficam fixos, as bordas e o miolo esticam. O `slice` é a distância, em px da imagem, da borda até onde o miolo começa. Não ponha detalhes no meio das bordas, porque eles esticam. Os botões de toque são redondos e ocupam o quadrado inteiro, com transparência fora do círculo.

## 5. Mapas (cenário de fundo das pistas)

Cada pista tem um tema. O fundo tem até 4 camadas com paralaxe. Salve em `assets/maps/<tema>-<camada>.png` e liste em **`assets/maps/maps.json`**:

```json
{ "beach": ["sky", "far", "clouds"], "rionight": ["sky", "far", "near"] }
```

Pode entregar só parte das camadas ou dos temas: o que faltar continua gerado por código.

| Camada | Largura lógica | Altura lógica | Regras |
|---|---|---|---|
| `sky` | 320 | 124 | Céu fixo (não rola). **Pinte sol ou lua na arte**: com `sky` presente, o sol gerado por código é desligado. Sem transparência. |
| `clouds` | 640 | ~44 | Nuvens com fundo transparente. **Repete na horizontal** (a borda esquerda emenda com a direita). Não use em temas noturnos. |
| `far` | 640 | 60–90 | Horizonte distante (montanhas, mar, skyline). Transparente em cima, **emenda na horizontal**. A base fica na linha do horizonte, na altura 120 (116 em temas com mar ou lago). |
| `near` | 640 | 30–40 | Morros ou prédios mais próximos, rolando mais rápido. Transparente em cima, emenda na horizontal. A base fica na altura 124. |

- Desenhe em **2x ou 3x** (por exemplo `far` com 1920 px de largura). O jogo ajusta pela largura lógica.
- Abaixo das camadas o jogo pinta a cor do chão do tema (coluna "chão" abaixo). A **última linha** de `far`/`near` deve combinar com ela.

| Tema | Pista (país) | Clima | Elementos sugeridos | Chão |
|---|---|---|---|---|
| `beach` | Orla Dourada (Brasil) | Sol | Mar azul, morros verdes ao longe | `#dcc278` |
| `rain` | Serra Molhada (Brasil) | Chuva | Serra com neblina, céu cinza | `#346e34` |
| `patagonia` | Estepe Patagônica (Argentina) | Vento | Andes nevados, estepe dourada | `#b4a262` |
| `lakes` | Lagos do Sul (Argentina) | Entardecer | Lago, montanhas roxas, céu laranja | `#62803a` |
| `desert` | Cânion Vermelho (EUA) | Sol | Mesas e cânions vermelhos | `#d69e5e` |
| `city` | Avenida Neon (EUA) | Noite | Skyline com neon rosa e ciano, lua | `#25252f` |
| `mexico` | Estrada do Sol (México) | Entardecer | Mesas, céu laranja e roxo | `#cc8e50` |
| `fields` | Campos Verdes (Inglaterra) | Nublado | Colinas verdes, céu cinza claro | `#43963a` |
| `autumn` | Estrada do Outono (França) | Sol | Colinas e vinhedos, castelo pequeno ao longe | `#96963a` |
| `forest` | Bosque Escuro (Alemanha) | Chuva | Floresta escura de pinheiros, neblina | `#285428` |
| `sakura` | Passo Sakura (Japão) | Entardecer | **Monte Fuji**, céu rosa | `#5e9640` |
| `tokyo` | Tóquio Noturna (Japão) | Noite | Skyline com torre, letreiros neon | `#2a2236` |
| `outback` | Outback (Austrália) | Calor | Uluru, terra vermelha | `#c86a40` |
| `snow` | Fiorde Gelado (Noruega) | Neve | Fiorde, montanhas nevadas | `#e2e8f0` |
| `sunset` | Costa do Sol (Itália) | Entardecer | Mar e vila no penhasco | `#7e9638` |
| `rionight` | Grande Final Rio (Brasil) | Noite | **Pão de Açúcar e Cristo Redentor** iluminados | `#232a32` |

## 6. Objetos de beira de pista (opcional)

Sem mudanças em relação à rodada 1: cada objeto vira `assets/sprites/<chave>.png` e a chave entra em `assets/sprites/sprites.json`. Mantenha a proporção da tabela; pode desenhar em 2x ou 3x. A base encosta no chão.

| Chave | Proporção (L×A) | O que é |
|---|---|---|
| `palm` | 44×76 | Coqueiro |
| `pine` / `snowpine` | 40×66 | Pinheiro / com neve |
| `cactus` | 28×48 | Cacto saguaro |
| `rock` | 32×20 | Pedra |
| `building0`, `building1`, `building2` | 40×100 | Prédios noturnos (letreiro rosa / sem letreiro / ciano) |
| `lamp` | 20×72 | Poste com braço para a direita (o jogo espelha o outro lado) |
| `bill0`, `bill1`, `bill2` | 64×46 | Placas "TURBO", "MOTO+" e "RÁPIDO" |
| `chevR` | 16×20 | Placa amarela de curva à direita (o jogo espelha a da esquerda) |
| `bush` | 28×14 | Arbusto |
| `sakura` | 48×58 | Cerejeira |
| `cypress` | 16×64 | Cipreste |
| `gantry` | 200×60 | Pórtico de largada com "PATAGONIA MOTO RACING" e faixa quadriculada |
| `tussock` | 26×16 | Capim seco |
| `guanaco` | 34×32 | Guanaco |
| `lenga` | 40×52 | Árvore de folhas vermelhas |
| `autumn` / `autumn2` | 44×56 | Árvore de outono laranja / vermelha |
| `oak` | 48×52 | Carvalho |
| `hedge` | 40×12 | Muro de pedra com sebe |
| `shrubdry` | 28×16 | Arbusto seco |
| `agave` | 30×22 | Agave |

## 7. Checklist de entrega

- [x] `rcode-front.png`, `rcode-back.png` (redesenhados com as fotos da rodada 3)
- [x] `avila-front.png`, `avila-back.png` (redesenhados com as fotos da rodada 3)
- [x] `assets/ui/*.png` + `assets/ui/ui.json`
- [x] Mapas `patagonia`, `desert`, `snow` (aprovados) e céu de `sakura`
- [x] `sakura-far.png` (cone e topo nevado)
- [x] Os 12 mapas adicionais
- [x] `snow-far` diferente de `patagonia-far`
- [x] Padronização: largura dos `*-back` e contorno dos antigos
- [ ] `ribeiro-front` e `torma-front`: a versão da rodada 2 veio **quebrada** (imagem cortada na horizontal com a metade de cima deslocada; guardada em `assets/_rascunhos/*-quebrado.png`). O jogo voltou a usar as originais. Opcional: redesenhar em 3/4 **do zero**, sem recortar e colar partes da arte antiga.
- [x] (opcional) `assets/sprites/*.png` + `sprites.json`

Para conferir: `node tools/serve.js` → `http://localhost:8080`. Os pilotos aparecem em **Novo campeonato**, os menus em **Opções** e os mapas em **Corrida livre**.
