# skills

Skills do Claude Code que eu uso e que vieram de outras pessoas. Cada uma mantém a licença e o crédito do autor.

| Skill | Origem | O que mudou |
|---|---|---|
| `how/` | [poteto/how](https://github.com/poteto/how) (Lauren Tan, MIT), commit `b1ef429` | Agentes e modelos trocados para os do Claude Code (o original é do Cursor): exploradores `Explore`, explicador `general-purpose` com `opus`, críticos `opus`, `sonnet` e `codex exec` só leitura. Nome e gatilhos continuam em inglês, de propósito: uso como `/how`. |
| `spaced-repetition/` | [YudiG12/ganeko-skills](https://github.com/YudiG12/ganeko-skills), `skills/beta/spaced-repetition` (Yudi Ganeko, MIT), commit `187e040` | Nada no código; só o `LICENSE` copiado para dentro da pasta. |

## Instalar

As duas contas do Claude Code usam a mesma cópia:

```bash
for c in ~/.claude ~/.claude-conta2; do rsync -a --exclude __pycache__ how spaced-repetition "$c/skills/"; done
```

Este repositório é a fonte: mude aqui, rode o teste e copie de novo.

```bash
python3 -m unittest discover -s spaced-repetition/scripts -p 'test_*.py'   # na primeira vez instala o fsrs num venv em ~/.cache
```
