import { useState } from 'react'
import { useApp } from '../AppContext'
import Sheet, { SheetBloc } from '../components/Sheet'
import Icon from '../components/Icon'
import { Action, ProgressBar } from '../components/primitives'
import { EDITION, distanceById } from '../data/race'
import { CURRENT_USER } from '../data/user'
import {
  JOURS, JOURS_COURTS, NIVEAUX, PHASES,
  reglagesParDefaut, verdict, seanceParId,
  fourchette, allure, duree, chrono, lireChrono, kmTexte,
  aujourdhui, plusJours, jourDe, lire, dateCourte, jourEtDate,
} from '../lib/entrainement'

/* ==========================================================================
   TON ENTRAÎNEMENT — le plan qui mène à la ligne.
   Sans plan : deux écrans (ton objectif, puis ton niveau et tes jours). Avec un plan : la semaine en cours, séance par séance, tes
   allures et le plan en entier. Une séance s'ouvre, se note (faite, comment
   c'était), se saute ou se déplace : le plan se règle là-dessus.
   ========================================================================== */

const DISTANCES_REF = [
  { km: 5, label: '5 km' }, { km: 10, label: '10 km' },
  { km: 21.0975, label: 'Semi-marathon' }, { km: 42.195, label: 'Marathon' },
]
const RESSENTIS = [
  { id: 'facile', label: 'Facile', detail: 'J’en avais encore sous le pied.' },
  { id: 'bien', label: 'Comme prévu', detail: 'Dur là où il fallait.' },
  { id: 'dur', label: 'Dur', detail: 'J’ai eu du mal à tenir.' },
]

/* Un choix parmi plusieurs : une ligne cernée, à l'encre quand elle est prise. */
function Choix({ on, label, detail, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex w-full items-center gap-3.5 border-2 border-line px-[18px] py-3.5 text-left tap ${on ? 'bg-encre text-craie' : 'bg-surface'}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[.9375rem] font-semibold leading-snug">{label}</span>
        {detail && <span className={`mt-0.5 block text-[.8438rem] leading-snug ${on ? 'text-craie/70' : 'text-fg-muted'}`}>{detail}</span>}
      </span>
      {on && <Icon name="check" className="h-[18px] w-[18px] shrink-0" />}
    </button>
  )
}

/* ------------------------------------------------------------ le questionnaire */

