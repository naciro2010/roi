import { useState } from 'react'
import { Logo } from '../components/primitives'
import { useApp } from '../AppContext'
import { EDITION } from '../data/race'

/* Trois écrans, et on peut s'en servir. Le premier accueille par le prénom :
   l'app connaît déjà le membre, par sa préinscription ou par son invitation. */
function etapes(membre, estDemo) {
  const prenom = !estDemo && membre?.prenom ? membre.prenom : null
  const parrain = !estDemo && membre?.parrain ? `${membre.parrain.prenom} ${membre.parrain.nom}` : null
  return [
    {
      titre: prenom ? `Bienvenue, ${prenom}.` : 'Une course le matin.',
      texte: prenom
        ? `${parrain ? `${parrain} t’a invité. ` : ''}Ta préinscription ${membre.reference} est là : ton métier, ton entreprise, ce que tu viens chercher. Tu n’as rien à ressaisir. La course, c’est en ${EDITION.mois.toLowerCase()}, à ${EDITION.lieu} : 5 km, 10 km ou semi-marathon.`
        : `En ${EDITION.mois.toLowerCase()}, à ${EDITION.lieu} : 5 km, 10 km ou semi-marathon au départ de la Grande Arche, arrivée dans l’Arena.`,
    },
    {
      titre: 'Des affaires l’après-midi.',
      texte: 'La journée continue sur place : déjeuner, rendez-vous, prises de parole, soirée. L’app sert ce jour-là et le reste de l’année : ton profil, les personnes à rencontrer, tes rendez-vous, tes échanges.',
    },
    {
      titre: 'Rien sans l’accord des deux.',
      texte: 'Tu proposes une rencontre. Elle n’existe que si l’autre personne l’accepte ; un refus ne se voit pas. Tes coordonnées restent privées tant que tu ne les partages pas.',
    },
  ]
}

export default function Onboarding({ onClose }) {
  const { membre, estDemo } = useApp()
  const STEPS = etapes(membre, estDemo)
  const [step, setStep] = useState(0)
  const dernier = step === STEPS.length - 1
  const s = STEPS[step]

  return (
    <div className="surface-hero animate-fadeIn absolute inset-0 z-50 flex flex-col">
      <div className="flex items-center justify-between px-6 py-5">
        <Logo light />
        <button onClick={onClose} className="text-[14px] text-craie/60 tap">Passer</button>
      </div>

      <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-center px-6">
        <span className="text-[13.5px] text-craie/55">{step + 1} sur {STEPS.length}</span>
        <h1 className="mt-3 text-[40px] leading-[1.05] tracking-[-.02em] text-craie">{s.titre}</h1>
        <p className="mt-[18px] max-w-[40ch] text-[16.5px] leading-[1.6] text-craie/75">{s.texte}</p>
      </div>

      <div
        className="mx-auto w-full max-w-[560px] px-6"
        style={{ paddingBottom: 'max(24px, env(safe-area-inset-bottom))' }}
      >
        <div className="mb-[18px] flex gap-1.5">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-[3px] flex-1 rounded-[2px] ${i <= step ? 'bg-brand-500' : 'bg-craie/20'}`}
            />
          ))}
        </div>
        <button
          onClick={() => (dernier ? onClose() : setStep((x) => x + 1))}
          className="w-full rounded-full bg-brand-500 px-5 py-[15px] text-[15px] font-semibold text-craie tap"
        >
          {dernier ? 'Commencer' : 'Continuer'}
        </button>
      </div>
    </div>
  )
}
