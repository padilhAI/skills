# Spec do build_cena.jsx

```json
{
  "comp":   {"nome":"GRIPE 1918 - PARALAXE","pasta":"Gripe 1918","w":1080,"h":1920,"fps":30,"dur":32,"fundo":"#050302"},
  "camera": {"mm":35,
             "dof":{"focoZ":170,"abertura":45},
             "motionBlur":false,
             "movimentos":[ ... ]},
  "cenas":  [ {"camadas":[ ... ], "vao":1200, "nevoa":true}, ... ],
  "semente": 1918
}
```

- `comp.nome` é recriada do zero a cada build. Mídia vai para `<pasta> midia`, pré-comps de sobra para `<pasta> precomps`.
- `camera.mm`: lente (35 = padrão; 24–28 = mais paralaxe/distorção; 50+ = mais plano).
- `dof.focoZ`: profundidade local que fica em foco (170 = camada do meio das fotos). O foco acompanha a câmera e passa para a cena seguinte sozinho.

## Cenas

Cada cena fica num trecho de Z: `Z0 = soma dos vao anteriores` (padrão `vao` 1800; para fotos 2.5D com fundo em z 520 e frente em −130, `vao` 1200 basta: a cena seguinte inteira tem que ficar atrás do fundo da anterior).

- `nevoa: true | "#cor"` — névoa (Fractal Noise, tela) cobrindo a troca para a próxima cena.
- `dissolveFracao: [0.3, 0.75]` — em que parte da viagem `ir` a cena some.
- Uma camada com `furo` vira a saída da cena: a câmera atravessa o buraco (janela) e a cena seguinte é ampliada para cobrir a tela na passagem; não há dissolve.
- `zoom`: força a ampliação da cena.

## Camadas

Campos comuns: `nome`, `z` (local; + longe, − perto), `pos` [x,y] (onde aparece em repouso), `opacidade`, `mescla` (`"ADD"`, `"SCREEN"`, `"MULTIPLY"`…), `desfoque`, `brilho` {raio,intensidade}, `rot` [x,y,z], `entrada`, `saida` {de,dur}, `flutua` {amp,periodo,giro}, `de`/`ate` (in/out da camada).

| tipo | campos |
|---|---|
| `imagem` | `arquivo` (absoluto), `ajuste` `"cobrir"` (padrão) / `"conter"` / `"original"` / número %, `sobra` (número = escala extra sem espelho; omitido em `cobrir` = espelho automático), `furo` [x,y,w,h,suave] em px da imagem |
| `texto` | `texto`, `fonte` (PostScript, ex. `BodoniModa-Italic`, `CormorantGaramond-Bold`, `PlayfairDisplay-Bold`, `Lato-Bold`), `tam`, `cor`, `tracking`, `entrada` {tipo `letras`/`sobe`/`fade`, de, dur, vem (px de onde as letras vêm, em Z), giro (graus Y)} |
| `gradiente` | `cores` [centro, borda], `escala` (tamanho do sólido × comp, padrão 2.2), `z` |
| `solido` | `cor`, `w`, `h` |
| `particulas` | `n`, `zMin`, `zMax`, `cor`, `tam` [min,max], `sobe` (px/s), `opacidade` [min,max], `desfoque` |
| `raios` | `pos`, `angulo`, `cor`, `n`, `z` |
| `passagem` | `de`, `dur`, `lado` (`esq`/`dir`), `cor` — massa escura desfocada rente à câmera |
| `faixa` | `lado` (`base`/`topo`), `altura`, `forca` — 2D, por cima |
| `vinheta` | `forca`, `suave` — 2D |
| `grao` | `quant` — camada de ajuste 2D |

`entrada` em imagem/sólido: `fade`, `sobe` (dist), `escala` (80→100%), `moeda` (gira 540° em Y).

## Movimentos (`camera.movimentos`)

| tipo | efeito |
|---|---|
| `chegada` {de,ate,forca} | começa recuada 450×forca px e inclinada (12°/−6°/−2,5° × forca) e endireita no repouso |
| `push` {de,ate,dist,ease} | avança `dist` px (negativo recua). `ease` 25–40 = movimento contínuo |
| `ir` {de,ate,cena,ease} | viaja até o repouso da cena `cena` (índice a partir de 0) |
| `pan` {de,ate,dx,dy} | desloca a câmera |
| `orbita` {de,ate,y,x} | gira em volta do ponto de foco |
| `balanco` {de,ate,amp,passo} | câmera na mão (graus pequenos, 0,3–0,6) |

Os movimentos geram keyframes no `CAM TRAVEL` (posição) e na `CAM ORBITA` (rotação). A câmera fica em `[0,0,-zoom]` dentro deles; zoom e foco ficam na `CAMERA`.
