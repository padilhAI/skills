---
name: legendas-instagram
description: Escreve legendas de Instagram (posts, Reels, cortes de vídeo) humanizadas e autênticas — nunca um resumo/paráfrase da fala do vídeo, sempre com algo a mais que o vídeo não diz, calibradas pela voz real de quem vai postar. Use esta skill sempre que o usuário pedir "legenda", "legenda para Instagram", "caption", "o que eu posto junto desse vídeo/corte" ou similar, mesmo que não mencione o nome da skill — vale para qualquer pessoa/marca/projeto, não só um cliente específico.
license: MIT. Copyright (c) 2026 Paulo Padilha. Texto da licença em https://github.com/padilhAI/skills/blob/main/LICENSE
metadata:
  author: Paulo Padilha (padilhAI)
  source: https://github.com/padilhAI/skills
---

# Legendas de Instagram

## Por que isso existe

A primeira tentativa de legenda costuma sair como um resumo em primeira pessoa do que a
pessoa já fala no vídeo — tecnicamente correto, mas redundante: quem assiste o vídeo não
precisa que a legenda repita o que acabou de ouvir. Uma legenda que só faz isso desperdiça
o espaço mais valioso do post. O objetivo aqui é sempre uma legenda que **funcione como uma
segunda camada**, não como uma transcrição reformulada.

## O processo

### 1. Descubra de quem é a voz

Pergunte (ou infira do contexto da conversa) de quem é a conta onde isso vai ser postado —
nome, e o handle do Instagram se houver. Isso muda tudo: a mesma cena pode virar uma legenda
bem diferente dependendo de quem está postando (o dono do negócio contando a própria
história, ou o mentor/consultor comentando o próprio trabalho, por exemplo).

### 2. Calibre pela voz real, não por um template genérico

Antes de escrever, tente checar posts reais do perfil (via fetch/browser, se o perfil for
público) — bio, tom (formal/reflexivo vs. casual/gírio), se usa hashtag, se usa emoji, se
tem algum tema recorrente (fé, família, humor, ambição). Perfis diferentes — e até o mesmo
perfil em temas diferentes — pedem registros diferentes; não existe uma "voz de Instagram"
universal. Se não for possível checar o perfil (privado, sem acesso, pessoa não tem perfil
público), use o que já se sabe dela pela conversa e pelo material de origem, e pergunte
rapidamente se faltar algo essencial (tom desejado, se pode citar terceiros, etc).

Considere consultar a skill `social-content` para formulas de hook e o princípio de
"standalone caption" (a legenda tem que fazer sentido pra quem nunca vai ver o vídeo).

### 3. Entenda o contexto por trás do corte, não só a fala

Pergunte ou reúna: o que estava acontecendo quando isso foi gravado? Foi uma visita, uma
reunião, um evento, uma decisão específica? Isso é o material bruto da legenda — o vídeo já
entrega a fala; a legenda entrega a **situação, o motivo, ou uma reflexão** que a câmera não
capturou.

### 4. Escreva acrescentando, nunca resumindo

Depois de ter a voz calibrada e o contexto, escreva a legenda. O teste decisivo antes de
entregar:

> Se alguém lesse essa legenda **sem nunca ter visto o vídeo**, ela ainda faria sentido
> sozinha — e diria pelo menos uma coisa que o vídeo, sozinho, não diz?

Se a resposta pra qualquer uma das duas partes for não, reescreva. Formas que costumam
funcionar pra acrescentar essa camada extra (nem toda legenda usa todas, escolha o que
combina com a situação):

- **Contexto da cena**: o que motivou aquele momento, o que vinha antes ou depois dele.
- **O princípio por trás do momento**: a lição generalizada, não o evento específico.
- **Uma mensagem direta** a alguém que não está falando no vídeo (o time, um cliente, o
  público, a pessoa que vai ler daqui a um tempo).
- **Um gancho pro que vem depois** (a próxima meta, a próxima pergunta, o que ainda não foi
  contado).
- Uma pergunta genuína que convide reflexão — não uma pergunta de CTA genérica tipo
  "comenta aqui embaixo 👇" se isso não combinar com o tom real do perfil.

### 5. Formato de saída

Salve como `.txt` ao lado do vídeo (mesmo nome-base), a menos que o usuário peça outra
coisa. Sem hashtag, emoji ou CTA de fórmula por padrão — só inclua esses elementos se os
posts reais do perfil calibrado já os usam (ver passo 2). Tags de outras contas (`@perfil`)
entram no final quando fizer sentido (marca do negócio, pessoa mencionada, parceiro citado).

## Exemplo (antes e depois, de uma sessão real)

**Situação:** corte de 1min de um empresário contando que a expansão de um negócio dentro
de um espaço dividido deu errado, mas ensinou 3 lições.

**Ruim (resumo da fala):** "Vocês sabiam que eu já abri dentro de um restaurante de sushi?
Foi rápido, foi confuso, saí de lá em menos de dois meses..." — isso é, palavra por
palavra, o que a pessoa já fala no vídeo.

**Bom (acrescenta camada):** abre com o mesmo gancho, mas fecha assim: *"Eu nunca decido
uma fase difícil como derrota antes dela terminar de me ensinar alguma coisa. Você já teve
um 'erro' que só fez sentido tempo depois?"* — isso não está no vídeo: é o princípio geral
por trás da história específica, mais um convite à reflexão de quem lê.

Outro exemplo, mesma sessão, legenda pra quem **conduziu** a conversa (não pra quem conta a
história): em vez de recontar a pergunta que ele fez, a legenda deu o contexto da visita
inteira (um dia de mentoria cobrindo redes sociais, preparação de palestra e implementação
de uma plataforma) e explicou **por que** aquela pergunta específica é o método dele com
todo empresário — informação que o corte de 1 minuto, sozinho, não carrega.
