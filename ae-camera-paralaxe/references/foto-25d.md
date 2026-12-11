# Foto → 2.5D

## Fontes sem custo
- Wikimedia Commons (filtrar `Public domain`/`CC0`; NARA e Library of Congress quase tudo PD). API: `action=query&generator=search&gsrsearch=<termo> filetype:bitmap&prop=imageinfo&iiprop=url|size|extmetadata`. Baixar o **original** (`ii.url`); miniaturas fora dos tamanhos padrão dão erro. User-Agent genérico, sem e-mail do usuário.
- Imagem de IA (Gemini, Magnific, etc.) custa crédito: pedir antes, mostrar prévia (regra do usuário).

## foto_camadas.py
```
uv run -q --python 3.11 --with transformers --with torch --with "numpy<2" --with pillow \
  --with simple-lama-inpainting python -I foto_camadas.py FOTO PASTA NOME --foco 0.6 --sepia
```
- Recorte 9:16 em 1350×2400 (125% da comp: margem para push-in). `--foco` = centro horizontal; `--crop x,y,w,h` para escolher na mão.
- Cortes de profundidade por **Otsu em 3 classes** (quantis cortavam a pessoa no meio quando a foto é quase toda "perto"). Forçar com `--cortes 0.4,0.75`.
- O fundo é preenchido pelo LaMa onde estavam meio e frente (folga de 41 px); o meio é preenchido onde estava a frente. Bordas suavizadas.
- `--sepia` aplica o tom no fim (o preenchimento fica com o mesmo tom).
- O LaMa vem salvo para CUDA: o script força `map_location="cpu"`. ~20 s por foto no Mac (modelos em cache depois da 1ª vez).
- z sugerido: fundo 520, meio 170, frente −130 (`--z`).

## Conferir na _previa.jpg
1. Pessoa/objeto principal inteiro na **frente** ou inteiro no **meio** (nunca cortado na cintura).
2. Chão contínuo dividido entre camadas descola um pouco no movimento: aceitável com push suave; se incomodar, `--sem-meio`.
3. Fundo preenchido sem "fantasma" grande na área que fica visível quando a frente se desloca.

## Movimento que funciona com fotos
Push contínuo de 150–200 px por cena (ease 25), balanço 0,3°, chegada só na primeira cena. Órbita forte rasga as camadas.
