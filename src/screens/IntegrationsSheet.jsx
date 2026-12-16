import { useState } from 'react'
import { useApp } from '../AppContext'
import Sheet from '../components/Sheet'
import ServiceLogo from '../components/ServiceLogo'
import { STRAVA, MONTRES } from '../data/integrations'
import { jourEtDate, kmTexte, allure } from '../lib/entrainement'

/* ==========================================================================
   STRAVA ET TA MONTRE — une seule connexion.
   Strava relié, tes courses reviennent seules et cochent les séances de ton
   plan. La montre n'a rien à relier ici : elle envoie déjà ses sorties à
   Strava.
   ========================================================================== */
export default function IntegrationsSheet({ onClose }) {
  const { strava, stravaDispo, relierStrava, delierStrava, synchroStrava, planEntrainement, openEntrainement } = useApp()
  const [attente, setAttente] = useState(false)
  const sorties = strava.sorties.slice(0, 5)

  async function agir(action) {
    setAttente(true)
    await action()
    setAttente(false)
  }

  return (
    <Sheet title="Strava et ta montre" onClose={onClose}>
      <p className="text-[.9375rem] leading-[1.6]">
        Relie Strava : tes courses arrivent seules, et les séances de ton plan se cochent d’elles-mêmes. R.O.I ne lit que tes courses. Rien n’est publié à ta place.
      </p>

      {/* ---- Strava ---- */}
      <div className="mt-5 border-2 border-line bg-surface p-[18px]">
        <div className="flex items-center gap-3.5">
          <ServiceLogo service={STRAVA} />
          <div className="min-w-0 flex-1">
            <p className="text-[.9375rem] font-semibold">Strava</p>
            <p className="mt-0.5 text-[.8438rem] text-fg-muted">
              {strava.connecte ? 'Relié' : stravaDispo ? 'Pas encore relié' : 'Bientôt disponible'}
            </p>
          </div>
          {strava.connecte && <span className="tag on">Relié</span>}
        </div>
        {strava.connecte ? (
          <div className="mt-4 flex flex-col gap-2.5">
            <button onClick={() => agir(() => synchroStrava())} disabled={attente} className="btn btn-encre w-full">
              Relire mes sorties
            </button>
            <button onClick={() => agir(delierStrava)} disabled={attente} className="btn btn-ghost w-full">
              Déconnecter
            </button>
          </div>
        ) : stravaDispo ? (
          <button onClick={() => agir(relierStrava)} disabled={attente} className="btn btn-impact mt-4 w-full">
            Se connecter avec Strava
          </button>
        ) : (
          <p className="aide mt-3 text-[.8438rem]">La connexion à Strava ouvre bientôt. En attendant, coche tes séances à la main.</p>
        )}
      </div>

      {/* ---- Ce qui est arrivé ---- */}
      {strava.connecte && (
        <>
          <h3 className="titre-section mb-1 mt-6">Tes dernières courses</h3>
          {sorties.length ? (
            <ul>
              {sorties.map((o) => (
                <li key={o.id} className="flex items-baseline justify-between gap-3 border-b border-line-soft py-3">
                  <span className="min-w-0">
                    <span className="block text-[.9062rem] font-semibold">{jourEtDate(o.date)}</span>
                    <span className="mt-0.5 block text-[.8438rem] text-fg-muted">
                      {o.avec > 0 ? `Avec ${o.avec} autre${o.avec > 1 ? 's' : ''}` : 'En solo'}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-[.875rem] tabular-nums">
                    {kmTexte(o.km)} km · {allure(o.sec / o.km)} /km
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="aide text-[.875rem]">Aucune course ces dernières semaines. La prochaine arrivera seule.</p>
          )}
          {!planEntrainement && (
            <button onClick={() => { onClose(); openEntrainement() }} className="mt-3 min-h-[44px] text-left text-[.8438rem] font-semibold text-brand-500 tap">
              Lancer mon plan d’entraînement
            </button>
          )}
          <p className="mt-4 text-[.75rem] text-fg-faint">Fourni par Strava</p>
        </>
      )}

      {/* ---- La montre ---- */}
      <h3 className="titre-section mb-1 mt-6">Ta montre</h3>
      <p className="text-[.9062rem] leading-[1.6]">
        Rien à relier ici. {MONTRES.slice(0, -1).join(', ')} et {MONTRES[MONTRES.length - 1]} envoient déjà leurs sorties à Strava : active l’envoi vers Strava dans l’app de ta montre, et elles arrivent jusqu’ici.
      </p>

      <p className="aide mt-6 text-[.8438rem]">
        Tu déconnectes quand tu veux : R.O.I retire alors son accès chez Strava et oublie tes sorties.
      </p>
    </Sheet>
  )
}
