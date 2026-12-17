import { useEffect, useRef, useState } from 'react'
import { Logo } from '../components/primitives'
import { EDITION, siteUrl } from '../data/race'
import { plateforme } from '../lib/native'
import {
  OBJECTIFS, MEMBRE_DEMO, depuisUrl, entrer, entrerParJeton, entrerParInvitation, entrerParCompte, quiInvite,
  sso, adresseDuJeton, ouvrirConnexion, entrerParSso, chercherEntreprises,
} from '../lib/membre'
import { retourSso } from '../lib/auth'

/* ==========================================================================
   L'ENTRÉE — on entre dans l'app par sa préinscription sur le site, ou par
   l'invitation d'un membre. Dans les deux cas c'est la même ligne, dans la
   même base que le site : rien n'est saisi deux fois.

   Le lien de préinscription (?jeton=…) entre tout seul. Le lien d'invitation
   (?invitation=CODE) ouvre le formulaire, déjà au nom de qui invite.

   Avec la connexion unique (le site l'annonce), on s'identifie sur la même
   page que celle du site : le lien et l'invitation y mènent, l'adresse déjà
   renseignée, et l'app n'affiche plus de champ de mot de passe.
   ========================================================================== */

const DISTANCES = [['5', '5 km'], ['10', '10 km']]
const VIDE = { prenom: '', nom: '', email: '', fonction: '', entreprise: '', siren: '', objectif: 'pairs', distance: '10' }

function Champ({ id, label, erreur, ...props }) {
  return (
    <div className="champ">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={erreur ? 'true' : undefined} {...props} />
      {erreur && <p className="champ-err mt-1">{erreur}</p>}
    </div>
  )
}

/* L'entreprise : on tape un nom ou un SIREN, l'annuaire public propose. En
   choisir une pose le nom exact et garde son SIREN ; rien n'oblige à choisir. */
