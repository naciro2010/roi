import { useApp } from '../AppContext'
import Icon from '../components/Icon'
import { Avatar } from '../components/Avatar'
import { CONVERSATIONS } from '../data/messages'
import { personFor } from '../data/network'

/* La barre de saisie : une pilule, et un bouton d'envoi rond orange.
   Entrée vaut envoi. */
function Composer({ draft, setDraft, onSend, verrouille, onReprendre }) {
  if (verrouille) {
    return (
      <button
        onClick={onReprendre}
        className="flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-surface py-3 pl-4 pr-5 text-left tap"
      >
        <Icon name="lock" className="h-4.5 w-4.5 shrink-0 text-fg-faint" />
        <span className="min-w-0 flex-1 text-t3 text-fg-muted">Abonnement expiré — tu peux lire, pas répondre.</span>
        <span className="shrink-0 text-t2 font-semibold text-brand-500">Reprendre</span>
      </button>
    )
  }
  return (
    <div className="flex shrink-0 items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-4 pr-1">
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSend()}
        placeholder="Écrire un message…"
        className="min-h-cible min-w-0 flex-1 border-0 bg-transparent p-0 text-t4 outline-none"
      />
      <button
        onClick={onSend}
        disabled={!draft.trim()}
        className="grid h-cible w-cible shrink-0 place-items-center rounded-full bg-brand-500 text-craie tap disabled:opacity-40"
        aria-label="Envoyer"
      >
        <Icon name="send" className="h-4.5 w-4.5" />
      </button>
    </div>
  )
}

/* Une bulle : les tiennes en encre, les leurs sur le fond surface. Le coin
   bas du côté de l'expéditeur est resserré à 6 px. */
function Bulle({ mine, children }) {
  return (
    <span
      className={`bulle max-w-bulle px-4 py-3 text-t3 leading-snug ${
        mine ? 'bulle-moi bg-encre text-craie' : 'bg-surface text-fg-soft'
      }`}
    >
      {children}
    </span>
  )
}

/* L'en-tête d'une conversation ouverte : retour, avatar, nom, titre. */
function EnTete({ onBack, avatar, titre, sous, onOpen }) {
  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-line-soft pb-3.5">
      <button onClick={onBack} className="rond tap" aria-label="Retour">
        <Icon name="arrowLeft" className="h-4.5 w-4.5" />
      </button>
      {avatar}
      <button onClick={onOpen} className="min-h-cible min-w-0 text-left" disabled={!onOpen}>
        <span className="block truncate text-t4 font-semibold text-fg">{titre}</span>
        <span className="block truncate text-t2 text-fg-faint">{sous}</span>
      </button>
    </div>
  )
}

export default function Messages() {
  const {
    openConv, openGroup, openChat, openGroupChat, closeChat,
    threads, draft, setDraft, sendMessage, convRead,
    groups, groupThreads, groupRead, openMember, lectureSeule, openPlans,
    bloques,
  } = useApp()

  /* --- Une conversation en tête à tête --- */
  if (openConv) {
    const conv = CONVERSATIONS.find((c) => c.id === openConv)
    const msgs = threads[openConv] || []
    return (
      <div className="flex h-full flex-col px-5 pb-5 pt-2">
        <EnTete
          onBack={closeChat}
          avatar={<Avatar name={conv.name} size="md" onClick={() => openMember(conv.name)} />}
          titre={conv.name}
          sous={personFor(conv.name).title}
          onOpen={() => openMember(conv.name)}
        />
        <div className="no-scrollbar flex flex-1 flex-col gap-2.5 overflow-y-auto py-4">
          {msgs.map((m, i) => (
            <div key={i} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
              <Bulle mine={m.from === 'me'}>{m.text}</Bulle>
            </div>
          ))}
        </div>
        <Composer draft={draft} setDraft={setDraft} onSend={sendMessage} verrouille={lectureSeule} onReprendre={openPlans} />
      </div>
    )
  }

  /* --- Un groupe de sortie --- */
  if (openGroup) {
    const grp = groups.find((g) => g.id === openGroup)
    const msgs = groupThreads[openGroup] || []
    return (
      <div className="flex h-full flex-col px-5 pb-5 pt-2">
        <EnTete
          onBack={closeChat}
          avatar={<span className="ico"><Icon name="users" className="h-4.5 w-4.5" /></span>}
          titre={grp.name}
          sous={`${grp.members} membres`}
        />
        <div className="no-scrollbar flex flex-1 flex-col gap-2.5 overflow-y-auto py-4">
          {msgs.length === 0 && (
            <p className="py-10 text-center text-t3 text-fg-faint">Ouvre la conversation du groupe.</p>
          )}
          {msgs.map((m, i) => {
            const mine = m.from === 'me'
            const montreNom = !mine && msgs[i - 1]?.from !== m.from
            return (
              <div key={i} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                {montreNom && <span className="mb-1 ml-1 text-t2 text-fg-faint">{m.from.split(' ')[0]}</span>}
                <Bulle mine={mine}>{m.text}</Bulle>
              </div>
            )
          })}
        </div>
        <Composer draft={draft} setDraft={setDraft} onSend={sendMessage} verrouille={lectureSeule} onReprendre={openPlans} />
      </div>
    )
  }

  /* --- La liste : les conversations, puis les groupes, au même gabarit --- */
  const lignes = [
    ...CONVERSATIONS.filter((c) => !bloques.includes(c.name)).map((c) => {
      const thread = threads[c.id] || []
      const last = thread[thread.length - 1]
      return {
        key: c.id,
        name: c.name,
        avatar: <Avatar name={c.name} size="lg" />,
        extrait: last ? `${last.from === 'me' ? 'Toi : ' : ''}${last.text}` : c.last,
        time: c.time,
        unread: c.unread && !convRead[c.id],
        open: () => openChat(c.id),
      }
    }),
    ...groups.map((g) => {
      const thread = groupThreads[g.id] || []
      const last = thread[thread.length - 1]
      return {
        key: g.id,
        name: g.name,
        avatar: <span className="ico h-12 w-12"><Icon name="users" className="h-4.5 w-4.5" /></span>,
        extrait: last ? `${last.from === 'me' ? 'Toi' : last.from.split(' ')[0]} : ${last.text}` : g.topic,
        time: g.time,
        unread: g.unread > 0 && !groupRead[g.id],
        open: () => openGroupChat(g.id),
      }
    }),
  ]

  return (
    <div className="animate-screenIn no-scrollbar h-full overflow-y-auto px-5 pb-7 pt-2">
      <h1 className="text-t7">Messages</h1>
      <p className="mt-1.5 text-t3 leading-normal text-fg-muted">Tes conversations, et les groupes de sortie.</p>

      <div className="mt-5 flex flex-col">
        {lignes.map((l) => (
          <button
            key={l.key}
            onClick={l.open}
            className="flex items-center gap-3.5 border-b border-line-soft px-1 py-3.5 text-left tap"
          >
            {l.avatar}
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2">
                <span className={`min-w-0 flex-1 truncate text-t4 ${l.unread ? 'font-semibold' : 'font-medium'}`}>
                  {l.name}
                </span>
                <span className="shrink-0 text-t2 text-fg-faint">{l.time}</span>
              </span>
              <span className={`mt-0.5 block truncate text-t2 ${l.unread ? 'font-semibold text-fg' : 'text-fg-faint'}`}>
                {l.extrait}
              </span>
            </span>
            {l.unread && <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-hidden />}
          </button>
        ))}
      </div>
    </div>
  )
}
