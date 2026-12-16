/* ==========================================================================
   LE PLAN D'ENTRAÎNEMENT — le moteur.

   Tu donnes ta distance, ton objectif, où tu en es et les jours où tu peux
   courir : le plan dit quoi courir chaque semaine, jusqu'à la ligne. Il se
   règle ensuite tout seul, sur deux choses que tu lui dis après chaque
   séance : si tu l'as faite, et comment c'était.

   Tout est calculé ici, sans réseau et sans état : les mêmes réglages et le
   même suivi redonnent toujours le même plan. L'écran ne garde donc que les
   réglages, le suivi et les séances déplacées (voir App.jsx, clé
   `entrainement`).

   Les jours vont de 0 (lundi) à 6 (dimanche). Les allures sont en secondes
   par kilomètre, les durées de bloc en secondes.
   ========================================================================== */

export const KM = { 5: 5, 10: 10, 21: 21.0975 }
export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
export const JOURS_COURTS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

/* Sans chrono récent : trois réponses, trois points de départ. Le ressenti
   des premières séances corrige ensuite. */
export const NIVEAUX = [
  { id: 'debute', label: 'Je débute', detail: 'Tu cours rarement, ou tu reprends.', vma: 9.5 },
  { id: 'parfois', label: 'Je cours de temps en temps', detail: 'Une sortie par semaine, à peu près.', vma: 11.5 },
  { id: 'regulier', label: 'Je cours chaque semaine', detail: 'Deux sorties ou plus, depuis des mois.', vma: 13.5 },
]

/* Les phases, de la ligne vers aujourd'hui. `semaines` par distance : ce que
   chaque phase occupe avant la course ; tout ce qui reste avant est « bases ». */
export const PHASES = {
  bases: { label: 'Les bases', texte: 'Courir régulièrement, sans forcer. C’est ce qui rend la suite possible.' },
  developpement: { label: 'Le développement', texte: 'Du fractionné et du seuil : tu gagnes de la vitesse et du souffle.' },
  specifique: { label: 'L’allure de course', texte: 'Tu apprends l’allure du jour J, sur des blocs de plus en plus longs.' },
  affutage: { label: 'L’affûtage', texte: 'On allège pour arriver frais sur la ligne. Le travail est fait.' },
}
const DECOUPAGE = {
  5: { affutage: 1, specifique: 4, developpement: 4, ef: 45, longue: [35, 60] },
  10: { affutage: 2, specifique: 5, developpement: 5, ef: 50, longue: [45, 80] },
  21: { affutage: 2, specifique: 6, developpement: 6, ef: 60, longue: [55, 120] },
}

/* Les zones d'allure, en part de la VMA (du plus lent au plus rapide). */
const ZONES = {
  conversation: { label: 'Allure de conversation', pct: [0.62, 0.72], texte: 'Tu peux parler en phrases entières.' },
  longue: { label: 'Sortie longue', pct: [0.62, 0.7], texte: 'La même aisance, plus longtemps.' },
  seuil: { label: 'Seuil', pct: [0.83, 0.88], texte: 'Soutenu mais tenable : quelques mots, pas une phrase.' },
  vif: { label: 'Vif', pct: [0.88, 0.92], texte: 'Un cran au-dessus du seuil, sur des efforts courts.' },
  vmaLongue: { label: 'Fractionné long', pct: [0.92, 0.97], texte: 'Dur, sur deux à trois minutes.' },
  vma: { label: 'Fractionné court', pct: [1.0, 1.05], texte: 'Très vite, très court.' },
}
/* Sans objectif de chrono, l'allure de course est celle qui laisse du souffle. */
const PCT_FINIR = { 5: 0.84, 10: 0.8, 21: 0.75 }

/* -------------------------------------------------------------------- dates */

export function iso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
export function lire(s) {
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}
export function plusJours(s, n) {
  const d = lire(s)
  d.setDate(d.getDate() + n)
  return iso(d)
}
/* 0 = lundi … 6 = dimanche */
export const jourDe = (s) => (lire(s).getDay() + 6) % 7
export const lundiDe = (s) => plusJours(s, -jourDe(s))
const ecartJours = (a, b) => Math.round((lire(b) - lire(a)) / 86400000)
export const aujourdhui = () => iso(new Date())

