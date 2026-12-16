---
name: capcut-operador
description: Opera o CapCut desktop deste Mac (9.7, PT) sem o usuário tocar no app — gera projetos com motion nativo (transições, efeitos, animações de texto, keyframes, máscaras, legendas, ducking), abre e exporta por OCR + cliques, valida o MP4. Use sempre que o usuário pedir vídeo "no CapCut", "feito no CapCut", motion/legenda/efeito do CapCut, exportar projeto do CapCut, ou mexer em projetos do CapCut.
license: MIT. Copyright (c) 2026 Paulo Padilha. Texto da licença em https://github.com/padilhAI/skills/blob/main/LICENSE
metadata:
  author: Paulo Padilha (padilhAI)
  source: https://github.com/padilhAI/skills
---

# Operador de CapCut (Mac, CapCut 9.7.0 internacional, conta free — Pro expirado)

O usuário quer que o CapCut seja usado por você, de ponta a ponta, sem ele mexer. O relatório da pesquisa e os exemplos completos desta máquina estão em `local.md`, ao lado deste arquivo (fora do repositório público).

## Ferramentas instaladas
| Ferramenta | Onde | Para quê |
|---|---|---|
| pycapcut (preferido) | `~/Documents/IA/ferramentas/capcut-draft/.venv/bin/python` | Gerar projeto: 182 entradas / 100 saídas / 81 loops de texto, 1137 transições, 1583 efeitos de cena, 454 filtros, máscaras, chroma, blend, fade de áudio, fontes do CapCut. Marca `is_vip` (Pro). Nomes de enum em chinês |
| VectCutAPI (MCP) | `~/Documents/IA/ferramentas/vectcutapi` (`config.json`: `capcut_legacy`, upload desligado) | Nomes em inglês, multiestilo de texto, servidor MCP. Filtros/efeitos de cena dele são catálogo JianYing — preferir pycapcut |
| capcut-cli | comando `capcut` (`~/Documents/IA/ferramentas/capcut-cli`) | Ler/validar/reparar projetos existentes: `info`, `tracks`, `lint --fix`, `version`, `sync-timelines`. NÃO usar `--cloud` (sobe mídia) |
| capcut_ui | `~/Documents/IA/ferramentas/capcut-draft/capcut_ui` | OCR da tela (Vision) e clique por texto: `ocr`, `find T`, `click T [minY maxY dy]`, `clickxy X Y`, `shot P` |
| capcut_export.sh | `~/Documents/IA/ferramentas/capcut-draft/capcut_export.sh "Nome" [destino]` | Abre o projeto pela miniatura, exporta (mp4 1080p 30fps), espera o arquivo, fecha |


## Fluxo padrão
1. **Feche o CapCut** antes de gravar projeto (`osascript -e 'tell application "CapCut" to quit'`; se não fechar, `kill -TERM`).
2. Gere com pycapcut em `~/Movies/CapCut/User Data/Projects/com.lveditor.draft/<Nome>`, depois: copie `draft_content.json` → `draft_info.json` e preencha em `draft_meta_info.json`: `draft_fold_path`, `draft_root_path`, `draft_name`, `tm_duration` (µs), `tm_draft_modified`.
3. `capcut_export.sh <Nome> <destino>` (abre o CapCut, move a janela para {5,30} 1460×920 — ela às vezes abre no monitor de cima).
4. Valide: `ffprobe` (1080×1920, 30fps), loudness (`ebur128`, alvo −14 a −17 LUFS), grade de quadros nas viradas; confira centralização (linha em x=540).
5. Projeto já aberto/salvo pelo CapCut 9.7 tem o documento vivo em `Timelines/<id>/draft_info.json` (raiz é espelho). Para editar projeto existente: `capcut sync-timelines <proj> --nested --apply`, ou regenere do zero com `allow_replace=True`.

## Motion nativo (todos gratuitos, testados no 9.7 em 04/11/2026)
- Texto entrada: `TextIntro.向上弹入` (Pop Up), `打字机` (Typewriter), `放大` (Zoom In), `冲屏位移` (Jolt Forward), `故障` (Glitch). Loop: `TextLoopAnim.逐字放大` (Enlarge Letters), `晃动`, `随机弹跳`. Adicione entrada antes do loop.
- Transições (no segmento ANTERIOR, 0,2–0,4 s): `TransitionType.闪白` (White Flash), `推近` (Pull In), `滑动` (Slide), `横向模糊` (Horizontal Blur), `闪光灯` (Flash), `叠化` (Mix).
- Efeitos de cena (trilha de efeito própria; sobreposição exige outra trilha): `VideoSceneEffectType.抖动` (shake, params speed/h/v chroma), `变焦推镜` (zoom, intensity/speed), `抖动运镜`, `泛光爆闪`.
- Fontes CapCut grátis: `FontType.Montserrat`, `Poppins_Bold`, `Anton`, `BebasNeue`. Fontes do sistema também (Inter, Space Grotesk, Archivo Black, Montserrat em `~/Library/Fonts`).
- Keyframes: `uniform_scale`, `position_x/y` (unidade = meio canvas), `rotation`, `alpha`, `volume`. **Sem easing** pela biblioteca (curva linear) — compense com keyframes intermediários (overshoot) ou zoom curto.
- Sempre cheque `Enum[nome].value.is_vip` — elemento Pro bloqueia o export na conta free.
- Receitas de anúncio: punch-zoom 100→115% em 3–4 quadros + shake curto; legenda 2–4 palavras com Pop Up 0,25 s e palavra-chave em cor com loop; transição chamativa no máximo 1–2 a cada 15 s; corte seco é o padrão.

## IA do CapCut (só pela interface — usar com `capcut_ui click`)
Legendas automáticas, TTS, Aprimorar voz/Redução de ruído, Remover fundo, Reenquadrar, Seedance/Vídeo de IA, Imagem de IA, Criador de anúncios, EditPilot. Na conta free a maioria é Pro ou gasta créditos (~100/mês). Não dá para acionar por arquivo de projeto.

## Licenças (importante para anúncios)
- Músicas/sons da biblioteca do CapCut sem selo "comercial" = não-comercial; os comerciais só valem para CapCut/TikTok — **não usar em anúncio de Meta**. Prefira trilha própria/sintetizada.
- TikTok: marcar "AI-generated content" quando a mídia for gerada por IA.

## Não usar
`lyra-cli-ipc` interno, render na nuvem (cutcli, VectCut cloud), plugin CapCut × Codex, `--cloud` do capcut-cli — todos enviam mídia para servidores de terceiros.
