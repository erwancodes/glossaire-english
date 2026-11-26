import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { normalize, shuffle } from './study'
import type { Rating, Ratings, Subject, Term } from './study'

type Mark = (id: string, rating: Rating) => void
type Language = 'en' | 'fr'
const languageName = { en: 'Anglais', fr: 'Français' }
const opposite = { en: 'fr', fr: 'en' } as const

export function Glossary({ terms, mixed }: { terms: Term[]; mixed: boolean }) {
  const [query, setQuery] = useState('')
  const words = normalize(query).split(/\s+/)
  const results = terms.filter((term) => {
    const contents = normalize([term.en, term.fr, term.def, mixed ? term.subject.title : ''].join(' '))
    return words.every((word) => contents.includes(word))
  })

  return (
    <div className="study-paper paper-edge">
      <div className="search-row">
        <div className="search-field">
          <label htmlFor="term-search">Rechercher dans le glossaire</label>
          <input id="term-search" type="search" placeholder="Ex. données, website" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <p className="text-muted" role="status">{results.length} {results.length === 1 ? 'terme' : 'termes'}</p>
      </div>
      {results.length === 0 ? (
        <p>Aucun terme trouvé. Essayez un autre mot.</p>
      ) : (
        <table className="glossary-table">
          <thead><tr><th scope="col">Anglais</th><th scope="col">Français</th><th scope="col">Définition ou exemple</th></tr></thead>
          <tbody>
            {results.map((term) => (
              <tr key={term.id}>
                <th scope="row"><span lang="en">{term.en}</span>{mixed && <span className="term-topic" lang="en">{term.subject.title}</span>}</th>
                <td>{term.fr}</td>
                <td lang="en">{term.def}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export function Flashcards({ terms, mixed, ratings, mark }: { terms: Term[]; mixed: boolean; ratings: Ratings; mark: Mark }) {
  const [deck, setDeck] = useState(terms)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [front, setFront] = useState<Language>('en')
  const term = deck[index]

  function start(nextDeck: Term[]) {
    setDeck(nextDeck)
    setIndex(0)
    setFlipped(false)
  }

  function move(position: number) {
    setIndex(Math.max(0, Math.min(position, deck.length)))
    setFlipped(false)
  }

  function rate(rating: Rating) {
    mark(term.id, rating)
    move(index + 1)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!term || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const target = event.target
      if (target instanceof HTMLElement && target.closest('input, textarea, select, a, [role="tab"], [contenteditable]')) return
      if (event.key === ' ' && !(target instanceof HTMLElement && target.closest('button'))) {
        event.preventDefault()
        setFlipped((previous) => !previous)
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        const step = event.key === 'ArrowLeft' ? -1 : 1
        setIndex((previous) => Math.max(0, Math.min(previous + step, deck.length)))
        setFlipped(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [deck.length, term])

  if (!term) {
    const review = deck.filter((item) => ratings[item.id] === 'review')
    const known = deck.filter((item) => ratings[item.id] === 'known').length
    return (
      <div className="study-paper paper-edge result-paper">
        <h2>Fin de la série</h2>
        <p role="status">{known} / {deck.length} termes acquis · {review.length} à revoir</p>
        <div className="action-row">
          {review.length > 0 && <Button className="primary-action" onClick={() => start(shuffle(review))}>Reprendre les termes à revoir</Button>}
          <Button className={review.length ? 'utility-action' : 'primary-action'} onClick={() => start(shuffle(terms))}>Recommencer</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flash-panel">
      <div className="study-toolbar">
        <p role="status">Carte {index + 1} sur {deck.length}{ratings[term.id] === 'known' ? ' · Acquise' : ratings[term.id] === 'review' ? ' · À revoir' : ''}</p>
        <Button variant="secondary" className="utility-action" onClick={() => { setFront(opposite[front]); setFlipped(false) }}>
          {front === 'en' ? 'Anglais → français' : 'Français → anglais'}
        </Button>
      </div>
      <button className="flip-card" type="button" onClick={() => setFlipped((previous) => !previous)} aria-pressed={flipped} aria-label="Retourner la carte">
        <span className="flip-inner" data-flipped={flipped}>
          {[front, opposite[front]].map((language, side) => (
            <span className="flip-face paper-edge" key={side} data-face={side === 0 ? 'front' : 'back'} aria-hidden="true">
              {mixed && <span className="term-topic" lang="en">{term.subject.title}</span>}
              <strong lang={language}>{term[language]}</strong>
              <span>{languageName[language]} · Retourner <span aria-hidden="true">↺</span></span>
            </span>
          ))}
        </span>
      </button>
      <span className="sr-only" role="status" lang={flipped ? opposite[front] : front}>{term[flipped ? opposite[front] : front]}</span>
      <div className="study-toolbar flash-actions">
        <div className="action-row">
          <Button variant="secondary" className="utility-action" onClick={() => rate('review')}>À revoir</Button>
          <Button className="primary-action" onClick={() => rate('known')}>Je sais</Button>
        </div>
        <div className="action-row">
          <Button variant="secondary" className="utility-action arrow-button" aria-label="Carte précédente" disabled={index === 0} onClick={() => move(index - 1)}>←</Button>
          <Button variant="secondary" className="utility-action arrow-button" aria-label="Carte suivante" onClick={() => move(index + 1)}>→</Button>
        </div>
      </div>
      <p className="keyboard-hint text-muted">Clavier · Espace pour retourner, flèches gauche et droite pour naviguer.</p>
    </div>
  )
}

function makeQuiz(terms: Term[]) {
  const questions: { term: Term; source: Language; target: Language; options: string[] }[] = []
  for (const term of shuffle(terms)) {
    const source = questions.length % 2 === 0 ? 'en' : 'fr'
    const target = opposite[source]
    const prompt = normalize(term[source])
    if (questions.some((question) => question.source === source && normalize(question.term[source]) === prompt)) continue

    const excluded = new Set(terms.filter((item) => normalize(item[source]) === prompt).map((item) => normalize(item[target])))
    const pool = shuffle(terms.filter((item) => item.subject === term.subject)).map((item) => item[target])
    const choices = []
    for (const choice of pool) {
      const key = normalize(choice)
      if (excluded.has(key)) continue
      excluded.add(key)
      choices.push(choice)
      if (choices.length === 3) break
    }
    if (choices.length !== 3) continue
    questions.push({ term, source, target, options: shuffle([term[target], ...choices]) })
    if (questions.length === 10) break
  }
  return questions
}

export function Quiz({ terms, mixed, mark }: { terms: Term[]; mixed: boolean; mark: Mark }) {
  const [questions, setQuestions] = useState(() => makeQuiz(terms))
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const prompt = useRef<HTMLHeadingElement>(null)
  const question = questions[index]

  function restart() {
    setQuestions(makeQuiz(terms))
    setIndex(0)
    setAnswer(null)
    setScore(0)
    requestAnimationFrame(() => prompt.current?.focus())
  }

  function choose(option: string) {
    if (answer !== null) return
    const correct = option === question.term[question.target]
    setAnswer(option)
    if (correct) setScore((previous) => previous + 1)
    mark(question.term.id, correct ? 'known' : 'review')
  }

  if (!question) {
    return (
      <div className="study-paper paper-edge result-paper">
        <h2 ref={prompt} tabIndex={-1}>Résultat du quiz</h2>
        <p className="result-score" role="status">{score} / {questions.length}</p>
        <Button className="primary-action" onClick={restart}>Relancer le quiz</Button>
      </div>
    )
  }

  const correct = question.term[question.target]
  return (
    <div className="study-paper paper-edge quiz-paper">
      <div className="study-toolbar">
        <p>Question {index + 1} sur {questions.length}</p>
        <p>Score · {score} / {index + Number(answer !== null)}</p>
      </div>
      <Progress className="quiz-progress" value={(index + Number(answer !== null)) / questions.length * 100} aria-label="Questions traitées" />
      {mixed && <p lang="en" className="text-muted">{question.term.subject.title}</p>}
      <h2 tabIndex={-1} ref={prompt} lang={question.source}>{question.term[question.source]}</h2>
      <p>Choisissez la traduction en {languageName[question.target].toLowerCase()}.</p>
      <div className="quiz-options" role="group" aria-label="Choix de réponse">
        {question.options.map((option) => (
          <Button key={option} lang={question.target} variant="secondary" className="quiz-option"
            aria-disabled={answer !== null}
            data-answer={answer === null ? undefined : option === correct ? 'correct' : option === answer ? 'incorrect' : undefined}
            onClick={() => choose(option)}>
            {option}
          </Button>
        ))}
      </div>
      {answer !== null && (
        <div className="quiz-feedback">
          <p role="status">{answer === correct ? 'Bonne réponse.' : <>Bonne réponse <strong lang={question.target}>{correct}</strong></>}</p>
          <Button className="primary-action" onClick={() => {
            setIndex(index + 1)
            setAnswer(null)
            requestAnimationFrame(() => prompt.current?.focus())
          }}>{index === questions.length - 1 ? 'Voir le résultat' : 'Question suivante'}</Button>
        </div>
      )}
    </div>
  )
}

const duration = 5 * 60 * 1000

function OralTimer() {
  const [remaining, setRemaining] = useState(duration)
  const [deadline, setDeadline] = useState<number | null>(null)
  const seconds = Math.ceil(remaining / 1000)
  const display = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  const running = deadline !== null
  const finished = remaining === 0

  useEffect(() => {
    if (deadline === null) return
    function tick() {
      const next = Math.max(0, (deadline ?? 0) - Date.now())
      setRemaining(next)
      if (next === 0) setDeadline(null)
    }
    const interval = window.setInterval(tick, 125)
    return () => window.clearInterval(interval)
  }, [deadline])

  function toggle() {
    if (deadline !== null) {
      setRemaining(Math.max(0, deadline - Date.now()))
      setDeadline(null)
    } else {
      const start = finished ? duration : remaining
      setRemaining(start)
      setDeadline(Date.now() + start)
    }
  }

  return (
    <section className="timer" aria-labelledby="timer-title">
      <div>
        <h2 id="timer-title">Chrono de présentation</h2>
        <p className="text-muted">5 minutes pour présenter le dossier.</p>
      </div>
      <p className="timer-value" role="timer" aria-label={Math.floor(seconds / 60) + ' min ' + seconds % 60 + ' s'}>{display}</p>
      <div className="action-row">
        <Button className="primary-action" onClick={toggle}>{running ? 'Mettre en pause' : finished ? 'Relancer' : remaining < duration ? 'Reprendre' : 'Démarrer'}</Button>
        <Button variant="secondary" className="utility-action" onClick={() => { setDeadline(null); setRemaining(duration) }}>Réinitialiser</Button>
      </div>
      {finished && <p role="status">Temps écoulé. Passez aux questions de l’examinateur.</p>}
    </section>
  )
}

export function Oral({ group }: { group: Subject[] }) {
  const [selected, setSelected] = useState(group[0])
  return (
    <div className="study-paper paper-edge oral-paper">
      <OralTimer />
      {group.length > 1 && (
        <div className="search-field oral-select">
          <label htmlFor="oral-topic">Sujet de l’oral</label>
          <select id="oral-topic" value={selected.num} onChange={(event) => {
            const next = group.find((subject) => subject.num === event.target.value)
            if (next) setSelected(next)
          }}>
            {group.map((subject) => <option key={subject.num} value={subject.num} lang="en">{subject.title}</option>)}
          </select>
        </div>
      )}
      <section className="oral-list">
        <h2>Phrases clés</h2>
        <ul lang="en">{selected.phrases.map((phrase) => <li key={phrase}>{phrase}</li>)}</ul>
      </section>
      <section className="oral-list">
        <h2>Questions de l’examinateur</h2>
        <ul lang="en">{selected.questions.map((question) => <li key={question}>{question}</li>)}</ul>
      </section>
    </div>
  )
}
