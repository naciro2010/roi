import { CONTACTS } from '../data/race'
import { SITE_URL } from './membre'

/* Suppression du compte et signalements — les deux exigés par les stores
   (Apple 5.1.1(v) et 1.2, Google Play). Le site porte les données : l'app lui
   envoie la demande sous le jeton du membre, puis efface ce qu'elle garde sur
   l'appareil.

   Contrat (backend du site, AppController.kt) :
     POST /api/app/suppression  { jeton }                        → 200 { ok: true }
     POST /api/app/signalement  { jeton?, name, motif, detail }  → 200 { ok: true } */

async function poster(chemin, corps) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = ctrl && setTimeout(() => ctrl.abort(), 8000)
  try {
    const r = await fetch(`${SITE_URL}${chemin}`, {
      method: 'POST',
      signal: ctrl?.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(corps),
    })
    const j = await r.json().catch(() => ({}))
    return { ok: r.ok && j.ok !== false, status: r.status, erreur: j.erreur }
  } catch {
    return { ok: false, status: 0 }
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/* La démo n'a que des données locales : on les efface. Un vrai membre demande
   d'abord la suppression au site — et l'appareil n'est vidé que si elle est
   faite, pour ne jamais laisser croire qu'un compte est supprimé alors qu'il
   ne l'est pas. Un dossier déjà supprimé (404) compte comme fait. */
export async function supprimerCompte(membre) {
  if (!membre || membre.demo || !membre.jeton) return { ok: true }
  const r = await poster('/api/app/suppression', { jeton: membre.jeton })
  if (r.ok || r.status === 404) return { ok: true }
  return {
    ok: false,
    erreur: `La suppression n’a pas pu être confirmée. Réessaie, ou écris à ${CONTACTS.contact} en indiquant ${membre.reference}.`,
  }
}

export function envoyerSignalement(s, membre) {
  return poster('/api/app/signalement', {
    jeton: membre && !membre.demo ? membre.jeton : undefined,
    name: s.name, motif: s.motif, detail: s.detail,
  })
}
