import { useState } from 'react'
import { useApp } from '../AppContext'
import Icon from '../components/Icon'
import { SectionTitle, PlanBadge, Tuile } from '../components/primitives'
import { CURRENT_USER } from '../data/user'
import { SERVICES } from '../data/integrations'
import { EDITION, numeroDossard, distanceById } from '../data/race'
import { dateLongue } from '../data/plans'
import { initials } from '../lib/avatar'
import { lienAppInstallee } from '../lib/membre'

/* Sur un téléphone, dans le navigateur : on peut avoir l'app installée. */
const MOBILE_WEB = /Android|iPhone|iPad|iPod/i.test(typeof navigator !== 'undefined' ? navigator.userAgent : '')

/* Une ligne de réglage : une icône, un libellé, une indication à droite, un
   chevron. Une ligne = un libellé — les descriptions longues de l'ancienne
   app ont disparu. */
function LigneReglage({ icon, label, hint, onClick }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3.5 border-b border-line-soft px-0.5 py-[15px] text-left tap">
      <Icon name={icon} className="h-[19px] w-[19px] shrink-0 text-fg-muted" />
      <span className="min-w-0 flex-1 text-[.9375rem] font-medium">{label}</span>
      {hint && <span className="shrink-0 text-[.8438rem] text-fg-faint">{hint}</span>}
      <Icon name="chevronRight" className="h-[17px] w-[17px] shrink-0 text-fg-faint" />
    </button>
  )
}

