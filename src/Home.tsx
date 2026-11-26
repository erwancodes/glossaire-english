import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import method from './method.json'
import { aiSubjects, getTerms, subjectLink, subjects } from './study'
import type { Ratings, Subject } from './study'

function TopicPreview({ subject, compact = false }: { subject: Subject; compact?: boolean }) {
  return (
    <>
      {!compact && <h3 lang="en">{subject.title}</h3>}
      {!compact && <p className="preview-reference">Sujet {subject.num} · {subject.terms.length} termes</p>}
      <p className="text-muted">{subject.intro}</p>
      <ul className="preview-terms" lang="en">
        {subject.terms.slice(0, compact ? 2 : 3).map((term) => <li key={term.en}>{term.en}</li>)}
      </ul>
    </>
  )
}

export function Home({ ratings }: { ratings: Ratings }) {
  const [preview, setPreview] = useState(subjects[0])
  const priority = subjects.filter((subject) => subject.ai)
  const other = subjects.filter((subject) => !subject.ai)
  return (
    <>
      <section className="hero" aria-labelledby="page-title">
        <div className="wrap hero-inner">
          <h1 className="enter" id="page-title" tabIndex={-1}><span>Glossaire</span> <span>d’anglais</span></h1>
          <p className="hero-meta enter">BTS SIO · Oral E2 · Session 2026</p>
          <div className="folder-stack" aria-label="Dossier de révision E2">
            <div className="folder folder-back folder-four enter" aria-hidden="true" />
            <div className="folder folder-back folder-three enter" aria-hidden="true" />
            <div className="folder folder-back folder-two enter" aria-hidden="true" />
            <div className="folder folder-back folder-one enter" aria-hidden="true" />
            <div className="folder folder-front enter">
              <div className="folder-paper">
                <div className="min-w-0">
                  <h2>Le dossier de révision</h2>
                  <p>{getTerms(subjects).length} termes · {subjects.length} fiches</p>
                </div>
                <Button nativeButton={false} render={<a href="#sujets" />} className="primary-action">
                  Commencer <span aria-hidden="true">↓</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="sujets" className="wrap subjects-section enter" aria-labelledby="subjects-title">
        <div className="section-heading">
          <div>
            <h2 id="subjects-title" tabIndex={-1}>Les sujets</h2>
            <p className="text-muted">Ouvrez une fiche pour réviser son vocabulaire et préparer l’oral.</p>
          </div>
          <nav className="action-row" aria-label="Accès aux exercices">
            <Button variant="secondary" nativeButton={false} render={<a href="#/entrainement/cartes" />} className="utility-action">Flashcards <span aria-hidden="true">↗</span></Button>
            <Button variant="secondary" nativeButton={false} render={<a href="#/entrainement/quiz" />} className="utility-action">Quiz <span aria-hidden="true">↗</span></Button>
            <Button variant="secondary" nativeButton={false} render={<a href="#/revision-ia" />} className="utility-action">Révision IA <span aria-hidden="true">↗</span></Button>
          </nav>
        </div>
        <div className="subject-index">
          <div className="min-w-0">
            {[{ title: 'Intelligence artificielle', items: priority }, { title: 'Cyber et société', items: other }].map((group) => (
              <div className="topic-group" key={group.title}>
                <h3>{group.title}</h3>
                <ul className="topic-list">
                  {group.items.map((subject) => {
                    const known = getTerms([subject]).filter((term) => ratings[term.id] === 'known').length
                    return (
                      <li key={subject.num} onPointerEnter={() => setPreview(subject)}>
                        <a className="topic-link" href={subjectLink(subject)} onFocus={() => setPreview(subject)}>
                          <span className="topic-main">
                            <strong lang="en">{subject.title}</strong>
                            {subject.ai && <span className="priority-badge">Priorité IA</span>}
                          </span>
                          <span className="topic-count" aria-label={known + ' termes acquis sur ' + subject.terms.length}>{known} / {subject.terms.length}</span>
                          <span className="topic-arrow" aria-hidden="true">↗</span>
                        </a>
                        <Progress value={Math.round(100 * known / subject.terms.length)} aria-label={'Progression · ' + subject.title} />
                        <div className="inline-preview"><TopicPreview subject={subject} compact /></div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
          <aside className="index-preview" aria-label="Aperçu de la fiche">
            <div className="preview-wrap">
              <div className="preview-tab" aria-hidden="true" />
              <div className="preview-paper paper-edge">
                <div className="preview-content" key={preview.num}>
                  <TopicPreview subject={preview} />
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section id="methode" className="wrap method-section enter" aria-labelledby="method-title">
        <div className="method-paper paper-edge">
          <h2 id="method-title" tabIndex={-1}>Les phrases de l’oral</h2>
          <p className="method-intro text-muted">Des formulations à réutiliser pendant la présentation et l’entretien.</p>
          {method.map((group) => (
            <section className="method-group" key={group.title}>
              <h3>{group.title}</h3>
              <dl>
                {group.items.map((item) => (
                  <div className="method-row" key={item.en}>
                    <dt lang="en">{item.en}</dt>
                    <span className="method-dots" aria-hidden="true" />
                    <dd>{item.use}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </section>
    </>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap back-card">
        <div>
          <p className="footer-name">Glossaire d’anglais</p>
          <p>BTS SIO · Oral E2 · Session 2026</p>
        </div>
        <nav aria-label="Liens de pied de page">
          <a href="#sujets">Les sujets <span aria-hidden="true">↗</span></a>
          <a href="#methode">Méthode de l’oral <span aria-hidden="true">↗</span></a>
          <a href="#/revision-ia">Révision IA <span aria-hidden="true">↗</span></a>
        </nav>
        <p className="footer-note">{aiSubjects.length} sujets IA prioritaires · Progression enregistrée dans ce navigateur.</p>
      </div>
    </footer>
  )
}
