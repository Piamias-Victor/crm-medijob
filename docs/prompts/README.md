# Prompts agent — CRM MediJob

```
docs/prompts/
├── pending/   ← à lancer ou en cours
├── done/      ← issue mergée sur dev
└── README.md
```

## Workflow

1. **Créer** → `pending/PROMPT_ISSUE_{NNN}.md` (commit + push direct sur `dev`)
2. **Lancer** → `Lis et exécute docs/prompts/pending/PROMPT_ISSUE_{NNN}.md`
3. **Merger la PR issue** → déplacer `pending/` → `done/`

## État actuel

| Dossier | Issues |
|---------|--------|
| `done/` | #50–#55 · #58–#65 · #76–#78 |
| `pending/` | **#57** · **#66** · **#67** · **#72** · **#73** · #56 · #68–#71 · #74–#75 · #79–#80 |

### Remédiation audit (priorité avant backlog features)

| Issue | Prompt | Slice |
|-------|--------|-------|
| [#104](https://github.com/Piamias-Victor/crm-medijob/issues/104) | `PROMPT_ISSUE_104.md` | Critical — build + Combobox + merges |
| [#105](https://github.com/Piamias-Victor/crm-medijob/issues/105) | `PROMPT_ISSUE_105.md` | High — ActivityLog, DatePicker, docs contact |
| [#106](https://github.com/Piamias-Victor/crm-medijob/issues/106) | `PROMPT_ISSUE_106.md` | Medium — DRY, design system, erreurs |
| [#107](https://github.com/Piamias-Victor/crm-medijob/issues/107) | `PROMPT_ISSUE_107.md` | Low — polish |

Source : `docs/audits/AUDIT_COHERENCE_2026-06-19.md`

Voir : `docs/ISSUE_DEPENDENCIES.md`