export default function Profil() {
  const {
    showToast, openEditProfile, replayOnboarding, openIntegrations, integrations,
    profile, resetDemo, plan, planMeta, openPlans, openInvite, referralJoined,
    meetings, openAgenda, eco, toggleEco, openRace, openPipeline, openRoiInfo, pipeline,
    etatAbo, simulerExpiration, openNews, openLegal, openSuppression, bloques, debloquer, estNatif,
    membre, estDemo, quitter, planEntrainement, openEntrainement,
  } = useApp()
  const u = CURRENT_USER
  const [plus, setPlus] = useState(false)
  const preinscrit = u.dossard.statut === 'preinscrit'
  const connectes = SERVICES.filter((s) => integrations[s.id]).length

  return (
    <div className="animate-screenIn no-scrollbar h-full overflow-y-auto px-5 pb-7 pt-2">
      {/* ---- Qui tu es ici. Le dossard recto/verso a quitté l'app. ---- */}
      <div className="flex items-center gap-4">
        <span className="grid h-[66px] w-[66px] shrink-0 place-items-center rounded-full bg-encre text-[1.375rem] font-medium uppercase text-craie">
          {initials(u.name)}
        </span>
        <div className="min-w-0">
          <h1 className="text-[1.5rem]">{u.name}</h1>
          <p className="mt-[3px] flex flex-wrap items-center gap-2 text-[.875rem] text-fg-muted">
            {profile.title}
            <PlanBadge plan={plan} />
          </p>
          <p className="mt-px text-[.8438rem] text-fg-faint">{u.location} · {EDITION.label}</p>
          <p className="mt-1.5 text-[.8438rem] text-fg-muted">
            {preinscrit ? 'Préinscription n° ' : 'Dossard n° '}<b className="font-semibold tabular-nums text-fg">{numeroDossard(u.dossard.numero)}</b>
            {' '}· {distanceById(u.dossard.distance).label}
          </p>
        </div>
      </div>

      {/* ---- Trois chiffres ---- */}
      <div className="mt-5 grid grid-cols-3 gap-2.5">
        <Tuile value={u.roi.connections} label="personnes rencontrées" size={28} />
        <Tuile value={u.stats.km} label="km courus à plusieurs" size={28} />
        <Tuile value={u.roi.meetings} label="présentations faites" size={28} />
      </div>

      {/* ---- Ce que tu as déjà couru : le laissez-passer ---- */}
      {/* Avant la première édition : comment tu es entré. Après : tes courses. */}
      {u.editions.length === 0 ? (
        <section className="mt-[26px]">
          <SectionTitle>Ton entrée</SectionTitle>
          <div className="border-2 border-line p-[18px]">
            <p className="text-[.9688rem] font-semibold">{u.joined}</p>
            <p className="mt-2 text-[.8438rem] leading-snug text-fg-muted">
              {EDITION.label}, {EDITION.lieu}, {EDITION.mois.toLowerCase()}. Tes courses s’afficheront ici après la ligne d’arrivée.
              {membre?.reference && !estDemo ? ` Référence ${membre.reference}.` : ''}
            </p>
          </div>
        </section>
      ) : (
      <section className="mt-[26px]">
        <SectionTitle>Tes courses</SectionTitle>
        <div className="flex flex-col gap-2.5">
          {u.editions.map((e) => (
            <div key={e.edition} className="rounded-xl border border-line bg-surface p-[18px]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[.9688rem] font-semibold">Édition {e.edition} · {e.nom}</span>
                <span className="text-[.8125rem] text-fg-faint">{dateLongue(e.date)}</span>
              </div>
              <div className="mt-3.5 flex gap-[22px]">
                {[
                  { v: numeroDossard(e.numero), l: 'dossard' },
                  { v: distanceById(e.distance).label, l: 'distance' },
                  { v: e.chrono, l: 'chrono' },
                  { v: `${e.classement}ᵉ`, l: `sur ${e.finishers}` },
                ].map((c) => (
                  <span key={c.l} className="min-w-0">
                    <span className="block text-[1.1875rem] font-medium tabular-nums">{c.v}</span>
                    <span className="block text-[.75rem] text-fg-faint">{c.l}</span>
                  </span>
                ))}
              </div>
              <p className="mt-3.5 border-t border-line-soft pt-3 text-[.8438rem] leading-snug text-fg-muted">{e.note}</p>
            </div>
          ))}
        </div>
      </section>
      )}

      {/* ---- Ce que tu cherches : la seule chose que les autres lisent ---- */}
      <section className="mt-[26px]">
        <SectionTitle>Ce que tu cherches</SectionTitle>
        <div className="rounded-xl border border-line bg-surface p-[18px]">
          {profile.bio && <p className="text-[.9062rem] leading-[1.65] text-fg-soft">{profile.bio}</p>}

          <div className="mt-4 flex flex-col gap-2">
            {profile.needs.map((n) => (
              <div key={n} className="flex items-start gap-2.5 text-[.9062rem] leading-[1.4]">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                {n}
              </div>
            ))}
          </div>

          <p className="mt-[18px] text-[.8125rem] font-semibold text-fg-faint">J’apporte</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[...profile.offering, ...profile.interests].map((o) => (
              <span key={o} className="rounded-full border border-line bg-canvas px-3 py-1.5 text-[.8125rem]">{o}</span>
            ))}
          </div>

          <button
            onClick={openEditProfile}
            className="mt-[18px] rounded-full bg-encre px-5 py-[11px] text-[.875rem] font-semibold text-craie tap"
          >
            Modifier mon profil
          </button>
        </div>
      </section>

      {/* ---- Ton compte : une ligne = un libellé ---- */}
      <section className="mt-[26px]">
        <SectionTitle>Ton compte</SectionTitle>
        <div>
          <LigneReglage icon="flag" label="Ma course" hint={EDITION.label} onClick={openRace} />
          <LigneReglage
            icon="activity"
            label="Mon plan d’entraînement"
            hint={planEntrainement ? `Sem. ${planEntrainement.courante + 1}/${planEntrainement.total}` : 'À créer'}
            onClick={() => openEntrainement()}
          />
          <LigneReglage icon="calendar" label="Mes rendez-vous" hint={`${meetings.length}`} onClick={openAgenda} />
          <LigneReglage icon="briefcase" label="Le suivi de tes relations" hint={`${pipeline.length}`} onClick={openPipeline} />
          <LigneReglage
            icon="crown"
            label="Mon abonnement"
            hint={etatAbo.statut === 'expire' ? 'Expiré' : `${planMeta.name} · ${etatAbo.jours} j`}
            onClick={openPlans}
          />
          <LigneReglage icon="gift" label="Inviter quelqu’un" hint={`${referralJoined}`} onClick={openInvite} />
          <button
            onClick={() => setPlus((x) => !x)}
            aria-expanded={plus}
            className="flex w-full items-center gap-3.5 border-b border-line-soft px-0.5 py-[15px] text-left tap"
          >
            <Icon name="sliders" className="h-[19px] w-[19px] shrink-0 text-fg-muted" />
            <span className="min-w-0 flex-1 text-[.9375rem] font-medium">Réglages et confidentialité</span>
            <span className="shrink-0 text-[1.125rem] text-fg-faint" aria-hidden>{plus ? '−' : '+'}</span>
          </button>
          {plus && (
            <>
          <LigneReglage icon="sparkles" label="Les nouvelles de R.O.I" onClick={() => openNews()} />
          <LigneReglage
            icon="link"
            label="Strava, montre, LinkedIn"
            hint={connectes > 0 ? `${connectes} connecté${connectes > 1 ? 's' : ''}` : 'Aucun'}
            onClick={openIntegrations}
          />
          <LigneReglage icon="shield" label="Confidentialité" onClick={() => openLegal('confidentialite')} />
          <LigneReglage icon="lock" label="Conditions d’utilisation" onClick={() => openLegal('cgu')} />
          {bloques.map((n) => (
            <LigneReglage key={n} icon="x" label={`Débloquer ${n}`} onClick={() => debloquer(n)} />
          ))}
          <LigneReglage icon="trendingUp" label="Comment on compte" onClick={openRoiInfo} />
          <LigneReglage icon="sparkles" label="Revoir l’introduction" onClick={replayOnboarding} />
          {!estNatif && !estDemo && MOBILE_WEB && (
            <LigneReglage icon="link" label="Ouvrir dans l’app installée" onClick={() => { window.location.href = lienAppInstallee(membre) }} />
          )}

          {/* Mode sobriété : un interrupteur, et rien à deviner. */}
          <div className="flex w-full items-center gap-3.5 border-b border-line-soft px-0.5 py-[15px]">
            <Icon name="leaf" className="h-[19px] w-[19px] shrink-0 text-fg-muted" />
            <span className="min-w-0 flex-1 text-[.9375rem] font-medium">Mode sobriété</span>
            <button onClick={toggleEco} role="switch" aria-checked={eco} aria-label="Mode sobriété" className="shrink-0 tap">
              <span className={`inter ${eco ? 'on' : ''}`} aria-hidden />
            </button>
          </div>

          {!estNatif && estDemo && <LigneReglage icon="refresh" label="Réinitialiser la démo" onClick={resetDemo} />}
          <LigneReglage icon="x" label="Supprimer mon compte" onClick={openSuppression} />
            </>
          )}
        </div>
      </section>
{plus && (<>
      {/* ---- Démo : voir les deux états d'accès tels qu'ils sont ---- */}
      {!estNatif && estDemo && <section className="mt-[26px]">
        <SectionTitle help="Cet interrupteur montre ce que voit quelqu’un dont l’abonnement a expiré.">
          Aperçu des états
        </SectionTitle>
        <div>
          <div className="flex w-full items-center gap-3.5 border-b border-line-soft px-0.5 py-[15px]">
            <Icon name="lock" className="h-[19px] w-[19px] shrink-0 text-fg-muted" />
            <span className="min-w-0 flex-1 text-[.9375rem] font-medium">Abonnement expiré</span>
            <button
              onClick={simulerExpiration}
              role="switch"
              aria-checked={etatAbo.statut === 'expire'}
              aria-label="Simuler un abonnement expiré"
              className="shrink-0 tap"
            >
              <span className={`inter ${etatAbo.statut === 'expire' ? 'on' : ''}`} aria-hidden />
            </button>
          </div>
        </div>
      </section>}</>)}

      <button
        onClick={() => quitter()}
        className="mt-6 flex w-full items-center justify-center gap-2 py-3 text-[.875rem] font-medium text-fg-faint tap"
      >
        <Icon name="logout" className="h-[18px] w-[18px]" /> {estDemo ? 'Quitter la démo' : 'Quitter cet appareil'}
      </button>
    </div>
  )
}
