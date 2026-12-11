# Estilos de referência

## A. Documentário histórico 2.5D (pin 889812838915568731, "@therohuedits")
O que tem: fotos (de IA ou acervo) separadas em camadas, câmera avançando devagar, a câmera **atravessa a janela** e cai na cena seguinte, nuvens/névoa como transição, ano grande em serifa itálica com brilho ("1898") entrando letra a letra, nome do lugar em dourado ("GERMANY"), luz entrando pela janela (raios), poeira, tom quente/frio de cinema, logo no fim.
Como montar aqui:
- `foto_camadas.py` em cada imagem; cenas com `vao` 1200 (dissolve) ou `furo` na camada da janela (atravessar).
- Ano: `texto` `BodoniModa-Italic` 280–320 px, `entrada` letras (vem 500, giro 80), `brilho` {40, 0,9}, z −160.
- Lugar/frase: `CormorantGaramond-Bold` caixa alta, tracking 30–60, creme `#F3E6CF`; rótulo pequeno `Lato-Bold` 34 px tracking 160 em dourado `#E9C98B`.
- `raios` na direção da janela da foto, `particulas` quentes, `nevoa` em trocas alternadas, `faixa` base 70%, `vinheta` 75, `grao` 5.
- Exemplo completo testado: `exemplos/gripe1918_gen_spec.py` (32 s, 7 cenas, fotos NARA/LoC em domínio público).

## B. Colagem editorial vermelha (pin 1086986060093923250)
O que tem: fundo vinho com vinheta (`#7a0f14` → `#1a0204`), rostos recortados em P&B meio-tom (halftone), caveira/objetos de colagem flutuando em várias profundidades (moedas, bolhas, produtos), palavras serifadas grandes em caixa alta com brilho, rabiscos em giz, câmera empurrando entre as camadas, trocas rápidas (~1,5 s por frase).
Como montar aqui:
- `gradiente` (cores vinho), recortes PNG com alfa (rembg/LaMa) passados por meio-tom (fazer em Python: tons de cinza + pontos rotacionados 45°) como `imagem` `ajuste:"original"` e `flutua`.
- Objetos em z −300…+600 com `flutua` {amp 14, giro 4}; palavras `PlayfairDisplay-Bold`/`BodoniModa-Bold` 120–180 px, brilho.
- Movimento: `push` contínuo curto por frase + `balanco` 0,5; poucas cenas, muitas camadas por cena.

## C. Arte estática do Figma (padrão do usuário, skill paralaxe-arte-3d)
Mesmo pedido (câmera chega inclinada e endireita, fundo vivo, partículas, máx. 10 s, o fim é a arte) pode ser feito no AE: exportar as camadas do Figma em PNG de quadro inteiro (mesmo tamanho), uma `imagem` por camada com `ajuste:"original"`, `sobra:1` nos recortes, `chegada` forca 1 na comp inteira e repouso no fim.
