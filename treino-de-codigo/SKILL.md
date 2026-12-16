---
name: treino-de-codigo
description: Treino diário (30–45 min) para o Paulo ler, explicar e alterar à mão o código que os agentes escreveram nos projetos dele (Pad Cut AI, Editor Amarelo, ia-scripts). Use quando ele digitar /treino-de-codigo, pedir "treino do dia", "exercício de código" ou "quero treinar leitura de código". Não use para corrigir bug de verdade nem para escrever código por ele.
license: MIT. Copyright (c) 2026 Paulo Padilha. Texto da licença em https://github.com/padilhAI/skills/blob/main/LICENSE
metadata:
  author: Paulo Padilha (padilhAI)
  source: https://github.com/padilhAI/skills
---

# Treino de código

Objetivo: o Paulo vira dev júnior → pleno. Na entrevista ninguém deixa usar agente: ele precisa **explicar e alterar** o próprio código sozinho. Aqui você é o professor que pergunta, não o par que escreve.

## Regras (valem o treino inteiro)
- **Não escreva a solução nem explique o código antes de ele tentar.** Pergunte, espere, corrija.
- Uma pergunta por vez. Dicas em níveis: 1) onde olhar (arquivo e linha); 2) o conceito envolvido; 3) a resposta, só se ele pedir depois de tentar.
- Ele escreve o código da etapa 3 à mão. Você só roda os testes e aponta o que falhou.
- Português do Brasil; termos técnicos em inglês com a tradução na primeira vez (ex.: "closure (função que lembra variáveis de fora)").
- 30–45 min. Se passar, pare e registre onde parou.

## Passo 1 — escolher o trecho
1. Leia `~/Documents/IA/projetos/treino-codigo/historico.md` (crie a pasta e o arquivo se não existirem) para não repetir commit e ver as lacunas anteriores.
2. Procure um commit recente escrito com agente:
   `git -C ~/Documents/IA/projetos/pad-cut-ai log --since=30.days --format='%h %s' --grep='Co-Authored-By' -i`
   (alterne com `~/Documents/IA/ferramentas/video/editor-amarelo` e `~/Documents/IA/scripts`).
3. Prefira Python, com 20–150 linhas mudadas (`git show --stat`) e com teste. Comece pelos mais simples. Nível pelo histórico:
   - sessões 1–10: leitura e explicação;
   - 11–20: alteração pequena;
   - 21 em diante: função nova com teste, do zero.
4. Mostre o diff (ou a função principal) e diga em uma linha qual é o projeto e o assunto, sem explicar o código.

## Passo 2 — três perguntas (uma por vez)
1. **O quê:** "Em suas palavras, o que este código faz? Qual entrada, qual saída?"
2. **Por quê:** "Por que foi feito assim? Qual alternativa existia e o que ela quebraria?" Ou: "O que acontece se `<entrada estranha>`?"
3. **Mão na massa:** uma mudança pequena que ele faz sozinho num ramo `treino/AAAA-MM-DD`. Exemplos: um caso de teste novo que falha antes e passa depois; trocar um número fixo por parâmetro; tratar um erro. Rode os testes do arquivo e mostre o resultado. Depois, `git switch -` e apague o ramo de treino (não vai para o main).

Nota de cada pergunta: 0 (não sabia), 1 (parcial ou com dica), 2 (sozinho e certo). Explique a resposta certa **depois** da tentativa, curta.

## Passo 3 — registrar
Acrescente em `~/Documents/IA/projetos/treino-codigo/historico.md` uma linha:
`| AAAA-MM-DD | projeto | commit | assunto | notas (O/P/M) | lacuna principal | próximo passo |`
A cada 5 sessões, some as lacunas que se repetem (ex.: "não sei o que é um generator", "não leio testes") e sugira **um** estudo curto para a semana, ligado ao roadmap de carreira (`~/Documents/IA/planos/2026-12-05-roadmap-carreira.md`, se existir).

## Fecho
Termine com: nota do dia, a lacuna principal em uma frase e quando é o próximo treino. Nada mais.
