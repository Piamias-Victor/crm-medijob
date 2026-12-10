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
| `done/` | #50–#55 · #58–#65 · #76–#78 · #104–#108 (audit) |
| `pending/` | **#56** · **#66–#68** · **#79** |

### Salve 7 — parallélisable (prérequis #54–#65 mergés)

| Issue | Prompt | Piste | Agents |
|-------|--------|-------|--------|
| [#56](https://github.com/Piamias-Victor/crm-medijob/issues/56) | `PROMPT_ISSUE_056.md` | Candidats — Upload CV | 1 |
| [#66](https://github.com/Piamias-Victor/crm-medijob/issues/66) | `PROMPT_ISSUE_066.md` | Missions — Pipeline candidats | 1 |
| [#67](https://github.com/Piamias-Victor/crm-medijob/issues/67) | `PROMPT_ISSUE_067.md` | Missions — Historique + Documents | 1 |
| [#68](https://github.com/Piamias-Victor/crm-medijob/issues/68) | `PROMPT_ISSUE_068.md` | Offres — Génération IA | 1 |
| [#79](https://github.com/Piamias-Victor/crm-medijob/issues/79) | `PROMPT_ISSUE_079.md` | Admin — Recherche globale | 1 |

**Attention conflits git** : #66, #67, #68 touchent `MissionDetailTabPanel.tsx` — préférer worktrees séparés + merge `dev` fréquent.

### Prochaine salve (bloquée — prompts à créer après merge)

| Issue | Blocked by |
|-------|------------|
| #57 | #56 |
| #69 | #68 |
| #70 | #69 |
| #71 | #70 |
| #72 | #71 |
| #73 | #66 |
| #74, #75 | #73 |
| #80 | #79, #76 |

Voir : `docs/ISSUE_DEPENDENCIES.md`