export function dateCourte(s) {
  const d = lire(s)
  return `${d.getDate()} ${MOIS[d.getMonth()]}`
}
export function jourEtDate(s, ref = aujourdhui()) {
  const e = ecartJours(ref, s)
  if (e === 0) return 'Aujourd’hui'
  if (e === 1) return 'Demain'
  if (e === -1) return 'Hier'
  return `${JOURS[jourDe(s)]} ${dateCourte(s)}`
}

/* ------------------------------------------------------------------ formats */

export function allure(sec) {
  const s = Math.round(sec)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
export const fourchette = (z) => (z ? `${allure(z.min)} à ${allure(z.max)} /km` : '')
export function duree(min) {
  const m = Math.round(min)
  if (m < 60) return `${m} min`
  return m % 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m / 60} h`
}
const dureeSec = (s) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60}` : `${s / 60} min`)
const metres = (m) => (m >= 1000 && m % 1000 === 0 ? `${m / 1000} km` : `${m} m`)
export function chrono(sec) {
  const s = Math.round(sec)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`
}
export const kmTexte = (km) => String(Math.round(km * 10) / 10).replace('.', ',')

/* « 52:18 », « 1:45:00 », « 1h45 », « 52 » (des minutes) → secondes, ou null. */
export function lireChrono(texte) {
  const t = String(texte || '').trim().toLowerCase().replace(/\s+/g, '')
  if (!t) return null
  let p
  if (/^\d+h\d*$/.test(t)) {
    const [h, m] = t.split('h')
    p = [Number(h), Number(m || 0), 0]
  } else if (/^\d+([:'.]\d{1,2}){0,2}$/.test(t)) {
    p = t.split(/[:'.]/).map(Number)
    if (p.length === 1) p = [0, p[0], 0]
    else if (p.length === 2) p = [0, p[0], p[1]]
  } else return null
  if (p[1] > 59 && p[0] > 0) return null
  if (p[2] > 59) return null
  const s = p[0] * 3600 + p[1] * 60 + p[2]
  return s > 0 ? s : null
}

/* ----------------------------------------------------------- niveau et allures */

/* La part de sa VMA qu'on tient pendant `min` minutes : 100 % sur six minutes,
   environ 90 % sur quarante, 85 % sur une heure et demie. */
function tenue(min) {
  return min <= 6 ? 1 : Math.max(0.6, 1 - 0.0535 * Math.log(min / 6))
}

/* La VMA (km/h) : depuis un chrono récent, sinon depuis le niveau déclaré. */
export function vmaDe(reglages) {
  const ref = reglages.reference
  if (ref?.sec > 0 && ref?.km > 0) {
    const v = ref.km / (ref.sec / 3600)
    return Math.min(24, Math.max(7, v / tenue(ref.sec / 60)))
  }
  return (NIVEAUX.find((n) => n.id === reglages.niveau) || NIVEAUX[1]).vma
}

/* Le chrono qu'on peut attendre aujourd'hui sur `km`, en secondes. */
export function chronoPrevu(vma, km) {
  let h = km / (vma * 0.85)
  for (let i = 0; i < 24; i++) h = km / (vma * tenue(h * 60))
  return h * 3600
}

/* Ce que le suivi dit de ta forme : chaque « facile » accélère un peu tes
   allures, chaque « dur » les ralentit un peu plus. Borné à 6 %. */
export function forme(suivi = {}) {
  let c = 0
  Object.values(suivi).forEach((s) => {
    if (s.etat !== 'fait') return
    if (s.ressenti === 'facile') c += 0.005
    else if (s.ressenti === 'dur') c -= 0.0075
  })
  return Math.max(-0.06, Math.min(0.06, c))
}

/* Les allures du plan, par zone : { min, max } en s/km (min = le plus rapide). */
export function alluresDe(reglages, suivi) {
  const vma = vmaDe(reglages) * (1 + forme(suivi))
  const z = {}
  Object.entries(ZONES).forEach(([id, def]) => {
    z[id] = { id, label: def.label, texte: def.texte, min: 3600 / (vma * def.pct[1]), max: 3600 / (vma * def.pct[0]) }
  })
  const km = KM[reglages.distance] || 10
  const cible = reglages.objectif === 'chrono' && reglages.cible > 0
    ? reglages.cible / km
    : 3600 / (vma * PCT_FINIR[reglages.distance])
  z.course = {
    id: 'course', label: 'Allure de course',
    texte: reglages.objectif === 'chrono' ? 'L’allure de ton objectif.' : 'L’allure qui te laisse du souffle pour l’après-midi.',
    min: cible * 0.985, max: cible * 1.015,
  }
  return z
}

/* L'objectif de chrono est-il à portée ? Compare la cible à ce que ton niveau
   donne aujourd'hui. */
export function verdict(reglages) {
  const km = KM[reglages.distance] || 10
  const prevu = chronoPrevu(vmaDe(reglages), km)
  if (reglages.objectif !== 'chrono' || !reglages.cible) {
    return { id: 'finir', prevu, titre: 'Finir avec du souffle', texte: `Aujourd’hui, tu vaux autour de ${chrono(prevu)} sur ${kmTexte(km)} km. Le plan vise la ligne, pas le chrono.` }
  }
  const r = reglages.cible / prevu
  if (r >= 1) return { id: 'large', prevu, titre: 'À ta portée', texte: `Tu vaux déjà autour de ${chrono(prevu)}. Tu peux viser plus vite, ou garder de la marge.` }
  if (r >= 0.95) return { id: 'realiste', prevu, titre: 'Réaliste', texte: `Tu vaux autour de ${chrono(prevu)} aujourd’hui. ${chrono(reglages.cible)} se prépare bien avec ce plan.` }
  if (r >= 0.9) return { id: 'ambitieux', prevu, titre: 'Ambitieux', texte: `Tu vaux autour de ${chrono(prevu)} aujourd’hui. ${chrono(reglages.cible)} demandera de ne pas sauter de séance.` }
  return { id: 'loin', prevu, titre: 'Très loin pour l’instant', texte: `Tu vaux autour de ${chrono(prevu)} aujourd’hui. Vise plutôt ${chrono(prevu * 0.94)} : tu pourras resserrer l’objectif en route.` }
}

/* ------------------------------------------------------------ les séances */

const arrondi5 = (n) => Math.max(5, Math.round(n / 5) * 5)
const entre = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t))
const milieu = (z) => (z.min + z.max) / 2

/* Un bloc : ce qu'on court, à quelle allure, et ce que ça pèse en temps et en km. */
function bloc(nom, z, { sec, m, fois = 1, recup = 0, texte }) {
  const pas = milieu(z)
  const effort = m ? (m / 1000) * pas : sec
  const dist = m ? m / 1000 : sec / pas
  return {
    nom,
    texte,
    zone: z.id,
    allure: z.id === 'cote' ? null : { min: z.min, max: z.max },
    sec: fois * (effort + recup),
    km: fois * (dist + recup / (pas * 1.6)),
  }
}

function repetitions(z, fois, quoi, recup) {
  const effort = quoi.m ? metres(quoi.m) : dureeSec(quoi.sec)
  return bloc('Le cœur de la séance', z, {
    ...quoi, fois, recup,
    texte: `${fois} × ${effort}, ${dureeSec(recup)} de récupération en trottinant entre chaque`,
  })
}

/* Le cœur d'une séance de qualité, selon la phase et l'avancée dans la phase. */
function qualite(phase, k, dist, z, { second = false, deux = false } = {}) {
  const pick = (liste) => liste[Math.min(k, liste.length - 1)]

  if (phase === 'bases') {
    const tour = k % 3
    if (tour === 0) {
      const n = Math.min(10, 6 + Math.floor(k / 3))
      return { type: 'fartlek', titre: 'Fartlek', resume: `${n} × 1 min vif`, intention: 'Des changements de rythme courts, pour réveiller les jambes sans se fatiguer.', coeur: [repetitions(z.vif, n, { sec: 60 }, 60)] }
    }
    if (tour === 1) {
      return { type: 'fartlek', titre: 'Lignes droites', resume: '6 accélérations de 20 s', intention: 'Une sortie tranquille, avec six accélérations progressives à la fin : la foulée s’allonge.', coeur: [repetitions(z.vma, 6, { sec: 20 }, 40)] }
    }
    const n = Math.min(10, 6 + Math.floor(k / 3))
    return { type: 'fartlek', titre: 'Côtes', resume: `${n} × 30 s en côte`, intention: 'Une côte régulière, montée avec de l’élan : de la force, sans les chocs.', coeur: [bloc('Le cœur de la séance', { ...z.vmaLongue, id: 'cote' }, { sec: 30, fois: n, recup: 75, texte: `${n} × 30 s en côte, tu redescends en trottinant` })] }
  }

  if (phase === 'developpement') {
    const seuil = [
      { resume: '3 × 6 min au seuil', coeur: [repetitions(z.seuil, 3, { sec: 360 }, 120)] },
      { resume: '3 × 8 min au seuil', coeur: [repetitions(z.seuil, 3, { sec: 480 }, 120)] },
      { resume: '2 × 12 min au seuil', coeur: [repetitions(z.seuil, 2, { sec: 720 }, 180)] },
      { resume: '20 min au seuil', coeur: [bloc('Le cœur de la séance', z.seuil, { sec: 1200, texte: '20 min d’une traite, à allure régulière' })] },
    ]
    const vma = [
      { resume: '2 × 8 × 30 s / 30 s', coeur: [bloc('Le cœur de la séance', z.vma, { sec: 30, fois: 16, recup: 41, texte: '2 séries de 8 × 30 s vite / 30 s en trottinant, 3 min entre les deux séries' })] },
      { resume: '8 × 1 min vite', coeur: [repetitions(z.vma, 8, { sec: 60 }, 60)] },
      { resume: '6 × 2 min', coeur: [repetitions(z.vmaLongue, 6, { sec: 120 }, 90)] },
      { resume: '5 × 3 min', coeur: [repetitions(z.vmaLongue, 5, { sec: 180 }, 120)] },
      { resume: '2 × 10 × 30 s / 30 s', coeur: [bloc('Le cœur de la séance', z.vma, { sec: 30, fois: 20, recup: 39, texte: '2 séries de 10 × 30 s vite / 30 s en trottinant, 3 min entre les deux séries' })] },
      { resume: '6 × 3 min', coeur: [repetitions(z.vmaLongue, 6, { sec: 180 }, 120)] },
    ]
    /* Avec deux séances de qualité : fractionné puis seuil, chaque semaine.
       Avec une seule : une semaine sur deux. */
    const auSeuil = deux ? second : k % 2 === 1
    const n = deux ? k : Math.floor(k / 2)
    const s = auSeuil ? seuil[Math.min(n, seuil.length - 1)] : vma[Math.min(n, vma.length - 1)]
    return auSeuil
      ? { type: 'seuil', titre: 'Seuil', intention: 'L’allure que tu peux tenir longtemps sans exploser. C’est elle qui fait durer.', ...s }
      : { type: 'fractionne', titre: 'Fractionné', intention: 'Des efforts courts et rapides, de vraies récupérations. Tu gagnes en vitesse.', ...s }
  }

  if (phase === 'specifique') {
    if (second) {
      const rappel = [
        { type: 'fractionne', titre: 'Fractionné', resume: '8 × 1 min vite', intention: 'Un rappel de vitesse : court, pour garder les jambes vives.', coeur: [repetitions(z.vma, 8, { sec: 60 }, 60)] },
        { type: 'seuil', titre: 'Seuil', resume: '2 × 10 min au seuil', intention: 'Du seuil pour entretenir ce que tu as construit.', coeur: [repetitions(z.seuil, 2, { sec: 600 }, 150)] },
      ]
      return rappel[k % 2]
    }
    const blocs = {
      5: [[6, { m: 800 }, 90], [5, { m: 1000 }, 120], [4, { m: 1200 }, 120], [3, { m: 1600 }, 150]],
      10: [[5, { m: 1000 }, 90], [4, { m: 1500 }, 120], [3, { m: 2000 }, 150], [2, { m: 3000 }, 180], [4, { m: 2000 }, 120]],
      21: [[3, { sec: 720 }, 180], [2, { sec: 1200 }, 240], [3, { sec: 900 }, 180], [2, { sec: 1500 }, 240], [1, { sec: 2400 }, 0], [2, { sec: 1200 }, 240]],
    }[dist]
    const [n, quoi, recup] = pick(blocs)
    const effort = quoi.m ? metres(quoi.m) : dureeSec(quoi.sec)
    return {
      type: 'allure', titre: 'Allure de course',
      resume: n > 1 ? `${n} × ${effort} à ton allure de course` : `${effort} à ton allure de course`,
      intention: 'Tu répètes l’allure du jour J jusqu’à ce qu’elle devienne naturelle.',
      coeur: [n > 1 ? repetitions(z.course, n, quoi, recup) : bloc('Le cœur de la séance', z.course, { ...quoi, texte: `${effort} d’une traite, à allure régulière` })],
    }
  }

  /* affûtage : un rappel d'allure, court */
  const [n, quoi, recup] = dist === '21' ? [2, { sec: 600 }, 180] : [dist === '5' ? 3 : 4, { m: 1000 }, 120]
  return {
    type: 'allure', titre: 'Rappel d’allure',
    resume: `${n} × ${quoi.m ? metres(quoi.m) : dureeSec(quoi.sec)} à ton allure de course`,
    intention: 'Juste de quoi garder l’allure dans les jambes. Tu dois finir en ayant envie d’en faire plus.',
    coeur: [repetitions(z.course, n, quoi, recup)],
  }
}

function finir(s) {
  const sec = s.blocs.reduce((t, b) => t + b.sec, 0)
  const km = s.blocs.reduce((t, b) => t + b.km, 0)
  return { ...s, min: Math.round(sec / 60), km: Math.round(km * 10) / 10 }
}

function seanceConversation(min, z) {
  return finir({
    type: 'conversation', titre: 'Allure de conversation', resume: `${duree(min)} en aisance`, aPlusieurs: true,
    intention: 'Si tu ne peux plus parler, tu vas trop vite. C’est la séance à courir avec quelqu’un.',
    blocs: [bloc('La sortie', z.conversation, { sec: min * 60, texte: `${duree(min)} d’une traite, sans regarder la montre` })],
  })
}

function seanceLongue(min, finMin, z) {
  if (finMin > 0) {
    return finir({
      type: 'longue', titre: 'Sortie longue', resume: `${duree(min)}, dont ${finMin} min à ton allure de course`, aPlusieurs: true,
      intention: 'Longue et tranquille, puis tu finis à ton allure de course : les jambes apprennent à tenir quand elles sont déjà fatiguées.',
      blocs: [
        bloc('En aisance', z.longue, { sec: (min - finMin) * 60, texte: `${duree(min - finMin)} à allure de conversation` }),
        bloc('La fin', z.course, { sec: finMin * 60, texte: `Les ${finMin} dernières minutes à ton allure de course` }),
      ],
    })
  }
  return finir({
    type: 'longue', titre: 'Sortie longue', resume: `${duree(min)} en aisance`, aPlusieurs: true,
    intention: 'La plus importante de la semaine. Lente, régulière : c’est elle qui construit l’endurance, et elle passe mieux à deux.',
    blocs: [bloc('La sortie', z.longue, { sec: min * 60, texte: `${duree(min)} à allure de conversation, sans accélérer à la fin` })],
  })
}

function seanceQualite(q, charge, z) {
  const chauffe = charge < 0.7 ? 15 : 20
  return finir({
    type: q.type, titre: q.titre, resume: q.resume, intention: q.intention, aPlusieurs: false,
    blocs: [
      bloc('Échauffement', z.conversation, { sec: chauffe * 60, texte: `${chauffe} min à allure de conversation` }),
      ...q.coeur,
      bloc('Retour au calme', z.conversation, { sec: 600, texte: '10 min très tranquilles' }),
    ],
  })
}

/* Quels jours pour quelle séance : la sortie longue sur son jour, la qualité
   le plus loin possible d'elle, le reste en aisance. */
function repartir(jours, jourLong) {
  const ecart = (a, b) => Math.min(Math.abs(a - b), 7 - Math.abs(a - b))
  const libres = jours.filter((j) => j !== jourLong)
  const role = { [jourLong]: 'longue' }
  if (!libres.length) return role
  const loin = (pris) => [...libres]
    .filter((j) => !role[j])
    .sort((a, b) => Math.min(...pris.map((p) => ecart(b, p))) - Math.min(...pris.map((p) => ecart(a, p))) || a - b)[0]
  const q1 = loin([jourLong])
  role[q1] = 'qualite'
  if (jours.length >= 5) {
    const q2 = loin([jourLong, q1])
    if (q2 != null) role[q2] = 'qualite2'
  }
  if (jours.length === 2) return role
  libres.forEach((j) => { if (!role[j]) role[j] = 'conversation' })
  return role
}

/* ------------------------------------------------------------------ le plan */

/* Le plan entier. `reglages` : { distance, objectif, cible, reference, niveau,
   jours, jourLong, debut }. `suivi` : { [id]: { etat, ressenti } }.
   `deplacements` : { [id]: date }. */
export function construirePlan(reglages, { dateCourse, suivi = {}, deplacements = {}, ref = aujourdhui() } = {}) {
  const dist = String(reglages.distance)
  const d = DECOUPAGE[dist] || DECOUPAGE[10]
  const z = alluresDe(reglages, suivi)
  const jours = [...new Set(reglages.jours)].sort((a, b) => a - b)
  const jourLong = jours.includes(reglages.jourLong) ? reglages.jourLong : jours[jours.length - 1]
  const roles = repartir(jours, jourLong)
  const deux = jours.length >= 5

  const debut = reglages.debut || ref
  const lundi0 = lundiDe(debut)
  const lundiCourse = lundiDe(dateCourse)
  const total = Math.max(1, Math.round(ecartJours(lundi0, lundiCourse) / 7) + 1)

  /* Les phases, attribuées depuis la fin. */
  const phases = []
  for (let i = 0; i < total; i++) {
    const avant = total - 1 - i // semaines restantes après celle-ci
    phases.push(
      avant < d.affutage ? 'affutage'
        : avant < d.affutage + d.specifique ? 'specifique'
          : avant < d.affutage + d.specifique + d.developpement ? 'developpement' : 'bases',
    )
  }
  const rang = {} // la position de chaque semaine dans sa phase
  const taille = {}
  phases.forEach((p, i) => { rang[i] = taille[p] = (taille[p] || 0); taille[p] += 1 })

  const semaineRef = Math.round(ecartJours(lundi0, lundiDe(ref)) / 7)
  const semaines = []

  for (let i = 0; i < total; i++) {
    const phase = phases[i]
    const k = rang[i]
    const lundi = plusJours(lundi0, i * 7)
    const deCourse = i === total - 1

    /* La charge de la semaine, de 0,5 à 1 : elle monte, souffle une semaine
       sur quatre, et redescend avant la course. */
    let charge
    if (phase === 'bases') charge = entre(0.5, 0.7, k / 8)
    else if (phase === 'developpement') charge = entre(0.7, 0.85, k / Math.max(1, taille.developpement - 1))
    else if (phase === 'specifique') charge = entre(0.85, 1, k / Math.max(1, taille.specifique - 1))
    else charge = deCourse ? 0.5 : 0.65
    const allegee = phase !== 'affutage' && i % 4 === 3
    if (allegee) charge *= 0.8

    /* Tu as manqué plus de la moitié de la semaine précédente : on ne monte
       pas, on reprend un cran en dessous. Deux semaines de suite : deux crans. */
    let reprise = 0
    if (i > 0 && i <= semaineRef && !deCourse) {
      const faite = (s) => s.seances.length > 0 && s.seances.filter((x) => suivi[x.id]?.etat === 'fait').length / s.seances.length >= 0.5
      if (!faite(semaines[i - 1])) reprise = i > 1 && !faite(semaines[i - 2]) ? 2 : 1
      charge *= reprise === 2 ? 0.75 : reprise === 1 ? 0.87 : 1
    }

    const seances = []
    /* L'identifiant dit la semaine et le rôle (longue, qualité, 1re sortie en
       aisance…), pas le jour : changer ses jours ne perd pas le suivi. */
    let aisance = 0
    const poser = (role, jour, s) => {
      const id = `s${i}-${role === 'c' ? `c${aisance++}` : role}`
      const prevue = plusJours(lundi, jour)
      const dep = deplacements[id]
      const date = dep && lundiDe(dep) === lundi ? dep : prevue
      seances.push({ ...s, id, semaine: i, date, prevue, deplacee: date !== prevue })
    }

    if (deCourse) {
      /* La semaine de la course : une sortie courte, un déblocage, la veille au repos. */
      const jCourse = jourDe(dateCourse)
      const avant = jours.filter((j) => j < jCourse - 1)
      const debloc = avant[avant.length - 1]
      avant.slice(-2).forEach((j) => {
        if (j === debloc) {
          poser('deblocage', j, finir({
            type: 'conversation', titre: 'Déblocage', resume: '20 min, puis 4 accélérations', aPlusieurs: true,
            intention: 'Vingt minutes tranquilles et quatre accélérations de 20 secondes. Rien de plus : la forme est là.',
            blocs: [
              bloc('La sortie', z.conversation, { sec: 1200, texte: '20 min à allure de conversation' }),
              repetitions(z.vif, 4, { sec: 20 }, 40),
            ],
          }))
        } else poser('c', j, seanceConversation(25, z))
      })
      const km = KM[dist]
      const pas = milieu(z.course)
      seances.push({
        id: `s${i}-course`, semaine: i, date: dateCourse, prevue: dateCourse, type: 'course', titre: 'La course',
        resume: `${kmTexte(km)} km à Paris La Défense`, aPlusieurs: false,
        intention: 'Pars un peu moins vite que ton allure : les premiers kilomètres doivent sembler trop faciles. L’après-midi commence à l’arrivée.',
        blocs: [{ nom: 'Ta course', texte: `${kmTexte(km)} km, départ à la Grande Arche`, zone: 'course', allure: { min: z.course.min, max: z.course.max }, sec: km * pas, km }],
        min: Math.round((km * pas) / 60), km,
      })
    } else {
      const ef = arrondi5(20 + charge * (d.ef - 20))
      const longue = arrondi5(entre(d.longue[0], d.longue[1], (charge - 0.5) / 0.5))
      /* En phase d'allure de course (10 et 21,1 km), une sortie longue sur
         deux finit à l'allure de course. */
      const finMin = phase === 'specifique' && dist !== '5' && k % 2 === 1 && !allegee
        ? Math.min(dist === '21' ? 25 : 15, 10 + Math.floor(k / 2) * 5) : 0
      jours.forEach((j) => {
        const role = roles[j]
        if (role === 'longue') poser('longue', j, seanceLongue(longue, finMin, z))
        else if (role === 'qualite') poser('qualite', j, seanceQualite(qualite(phase, k, dist, z, { deux }), charge, z))
        /* La deuxième séance de qualité n'existe qu'au cœur du plan : avant
           et pendant l'affûtage, ce jour-là se court en aisance. */
        else if (role === 'qualite2' && (phase === 'developpement' || phase === 'specifique')) {
          poser('qualite2', j, seanceQualite(qualite(phase, k, dist, z, { second: true, deux }), charge, z))
        } else poser('c', j, seanceConversation(ef, z))
      })
    }

    /* Un plan lancé en milieu de semaine ne compte pas les jours déjà passés. */
    const gardees = seances.filter((s) => s.date >= debut || suivi[s.id]).sort((a, b) => a.date.localeCompare(b.date))
    semaines.push({
      index: i, lundi, dimanche: plusJours(lundi, 6), phase, allegee, reprise, deCourse,
      seances: gardees,
      km: Math.round(gardees.reduce((t, s) => t + s.km, 0)),
      min: gardees.reduce((t, s) => t + s.min, 0),
    })
  }

  const toutes = semaines.flatMap((s) => s.seances)
  const faites = toutes.filter((s) => suivi[s.id]?.etat === 'fait')
  /* Une séance reliée à une sortie réelle compte pour ce qui a été couru, pas pour ce qui était prévu. */
  const reel = (s) => suivi[s.id]?.sortie?.km ?? s.km
  const aPlusieurs = faites.filter((s) => suivi[s.id]?.sortie?.avec > 0)
  const courante = Math.max(0, Math.min(total - 1, semaineRef))
  /* La prochaine : la première ni faite ni sautée, à partir d'aujourd'hui. */
  const prochaine = toutes.find((s) => s.date >= ref && !suivi[s.id]) || null
  /* Une séance des trois derniers jours, restée sans réponse : on la rappelle. */
  const enAttente = toutes.filter((s) => s.date < ref && s.date >= plusJours(ref, -3) && !suivi[s.id] && s.type !== 'course')

  return {
    semaines, total, courante, prochaine, enAttente,
    allures: z, forme: forme(suivi),
    seances: toutes.length, faites: faites.length,
    kmFaits: Math.round(faites.reduce((t, s) => t + reel(s), 0)),
    /* Ce que R.O.I compte : les kilomètres courus avec quelqu'un. */
    kmAPlusieurs: Math.round(aPlusieurs.reduce((t, s) => t + reel(s), 0)),
    debut, dateCourse, termine: ref > dateCourse,
    blocsPhases: resumePhases(semaines),
  }
}

/* Les phases, dans l'ordre, avec leurs dates : la vue d'ensemble du plan. */
/* ---- Les sorties réelles (Strava, donc la montre) ----
   Chaque sortie cherche sa séance : celle du même jour, sinon la plus proche
   de la même semaine encore sans réponse. Une sortie ne sert qu'une fois
   (`vues`), une séance sautée n'est pas rouverte, et une sortie sans séance
   reste une sortie libre : le plan ne s'en mêle pas.
   Rend { [idSeance]: sortie }. */
export function rapprocher(plan, sorties = [], suivi = {}, vues = [], ref = aujourdhui()) {
  if (!plan) return {}
  const prises = new Set([...vues, ...Object.values(suivi).map((x) => x.sortie?.id).filter(Boolean)])
  const trouve = {}
  const jours = (a, b) => Math.abs(Math.round((lire(a) - lire(b)) / 86400000))
  const sansReponse = (s) => !suivi[s.id] && !trouve[s.id]
  // Faite à la main le jour même : la sortie vient seulement la compléter.
  const aCompleter = (s) => suivi[s.id]?.etat === 'fait' && !suivi[s.id].sortie && !trouve[s.id]
  for (const o of [...sorties].sort((a, b) => a.date.localeCompare(b.date))) {
    if (prises.has(o.id) || o.date > ref || o.date < plan.debut) continue
    const semaine = plan.semaines.find((w) => w.lundi <= o.date && o.date <= w.dimanche)
    if (!semaine) continue
    const s = semaine.seances.find((x) => x.date === o.date && (sansReponse(x) || aCompleter(x)))
      || semaine.seances.filter(sansReponse)
        .sort((a, b) => jours(a.date, o.date) - jours(b.date, o.date) || Math.abs(a.km - o.km) - Math.abs(b.km - o.km))[0]
    if (!s) continue
    trouve[s.id] = o
    prises.add(o.id)
  }
  return trouve
}

function resumePhases(semaines) {
  const out = []
  semaines.forEach((s) => {
    const fin = out[out.length - 1]
    if (fin && fin.id === s.phase) { fin.semaines += 1; fin.au = s.dimanche; fin.dernier = s.index } else out.push({ id: s.phase, ...PHASES[s.phase], semaines: 1, du: s.lundi, au: s.dimanche, premier: s.index, dernier: s.index })
  })
  return out
}

export const seanceParId = (plan, id) => plan.semaines.flatMap((s) => s.seances).find((s) => s.id === id) || null

/* Des réglages de départ, depuis ce que l'app sait déjà de toi. */
export function reglagesParDefaut(distance = '10') {
  return {
    distance: ['5', '10', '21'].includes(String(distance)) ? String(distance) : '10',
    objectif: 'finir', cible: null,
    reference: null, niveau: 'parfois',
    jours: [1, 3, 6], jourLong: 6,
    debut: aujourdhui(),
  }
}
