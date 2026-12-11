#!/usr/bin/env python3
"""Foto -> camadas 2.5D para o After Effects (fundo preenchido, meio e frente recortados por profundidade).

uso (as dependencias vem pelo uv, num ambiente temporario; modelos ficam em cache depois da 1a vez):
  uv run -q --python 3.11 --with transformers --with torch --with "numpy<2" --with pillow \
     --with simple-lama-inpainting python -I foto_camadas.py FOTO PASTA_SAIDA NOME \
     [--crop x,y,w,h | --foco 0.5] [--w 1350 --h 2400] [--cortes 0.45,0.72] [--sem-meio] [--sepia]

- recorta a foto na proporcao da comp (padrao 9:16, 1350x2400 = 125% de 1080x1920, sobra para push-in)
  --crop em pixels da foto original, ou --foco = centro horizontal (0..1) para um recorte de altura inteira
- profundidade: Depth Anything V2 Small (perto = claro)
- cortes: limiares de profundidade normalizada (0..1). Acima do 2o = frente, entre o 1o e o 2o = meio
  (padrao: quantis 55% e 82% da propria imagem). --sem-meio faz so fundo + frente.
- fundo: LaMa preenche onde estavam meio e frente (com folga), para a camera poder deslocar as camadas
- meio: LaMa tira a frente de dentro dele; borda suavizada
Saida: NOME_fundo.png, NOME_meio.png, NOME_frente.png, NOME_depth.png, NOME_previa.jpg, NOME.json
       (o json traz a sugestao de z de cada camada para o spec do build_cena.jsx)
"""
import sys, os, json, argparse
import numpy as np
from PIL import Image, ImageFilter, ImageOps

ap = argparse.ArgumentParser()
ap.add_argument("foto"); ap.add_argument("saida"); ap.add_argument("nome")
ap.add_argument("--crop"); ap.add_argument("--foco", type=float, default=0.5)
ap.add_argument("--w", type=int, default=1350); ap.add_argument("--h", type=int, default=2400)
ap.add_argument("--cortes"); ap.add_argument("--sem-meio", action="store_true")
ap.add_argument("--sepia", action="store_true", help="tom quente de foto antiga")
ap.add_argument("--z", default="520,170,-130", help="z sugerido fundo,meio,frente")
a = ap.parse_args()
os.makedirs(a.saida, exist_ok=True)
Image.MAX_IMAGE_PIXELS = None

im = ImageOps.exif_transpose(Image.open(a.foto)).convert("RGB")
W, H = im.size
ar = a.w / a.h
if a.crop:
    x, y, w, h = [int(float(v)) for v in a.crop.split(",")]
else:
    if W / H > ar: h = H; w = int(H * ar); y = 0; x = int(min(max(a.foco * W - w / 2, 0), W - w))
    else: w = W; h = int(W / ar); x = 0; y = int((H - h) / 2)
im = im.crop((x, y, x + w, y + h)).resize((a.w, a.h), Image.LANCZOS)
def tom(img):
    # tom quente de foto antiga, aplicado no fim (assim o que o LaMa preencheu fica com o mesmo tom)
    if not a.sepia: return img
    alpha = img.getchannel("A") if img.mode == "RGBA" else None
    g = np.asarray(ImageOps.grayscale(img.convert("RGB")), np.float32) / 255
    g = np.clip((g - 0.04) / 0.94, 0, 1) ** 1.05
    t = Image.fromarray((np.clip(np.stack([g + 0.04, g * 0.9 + 0.025, g * 0.74 + 0.01], -1), 0, 1) * 255).astype(np.uint8))
    if alpha is not None: t.putalpha(alpha)
    return t

