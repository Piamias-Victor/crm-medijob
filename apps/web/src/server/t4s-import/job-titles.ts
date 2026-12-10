export const SKIP_WORKS = [
  '19ej74-1',
  'logistique',
  '19ej74-medecin',
  '19ej74-aide-soignant',
  'secretariat-comptabilite',
  '19ej74-orthopediste',
  '19ej74-consultant-interne',
  '19ej74-infirmier',
] as const

export const JOB_TITLE_BY_WORK: Record<string, string> = {
  'preparateur-en-pharmacie': 'Préparateur',
  'preparateur en pharmacie': 'Préparateur',
  '19ej74-preparateur-en-pharmacie': 'Préparateur',
  pharmacien: 'Pharmacien',
  '19ej74-pharmacien': 'Pharmacien',
  'pharmacien adjoint': 'Pharmacien',
  '19ej74-rayonniste': 'Rayonniste',
  rayonniste: 'Rayonniste',
  'conseiller-en-parapharmacie': 'Conseiller parapharmacie',
  'etudiant-en-pharmacie': 'Étudiant en pharmacie',
  '19ej74-apprenti-preparateur': 'Apprenti préparateur',
  '': 'Autre',
}

export function normalizeWork(work: string): string {
  return work
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
}
