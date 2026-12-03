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

/* Les nouvelles reprennent ce que le site annonce (runoninvest.fr), aux mêmes
   dates et dans les mêmes termes. Aucun chiffre d'inscrits, aucune édition
   passée : l'Édition 01 est la première. */
export const NEWS = [
  {
    id: 'a1',
    date: '2026-12-01',
    categorie: 'pratique',
    epingle: true,
    titre: 'Les préinscriptions sont ouvertes',
    chapo: 'Une minute sur le site, sans paiement ni engagement. Elle garde ta place et le tarif de la vague en cours.',
    texte:
      'La préinscription se fait sur runoninvest.fr : ton prénom, ton métier, ton entreprise, ta distance, ce que tu viens chercher. Rien à payer : le paiement n’intervient qu’après la validation de ton dossier.\n\nCe qui change pour toi : ta préinscription ouvre l’app sur ton profil, déjà rempli. Tu peux aussi inviter quelqu’un depuis ton profil : ton invitation lui tient lieu de justificatif.',
  },
  {
    id: 'a2',
    date: '2026-12-01',
    categorie: 'pratique',
    titre: 'La vague Régulier court jusqu’au 31 janvier 2027',
    chapo: '400 € jusqu’au 31 janvier 2027, 500 € ensuite. Le tarif est le même pour les trois distances.',
    texte:
      'Trois vagues, un tarif qui augmente : Early Bird à 350 € (close depuis le 30 novembre 2026), Régulier à 400 € jusqu’au 31 janvier 2027, Last Call à 500 € de février 2027 au jour de la course.\n\nCe qui change pour toi : te préinscrire garde le tarif de la vague en cours. Le dossard couvre la journée entière : la course, l’arrivée dans l’Arena, le déjeuner et tout l’après-midi.',
  },
  {
    id: 'a3',
    date: '2026-11-19',
    categorie: 'course',
    titre: 'Départs échelonnés, arrivée commune',
    chapo: 'Les distances longues et les allures lentes partent en premier : toutes les arrivées tombent entre 11 h et 11 h 30.',
    texte:
      'Départ au pied de la Grande Arche, arrivée à l’intérieur de la Plénitude Arena. 5 km, 10 km ou semi-marathon : chaque sas part à l’heure qui le fait arriver dans la même demi-heure que les autres.\n\nCe qui change pour toi : ton sas dépend du temps visé que tu indiques en complétant ton dossier sur le site. Les horaires sont indicatifs ; le programme définitif est envoyé aux participants admis avant la course.',
  },
  {
    id: 'a4',
    date: '2026-11-19',
    categorie: 'reseau',
    titre: 'Rien ne s’ouvre sans l’accord des deux',
    chapo: 'Un rendez-vous n’existe que si l’autre personne l’accepte. Un refus ne se voit pas.',
    texte:
      'L’après-midi, tu proposes un rendez-vous depuis l’app, avec son objet : recruter, lever, vendre, t’associer, échanger entre pairs. Une demande non acceptée expire sans notification : personne n’a à se justifier.\n\nCe qui change pour toi : tes coordonnées restent privées tant que tu ne les partages pas. Un rendez-vous, c’est un lieu et une heure ; l’échange dure le temps qu’il faut.',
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
