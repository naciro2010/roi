/* ==========================================================================
   Le membre : l'app et le site partagent la même base.

   Le site (runoninvestment.com) porte le backend et la base PostgreSQL. L'app n'a
   pas la sienne : elle lit et écrit la même ligne que le site, par son API.

   On entre dans l'app de trois façons, et toutes mènent à la même ligne :
     1. par sa préinscription sur le site — le lien porte un jeton (?jeton=…) ;
     2. par l'invitation d'un membre (?invitation=CODE) — l'app préinscrit ;
     3. par son accès R.O.I., le même que sur le site.

   AVEC LA CONNEXION UNIQUE (le site l'annonce, voir lib/auth.js), il n'y a
   qu'une identité : l'accès Keycloak. Les trois entrées y mènent — le lien et
   l'invitation ne font que dire quelle adresse proposer — et l'app présente
   ensuite son jeton d'accès OAuth 2.1 (Authorization: Bearer) à chaque appel.
   Le membre gardé sur l'appareil porte alors `sso: true`, et aucun jeton.

   SANS ELLE (ancien fonctionnement), le site rend un JETON : l'app le garde
   sur l'appareil et le présente pour tout ce qu'elle lit ou écrit.

   Contrat (backend du site, AppController.kt) :
     GET   /api/onboarding?jeton=          → { onboarding }
     POST  /api/onboarding { jeton }       → { onboarding }   (introduction terminée)
     GET   /api/invitation?code=           → { invitation: { code, parrain } }
     POST  /api/preinscription { …, invitation } → { preinscription, jeton }
     GET   /api/entreprises?q=             → { entreprises: [{ siren, nom, ville, cp }] }
     POST  /api/app/connexion { email, mdp }     → { onboarding, jeton }
     GET   /api/app/invitations?jeton=     → { code, invites }
     PATCH /api/app/profil { jeton, … }    → { onboarding }
     GET   /api/app/moi (Bearer)           → { onboarding }   (connexion unique)
   ========================================================================== */
import { configSso, connecter, deconnecter, jetonAcces, oublierSession, terminerConnexion } from './auth'

/* L'adresse du site : VITE_SITE_URL au build pour une recette ou un domaine
   provisoire, runoninvestment.com sinon. */
const SOUS_LE_SITE = typeof window !== 'undefined' && window.location.pathname.startsWith('/app/')
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL
  // Servie sous /app/, l'app est sur le domaine du site : l'API est à la même origine.
  || (SOUS_LE_SITE ? window.location.origin : 'https://www.runoninvestment.com')
).replace(/\/+$/, '')

const CLE = 'roi1.membre'

/* Ce que le membre vient chercher, tel que le site le nomme. */
export const OBJECTIFS = {
  recruter: 'Recruter',
  financer: 'Lever des fonds',
  vendre: 'Trouver des clients',
  associer: 'S’associer',
  pairs: 'Échanger entre pairs',
}

/* ---- L'appareil ---- */
export function membreStocke() {
  try {
    const m = JSON.parse(localStorage.getItem(CLE))
    return m && m.reference ? m : null
  } catch {
    return null
  }
}

/* Entrer : on efface ce que l'appareil gardait (une démo, un autre membre),
   on pose le membre, et l'app redémarre sur lui. */
export function entrer(membre) {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('roi1.') || k === 'roi2_onboarded')
      .forEach((k) => localStorage.removeItem(k))
    localStorage.setItem(CLE, JSON.stringify(membre))
    // L'introduction ne se rejoue pas pour qui l'a déjà terminée.
    if (membre.onboarde) localStorage.setItem('roi2_onboarded', '1')
  } catch { /* stockage indisponible */ }
  window.location.replace(window.location.pathname)
}

/* Mettre à jour le membre gardé, sans redémarrer. */
export function garder(membre) {
  try { localStorage.setItem(CLE, JSON.stringify(membre)) } catch { /* stockage indisponible */ }
}

/* Quitter : l'appareil oublie le membre. Rien n'est supprimé sur le site.
   Avec la connexion unique, la session se ferme aussi chez Keycloak. */
export async function quitter(suite = '') {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith('roi1.') || k === 'roi2_onboarded')
      .forEach((k) => localStorage.removeItem(k))
  } catch { /* stockage indisponible */ }
  // La sortie chez Keycloak ramène elle-même à l'app.
  if (!suite && await deconnecter().catch(() => false)) return
  oublierSession()
  window.location.replace(window.location.pathname + suite)
}

/* Le membre est-il identifié auprès du site (et non la démo) ? */
export const identifie = (m) => !!(m && !m.demo && (m.jeton || m.sso))

