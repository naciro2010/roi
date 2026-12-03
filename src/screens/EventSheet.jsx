import { useApp } from '../AppContext'
import Icon from '../components/Icon'
import { Avatar } from '../components/Avatar'
import RouteMap from '../components/RouteMap'
import { EVENTS } from '../data/events'
import { formatEventDate } from '../lib/dates'
import { useSheetDrag } from '../lib/useSheetDrag'

import { PRINCIPES as PRINCIPES_SITE } from '../data/race'

/* Les quatre principes du site — rappelés sur chaque fiche de sortie. */
const PRINCIPES = PRINCIPES_SITE.map((p) => p.titre)

export default function EventSheet({ id, onClose }) {
  const { joined, toggleJoin, eventKudos, toggleEventKudos, openMember, contacted, contactMember, showToast } = useApp()
  const drag = useSheetDrag(onClose)
  const e = EVENTS.find((x) => x.id === id)
  if (!e) return null
  const k = eventKudos[e.id]
  const isJoined = joined[e.id]
  const others = e.attendees.filter((n) => n !== e.organizer)
  const d = formatEventDate(e.date)

  const facts = [
    { icon: 'calendar', text: d.full },
    { icon: 'clock', text: e.time },
    { icon: 'route', text: e.distance },
    { icon: 'activity', text: `Allure de conversation · ${e.pace}` },
    { icon: 'mapPin', text: e.place },
  ]

  return (
    <div className="absolute inset-0 z-40">
      <div className="absolute inset-0 animate-fadeIn bg-voile" onClick={onClose} />
      <div style={drag.style} className="animate-sheetIn absolute inset-x-0 bottom-0 mx-auto flex max-h-[88dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-3xl bg-surface">
        {/* Carte du parcours */}
        <div className="relative h-48 shrink-0 bg-surface-2">
          {e.route ? <RouteMap route={e.route} className="h-full w-full" /> : <div className="absolute inset-0 surface-hero" />}
          <div {...drag.handleProps} className="absolute left-1/2 top-0 z-[500] flex h-9 w-24 -translate-x-1/2 items-center justify-center" aria-hidden="true">
            <div className="mt-2.5 h-1.5 w-12 rounded-full bg-craie/80" />
          </div>
          <button onClick={onClose} className="absolute right-3 top-3 z-[500] rond bg-craie tap" aria-label="Fermer">
            <Icon name="x" className="h-5 w-5" />
          </button>
          <span className="pointer-events-none absolute left-4 top-3 z-[500] bg-craie/85 px-2.5 py-1 text-[.6875rem] font-semibold text-fg-soft backdrop-blur">
            {d.relative} · {e.time}
            {e.tag && <span className="ml-1 text-brand-500">{e.tag}</span>}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-4 pt-4">
          <span className="titre-section">Une sortie du réseau</span>
          <h2 className="titre mt-2 text-[1.25rem] leading-tight text-fg">{e.title}</h2>

          <div className="mt-3 flex items-center gap-3">
            <Avatar name={e.organizer} size="md" onClick={() => openMember(e.organizer)} />
            <div className="min-w-0 flex-1">
              <button onClick={() => openMember(e.organizer)} className="block max-w-full truncate text-left font-semibold text-fg">Hôte · {e.organizer}</button>
              <div className="truncate text-[.75rem] text-fg-muted">Mène l'allure, ouvre le café</div>
            </div>
            <button
              onClick={() => toggleEventKudos(e.id)}
              aria-pressed={k.liked}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold tap ${
                k.liked ? 'bg-brand-500 text-craie' : 'bg-surface-2 text-fg-muted'
              }`}
            >
              <Icon name="thumbsUp" className="h-4 w-4" filled={k.liked} />
              Bien couru <span className="tabular-nums">{k.count}</span>
            </button>
          </div>

          {/* Les faits : jour · heure · distance · allure de conversation · lieu */}
          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[.8125rem] text-fg-soft">
            {facts.map((f, i) => (
              <span key={f.text} className="inline-flex items-center gap-1.5">
                {i > 0 && <span className="mr-0.5 text-fg-faint">·</span>}
                <Icon name={f.icon} className="h-4 w-4 text-brand-500" />
                <span className="font-semibold text-fg">{f.text}</span>
              </span>
            ))}
            <span className="bg-surface-2 px-2 py-0.5 text-[.6875rem] font-semibold text-brand-500">{d.relative}</span>
            <span className="text-[.75rem] text-fg-muted">{e.level}</span>
          </div>

          <button
            onClick={() => showToast('Itinéraire bientôt disponible')}
            className="mt-3 flex w-full items-center gap-2 bg-surface-soft px-3.5 py-3 text-left tap"
          >
            <Icon name="mapPin" className="h-5 w-5 shrink-0 text-brand-500" />
            <span className="flex-1 text-sm font-semibold text-fg">Départ · {e.place}</span>
            <span className="text-xs font-semibold text-brand-500">Itinéraire</span>
          </button>

          {/* Les quatre principes */}
          <p className="mt-3 font-mono text-[.625rem] uppercase leading-relaxed tracking-mono text-fg-muted">
            {PRINCIPES.map((p, i) => (
              <span key={p}>
                {i > 0 && <span className="mx-1.5 text-brand-500">·</span>}
                {p}
              </span>
            ))}
          </p>

          {e.description && (
            <div className="mt-4">
              <div className="mb-1.5 flex items-center gap-1.5 tmark sans">
                <Icon name="coffee" className="h-3.5 w-3.5 text-brand-500" /> On parle pendant · café d'arrivée
              </div>
              <p className="text-[.875rem] leading-relaxed text-fg-soft">{e.description}</p>
            </div>
          )}

          <div className="mt-5">
            <div className="mb-2 flex items-center gap-1.5 tmark sans">
              <Icon name="users" className="h-3.5 w-3.5" /> Qui vient · {e.participants}
            </div>
            <div className="space-y-2">
              {others.map((name) => (
                <div key={name} className="flex items-center gap-3 border border-line bg-surface p-2.5">
                  <Avatar name={name} size="sm" onClick={() => openMember(name)} />
                  <button onClick={() => openMember(name)} className="min-w-0 flex-1 truncate text-left text-sm font-semibold text-fg">{name}</button>
                  <button
                    onClick={() => contactMember(name)}
                    className={`shrink-0 px-3 py-1.5 text-xs font-semibold tap ${
                      contacted[name] ? 'tag on' : 'btn btn-impact btn-sm'
                    }`}
                  >
                    {contacted[name] ? 'Proposée' : 'Rencontrer'}
                  </button>
                </div>
              ))}
              {e.participants > others.length && (
                <p className="pt-1 text-center text-xs text-fg-muted">+ {e.participants - others.length} autres inscrit·es</p>
              )}
            </div>
          </div>
        </div>

        <div className="glass flex shrink-0 items-center gap-2 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            onClick={() => toggleJoin(e.id)}
            className={`flex-1 ${isJoined ? 'btn btn-encre' : 'btn btn-impact'}`}
          >
            <span>{isJoined ? 'Inscrit·e' : "J'y serai"}</span><span className="arr">→</span>
          </button>
          <button
            onClick={() => showToast(`Dans ton agenda · ${d.full}`)}
            className="grid h-12 w-12 shrink-0 place-items-center border border-line-strong text-fg-soft tap"
            aria-label="Ajouter à ton agenda"
          >
            <Icon name="calendar" className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
