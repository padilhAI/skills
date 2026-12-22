<h1><img src="docs/banner.png" alt="skills: the Claude Code skills I use for video editing, captions and studying."></h1>

Claude Code skills I use for video editing, captions and studying. Most of them are mine; three come from other authors and keep their license.

![Map of the 12 skills: six for video, three for writing and studying, three from other authors.](docs/skills-map.png)

## Mine

Written by me with coding agents: I decided what each skill does and what it must not do. MIT, see `LICENSE`.

| Skill | What it does |
|---|---|
| `cortes-padilha` | Picks and edits short cuts from talking-head videos (interviews, ads, Reels, Shorts, TikTok). |
| `corte-opus-xml-padilha` | Opus Clip-style cuts delivered as clean videos plus Premiere, DaVinci, FCPXML or EDL timelines. |
| `video-tracking-padilha` | Keeps the speaker centred when reframing to 9:16 (tracking, smoothing, FFmpeg patterns, checks). |
| `corte-video-respect` | Editorial filter: rejects cuts whose subject or hook is a person. |
| `capcut-operador` | Drives CapCut on macOS end to end (project generation, OCR clicks, export). Portuguese. |
| `legendas-instagram` | Writes Instagram captions that add something the video does not say, in the poster's voice. Portuguese. |
| `desenhar-agente` | Designs an agent, skill, bot or routine before it is built: interviews you one question at a time (goal, process, tacit decisions, feedback, trigger, scope) and writes an approved spec. Method from Lauren Tan's article "Automate Anything with Grok Bot". Portuguese. |
| `ae-camera-paralaxe` | Builds a 3D camera move with parallax inside After Effects from a JSON spec: photos split into 2.5D depth layers (Depth Anything + LaMa), static art, camera tracking and 3D type, with a frame QA for exposed edges. Portuguese. |
| `treino-de-codigo` | Daily 30–45 min drill to read, explain and change by hand the code agents wrote in my projects: picks a recent agent commit, asks three questions one at a time, grades each and logs the gaps. Portuguese. |

Machine-specific notes (client caption presets, local paths) live in a `local.md` next to a skill and are not in this repository.

## From other authors

| Skill | Source | Changes |
|---|---|---|
| `how/` | [poteto/how](https://github.com/poteto/how) by Lauren Tan (MIT), commit `b1ef429` | Agents and models switched from Cursor to Claude Code: `Explore` explorers, `general-purpose` + `opus` explainer, `opus`, `sonnet` and read-only `codex exec` critics. |
| `spaced-repetition/` | [YudiG12/ganeko-skills](https://github.com/YudiG12/ganeko-skills), `skills/beta/spaced-repetition`, by Yudi Ganeko (MIT), commit `187e040` | None; only the `LICENSE` copied into the folder. |
| `revisar-roteiro/` | [paullabs/roteiro-youtube](https://github.com/paullabs/roteiro-youtube) by Paulo Labs (MIT) | Adapted: the script meter and the two reviewer agents now check short spoken scripts in seconds (Reels, Shorts, TikTok, motion ads, voice-over) against the client's material, for feed viewers with and without sound. Original licence in `ORIGEM.md`. Portuguese. |

## Install

```bash
# -K keeps skills that are symlinks to another folder (shared with Codex or OpenCode)
rsync -aK --exclude __pycache__ how spaced-repetition cortes-padilha ~/.claude/skills/
```

Test for `spaced-repetition` (the first run installs `fsrs` in a venv under `~/.cache`):

```bash
python3 -m unittest discover -s spaced-repetition/scripts -p 'test_*.py'
```
