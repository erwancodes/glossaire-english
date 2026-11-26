import { useEffect, useState } from 'react'
import { Footer, Home } from './Home'
import { StudyPage } from './StudyPage'
import { loadRatings, saveRatings, subjects, subjectLink } from './study'
import type { Rating } from './study'

export default function App() {
  const [hash, setHash] = useState(window.location.hash)
  const [ratings, setRatings] = useState(loadRatings)
  const subject = subjects.find((item) => subjectLink(item) === hash)
  const mixed = hash === '#/revision-ia'
  const practice = hash === '#/entrainement/cartes' ? 'cartes' : hash === '#/entrainement/quiz' ? 'quiz' : undefined
  const study = Boolean(subject || mixed || practice)

  useEffect(() => {
    const sync = () => setHash(window.location.hash)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const anchor = hash === '#sujets' ? 'subjects-title' : hash === '#methode' ? 'method-title' : null
      const heading = document.getElementById(anchor ?? 'page-title')
      if (hash && hash !== '#') heading?.focus({ preventScroll: true })
      if (anchor) heading?.scrollIntoView({ block: 'start' })
      else window.scrollTo(0, 0)
    })
    return () => cancelAnimationFrame(frame)
  }, [hash])

  useEffect(() => saveRatings(ratings), [ratings])

  function mark(id: string, rating: Rating) {
    setRatings((previous) => ({ ...previous, [id]: rating }))
  }

  return (
    <>
      <a href="#contenu" className="skip-link" onClick={(event) => {
        event.preventDefault()
        document.getElementById('contenu')?.focus()
      }}>Aller au contenu</a>
      <header className="site-header">
        <div className="wrap header-inner">
          <a className="brand" href="#" aria-label="Glossaire E2, accueil">
            <span className="brand-mark" aria-hidden="true" /> Glossaire E2
          </a>
          <nav aria-label="Navigation principale">
            <a aria-current={hash === '#sujets' ? 'location' : undefined} href="#sujets">Sujets</a>
            <a aria-current={hash === '#methode' ? 'location' : undefined} href="#methode">Méthode</a>
            <a aria-current={mixed ? 'page' : undefined} href="#/revision-ia">Révision IA</a>
          </nav>
        </div>
      </header>
      <main id="contenu" tabIndex={-1}>
        {study
          ? <StudyPage key={hash} subject={subject} practice={practice} ratings={ratings} mark={mark} />
          : <Home ratings={ratings} />}
      </main>
      <Footer />
    </>
  )
}
