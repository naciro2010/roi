import { useEffect, useState } from 'react'
import { useApp } from '../AppContext'
import Icon from '../components/Icon'
import { Avatar } from '../components/Avatar'
import { ProgressBar } from '../components/primitives'
import { useSheetDrag } from '../lib/useSheetDrag'
import { REFERRAL, INVITE_PERKS } from '../data/invites'
import { lienInvitation, mesInvitations } from '../lib/membre'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validEmail(v) {
  return EMAIL_RE.test(v.trim())
}

/* La cooptation — l'une des trois voies d'accès au dossard (Kbis, avis
   SIRENE, cooptation d'un participant déjà inscrit). « Un seul critère :
   exercer. » Deux membres qui te cooptent ouvrent le Cercle. */
export default function InviteSheet({ onClose }) {
  const {
    plan, invites: invitesDemo, sendInvite, referralJoined: rejointsDemo,
    teammates, inviteTeammate, openPlans, showToast, membre, estDemo,
  } = useApp()

  /* Le vrai membre : son code vient de la base du site, et la liste est celle
     des personnes entrées avec ce code. La démo garde ses exemples. */
  const lien = estDemo ? REFERRAL.url : lienInvitation(membre.invitation)
  const [vraies, setVraies] = useState(null)
  useEffect(() => {
    if (estDemo) return
    let vivant = true
    mesInvitations(membre).then((r) => { if (vivant && r.invites) setVraies(r.invites) })
    return () => { vivant = false }
  }, [estDemo, membre])
  const invites = estDemo
    ? invitesDemo
    : (vraies || []).map((i, n) => ({
      id: `i-${n}`, name: `${i.prenom} ${i.nom}`, status: 'joined',
      context: [i.fonction, i.entreprise].filter(Boolean).join(', '),
      date: new Date(i.le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }),
    }))
  const referralJoined = estDemo ? rejointsDemo : invites.length
  const drag = useSheetDrag(onClose)
  const [view, setView] = useState('email')
  const [email, setEmail] = useState('')
  const [teamEmail, setTeamEmail] = useState('')

  const isCercle = plan === 'cercle'

  function copyLink() {
    try { navigator.clipboard?.writeText(lien) } catch { /* presse-papier indisponible */ }
    showToast('Lien d’invitation copié')
  }
  function shareLink() {
    if (navigator.share) {
      navigator.share({ title: 'Je t’invite à R.O.I.', text: 'On court le matin, on parle business l’après-midi. Avec mon invitation, tu n’as pas d’autre justificatif à fournir.', url: lien }).catch(() => {})
    } else {
      copyLink()
    }
  }
  function submitInvite(e) {
    e.preventDefault()
    if (!validEmail(email)) { showToast('E-mail invalide'); return }
    if (estDemo) { sendInvite(email.trim()); setEmail(''); return }
    // L'app n'envoie pas d'e-mail : elle ouvre le tien, avec le lien déjà écrit.
    const objet = encodeURIComponent('Je t’invite à R.O.I.')
    const corps = encodeURIComponent(`On court le matin, on parle business l’après-midi : Édition 01, Paris La Défense, septembre 2027.\n\nAvec mon invitation, tu n’as pas d’autre justificatif à fournir. Ouvre ce lien pour entrer :\n${lien}`)
    window.location.href = `mailto:${email.trim()}?subject=${objet}&body=${corps}`
    setEmail('')
  }
  function submitTeammate(e) {
    e.preventDefault()
    if (!validEmail(teamEmail)) { showToast('E-mail invalide'); return }
    inviteTeammate(teamEmail.trim())
    setTeamEmail('')
  }

  const tabs = [
    { id: 'email', label: 'Par e-mail' },
    { id: 'lien', label: 'Par lien' },
    { id: 'equipe', label: 'Mon équipe' },
  ]

  /* Vers le Cercle : le bloc encre, un chiffre, une ligne qui se remplit. */
  const progression = (
    <section className="surface-hero rounded-2xl p-4">
      <span className="titre-section">Tes invitations</span>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="display text-[2.5rem] leading-[.85] text-craie tabular-nums">{referralJoined}<span className="text-[1.25rem] t-beton">/{REFERRAL.goal}</span></div>
        <div className="max-w-[24ch] text-right text-[.8125rem] leading-snug t-muted">{REFERRAL.reward}</div>
      </div>
      <div className="mt-3"><ProgressBar value={referralJoined} total={REFERRAL.goal} className="bg-craie/15" barClassName="bg-brand-500" /></div>
    </section>
  )

  const cooptations = invites.length > 0 && (
    <section>
      <h3 className="titre-section">{invites.length} personne{invites.length > 1 ? 's' : ''} invitée{invites.length > 1 ? 's' : ''}</h3>
      <div className="mt-2 border-b border-line">
        {invites.map((inv) => {
          const joined = inv.status === 'joined'
          return (
            <div key={inv.id} className="rangee">
              <Avatar name={inv.name || inv.email} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[.9062rem] font-medium text-fg">{inv.name || inv.email}</div>
                <div className="mt-0.5 truncate text-[.8125rem] text-fg-muted">{inv.context} · {inv.date}</div>
              </div>
              <span className={`tag shrink-0 ${joined ? 'on' : ''}`}>{joined ? 'Entré' : 'Envoyée'}</span>
            </div>
          )
        })}
      </div>
    </section>
  )

  return (
    <div className="absolute inset-0 z-40">
      <div className="absolute inset-0 animate-fadeIn bg-voile" onClick={onClose} />
      <div style={drag.style} className="animate-sheetIn absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-3xl bg-canvas">
        <div className="relative shrink-0 border-b border-fg px-5 pb-4 pt-3">
          <div {...drag.handleProps} className="mx-auto mb-3 h-1 w-10 rounded-full bg-line-strong" aria-hidden="true" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="titre-section">Inviter quelqu’un</span>
              <h2 className="mt-2 text-[1.375rem] text-fg">Parraine quelqu’un que tu connais.</h2>
            </div>
            <button onClick={onClose} className="ico shrink-0 tap" aria-label="Fermer">
              <Icon name="x" className="h-4 w-4" />
            </button>
          </div>
          <p className="aide mt-2">
            Parraine quelqu’un qui a une activité professionnelle. Avec ton invitation, il n’a pas d’autre justificatif
            à fournir, et il entre dans l’app avec son profil.
          </p>
          <div className="mt-3 flex divide-x divide-line border border-line">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setView(t.id)}
                aria-current={view === t.id ? 'page' : undefined}
                className={`flex-1 py-3 font-mono text-[.6875rem] font-bold uppercase tracking-mono transition tap ${view === t.id ? 'bg-fg text-canvas' : 'text-fg-muted'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {view === 'email' && (
            <div className="space-y-5">
              {progression}

              {/* Coopter par e-mail */}
              <form onSubmit={submitInvite} className="border border-line p-4">
                <div className="champ">
                  <label htmlFor="coopte-mail">Son adresse e-mail</label>
                  <input id="coopte-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="prenom@entreprise.com" autoComplete="email" inputMode="email" />
                </div>
                <p className="mt-2 text-[.8125rem] leading-snug text-fg-muted">Ton application de mail s’ouvre avec ton lien d’invitation. La personne entre dans l’app en une minute.</p>
                <button type="submit" className="btn btn-impact btn-sm mt-3 w-full justify-between"><span>Écrire l’invitation</span><span className="arr">→</span></button>
              </form>

              {/* Ce que ça ouvre : trois cellules du cadre */}
              <section className="cadre grid-cols-3">
                {INVITE_PERKS.map((p, i) => (
                  <div key={p.title} className="p-3">
                    <span className="font-mono text-[.625rem] font-bold tracking-label text-brand-500">0{i + 1}</span>
                    <div className="mt-1.5 text-[.8125rem] font-medium leading-snug text-fg">{p.title}</div>
                    <div className="mt-1 text-[.7812rem] leading-snug text-fg-muted">{p.text}</div>
                  </div>
                ))}
              </section>

              {cooptations}
            </div>
          )}

          {view === 'lien' && (
            <div className="space-y-5">
              {progression}

              {/* Lien & partage */}
              <section className="border border-line p-4">
                <div className="champ">
                  <span className="lbl">Ton lien d’invitation{!estDemo && membre.invitation ? ` · code ${membre.invitation}` : ''}</span>
                  <div className="input-ligne truncate font-mono text-[.75rem] text-fg" style={{ padding: '9px 12px' }}>{lien}</div>
                </div>
                <p className="mt-2 text-[.8125rem] leading-snug text-fg-muted">Envoie-le comme tu veux. Qui l’ouvre entre dans l’app à ton invitation ; son dossier se complète ensuite sur le site.</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button onClick={copyLink} className="btn btn-ghost btn-sm justify-center"><Icon name="copy" className="h-4 w-4" /><span>Copier</span></button>
                  <button onClick={shareLink} className="btn btn-impact btn-sm justify-center"><Icon name="share" className="h-4 w-4" /><span>Partager</span></button>
                </div>
              </section>

              {cooptations}
            </div>
          )}

          {view === 'equipe' && (
            <div className="space-y-5">
              {!isCercle ? (
                <section className="surface-hero rounded-2xl p-5">
                  <span className="titre-section">Le palier Cercle</span>
                  <h3 className="mt-3 text-[1.25rem]">Les dossards<br /><span className="creuse">de ton équipe.</span></h3>
                  <p className="mt-2 max-w-[36ch] text-[.8125rem] leading-relaxed t-muted">
                    Le Cercle comprend des dossards invités pour ton équipe ou tes associés. 40 places, sur cooptation.
                  </p>
                  <button onClick={() => { onClose(); openPlans() }} className="btn btn-impact mt-4 w-full justify-between">
                    <span>Demander une place</span><span className="arr">→</span>
                  </button>
                </section>
              ) : (
                <>
                  <form onSubmit={submitTeammate} className="border border-line p-4">
                    <div className="champ">
                      <label htmlFor="equipe-mail">L’e-mail de ton collègue</label>
                      <input id="equipe-mail" type="email" value={teamEmail} onChange={(e) => setTeamEmail(e.target.value)} placeholder="collegue@entreprise.com" autoComplete="email" inputMode="email" />
                    </div>
                    <p className="mt-2 text-[.75rem] text-fg-muted">Des dossards invités pour ton équipe, avec tout le Premium.</p>
                    <button type="submit" className="btn btn-impact btn-sm mt-3 w-full justify-between"><span>Envoyer l’invitation</span><span className="arr">→</span></button>
                  </form>

                  <section>
                    <h3 className="titre-section">Ton équipe · {teammates.length} personne{teammates.length > 1 ? 's' : ''}</h3>
                    <div className="mt-2 border-b border-line">
                      {teammates.map((t) => (
                        <div key={t.id} className="rangee">
                          <Avatar name={t.name || t.email} size="sm" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-fg">{t.name || t.email}</div>
                            <div className="truncate text-[.75rem] text-fg-faint">{t.email}</div>
                          </div>
                          <span className={`tag shrink-0 ${t.status === 'active' ? 'on' : ''}`}>
                            {t.role || (t.status === 'active' ? 'Membre' : 'Dossard invité')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
