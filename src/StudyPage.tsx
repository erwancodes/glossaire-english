import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Progress } from '@/components/ui/progress'
import { Flashcards, Glossary, Oral, Quiz } from './Exercises'
import { aiSubjects, getTerms, shuffle, subjects } from './study'
import type { Rating, Ratings, Subject } from './study'

const tabs = ['Glossaire', 'Flashcards', 'Quiz', 'Oral']

export function StudyPage({ subject, practice, ratings, mark }: {
  subject?: Subject
  practice?: 'cartes' | 'quiz'
  ratings: Ratings
  mark: (id: string, rating: Rating) => void
}) {
  const mixed = !subject
  const group = subject ? [subject] : practice ? subjects : aiSubjects
  const [terms] = useState(() => {
    const ordered = getTerms(group)
    return mixed ? shuffle(ordered) : ordered
  })
  const [activeTab, setActiveTab] = useState(practice === 'quiz' ? 2 : mixed ? 1 : 0)
  const known = terms.filter((term) => ratings[term.id] === 'known').length
  const title = subject?.title ?? (practice === 'quiz' ? 'Quiz' : practice === 'cartes' ? 'Flashcards' : 'Révision IA')
  const intro = subject?.intro ?? (practice
    ? 'Entraînez-vous sur le vocabulaire des ' + group.length + ' fiches, dans un ordre mélangé.'
    : 'Révisez les termes des six sujets IA prioritaires dans un ordre mélangé.')

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number
    switch (event.key) {
      case 'ArrowLeft': nextIndex = (index + tabs.length - 1) % tabs.length; break
      case 'ArrowRight': nextIndex = (index + 1) % tabs.length; break
      case 'Home': nextIndex = 0; break
      case 'End': nextIndex = tabs.length - 1; break
      default: return
    }
    event.preventDefault()
    setActiveTab(nextIndex)
    document.getElementById('study-tab-' + nextIndex)?.focus()
  }

  return (
    <>
      <section className="study-header">
        <div className="wrap enter study-head-inner">
          <a className="back-link" href="#sujets"><span aria-hidden="true">←</span> Tous les sujets</a>
          <h1 id="page-title" tabIndex={-1} lang={subject ? 'en' : undefined}>{title}</h1>
          <p>{intro}</p>
          <div className="study-meter">
            {subject && <span>Sujet {subject.num}{subject.ai ? ' · Priorité IA' : ''}</span>}
            <span>{known} / {terms.length} termes acquis</span>
            <Progress value={Math.round(100 * known / terms.length)} aria-label="Progression de la fiche" />
          </div>
        </div>
      </section>
      <div className="wrap study-body enter">
        <div className="study-tabs" role="tablist" aria-label="Activités de révision">
          {tabs.map((tab, index) => (
            <button type="button" role="tab" key={tab} id={'study-tab-' + index} aria-controls={'study-panel-' + index}
              aria-selected={index === activeTab} tabIndex={index === activeTab ? 0 : -1}
              onKeyDown={(event) => navigateTabs(event, index)} onClick={() => setActiveTab(index)}>{tab}</button>
          ))}
        </div>
        {tabs.map((tab, index) => (
          <section key={tab} className="study-panel" role="tabpanel" id={'study-panel-' + index}
            aria-labelledby={'study-tab-' + index} tabIndex={0} hidden={index !== activeTab}>
            {index === activeTab && [
              <Glossary terms={terms} mixed={mixed} />,
              <Flashcards terms={terms} mixed={mixed} ratings={ratings} mark={mark} />,
              <Quiz terms={terms} mixed={mixed} mark={mark} />,
              <Oral group={group} />,
            ][index]}
          </section>
        ))}
      </div>
    </>
  )
}
