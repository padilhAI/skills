# Rig e contas

## Rig
```
CAM TRAVEL (null 3D, âncora 0)  posição = [W/2, H/2, Z0 da cena]   ← dolly/push/viagem entre cenas
  └ CAM ORBITA (null 3D)        rotação X/Y/Z                      ← chegada inclinada, órbita, balanço
      └ CAMERA                  [0,0,-zoom], sem auto-orientação    ← zoom (lente) e foco
```
Em repouso (travel no centro, órbita 0) uma camada em z=0 aparece a 100%, igual à arte.

- Zoom da lente: `zoom = W × mm / 36` (filme de 36 mm na horizontal, padrão do AE). 35 mm em 1080 → 1050 px; em 1920 → 1867 px.
- Para o usuário mexer: mover `CAM TRAVEL` (Z = avançar), girar `CAM ORBITA`, trocar o zoom da `CAMERA`.

## Profundidade sem mudar o enquadramento
Um plano em z aparece reduzido por `zoom / (zoom + z)`. Para compensar:
`k = (zoom + z) / zoom` → escala × k e deslocamento do centro × k (`planoZ`). Ex.: zoom 1050, z = 520 → k = 1,495.

## Sobra (borda)
- Recuo de `back` px e rotação de `rot` graus mostram mais do plano: `sobra ≈ (zoom+z+back)/(zoom+z) × (1+0,022·rot) × 1,03` (`sobraNecessaria`). Chegada com força 1 + fundo em 520 → ~1,6.
- A sobra é feita com **espelho** numa pré-comp 2D maior (Motion Tile, saída = sobra, bordas espelhadas). A arte em repouso não muda.
- **Não** aplicar Motion Tile direto na camada 3D: no AE 2027 a camada passa a ser desenhada na frente de todas.
- Entrada por furo (janela): a cena seguinte precisa cobrir a tela quando a câmera passa pelo plano do furo → `zoomCena = (Z0+zFundo − zFuro)/(zoom+zFundo) × 1,06`.

## Troca de cena por dissolve
A cena seguinte fica inteira atrás do fundo da anterior (`vao > zFundo − zFrente + folga`). Durante o `ir`, as camadas da cena anterior vão a 0 entre 30% e 75% da viagem; a frente e os textos passam rente à câmera (paralaxe natural). A borda espelhada do fundo seguinte cobre a tela enquanto ele ainda está longe. Névoa opcional por cima.

## DOF
`dofSegue`: amostra o `CAM TRAVEL` a cada 0,25 s e grava a distância de foco até o plano `focoZ` da primeira cena que ainda está na frente da câmera. No Advanced 3D a "Blur Level" fica oculta (try/catch); abertura 35–60 é sutil em 1080.

## Armadilhas (AE 2027, testado em 27/11/2026)
- `DoScriptFile` via AppleScript devolve 1 e não roda nada → `DoScript "$.evalFile(File('…'))"` (já no `ae_run.sh`).
- A preferência "scripts gravam arquivos" pode ser ligada por script: `app.preferences.savePrefAsLong("Main Pref Section v2","Pref_SCRIPTING_FILE_NETWORK_SECURITY",1,PREFType.PREF_Type_MACHINE_SPECIFIC)` + `saveToDisk()`.
- AE em português: nomes de modelos da fila ("Corresponder configurações de renderização"), efeitos ("Largura da saída"). Usar matchName e índices, nunca nomes.
- Câmera não tem Escala/Âncora: ler essas propriedades nela dá erro "divisão por zero".
- `cat > arquivo` sem heredoc numa linha de comando trava esperando entrada (aconteceu no teste).
