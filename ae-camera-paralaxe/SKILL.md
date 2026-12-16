---
name: ae-camera-paralaxe
description: 'Câmera 3D com paralaxe DENTRO do After Effects, montada por script a partir de um JSON — fotos virando 2.5D (profundidade + preenchimento do fundo), arte estática em camadas, tipografia 3D letra a letra, viagem da câmera atravessando janela/névoa de uma cena para outra, poeira, raios de luz, DOF, grão e vinheta; e rastreamento de câmera (3D Camera Tracker) para pôr texto/objeto 3D num vídeo filmado. Use quando o usuário pedir "paralaxe no After Effects", "câmera 3D no AE", "foto 2.5D", "documentário com fotos antigas em 3D", "efeito de fotos históricas se mexendo", "atravessar a janela para a próxima cena", "texto 3D no vídeo filmado / camera tracker", ou mandar referência de vídeo nesse estilo (ex.: pins do Pinterest de edição histórica/colagem editorial com câmera 3D).'
license: MIT. Copyright (c) 2026 Paulo Padilha. Texto da licença em https://github.com/padilhAI/skills/blob/main/LICENSE
metadata:
  author: Paulo Padilha (padilhAI)
  source: https://github.com/padilhAI/skills
---

# Câmera 3D e paralaxe no After Effects

Tudo é montado no After Effects aberto por ExtendScript, com keyframes editáveis (sem expressões), nulls de controle com nome e uma comp por peça. Depende da skill **after-effects-scripting** (o `run.sh` daqui usa o `ae_run.sh` e o `lib.jsx` dela).

## Arquivos

| Arquivo | Para quê |
|---|---|
| `scripts/run.sh <script.jsx> [spec.json \| json] [timeout]` | Roda um script no AE com `cam_lib.jsx` junto. |
| `scripts/cam_lib.jsx` | Rig de câmera (`camRig`), `planoZ` (profundidade sem mudar o enquadramento de repouso), `estenderEspelho`, movimentos, `dofSegue`, partículas, raios, névoa, passagem rente, texto 3D letra a letra, faixa escura, vinheta, grão. |
| `scripts/build_cena.jsx` | Monta a comp inteira a partir de um spec JSON. **É o caminho normal.** Ver `references/spec.md`. |
| `scripts/foto_camadas.py` | Foto → `fundo` (preenchido com LaMa), `meio` e `frente` (recortes por profundidade, Depth Anything V2) + json com as camadas para o spec. |
| `scripts/render.jsx` | Render H.264 pela fila (`qa:true` deixa o fundo da comp magenta para achar buracos). |
| `scripts/qa_bordas.py` | Lê o render de QA e lista os trechos onde a câmera mostrou a borda de alguma camada. |
| `scripts/ui_click.swift` | Clique real (CGEvent), para o botão "Criar câmera" do Camera Tracker. |
| `references/spec.md` | Formato do spec, tipos de camada, movimentos, transições. |
| `references/rig-e-matematica.md` | Como o rig funciona, contas de profundidade/escala/sobra, DOF, armadilhas do AE 2027. |
| `references/foto-25d.md` | Fotos antigas/IA virando 2.5D: recorte, cortes de profundidade, o que conferir. |
| `references/camera-track.md` | Vídeo filmado: 3D Camera Tracker, plano de chão, texto/objeto preso na cena. |
| `references/estilos.md` | Receitas dos estilos de referência (documentário histórico, colagem editorial vermelha, arte do Figma). |

## Fluxo (fotos/arte → vídeo)

1. **Roteiro curto e prévia**: cenas, frase de cada uma, duração. Se a peça vai consumir crédito (imagem de IA, música), mostrar antes a prévia/storyboard e esperar o ok (regra do usuário). Foto de acervo em domínio público (Wikimedia/NARA/LoC) não custa nada: dá para testar direto.
2. **Camadas**: para cada foto, `foto_camadas.py` (comando no topo do arquivo; roda com `uv`). Olhar a `_previa.jpg`: o corte da frente deve pegar a pessoa/objeto inteiro. Se cortar no meio do corpo, passar `--cortes a,b` (ver profundidade na prévia) ou `--sem-meio`.
3. **Spec**: escrever o JSON (gerar por Python quando forem muitas cenas). Tempos: cada cena ~4,5 s de repouso + 1 s de viagem.
4. **Montar**: `run.sh build_cena.jsx spec.json`. Ler o log: sobra espelhada de cada fundo, horários das trocas.
5. **QA**: `run.sh render.jsx '{"comp":"…","out":"/abs/qa.mp4","half":true,"qa":true}' 1800` e `qa_bordas.py qa.mp4 pasta`. Corrigir qualquer BURACO (mais sobra, menos `forca` na chegada, `vao` maior). Depois folha de quadros (ffmpeg `tile`) e olhar: texto legível no tamanho real, nada cortado, pessoa inteira no quadro.
6. **Render final** sem `qa`, `half:false`. O render de QA é temporário: apagar ao terminar.
7. **Entregar**: comp e pasta no projeto, o que cada null controla, créditos das fotos (domínio público: citar acervo), e o que ficou de fora.

## Regras que valem sempre

- Renderizador **Advanced 3D** (`ADBE Calder`, o build já põe). O Clássico 3D ordena errado pré-comps grandes e põe a cena de trás na frente da da frente.
- Fundo opaco sempre com **sobra espelhada** (pré-comp + Motion Tile, automático no build). Nunca Motion Tile direto numa camada 3D (mesmo bug de ordem).
- A arte/foto em repouso não muda: profundidade compensada por escala (`planoZ`). Recortes com alfa (`meio`, `frente`) usam `"sobra": 1`.
- No AE 2027, `DoScriptFile` por AppleScript não roda; o `ae_run.sh` já usa `DoScript "$.evalFile(...)"`. Propriedades ocultas no Advanced 3D (Blur Level, às vezes Aperture) ficam em `try`.
- Legenda com peso e contraste: faixa escura na base (`"tipo":"faixa"`), brilho leve, fonte serifada em caixa alta. Conferir no tamanho real.
- Vídeo vertical para Reels/TikTok: texto entre y≈300 e y≈1500 (a interface cobre a base e a direita).
- Sem música por padrão; trilha (ElevenLabs) só se o usuário pedir.
