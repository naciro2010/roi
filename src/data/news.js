/* ==========================================================================
   LES NOUVELLES DE R.O.I — la voix de l'organisation.

   C'est la première vocation de l'app : entre deux éditions, on ne laisse
   pas les gens sans nouvelles. Le parcours, les vagues, le programme, ce que
   l'édition précédente a produit. Une nouvelle = un fait, une date, et ce
   que ça change pour toi. Jamais de communiqué.

   `categorie` : 'course' (l'épreuve) · 'reseau' (ce que ça produit) ·
   'pratique' (ce qu'il faut savoir faire). `epingle` remonte en tête.
   ========================================================================== */

export const CATEGORIES = {
  course: { label: 'La course', icon: 'flag' },
  reseau: { label: 'Le réseau', icon: 'users' },
  pratique: { label: 'Pratique', icon: 'shield' },
}

/* Les nouvelles reprennent ce que le site annonce (runoninvestment.com), aux mêmes
   dates et dans les mêmes termes. Aucun chiffre d'inscrits, aucune édition
   passée : l'Édition 01 est la première. */
export const NEWS = [
  {
    id: 'a5',
    date: '2026-12-17',
    categorie: 'course',
    titre: 'Les parcours se dessinent',
    chapo: 'Le 5 km tourne autour de l’Arena et du parc André-Malraux. Le 10 km file par les Terrasses de Nanterre jusqu’aux bords de Seine.',
    texte:
      'Les tracés passent par les parcs et les espaces piétons plutôt que par les boulevards, et restent dans les Hauts-de-Seine. Ils sont envisagés, pas encore autorisés : Paris La Défense et la préfecture ont le dernier mot.\n\nCe qui change pour toi : on court entre les tours et sous les arbres, et on finit dans la Plenitude Arena, le nouveau nom de Paris La Défense Arena. Le tracé définitif arrive dans l’app dès qu’il est validé.',
  },
  {
    id: 'a6',
    date: '2026-12-17',
    categorie: 'pratique',
    titre: 'Une course zéro plastique',
    chapo: 'Gobelets réutilisables, tri des déchets, médaille en bois. Et une course qu’on rejoint en métro ou en RER.',
    texte:
      'Des meneurs d’allure tiennent chaque rythme : il suffit de les suivre. Le village propose vestiaires, consignes et un échauffement collectif ; parcours et village sont accessibles aux personnes en situation de handicap.\n\nCe qui change pour toi : retire ton dossard la veille ou l’avant-veille à La Défense pour arriver le matin sans attendre. Après la ligne, tes photos, tes vidéos, tes statistiques et les classements par entreprise t’attendent dans l’app.',
  },
  {
    id: 'a1',
    date: '2026-12-01',
    categorie: 'pratique',
    epingle: true,
    titre: 'Les préinscriptions sont ouvertes',
    chapo: 'Une minute sur le site, sans paiement. Tu réserves ton dossard et tu bloques le tarif de la vague en cours.',
    texte:
      'La préinscription se fait sur runoninvestment.com : ton prénom, ton métier, ton entreprise, ta distance, ce que tu viens chercher. Rien à régler aujourd’hui : le paiement te sera demandé une fois ton dossier validé.\n\nCe qui change pour toi : ta préinscription ouvre l’app sur ton profil, déjà rempli. Tu peux aussi parrainer quelqu’un depuis ton profil : avec ton invitation, il n’a pas d’autre justificatif à fournir.',
  },
  {
    id: 'a2',
    date: '2026-12-01',
    categorie: 'pratique',
    titre: 'Vague Régulier : 400 € jusqu’au 31 janvier 2027',
    chapo: '500 € à partir de février 2027. Que tu coures le 5 km, le 10 km ou le semi-marathon, le tarif est identique.',
    texte:
      'Trois vagues tarifaires : Early Bird à 350 € (clôturée le 30 novembre 2026), Régulier à 400 € jusqu’au 31 janvier 2027, puis la dernière vague à 500 € à partir de février 2027.\n\nCe qui change pour toi : te préinscrire bloque le prix de la vague en cours. Ton dossard comprend la course, l’accès à l’Arena, le déjeuner, les rendez-vous de l’après-midi, le cocktail du soir et l’application.',
  },
  {
    id: 'a3',
    date: '2026-11-19',
    categorie: 'course',
    titre: 'Des départs échelonnés pour arriver ensemble',
    chapo: 'Les longues distances s’élancent en premier : tout le monde franchit la ligne entre 11 h et 11 h 30.',
    texte:
      'Départ au pied de la Grande Arche, arrivée à l’intérieur de l’Arena. 5 km, 10 km ou semi-marathon : chaque sas part à l’heure qui le fait arriver dans la même demi-heure que les autres.\n\nCe qui change pour toi : ton sas dépend du temps visé que tu indiques en complétant ton dossier sur le site. Les horaires sont indicatifs ; le programme définitif est envoyé aux participants admis avant la course.',
  },
  {
    id: 'a4',
    date: '2026-11-19',
    categorie: 'reseau',
    titre: 'Des rendez-vous choisis, jamais subis',
    chapo: 'Un rendez-vous est confirmé quand l’autre personne valide aussi. Une demande sans réponse expire sans alerte.',
    texte:
      'L’après-midi, tu demandes un créneau depuis l’app en précisant ton objectif : recruter, lever des fonds, trouver des clients, t’associer, échanger entre pairs. Une demande restée sans réponse expire sans alerte : personne n’a à se justifier.\n\nCe qui change pour toi : tes coordonnées restent masquées tant que tu ne décides pas de les partager. Un rendez-vous fixe une heure et une borne ; sa durée est libre.',
  },
]

/* Les nouvelles, épinglées d'abord, puis de la plus récente à la plus ancienne. */
export const NOUVELLES = [...NEWS].sort((a, b) => (b.epingle ? 1 : 0) - (a.epingle ? 1 : 0) || b.date.localeCompare(a.date))

export const nouvelleById = (id) => NEWS.find((n) => n.id === id)

/* « Il y a 4 jours » · « 12 sept. » — la date d'une nouvelle, courte. */
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
export function dateNouvelle(iso, now = new Date()) {
  const d = new Date(`${iso}T00:00:00`)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const jours = Math.round((today - d) / 86400000)
  if (jours <= 0) return 'aujourd’hui'
  if (jours === 1) return 'hier'
  if (jours < 7) return `il y a ${jours} jours`
  if (jours < 30) return `il y a ${Math.round(jours / 7)} sem.`
  return `${d.getDate()} ${MOIS[d.getMonth()]}`
}
