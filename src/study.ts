import data from './data.json'

export const subjects = data
export const aiSubjects = subjects.filter((subject) => subject.ai)
export type Subject = typeof subjects[number]
export type Term = Subject['terms'][number] & { id: string; subject: Subject }

export type Rating = 'known' | 'review'
export type Ratings = Record<string, Rating>

const storageKey = 'glossaire-e2-2026'

export function loadRatings(): Ratings {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {}
    return Object.fromEntries(Object.entries(saved).filter(([, value]) => value === 'known' || value === 'review'))
  } catch {
    return {}
  }
}

export function saveRatings(ratings: Ratings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(ratings))
  } catch {
    // The session can continue even if the browser blocks storage.
  }
}

export function getTerms(group: Subject[]): Term[] {
  return group.flatMap((subject) =>
    subject.terms.map((term) => ({ ...term, subject, id: JSON.stringify([subject.num, term.en, term.fr]) })),
  )
}

export function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const current = shuffled[i]
    shuffled[i] = shuffled[j]
    shuffled[j] = current
  }
  return shuffled
}

export function normalize(text: string) {
  return text.toLocaleLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').trim()
}

export function subjectLink(subject: Subject) {
  return '#/sujet/' + encodeURIComponent(subject.num)
}
