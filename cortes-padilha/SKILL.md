---
name: cortes-padilha
description: Use when editing talking-head videos, interviews, ads, Reels, Shorts, TikToks, YouTube videos, or any spoken video where the user wants a more direct delivery by removing pauses, repeated words, stutters, filler words, false starts, dead air, breathing gaps, and verbal hesitations. Also use when the user mentions "corta as pausas", "remove gaguejos", "tira palavras repetidas", "deixa mais direto", "corte seco", "limpar a fala", "ritmo mais rapido", "sem enrolacao", "edicao dinamica", or "Cortes-Padilha".
license: MIT. Copyright (c) 2026 Paulo Padilha. Texto da licença em https://github.com/padilhAI/skills/blob/main/LICENSE
metadata:
  author: Paulo Padilha (padilhAI)
  source: https://github.com/padilhAI/skills
---

# Cortes-Padilha

Skill autoral Padilha para limpeza de fala e cortes diretos em videos falados.

Padrao Cortes-Padilha: fala enxuta, direta, sem pausas mortas, sem repeticoes desnecessarias, sem gaguejos, sem falsos comecos e sem bastidores verbais. O corte deve preservar naturalidade, intencao e clareza.

## Purpose

Use this skill whenever the goal is to make a spoken video more objective and watchable by tightening the delivery.

This skill is about editorial rhythm, not just silence removal. It removes what atrasa a mensagem and keeps what makes the speaker sound human, confident, and clear.

## Hard Rules

