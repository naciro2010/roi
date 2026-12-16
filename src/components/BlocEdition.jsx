import { EDITION, numeroDossard, distanceById } from '../data/race'

/* ==========================================================================
   LE BLOC ÉDITION — une bande en tête de l'Accueil.
   Le compte à rebours, ton dossard et ta distance sur une ligne, puis où tu
   en es de ta route vers la course. C'est une information stable : elle ne
   prend pas la place de ce qu'il y a à faire. Le détail s'ouvre au toucher.
   ========================================================================== */
export default function BlocEdition({ dossard, avancement, onOpen }) {
  const dist = dossard?.distance ? distanceById(dossard.distance) : null
  const { etapes, faits, total, jours } = avancement

  return (
    // `shrink-0` : enfant direct d'une colonne flex qui défile.
    <section className="surface-hero shrink-0">
      <button onClick={onOpen} className="block w-full px-[18px] py-4 text-left tap" aria-label={`La course : ${jours} jours avant ${EDITION.mois.toLowerCase()}`}>
        <div className="flex items-end justify-between gap-3">
          <div className="flex min-w-0 items-end gap-2">
            <span className="text-[2.25rem] font-medium leading-[.9] tabular-nums">{jours}</span>
            <span className="pb-0.5 text-[.8125rem] leading-tight text-craie/70">jours avant<br />{EDITION.mois.toLowerCase()}</span>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-[.75rem] text-craie/60">Dossard</div>
            <div className="mt-0.5 text-[.9375rem] font-semibold tabular-nums">
              {dossard?.numero ? numeroDossard(dossard.numero) : '—'}{dist ? ` · ${dist.label}` : ''}
            </div>
          </div>
        </div>
        <div className="mt-3.5 flex items-center gap-3">
          <div className="flex flex-1 gap-1.5" aria-hidden>
            {etapes.map((e) => (
              <span
                key={e.id}
                className={`h-[3px] flex-1 ${e.statut === 'fait' ? 'bg-brand-500' : e.statut === 'encours' ? 'bg-craie/45' : 'bg-craie/15'}`}
              />
            ))}
          </div>
          <span className="shrink-0 text-[.75rem] tabular-nums text-craie/60">{faits} étape{faits > 1 ? 's' : ''} sur {total}</span>
        </div>
      </button>
    </section>
  )
}
