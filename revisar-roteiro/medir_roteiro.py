#!/usr/bin/env python3
"""Mede um roteiro falado e emite alertas mecânicos. Não dá veredito.

Adaptado de medir_roteiro.py (paullabs/roteiro-youtube, licença MIT, ver ORIGEM.md)
para roteiros curtos (motion, reels, shorts) e para o formato da Fábrica de Motion:
tabela com coluna de fala e narração num bloco de código com marcações do ElevenLabs v3.

O que é medido como fala, nesta ordem:
  1. o maior bloco de código cercado por ``` (a narração pronta para o ElevenLabs);
  2. senão, a coluna "fala", "narração", "locução" ou "texto falado" de uma tabela markdown;
  3. senão, o texto inteiro, sem cabeçalho, rubricas de tela e marcações [assim].

Uso:
    medir_roteiro.py roteiro.md --alertas            # resumo em texto
    medir_roteiro.py narracao.txt --alvo 30          # compara com 30 s pedidos
    medir_roteiro.py roteiro.md --pps 2.6 --json     # tudo em JSON
"""
import argparse
import json
import re
import sys
from collections import Counter
from pathlib import Path

PALAVRA = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿ0-9]+(?:[-’'][A-Za-zÀ-ÖØ-öø-ÿ0-9]+)*")
FRASE = re.compile(r"[^.!?…]+[.!?…]+|[^.!?…]+$")
CERCA = re.compile(r"^```[^\n]*\n(.*?)^```", re.M | re.S)
FRONT = re.compile(r"\A---\n.*?\n---\n", re.S)
MARCACAO = re.compile(r"\[[^\]\n]{1,60}\]")                 # [warm], [short pause], [TELA: ...], [BLOCO 2]
RUBRICA = re.compile(r"\((?:tela|imagem|corte|b-?roll|grafismo|texto na tela|sfx|m[uú]sica)[^)]*\)", re.I)
COLUNA_FALA = re.compile(r"^(fala|narra[cç][aã]o|locu[cç][aã]o|texto falado|voz|off|spoken|speech|voice-?over|vo)$", re.I)

FRASE_LONGA = 22            # palavras; em vídeo curto, acima disso a frase não cabe num fôlego
HOOK_SEG = 3.0              # o que é dito nos primeiros 3 s decide se a pessoa fica

PAGAMENTO = re.compile(
    r"\b(?:por exemplo|olha (?:só|aqui|isso)|repara|vou (?:te )?mostrar|na prática|isso significa|"
    r"a diferença é|funciona assim|pensa (?:num|numa|em)|aqui (?:ó|está|tá)|veja|imagina|em vez de|"
    r"\d+[\d.,]*\s?(?:%|reais|mil|minutos?|dias?|horas?|segundos?|vezes|x)\b|R\$\s?\d[\d.,]*)",
    re.I)
ABERTURA_FRACA = re.compile(
    r"^\s*(?:oi|ol[aá]|e a[ií]|fala,? galera|bom dia|boa (?:tarde|noite)|tudo bem|seja bem.vindo|"
    r"neste v[ií]deo|nesse v[ií]deo|hoje (?:eu )?vou|voc[eê] sabia que)\b", re.I)
JARGAO = re.compile(r"\b(?:[A-Z]{2,}|[A-Z][a-z]+[A-Z][A-Za-z]*)\b")
SUPERLATIVOS = ("incr[ií]ve", "absurd", "revolucion[aá]ri", "insan", "inacredit[aá]ve", "impressionant",
                "sensaciona", "brutal", "gigantesc", "espetacular", "surrea", "bizarr", "explod", "m[aá]gic")
CLICHES = ("você sabia que", "neste vídeo", "nesse vídeo", "prepare-se", "mergulhar", "no mundo de hoje",
           "nos dias de hoje", "é aqui que a mágica", "sem mais delongas", "fica até o final", "não se esqueça de",
           "transforme sua", "leve seu negócio", "eleve", "desbloqueie", "jornada", "potencialize", "alavanque",
           "venha conferir", "não perca", "o melhor de tudo")
CTA = {
    "seguir/inscrever": re.compile(r"\b(?:se inscrev|inscreva|segue|siga|me segue|ativa o sininho)\w*", re.I),
    "comentar": re.compile(r"\bcomenta\w*|deixa nos coment", re.I),
    "link/direct": re.compile(r"\blink\b|na bio|descrição|chama no direct|manda (?:um )?direct|whats", re.I),
    "comprar/agendar": re.compile(r"\b(?:compre|assine|contrate|garanta|agende|reserve|aproveite|clique)\b", re.I),
}
PROMESSA = re.compile(r"\b(?:garant\w+|100\s?%|sem risco|nunca mais|para sempre|resultado (?:certo|garantido)|"
                      r"cura\w*|emagre\w+ \d+|ganhe? R\$|fature\w*|renda extra)\b", re.I)
CONCRETO_GANCHO = re.compile(
    r"\d|\?|\b(?:dois|duas|tr[eê]s|quatro|cinco|seis|sete|oito|nove|dez|cem|mil|metade|dobro|"
    r"erro|segredo|ningu[eé]m|nunca|pare|antes|depois|mas|s[oó] que|n[aã]o [eé]|em vez)\b", re.I)
NUMERO = re.compile(r"(?:R\$\s?)?\b\d[\d.,]*\s?(?:%|mil|milh[õo]es|bilh[õo]es|reais|anos?|clientes|alunos)?", re.I)


def coluna_de_fala(texto):
    linhas = [l for l in texto.splitlines() if l.strip().startswith("|")]
    if len(linhas) < 3:
        return None
    cab = [c.strip().strip("*").strip() for c in linhas[0].strip().strip("|").split("|")]
    idx = next((i for i, c in enumerate(cab) if COLUNA_FALA.match(c)), None)
    if idx is None:
        return None
    falas = []
    for l in linhas[2:]:
        cel = [c.strip() for c in l.strip().strip("|").split("|")]
        if idx < len(cel) and cel[idx] and not set(cel[idx]) <= set("-: "):
            falas.append(cel[idx].strip('"“”'))
    return "\n".join(falas) or None


def extrair_fala(texto):
    texto = FRONT.sub("", texto)
    blocos = [b for b in CERCA.findall(texto) if len(PALAVRA.findall(b)) >= 5]
    if blocos:
        fala, origem = max(blocos, key=len), "bloco de código (narração)"
    elif (col := coluna_de_fala(texto)):
        fala, origem = col, "coluna de fala da tabela"
    else:
        fala = "\n".join(l for l in texto.splitlines()
                         if not l.lstrip().startswith(("#", "|", ">", "- **", "* **")))
        origem = "texto inteiro (sem tabela nem bloco de narração)"
    fala = MARCACAO.sub(" ", RUBRICA.sub(" ", fala))
    return re.sub(r"[ \t]+", " ", fala).strip(), origem


def posicao(m, texto, pps):
    n = len(PALAVRA.findall(texto[: m.start()]))
    return {"termo": m.group(0).strip(), "palavra": n + 1, "segundo": round(n / pps, 1)}


def analisar(fala, pps, alvo):
    palavras = PALAVRA.findall(fala)
    total = len(palavras)
    dur = total / pps if pps else 0
    frases = [f.strip() for f in FRASE.findall(fala) if PALAVRA.search(f)]
    baixo = fala.lower()
    n_hook = max(1, round(HOOK_SEG * pps))
    hook = " ".join(palavras[:n_hook])
    fim = list(PALAVRA.finditer(fala))[min(n_hook, total) - 1].end() if total else 0
    hook_bruto = " ".join(fala[:fim + 1].split())                               # com R$, ? e acentos de pontuação
    primeira_frase = frases[0] if frases else ""

    pagamentos = [posicao(m, fala, pps) for m in PAGAMENTO.finditer(fala)]
    longas = [{"frase": f[:90] + ("…" if len(f) > 90 else ""), "palavras": len(PALAVRA.findall(f))}
              for f in frases if len(PALAVRA.findall(f)) > FRASE_LONGA]
    cliches = {c: baixo.count(c) for c in CLICHES if c in baixo}
    supers = Counter(a for r in SUPERLATIVOS for a in re.findall(rf"(?<!\w){r}\w*", baixo))
    ctas = {k: [posicao(m, fala, pps) for m in p.finditer(fala)] for k, p in CTA.items()}
    ctas = {k: v for k, v in ctas.items() if v}
    promessas = [posicao(m, fala, pps) for m in PROMESSA.finditer(fala)]
    numeros = sorted({m.group(0).strip().rstrip(".,") for m in NUMERO.finditer(fala) if re.search(r"\d", m.group(0))})
    repetidas = [{"termo": t, "vezes": n} for t, n in
                 Counter(w.lower() for w in palavras if len(w) >= 6).most_common(10) if n >= max(3, total // 60)]

    alertas = []
    if alvo:
        sobra = dur - alvo
        if sobra > max(1.5, alvo * 0.08):
            corte = round(sobra * pps)
            alertas.append(f"Não cabe: ~{dur:.0f} s falados para {alvo:.0f} s pedidos. Corte ~{corte} palavras "
                           "(não acelere a voz).")
        elif sobra < -alvo * 0.25:
            alertas.append(f"Sobra tempo: ~{dur:.0f} s falados para {alvo:.0f} s. Ou há respiro de imagem planejado, "
                           "ou falta texto.")
    if ABERTURA_FRACA.search(primeira_frase):
        alertas.append(f"Abertura gasta o gancho com saudação ou anúncio do vídeo: \"{primeira_frase[:70]}\"")
    if not CONCRETO_GANCHO.search(hook_bruto) and not PAGAMENTO.search(hook_bruto) and total < 400:
        alertas.append(f"Nos primeiros {HOOK_SEG:.0f} s (\"{hook_bruto.strip()}\") não há número, contraste, exemplo nem pergunta. "
                       "Confira se o gancho está na imagem.")
    jarg = sorted(set(JARGAO.findall(hook)))
    if len(jarg) >= 2:
        alertas.append("Sigla ou termo técnico no gancho: " + ", ".join(jarg))
    if longas:
        alertas.append(f"{len(longas)} frase(s) com mais de {FRASE_LONGA} palavras, difíceis num fôlego. "
                       f"Primeira: \"{longas[0]['frase']}\"")
    if cliches:
        alertas.append("Frases de anúncio ou de IA: " + ", ".join(cliches))
    if sum(supers.values()) >= 2:
        alertas.append("Superlativos empilhados: " + ", ".join(supers))
    if promessas:
        alertas.append("Promessa que precisa de base (Conar/saúde/renda): "
                       + ", ".join(f"\"{p['termo']}\" ({p['segundo']} s)" for p in promessas))
    for nome, hits in ctas.items():
        if total >= 30 and hits[0]["segundo"] < dur * 0.6 and nome != "link/direct":
            alertas.append(f"Chamada '{nome}' aos {hits[0]['segundo']} s, antes de entregar o conteúdo.")
    if len(ctas) >= 3:
        alertas.append("Três ou mais chamadas diferentes (" + ", ".join(ctas) + "): escolha uma.")
    if numeros:
        alertas.append("Números e valores a conferir com a fonte: " + ", ".join(numeros[:12]))
    if repetidas:
        alertas.append("Palavras repetidas: " + ", ".join(f"{r['termo']} ({r['vezes']}x)" for r in repetidas))

    return {
        "palavras": total, "segundos_estimados": round(dur, 1), "palavras_por_segundo": pps, "alvo_segundos": alvo,
        "frases": len(frases), "media_palavras_por_frase": round(total / max(len(frases), 1), 1),
        "gancho_3s": hook_bruto.strip(), "primeiro_concreto": pagamentos[0] if pagamentos else None,
        "frases_longas": longas, "cliches": cliches, "superlativos": dict(supers), "promessas": promessas,
        "chamadas": ctas, "numeros": numeros, "repetidas": repetidas, "alertas": alertas,
        "observacao": "Alertas mecânicos: não medem clareza, graça nem qualidade do gancho. Quem decide é a leitura.",
    }


def main():
    p = argparse.ArgumentParser(description="Mede roteiro falado sem emitir veredito.")
    p.add_argument("arquivo", type=Path, help="roteiro .md ou narração .txt ('-' lê da entrada)")
    p.add_argument("--pps", type=float, default=2.6, help="palavras por segundo (padrão 2,6)")
    p.add_argument("--alvo", type=float, help="duração pedida, em segundos")
    p.add_argument("--json", action="store_true", help="tudo em JSON")
    p.add_argument("--alertas", action="store_true", help="só o resumo e os alertas (padrão)")
    a = p.parse_args()
    bruto = sys.stdin.read() if str(a.arquivo) == "-" else a.arquivo.read_text(encoding="utf-8")
    fala, origem = extrair_fala(bruto)
    if not PALAVRA.search(fala):
        sys.exit("Não achei fala para medir: o arquivo está vazio ou só tem tabela sem coluna de fala.")
    r = analisar(fala, a.pps, a.alvo)
    r["medido_de"] = origem
    if a.json:
        print(json.dumps(r, ensure_ascii=False, indent=2))
        return
    alvo = f" (pedido: {a.alvo:.0f} s)" if a.alvo else ""
    print(f"{r['palavras']} palavras · ~{r['segundos_estimados']} s a {a.pps} palavras/s{alvo} · medido de: {origem}")
    print(f"Gancho (3 s): \"{r['gancho_3s']}\"")
    print("Sem alertas mecânicos." if not r["alertas"] else "\n".join("- " + x for x in r["alertas"]))


if __name__ == "__main__":
    main()
