---
name: desenhar-agente
description: Desenha um agente, skill, bot, rotina ou automação antes de criá-lo, entrevistando o usuário uma pergunta por vez (objetivo, processo, repetição, conhecimento tácito, retorno, gatilho, escopo) e entregando uma ficha aprovada. Use quando o usuário quiser criar ou refazer um agente, um membro de equipe de agentes, uma skill, um bot, uma rotina agendada ou uma automação ("cria um agente que…", "quero automatizar…", "monta um bot pra…", "faz uma rotina que…"), antes de escrever qualquer arquivo dele. Não use para ajustar uma regra pequena de algo que já existe.
license: MIT. Copyright (c) 2026 Paulo Padilha. Texto da licença em https://github.com/padilhAI/skills/blob/main/LICENSE
metadata:
  author: Paulo Padilha (padilhAI)
  source: https://github.com/padilhAI/skills
---

# Desenhar agente

Método do artigo "Automate Anything with Grok Bot", de Lauren Tan (18/11/2026), adaptado para agentes de código. Toda automação tem duas partes: **o objetivo** (o que se quer no fim) e **o processo** (como se chega lá). O erro mais comum é tratar um passo do processo como se fosse o objetivo.

## O que esta skill faz
Conduz a conversa de desenho e entrega **uma ficha** aprovada pelo usuário. O que foi achado no passo 0 pode ir no mesmo turno da primeira pergunta.

## O que ela não faz
- Não cria os arquivos do agente, não instala nada e não edita configuração. Isso vem depois da ficha, pelo fluxo normal (criador de skills, orquestração da equipe, agendador).
- Não agenda rotina. Rotina automática só depois de a tarefa dar certo à mão.
- Não gasta API paga, não publica e não manda mensagem. Se o agente desenhado for usar API ou modelo pago, a skill só estima o custo e pede a autorização do usuário, que vai para a ficha.
- Não escolhe o objetivo pelo usuário. Pode propor; quem decide é ele.

## Como conduzir
- **Uma pergunta por vez**, curta. Espere a resposta antes da próxima.
- Aceite resposta solta, ditada, fora de ordem. Organize você.
- Não pergunte o que dá para descobrir lendo arquivos, código ou a conversa: leia e confirme.
- Se o usuário disser "chega" ou "depois", pare e marque o que faltou como **em aberto** na ficha.
- Se ele responder "não sei", proponha uma resposta e marque-a como **PROPOSTA** na ficha. Número que você sugerir (prazo, limite, teto) também entra como PROPOSTA.
- Ao pedir confirmação de várias coisas juntas (passos 3, 5 e 7), numere os itens para ele corrigir pelo número.

## Passos

### 0. Já existe?
Procure agentes, skills, scripts e rotinas parecidos nas pastas de skills e agentes do usuário e no projeto. Se algo já faz parte do trabalho, proponha **mudar o que existe** em vez de criar outro. Muitas skills e agentes sobrepostos atrapalham mais do que ajudam.

### 1. Objetivo
Pergunte para que aquilo serve no negócio ou na vida do usuário: traz receita, corta custo, poupa tempo de quem, evita qual erro?
- Se a resposta for um passo ("mandar o e-mail", "tirar os silêncios", "preencher a planilha"), pergunte "e isso serve para quê?" até chegar ao resultado.
- Feche em **uma frase**, mais **como saber que deu certo** (o que se vê ou se mede quando o objetivo é atingido).

### 2. Processo
Peça ao usuário que conte de uma vez como ele faz hoje, sem organizar. Depois pergunte, uma por vez, só o que faltou destes seis pontos:
1. os passos;
2. os cuidados (o que ele observa, o que costuma dar errado);
3. as ferramentas e programas;
4. **como ele confere que ficou certo**;
5. de onde vem a informação para fazer (e-mail, mensagem, pasta, site, chamado);
6. **de onde vem o retorno** sobre o resultado (cliente, colega, métrica, teste);
7. para quem vai o resultado, quem entrega e como o usuário quer ser avisado.

### 3. Repetir antes de executar
Escreva o objetivo e o processo com as suas palavras, em português simples. Não execute nada. O usuário corrige; repita até ele confirmar.
Depois compare o processo com o objetivo e proponha um caminho mais curto se houver. O processo é meio, não fim. Procure o gargalo: o passo que mais atrasa o objetivo costuma ser o que o agente deve assumir.

### 4. O que ele faz sem pensar
Entreviste, uma pergunta por vez:
- Quando duas fontes discordam, qual vale?
- Quando o trabalho está **pronto de verdade**? (Ter enviado o e-mail não basta se o registro não foi salvo.)
- O que fica pendente e como retomar depois sem fazer em dobro?
- Quando o agente deve parar e pedir ajuda?
Peça **2 ou 3 casos reais, pelo menos um que deu errado**. Para cada um, diga como o agente agiria; o usuário corrige. Termine perguntando: "o que eu ainda não sei sobre como você decide?". Se ele não souber dizer, liste as lacunas que você mesmo notou e ponha em **Em aberto**.

### 5. Retorno
Pense no que o usuário faria para melhorar sozinho nessa tarefa e defina o que o agente vai consultar por conta própria (pedidos de refação, avaliações, métricas, testes, registros).
- Se o dado não existe, anote qual registro precisa ser criado.
- Defina **um identificador comum** (número do pedido, nome do arquivo, ID do cliente) que ligue as fontes, para o agente cruzá-las.
- Métrica que oscila muito (visualizações, curtidas) não serve para o agente se ajustar sozinho: exija amostra grande ou aprovação do usuário.

### 6. Gatilho
Primeiro, manual, até dar certo algumas vezes à mão. Depois, de preferência **por evento** (arquivo chegou, mensagem chegou, tarefa terminou); horário marcado só se não houver evento. Nada de verificar "a cada 5 minutos".

### 7. Escopo
- **Uma função só.**
- A **lista do que ele não faz** (publicar, apagar original, gastar API paga, mandar mensagem, mudar configuração… o que couber).
- Só as ferramentas de que precisa.
- **Silêncio** quando não há nada a dizer.
- Custo estimado por execução, se usar modelo remoto ou API, e a autorização do usuário (com teto, se ele der).

## A ficha
Salve na pasta de planos do projeto, se houver (ex.: `planos/AAAA-MM-DD-agente-<nome>.md`); se não houver, pergunte onde. Formato:

```markdown
# Agente: <nome>

- Objetivo: <uma frase>
- Deu certo quando: <o que se vê ou se mede>
- Tipo: <skill | agente | membro da equipe | rotina | script>
- Mudar algo que já existe? <qual, ou "não, criar novo">

## Processo
<passos confirmados no passo 3>

## Decisões que ele precisa saber
- Fonte que vale quando há conflito: …
- Pronto de verdade quando: …
- Pendências e como retomar: …
- Pede ajuda quando: …
- Casos reais: <caso → como age> (incluir um que deu errado)

## Retorno
- Consulta sozinho: …
- Registro a criar: … | nenhum
- Identificador comum: …
- Cuidado com métrica: …

## Gatilho
- Agora: manual
- Depois de dar certo à mão: <evento ou horário>

## Escopo
- Função: …
- Não faz: …
- Ferramentas: …
- Custo por execução e autorização: …

## Em aberto
- …
```

## Pronto quando
- O usuário confirmou a repetição do passo 3.
- Todos os campos da ficha estão preenchidos ou marcados **em aberto** com o motivo.
- A ficha foi salva e o caminho foi informado ao usuário, junto com o próximo passo (qual fluxo cria o agente).
