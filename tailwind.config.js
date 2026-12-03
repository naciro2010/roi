/** @type {import('tailwindcss').Config} */

/* ==========================================================================
   R.O.I — RUN ON INVESTMENT · L'app, à la charte du site (charte V3)
   Les cinq couleurs du site : craie, encre, terracotta, terracotta clair
   (le même accent sur l'encre), gris. Une seule famille, Archivo : 900 étendu
   en capitales pour les titres, 600 en capitales espacées pour les mentions,
   400 pour le texte. Des angles droits, des filets d'encre, des boutons en
   pilule. Aucune ombre.

   Les noms de jetons historiques de l'app (canvas, surface, fg, brand, gold,
   success…) sont conservés pour que les écrans n'aient pas à changer : ils
   pointent tous dans la palette du site.
   ========================================================================== */

const CRAIE = '#EFEDE8' // fond de toutes les pages, cartes comprises
const SURFACE = '#EFEDE8' // les cartes sont de la craie cernée d'encre, comme sur le site
const CRAIE_2 = '#E3E0D9' // sélecteur segmenté, boutons ronds secondaires (craie assombrie)
const CRAIE_3 = '#D5D1C8'
const ENCRE = '#111111' // texte, filets, l'unique bloc plein par écran
const ENCRE_2 = '#111111'
const IMPACT = '#B5412B' // terracotta : l'accent sur fond clair, les aplats
const IMPACT_CLAIR = '#D9573C' // le même accent, lisible sur l'encre
const IMPACT_SOMBRE = '#8F3221'
const GRIS = '#8C877E' // le gris de la charte : filets fins, texte sur l'encre
const MUTED = '#4A4742' // descriptions (le gris de la charte, assombri pour tenir 4,5:1 sur la craie)
const BETON = '#66625A' // méta, horodatage, placeholders (même raison)
const LIGNE = ENCRE // cartes, tuiles, champs : un filet d'encre
const SEPARATEUR = GRIS // lignes de liste
const LIGNE_FORTE = ENCRE

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    /* Des angles droits partout, comme sur le site. Seul `full` arrondit :
       boutons, puces et avatars sont des pilules. */
    borderRadius: {
      none: '0', sm: '0', DEFAULT: '0', md: '0', lg: '0',
      xl: '0', '2xl': '0', '3xl': '0', full: '999px',
    },
    extend: {
      /* La bascule nav basse ↔ sidebar se fait à 1000 px. */
      screens: { lg: '1000px' },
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
        voile: 'rgba(17,17,17,0.55)',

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
      /* Aucune ombre : la hiérarchie passe par la bordure et le fond. */
      boxShadow: {
        soft: 'none', card: 'none', float: 'none', brand: 'none', ring: 'none', dossard: 'none',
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
        mono: '.14em',
        label: '.16em',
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