/* La connexion unique, telle que le site l'annonce : { issuer, client, points } ou null. */
export const sso = () => configSso(SITE_URL)

/* La démo : un membre fictif, sans site derrière. Rien n'est enregistré. */
export const MEMBRE_DEMO = { demo: true, reference: 'DÉMO', prenom: 'Thomas', nom: 'Lefèvre', onboarde: false }

/* ---- Ce que porte l'adresse à l'ouverture ---- */
export function depuisUrl(search = window.location.search) {
  try {
    const q = new URLSearchParams(search)
    return {
      jeton: (q.get('jeton') || '').trim(),
      invitation: (q.get('invitation') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20),
    }
  } catch {
    return { jeton: '', invitation: '' }
  }
}

/* L'adresse publique de l'app sur le web. Dans l'app installée, l'origine est
   locale (capacitor://localhost, https://localhost) : elle ne peut pas servir
   à écrire un lien à envoyer. On prend alors VITE_APP_URL, ou l'adresse connue. */
const ORIGINE_LOCALE = /^(capacitor|ionic|file):|\/\/localhost(:\d+)?$/
export const APP_URL = (
  import.meta.env.VITE_APP_URL
  || (ORIGINE_LOCALE.test(window.location.origin) ? 'https://www.runoninvestment.com/app' : new URL('.', window.location.href).href)
).replace(/\/+$/, '')

/* Le schéma de l'app installée : roi://entrer?jeton=… ou roi://entrer?invitation=… */
export const SCHEMA = 'roi'

/* Le lien qu'un membre envoie pour inviter : il ouvre l'app sur son code. */
export function lienInvitation(code) {
  return `${APP_URL}/?invitation=${encodeURIComponent(code || '')}`
}

/* Le lien qui ouvre l'app installée sur le membre courant, depuis le web. */
export function lienAppInstallee(membre) {
  return membre?.jeton ? `${SCHEMA}://entrer?jeton=${encodeURIComponent(membre.jeton)}` : `${SCHEMA}://entrer`
}

/* Un lien reçu par l'app installée (roi://entrer?…, ou un lien https de l'app) :
   on en garde les paramètres d'entrée. Renvoie '' si le lien n'en porte pas. */
export function parametresDuLien(url) {
  try {
    const q = new URL(url).searchParams
    const garde = new URLSearchParams()
    // code, state, iss, error : le retour de la connexion (roi://entrer?code=…&state=…).
    for (const cle of ['jeton', 'invitation', 'dossier', 'email', 'code', 'state', 'iss', 'error']) {
      if (q.get(cle)) garde.set(cle, q.get(cle))
    }
    return garde.toString()
  } catch {
    return ''
  }
}

/* L'annuaire public des entreprises, par le site : un nom ou un SIREN, cinq
   propositions { siren, nom, ville, cp }. Une aide à la saisie : sans réponse,
   la liste est vide et le champ se remplit à la main. */
export async function chercherEntreprises(q) {
  if ((q || '').trim().length < 3) return []
  try {
    const r = await fetch(`${SITE_URL}/api/entreprises?q=${encodeURIComponent(q.trim())}`, { headers: { Accept: 'application/json' } })
    if (!r.ok || !(r.headers.get('content-type') || '').includes('application/json')) return []
    return (await r.json()).entreprises || []
  } catch {
    return []
  }
}

/* ---- Le site ----
   Avec une session de connexion unique, chaque appel porte le jeton d'accès. */
export async function appel(methode, chemin, corps) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = ctrl && setTimeout(() => ctrl.abort(), 8000)
  try {
    const entetes = corps ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' }
    const acces = await jetonAcces()
    if (acces) entetes.Authorization = `Bearer ${acces}`
    const r = await fetch(`${SITE_URL}${chemin}`, {
      method: methode,
      signal: ctrl?.signal,
      headers: entetes,
      body: corps ? JSON.stringify(corps) : undefined,
    })
    if (!(r.headers.get('content-type') || '').includes('application/json')) return { injoignable: true }
    // La session est finie (expirée, révoquée) : retour à l'entrée, qui le dit.
    if (r.status === 401 && membreStocke()?.sso) { quitter('?session=expiree'); return { injoignable: true } }
    return { statut: r.status, ok: r.ok, ...(await r.json()) }
  } catch {
    return { injoignable: true }
  } finally {
    if (timer) clearTimeout(timer)
  }
}

const INJOIGNABLE = 'Le site ne répond pas. Vérifie ta connexion et réessaie.'

function membreDepuis(onboarding, jeton) {
  return { ...onboarding, ...(jeton ? { jeton } : { sso: true }), demo: false, entre: new Date().toISOString() }
}

