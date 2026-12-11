# Vídeo filmado: 3D Camera Tracker

Adaptado da receita do AfterEffects-MCP-IMT (Immersive Media Technologies, Apache-2.0) para os scripts desta skill.
**Status:** `camera_track.jsx` escrito em 27/11/2026, ainda não testado com um vídeo real. Testar no primeiro uso e anotar aqui.

Objetivo: câmera que acompanha o movimento do vídeo, com a origem no chão real, para texto/objeto em `[0,0,0]` ficar parado na cena.

1. **Comp** com o vídeo na base. Salvar o projeto antes (a etapa de clique pode derrubar o AE).
2. **Iniciar**: `run.sh camera_track.jsx '{"acao":"iniciar","comp":"X","camada":"clip.mp4"}'`. Usa o comando do menu Animação > Rastrear câmera (id por nome pt/en, senão 3983). Adicionar o efeito "ADBE 3D Tracker" por script **não** analisa.
3. **Esperar**: repetir `acao status` até `RESOLVIDO` (o nome da propriedade `-0311`, "Erro médio", ganha um número quando termina). Clip de 720p com 224 quadros levou ~16 s.
4. **Criar câmera** (clique real, sem API):
   - trazer o AE para frente (`osascript -e 'tell application "Adobe After Effects 2027" to activate'`), selecionar a camada e o efeito no painel Controles de efeito;
   - `screencapture -x -R x,y,w,h painel.png` para achar o botão "Criar câmera" (só fica ativo depois de resolvido);
   - `swift scripts/ui_click.swift X Y` (pontos de tela, não pixels Retina). System Events "click" nesse botão já derrubou o AE.
   - Conferir: apareceu uma `CameraLayer` com keyframes de posição = quadros analisados.
5. **Chão e origem** (para coisas que ficam em pé numa superfície): no quadro em que o chão aparece bem, selecionar 3 pontos de rastreamento no chão (clique no triângulo entre eles), botão direito → "Definir plano de terra e origem", criar a câmera de novo.
6. **Prender**: `acao prender` com `texto`, `fonte`, `tam` (`deitado:true` deita o texto no chão). Move/escala o **null** ORIGEM RASTREADA, não o texto.
7. **Medir o deslize**: render do trecho e comparar 3 quadros; deslize > ~3 px = refazer o plano com pontos mais perto do objeto ou mais quadros.

Armadilhas: com dois monitores, `screencapture` precisa de `-D`/`-R`; com Stage Manager o AE fora de foco vira miniatura. Nunca clicar fora da janela do AE.
