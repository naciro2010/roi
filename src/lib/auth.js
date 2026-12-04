/* ==========================================================================
   La connexion : la même que celle du site.

   Le site et l'app partagent un seul système d'identité (Keycloak). L'app s'y
   connecte selon OAuth 2.1, comme tout client public :

     - code d'autorisation + PKCE (S256), jamais de mot de passe saisi dans l'app ;
     - la page de connexion s'ouvre chez Keycloak (dans le navigateur du
       téléphone pour l'app installée), puis revient à une adresse exacte :
       l'adresse de l'app sur le web, `roi://entrer` pour l'app installée ;
     - le jeton d'accès, court (5 min), ne vit qu'en mémoire ; le jeton de
       rafraîchissement tourne à chaque usage (un jeton rejoué révoque la session).

   Rien n'est à régler au build : le site dit lui-même si la connexion unique
   est active, et où (GET /api/sante → { oidc: { issuer, client } }). Sans elle,
   ce module ne fait rien et l'app garde son ancien fonctionnement.
   VITE_SSO_ISSUER et VITE_SSO_CLIENT permettent de forcer ces valeurs.
   ========================================================================== */
import { Capacitor } from '@capacitor/core'

const CLE_CONFIG = 'roi.oidc'
const CLE_ALLER = 'roi.oidc.aller'
const CLE_SESSION = 'roi.oidc.session'
const RETOUR_NATIF = 'roi://entrer'
const DIX_MINUTES = 10 * 60 * 1000

const lu = (cle) => { try { return JSON.parse(localStorage.getItem(cle)) } catch { return null } }
const pose = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)) } catch { /* stockage indisponible */ } }
const ote = (cle) => { try { localStorage.removeItem(cle) } catch { /* stockage indisponible */ } }

async function json(url, options) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = ctrl && setTimeout(() => ctrl.abort(), 8000)
  try {
    const r = await fetch(url, { ...options, signal: ctrl?.signal, headers: { Accept: 'application/json', ...(options?.headers || {}) } })
    return { statut: r.status, ok: r.ok, corps: await r.json().catch(() => ({})) }
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/* ---- Où se connecter ---- */
let config // undefined : pas encore demandé ; null : pas de connexion unique

/* Rend { issuer, client, points } ou null. Le site est interrogé une fois ; sa
   dernière réponse est gardée pour les ouvertures sans réseau. */
export function configSso(siteUrl) {
  if (config !== undefined) return Promise.resolve(config)
  // Une seule demande, même si plusieurs écrans la posent en même temps.
  if (!demande) demande = lisConfig(siteUrl).finally(() => { demande = null })
  return demande
}

let demande = null

async function lisConfig(siteUrl) {
  let base = import.meta.env.VITE_SSO_ISSUER
    ? { issuer: String(import.meta.env.VITE_SSO_ISSUER).replace(/\/+$/, ''), client: import.meta.env.VITE_SSO_CLIENT || 'roi-app' }
    : undefined
  const garde = lu(CLE_CONFIG)
  if (!base) {
    try {
      const r = await json(`${siteUrl}/api/sante`)
      if (r.ok) base = r.corps.oidc?.issuer ? { issuer: r.corps.oidc.issuer.replace(/\/+$/, ''), client: r.corps.oidc.client } : null
    } catch { /* hors ligne : la dernière réponse connue */ }
    if (base === undefined) base = garde ? { issuer: garde.issuer, client: garde.client } : null
  }
  if (!base) { ote(CLE_CONFIG); config = null; return config }
  // Les adresses du fournisseur, lues dans son document de découverte.
  let points = garde && garde.issuer === base.issuer ? garde.points : null
  try {
    const d = await json(`${base.issuer}/.well-known/openid-configuration`)
    if (d.ok && d.corps.issuer === base.issuer) {
      points = {
        autorisation: d.corps.authorization_endpoint, jeton: d.corps.token_endpoint,
        sortie: d.corps.end_session_endpoint, revocation: d.corps.revocation_endpoint,
      }
    }
  } catch { /* les adresses gardées suffisent */ }
  if (!points) return null // injoignable et jamais vu : on réessaiera au prochain appel
  config = { ...base, points }
  pose(CLE_CONFIG, config)
  return config
}

/* ---- L'aller ---- */
const b64url = (octets) => btoa(String.fromCharCode(...new Uint8Array(octets))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const alea = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)))