function Questionnaire({ initial, modification, onValider, onAnnuler, onClose }) {
  const [etape, setEtape] = useState(0)
  const [r, setR] = useState(initial)
  const [cible, setCible] = useState(initial.cible ? chrono(initial.cible) : '')
  const [aRef, setARef] = useState(!!initial.reference)
  const [refKm, setRefKm] = useState(initial.reference?.km || 10)
  const [refTemps, setRefTemps] = useState(initial.reference ? chrono(initial.reference.sec) : '')
  const maj = (patch) => setR((x) => ({ ...x, ...patch }))

  const cibleSec = lireChrono(cible)
  const refSec = lireChrono(refTemps)
  /* La sortie longue va sur le dernier jour choisi : le week-end, le plus
     souvent. Elle se déplace ensuite séance par séance. */
  const reglages = {
    ...r,
    jourLong: r.jours[r.jours.length - 1],
    cible: r.objectif === 'chrono' ? cibleSec : null,
    reference: aRef && refSec ? { km: refKm, sec: refSec } : null,
  }
  const joursOk = r.jours.length >= 2 && r.jours.length <= 5
  const pret = etape === 0 ? r.objectif === 'finir' || !!cibleSec : joursOk && (!aRef || !!refSec)
  const v = verdict(reglages)

  function basculerJour(j) {
    setR((x) => ({ ...x, jours: x.jours.includes(j) ? x.jours.filter((k) => k !== j) : [...x.jours, j].sort((a, b) => a - b) }))
  }

  return (
    <Sheet
      title={modification ? 'Modifier ton plan' : 'Ton entraînement'}
      onClose={onClose}
      footer={
        <div className="flex gap-2.5">
          <button onClick={() => (etape === 0 ? onAnnuler() : setEtape(0))} className="btn btn-ghost flex-1">
            {etape === 0 ? 'Annuler' : 'Retour'}
          </button>
          <button
            disabled={!pret}
            onClick={() => (etape === 1 ? onValider(reglages) : setEtape(1))}
            className="btn btn-impact flex-[2]"
          >
            {etape === 1 ? (modification ? 'Enregistrer' : 'Lancer mon plan') : 'Continuer'}
          </button>
        </div>
      }
    >
      {etape === 0 ? (
        <div className="flex flex-col gap-6">
          <div>
            <div className="titre-section mb-2">Ta distance</div>
            <div className="segmente">
              {['5', '10', '21'].map((d) => (
                <button key={d} type="button" aria-current={r.distance === d ? 'page' : undefined} onClick={() => maj({ distance: d })}>
                  {distanceById(d).label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="titre-section mb-2">Ce que tu vises</div>
            <div className="flex flex-col gap-2.5">
              <Choix on={r.objectif === 'finir'} label="Finir avec du souffle" onClick={() => maj({ objectif: 'finir' })} />
              <Choix on={r.objectif === 'chrono'} label="Viser un chrono" onClick={() => maj({ objectif: 'chrono' })} />
            </div>
            {r.objectif === 'chrono' && (
              <label className="mt-3 block">
                <span className="mb-1.5 block text-[.8438rem] font-semibold">Ton chrono visé</span>
                <input
                  value={cible}
                  onChange={(e) => setCible(e.target.value)}
                  inputMode="numeric"
                  placeholder={r.distance === '21' ? '1:55:00' : r.distance === '10' ? '50:00' : '25:00'}
                  className="input-ligne"
                  aria-invalid={!!cible && !cibleSec}
                />
                {cible && !cibleSec && <span className="champ-err mt-1.5 block">Écris-le comme 50:00, ou 1:55:00.</span>}
              </label>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div>
            <div className="titre-section mb-2">Ton niveau</div>
            {aRef ? (
              <div className="grid grid-cols-2 gap-2.5">
                <select value={refKm} onChange={(e) => setRefKm(Number(e.target.value))} className="input-ligne" aria-label="Distance de ton chrono">
                  {DISTANCES_REF.map((d) => <option key={d.km} value={d.km}>{d.label}</option>)}
                </select>
                <input
                  value={refTemps}
                  onChange={(e) => setRefTemps(e.target.value)}
                  inputMode="numeric"
                  placeholder="52:18"
                  aria-label="Ton temps"
                  className="input-ligne"
                  aria-invalid={!!refTemps && !refSec}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {NIVEAUX.map((n) => (
                  <Choix key={n.id} on={r.niveau === n.id} label={n.label} onClick={() => maj({ niveau: n.id })} />
                ))}
              </div>
            )}
            <button type="button" onClick={() => setARef(!aRef)} className="mt-3 text-[.8438rem] font-semibold text-brand-500 tap">
              {aRef ? 'Je n’ai pas de chrono récent' : 'J’ai un chrono récent'}
            </button>
          </div>
          <div>
            <div className="titre-section mb-2">Les jours où tu cours</div>
            <div className="segmente">
              {JOURS_COURTS.map((j, i) => (
                <button key={j} type="button" aria-current={r.jours.includes(i) ? 'page' : undefined} aria-label={JOURS[i]} onClick={() => basculerJour(i)}>
                  {j}
                </button>
              ))}
            </div>
            {!joursOk && <p className="champ-err mt-2">Choisis entre deux et cinq jours.</p>}
          </div>
          {/* Une seule phrase avant de lancer : ce que ça donne. */}
          {pret && (
            <p className="form-msg ok">
              {reglages.objectif === 'chrono' ? `Objectif ${chrono(reglages.cible)} : ${v.titre.toLowerCase()}. ` : ''}{v.texte}
            </p>
          )}
        </div>
      )}
    </Sheet>
  )
}

function LigneAllure({ z }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-line-soft py-3">
      <span className="min-w-0">
        <span className="block text-[.9062rem] font-semibold">{z.label}</span>
        <span className="mt-0.5 block text-[.8125rem] leading-snug text-fg-muted">{z.texte}</span>
      </span>
      <span className="shrink-0 text-[.9062rem] font-semibold tabular-nums">{fourchette(z)}</span>
    </div>
  )
}

function ListePhases({ phases, courante, onChoisir }) {
  return (
    <ol className="flex flex-col">
      {phases.map((p) => {
        const ici = courante != null && courante >= p.premier && courante <= p.dernier
        const Ligne = onChoisir ? 'button' : 'div'
        return (
          <li key={p.id}>
            <Ligne
              {...(onChoisir ? { onClick: () => onChoisir(p.premier), type: 'button' } : {})}
              className="flex w-full items-start gap-3.5 border-b border-line-soft py-3 text-left"
            >
              <span className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${ici ? 'bg-brand-500' : 'border border-line'}`} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-[.9062rem] font-semibold">{p.label}{ici ? ' · tu es ici' : ''}</span>
                  <span className="shrink-0 text-[.8125rem] text-fg-faint">{p.semaines} sem.</span>
                </span>
                <span className="mt-0.5 block text-[.8125rem] leading-snug text-fg-muted">
                  {p.texte} Du {dateCourte(p.du)} au {dateCourte(p.au).replace(/\.$/, '')}.
                </span>
              </span>
            </Ligne>
          </li>
        )
      })}
    </ol>
  )
}

/* ----------------------------------------------------------------- une séance */

/* Ce qui a été couru pour de bon, relu chez Strava : distance, allure, à combien. */
function reel(o) {
  const avec = o.avec > 0 ? ` · avec ${o.avec} autre${o.avec > 1 ? 's' : ''}` : ''
  return `${kmTexte(o.km)} km · ${allure(o.sec / o.km)} /km${avec}`
}

function Etat({ s, suivi, jour }) {
  const e = suivi[s.id]
  if (e?.etat === 'fait') return <span className="tag on">Faite</span>
  if (e?.etat === 'saute') return <span className="tag">Sautée</span>
  if (s.date === jour) return <span className="tag impact">Aujourd’hui</span>
  if (s.date < jour) return <span className="tag">À noter</span>
  return null
}

function Seance({ s, semaine, onRetour, onClose }) {
  const { entrainement, noterSeance, oublierSeance, deplacerSeance, openRunMatch, showToast } = useApp()
  const ref = aujourdhui()
  const etat = entrainement.suivi[s.id]
  const [demande, setDemande] = useState(null) // null | 'ressenti' | 'deplacer'
  const estCourse = s.type === 'course'
  const prises = semaine.seances.filter((x) => x.id !== s.id).map((x) => x.date)
  const joursLibres = Array.from({ length: 7 }, (_, i) => plusJours(semaine.lundi, i))
    .filter((d) => !prises.includes(d) && d !== s.date && d >= ref && d < entrainementFin(semaine))

  function noter(ressenti) {
    noterSeance(s.id, 'fait', ressenti)
    showToast(
      estCourse ? 'Bien couru. L’après-midi commence.'
        : ressenti === 'dur' ? 'Noté. Tes prochaines allures seront un peu plus douces'
          : ressenti === 'facile' ? 'Noté. Tes prochaines allures seront un peu plus rapides'
            : 'Séance notée',
    )
    onRetour()
  }

  return (
    <>
      <button onClick={onRetour} className="flex items-center gap-1.5 text-[.8438rem] font-semibold text-brand-500 tap">
        <Icon name="arrowLeft" className="h-4 w-4" /> Semaine {semaine.index + 1}
      </button>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[.8438rem] text-fg-muted">{estCourse ? EDITION.jour : jourEtDate(s.date, ref)}{s.deplacee ? ' · déplacée' : ''}</p>
          <h3 className="display mt-1.5 text-[1.375rem]">{s.titre}</h3>
        </div>
        <Etat s={s} suivi={entrainement.suivi} jour={ref} />
      </div>
      <p className="mt-1.5 text-[.9375rem] font-semibold">{s.resume}</p>
      <p className="mt-1 text-[.8438rem] text-fg-muted">
        Environ {duree(s.min)} · {kmTexte(s.km)} km
      </p>
      <p className="mt-4 text-[.9062rem] leading-[1.6]">{s.intention}</p>

      {/* ---- Le déroulé ---- */}
      <h4 className="titre-section mb-1 mt-6">Le déroulé</h4>
      <ol className="flex flex-col">
        {s.blocs.map((b, i) => (
          <li key={i} className="flex gap-3.5 border-b border-line-soft py-3.5">
            <span className="w-5 shrink-0 text-[.8438rem] font-semibold tabular-nums text-brand-500">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[.9062rem] font-semibold">{b.nom}</span>
              <span className="mt-0.5 block text-[.875rem] leading-snug text-fg-muted">{b.texte}</span>
              <span className="mt-1.5 block text-[.875rem] font-semibold tabular-nums">
                {b.allure ? fourchette(b.allure) : 'À la sensation : monte fort, sans sprinter'}
              </span>
            </span>
          </li>
        ))}
      </ol>

      {/* ---- À plusieurs : ce que les autres plans n'ont pas ---- */}
      {s.aPlusieurs && !etat && (
        <div className="mt-5">
          <Action
            icon="users"
            label="Cours-la avec quelqu’un"
            detail="À cette allure, on peut parler : c’est la séance qui se prête à une rencontre."
            onClick={() => { onClose(); openRunMatch() }}
          />
        </div>
      )}

      {/* ---- Ce que tu en dis ---- */}
      <div className="mt-6">
        {etat && demande !== 'ressenti' ? (
          <div className="border-2 border-line p-[18px]">
            <p className="text-[.9375rem] font-semibold">
              {etat.etat === 'fait' ? 'Tu l’as faite' : 'Tu l’as sautée'}
              {etat.ressenti ? ` · ${RESSENTIS.find((r) => r.id === etat.ressenti)?.label.toLowerCase()}` : ''}
            </p>
            {etat.sortie && (
              <p className="mt-1 text-[.9062rem] tabular-nums">{reel(etat.sortie)}</p>
            )}
            <p className="mt-1 text-[.8438rem] leading-snug text-fg-muted">
              {etat.sortie
                ? (etat.ressenti ? 'Relue depuis Strava.' : 'Relue depuis Strava. Dis comment c’était : c’est ton ressenti qui règle les allures des suivantes.')
                : etat.etat === 'fait'
                ? 'Elle compte dans ton avancement, et ton ressenti règle les allures des suivantes.'
                : 'Une séance sautée ne se rattrape pas : la suivante reste la bonne. Si la semaine entière saute, le plan reprend un cran en dessous.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {etat.etat === 'fait' && !etat.ressenti && !estCourse && (
                <button onClick={() => setDemande('ressenti')} className="min-h-[44px] text-[.8438rem] font-semibold text-brand-500 tap">
                  Dire comment c’était
                </button>
              )}
              <button onClick={() => { oublierSeance(s.id); setDemande(null) }} className="min-h-[44px] text-[.8438rem] font-semibold text-brand-500 tap">
                {etat.sortie ? 'Ce n’était pas cette séance' : 'Corriger'}
              </button>
            </div>
          </div>
        ) : demande === 'ressenti' ? (
          <div>
            <h4 className="titre-section mb-2">C’était comment ?</h4>
            <div className="flex flex-col gap-2.5">
              {RESSENTIS.map((r) => (
                <Choix key={r.id} label={r.label} detail={r.detail} onClick={() => noter(r.id)} />
              ))}
            </div>
          </div>
        ) : demande === 'deplacer' ? (
          <div>
            <h4 className="titre-section mb-2">La déplacer à quel jour ?</h4>
            {joursLibres.length ? (
              <div className="flex flex-wrap gap-2">
                {joursLibres.map((d) => (
                  <button
                    key={d}
                    onClick={() => { deplacerSeance(s.id, d); showToast(`Déplacée à ${JOURS[jourDe(d)].toLowerCase()}`); setDemande(null) }}
                    className="tag tap"
                  >
                    {JOURS[jourDe(d)]} {lire(d).getDate()}
                  </button>
                ))}
              </div>
            ) : (
              <p className="aide text-[.8438rem]">Il ne reste pas de jour libre cette semaine. Tu peux la sauter : la suivante reste la bonne.</p>
            )}
            <button onClick={() => setDemande(null)} className="mt-3 text-[.8438rem] font-semibold text-fg-muted tap">Annuler</button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            <button onClick={() => (estCourse ? noter(null) : setDemande('ressenti'))} className="btn btn-impact w-full">
              {estCourse ? 'J’ai passé la ligne' : 'C’est fait'}
            </button>
            {!estCourse && (
              <div className="flex justify-center gap-6 pt-1 text-[.8438rem] font-semibold text-fg-muted">
                <button onClick={() => setDemande('deplacer')} className="tap">La déplacer</button>
                <button
                  onClick={() => { noterSeance(s.id, 'saute'); showToast('Séance sautée : la suivante reste la bonne'); onRetour() }}
                  className="tap"
                >
                  Je la saute
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}
/* Le lendemain du dimanche : la borne d'une semaine, pour les déplacements. */
const entrainementFin = (semaine) => plusJours(semaine.lundi, 7)

/* -------------------------------------------------------------------- l'écran */

export default function EntrainementSheet({ seance: seanceInitiale = null, onClose }) {
  const { entrainement, planEntrainement: plan, creerPlan, arreterPlan, showToast, strava, stravaDispo, openIntegrations } = useApp()
  const [modifier, setModifier] = useState(false)
  const [seanceId, setSeanceId] = useState(seanceInitiale)
  const [vue, setVue] = useState(null) // la semaine affichée ; null = la semaine en cours
  const [arret, setArret] = useState(false)
  const [details, setDetails] = useState(false)
  const ref = aujourdhui()

  if (!entrainement || !plan || modifier) {
    return (
      <Questionnaire
        initial={entrainement?.reglages || reglagesParDefaut(CURRENT_USER.dossard?.distance)}
        modification={!!entrainement}
        onClose={onClose}
        onAnnuler={() => (entrainement ? setModifier(false) : onClose())}
        onValider={(reglages) => {
          creerPlan(reglages)
          setModifier(false)
          showToast(entrainement ? 'Plan mis à jour' : 'Ton plan est lancé')
        }}
      />
    )
  }

  const { suivi, reglages } = entrainement
  const ouverte = seanceId ? seanceParId(plan, seanceId) : null
  const index = Math.max(0, Math.min(plan.total - 1, vue ?? (ouverte ? ouverte.semaine : plan.courante)))
  const semaine = plan.semaines[index]

  if (ouverte) {
    return (
      <Sheet title="Ta séance" onClose={onClose}>
        <Seance key={ouverte.id} s={ouverte} semaine={plan.semaines[ouverte.semaine]} onRetour={() => { setVue(ouverte.semaine); setSeanceId(null) }} onClose={onClose} />
      </Sheet>
    )
  }

  const ajustement = Math.round(Math.abs(plan.forme) * 1000) / 10
  const phase = PHASES[semaine.phase]
  const enCours = plan.semaines[plan.courante]
  const faitesSemaine = enCours.seances.filter((x) => suivi[x.id]?.etat === 'fait').length

  return (
    <Sheet title="Ton entraînement" onClose={onClose}>
      {/* ---- Où tu en es ---- */}
      <SheetBloc>
        <p className="text-[.8438rem] text-craie/60">
          Semaine {plan.courante + 1} sur {plan.total} · {PHASES[plan.semaines[plan.courante].phase].label}
        </p>
        <div className="mt-2.5 flex items-end gap-2.5">
          <span className="text-[3.25rem] font-medium leading-[.9] tracking-[-.02em] tabular-nums">{faitesSemaine}</span>
          <span className="pb-2 text-[.875rem] text-craie/70">
            sur {enCours.seances.length} séance{enCours.seances.length > 1 ? 's' : ''} cette semaine
          </span>
        </div>
        <div className="mt-3.5"><ProgressBar value={faitesSemaine} total={Math.max(1, enCours.seances.length)} className="bg-craie/15" barClassName="bg-impact-clair" /></div>
        {ajustement > 0 && (
          <p className="mt-3 text-[.8438rem] leading-snug text-craie/70">
            Tes allures sont {plan.forme > 0 ? 'accélérées' : 'adoucies'} de {String(ajustement).replace('.', ',')} %, d’après tes ressentis.
          </p>
        )}
      </SheetBloc>

      {/* ---- Une séance passée, restée sans réponse ---- */}
      {plan.enAttente.length > 0 && (
        <div className="mt-5 flex flex-col gap-2.5">
          {plan.enAttente.map((s) => (
            <Action
              key={s.id}
              icon="check"
              marque
              label={`${jourEtDate(s.date, ref)} : ${s.titre.toLowerCase()}. Tu l’as faite ?`}
              detail="Dis-le au plan : c’est ce qui règle la suite."
              onClick={() => setSeanceId(s.id)}
            />
          ))}
        </div>
      )}

      {/* ---- La semaine ---- */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <button onClick={() => setVue(index - 1)} disabled={index === 0} className="rond tap disabled:opacity-30" aria-label="Semaine précédente">
          <Icon name="arrowLeft" className="h-[17px] w-[17px]" />
        </button>
        <div className="min-w-0 text-center">
          <div className="text-[.9688rem] font-semibold">
            Semaine {index + 1}{index === plan.courante ? ' · cette semaine' : ''}
          </div>
          <div className="mt-0.5 text-[.8125rem] text-fg-muted">
            Du {dateCourte(semaine.lundi)} au {dateCourte(semaine.dimanche)} · {phase.label}
          </div>
        </div>
        <button onClick={() => setVue(index + 1)} disabled={index === plan.total - 1} className="rond tap disabled:opacity-30" aria-label="Semaine suivante">
          <Icon name="arrowRight" className="h-[17px] w-[17px]" />
        </button>
      </div>

      {(semaine.reprise > 0 || semaine.allegee || semaine.deCourse) && (
        <p className="form-msg ok mt-3">
          {semaine.deCourse
            ? 'La semaine de la course. Presque rien à courir : dors, mange, arrive frais.'
            : semaine.reprise > 0
              ? 'La semaine dernière a été légère : celle-ci reprend un cran en dessous, pour repartir sans casse.'
              : 'Semaine allégée : une sur quatre, pour que le corps encaisse ce qu’il vient de faire.'}
        </p>
      )}

      <div className="mt-3 flex flex-col gap-2.5">
        {semaine.seances.map((s) => (
          <button key={s.id} onClick={() => setSeanceId(s.id)} className="flex w-full items-stretch border-2 border-line bg-surface text-left tap">
            <span className="flex w-[62px] shrink-0 flex-col items-center justify-center border-r-2 border-line py-3">
              <span className="text-[.6875rem] font-semibold uppercase tracking-[.1em] text-brand-500">{JOURS_COURTS[jourDe(s.date)]}</span>
              <span className="mt-0.5 text-[1.25rem] font-medium leading-none tabular-nums">{lire(s.date).getDate()}</span>
            </span>
            <span className="min-w-0 flex-1 px-4 py-3.5">
              <span className="flex items-start justify-between gap-2">
                <span className="text-[.9375rem] font-semibold leading-snug">{s.titre}</span>
                <Etat s={s} suivi={suivi} jour={ref} />
              </span>
              <span className="mt-0.5 block text-[.8438rem] leading-snug text-fg-muted">{s.resume}</span>
              <span className="mt-1 block text-[.7812rem] text-fg-faint tabular-nums">
                {suivi[s.id]?.sortie ? `Couru : ${reel(suivi[s.id].sortie)}` : `${duree(s.min)} · ${kmTexte(s.km)} km`}
              </span>
            </span>
          </button>
        ))}
        {semaine.seances.length === 0 && (
          <p className="aide border-2 border-dashed border-line p-[18px] text-[.875rem]">Rien à courir cette semaine-là.</p>
        )}
      </div>
      {stravaDispo && !strava.connecte && index === plan.courante && (
        <button onClick={() => { onClose(); openIntegrations() }} className="mt-3 min-h-[44px] text-left text-[.8438rem] font-semibold text-brand-500 tap">
          Relier Strava ou ta montre : tes séances se cochent seules
        </button>
      )}
      {index !== plan.courante && (
        <button onClick={() => setVue(plan.courante)} className="mt-2 text-[.8438rem] font-semibold text-brand-500 tap">
          Revenir à cette semaine
        </button>
      )}

      <button
        onClick={() => setDetails((d) => !d)}
        aria-expanded={details}
        className="mt-6 flex w-full items-center justify-between border-t border-line-soft py-4 text-left text-[.9375rem] font-semibold tap"
      >
        Mes allures et tout le plan <span aria-hidden>{details ? '−' : '+'}</span>
      </button>
      {details && (
        <>
          <p className="aide text-[.875rem]">
            Depuis le début : {plan.faites} séance{plan.faites > 1 ? 's' : ''} faite{plan.faites > 1 ? 's' : ''} sur {plan.seances}, {plan.kmFaits} km courus avec ce plan{plan.kmAPlusieurs > 0 ? `, dont ${plan.kmAPlusieurs} à plusieurs` : ''}.
          </p>
      {/* ---- Tes allures ---- */}
      <h3 className="titre-section mb-1 mt-5">Tes allures</h3>
      <p className="aide mb-1 text-[.8438rem]">
        Calculées depuis {reglages.reference ? `ton ${chrono(reglages.reference.sec)} sur ${kmTexte(reglages.reference.km)} km` : 'le niveau que tu as indiqué'}, puis réglées par tes ressentis.
      </p>
      {['conversation', 'seuil', 'vmaLongue', 'vma', 'course'].map((id) => <LigneAllure key={id} z={plan.allures[id]} />)}

      {/* ---- Le plan en entier ---- */}
      <h3 className="titre-section mb-1 mt-7">Le plan en entier</h3>
      <ListePhases phases={plan.blocsPhases} courante={plan.courante} onChoisir={(i) => setVue(i)} />

      {/* ---- Le changer, ou l'arrêter ---- */}
      <div className="mt-6 flex flex-col gap-2.5">
        <button onClick={() => setModifier(true)} className="btn btn-ghost w-full">Changer mes jours ou mon objectif</button>
        {arret ? (
          <div className="border-2 border-line p-[18px]">
            <p className="text-[.9062rem] leading-snug">Arrêter efface le plan et ce que tu y as noté. Tes sorties, elles, restent.</p>
            <div className="mt-3 flex gap-2.5">
              <button onClick={() => setArret(false)} className="btn btn-ghost flex-1">Garder</button>
              <button onClick={() => { arreterPlan(); showToast('Plan arrêté'); onClose() }} className="btn btn-encre flex-1">Arrêter</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setArret(true)} className="py-2 text-[.8438rem] font-semibold text-fg-muted tap">Arrêter ce plan</button>
        )}
      </div>
        </>
      )}
    </Sheet>
  )
}
