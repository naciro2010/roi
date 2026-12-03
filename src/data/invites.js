/* La cooptation (démo). Tu proposes un dossard à quelqu'un qui exerce —
   « un seul critère : exercer », dit le site : c'est l'une des trois voies
   d'accès (Kbis, avis SIRENE, cooptation d'un participant déjà inscrit).
   Deux membres qui te cooptent ouvrent le Cercle, qui gère trois dossards
   invités pour ton équipe. Le dossard se prend sur le site : le lien de
   cooptation y mène. */
import { siteUrl } from './race'

export const REFERRAL = {
  code: 'THOMAS-ROI',
  url: siteUrl('inscription/', { coopte: 'THOMAS-ROI' }),
  reward: 'Parraine quelqu’un qui a une activité professionnelle : avec ton invitation, il n’a pas d’autre justificatif à fournir.',
  goal: 2,
}

/* Cooptations déjà envoyées (statut : pending | joined). */
export const INITIAL_INVITES = [
  { id: 'inv-1', name: 'Julie Marchand', email: 'julie.marchand@gmail.com', status: 'joined', context: 'A pris son dossard', date: 'il y a 3 j' },
  { id: 'inv-2', name: 'Paul Girard', email: 'paul.girard@outlook.com', status: 'pending', context: 'Invitation envoyée', date: 'il y a 1 j' },
]

/* Ce que la cooptation ouvre, mis en avant dans la rubrique « Coopter ». */
export const INVITE_PERKS = [
  { icon: 'gift', tone: 'amber', title: 'Un dossier plus simple', text: 'La personne que tu parraines n’a ni Kbis ni avis SIRENE à fournir.' },
  { icon: 'sparkles', tone: 'brand', title: 'Son profil déjà prêt', text: 'Elle entre dans l’app en une minute, avec son métier et son objectif.' },
  { icon: 'users', tone: 'emerald', title: 'Courir à plusieurs', text: 'Tu la retrouves sur la ligne de départ, et dans tes sorties d’ici là.' },
]

/* Les dossards invités d'un Cercle (ton équipe, tes associés). */
export const INITIAL_TEAMMATES = [
  { id: 't-1', name: 'Camille Rousseau', email: 'camille@stealth.io', role: 'Admin', status: 'active' },
]
