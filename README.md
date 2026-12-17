# Patagonia Moto Racing

Corrida de moto arcade em pixel art, feita para celular (retrato e paisagem), com o campeonato do Moto Grupo Patagonia: 16 pistas, 10 pilotos, oficina com 7 peças e turbo.

## Rodar localmente

```
node tools/serve.js
```

Abra `http://localhost:8080`. Para testar no celular, conecte-o na mesma rede Wi-Fi e abra `http://<ip-do-computador>:8080`.

## Publicar (GitHub Pages)

1. Envie a pasta para um repositório no GitHub.
2. Em **Settings → Pages**, escolha *Deploy from a branch*, a branch `main` e a pasta `/ (root)`.
3. O link fica em `https://<usuario>.github.io/<repositorio>/`.

Não precisa de build: o site é só HTML, CSS e JS.

## Estrutura

```
index.html              página e controles de toque
css/style.css           layout (retrato/paisagem) e botões
js/00-util.js           canvas, resolução (SS), utilitários
js/01-data.js           pilotos, pistas, temas, economia e dificuldade
js/02-sprites.js        carregamento de arte e sprites gerados por código
js/03-background.js     céu, montanhas e paralaxe
js/04-track.js          geração das pistas
js/05-audio.js          motor, efeitos e músicas (WebAudio)
js/06-state.js          estado, save e montagem da corrida
js/07-race.js           física, IA dos rivais e resultado
js/08-render.js         desenho pseudo-3D
js/09-ui.js             HUD e componentes de interface
js/10-screens.js        telas (título, menu, oficina...)
js/11-input.js          toque, teclado e tela cheia
js/12-main.js           laço principal
assets/                 fonte, logo, ícone, arte dos pilotos e do cenário
tools/serve.js          servidor local
tools/sim.js            simulador de balanceamento
ARTES.md                especificação das artes (pedido para o Codex)
backup/                 versão original em arquivo único (não é usada pelo jogo)
```

Os arquivos JS são scripts comuns, carregados em ordem e compartilhando o escopo global.

## Adicionar um piloto

1. Inclua uma entrada em `BIKES`, em `js/01-data.js` (nome, apelido, atributos e cor).
2. Salve a arte em `assets/riders/<slug>-front.png` e `<slug>-back.png` (veja `ARTES.md`).
3. Rode o simulador para conferir o equilíbrio.

## Balanceamento

```
node tools/sim.js 1 econ     # campanha completa no Normal, com compras na oficina
node tools/sim.js 2 econ     # Difícil
node tools/sim.js 1 3        # todas as pistas com todas as peças no nível 3
```

Um robô pilota o jogador. Os números ficam em `js/01-data.js`:
- A moto de fábrica começa fraca (`bikeStats` em `js/06-state.js`): o jogador progride pela oficina
- `raceCurve`: velocidade dos rivais a cada etapa (+1,5% por corrida)
- `qualFor`: posição mínima para avançar (6º → 5º → 4º → 3º ao longo da temporada)
- `DIFF`: multiplicador por dificuldade
- `PRICE` e `CASH`: economia
