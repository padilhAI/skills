---
name: revisar-roteiro
description: Revisa um roteiro falado já escrito (motion de cliente da Fábrica de Motion, reel, short, TikTok, anúncio, narração) antes de mostrar ao usuário ou gravar a voz. Mede duração, gancho dos 3 primeiros segundos, frases longas, clichês, promessas e chamadas com um script, e roda dois revisores em paralelo, um checador de fatos e um espectador leigo. Use sempre que você terminar de escrever um roteiro, ou quando o usuário pedir "revisa esse roteiro", "isso cabe em 30 segundos?", "confere os fatos", "o gancho está bom?".
---

# Revisar roteiro

Uma função só: revisar um roteiro que já existe e dizer o que mudar. A decisão é do usuário.

**Não faz:** não escreve roteiro do zero, não reescreve o texto inteiro, não grava voz, não usa API paga, não publica.

## Passos

1. **Salve o roteiro em arquivo** (`.md` com a tabela e a narração num bloco de código, ou `.txt` só com a fala), na pasta do trabalho.
2. **Meça:**
   `python3 ~/.claude/skills/revisar-roteiro/medir_roteiro.py <roteiro> --alvo <segundos pedidos>`
   - Mede a narração do bloco de código; sem ele, a coluna "fala/narração/locução" da tabela; sem ela, o texto todo. A primeira linha da saída diz de onde mediu: confira.
   - Marcações do ElevenLabs v3 (`[warm]`, `[short pause]`) e rubricas `(tela: …)` não contam como fala.
   - Ritmo padrão de 2,6 palavras/s; use `--pps` se a voz do cliente for outra (meça numa gravação anterior).
   - Os alertas são mecânicos: leia cada um e descarte os que não procedem.
3. **Rode os dois revisores em paralelo**, como subagentes que não escreveram o roteiro (`general-purpose`), na mesma mensagem:
   - **Checador de fatos:** prompt em `agentes/checador-de-fatos.md`, mais o caminho do roteiro e o material da fonte (pasta/ficha do cliente, site, perfil, transcrição do vídeo original).
   - **Espectador leigo:** prompt em `agentes/espectador-leigo.md`, mais o caminho do roteiro e, se houver, a legenda e a capa. Não mande o briefing nem o material do cliente: ele precisa chegar sem contexto.
   - Roteiro de até ~15 s sem nenhum número, nome ou afirmação sobre o cliente: o checador pode ficar de fora; diga isso.
4. **Junte e corrija:** aplique o que for fato (IMPRECISO, SEM FONTE, RISCO) e o que estourar o tempo. Opinião do espectador, como gancho, saída ou "soou falso", vira sugestão para o usuário decidir, não mudança silenciosa.
5. **Mostre ao usuário** junto com o roteiro, em poucas linhas: duração medida × pedida, o que você já corrigiu, o que precisa de confirmação do cliente e as duas ou três sugestões do espectador que valem a pena. Se nada mudou, diga em uma linha.

## Com outras skills

- **fabrica-de-motion:** rode depois de escrever o roteiro e antes de parar para aprovação. Não rode em roteiro que o cliente mandou pronto: ele já está aprovado; só meça a duração.
- **reels-script, short-form-video-script, youtube-shorts, editor-amarelo e cortes:** rode no roteiro ou na fala do corte antes de entregar. Em corte de fala real, o checador confere contra a transcrição original e marca o que é sensível (faturamento de terceiro, dado pessoal, saúde).

Origem e licença: `ORIGEM.md`.