1. **Never cut inside a word.** Cut only on word boundaries from a word-level transcript.
2. **Preserve meaning.** Do not remove words that change the claim, logic, emotion, or legal/commercial meaning of the sentence.
3. **Remove dead air.** Pauses that do not create emphasis should be cut or reduced.
4. **Remove repeated words.** If the speaker says the same word or phrase twice because of a restart, keep the cleanest version.
5. **Remove stutters and gaguejos.** Cut partial starts like `e-e-eu`, `a-a-agora`, repeated syllables, and broken attempts when a clean continuation exists.
6. **Remove false starts.** Cut phrases that begin one idea and restart into a better version.
7. **Keep intentional emphasis.** Do not remove deliberate repetition used for impact, humor, emotion, or rhetorical rhythm.
8. **Keep breaths only when useful.** Breathing can stay if it supports emotion or prevents the edit from sounding robotic. Otherwise trim it.
9. **Add micro-fades at cuts.** Use short audio fades around cut points to avoid pops.
10. **Verify the final cut.** Listen to transitions and check that the speech still sounds natural.
11. **Close the opening sentence fast (Reels, TikTok, Shorts).** The first sentence of the cut is a complete thought that ends within `3s`; `4s` is the hard limit. A viewer decides to stay or scroll in the first seconds, so the idea must land before that. If the strongest sentence sits in the middle of the take, open with it and let the context come after. Check with `python3 ~/Documents/IA/scripts/checar-abertura.py "<video final>"` (or `--picks picks.json` when the cut has word timings); a cut reported as `REPROVADO` is not delivered, and `CONFERIR` means read the sentence it shows and decide. Stories and long YouTube videos are outside this rule. `checar-abertura.py` is a script of this machine; the rule itself has one definition, in the public [Editor Amarelo](https://github.com/padilhAI/editor-amarelo) (`abertura` and `julgar_abertura` in `amarelo.py`), whose `cortar` shows the time and whose `finalizar` refuses a cut past `4s`.

## What To Cut

- Long silence before a thought starts.
- Dead air after a sentence ends.
- Filler words: `ahn`, `eh`, `tipo`, `ne`, `assim`, `entao` when they do not carry meaning.
- Repeated word attempts: `eu eu eu acho` -> `eu acho`.
- Restarted phrases: `o ponto e que... na verdade o ponto principal e` -> keep the stronger version.
- Gaguejos and partial syllables: `p-p-pra`, `vo- voce`, `a gen- a gente`.
- Bastidores de fala: `deixa eu falar de novo`, `corta isso`, `pera`, `volta`, `errei`, `como e que eu falo`.
- Over-explaining that weakens the point, when the sentence still works without it.

## What To Keep

- A short pause before a punchline, reveal, or strong claim.
- A breath that makes the speaker sound natural after an emotional point.
- Repetition used as emphasis: `nao e sorte, nao e sorte mesmo`.
- Hesitation that signals sincerity or vulnerability, if it improves trust.
- Context needed for comprehension.
- Speaker personality, as long as it does not slow the message.

## Cut Timing Defaults

Use these as starting points, then adjust by listening.

- Remove silences over `450ms` unless they create emphasis.
- Tighten ordinary phrase gaps to `80-180ms`.
- Keep emphasis pauses around `250-500ms` when they help the idea land.
- Add `30ms` audio fade-in and fade-out at cut boundaries.
- Add `30-120ms` padding before/after kept words to avoid clipped consonants.

## Workflow With `video-use`

Use `video-use` for transcription, EDL creation, render pipeline, overlays, subtitles, and final verification.

Recommended workflow:

1. Generate or reuse a word-level transcript.
2. Read the packed transcript and mark cut candidates.
3. Identify repeats, gaguejos, false starts, fillers, and dead-air pauses.
4. Build an EDL that keeps only the clean spoken path.
5. Snap all cut points to word boundaries.
6. Add small padding and audio fades.
7. Render preview.
8. Listen through cut boundaries and fix unnatural jumps.

When combined with `Video-Tracking-Padilha`, apply Cortes-Padilha first to create the tight speech edit. Then apply vertical reframing/tracking. Add overlays and subtitles last according to `video-use` hard rules.

## Editorial Intensity Levels

Use the user's requested tone when provided. If not provided, default to `Padilha Direto`.

### Padilha Natural

Best for interviews, expert videos, YouTube, emotional content.

- Remove obvious mistakes, repeats, and long dead air.
- Keep some breathing and natural cadence.
- Avoid making the speaker sound over-edited.

### Padilha Direto

Default for social videos and ads.

- Remove pauses, repeats, fillers, gaguejos, and weak restarts.
- Keep only pauses that create emphasis.
- Prioritize clarity and momentum.

### Padilha Agressivo

Best for short Reels, ads, hooks, rapid educational clips.

- Very tight pacing.
- Remove almost all filler and silence.
- Keep punchlines and core claims only.
- Use jump cuts freely if the platform tolerates them.

## Decision Rules

When deciding between two versions of the same idea:

- Keep the shorter version if meaning is identical.
- Keep the more confident version if one delivery sounds stronger.
- Keep the clearer version if the shorter version becomes ambiguous.
- Prefer one clean sentence over two partial attempts.
- If a mistake is followed by a corrected version, keep the corrected version only.

## Examples

Raw:

```text
Eu eu acho que o principal ponto aqui... na verdade, o ponto principal e que voce precisa olhar para a oferta antes do criativo.
```

Cut:

```text
O ponto principal e que voce precisa olhar para a oferta antes do criativo.
```

Raw:

```text
Entao, eh... quando a gente fala de vendas, vendas nao e so trafego, vendas e processo.
```

Cut:

```text
Quando a gente fala de vendas, nao e so trafego. Vendas e processo.
```

Raw:

```text
Pera, deixa eu voltar. O que eu queria dizer e... se a sua promessa nao esta clara, ninguem compra.
```

Cut:

```text
Se a sua promessa nao esta clara, ninguem compra.
```

## EDL Notes

When documenting cuts in `edl.json`, use clear reasons:

- `removed repeated start`
- `removed filler`
- `removed false start`
- `tightened dead air`
- `kept emphasis pause`
- `preserved meaning`

## Verification Checklist

Before delivering a Cortes-Padilha edit:

- No word starts or endings are clipped.
- The speaker does not sound robotic.
- Repeated words and gaguejos are removed unless intentional.
- Dead-air pauses are gone or shortened.
- Meaning and tone are preserved.
- Audio cuts do not pop.
- The pacing feels direct but still human.
- Reels, TikTok and Shorts: `checar-abertura.py` shows the first sentence closing within `3s` (never past `4s`).

## Default Output

If the user only says `faz Cortes-Padilha`, apply `Padilha Direto`:

- Clean all obvious repeats, fillers, gaguejos, false starts, and long pauses.
- Preserve strong emphasis pauses.
- Keep the speaker's best, most confident delivery.
- Return a preview first, then final after approval.
