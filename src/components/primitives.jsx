import Icon from './Icon'

/* Les briques partagées de l'interface. Règle de l'app : tout ce qui est ici
   se lit sans mode d'emploi. Pas de score en anneau, pas de mini-graphe de
   compatibilité, pas de jauge dont personne ne connaît l'échelle — un
   chiffre est accompagné de ce qu'il veut dire, ou il n'est pas affiché.

   Depuis la refonte, l'apparence change mais l'API ne bouge pas : les écrans
   continuent de consommer ces composants tels quels. */

/* La carte de contenu : la craie cernée d'un filet d'encre, angles droits. */
export function Card({ as: Tag = 'div', className = '', children, ...props }) {
  return (
    <Tag className={`rounded-xl border border-line bg-surface shadow-card ${className}`} {...props}>
      {children}
    </Tag>
  )
}

/* Les boutons sont des classes (index.css) : `btn` + une couleur (`btn-impact`,
   `btn-encre`, `btn-ghost`, `btn-fait`), et `btn-sm` pour la petite taille.
   Deux hauteurs seulement : 52 px, et 44 px. */

/* La puce : une pilule d'information ou de filtre. */
export function Chip({ on = false, className = '', children, ...props }) {
  const Tag = props.onClick ? 'button' : 'span'
  return (
    <Tag
      className={`puce ${on ? 'on' : ''} ${props.onClick ? 'tap' : ''} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  )
}

/* Étiquette d'information (ce que quelqu'un apporte, un état). */
export function Badge({ dot = false, on = false, className = '', children }) {
  return (
    <span className={`tag ${on ? 'on' : ''} ${className}`}>
      {dot && <b>■</b>}
      {children}
    </span>
  )
}

/* Jauge : un filet qui se remplit d'orange. Toujours accompagnée d'une
   phrase qui dit ce qui reste à faire — jamais seule. */
export function ProgressBar({ value, total, className = 'bg-craie-2', barClassName = 'bg-brand-500' }) {
  const pct = Math.min(100, Math.round((value / total) * 100))
  return (
    <div className={`h-1 w-full overflow-hidden rounded-full ${className}`}>
      <div className={`h-full rounded-full ${barClassName} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  )
}

/* Le logotype ROI, le même que sur le site : R et I en Archivo 900 étendu,
   O en piste d'athlétisme à trois couloirs. Il prend la couleur du texte
   (`light` : craie, sur un fond encre ou terracotta). Sa hauteur est celle de
   `.logo-roi` ; `grand` le monte d'un cran. */
export function Logo({ light = false, grand = false }) {
  return (
    <svg
      className={`logo-roi ${grand ? 'h-6' : ''} ${light ? 'text-craie' : 'text-encre'}`}
      viewBox="0 0 2243 688"
      role="img"
      aria-label="ROI"
    >
      <path d="M0 688V0H596Q673 0 724.5 32Q776 64 802 116Q828 168 828 228Q828 297 797.5 350.5Q767 404 708 436L844 688H565L461 473H247V688ZM247 302H509Q537 302 556 284.5Q575 267 575 236Q575 215 566 200.5Q557 186 542.5 178.5Q528 171 509 171H247Z" />
      <g className="piste" strokeWidth="57">
        <rect x="917.5" y="28.5" width="1005" height="631" rx="315.5" />
        <rect x="1012.5" y="123.5" width="815" height="441" rx="220.5" />
        <rect x="1107.5" y="218.5" width="625" height="251" rx="125.5" />
      </g>
      <path d="M1996 0h247v688h-247z" />
    </svg>
  )
}

/* Le palier d'abonnement, près du nom (rien pour le palier Membre). */
export function PlanBadge({ plan, className = '' }) {
  if (!plan || plan === 'membre') return null
  return (
    <span className={`tag impact ${className}`}>
      {plan === 'cercle' ? 'Cercle' : 'Premium'}
    </span>
  )
}

/* Titre de section : 13 px, gras, capitales, béton. `help` explique en une
   phrase à quoi sert ce qu'il y a dessous. */
export function SectionTitle({ children, action, onAction, help }) {
  return (
    <div className="mb-2.5">
      <div className="flex items-end justify-between gap-3">
        <h2 className="titre-section">{children}</h2>
        {action && (
          <button onClick={onAction} className="-my-3 -mr-2 flex min-h-cible shrink-0 items-center px-2 text-t2 font-semibold text-brand-500 tap">
            {action}
          </button>
        )}
      </div>
      {help && <p className="aide mt-1.5 text-t2">{help}</p>}
    </div>
  )
}

/* Une action mise en avant : une pastille, un libellé, une phrase qui dit ce
   qui se passe si on appuie, un chevron. Le motif de base de toute l'app.
   `plein` réservait autrefois un fond encre ; la pastille est désormais
   neutre, sauf `marque` qui la passe en orange (une seule par écran). */
export function Action({ icon, label, detail, onClick, plein = false, marque, className = '' }) {
  const accent = !!marque
  return (
    <button onClick={onClick} className={`lien-bloc tap ${className}`}>
      {icon && (
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${
            accent ? 'bg-brand-500 text-craie' : 'bg-craie-2 text-fg'
          }`}
        >
          <Icon name={icon} className="h-4.5 w-4.5" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-t4 font-semibold leading-snug text-fg">{label}</span>
        {detail && <span className="mt-0.5 block text-t2 leading-snug text-fg-muted">{detail}</span>}
      </span>
      <Icon name="chevronRight" className="h-4.5 w-4.5 shrink-0 text-fg-faint" />
    </button>
  )
}

/* Un chiffre et ce qu'il veut dire. Le label est une phrase, pas une
   abréviation : « personnes rencontrées », pas « RDV ». */
export function Chiffre({ value, label, suffix, grand = false }) {
  return (
    <div>
      <div className={`font-medium leading-none tracking-titre tabular-nums ${grand ? 'text-t8' : 'text-t7'}`}>
        {value}{suffix && <small className="ml-1 align-top text-t2 font-normal text-fg-faint">{suffix}</small>}
      </div>
      <div className="mt-2 text-t2 leading-snug text-fg-muted">{label}</div>
    </div>
  )
}

/* Une tuile de stat : le chiffre, ce qu'il veut dire, dans une carte. */
export function Tuile({ value, label, grand = false }) {
  return (
    <div className="rounded-lg border border-line bg-surface px-3.5 py-4">
      <Chiffre value={value} label={label} grand={grand} />
    </div>
  )
}

/* Fiche clé / valeur. rows = [[clé, valeur, note?]] */
export function Fiche({ rows, className = '' }) {
  return (
    <dl className={`fiche ${className}`}>
      {rows.map(([k, v, note]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}{note && <small>{note}</small>}</dd>
        </div>
      ))}
    </dl>
  )
}
