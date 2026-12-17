import { useState } from 'react'
import { useApp } from '../AppContext'

export const MOTIFS = ['Harcèlement ou propos déplacés', 'Spam ou démarchage', 'Faux profil', 'Contenu choquant ou illégal', 'Autre']

/* Signaler un membre ou un contenu : un lien discret qui déplie les motifs.
   Exigé par les stores dès qu'il y a du contenu entre utilisateurs. */
export default function Signaler({ name, label = 'Signaler', className = '', direct = false, onFermer }) {
  const { signaler } = useApp()
  const [ouvert, setOuvert] = useState(direct)
  const [fait, setFait] = useState(false)

  if (fait) return <span className={`text-t2 text-fg-faint ${className}`}>Signalement envoyé</span>
  if (!ouvert) {
    return (
      <button onClick={() => setOuvert(true)} className={`inline-flex min-h-cible items-center text-t2 text-fg-faint underline tap ${className}`}>
        {label}
      </button>
    )
  }
  return (
    <div role="group" aria-label="Motif du signalement" className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-t2 font-semibold">{direct ? `Signaler ${name} : pourquoi ?` : 'Pourquoi ?'}</span>
      {MOTIFS.map((m) => (
        <button
          key={m}
          onClick={() => { signaler(name, m); setFait(true) }}
          className="puce text-left tap"
        >
          {m}
        </button>
      ))}
      <button onClick={() => (direct ? onFermer?.() : setOuvert(false))} className="inline-flex min-h-cible items-center self-start text-t2 text-fg-faint underline tap">Annuler</button>
    </div>
  )
}
