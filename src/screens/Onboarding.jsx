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
      titre: prenom ? `Bienvenue, ${prenom}.` : 'On court le matin.',
      texte: prenom
        ? `${parrain ? `${parrain} t’a invité. ` : ''}Ton profil est prêt, sans rien ressaisir : ton métier, ton entreprise, ton objectif. Rendez-vous en ${EDITION.mois.toLowerCase()} à ${EDITION.lieu}, pour 5 km, 10 km ou un semi-marathon.`
        : `En ${EDITION.mois.toLowerCase()}, à ${EDITION.lieu} : 5 km, 10 km ou semi-marathon au départ de la Grande Arche, arrivée dans l’Arena.`,
    },
    {
      titre: 'On parle business l’après-midi.',
      texte: 'Une fois la ligne franchie, tout se passe dans l’Arena : déjeuner, rendez-vous, prises de parole et soirée. L’app t’accompagne ce jour-là et après : ton profil, tes rendez-vous, tes contacts.',
    },
    {
      titre: 'Des rendez-vous choisis.',
      texte: 'Tu demandes un créneau, et la rencontre est confirmée dès que l’autre personne valide aussi. Une demande sans réponse expire sans alerte. Tes coordonnées restent masquées tant que tu ne décides pas de les partager.',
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
        <button onClick={onClose} className="-mr-2 inline-flex min-h-cible items-center px-2 text-t3 text-craie/60 tap">Passer</button>
      </div>

      <div className="mx-auto flex w-full max-w-feuille flex-1 flex-col justify-center px-6">
        <span className="text-t2 text-craie/55">{step + 1} sur {STEPS.length}</span>
        <h1 className="mt-3 text-t8 leading-none tracking-titre text-craie">{s.titre}</h1>
        <p className="mt-5 max-w-mesure text-t4 leading-relaxed text-craie/75">{s.texte}</p>
      </div>

      <div
        className="mx-auto w-full max-w-feuille px-6 pb-sur-b-l"
      >
        <div className="mb-5 flex gap-1.5">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-1 flex-1  ${i <= step ? 'bg-brand-500' : 'bg-craie/20'}`}
            />
          ))}
        </div>
        <button
          onClick={() => (dernier ? onClose() : setStep((x) => x + 1))}
          className="btn btn-impact w-full"
        >
          {dernier ? 'Commencer' : 'Continuer'}
        </button>
      </div>
    </div>
  )
}
