#!/usr/bin/env python3
"""Procura buracos (borda de camada aparecendo) num render feito com render.jsx {"qa": true}.

Com qa ligado o fundo da comp vira magenta; todo pixel magenta no video e um lugar onde nenhuma camada
cobre o quadro. Lista os trechos com buraco e salva um quadro de cada trecho para olhar.

uso: python3 qa_bordas.py render_qa.mp4 [pasta_quadros] [--limite 0.0005]
saida: "OK sem buracos" ou os trechos (tempo inicial-final, % maximo da tela, lado onde aparece).
"""
import subprocess, sys, os, argparse
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("pasta", nargs="?")
ap.add_argument("--limite", type=float, default=0.0005, help="fracao minima da tela para contar como buraco")
ap.add_argument("--fps", type=float, default=10)
a = ap.parse_args()

pr = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                     "-of", "csv=p=0", a.video], capture_output=True, text=True, check=True)
w, h = [int(x) for x in pr.stdout.strip().split(",")[:2]]
sw, sh = 270, int(270 * h / w) // 2 * 2
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vf", f"fps={a.fps},scale={sw}:{sh}",
                      "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, sh, sw, 3).astype(np.int16)
r, g, b = fr[..., 0], fr[..., 1], fr[..., 2]
mag = (r > 200) & (b > 200) & (g < 70)          # magenta puro (tolerante a compressao)
frac = mag.mean(axis=(1, 2))
ruins = frac > a.limite
if not ruins.any():
    print(f"OK sem buracos ({len(frac)} quadros a {a.fps} fps)"); sys.exit(0)
trechos, i = [], 0
while i < len(frac):
    if ruins[i]:
        j = i
        while j + 1 < len(frac) and ruins[j + 1]: j += 1
        trechos.append((i, j)); i = j + 1
    else: i += 1
if a.pasta: os.makedirs(a.pasta, exist_ok=True)
for (i, j) in trechos:
    k = i + int(np.argmax(frac[i:j + 1]))
    m = mag[k]; ys, xs = np.nonzero(m)
    lados = []
    if (xs < sw * 0.1).any(): lados.append("esquerda")
    if (xs > sw * 0.9).any(): lados.append("direita")
    if (ys < sh * 0.1).any(): lados.append("topo")
    if (ys > sh * 0.9).any(): lados.append("base")
    if not lados: lados.append("meio")
    print(f"BURACO {i / a.fps:.1f}-{(j + 1) / a.fps:.1f}s  max {frac[k] * 100:.2f}% da tela  ({', '.join(lados)})")
    if a.pasta:
        t = k / a.fps
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", a.video, "-frames:v", "1",
                        os.path.join(a.pasta, f"buraco_{t:05.2f}s.jpg")], check=False)
sys.exit(1)
