// Avatars : pas de photo. Les initiales (deux lettres au plus) sur un fond
// déterministe — le nom donne toujours la même couleur. Palette resserrée
// de huit paires [fond, texte], toujours en rond.
export const AVATAR_TINTS = [
  'bg-craie-2 text-encre', // #E3E0D9 / #111111
  'bg-encre text-craie', // #111111 / #EFEDE8
  'bg-craie-3 text-encre', // #D5D1C8 / #111111
  'bg-encre-2 text-craie', // #111111 / #EFEDE8
  'bg-brand-500 text-craie', // #B5412B / #EFEDE8
  'bg-craie-2 text-encre',
  'bg-craie-3 text-encre',
  'bg-encre text-craie',
]

export const AVATAR_SIZES = {
  xs: 'w-8 h-8 text-[.6875rem]',
  sm: 'w-[34px] h-[34px] text-[.75rem]',
  md: 'w-10 h-10 text-[.8125rem]',
  lg: 'w-[46px] h-[46px] text-[.9375rem]',
  xl: 'w-[60px] h-[60px] text-[1.1875rem]',
  '2xl': 'w-[66px] h-[66px] text-[1.375rem]',
}

export function initials(name) {
  return name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
}

function hashOf(name) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return h
}

export function tintFor(name) {
  return AVATAR_TINTS[hashOf(name) % AVATAR_TINTS.length]
}