/* 1. Par le lien de sa préinscription. */
export async function entrerParJeton(jeton) {
  const r = await appel('GET', `/api/onboarding?jeton=${encodeURIComponent(jeton)}`)
  if (r.injoignable) return { erreur: INJOIGNABLE }
  if (!r.ok || !r.onboarding) return { erreur: 'Ce lien n’est plus valable. Entre avec ton compte, ou demande un nouveau lien.' }
  return { membre: membreDepuis(r.onboarding, jeton) }
}

/* Avec la connexion unique : le lien de préinscription dit seulement quelle adresse proposer. */
export async function adresseDuJeton(jeton) {
  const r = await appel('GET', `/api/onboarding?jeton=${encodeURIComponent(jeton)}`)
  return r.ok && r.onboarding ? { email: r.onboarding.email, compte: !!r.onboarding.compte } : null
}

/* Vers la page de connexion (ou de création d'accès) : la même que celle du site. */
export async function ouvrirConnexion(options) {
  const c = await sso()
  if (!c) return { erreur: INJOIGNABLE }
  await connecter(c, options)
  return {}
}

/* Au retour de la page de connexion : la session s'ouvre, le site rend le membre. */
export async function entrerParSso(retour) {
  const c = await sso()
  if (!c) return { erreur: INJOIGNABLE }
  try { await terminerConnexion(c, retour) } catch (e) { return { erreur: e.message } }
  const r = await appel('GET', '/api/app/moi')
  if (r.ok && r.onboarding) return { membre: { ...r.onboarding, sso: true, demo: false, entre: new Date().toISOString() } }
  oublierSession()
  if (r.injoignable) return { erreur: INJOIGNABLE }
  if (r.statut === 404) return { erreur: 'Aucune préinscription à cette adresse. Réserve ton dossard sur le site, ou entre avec l’invitation d’un membre.' }
  return { erreur: r.erreur || 'La connexion n’a pas abouti. Réessaie.' }
}

/* 2. Par l'invitation d'un membre : qui invite, puis la préinscription. */
export async function quiInvite(code) {
  const r = await appel('GET', `/api/invitation?code=${encodeURIComponent(code)}`)
  if (r.injoignable) return { erreur: INJOIGNABLE }
  if (!r.ok || !r.invitation) return { erreur: 'Ce code d’invitation n’existe pas.' }
  return { invitation: r.invitation }
}

export async function entrerParInvitation(saisie) {
  const r = await appel('POST', '/api/preinscription', { ...saisie, consent: true, source: 'invitation' })
  if (r.injoignable) return { erreur: INJOIGNABLE }
  if (r.statut === 409) {
    return {
      erreur: r.compte
        ? 'Un compte existe déjà avec cette adresse : entre avec ton mot de passe.'
        : 'Cette adresse est déjà préinscrite : utilise le lien de ta page de confirmation.',
      champs: r.champs,
      compte: !!r.compte,
      deja: true,
    }
  }
  if (!r.ok || !r.preinscription) return { erreur: r.champs?.invitation || r.erreur || INJOIGNABLE, champs: r.champs }
  return { membre: membreDepuis(r.preinscription, r.jeton) }
}

/* 3. Par son compte sur le site. */
export async function entrerParCompte(email, mdp) {
  const r = await appel('POST', '/api/app/connexion', { email, mdp })
  if (r.injoignable) return { erreur: INJOIGNABLE }
  if (!r.ok || !r.onboarding) return { erreur: r.erreur || 'Adresse ou mot de passe inconnu.' }
  return { membre: membreDepuis(r.onboarding, r.jeton) }
}

/* ---- Une fois dedans ---- */

/* L'introduction est terminée : le site note la date, une seule fois. */
export function introductionTerminee(membre) {
  if (!identifie(membre)) return
  appel('POST', '/api/onboarding', { jeton: membre.jeton }).then((r) => {
    if (r.onboarding) garder(membreDepuis(r.onboarding, membre.jeton))
  })
}

/* Celles et ceux que le membre a invités. */
export async function mesInvitations(membre) {
  if (!identifie(membre)) return { invites: null }
  const r = await appel('GET', '/api/app/invitations' + (membre.jeton ? `?jeton=${encodeURIComponent(membre.jeton)}` : ''))
  return r.ok ? { code: r.code, invites: r.invites || [] } : { invites: null }
}

/* Le profil modifié dans l'app s'écrit dans la ligne du site. */
export async function ecrireProfil(membre, champs) {
  if (!identifie(membre)) return { ok: true, local: true }
  const r = await appel('PATCH', '/api/app/profil', { jeton: membre.jeton, ...champs })
  if (!r.ok || !r.onboarding) return { ok: false }
  garder(membreDepuis(r.onboarding, membre.jeton))
  return { ok: true }
}
