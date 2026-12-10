import { normalizeWork } from './job-titles'

const MATCHES: Array<[RegExp, string]> = [
  [/apprenti/, 'Apprenti préparateur'],
  [/etudiant/, 'Étudiant en pharmacie'],
  [/rayonn/, 'Rayonniste'],
  [/conseiller/, 'Conseiller parapharmacie'],
  [/preparateur/, 'Préparateur'],
  [/pharmacien/, 'Pharmacien'],
]

export function mapT4sMissionJobTitle(title: string): string {
  const text = normalizeWork(title)
  return MATCHES.find(([pattern]) => pattern.test(text))?.[1] ?? 'Autre'
}
