/* Toi : Thomas Lefèvre. Qui tu es ici (nom, fonction, entreprise), ce que tu
   cherches, ce que tu apportes — et les deux choses qui ouvrent l'app :

   1. `editions` — les R.O.I que tu as déjà courus. L'app est réservée aux
      finishers : sans une édition au compteur, on ne rentre pas.
   2. `abonnement` — ce qui garde l'accès ouvert ensuite. Expiré, l'app passe
      en lecture seule (voir data/plans.js et App.jsx).

   `dossard` est ta place sur la prochaine édition : le numéro qu'on voit en
   ouvrant l'app, et l'état de ton dossier. */

import { membreStocke, OBJECTIFS } from '../lib/membre'

/* Le membre de la démo : ce que l'on voit sans compte. */
const DEMO = {
  name: 'Thomas Lefèvre',
  title: 'Fondateur · SaaS B2B',
  role: 'Fondateur',
  company: 'SaaS B2B · en amorçage',
  location: 'Paris 11e',
  community: 'Édition 01',
  joined: 'Dossard pris en décembre 2025',

  /* Ta place sur l'Édition 01 (27 novembre 2027). `sas` reste vide tant que
     les sas ne sont pas attribués — trois mois avant la course. */
  dossard: { numero: 1042, edition: '01', distance: '10', statut: 'valide', sas: null },

  /* Les R.O.I déjà courus — le laissez-passer. */
  editions: [
    {
      edition: '00', nom: 'La Pilote', lieu: 'Bois de Vincennes', date: '2025-11-22',
      numero: 142, distance: '10', chrono: '52:18', allure: '5:14',
      classement: 63, finishers: 380,
      rencontres: 9, note: 'Neuf personnes rencontrées, deux qui comptent encore.',
    },
  ],

  /* L'abonnement qui garde l'accès ouvert. `statut` : actif | expire. */
  abonnement: {
    palier: 'membre',
    statut: 'actif',
    periodicite: 'annuel',
    depuis: '2026-06-01',
    echeance: '2027-12-31',
  },
  bio: "Je construis un SaaS B2B : un tableau de bord, et l’onboarding qui va avec. Je prépare une levée d’amorçage. Je cours le matin, le long de la Seine, à une allure où l’on peut encore parler.",
  needs: ['Lève · une levée d’amorçage', 'Recrute · un développeur React', 'Des conseils de dirigeants qui ont déjà structuré une équipe'],
  offering: ['Des retours produit', 'Des présentations dans le SaaS B2B'],
  interests: ['Levée d’amorçage', 'Produit', 'Sorties longues', 'Café d’arrivée', 'Design'],
  stats: { km: 42, sorties: 6, defis: 2 },
  // Volume des 7 derniers jours (lun→dim), en km — pour le résumé « Cette semaine ».
  // `kmAvec` : la part courue avec au moins une autre personne.
  week: { days: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], km: [6.2, 0, 8.1, 5.3, 0, 12.4, 4.5], runs: 5, time: '3:21:00', kmAvec: 27.6 },
  roi: {
    score: 78,
    weekDelta: 6,
    connections: 34,
    meetings: 12,
    opportunities: 5,
    connectionsDelta: 4,
    meetingsDelta: 2,
    opportunitiesDelta: 1,
    // Évolution sur les dernières semaines (pour la courbe de l'accueil).
    trend: [58, 61, 60, 66, 69, 72, 74, 78],
  },
}

/* Dans un an : l'accès offert la première année court depuis l'entrée. */
function dansUnAn(depuis) {
  const d = new Date(depuis || Date.now())
  d.setFullYear(d.getFullYear() + 1)
  return d.toISOString().slice(0, 10)
}

/* Le vrai membre : la ligne que l'app partage avec le site (voir lib/membre.js).
   Tout ce qui est à lui vient de la base ; ses compteurs partent de zéro, parce
   qu'il n'a encore rien couru ni rencontré ici. Le réseau qui l'entoure dans
   l'app reste, pour l'instant, celui de la démo. */
function depuisMembre(m) {
  const numero = Number(String(m.reference || '').replace(/\D/g, '').slice(2)) || null
  const entre = (m.entre || new Date().toISOString()).slice(0, 10)
  return {
    name: `${m.prenom || ''} ${m.nom || ''}`.trim() || 'Membre',
    title: [m.fonction, m.entreprise].filter(Boolean).join(' · '),
    role: m.fonction || '',
    company: m.entreprise || '',
    location: 'Paris La Défense',
    community: 'Édition 01',
    joined: m.parrain ? `Invité par ${m.parrain.prenom} ${m.parrain.nom}` : 'Préinscrit sur le site',
    dossard: { numero, edition: '01', distance: m.distance || '10', statut: m.etat || 'preinscrit', sas: m.sas || null },
    editions: [],
    abonnement: { palier: 'membre', statut: 'actif', periodicite: 'annuel', depuis: entre, echeance: dansUnAn(entre) },
    bio: m.bio || '',
    needs: [OBJECTIFS[m.objectif] || OBJECTIFS.pairs],
    offering: [],
    interests: [],
    stats: { km: 0, sorties: 0, defis: 0 },
    week: { days: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], km: [0, 0, 0, 0, 0, 0, 0], runs: 0, time: '0:00:00', kmAvec: 0 },
    roi: {
      score: 0, weekDelta: 0, connections: 0, meetings: 0, opportunities: 0,
      connectionsDelta: 0, meetingsDelta: 0, opportunitiesDelta: 0, trend: [0, 0, 0, 0, 0, 0, 0, 0],
    },
  }
}

/* Le membre gardé sur l'appareil, lu une fois au démarrage : `entrer()` et
   `quitter()` redémarrent l'app, donc cette valeur est toujours la bonne. */
export const MEMBRE = membreStocke()
export const EST_DEMO = !MEMBRE || !!MEMBRE.demo
export const CURRENT_USER = EST_DEMO ? DEMO : depuisMembre(MEMBRE)
