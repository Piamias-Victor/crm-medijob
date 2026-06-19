# Audit de cohérence transversal — CRM MediJob (v2 complète)

> **Date** : 2026-06-19  
> **Branche** : `dev`  
> **Périmètre** : intégralité de `apps/web/src` (469 fichiers `.ts`/`.tsx`) + scripts CI racine  
> **Mode** : analyse uniquement — aucune correction appliquée  
> **Remplace** : version initiale du même jour (trop étroite sur les 4 entités)  
> **v3** : croisement backlog GitHub (issues #56–#80 ouvertes) + prompts remédiation #104–#107

---

## Méthodologie

| Vérification | Résultat |
|--------------|----------|
| `pnpm typecheck` | ❌ 7 erreurs TS (3 fichiers) |
| `pnpm lint` | ❌ 3 erreurs parsing + 11 warnings |
| `pnpm lint:lines` | ❌ 1 fichier > 100 lignes |
| `pnpm test` | ❌ 12 tests / 297 ; 7 fichiers ; 88 fichiers OK |
| Recherche merge markers `<<<<<<<` | Aucun marker Git — conflits **résolus à moitié** (code invalide sans markers) |
| Scan `any` | ✅ Aucun |
| Scan `fetch('/api/...')` interne | ✅ Aucun |
| `prisma.` hors repositories/tests | ✅ Aucun dans routers/pages |
| `loading.tsx` | ❌ 0 fichier |
| Integration tests (9 suites) | Skippent/échouent sans Docker (testcontainers) |

Exploration manuelle + agents sur : composants UI, hooks, view-models, routers tRPC, repositories, pages App Router, admin, auth, assistant, applications, offres, IA, design system.

---

## Résumé exécutif

L'audit initial sous-estimait l'ampleur des dégâts du **développement parallèle** (issues #058, #061, #063, #065 notamment). Le constat révisé :

1. **Le build est cassé** — 3 fichiers avec merge incomplet + 1 schéma Zod corrompu.
2. **Le Combobox est cassé à l'exécution** — variables `filtered`, `showCreate`, `selected` absentes → **toute sélection du CRM est impactée** (10+ formulaires, admin inclus). Non détecté par `tsc` global tant que les erreurs de syntaxe bloquent l'analyse complète.
3. **ActivityLog** : 3 shapes d'API, 2 view-models, 2 timelines, 2 formulaires, 3 sources de labels — plus le router/repo inutilisables.
4. **DatePicker** : refactor à moitié (`clearLabel` non propagé, imports morts, tests obsolètes).
5. **Checkbox** : pas d'atom ; 3 patterns différents ; misuse pour booléen `tempsPlein`.
6. **Écarts PRD** : plusieurs sont **planifiés** dans issues ouvertes #56–#80 (offres, matching, webhook, soft delete…) — ne pas les traiter comme dette immédiate.
7. **28 mutations tRPC sans `onError`** ; admin sur `window.alert` — remédiation #106.
8. **9 repositories/listes sans limite** `take` — remédiation #105.

| Métrique | Valeur |
|----------|--------|
| Findings catalogués | **78** |
| Retirés (backlog issues ouvertes #56–#80) | **12** |
| **À traiter (remédiation audit)** | **66** |
| Issues remédiation créées | **#104** Critical · **#105** High · **#106** Medium · **#107** Low |
| Prompts agent | `docs/prompts/pending/PROMPT_ISSUE_104.md` … `107.md` |

### 12 findings retirés — déjà planifiés ailleurs

| ID audit | Finding | Issue GitHub |
|----------|---------|--------------|
| H6, H7 | softDelete router + UI | **#80** |
| H8 | application accept | **#72** |
| H9 | `/offres` placeholder | **#69** |
| H10 | jobOffer router incomplet | **#69**, **#70** |
| H11 | Matching absent | **#73** |
| H12 | Webhook Webflow | **#71** |
| H14 | Onglets mission stubs | **#66**, **#67**, **#73**, **#68** |
| H22 | missionCandidate position/remove | **#66** |
| M30 | Documents candidat | **#57** |
| H3 (partiel) | Documents mission | **#67** |
| H3 (partiel) | Documents candidat | **#57** |

**H3 reste partiel** : documents **Contact** — aucune issue ouverte (stub après #62 fermée).

---

## 1. Code cassé — build & runtime

### 1.1 Erreurs TypeScript (bloquant CI)

| Fichier | Nature |
|---------|--------|
| `server/routers/activity-log.ts` | Deux imports, deux `ActivityLogDeps`, deux corps `makeActivityLogRouter`, lignes orphelines 55–69 |
| `app/(dashboard)/pharmacies/[id]/page.tsx` | Deux `Promise.all` imbriqués sans fermeture `])` |
| `components/organisms/PharmacyDetailPage.tsx` | Deux `export function PharmacyDetailPage` ; `Props` sans `activities` ; ligne 30 syntaxe invalide |
| `view-models/activity-log-form.schema.ts` | Schémas valides lignes 1–41 puis second bloc import + `activityLogFormSchema` lignes 42–50 |

### 1.2 Runtime Critical — Combobox

`components/molecules/Combobox.tsx` référence **`filtered`**, **`showCreate`**, **`selected`** sans les définir (refactor vers `ComboboxDropdown` incomplet).

**Impact** : crash à l'ouverture du dropdown sur :
`MissionFormFields`, `MissionFormAssignmentFields`, `MissionQuickCreateFields`, `DocumentUploadForm`, `ActivityTypeFilter`, `ActivityLogForm`, `ActivityLogCreateForm`, `ContactAffiliationFields`, `CandidateProfileSelects`, `UserRoleSelect`, `PharmacySelects`, admin user role.

**Tests en cascade** : 5 `Combobox.test` + `UserRoleSelect` (2) + `ContactInfoForm` (1) + `PharmacyForm` (2) = **10 tests** (dont 2 suites load fail pour activity-log/health).

### 1.3 Runtime High — DatePicker

| Problème | Fichier |
|----------|---------|
| `clearLabel` accepté mais **non passé** à `DatePickerPanel` | `DatePicker.tsx` |
| Imports morts `FloatingPanel`, `useFloatingPanel` | `DatePicker.tsx` |
| Tests cherchent `[data-floating-panel]` — attribut absent | `DatePicker.test.tsx` |
| `ActivityLogCreateForm` sans `emptyLabel` → affiche « Dès que possible » sur une date d'activité | `ActivityLogCreateForm.tsx` |

### 1.4 Schéma ActivityLog incohérent

Trois contrats concurrents :

| Source | Shape |
|--------|-------|
| `activity-log-form.schema.ts` | `{ contactId \| pharmacyId }` + types[] |
| `activity-log.schema.ts` | `{ entityType: DocumentEntityType, entityId }` |
| `ActivityLogForm.tsx` (candidat) | mutate `{ entityType: 'CANDIDATE', entityId, type, content, date }` |

Repository (`activity-log.repository.ts`) : **contact/pharmacie uniquement**. Pas de `listByEntity`. Page candidat appelle `listByEntity` — **API inexistante**.

---

## 2. Composants formulaire transverses

### 2.1 Combobox + ComboboxDropdown

| Aspect | État |
|--------|------|
| Architecture cible | `Combobox` + `ComboboxDropdown` + `useAnchoredPanel` + portail ✅ |
| Implémentation | **Incomplète** — logique filtrage supprimée |
| Design system | `<input type="search">` natif dans dropdown — pas l'atom `Input` |
| Hook alternatif | `use-floating-panel.ts` + `FloatingPanel.tsx` orphelins |
| z-index panel | `useAnchoredPanel` → 50 ; `useFloatingPanel` → 9999 (incohérent si les deux coexistent) |

**À garder** : `Combobox` + `ComboboxDropdown` + `useAnchoredPanel` une fois logique restaurée :
```typescript
const selected = options.find((o) => o.value === value)
const lower = query.toLowerCase()
const filtered = options.filter((o) => o.label.toLowerCase().includes(lower))
const showCreate = Boolean(onCreate?.trim() && !options.some(...))
```

### 2.2 DatePicker + DatePickerPanel

| Aspect | État |
|--------|------|
| Utilisations | Missions, candidat dispo, ActivityLog (×2 formulaires) |
| Panel positioning | `useAnchoredPanel` + portail manuel |
| `FloatingPanel` molecule | Créée mais non branchée |
| `ASAP_DATE_LABEL` | Sémantique candidat/mobilité réutilisée par défaut partout |

**Corrections minimales** : propager `clearLabel` ; supprimer imports morts ; aligner tests ou réintégrer `FloatingPanel`.

### 2.3 Checkbox / CheckboxGroup / PrimaryToggle

| Composant | Pattern | Usages |
|-----------|---------|--------|
| `CheckboxGroup` (molecule) | pills + `input[type=checkbox].sr-only` | ActivityLog filtres, logiciels candidat, préférences contrat, **temps plein mission (hack 1 option)** |
| `PrimaryToggle` | checkbox sr-only + carte étoile | Contact titulaire principal |
| Atom `Checkbox` | **N'existe pas** (prévu design-system) | — |
| Atom `Switch` | **N'existe pas** | devrait remplacer temps plein |

**Incohérence ActivityLog filtres** : candidat = `ActivityTypeFilter` (Combobox single, filtre client) ; contact/pharma = `ActivityLogFilters` → `CheckboxGroup` (multi, refetch serveur).

**Doublon inutile** : `ActivityLogFilters.tsx` = wrapper 1 ligne autour de `CheckboxGroup`.

---

## 3. ActivityLog — dette la plus lourde

### 3.1 Stack dupliquée

| Couche | Stack A (candidat #058) | Stack B (contact/pharma #063) |
|--------|-------------------------|-------------------------------|
| Page RSC | `listByEntity` | `list({ contactId \| pharmacyId })` |
| Tab | `CandidateHistoryTab` | `ActivityLogTab` |
| Form | `ActivityLogForm` | `ActivityLogCreateForm` |
| Timeline | `ActivityTimeline` + `ActivityTimelineItem` | `ActivityLogTimeline` |
| View-model | `activity-log.ts` (+ `typeLabel`) | `activity-log-list.ts` |
| Labels | `activity-log.labels.ts` | `lib/activity-log-options.ts` |
| Date format | `activity-log-display.ts` | `activity-log-options.ts` (identique) |
| Badges | variants par type | `accent` fixe |

### 3.2 Fichiers concernés (22)

`activity-log.ts`, `activity-log.repository.ts`, `activity-log.schema.ts`, `activity-log-form.schema.ts`, `activity-log.ts` (vm), `activity-log-list.ts`, `activity-log.labels.ts`, `activity-log-display.ts`, `activity-log-options.ts`, `ActivityLogTab.tsx`, `ActivityLogForm.tsx`, `ActivityLogCreateForm.tsx`, `ActivityLogFilters.tsx`, `ActivityLogTimeline.tsx`, `ActivityTimeline.tsx`, `ActivityTimelineItem.tsx`, `ActivityTypeFilter.tsx`, `CandidateHistoryTab.tsx`, `candidats/[id]/page.tsx`, `contacts/[id]/page.tsx`, `PharmacyDetailTabPanel.tsx`, tests/fixtures.

### 3.3 Recommandation unification

API unique : `{ entityType, entityId }` (comme `document.listByEntity`).  
UI unique : `EntityActivityLogTab` + `ActivityTimeline` + `ActivityLogForm` généralisé + `ActivityLogFilters`.

---

## 4. Documents

| Couche | État |
|--------|------|
| `document.repository.ts` | ✅ Polymorphe PHARMACY/CONTACT/MISSION/CANDIDATE |
| `document.ts` router | ✅ list/upload/delete |
| Download | ✅ `app/api/documents/[id]/download/route.ts` |
| UI | ❌ `PharmacyDocumentsTab` seulement — nommage pharmacy-specific |
| Stubs | Contact, Mission (`EmptyState` « Bientôt disponible ») |
| Candidat | Pas d'onglet documents (PRD #22) |
| Delete | **Hard delete** Prisma + blob — pas soft delete |

---

## 5. Quatre entités + modules adjacents

### 5.1 Matrice complétude

| Feature | Candidats | Pharmacies | Contacts | Missions |
|---------|-----------|------------|----------|----------|
| Liste | ✅ kanban+liste | ✅ | ✅ | ✅ kanban+liste |
| Fiche détail | ✅ | ❌ compile pas | ✅ | ⚠️ infos seul |
| ActivityLog | ❌ API cassée | ⚠️ si router fixé | ⚠️ idem | ❌ stub |
| Documents | ❌ | ✅ | stub | stub |
| softDelete API | ❌ router | ✅ router | ✅ router | ❌ router |
| softDelete UI | ❌ | ❌ | ❌ | ❌ |
| Création liste | ❌ | ✅ modal | ✅ modal | ❌ |
| Tab panel extrait | ❌ inline | ✅ | ❌ inline | ✅ |
| Tab meta fichier | ❌ | ✅ | ✅ | ✅ |
| Status badge header | ❌ | ✅ | ❌ | ✅ |

### 5.2 Listes — DRY

4 organisms quasi identiques : `CvthequeList`, `PharmacyList`, `ContactList`, `MissionList`.

`PharmaciesView` ≈ `ContactsView` (modal création + `DashboardPage` + `SectionCard`).

Mapping liste : router (pharma/contact) vs composant UI (candidat/mission).

### 5.3 Nommage tRPC entités

| Procédure | candidate | pharmacy | contact | mission |
|-----------|-----------|----------|---------|---------|
| Liste | **`cvtheque`** | `list` | `list` | `list` |
| Référentiels | `referentials` | `referentials` | **`pharmacyOptions`** | `referentials` |
| Missions liées | dans `getById` | dans `getById` | **`contact.missions`** | — |

### 5.4 Autres modules

| Module | État | Écarts PRD |
|--------|------|------------|
| **Offres** | `PagePlaceholder` uniquement | Pas de table, form, Webflow, publish |
| **jobOffer router** | `list` + `getById` seulement | Pas generate/update/publish/softDelete |
| **Applications** | Inbox + refuse + detectDuplicate | Pas **accept**/intake/merge/softDelete router |
| **Matching** | Absent (router, UI) | PRD #55–57, scoring IA |
| **Webhook Webflow** | Absent (`app/api/`) | PRD #72 |
| **Assistant** | Chat + recherche entités ✅ | Pas de skeleton messages |
| **Admin** | Pipeline, LGO, groupements, métiers, users ✅ | `window.alert` erreurs ; empty states bruts |
| **Auth** | NextAuth v5 ✅ | Tests intégration OK si Docker |
| **Pipeline** | `missionCandidate.updateStage` + kanbans ✅ | — |
| **IA** | Gemini/OpenRouter, chat, parse ✅ | Bien testé |

### 5.5 Routers tRPC — inventaire vs PRD

| Router | Existe | Manque vs PRD |
|--------|--------|---------------|
| `candidate` | cvtheque, getById, referentials, update | list, softDelete, extractCv, generateSummary, exportPdf… |
| `pharmacy` | CRUD + searchSiret + referentials | — |
| `contact` | CRUD + setPrimary + pharmacyOptions + missions | — |
| `mission` | list, getById, create, update, status transitions | softDelete, matchCandidates |
| `application` | listInbox, detectDuplicate, refuse | accept, merge, softDelete |
| `jobOffer` | list, getById | generate, update, publish, unpublish, softDelete |
| `activityLog` | **cassé** | unifier listByEntity + create |
| `document` | listByEntity, upload, delete | — |
| `matching` | **absent** | tout |
| `assistant` | chat | — |
| `missionCandidate` | updateStage | position, remove |
| `admin.*` | CRUD référentiels | — |

---

## 6. Architecture (CLAUDE.md)

### 6.1 Conforme ✅

- Prisma uniquement dans `server/db/repositories/` (+ tests intégration)
- Lectures RSC via `createServerCaller()` sur toutes les pages dashboard
- Pas de `fetch` vers routes internes
- Zustand (`sidebar-store`) = UI state uniquement
- Pas de `any`
- Mutations via `trpc.useMutation()` dans Client Components
- Pattern `makeXRouter` + deps injectables (testable)

### 6.2 Écarts ⚠️

| Règle | Violation |
|-------|-----------|
| Fichiers < 100 lignes | `PharmacyDetailPage` (102), proche : `ContactDetailPage` (99), `PharmacyDetailTabPanel` (98), `CandidateProfileForm` (98) |
| Zéro logique dans composants | `CandidateHistoryTab` filtre client ; `GeoFields` appels API geo |
| View-models = pont DB→UI | `@prisma/client` importé dans **4 composants** (`ActivityLogForm`, `ActivityLogTab`, `CandidateHistoryTab`, `DocumentUploadForm`) + badges kanban |
| Atomic design | Logique métier parfois dans organisms (filtres, chip builders) |

### 6.3 Candidate profile repo split

`candidate-profile.repo.ts` + `candidate-profile.repository.ts` — responsabilité scindée, `CandidateProfileUpdate` exporté deux fois.

---

## 7. Design system

### 7.1 Atoms existants vs requis

**Existants** (13) : Button, Input, Badge, Card, Modal, EmptyState, Avatar, Spinner, Textarea, Alert, MedicalCross.

**Manquants en production** (prévus `design-system-rules.md`) : Select, Checkbox, Switch, Toast, Skeleton, Slider, ConfirmDialog (existe en molecule `ConfirmDialog.tsx` — pas atom).

Showcases seulement : `SkeletonShowcase`, `ToastShowcase`.

### 7.2 HTML natif hors atoms

| Fichier | Élément |
|---------|---------|
| `ComboboxDropdown.tsx` | `input[type=search]` |
| `DocumentUploadForm.tsx` | `input[type=file]` hidden |
| `CompatibilityScoreCell.tsx` | `input[type=range]` |
| `CheckboxGroup.tsx`, `PrimaryToggle.tsx` | `input[type=checkbox]` sr-only |
| `ContactForm.tsx`, `MissionQuickCreateFields.tsx` | `input[type=hidden]` |

Pas de `<select>` ✅

### 7.3 Couleurs / motion

| Fichier | Problème |
|---------|----------|
| `AppAtmosphere.tsx` | `#ffffff` hardcodé dans gradient |
| `surface-glass.ts` | ombres rgb/oklch inline (constant dédiée — acceptable mais non token) |
| `lib/motion/variants.ts` | `tabPanelMotion` utilise **`filter: blur`** — design-system impose transform+opacity only |
| `cardHover` | pas de boxShadow tokenisé |

### 7.4 Empty states bruts (sans atom `EmptyState`)

`ReferentialManager.tsx`, `UserList.tsx`, `PharmacyContactsList.tsx`, `PharmacyDocumentsList.tsx`, `PharmacyBesoinsTab.tsx`, `ContactMissionsTab.tsx`, `EntitySearch.tsx` — `<p>Aucun…</p>`.

### 7.5 Feedback erreur

| Pattern | Où |
|---------|-----|
| `window.alert` | 5 admin organisms |
| `onError` mutation | 8 hooks admin + assistant + 2 kanbans (rollback) |
| **Sans `onError`** | **28 hooks** sur fiches détail, créations liste, documents, activity log, pipeline admin mutations |

### 7.6 Loading

- **0** `loading.tsx` dans `app/(dashboard)/`
- Pas de `Skeleton` atom en production

---

## 8. Repositories & scalabilité

### 8.1 Listes sans limite `take`

| Repository | Méthode |
|------------|---------|
| `contact.repository` | `list()`, `listByPharmacy()` |
| `activity-log.repository` | `list()` |
| `document.repository` | `listByEntity()` |
| `application.repository` | `listInbox()` |
| `mission.repository` | `listByContact()` |
| `job-offer.repository` | `list()` (interne) |

### 8.2 Limite 500

`DEFAULT_LIST_LIMIT` dans `lib/list-limits.ts` — candidate, pharmacy, mission list/kanban.

### 8.3 Hard delete (hors soft-delete ADR)

| Repository | Méthode |
|------------|---------|
| `document.repository` | `deleteById` → `db.document.delete` |
| `job-title.repository` | `remove` |
| Admin software/groupement/pipeline | `remove`/`delete` |

### 8.4 Duplications repository

- `findById` + `softDelete` répétés par entité (pas de factory)
- `findForContext` : candidate, pharmacy, mission — pas contact
- Pharmacy picker : `contact.pharmacyOptions` vs `mission-referentials.adapter`

### 8.5 idSchema — 6+ définitions locales

`admin/schema.ts`, `mission.router.schema.ts`, `contact.ts`, `pharmacy.ts`, `application.ts`, `job-offer.ts`, + `candidateIdSchema`, `deleteDocumentSchema`, etc.

---

## 9. DRY — inventaire étendu

| Duplication | Fichiers |
|-------------|----------|
| `ACTIVITY_TYPE_LABELS` + options | `activity-log.labels.ts`, `activity-log-options.ts` |
| `formatActivityDate` | `activity-log-display.ts`, `activity-log-options.ts` |
| `contractOptions` mapping | `MissionFormFields`, `MissionQuickCreateFields`, `CandidateProfileSelects` |
| `toOptions` inline | `PharmacyForm`, `CandidateProfileForm` |
| Activity timelines | `ActivityTimeline` stack vs `ActivityLogTimeline` |
| Activity forms | `ActivityLogForm` vs `ActivityLogCreateForm` |
| Floating hooks | `use-anchored-panel` vs `use-floating-panel` |
| Detail page boilerplate | 4 organisms (header+tabs+mutations+AnimatePresence) |
| 4× `*DetailTabs` | quasi identiques |
| 4× list grids | `*List.tsx` |
| `ROLE_LABELS` / status themes | dispersés dans `lib/*-options.ts` (acceptable) |

---

## 10. Tests

### 10.1 Échecs unitaires (12)

| Fichier | Cause |
|---------|-------|
| `Combobox.test.tsx` (×5) | `filtered`/`selected` undefined |
| `UserRoleSelect.test.tsx` (×2) | cascade Combobox |
| `ContactInfoForm.test.tsx` (×1) | cascade Combobox |
| `PharmacyForm.test.tsx` (×2) | cascade Combobox |
| `DatePicker.test.tsx` (×2) | pas de `data-floating-panel` ; `clearLabel` non propagé |
| `activity-log.test.ts` | fichier router invalide |
| `health.test.ts` | import `appRouter` → activity-log cassé |

### 10.2 Integration (9 suites)

Échec setup testcontainers sans Docker — pas un bug code, mais **CI locale incomplète** sans runtime conteneur.

### 10.3 Couverture positive

Mission transitions, document schema, AI stack, auth password, view-models, routers isolés (mission, contact, pharmacy, candidate, application, assistant, admin) — **88 fichiers passent**.

---

## 11. Écarts premier audit (auto-critique)

| Manqué v1 | Trouvé v2 |
|-----------|-----------|
| Combobox runtime broken | ✅ Critical |
| `activity-log-form.schema.ts` corrompu | ✅ |
| DatePicker `clearLabel` | ✅ |
| Checkbox / PrimaryToggle / Switch | ✅ |
| 28 mutations sans onError | ✅ |
| Modules offres/matching/webhook | ✅ |
| Application accept absent | ✅ |
| 9 repos sans limite | ✅ |
| Empty states bruts (8+ fichiers) | ✅ |
| Atoms manquants inventaire | ✅ |
| `tabPanelMotion` blur | ✅ |
| `FloatingPanel` orphelin | ✅ |
| Hard delete documents | ✅ |
| PRD router gap table | ✅ |
| 4 fichiers > 95 lignes | ✅ |

---

## 12. Synthèse — 66 findings à traiter (remédiation #104–#107)

> Les 12 findings retirés (§ résumé) ne sont pas listés ci-dessous.

### Issue #104 — Critical (8 findings) · `PROMPT_ISSUE_104.md`

C1, C2, C3, C4, C5, C6, C7, C8 — build + Combobox + merges #58/#61/#63/#65.

### Issue #105 — High (13 findings) · `PROMPT_ISSUE_105.md`

H1, H2, H3 (contact docs), H4, H5, H15, H16, H17, H18, H19, H20 — (+ H13/H21 résolus par #104).

### Issue #106 — Medium (29 findings) · `PROMPT_ISSUE_106.md`

M1–M29 (sauf M30 → #57, M7/M25 couverts par #105).

### Issue #107 — Low (18 findings) · `PROMPT_ISSUE_107.md`

L1–L18.

---

## 13. Ordre d'exécution

```
#104 Critical  →  build vert, Combobox, merges
     ↓
#105 High      →  ActivityLog unifié, DatePicker, docs contact, limites
     ↓
#106 Medium    →  DRY, Toast, Skeleton, EmptyState, atoms
     ↓
#107 Low       →  polish conventions

En parallèle backlog features : #66 → #67 → #73 (missions), #69–#72 (offres/candidatures), #80 (soft delete)
```

**Ne pas confondre** : regressions merge (#104) ≠ features futures (#66–#80).

---

## Annexe A — Fichiers > 95 lignes

| Lignes | Fichier |
|-------:|---------|
| 102 | `components/organisms/PharmacyDetailPage.tsx` |
| 99 | `components/organisms/ContactDetailPage.tsx` |
| 98 | `components/molecules/PharmacyDetailTabPanel.tsx` |
| 98 | `components/molecules/CandidateProfileForm.tsx` |
| 95 | `components/molecules/PharmacyForm.tsx` |
| 95 | `components/molecules/DetailPageHeader.tsx` |

## Annexe B — Pages App Router

| Route | Statut |
|-------|--------|
| `/candidats`, `/candidats/[id]` | Fonctionnel sauf ActivityLog + Combobox |
| `/pharmacies`, `/pharmacies/[id]` | Liste OK ; détail **cassé** |
| `/contacts`, `/contacts/[id]` | OK si Combobox fixé |
| `/missions`, `/missions/[id]` | Liste/kanban OK ; détail partiel |
| `/offres` | Placeholder |
| `/assistant` | Partiel |
| `/admin/*` | Fonctionnel |
| `/login` | OK |

## Annexe C — Choix composants à trancher

| Doublon | Garder | Supprimer |
|---------|--------|-----------|
| ActivityTimeline vs ActivityLogTimeline | ActivityTimeline | ActivityLogTimeline |
| ActivityLogForm vs ActivityLogCreateForm | ActivityLogForm (généralisé) | ActivityLogCreateForm |
| ActivityTypeFilter vs ActivityLogFilters | ActivityLogFilters | ActivityTypeFilter |
| activity-log.labels vs activity-log-options | activity-log.labels | activity-log-options |
| activity-log.ts vs activity-log-list.ts | activity-log.ts | activity-log-list.ts |
| useAnchoredPanel vs useFloatingPanel | useAnchoredPanel | useFloatingPanel (+ FloatingPanel si inutilisé) |
| API list vs listByEntity | listByEntity | list({ contactId }) |

---

*Audit v3 — 469 fichiers · 78 findings · 12 exclus (backlog #56–#80) · 66 en remédiation #104–#107.*
