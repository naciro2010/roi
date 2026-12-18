/** @type {import('tailwindcss').Config} */

/* ==========================================================================
   R.O.I — RUN ON INVESTMENT · L'app, à la charte du site (charte V4)
   Craie, encre, terracotta, et de l'air. Une seule famille, Archivo en
   largeur normale : 600 en casse de phrase pour les titres, 500 pour les
   mentions, 400 pour le texte. Des cartes blanches aux angles adoucis, des
   filets fins, des ombres diffuses ; la terracotta est un accent.

   Les noms de jetons historiques de l'app (canvas, surface, fg, brand, gold,
   success…) sont conservés pour que les écrans n'aient pas à changer : ils
   pointent tous dans la palette du site.
   ========================================================================== */

const CRAIE = '#F6F4EF' // fond de toutes les pages
const SURFACE = '#FFFEFB' // les cartes : une surface posée sur la craie
const CRAIE_2 = '#ECE8E0' // sélecteur segmenté, boutons ronds secondaires (craie assombrie)
const CRAIE_3 = '#DDD8CE'
const ENCRE = '#141414' // texte, l'unique bloc plein par écran
const ENCRE_2 = '#2A2826'
const IMPACT = '#B5412B' // terracotta : l'accent sur fond clair, les aplats
const IMPACT_CLAIR = '#D9573C' // le même accent, lisible sur l'encre
const IMPACT_SOMBRE = '#8F3221'
const GRIS = '#8C877E' // le gris de la charte : filets fins, texte sur l'encre
const MUTED = '#4A4742' // descriptions (le gris de la charte, assombri pour tenir 4,5:1 sur la craie)
const BETON = '#66625A' // méta, horodatage, placeholders (même raison)
const LIGNE = 'rgba(20,20,20,0.10)' // cartes, tuiles, champs : un filet fin
const SEPARATEUR = 'rgba(20,20,20,0.09)' // lignes de liste
const LIGNE_FORTE = 'rgba(20,20,20,0.28)'

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    /* Des angles adoucis, comme sur le site : 10 px pour un champ, 16 pour
       une carte, 24 pour une feuille. Boutons, puces et avatars en pilule. */
    borderRadius: {
      none: '0', sm: '6px', DEFAULT: '10px', md: '10px', lg: '14px',
      xl: '16px', '2xl': '20px', '3xl': '24px', full: '999px',
    },
    /* L'échelle de texte : neuf tailles, pas une de plus. `t1` (12 px) est le
       plancher : rien ne s'écrit plus petit. Les tailles par défaut de Tailwind
       (`text-sm`, `text-[13px]`…) n'existent plus : un texte prend un jeton. */
    fontSize: {
      t1: '.75rem', // 12 · mentions, méta, onglets
      t2: '.8125rem', // 13 · texte secondaire
      t3: '.875rem', // 14 · texte courant
      t4: '1rem', // 16 · texte mis en avant, saisie
      t5: '1.1875rem', // 19 · titre de carte, de feuille
      t6: '1.375rem', // 22 · titre d'écran
      t7: '1.75rem', // 28 · chiffre
      t8: '2.25rem', // 36 · grand chiffre
      t9: '3.25rem', // 52 · titre d'entrée
    },
    extend: {
      /* La bascule nav basse ↔ sidebar se fait à 1000 px. */
      screens: { lg: '1000px' },
      /* Espacement : l'échelle de Tailwind (4, 8, 12, 16, 20, 24… px), sans
         valeur entre crochets. Trois ajouts : la taille d'une icône de ligne,
         et les deux hauteurs de cible (44 px au minimum, 52 px pour l'action
         principale), les mêmes que sur le site. */
      spacing: {
        4.5: '1.125rem', // 18 · icône de ligne
        cible: '2.75rem', // 44 · cible tactile minimale, petit bouton
        bouton: '3.25rem', // 52 · bouton principal
        /* Les zones sûres de l'appareil (encoche, barre d'accueil). */
        'sur-h': 'max(0.75rem, env(safe-area-inset-top))',
        'sur-b': 'max(1rem, env(safe-area-inset-bottom))',
        'sur-b-s': 'max(0.5rem, env(safe-area-inset-bottom))',
        'sur-b-l': 'max(1.5rem, env(safe-area-inset-bottom))',
      },
      maxWidth: {
        feuille: '35rem', // une feuille, une colonne de lecture
        colonne: '38.75rem', // la colonne de l'app sur grand écran
        'mesure-s': '24ch',
        mesure: '38ch',
        bulle: '78%',
      },
      maxHeight: { feuille: '88dvh' },
      zIndex: { dessus: '500' }, // au-dessus de la carte (Leaflet)
      flex: { 2: '2 2 0%' },
      gridTemplateColumns: { fin: '1fr auto' },
      lineHeight: { titre: '1.02' },
      colors: {
        /* Ni blanc ni noir purs : la craie et l'encre les remplacent partout,
           y compris là où l'app disait `text-white`. */
        white: CRAIE,
        black: ENCRE,

        craie: { DEFAULT: CRAIE, 2: CRAIE_2, 3: CRAIE_3 },
        encre: { DEFAULT: ENCRE, 2: ENCRE_2 },
        impact: { DEFAULT: IMPACT, clair: IMPACT_CLAIR, sombre: IMPACT_SOMBRE },
        gris: GRIS,

        canvas: CRAIE, // fond de l'app
        surface: {
          DEFAULT: SURFACE, // cartes, tuiles, champs
          soft: CRAIE_2, // segmenté, boutons ronds secondaires
          2: CRAIE_2,
          3: ENCRE, // segment actif plein
        },
        // Filets : l'encre très diluée sur la craie.
        line: { DEFAULT: LIGNE, soft: SEPARATEUR, strong: LIGNE_FORTE, craie: 'rgba(239,237,232,0.3)' },
        // Texte : encre pleine, puis les gris chauds.
        fg: { DEFAULT: ENCRE, soft: ENCRE_2, muted: MUTED, faint: BETON },
        // Le voile posé derrière les sheets.
        voile: 'rgba(14,12,10,0.42)',

        /* L'accent unique : le terracotta. Les tons clairs de l'échelle
           sont des craies (pour les tuiles), le 900 l'encre. */
        brand: {
          50: CRAIE_2, 100: CRAIE_2, 200: CRAIE_3,
          300: IMPACT_CLAIR, 400: IMPACT_CLAIR, 500: IMPACT,
          600: IMPACT, 700: IMPACT, 800: IMPACT_SOMBRE, 900: ENCRE,
          DEFAULT: IMPACT, dark: ENCRE, light: CRAIE_2,
        },
        ink: {
          50: CRAIE, 100: SURFACE, 200: CRAIE_2, 300: CRAIE_3, 400: GRIS,
          500: BETON, 600: MUTED, 700: ENCRE_2, 800: ENCRE, 900: ENCRE, 950: ENCRE,
        },
        /* Les états « fait », « connecté », « confirmé » sont de l'encre sur
           craie : l'orange reste le seul accent. */
        success: { 300: CRAIE_3, DEFAULT: ENCRE, light: CRAIE_2, dark: ENCRE },
        like: { DEFAULT: IMPACT, light: CRAIE_2 },
        gold: { 300: IMPACT_CLAIR, DEFAULT: IMPACT, dark: IMPACT_SOMBRE, light: CRAIE_2 },
      },
      /* Une seule famille : Archivo. JetBrains Mono n'est plus utilisée —
         l'alias `mono` reste pour que `font-mono` ne casse rien, il pointe
         sur Archivo. */
      fontFamily: {
        display: ['"Archivo VF"', 'Archivo', 'system-ui', 'sans-serif'],
        sans: ['"Archivo VF"', 'Archivo', 'system-ui', 'sans-serif'],
        mono: ['"Archivo VF"', 'Archivo', 'system-ui', 'sans-serif'],
      },
      /* Des ombres diffuses, jamais dures : la hiérarchie passe par la surface. */
      boxShadow: {
        soft: '0 1px 2px rgba(20,16,10,.04), 0 8px 24px -14px rgba(20,16,10,.2)',
        card: '0 1px 2px rgba(20,16,10,.04), 0 8px 24px -14px rgba(20,16,10,.2)',
        float: '0 1px 2px rgba(20,16,10,.05), 0 24px 60px -20px rgba(20,16,10,.3)',
        brand: '0 8px 20px -10px rgba(181,65,43,.7)',
        ring: '0 0 0 4px rgba(181,65,43,.16)',
        dossard: '0 24px 60px -24px rgba(20,16,10,.3)',
      },
      backgroundImage: {
        mesh: 'none',
        'hero-glow': 'none',
        aurora: 'none',
        'gold-sheen': 'none',
        damier: `repeating-conic-gradient(${CRAIE} 0% 25%, transparent 0% 50%) 0 0/14px 14px`,
        'damier-encre': `repeating-conic-gradient(${ENCRE} 0% 25%, transparent 0% 50%) 0 0/14px 14px`,
      },
      letterSpacing: {
        // Les mentions en capitales sont espacées, comme sur le site.
        mono: '.1em',
        label: '.1em',
        titre: '-.025em', // titres et chiffres
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        screenIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        toastIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        sheetUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        drawerIn: {
          '0%': { opacity: '0', transform: 'translateX(100%)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        popIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        bubbleIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        cardIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease both',
        screenIn: 'screenIn 0.2s ease both',
        toastIn: 'toastIn 0.18s ease both',
        // `sheetIn` garde son nom (les sheets existantes l'utilisent) et prend
        // la nouvelle courbe : 24 px de montée, 280 ms.
        sheetIn: 'sheetUp 0.28s cubic-bezier(0.22,1,0.36,1) both',
        sheetUp: 'sheetUp 0.28s cubic-bezier(0.22,1,0.36,1) both',
        drawerIn: 'drawerIn 0.28s cubic-bezier(0.22,1,0.36,1) both',
        popIn: 'popIn 0.18s ease both',
        bubbleIn: 'bubbleIn 0.2s ease both',
        cardIn: 'cardIn 0.2s ease both',
      },
    },
  },
  plugins: [],
}
