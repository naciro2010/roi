/* ==========================================================================
   Strava : tes sorties, relues chez Strava par le site.

   Le membre donne son accord sur la page de Strava (lecture des activités,
   rien d'autre). Le site garde ses jetons ; l'app ne reçoit que des sorties :
   le jour, la distance, la durée, et à combien elle a été courue.

   Les montres passent par là : Garmin, Apple Watch, Coros, Polar et Suunto
   envoient déjà leurs sorties à Strava. Une seule connexion, donc.

   Contrat (backend du site, StravaController.kt) :
     GET  /api/app/strava              → { strava: { disponible, connecte } }
     POST /api/app/strava/depart       → { url }   la page d'accord de Strava
     GET  /api/app/strava/sorties      → { sorties: [{ id, date, heure, km, sec, nom, avec }] }
     POST /api/app/strava/deconnexion  → { ok }
   Strava ramène ensuite à l'app avec ?strava=ok | refus | erreur.
   ========================================================================== */
import { appel, identifie } from './membre'
import { estNatif } from './native'
import { aujourdhui, plusJours } from './entrainement'

/* Sans connexion unique, le jeton d'onboarding signe l'appel. */
const lecture = (chemin, m) => appel('GET', m.jeton ? `${chemin}?jeton=${encodeURIComponent(m.jeton)}` : chemin)
const ecriture = (chemin, m, corps = {}) => appel('POST', chemin, m.jeton ? { ...corps, jeton: m.jeton } : corps)

/* La démo n'a pas de site derrière : quelques sorties d'exemple, datées de
   ces derniers jours, pour voir le plan se cocher. Rien ne part chez Strava. */
function sortiesDemo() {
  const j = aujourdhui()
  return [
    { id: 'demo-0', date: j, heure: '07:15', km: 6.3, sec: 2280, nom: 'Sortie du matin', avec: 1 },
    { id: 'demo-1', date: plusJours(j, -1), heure: '07:10', km: 7.4, sec: 2640, nom: 'Footing du matin', avec: 0 },
    { id: 'demo-2', date: plusJours(j, -3), heure: '12:30', km: 14.1, sec: 5040, nom: 'Sortie longue', avec: 3 },
    { id: 'demo-3', date: plusJours(j, -6), heure: '12:30', km: 9.2, sec: 3060, nom: 'Sortie du midi', avec: 2 },
  ]
}

/** Strava est-il proposé, et relié ? */
export async function etatStrava(membre) {
  if (!identifie(membre)) return { disponible: true, demo: true }
  const r = await lecture('/api/app/strava', membre)
  return r.ok && r.strava ? r.strava : { disponible: false }
}

/** Part chez Strava demander l'accord. Renvoie une erreur à afficher, ou rien : la page change. */
export async function connecterStrava(membre) {
  if (!identifie(membre)) return { demo: true }
  const retour = estNatif ? 'app' : window.location.origin + window.location.pathname
  const r = await ecriture('/api/app/strava/depart', membre, { retour })
  if (!r.ok || !r.url) return { erreur: r.erreur || 'Strava ne répond pas. Réessaie dans un instant.' }
  window.location.assign(r.url)
  return {}
}

/** Les courses des dix dernières semaines. `delie` : l'accord a été retiré chez Strava. */
export async function sortiesStrava(membre) {
  if (!identifie(membre)) return { sorties: sortiesDemo() }
  const r = await lecture('/api/app/strava/sorties', membre)
  if (r.ok && Array.isArray(r.sorties)) return { sorties: r.sorties }
  if (r.statut === 409) return { delie: true }
  return { erreur: r.erreur || 'Strava ne répond pas. Réessaie dans un instant.' }
}

export async function deconnecterStrava(membre) {
  if (!identifie(membre)) return { ok: true }
  const r = await ecriture('/api/app/strava/deconnexion', membre)
  return r.ok ? { ok: true } : { erreur: r.erreur || 'La déconnexion n’est pas partie. Réessaie.' }
}

/* Ce que Strava a répondu au retour (?strava=ok|refus|erreur), lu une fois
   puis retiré de l'adresse. */
export function retourStrava() {
  try {
    const q = new URLSearchParams(window.location.search)
    const issue = q.get('strava')
    if (!issue) return null
    q.delete('strava')
    const reste = q.toString()
    window.history.replaceState(null, '', window.location.pathname + (reste ? `?${reste}` : ''))
    return issue
  } catch {
    return null
  }
}
