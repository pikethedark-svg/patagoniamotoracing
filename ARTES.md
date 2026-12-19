# Pedido de artes — Patagonia Moto Racing (rodada 5)

Este documento especifica as artes, os nomes dos arquivos e o formato. O jogo carrega os PNGs pelo slug de cada piloto cadastrado. **Esta entrega cobre apenas as artes.** Nenhum arquivo de `js/` precisa ser alterado.

## Rodada 5: quatro pilotos novos

A rodada 4 foi aprovada (Knuckles, BadBoy e Pazze já estão no jogo). Agora entram mais quatro integrantes do moto grupo:

| Piloto | Slug | Foto |
|---|---|---|
| Dario "Legendario" | `legendario` | `imagens/Dario 'Legendario'.jpg` |
| Evanilson "O Piloto" | `piloto` | `imagens/Evanilson 'O Piloto'.jpg` |
| Jaqueson "Jack" | `jack` | `imagens/Jaqueson 'Jack'.jpg` |
| Tiago "Baiano" | `baiano` | `imagens/Tiago 'Baiano'.jpg` |

### O mais importante: mesmo padrão e fidelidade à foto

1. **Mesmo padrão dos outros 13 pilotos.** Antes de desenhar, abra lado a lado `assets/riders/knuckles-front.png`, `badboy-front.png`, `pazze-front.png`, `eder-front.png` e `avila-front.png` e iguale: escala, ângulo 3/4, contorno escuro de 1 px, 3 a 4 tons por material, reflexos na pintura, rosto e capacete legíveis, luz vindo de cima à esquerda. Colocados em fila com os demais, os novos não podem destoar.
2. **Manter os detalhes originais da foto, do piloto e da moto**, como foi feito na rodada 4: o modelo e o formato da moto, a cor exata, o farol, as rodas, os escapamentos, o capacete com suas cores e viseira, a roupa e o calçado. Quem é do grupo tem que olhar e reconhecer na hora de quem é a moto.
3. **Desenhar do zero**, sem recortar e colar partes de outros pilotos.
4. **Todos pilotando de capacete**, na posição de pilotagem (mãos no guidão, pés nas pedaleiras), mesmo que na foto estejam parados ou com o pé no chão.

### Formato (igual aos demais)

| Arquivo | Altura | Enquadramento |
|---|---|---|
| `assets/riders/<slug>-front.png` | **150 px** (largura livre, ~90–125) | Moto em 3/4 de frente, **com a frente virada para a esquerda** (como todos os outros), rodas tocando a base |
| `assets/riders/<slug>-back.png` | **112 px** (largura **56–60 px**) | Vista exatamente por trás, centralizada, pneu tocando a base no centro, lanterna a ~53% da altura |

PNG com fundo transparente, pixels duros, sem antisserrilhado e sem halo. Recorte justo, sem margem transparente. Faróis amarelo-claros (`#fff0a0`).

### 5a. Dario "Legendario" — `slug: legendario`

- **Atenção:** na foto ele está **sem capacete** (de boné) e segura o capacete na mão. Na arte, desenhe-o **usando esse capacete**, sem o boné: capacete fechado **branco, vermelho e verde** (faixas em diagonal) com **viseira transparente**.
- **Moto:** **Kawasaki Z750 verde-limão metálica**, naked. Carenagem do farol angular e pontuda em verde, tanque verde com "Kawasaki" escrito em preto, motor e quadro pretos, **coletor de escape dourado/bronze**, **ponteira preta grande** (estilo esportiva) do lado direito, para-lama dianteiro preto, **rodas pretas** com discos prata.
- **Piloto:** camiseta **verde** com gola e mangas de **friso preto**, calça **preta**, **tênis preto com detalhe branco**.
- **Cor de destaque no jogo:** verde-Kawasaki `#7cd020`.

### 5b. Evanilson "O Piloto" — `slug: piloto`

- **Moto:** **Suzuki GSX-R branca com detalhes azul-escuro e cinza**, esportiva carenada. Frente com **farol duplo** em "V" e luz central, para-brisa fumê, carenagem branca com "GSX-R" azul na lateral, retrovisores pretos com pisca laranja, **rodas azuis**.
- **Piloto:** capacete **preto** com **viseira azul espelhada**, jaqueta **azul-royal com frisos verde-limão neon** (marca Gutti escrita em cinza no peito), **luvas amarelo-neon e pretas**, calça **cinza-clara** e **tênis branco**.
- **Cor de destaque no jogo:** azul-céu `#30b0ff`.

### 5c. Jaqueson "Jack" — `slug: jack`

- **Moto:** **Honda CB 500X branca e preta**, big trail. **Para-brisa alto transparente**, farol **LED duplo** em "olhos" estreitos, frente branca com a asa da Honda em preto, **protetores de mão pretos**, **protetor de motor (crash bar) preto** tubular, **baú lateral preto** de alumínio, escapamento prata, rodas pretas.
- **Piloto:** capacete **preto com faixas vermelhas e verde-limão neon** nas laterais e viseira escura, jaqueta **preta**, **calça jeans azul** e **botas pretas**.
- **Cor de destaque no jogo:** coral `#ff6040`.

### 5d. Tiago "Baiano" — `slug: baiano`

- **Moto:** **Kawasaki Ninja 250/300 preta brilhante**, esportiva carenada. **Farol duplo** pontudo, para-brisa fumê, grafismo **"Ninja" grande em cinza-prata** na carenagem lateral, "Kawasaki" em branco no tanque e na carenagem de baixo, **rodas pretas** com friso prata e discos prata.
- **Piloto:** capacete **preto fosco com detalhes cinza-chumbo** e viseira escura (tem uma **câmera de ação** presa no queixo), **camiseta branca** de manga curta, relógio no pulso, calça **jeans escura** e **botas pretas**.
- **Cor de destaque no jogo:** prata `#b8c0d0`.

Enquanto os arquivos não existirem, os quatro usam a arte provisória `legacy/red-sport`.

## Checklist de entrega

- [ ] `legendario-front.png`, `legendario-back.png` (de capacete!)
- [ ] `piloto-front.png`, `piloto-back.png`
- [ ] `jack-front.png`, `jack-back.png`
- [ ] `baiano-front.png`, `baiano-back.png`

Para conferir: `node tools/serve.js` → `http://localhost:8080`, tela **Novo campeonato**. Compare os novos ao lado dos outros pilotos.

## Referência: estilo geral

- **Pixel art de 16 bits**, estilo arcade dos anos 90.
- Paleta do jogo: amarelo `#f8d020`, ciano `#9ef0ff`, azul-marinho `#101c58` / `#040818` e vermelho `#f04020`.
- Mapas, interface e objetos de pista já estão entregues e aprovados (`assets/maps/`, `assets/ui/`, `assets/sprites/`); não é preciso mexer neles.
