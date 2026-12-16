import { useState } from 'react'
import { useApp } from '../AppContext'
import { SectionTitle, Action } from '../components/primitives'
import BlocEdition from '../components/BlocEdition'
import PostCard from '../components/PostCard'
import { CURRENT_USER } from '../data/user'
import { activityById } from '../data/activities'
import { MEETING_TYPES } from '../data/meetings'
import { NOUVELLES, CATEGORIES, dateNouvelle } from '../data/news'
import { dateLongue } from '../data/plans'
import { formatEventDate } from '../lib/dates'
import { jourEtDate } from '../lib/entrainement'

/* Ce qu'il y a à faire maintenant, dans l'ordre — trois lignes au plus.
   L'accueil répond à deux questions : où j'en suis de la course, et
   qu'est-ce qu'on attend de moi. */
function aFaire(ctx) {
  const { requests, meetings, confirmMeeting, openReseau, abonnement, etatAbo, openPlans } = ctx
  const lignes = []

  // L'abonnement d'abord quand il touche à sa fin : c'est ce qui ferme tout.
  if (etatAbo.statut === 'expire') {
    lignes.push({
      icon: 'crown',
      label: 'Ton abonnement a expiré',
      detail: 'Tu peux tout lire, mais plus écrire ni proposer de rencontre. Ça se reprend en une minute.',
      onClick: openPlans,
    })
  } else if (etatAbo.bientot) {
    lignes.push({
      icon: 'crown',
      label: `Ton abonnement se termine dans ${etatAbo.jours} jours`,
      detail: `Échéance le ${dateLongue(abonnement.echeance)}. Sans renouvellement, l’app passe en lecture seule.`,
      onClick: openPlans,
    })
  }

  if (requests.length > 0) {
    lignes.push({
      icon: 'users',
      label: requests.length > 1 ? `${requests.length} personnes veulent te rencontrer` : `${requests[0].name} veut te rencontrer`,
      detail: 'Accepte ou décline.',
      onClick: () => openReseau('contacts'),
    })
  }

  const aConfirmer = meetings.find((m) => m.status === 'pending')
  if (aConfirmer) {
    const quand = formatEventDate(aConfirmer.date)
    const quoi = MEETING_TYPES[aConfirmer.type].label.toLowerCase()
    lignes.push({
      icon: 'calendar',
      label: `Confirme ta ${quoi} avec ${aConfirmer.with.split(' ')[0]}`,
      detail: `${quand.full} ${aConfirmer.time.replace(':', ' h ')}. Il ne manque que ta confirmation.`,
      onClick: () => confirmMeeting(aConfirmer.id),
    })
  }

  return lignes.slice(0, 2)
}

/* Ton entraînement, en une ligne : la prochaine séance du plan, ou de quoi
   en lancer un. Une séance passée restée sans réponse passe devant. */
function ligneEntrainement({ planEntrainement: plan, openEntrainement }) {
  if (!plan) {
    return {
      icon: 'activity',
      label: 'Prépare ta course avec un plan',
      detail: 'On te dit quoi courir chaque semaine, jusqu’à la ligne.',
      onClick: () => openEntrainement(),
    }
  }
  const semaine = `semaine ${plan.courante + 1} sur ${plan.total}`
  const attente = plan.enAttente[0]
  if (attente) {
    return {
      icon: 'check', marque: true,
      label: `${jourEtDate(attente.date)} : ${attente.titre.toLowerCase()}. Tu l’as faite ?`,
      detail: 'Dis-le au plan : c’est ce qui règle la suite.',
      onClick: () => openEntrainement(attente.id),
    }
  }
  const s = plan.prochaine
  if (!s) {
    return { icon: 'activity', label: 'Ton plan est terminé', detail: `${plan.faites} séances faites sur ${plan.seances}.`, onClick: () => openEntrainement() }
  }
  return {
    icon: 'activity', marque: true,
    label: `${jourEtDate(s.date)} · ${s.titre}`,
    detail: `${s.resume} · ${semaine}`,
    onClick: () => openEntrainement(s.type === 'course' ? null : s.id),
  }
}

/* Une nouvelle de R.O.I : d'où elle vient, quand, et ce qu'elle dit. */
function Nouvelle({ n, onOpen }) {
  const cat = CATEGORIES[n.categorie]
  return (
    <button onClick={onOpen} className="w-full rounded-xl border border-line bg-surface p-[18px] text-left tap">
      <div className="flex items-baseline gap-2 text-[.7812rem]">
        <span className="font-semibold text-brand-500">{cat.label}</span>
        <span className="text-fg-faint">· {dateNouvelle(n.date)}</span>
      </div>
      <div className="mt-1.5 text-[.9688rem] font-semibold leading-snug">{n.titre}</div>
      <p className="mt-1.5 text-[.875rem] leading-[1.5] text-fg-muted">{n.chapo}</p>
    </button>
  )
}

export default function Accueil() {
  const ctx = useApp()
  const {
    openMember, openActivity, openComposer, openRace, openNews,
    posts, togglePostLike, addComment, avancement,
  } = ctx
  const u = CURRENT_USER
  const [toutLeFil, setToutLeFil] = useState(false)

  return (
    <div className="animate-screenIn no-scrollbar flex flex-col gap-[26px] overflow-y-auto px-5 pb-7 pt-2">

      {/* ---- Ton dossard et ta route vers la course ---- */}
      <BlocEdition dossard={u.dossard} avancement={avancement} onOpen={openRace} />

      {/* ---- À faire : ta prochaine séance, puis ce qui attend une réponse ---- */}
      <section>
        <SectionTitle>À faire</SectionTitle>
        <div className="flex flex-col gap-2.5">
          {[ligneEntrainement(ctx), ...aFaire(ctx)].map((e, i) => (
            <Action key={e.label} icon={e.icon} marque={i === 0} label={e.label} detail={e.detail} onClick={e.onClick} />
          ))}
        </div>
      </section>

      {/* ---- La dernière nouvelle de R.O.I ---- */}
      <section>
        <SectionTitle action="Tout voir" onAction={() => openNews()}>Les nouvelles de R.O.I</SectionTitle>
        <Nouvelle n={NOUVELLES[0]} onOpen={() => openNews(NOUVELLES[0].id)} />
      </section>

      {/* ---- Le fil ---- */}
      <section>
        <SectionTitle action="Écrire" onAction={openComposer}>Le fil</SectionTitle>
        <div className="flex flex-col gap-3">
          {(toutLeFil ? posts : posts.slice(0, 2)).map((p) => (
            <PostCard
              key={p.id}
              post={p}
              activity={activityById(p.activityId)}
              onLike={() => togglePostLike(p.id)}
              onAddComment={(text) => addComment(p.id, text)}
              onOpenActivity={() => openActivity(p.activityId)}
              onOpenAuthor={(name) => openMember(typeof name === 'string' ? name : p.author)}
            />
          ))}
          {!toutLeFil && posts.length > 2 && (
            <button onClick={() => setToutLeFil(true)} className="btn btn-ghost w-full">Voir la suite du fil</button>
          )}
        </div>
      </section>
    </div>
  )
}
