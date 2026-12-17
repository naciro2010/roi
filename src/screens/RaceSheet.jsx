import { useState } from 'react'
import { useApp } from '../AppContext'
import Sheet, { SheetBloc } from '../components/Sheet'
import { lierDossier } from '../lib/dossier'
import Icon from '../components/Icon'
import {
  EDITION, daysToRace, siteUrl, DISTANCES, distanceById,
  VAGUES, vagueCourante, PROGRAMME, numeroDossard,
} from '../data/race'
import { CURRENT_USER } from '../data/user'

/* ==========================================================================
   LA COURSE — ouverte depuis la ligne de l'Accueil et depuis « Ma course ».
   Le compte à rebours dans un bloc encre, les trois distances, le programme
   de l'après-midi, et l'inscription. L'inscription se fait sur le site :
   ici on y va, ou on relie un dossier déjà ouvert.
   ========================================================================== */
export default function RaceSheet({ onClose }) {
  const { dossier, lierDossierApp, delierDossier, showToast, avancement } = useApp()
  const [relier, setRelier] = useState(false)
  const jours = daysToRace()
  const vague = vagueCourante()
  const [early, regulier, last] = VAGUES

  return (
    <Sheet title="La course" onClose={onClose}>
      {/* ---- Le compte à rebours ---- */}
      <SheetBloc>
        <div className="flex items-end gap-2.5">
          <span className="text-t9 font-medium leading-titre tracking-titre tabular-nums">{jours}</span>
          <span className="pb-2 text-t3 text-craie/70">jours avant septembre 2027</span>
        </div>
        <p className="mt-3.5 text-t3 leading-normal text-craie/80">
          {EDITION.label} · {EDITION.lieu} · {EDITION.jour.toLowerCase()}. 5, 10 ou 21,1 km le matin, puis tout un
          après-midi dans l’Arena. {EDITION.jauge}. {EDITION.cadence}
        </p>
      </SheetBloc>

      {/* ---- Ta route vers l'édition ---- */}
      <h3 className="titre-section mb-2.5 mt-6">Ta route vers l’{EDITION.label}</h3>
      <ol className="flex flex-col">
        {avancement.etapes.map((e, i) => {
          const fait = e.statut === 'fait'
          const encours = e.statut === 'encours'
          return (
            <li key={e.id} className="flex gap-3.5">
              {/* la colonne des pastilles, reliées par un filet */}
              <div className="flex w-7 shrink-0 flex-col items-center">
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                    fait ? 'bg-brand-500 text-craie' : encours ? 'border border-line-strong text-fg' : 'border border-line text-fg-faint'
                  }`}
                >
                  <Icon name={fait ? 'check' : e.icon} className="h-3.5 w-3.5" />
                </span>
                {i < avancement.etapes.length - 1 && (
                  <span className={`w-px flex-1 ${fait ? 'bg-brand-500/40' : 'bg-line-soft'}`} aria-hidden />
                )}
              </div>
              <div className="min-w-0 flex-1 pb-5">
                <div className="flex items-baseline gap-2">
                  <span className={`text-t4 font-semibold ${fait || encours ? '' : 'text-fg-faint'}`}>{e.titre}</span>
                  {e.ouvreDans > 0 && (
                    <span className="text-t2 text-fg-faint">dans {e.ouvreDans} j</span>
                  )}
                </div>
                <p className="mt-0.5 text-t2 leading-snug text-fg-muted">{e.texte}</p>
              </div>
            </li>
          )
        })}
      </ol>

      {/* ---- Les trois distances ---- */}
      <h3 className="titre-section mb-2.5 mt-2">Les distances</h3>
      <div className="flex flex-col gap-2.5">
        {DISTANCES.map((d) => (
          <div key={d.id} className="flex items-center gap-3.5 rounded-lg border border-line bg-surface px-5 py-4">
            <span className="w-20 shrink-0 text-t5 font-medium tabular-nums">{d.label}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-t4 font-semibold">{d.nom}</span>
              <span className="mt-px block text-t2 leading-snug text-fg-muted">
                {d.pourquoi}{d.central ? ' Le format central.' : ''}
              </span>
            </span>
          </div>
        ))}
      </div>

      {/* ---- L'après-midi ---- */}
      <h3 className="titre-section mb-2.5 mt-6">L’après-midi</h3>
      <div className="flex flex-col gap-3.5">
        {PROGRAMME.map((p) => (
          <div key={p.t} className="flex gap-3.5">
            <span className="w-16 shrink-0 pt-0.5 text-t2 font-semibold text-brand-500">{p.h}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-t4 font-semibold">{p.quoi}</span>
              <span className="mt-0.5 block text-t2 leading-normal text-fg-muted">{p.texte}</span>
            </span>
          </div>
        ))}
      </div>

      {/* ---- Ton inscription ---- */}
      <h3 className="titre-section mb-2.5 mt-6">Ton inscription</h3>
      {CURRENT_USER.dossard?.numero && (
        <div className="mb-3.5 flex items-center gap-4 rounded-lg border border-line bg-surface px-5 py-4">
          <span className="min-w-0">
            <span className="block text-t2 text-fg-faint">Dossard</span>
            <span className="block text-t7 font-medium leading-none tabular-nums">
              {numeroDossard(CURRENT_USER.dossard.numero)}
            </span>
          </span>
          <span className="ml-auto shrink-0 text-right">
            <span className="block text-t2 text-fg-faint">Distance</span>
            <span className="block text-t4 font-semibold">{distanceById(CURRENT_USER.dossard.distance).label}</span>
          </span>
        </div>
      )}
      {dossier ? (
        <>
          <p className="text-t3 leading-relaxed text-fg-soft">
            Ton dossard est réservé : {distanceById(dossier.distance).label}, dossier {dossier.reference}.
            Le site garde la vérité du dossier.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href={siteUrl('espace/')}
              target="_blank"
              rel="noopener"
              className="btn btn-sm btn-impact"
            >
              Ouvrir mon espace
            </a>
            <button
              onClick={delierDossier}
              className="btn btn-sm btn-ghost"
            >
              Délier mon dossier
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="text-t3 leading-relaxed text-fg-soft">
            L’inscription se fait sur runoninvestment.com, en cinq minutes : un compte, une distance, une vague.
            L’app lit ensuite ton dossier et ton dossard s’affiche ici.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <a
              href={siteUrl('inscription/', { distance: '10' })}
              target="_blank"
              rel="noopener"
              className="btn btn-sm btn-impact"
            >
              Prendre un dossard
            </a>
            <button
              onClick={() => setRelier((v) => !v)}
              className="btn btn-sm btn-ghost"
            >
              Relier mon dossier
            </button>
          </div>

          {relier && (
            <FormulaireDossier
              onLier={async (champs) => {
                const r = await lierDossier(champs)
                if (r.dossier) {
                  lierDossierApp(r.dossier)
                  showToast(`C’est bon : ton inscription ${r.dossier.reference} est reliée`)
                  setRelier(false)
                }
                return r
              }}
            />
          )}
        </>
      )}

      <p className="mt-3.5 text-t2 leading-snug text-fg-faint">
        Vague {early.nom} · {early.prix} € {early.periode.toLowerCase()}, puis {regulier.nom} {regulier.prix} €,
        {' '}{last.nom} {last.prix} €.{vague.code !== 'early' && ` Vague en cours : ${vague.nom}.`}
      </p>
    </Sheet>
  )
}

/* Deux champs : la référence du dossier, l'e-mail du compte. Depuis l'espace
   du site, « Ouvrir mon dossard dans l'app » les remplit tout seul. */
function FormulaireDossier({ onLier }) {
  const [reference, setReference] = useState('')
  const [email, setEmail] = useState('')
  const [erreur, setErreur] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setErreur('')
    const r = await onLier({ reference, email })
    setBusy(false)
    if (r.erreur) setErreur(r.erreur)
  }

  return (
    <form onSubmit={submit} className="mt-4 rounded-xl border border-line bg-surface p-5" noValidate>
      <div className="champ">
        <label htmlFor="ref">Référence du dossier</label>
        <input id="ref" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="E01-000123" autoComplete="off" spellCheck={false} />
      </div>
      <div className="champ mt-3">
        <label htmlFor="mail">E-mail du compte</label>
        <input id="mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="toi@entreprise.fr" autoComplete="email" inputMode="email" />
      </div>
      <p className="mt-2.5 text-t2 leading-snug text-fg-muted">
        La référence est en haut de ton espace sur le site.
      </p>
      {erreur && <p className="form-msg mt-3" role="alert">{erreur}</p>}
      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="btn btn-encre mt-4 w-full"
      >
        {busy ? 'Lecture du dossier…' : 'Relier mon dossier'}
      </button>
    </form>
  )
}
