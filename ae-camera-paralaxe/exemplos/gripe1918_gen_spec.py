import json, os
import sys
# uso: python3 gripe1918_gen_spec.py PASTA  (PASTA/camadas/<nome>.json vindos do foto_camadas.py)
D = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.getcwd()
C = os.path.join(D, "camadas")
FONTE_ANO, FONTE_LEG, FONTE_SUB = "BodoniModa-Italic", "CormorantGaramond-Bold", "Lato-Bold"
CREME, OURO = "#F3E6CF", "#E9C98B"

def foto(nome):
    return json.load(open(os.path.join(C, nome + ".json")))["camadas"]

def legenda(txt, de, y=1360, tam=86, z=-60, cor=CREME, fonte=FONTE_LEG, dur=0.9, tracking=30):
    return {"tipo": "texto", "texto": txt, "fonte": fonte, "tam": tam, "cor": cor, "pos": [540, y], "z": z,
            "tracking": tracking, "entrada": {"tipo": "letras", "de": de, "dur": dur, "vem": 320, "giro": 60},
            "brilho": {"raio": 18, "intensidade": 0.35}}

def poeira(n=22):
    return {"tipo": "particulas", "n": n, "zMin": -250, "zMax": 650, "cor": "#FFE2B8", "tam": [2, 7], "sobe": 18, "opacidade": [25, 70]}

# tempos: chegada/push em cada cena e 1 s de viagem entre cenas
T = [0.0, 5.0, 9.6, 14.2, 18.8, 23.4, 28.0]   # chegada de cada cena (repouso)
cenas = []
# 1. Camp Funston
c = foto("funston")
c += [{"tipo": "texto", "texto": "1918", "fonte": FONTE_ANO, "tam": 300, "cor": "#FFF6E6", "pos": [540, 560], "z": -160,
       "tracking": 10, "entrada": {"tipo": "letras", "de": 0.35, "dur": 1.5, "vem": 500, "giro": 80}, "brilho": {"raio": 40, "intensidade": 0.9}},
      legenda("KANSAS, MARÇO", 1.6, y=1330, tam=78),
      {"tipo": "texto", "texto": "OS PRIMEIROS CASOS REGISTRADOS", "fonte": FONTE_SUB, "tam": 34, "cor": OURO, "pos": [540, 1420], "z": -60,
       "tracking": 160, "entrada": {"tipo": "fade", "de": 2.2, "dur": 0.8}},
      {"tipo": "raios", "pos": [300, 700], "angulo": 28, "z": 260, "n": 6},
      poeira()]
cenas.append({"camadas": c, "nevoa": True, "vao": 1200})
# 2. Policia de Seattle
c = foto("policia") + [legenda("MÁSCARAS", T[1] + 0.5, y=1330, tam=104), legenda("VIRARAM REGRA NAS RUAS", T[1] + 1.1, y=1440, tam=58, tracking=60), poeira(16)]
cenas.append({"camadas": c, "vao": 1200})
# 3. Oakland
c = foto("oakland") + [legenda("AUDITÓRIOS", T[2] + 0.5, y=1330, tam=100), legenda("VIRARAM HOSPITAIS", T[2] + 1.1, y=1440, tam=62, tracking=60), poeira(18)]
cenas.append({"camadas": c, "nevoa": True, "vao": 1200})
# 4. Enfermeiras
c = foto("enfermeiras") + [legenda("MÉDICOS E ENFERMEIRAS", T[3] + 0.5, y=1330, tam=70, tracking=40), legenda("NO LIMITE", T[3] + 1.2, y=1440, tam=96), poeira(16)]
cenas.append({"camadas": c, "vao": 1200})
# 5. Cruz Vermelha
c = foto("cruz") + [legenda("NAS MACAS", T[4] + 0.5, y=1330, tam=100), legenda("DOENTES DEMAIS PARA ANDAR", T[4] + 1.1, y=1440, tam=54, tracking=60), poeira(14)]
cenas.append({"camadas": c, "nevoa": True, "vao": 1200})
# 6. Walter Reed
c = foto("walter") + [legenda("1 EM CADA 3 PESSOAS", T[5] + 0.5, y=1330, tam=74, tracking=40), legenda("FOI INFECTADA", T[5] + 1.2, y=1440, tam=90), poeira(16)]
cenas.append({"camadas": c, "vao": 1200})
# 7. Fecho
cenas.append({"camadas": [
    {"tipo": "gradiente", "cores": ["#3A2416", "#070403"], "z": 900},
    {"tipo": "texto", "texto": "50 MILHÕES", "fonte": "PlayfairDisplay-Bold", "tam": 150, "cor": "#FFF3E0", "pos": [540, 860], "z": -80,
     "tracking": 0, "entrada": {"tipo": "letras", "de": T[6] + 0.3, "dur": 1.2, "vem": 600, "giro": 90}, "brilho": {"raio": 45, "intensidade": 1.0}},
    legenda("DE MORTOS NO MUNDO", T[6] + 1.2, y=1010, tam=64, tracking=60),
    {"tipo": "texto", "texto": "A GRIPE ESPANHOLA · 1918", "fonte": FONTE_SUB, "tam": 34, "cor": OURO, "pos": [540, 1120], "z": -40,
     "tracking": 200, "entrada": {"tipo": "fade", "de": T[6] + 2.0, "dur": 1.0}},
    {"tipo": "particulas", "n": 40, "zMin": -300, "zMax": 800, "cor": "#FFD9A8", "tam": [2, 8], "sobe": 22, "opacidade": [30, 80]}]})

movs = [{"tipo": "chegada", "de": 0, "ate": 2.6, "forca": 0.9}, {"tipo": "push", "de": 2.6, "ate": 4.0, "dist": 160, "ease": 30}]
for i in range(1, 7):
    movs.append({"tipo": "ir", "de": T[i] - 1.0, "ate": T[i], "cena": i, "ease": 60})
    fim = (T[i + 1] - 1.0) if i < 6 else 32.0
    movs.append({"tipo": "push", "de": T[i], "ate": fim, "dist": 170 if i < 6 else 140, "ease": 25})
movs.append({"tipo": "balanco", "de": 0, "ate": 32, "amp": 0.3, "passo": 1.1})

spec = {"comp": {"nome": "GRIPE 1918 - PARALAXE", "pasta": "Gripe 1918", "w": 1080, "h": 1920, "fps": 30, "dur": 32, "fundo": "#050302"},
        "camera": {"mm": 35, "dof": {"focoZ": 170, "abertura": 45, "blur": 100}, "movimentos": movs},
        "cenas": cenas, "semente": 1918}
cenas[-1]["camadas"] += [{"tipo": "faixa", "lado": "base", "altura": 760, "forca": 70}, {"tipo": "vinheta", "forca": 75}, {"tipo": "grao", "quant": 5}]
json.dump(spec, open(os.path.join(D, "spec_gripe1918.json"), "w"), ensure_ascii=False, indent=1)
print("ok", len(cenas), "cenas")