function adresseRetour() {
  return Capacitor.isNativePlatform() ? RETOUR_NATIF : new URL('.', window.location.href).href.split(/[?#]/)[0]
}

/* Envoie vers la page de connexion (ou de création d'accès) de Keycloak. */
export async function connecter(c, { email = '', creer = false } = {}) {
  const etat = alea(32)
  const verificateur = alea(48)
  const defi = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verificateur)))
  const retour = adresseRetour()
  pose(CLE_ALLER, { etat, verificateur, retour, le: Date.now() })
  const q = new URLSearchParams({
    response_type: 'code', client_id: c.client, redirect_uri: retour,
    // L'app installée garde sa session au-delà de celle du navigateur.
    scope: Capacitor.isNativePlatform() ? 'openid email profile offline_access' : 'openid email profile',
    state: etat, code_challenge: defi, code_challenge_method: 'S256', ui_locales: 'fr',
  })
  if (email) q.set('login_hint', email)
  if (creer) q.set('prompt', 'create')
  // Dans l'app installée, une adresse extérieure s'ouvre dans le navigateur du téléphone.
  window.location.assign(`${c.points.autorisation}?${q}`)
}

/* ---- Le retour ---- */
export function retourSso(search = window.location.search) {
  try {
    const q = new URLSearchParams(search)
    return q.get('state') && (q.get('code') || q.get('error')) ? q : null
  } catch {
    return null
  }
}

/* Le code d'autorisation devient une session. Rend true, ou lève une erreur lisible. */
export async function terminerConnexion(c, q) {
  const aller = lu(CLE_ALLER)
  ote(CLE_ALLER)
  if (!aller || aller.etat !== q.get('state') || Date.now() - aller.le > DIX_MINUTES) throw new Error('La connexion n’a pas abouti. Réessaie.')
  // Si la réponse nomme son émetteur (RFC 9207), ce doit être le nôtre.
  if (q.get('iss') && q.get('iss') !== c.issuer) throw new Error('La connexion n’a pas abouti. Réessaie.')
  if (q.get('error')) throw new Error('La connexion a été interrompue.')
  const r = await json(c.points.jeton, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code', code: q.get('code'), redirect_uri: aller.retour,
      client_id: c.client, code_verifier: aller.verificateur,
    }),
  }).catch(() => null)
  if (!r?.ok || !r.corps.access_token) throw new Error('La connexion n’a pas abouti. Réessaie.')
  garde(r.corps)
  return true
}

/* ---- La session ---- */
let acces = null // { jeton, fin } : en mémoire seulement

function garde(jetons) {
  acces = { jeton: jetons.access_token, fin: Date.now() + (jetons.expires_in || 60) * 1000 }
  const s = lu(CLE_SESSION) || {}
  pose(CLE_SESSION, { rafraichir: jetons.refresh_token || s.rafraichir, id: jetons.id_token || s.id })
}

export function sessionSso() {
  return !!lu(CLE_SESSION)?.rafraichir
}

export function oublierSession() {
  acces = null
  ote(CLE_SESSION)
  ote(CLE_ALLER)
}

let enCours = null

/* Un jeton d'accès valide, rafraîchi au besoin ; null sans session. Le jeton de
   rafraîchissement ne sert qu'une fois : deux onglets ne doivent pas le rejouer. */
export async function jetonAcces() {
  if (acces && acces.fin - Date.now() > 30000) return acces.jeton
  // Après un redémarrage de l'app, les adresses du fournisseur sont celles gardées à la connexion.
  const c = config || lu(CLE_CONFIG)
  if (!sessionSso() || !c?.points) return null
  if (!enCours) {
    const rafraichit = async () => {
      if (acces && acces.fin - Date.now() > 30000) return acces.jeton
      const s = lu(CLE_SESSION)
      if (!s?.rafraichir) return null
      const r = await json(c.points.jeton, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: s.rafraichir, client_id: c.client }),
      }).catch(() => null)
      if (!r) return null // pas de réseau : la session reste, on réessaiera
      if (!r.ok || !r.corps.access_token) { oublierSession(); return null } // session finie ou révoquée
      garde(r.corps)
      return acces.jeton
    }
    enCours = (navigator.locks ? navigator.locks.request('roi.oidc', rafraichit) : rafraichit()).finally(() => { enCours = null })
  }
  return enCours
}

/* ---- La sortie ----
   Sur le web, la session Keycloak se ferme aussi, puis retour à l'app. Dans
   l'app installée, le jeton de rafraîchissement est révoqué. */
export async function deconnecter() {
  const s = lu(CLE_SESSION)
  const c = config || lu(CLE_CONFIG)
  oublierSession()
  if (!s || !c?.points) return false
  if (Capacitor.isNativePlatform() || !c.points.sortie) {
    if (c.points.revocation && s.rafraichir) {
      await json(c.points.revocation, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ token: s.rafraichir, token_type_hint: 'refresh_token', client_id: c.client }),
      }).catch(() => null)
    }
    return false
  }
  const q = new URLSearchParams({ client_id: c.client, post_logout_redirect_uri: adresseRetour() })
  if (s.id) q.set('id_token_hint', s.id)
  window.location.assign(`${c.points.sortie}?${q}`)
  return true
}