function ChampEntreprise({ value, siren, erreur, onSaisie, onChoix }) {
  const [liste, setListe] = useState([])
  const [actif, setActif] = useState(-1)
  const tour = useRef(0)
  const minuteur = useRef(null)
  const fermer = () => { tour.current += 1; window.clearTimeout(minuteur.current); setListe([]); setActif(-1) }
  const choisir = (e) => { fermer(); onChoix(e) }

  function saisir(e) {
    const q = e.target.value
    onSaisie(q)
    setActif(-1)
    window.clearTimeout(minuteur.current)
    const moi = ++tour.current
    if (q.trim().length < 3) return setListe([])
    // Une réponse arrivée après une frappe plus récente ne s'affiche pas.
    minuteur.current = window.setTimeout(() => chercherEntreprises(q).then((l) => { if (moi === tour.current) setListe(l) }), 300)
  }
  function clavier(e) {
    if (!liste.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActif((i) => (i + 1) % liste.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActif((i) => (i <= 0 ? liste.length - 1 : i - 1)) }
    else if (e.key === 'Enter' && actif >= 0) { e.preventDefault(); choisir(liste[actif]) }
    else if (e.key === 'Escape') { e.preventDefault(); fermer() }
  }

  return (
    <div className="champ">
      <label htmlFor="entreprise">Entreprise</label>
      <input
        id="entreprise" value={value} onChange={saisir} onKeyDown={clavier} onBlur={fermer}
        placeholder="Nom ou SIREN" autoComplete="organization" maxLength={80}
        role="combobox" aria-autocomplete="list" aria-controls="entreprise-liste" aria-expanded={liste.length > 0}
        aria-activedescendant={actif >= 0 ? `entreprise-${actif}` : undefined}
        aria-invalid={erreur ? 'true' : undefined}
      />
      {liste.length > 0 && (
        <ul id="entreprise-liste" role="listbox" aria-label="Entreprises trouvées" className="-mt-0.5 border-2 border-line bg-surface">
          {liste.map((e, i) => (
            <li
              key={e.siren} id={`entreprise-${i}`} role="option" aria-selected={i === actif}
              // mousedown : avant que le champ ne perde le focus.
              onMouseDown={(ev) => { ev.preventDefault(); choisir(e) }}
              className={`min-h-[44px] cursor-pointer px-3.5 py-2.5 ${i > 0 ? 'border-t border-line-soft' : ''} ${i === actif ? 'bg-encre text-craie' : ''}`}
            >
              <span className="block text-[.9062rem] font-semibold leading-snug">{e.nom}</span>
              <span className={`block text-[.8125rem] ${i === actif ? 'text-craie/70' : 'text-fg-muted'}`}>
                {[e.cp, e.ville].filter(Boolean).join(' ')} · SIREN {e.siren}{e.active === false ? ' · cessée' : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
      {erreur && <p className="champ-err mt-1">{erreur}</p>}
      {siren && !erreur && <p className="aide mt-1.5 text-[.8125rem]">SIREN {siren.replace(/(\d{3})(?=\d)/g, '$1 ')}. Ton dossier sera validé plus vite.</p>}
    </div>
  )
}

export default function Entree() {
  const url = depuisUrl()
  // Le retour de la page de connexion (?code=…&state=…), lu une fois.
  const [retourConnexion] = useState(() => retourSso())
  const echange = useRef(false)
  // La connexion unique : undefined tant que le site n'a pas répondu, null sans elle.
  const [unique, setUnique] = useState(undefined)
  // 'accueil' | 'lien' | 'code' | 'invitation' | 'compte'
  const [vue, setVue] = useState(retourConnexion || url.jeton ? 'lien' : url.invitation ? 'invitation' : 'accueil')
  const [code, setCode] = useState(url.invitation)
  const [parrain, setParrain] = useState(null)
  const [saisie, setSaisie] = useState(VIDE)
  const [compte, setCompte] = useState({ email: '', mdp: '' })
  const [accord, setAccord] = useState(false)
  const [champs, setChamps] = useState({})
  const [erreur, setErreur] = useState(() => (
    new URLSearchParams(window.location.search).get('session') === 'expiree' ? 'Ta session a expiré. Reconnecte-toi.' : ''
  ))
  const [cours, setCours] = useState(false)

  useEffect(() => {
    let vivant = true
    sso().then((c) => { if (vivant) setUnique(c) })
    return () => { vivant = false }
  }, [])

  // Au retour de la page de connexion : la session s'ouvre, l'app démarre sur le membre.
  useEffect(() => {
    // Le code ne sert qu'une fois : l'échange aussi, même si l'effet est rejoué.
    if (!retourConnexion || echange.current) return
    echange.current = true
    window.history.replaceState(null, '', window.location.pathname)
    entrerParSso(retourConnexion).then((r) => {
      if (r.membre) entrer(r.membre)
      else { setErreur(r.erreur); setVue('accueil') }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Le lien de préinscription entre tout seul — par la page de connexion si elle est unique.
  useEffect(() => {
    if (!url.jeton || retourConnexion || unique === undefined) return
    let vivant = true
    if (unique) {
      adresseDuJeton(url.jeton).then((a) => {
        if (!vivant) return
        if (a) ouvrirConnexion({ email: a.email, creer: !a.compte })
        else { setErreur('Ce lien n’est plus valable. Entre avec ton accès R.O.I.'); setVue('accueil') }
      })
    } else {
      entrerParJeton(url.jeton).then((r) => {
        if (!vivant) return
        if (r.membre) entrer(r.membre)
        else { setErreur(r.erreur); setVue('accueil') }
      })
    }
    return () => { vivant = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unique])

  // Le lien d'invitation dit d'abord qui invite.
  useEffect(() => {
    if (!url.invitation) return
    let vivant = true
    quiInvite(url.invitation).then((r) => {
      if (!vivant) return
      if (r.invitation) setParrain(r.invitation.parrain)
      else { setErreur(r.erreur); setVue('code') }
    })
    return () => { vivant = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function aller(v) { setErreur(''); setChamps({}); setVue(v) }
  const maj = (k) => (e) => { setSaisie((s) => ({ ...s, [k]: e.target.value })); setChamps((c) => ({ ...c, [k]: undefined })) }

  async function validerCode(e) {
    e.preventDefault()
    const c = code.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!c) { setErreur('Le code qu’on t’a donné : huit caractères.'); return }
    setCours(true)
    const r = await quiInvite(c)
    setCours(false)
    if (!r.invitation) { setErreur(r.erreur); return }
    setCode(r.invitation.code)
    setParrain(r.invitation.parrain)
    aller('invitation')
  }

  async function envoyerInvitation(e) {
    e.preventDefault()
    if (!accord) { setChamps({ consent: 'Il faut accepter pour continuer.' }); return }
    setCours(true)
    const r = await entrerParInvitation({ ...saisie, invitation: code })
    // Connexion unique : la préinscription est faite (ou existait), reste à créer ou ouvrir son accès.
    if (unique && (r.membre || r.deja)) { ouvrirConnexion({ email: saisie.email, creer: !r.compte }); return }
    setCours(false)
    if (r.membre) { entrer(r.membre); return }
    setErreur(r.erreur)
    setChamps(r.champs || {})
    if (r.compte) { setCompte((c) => ({ ...c, email: saisie.email })); setVue('compte') }
  }

  async function envoyerCompte(e) {
    e.preventDefault()
    setCours(true)
    const r = await entrerParCompte(compte.email, compte.mdp)
    setCours(false)
    if (r.membre) entrer(r.membre)
    else setErreur(r.erreur)
  }

  const retour = (
    <button type="button" onClick={() => aller('accueil')} className="mono text-[.7188rem] text-fg tap">← Retour</button>
  )

  return (
    <div className="no-scrollbar absolute inset-0 z-50 flex flex-col overflow-y-auto bg-canvas">
      {/* L'aplat terracotta du site : le logotype, ce qu'est R.O.I, en une phrase. */}
      <header className="surface-terre px-6 pb-8 pt-5">
        <div className="mx-auto flex w-full max-w-[560px] items-center justify-between">
          <Logo size={22} />
          <span className="mono text-[.6875rem]">{EDITION.label} · {EDITION.moisCourt}</span>
        </div>
        <div className="mx-auto mt-8 w-full max-w-[560px]">
          <h1 className="text-[2rem]">On court le matin. On parle business l’après-midi.</h1>
          <p className="mt-4 max-w-[40ch] text-[.9688rem] leading-[1.55]">
            Ton profil, tes rendez-vous et tes contacts au même endroit. Tu entres avec ta préinscription,
            ou sur l’invitation d’un membre.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[560px] flex-1 px-6 pb-10 pt-7">
        {erreur && <p role="alert" className="form-msg ok mb-5 font-semibold text-brand-500">{erreur}</p>}

        {vue === 'lien' && (
          <p className="text-[.9375rem]" aria-busy="true">{retourConnexion ? 'On ouvre ta session…' : 'On retrouve ta préinscription…'}</p>
        )}

        {vue === 'accueil' && (
          <div className="flex flex-col gap-3">
            <span className="titre-section">Entrer</span>
            <button onClick={() => aller('code')} className="lien-bloc tap">
              <span className="min-w-0 flex-1">
                <span className="block text-[.9688rem] font-semibold">J’ai une invitation</span>
                <span className="mt-0.5 block text-[.8438rem] text-fg-muted">Un membre t’a donné son code ou son lien.</span>
              </span>
              <span aria-hidden="true">→</span>
            </button>
            {unique ? (
              <button onClick={() => { setCours(true); ouvrirConnexion().then((r) => { if (r.erreur) { setErreur(r.erreur); setCours(false) } }) }} disabled={cours} aria-busy={cours} className="lien-bloc tap">
                <span className="min-w-0 flex-1">
                  <span className="block text-[.9688rem] font-semibold">J’ai mon accès R.O.I.</span>
                  <span className="mt-0.5 block text-[.8438rem] text-fg-muted">Le même que sur le site : une seule connexion pour les deux.</span>
                </span>
                <span aria-hidden="true">→</span>
              </button>
            ) : (
              <button onClick={() => aller('compte')} disabled={unique === undefined} className="lien-bloc tap">
                <span className="min-w-0 flex-1">
                  <span className="block text-[.9688rem] font-semibold">J’ai un compte sur le site</span>
                  <span className="mt-0.5 block text-[.8438rem] text-fg-muted">L’e-mail et le mot de passe de ton espace.</span>
                </span>
                <span aria-hidden="true">→</span>
              </button>
            )}
            <a href={siteUrl('', { utm_source: plateforme === 'web' ? 'app' : `app-${plateforme}` }) + '#preinscription'} target="_blank" rel="noopener" className="btn btn-impact mt-3 justify-between">
              <span>Réserver mon dossard sur le site</span><span aria-hidden="true">→</span>
            </a>
            <p className="text-[.8438rem] leading-[1.5] text-fg-muted">
              Une minute, sans paiement. Tu bloques ton tarif, et le site te donne le lien qui ouvre l’app sur ton profil.
              Déjà préinscrit ? Ce lien est sur ta page de confirmation.
            </p>
            <button onClick={() => entrer(MEMBRE_DEMO)} className="mt-4 self-start text-[.8125rem] text-fg-faint underline underline-offset-4 tap">
              Voir la démo, sans compte
            </button>
          </div>
        )}

        {vue === 'code' && (
          <form onSubmit={validerCode} className="flex flex-col gap-4" noValidate>
            {retour}
            <h2 className="text-[1.375rem]">Ton code d’invitation.</h2>
            <Champ
              id="code" label="Le code" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setErreur('') }}
              autoCapitalize="characters" autoComplete="off" spellCheck="false" placeholder="8 caractères" maxLength={20}
            />
            <button type="submit" disabled={cours} aria-busy={cours} className="btn btn-impact justify-between">
              <span>Continuer</span><span aria-hidden="true">→</span>
            </button>
          </form>
        )}

        {vue === 'invitation' && (
          <form onSubmit={envoyerInvitation} className="flex flex-col gap-4" noValidate>
            {retour}
            <div>
              <span className="titre-section">Sur invitation</span>
              <h2 className="mt-2 text-[1.375rem]">
                {parrain ? `${parrain.prenom} ${parrain.nom} t’invite.` : 'Tu es invité.'}
              </h2>
              <p className="aide mt-2">
                {parrain && `${parrain.fonction}, ${parrain.entreprise}. `}
                Avec son invitation, tu n’as pas d’autre justificatif à fournir. Ces informations créent ta préinscription : rien à régler aujourd’hui.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Champ id="prenom" label="Prénom" value={saisie.prenom} onChange={maj('prenom')} erreur={champs.prenom} autoComplete="given-name" />
              <Champ id="nom" label="Nom" value={saisie.nom} onChange={maj('nom')} erreur={champs.nom} autoComplete="family-name" />
            </div>
            <Champ id="email" label="E-mail professionnel" type="email" inputMode="email" value={saisie.email} onChange={maj('email')} erreur={champs.email} autoComplete="email" />
            <Champ id="fonction" label="Poste ou activité" value={saisie.fonction} onChange={maj('fonction')} erreur={champs.fonction && 'Ton poste ou ton activité.'} placeholder="Fondatrice, DG…" autoComplete="organization-title" />
            <ChampEntreprise
              value={saisie.entreprise} siren={saisie.siren} erreur={champs.entreprise && 'Ton entreprise.'}
              // Le nom retapé ne vaut plus le SIREN choisi.
              onSaisie={(v) => { setSaisie((x) => ({ ...x, entreprise: v, siren: '' })); setChamps((c) => ({ ...c, entreprise: undefined })) }}
              onChoix={(e) => { setSaisie((x) => ({ ...x, entreprise: e.nom.slice(0, 80), siren: e.siren })); setChamps((c) => ({ ...c, entreprise: undefined })) }}
            />
            <div className="champ">
              <label htmlFor="objectif">Ton objectif principal</label>
              <select id="objectif" value={saisie.objectif} onChange={maj('objectif')}>
                {Object.entries(OBJECTIFS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <fieldset className="champ">
              <legend className="lbl">Distance envisagée</legend>
              <div className="grid grid-cols-2 border-2 border-line">
                {DISTANCES.map(([v, l], i) => (
                  <label
                    key={v}
                    className={`relative flex min-h-[46px] cursor-pointer items-center justify-center text-[.875rem] font-black uppercase ${i ? 'border-l-2 border-line' : ''} ${saisie.distance === v ? 'bg-encre text-craie' : ''}`}
                    style={{ fontStretch: '125%' }}
                  >
                    <input type="radio" name="distance" value={v} checked={saisie.distance === v} onChange={maj('distance')} className="absolute inset-0 cursor-pointer opacity-0" />
                    {l}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className={`flex cursor-pointer items-start gap-3 border-2 p-3 ${champs.consent ? 'border-brand-500' : 'border-line'}`}>
              <input type="checkbox" checked={accord} onChange={(e) => { setAccord(e.target.checked); setChamps((c) => ({ ...c, consent: undefined })) }} className="mt-0.5 h-5 w-5 shrink-0 accent-[#B5412B]" />
              <span className="text-[.8438rem] leading-[1.45]">
                J’accepte que R.O.I. utilise ces informations pour traiter ma préinscription et créer mon profil dans l’app.
                Suppression sur simple demande à contact@runoninvestment.com.
              </span>
            </label>
            {champs.consent && <p className="champ-err -mt-2">{champs.consent}</p>}
            <button type="submit" disabled={cours} aria-busy={cours} className="btn btn-impact justify-between">
              <span>Entrer dans l’app</span><span aria-hidden="true">→</span>
            </button>
          </form>
        )}

        {vue === 'compte' && (
          <form onSubmit={envoyerCompte} className="flex flex-col gap-4" noValidate>
            {retour}
            <h2 className="text-[1.375rem]">Ton compte sur le site.</h2>
            <Champ id="c-email" label="E-mail" type="email" inputMode="email" autoComplete="email" value={compte.email} onChange={(e) => { setCompte((c) => ({ ...c, email: e.target.value })); setErreur('') }} />
            <Champ id="c-mdp" label="Mot de passe" type="password" autoComplete="current-password" value={compte.mdp} onChange={(e) => { setCompte((c) => ({ ...c, mdp: e.target.value })); setErreur('') }} />
            <button type="submit" disabled={cours} aria-busy={cours} className="btn btn-impact justify-between">
              <span>Entrer</span><span aria-hidden="true">→</span>
            </button>
            <p className="text-[.8438rem] leading-[1.5] text-fg-muted">
              Préinscrit sans mot de passe ? Utilise le lien de ta page de confirmation, ou finalise ton dossier sur le site pour créer ton mot de passe.
            </p>
          </form>
        )}
      </main>
    </div>
  )
}