# ---- profundidade (inferencia em ~1024 px, depois volta ao tamanho) ----
import torch
from transformers import pipeline
pipe = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf")
small = im.resize((a.w * 1024 // a.h, 1024))
d = pipe(small)["predicted_depth"]
d = d[None, None] if d.ndim == 2 else d[None]
d = torch.nn.functional.interpolate(d, size=(a.h, a.w), mode="bicubic")[0, 0].numpy()
d = (d - d.min()) / max(1e-6, d.max() - d.min())
Image.fromarray((d * 255).astype(np.uint8)).save(f"{a.saida}/{a.nome}_depth.png")

def otsu3(x, bins=128):
    # Otsu em 3 classes (fundo / meio / frente): acha os 2 limiares que mais separam a profundidade.
    # Funciona melhor que quantis quando a foto e quase toda "perto" (retratos, grupos de pessoas).
    h, e = np.histogram(x, bins=bins, range=(0, 1)); p = h / h.sum(); c = (e[:-1] + e[1:]) / 2
    P = np.cumsum(p); M = np.cumsum(p * c); mt = M[-1]; best, bt = -1, (0.4, 0.75)
    for i in range(4, bins - 8):
        for j in range(i + 4, bins - 4):
            w0, w1, w2 = P[i], P[j] - P[i], 1 - P[j]
            if min(w0, w1, w2) < 0.04: continue
            m0, m1, m2 = M[i] / w0, (M[j] - M[i]) / w1, (mt - M[j]) / w2
            v = w0 * (m0 - mt) ** 2 + w1 * (m1 - mt) ** 2 + w2 * (m2 - mt) ** 2
            if v > best: best, bt = v, (float(e[i + 1]), float(e[j + 1]))
    return bt

if a.cortes: t1, t2 = [float(v) for v in a.cortes.split(",")]
else: t1, t2 = otsu3(d)

def mask(cond, grow=0, blur=0):
    m = Image.fromarray((cond * 255).astype(np.uint8))
    m = m.filter(ImageFilter.MedianFilter(7))                     # tira ilhas pequenas
    if grow > 0: m = m.filter(ImageFilter.MaxFilter(grow | 1))
    if grow < 0: m = m.filter(ImageFilter.MinFilter((-grow) | 1))
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return m

frente = mask(d >= t2)
meio_e_frente = mask(d >= (t2 if a.sem_meio else t1))

from simple_lama_inpainting import SimpleLama
# o big-lama.pt vem salvo para CUDA e o SimpleLama carrega sem map_location: forca a CPU no Mac
_jit_load = torch.jit.load
torch.jit.load = lambda p, *x, **k: _jit_load(p, map_location="cpu")
lama = SimpleLama(device=torch.device("cpu"))
def inpaint(img, m):
    # LaMa em ~1024 px de altura (mais rapido e estavel); depois volta e so substitui dentro da mascara
    s = 1024 / img.height
    sm = img.resize((int(img.width * s) // 8 * 8, 1024)); mm = m.resize(sm.size)
    out = lama(sm, mm).crop((0, 0, sm.width, sm.height)).resize(img.size, Image.LANCZOS)
    soft = m.filter(ImageFilter.GaussianBlur(6))
    return Image.composite(out, img, soft)

fundo = inpaint(im, mask(np.asarray(meio_e_frente) > 127, grow=41))
fundo = tom(fundo); fundo.save(f"{a.saida}/{a.nome}_fundo.png")
camadas = [{"tipo": "imagem", "arquivo": os.path.abspath(f"{a.saida}/{a.nome}_fundo.png"), "nome": f"{a.nome} fundo", "z": int(a.z.split(',')[0])}]

if not a.sem_meio:
    sem_frente = inpaint(im, mask(np.asarray(frente) > 127, grow=25))
    am = mask(np.asarray(meio_e_frente) > 127, grow=5, blur=2.5)
    meio = sem_frente.copy(); meio.putalpha(am); meio = tom(meio)
    meio.save(f"{a.saida}/{a.nome}_meio.png")
    camadas.append({"tipo": "imagem", "arquivo": os.path.abspath(f"{a.saida}/{a.nome}_meio.png"), "nome": f"{a.nome} meio", "z": int(a.z.split(',')[1]), "ajuste": "cobrir", "sobra": 1})

af = mask(np.asarray(frente) > 127, grow=3, blur=2)
fr = im.copy(); fr.putalpha(af); fr = tom(fr)
fr.save(f"{a.saida}/{a.nome}_frente.png")
camadas.append({"tipo": "imagem", "arquivo": os.path.abspath(f"{a.saida}/{a.nome}_frente.png"), "nome": f"{a.nome} frente", "z": int(a.z.split(',')[2]), "ajuste": "cobrir", "sobra": 1})

# previa: original | profundidade | fundo preenchido | frente sobre xadrez
def xadrez(rgba):
    bg = Image.new("RGB", rgba.size, (255, 0, 255)); bg.paste(rgba, (0, 0), rgba); return bg
tw = 300; th = int(tw * a.h / a.w)
pv = [tom(im), Image.fromarray((d * 255).astype(np.uint8)).convert("RGB"), fundo, xadrez(fr)]
if not a.sem_meio: pv.insert(3, xadrez(meio))
sheet = Image.new("RGB", (tw * len(pv), th))
for i, p in enumerate(pv): sheet.paste(p.resize((tw, th)), (i * tw, 0))
sheet.save(f"{a.saida}/{a.nome}_previa.jpg", quality=85)
json.dump({"crop": [x, y, w, h], "cortes": [t1, t2], "camadas": camadas}, open(f"{a.saida}/{a.nome}.json", "w"), indent=1, ensure_ascii=False)
print("ok", a.nome, "cortes", round(t1, 3), round(t2, 3))
