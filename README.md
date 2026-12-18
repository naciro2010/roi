# R.O.I — Run On Investment · L'app

L'app de **R.O.I — Run On Investment** : une course le matin à Paris La Défense, **en septembre 2027** (5 / 10 / 21,1 km, puis un après-midi entier dans l'Arena), et **un réseau toute l'année** entre deux lignes. Le site ([runoninvestment.com](https://www.runoninvestment.com), repo `Site-roi`) porte l'événement et l'inscription ; l'app est ce qui se passe avant et après : les nouvelles de la course, ton dossard et ta route vers le départ, des rencontres de huit minutes, un suivi des relations branché sur les kilomètres.

**On entre dans l'app par sa préinscription sur le site, ou sur l'invitation d'un membre.** L'app et le site partagent la même base. Voir « État au 03/12/2026 » ci-dessous.

> **R.O.I — L'impact après la ligne d'arrivée.**

Application mobile-first (PWA), vrai layout web sur grand écran. Le membre vient de la base du site ; le réseau qui l'entoure est encore fictif (voir « État au 03/12/2026 »). Le texte de l'app suit la bible de contenu `CONTENU.md`.

## État au 03/12/2026 : même charte que le site, même base que le site

Cette section décrit l'app telle qu'elle est. **Elle prime sur les sections plus bas**, qui datent de la refonte précédente (orange `#FF4400`, logotype `R■O■I`, accès réservé aux finishers) et restent à réécrire.

### L'entrée : par le site, ou sur invitation

On n'entre plus « en ayant couru ». On entre de trois façons, qui mènent toutes à la même ligne de la base du site :

1. **Par sa préinscription sur le site.** La page de confirmation du site donne un lien `…/?dossier=…&email=…&jeton=…` : l'app s'ouvre sur le profil, déjà rempli.
2. **Sur l'invitation d'un membre.** Chaque membre a un code ; son lien `…/?invitation=CODE` ouvre un formulaire d'une minute, au nom de qui invite. L'app crée alors la préinscription (la même que celle du site) : l'invitation vaut justificatif.
3. **Par son accès R.O.I.**, le même que sur le site.

### La connexion : la même que celle du site

Le site et l'app partagent un seul système d'identité (Keycloak, dépôt `Site-roi`, dossier `keycloak/`). L'app s'y connecte selon **OAuth 2.1** (`src/lib/auth.js`) :

- **Code d'autorisation + PKCE**, client public `roi-app`. Aucun mot de passe n'est saisi dans l'app : la page de connexion est celle de Keycloak, ouverte dans le navigateur du téléphone pour l'app installée.
- **Retours exacts** : l'adresse de l'app sur le web, `roi://entrer` pour l'app installée.
- **Jetons** : le jeton d'accès (5 min) ne vit qu'en mémoire et part dans `Authorization: Bearer` à chaque appel ; le jeton de rafraîchissement ne sert qu'une fois (rotation), et un jeton rejoué révoque la session.
- **Les trois entrées y mènent** : le lien de préinscription et l'invitation ouvrent la page de connexion avec l'adresse déjà renseignée. Le membre gardé sur l'appareil porte `sso: true`, et plus aucun jeton permanent.
- **Quitter** ferme aussi la session Keycloak (web) ou révoque le jeton de rafraîchissement (app installée). **Supprimer son compte** supprime le dossier et l'accès.

Rien n'est à régler au build : le site annonce lui-même la connexion unique (`GET /api/sante` → `oidc: { issuer, client }`). Tant qu'il ne l'annonce pas, l'app garde l'ancien fonctionnement (jeton d'onboarding, mot de passe du site). `VITE_SSO_ISSUER` et `VITE_SSO_CLIENT` permettent de forcer ces valeurs.

Sans rien de tout ça, l'écran d'entrée (`src/screens/Entree.jsx`) renvoie vers la préinscription du site, et propose une démo sans compte.

### Le plan d'entraînement

Un plan qui mène à la ligne, sur le modèle des apps de plan de course (objectif, niveau, jours, séances aux allures calculées, ajustement au fil des séances), adapté à R.O.I. Il s'ouvre depuis l'Accueil (« Ton entraînement ») et depuis le Profil.

- **Deux écrans pour le lancer** (`src/screens/EntrainementSheet.jsx`) : la distance (celle du dossard par défaut) et l'objectif (*finir avec du souffle* ou *viser un chrono*) ; puis le niveau (trois réponses, ou un chrono récent) et les jours où l'on court (2 à 5). La sortie longue va sur le dernier jour choisi. Une phrase dit si l'objectif est réaliste.
- **Le plan** (`src/lib/entrainement.js`) va d'aujourd'hui à la course (`EDITION.date`) : les bases, le développement (fractionné, seuil), l'allure de course, l'affûtage. Une semaine sur quatre est allégée. Chaque séance a son déroulé et ses allures, calculées depuis la VMA estimée.
- **Il s'adapte.** Après une séance, on dit « c'est fait » et comment c'était : *facile* accélère les allures suivantes, *dur* les adoucit (6 % au plus). Plus de la moitié d'une semaine manquée : la suivante reprend un cran en dessous. Une séance se déplace dans sa semaine, ou se saute. Les allures et la vue d'ensemble du plan sont repliées sous « Mes allures et tout le plan ».
- **Ce qui est propre à R.O.I** : l'objectif par défaut est de garder du souffle pour l'après-midi ; les sorties en aisance s'appellent « allure de conversation » et proposent de les courir avec quelqu'un (le binôme) ; la dernière séance du plan est la course.
- **Gardé sur l'appareil** (`localStorage`, clé `roi1.entrainement`) : les réglages, le suivi et les séances déplacées. Le plan se recalcule depuis ces trois choses ; rien ne part vers le backend pour l'instant. Le jour de la course n'étant pas annoncé, le plan vise le 1er septembre et se recale seul quand `EDITION.date` change.

### iOS et Android

La même app, emballée par Capacitor (`ios/`, `android/`, identifiant `com.runoninvestment.app`). Chaque push compile les deux : un APK de test (Actions → le run → *Artifacts* → `roi-debug-apk`) et le projet Xcode pour le simulateur. Deux workflows manuels produisent les versions de store : **Android — bundle signé** (`.aab`) et **iOS — archive signée (TestFlight)**, sans Mac. Les comptes, clés et secrets à créer sont dans `STORES.md`.

L'app installée parle à la même base que le web : `VITE_SITE_URL` (variable du dépôt GitHub) lui donne l'adresse du backend. Elle s'ouvre aussi par lien : `roi://entrer?jeton=…` ou `roi://entrer?invitation=CODE`.

### Sur le web : `www.runoninvestment.com/app`

L'app web est servie **sous `/app`, sur le domaine du site**. Ce dépôt reste déployé comme un service à part (les fichiers de `dist/`) ; le backend du site lui relaie tout ce qui arrive sous `/app/` (variable `ROI_APP_ORIGINE` côté site). La construction est en chemins relatifs (`base: './'`) : la même tourne sous `/app/`, à la racine et dans l'app installée. Sous `/app/`, l'API est à la même origine : aucune variable à poser.

### La base partagée

L'app n'a pas de base à elle : elle lit et écrit **la base PostgreSQL du site**, par l'API de son backend (dépôt `Site-roi`, `backend/`). Tout passe par `src/lib/membre.js`.

- Avec la connexion unique, l'app présente son **jeton d'accès** à chaque appel (voir ci-dessus). Sans elle, le site rend un **jeton** à l'entrée ; l'app le garde sur l'appareil (`localStorage`, clé `roi1.membre`) et le présente à chaque appel.
- **Lu dans la base** : prénom, nom, métier, entreprise, objectif, distance, sas, état du dossier, vague, code d'invitation, parrain, présentation.
- **Écrit dans la base** : la fin de l'introduction (`POST /api/onboarding`), le profil modifié (`PATCH /api/app/profil` : présentation, métier, entreprise), la préinscription sur invitation (`POST /api/preinscription`).
- **Les invitations** (`InviteSheet`) : le lien porte le vrai code du membre, et la liste est celle des personnes entrées avec ce code (`GET /api/app/invitations`). L'app n'envoie pas d'e-mail : « par e-mail » ouvre l'application de mail avec le lien déjà écrit.

`VITE_SITE_URL` (au build) donne l'adresse du backend ; par défaut `https://www.runoninvestment.com`. `VITE_APP_URL` fixe l'adresse écrite dans les liens d'invitation ; par défaut, celle où tourne l'app. Voir `.env.example`.

> ⚠️ **Ce qui reste de la démo.** Seul le membre est réel. L'annuaire, le fil, les messages, les rendez-vous, les sorties et l'abonnement sont encore des données fictives, gardées sur l'appareil. Un vrai membre voit donc son profil au milieu d'un réseau d'exemple : à remplacer par de vraies tables côté backend avant une ouverture publique.

### La charte : celle du site

- **Couleurs** : craie `#EFEDE8`, encre `#111111`, terracotta `#B5412B` (accent), terracotta clair `#D9573C` (le même accent sur l'encre), gris `#8C877E`. Deux gris assombris (`#4A4742`, `#66625A`) servent au texte secondaire sur la craie, où le gris de la charte ne tient pas 4,5:1.
- **Typographie** : Archivo, en largeur normale (charte V4, comme le site). Titres (`h1`, `h2`, `.display`) en 600, casse de phrase, interlettrage serré ; titres de section (`.titre-section`) en 500, petites capitales espacées, en gris ; boutons en casse de phrase. Cartes blanches aux angles adoucis (16 px), filets fins, ombres diffuses.
- **L'accent** : le terracotta est réservé à ce qui se touche ou change d'état (boutons, liens, onglet actif, non-lu). Un titre de section n'est pas en terracotta.
- **Formes** : angles droits partout (l'échelle `borderRadius` vaut 0, sauf `full`), boutons et puces en pilule. Deux poids de filet : 2 px pour ce qui se touche (lignes d'action, champs, sélecteur segmenté), 1 px pour ce qui se lit (cartes du fil, tuiles, nouvelles).
- **Cibles tactiles** : 44 px au moins pour tout ce qui se touche (en-tête, liens de section, actions du fil).
- **Un système, pas des valeurs (17/12/2026)**. Tout passe par les jetons de `tailwind.config.js` ; plus aucune classe entre crochets (`text-[.9rem]`, `p-[18px]`, `h-[17px]`…) dans `src/`.
  - **Texte** : neuf tailles, `text-t1` (12 px, le plancher) à `text-t9` (52 px), en `rem` : le texte suit la taille choisie dans le navigateur. Les tailles par défaut de Tailwind (`text-sm`…) n'existent plus. Un champ de saisie fait au moins 16 px (pas de zoom sous iOS).
  - **Espacement et dimensions** : l'échelle de Tailwind (4, 8, 12, 16, 20, 24… px), plus `4.5` (icône de ligne), `cible` (44 px) et `bouton` (52 px), et les zones sûres (`pb-sur-b`, `pt-sur-h`).
  - **Boutons** : une seule famille, en classes (`index.css`) : `btn` + une couleur (`btn-impact`, `btn-encre`, `btn-ghost`, `btn-fait`), `btn-sm` pour la petite taille. Deux hauteurs, 52 et 44 px, les mêmes que sur le site. On ne compose plus un bouton à la main avec `rounded-full px-5 py-3`.
  - **Étiquettes et puces** : `tag` (un état, en capitales) et `puce` (un choix ou un filtre, en bas de casse).
  - **Cibles** : tout ce qui se touche mesure au moins 44 px (`min-h-cible`, `h-cible w-cible`). Un avatar cliquable garde son dessin et étend sa zone de toucher (`zone-large`).
  - **Styles en ligne** : seulement pour une valeur calculée (hauteur d'une barre, largeur d'une jauge, couleur d'un service).
- **Chiffres** : compte à rebours, stats et numéros de dossard en Archivo 600 à chiffres tabulaires, comme les prix et les distances du site (règle `.tabular-nums.font-medium` de `src/index.css`).
- **Sélecteur segmenté** : des cases jointives cernées d'encre, l'active à l'encre (`.segmente`), comme le choix de distance du site.
- **Logotype** : `ROI`, O en piste à trois couloirs, le même tracé que `assets/logo-s.svg` du site (composant `Logo`). L'icône est le O en piste, encre sur terracotta.
- Les jetons vivent dans `tailwind.config.js` ; les noms historiques (`brand`, `surface`, `fg`…) pointent dans la palette du site.

**Icônes natives.** `resources/*.svg` porte le même signe ; `npm run assets` régénère les icônes et écrans de lancement Android et iOS (fond terracotta, logotype encre).

### Le contenu : aligné sur le site

`src/data/race.js` suit le site : **septembre 2027** (le site n'annonce pas le jour : le compte à rebours vise le 1er septembre et se lit « avant septembre 2027 »), **l'Arena** (sans nom de marque tant que le nom officiel n'est pas confirmé), les trois vagues aux dates du site, « pas de durée imposée » pour les rendez-vous. Les nouvelles (`src/data/news.js`) reprennent ce que le site annonce ; les chiffres d'inscrits et l'édition « Pilote » en ont été retirés. Le wording suit les règles du site (section « Le registre » de son README) : un rendez-vous se *confirme*, un tarif se *bloque*, un dossard se *réserve* ; zéro stand, cocktail pour tous et dîner assis en Premium ; les trois justificatifs nommés par statut. Le texte des conversations d'exemple (messages, fil, fiches de membres) n'a pas été repris.

### Strava et la montre

Une seule connexion : **Strava** (Profil → Réglages → Strava et ma montre). Les montres n'ont rien à relier dans l'app : Garmin, Apple Watch, Coros, Polar et Suunto envoient déjà leurs sorties à Strava.

- L'accord se donne sur la page de Strava, en lecture seule. Le site garde l'accès ; l'app ne reçoit que des sorties (jour, distance, durée, à combien). Voir `src/lib/strava.js` et, côté site, `StravaController.kt`.
- Les sorties sont relues à l'ouverture, au retour au premier plan (au plus tous les quarts d'heure) et à la demande.
- **Elles cochent le plan** (`rapprocher` dans `src/lib/entrainement.js`) : chaque sortie cherche la séance du même jour, sinon la plus proche de la même semaine encore sans réponse. Une sortie ne sert qu'une fois ; « Ce n'était pas cette séance » la détache pour de bon.
- **Le plan ne change pas de règles** : ce sont toujours le ressenti (facile, comme prévu, dur) et les semaines manquées qui règlent les allures. La montre dit ce qui a été couru, pas comment c'était.
- Les kilomètres courus à plusieurs (ce que Strava appelle une activité de groupe) sont comptés à part : c'est ce que R.O.I regarde.
- En démo, la connexion est simulée avec quatre sorties d'exemple. Si le site n'a pas ses clés Strava, le bouton n'apparaît pas.

## La règle de lisibilité — ce qui prime sur tout le reste

L'app a un seul objectif d'interface : **on doit pouvoir s'en servir sans avoir rien appris.**
Quatre règles, appliquées partout, qui priment sur toute considération de style :

1. **Un libellé dit ce qu'il est, en français courant.** Les onglets s'appellent *Accueil, Rencontres,
   Messages, Profil* — pas *Fil, Annuaire, Dossard*. Les codes chrono (`T–01 / LES DOSSARDS`)
   ne servent plus de titres de section : ils restaient illisibles pour qui n'a pas lu la marque.
   Le compte à rebours de la course reste, en clair : « 344 jours avant la course ».
2. **Un titre est suivi d'une phrase qui explique à quoi ça sert** (`SectionTitle help="…"`, rendue en
   `.aide`). Jamais un libellé seul qu'il faut deviner.
3. **Un chiffre vient avec ce qu'il veut dire.** « 34 personnes rencontrées », pas « 34 » sous une
   abréviation. Les scores en anneau, les jauges de compatibilité et les courbes de tendance ont été
   retirés : personne n'en connaissait l'échelle. Le « pourquoi » d'une proposition est désormais une
   phrase (« Répond à ce que tu cherches : un développeur pour ton produit »), pas un pourcentage.
4. **Un écran répond à une question.** L'accueil répond à « où j'en suis de ma semaine, et qu'est-ce
   que je dois faire ? » : le résumé de la semaine (km), la course réduite à une ligne cliquable,
   **une à deux prochaines étapes concrètes** calculées depuis l'état réel (une demande en attente,
   un rendez-vous à confirmer), ton réseau en trois chiffres, puis le fil.
   Plus de six blocs qui se disputent l'attention.

Deux conséquences sur le produit : **aucun palier de kilomètres ne ferme plus une partie de l'app**
(les filtres de l'annuaire étaient verrouillés jusqu'à 50 km — les paliers ne font plus qu'ajouter des
propositions), et le vocabulaire interne est traduit à l'écran (« cooptation » → *invitation*,
« cercles » → *groupes*, « pipeline » → *le suivi de tes relations*).

Côté code, les briques sont dans `src/components/primitives.jsx` (`SectionTitle`, `Action`, `Chiffre`)
et les classes dans `src/index.css` (`.titre-section`, `.aide`, `.carte`, `.lien-bloc`).

## Identité visuelle — la refonte « simple, claire, fluide »

L'app ne garde de l'identité éditoriale du site que **deux signaux** : le logotype `R■O■I` (carrés orange en séparateurs, alignés sur la ligne de base) et l'orange impact `#FF4400` comme **unique** couleur d'accent. Tout le reste est neutre, clair et calme : fond craie partout, **un seul** bloc encre par écran (le résumé de la semaine sur l'Accueil, et le plein écran d'onboarding), coins souples, Archivo en graisses normales, plus de JetBrains Mono, plus de capitales espacées, plus de grain, densité aérée. Le modèle d'interaction vise la fluidité d'une app de course : gros chiffres de stats, fil d'activités en cartes, un kudo en un tap, sheets qui montent depuis le bas.

- **Couleurs** — fond app craie `#EFEBE2`, surface `#F7F5F0` (cartes, tuiles, champs), surface 2 `#E7E1D4` (segmenté, boutons ronds secondaires), encre `#131211` (texte principal, l'unique aplat plein), texte 2 `#2A2723`, texte 3 `#57534A`, texte 4 `#6B6558`, accent `#FF4400`, bordure `rgba(19,18,17,.1)`, séparateur `rgba(19,18,17,.08)`, voile de sheet `rgba(19,18,17,.45)`. Contraste : `#57534A` sur `#F7F5F0` = 7,0:1, `#6B6558` sur `#EFEBE2` = 5,1:1 ; `#EFEBE2` sur `#FF4400` = 3,4:1, réservé aux boutons et aux puces, jamais au texte courant.
- **Typographie** — une seule famille, **Archivo variable** (`font-stretch: 100 %` partout sauf le logotype à `112 %`). Chiffre héros 60/500, titre de page 27/500, titre de profil 24/500, chiffre de tuile 28–30/500, nom de carte 15,5–16/600, corps 14,5/400 (`line-height` 1,6), bouton 14–15/600, méta 13–13,5/400, titre de section 13/600 en capitales `letter-spacing:.06em`. **JetBrains Mono a quitté le bundle.**
- **Rayons** — `12px` item de nav sidebar · `16px` tuile de stat et ligne d'action · `18px` carte et bulle de message · `20px` bloc encre · `22px 22px 0 0` sheet · `999px` bouton, puce, champ, avatar.
- **Ombres** — aucune. La hiérarchie passe par la bordure `rgba(19,18,17,.1)` et le fond `#F7F5F0`.
- **Animations** — `sheetUp` (280 ms, `cubic-bezier(.22,1,.36,1)`, 24 px de montée) pour les sheets, `fade` 200 ms pour les voiles et l'onboarding, 180 ms pour le toast. Rien d'autre : le kudo change d'état instantanément, le retour vient de la couleur.
- **`tailwind.config.js`** — les jetons. Les noms historiques (`canvas`, `surface`, `fg`, `brand`, `success`…) sont conservés et pointent dans la nouvelle palette ; `white` et `black` restent la craie et l'encre. L'échelle `borderRadius` porte les rayons ci-dessus, les ombres valent `none`, l'alias `mono` pointe sur Archivo, et la bascule `lg` est à **1000 px** (nav basse ↔ sidebar).
- **`src/index.css`** — les classes partagées, redessinées : `.titre-section` (13/600 capitales), `.aide`, `.carte` (18 px, filet, fond surface), `.lien-bloc` (16 px), `.btn` (`-impact` orange / `-encre` neutre plein / `-ghost` à bordure, tous en pilule), `.tag` (la pilule d'information), `.rangee` (une ligne de liste sur séparateur), `.ico` et `.rond` (les pastilles rondes), `.inter` (l'interrupteur arrondi), `.champ` / `.input-ligne` (champs en pilule sur fond surface), `.cadre` (une grille de tuiles séparées par un `gap`), `.fiche`, `.surface-hero` (le bloc encre), et les couleurs contextuelles `.t-texte` / `.t-muted` / `.t-beton`. Le grain film et le dossard recto/verso ont été retirés.
- **Nav** — **quatre** onglets : Accueil · Rencontres · Messages · Profil. « Courir » a disparu ; son contenu (volume hebdomadaire, sorties) est remonté dans le bloc « Cette semaine » et dans les stats des posts du fil. Sur téléphone, barre basse craie avec un filet en haut, icône 22 px et label 11 px, l'onglet actif en orange (icône **et** label) ; sur grand écran, sidebar claire de 240 px, items à `border-radius:12px`, actif sur `#E7E1D4` en orange, et les jours avant la course en pied. Colonne de contenu : `620px` centrés au-dessus de 1000 px, pleine largeur en dessous.
- **Avatars** — ronds, initiales sur fond déterministe (hash du nom modulo huit paires `[fond, texte]`, voir `src/lib/avatar.js`). Pas de photo.
- **Icônes** — traits SVG `viewBox="0 0 24 24"`, `fill:none`, `stroke-width:1.8` (`1.9` dans la nav basse).
- **Convention T– / T+** : avant la ligne = la course, après la ligne = le réseau. Elle reste **la lecture interne du produit**, pas un libellé d'interface.

**Le dossard recto/verso a quitté l'app** (il reste un sujet du site) : le Profil est désormais un avatar rond, un nom, et trois chiffres.

## Le modèle d'accès : on entre en courant, on reste en s'abonnant

Deux conditions, et elles ne se remplacent pas.

1. **Avoir couru au moins un R.O.I.** L'app ne s'ouvre pas sans une édition au compteur (`editions` dans `src/data/user.js`). Sans elle, on voit `AccesReserve` : la prochaine course, le compte à rebours, et comment prendre sa place — pas un mur. La pré-édition qui sert de laissez-passer est **l'Édition 00 — La Pilote**, novembre 2025 au Bois de Vincennes, 380 finishers (`EDITION_PILOTE`).
2. **Un abonnement à jour.** Il a remplacé les anciennes formules de course : ce n'est plus un supplément qu'on achète avec son dossard, c'est l'adhésion au réseau, à l'année. Trois paliers dans `src/data/plans.js` — **Membre** (9 €/mois, 90 €/an, offert la première année après ta première course) · **Premium** (29 €/mois, 290 €/an) · **Cercle** (190 €/mois, sur cooptation, quarante places). Le dossard, lui, se prend toujours sur le site, par édition.

**Abonnement expiré → lecture seule.** L'app ne se ferme pas : on garde les nouvelles, son dossard, le fil et ses conversations. Ce qui s'arrête, c'est d'écrire — proposer une rencontre, dire oui, répondre, publier, inviter. Un bandeau le dit en haut de la colonne, la liste « Pour toi » se met en pause avec un mot d'explication, et le champ de saisie des messages devient un bouton « Reprendre ». Côté code, un seul point de passage : `verrou()` dans `App.jsx` enveloppe chaque action qui écrit, explique pourquoi ça ne part pas, et ouvre le renouvellement.

Les deux états se regardent sans compte : **Profil → Aperçu des états** porte deux interrupteurs (abonnement expiré, compte sans édition courue).

## L'édition, et ta route vers elle

La course est annuelle, **le dernier samedi de novembre** — la prochaine est l'**Édition 01**, samedi 27 novembre 2027 à Paris La Défense. En ouvrant l'app, on voit d'abord son **numéro de dossard** et **où l'on en est** : c'est le bloc encre de l'accueil (`src/components/BlocEdition.jsx`).

`avancementEdition()` (`src/data/race.js`) calcule six jalons, dans l'ordre : *Ton dossard · Ton dossier · Ta distance · Ton sas de départ · Tes rendez-vous · Le jour J*. Un jalon est **fait** quand sa condition est remplie, **à venir** tant qu'il n'est pas encore ouvert (`ouvreA` = jours avant la course : le sas à J−90, les rendez-vous à J−42), **en cours** sinon. Rien n'est verrouillé par un palier : un jalon à venir dit seulement « pas encore, et voilà quand ». La timeline complète est dans la sheet « La course ».

## Les nouvelles de R.O.I

La première vocation de l'app : entre deux éditions, on ne laisse pas les gens sans nouvelles. `src/data/news.js` porte les annonces de l'organisation — le parcours, les vagues, le programme, ce que l'édition précédente a produit. Trois catégories (*La course · Le réseau · Pratique*), une nouvelle = un fait, une date, et **ce que ça change pour toi**. Jamais de communiqué. Les deux dernières sont sur l'accueil, toutes dans la sheet `NewsSheet`.

## Le pont avec le site : l'inscription là-bas, le dossard ici

L'inscription (compte, distance, formule, vague gardée, justificatif, validation, paiement) vit **sur le site**. L'app ne la refait pas : elle y envoie, puis elle **lit** le dossier.

- **Site → app** : depuis l'espace personnel du site, « Ouvrir mon dossard dans l'app » ouvre `https://www.runoninvestment.com/app/?dossier=E01-000123&email=…`. Au chargement, l'app appelle `GET https://www.runoninvestment.com/api/dossier?reference&email` (lecture publique, CORS ouvert, limitée à dix essais par minute), enregistre le dossier (`localStorage`, clé `roi1.dossier`), ouvre la fiche de l'édition et nettoie l'URL. Depuis l'app, on peut aussi relier un dossier à la main (référence + e-mail) dans la fiche de l'édition.
- **App → site** : « Prendre un dossard » envoie sur `/inscription/?distance=10&formule=premium` avec la distance et la formule choisies dans l'app ; « Ouvrir mon espace » et « Changer de formule » renvoient sur `/espace/`. Le site garde la vérité du dossier ; l'app affiche la référence, la vague et son tarif, la distance, la formule, et les quatre étapes (`demande → justificatif → valide → paye`).
- **Sans site joignable** (aperçu, hors ligne) : `src/lib/dossier.js` bascule en mode local, comme le site le fait sans serveur — la référence est acceptée telle quelle et le dossier est reconstruit depuis le profil, avec un bandeau « aperçu hors ligne ».
- Les faits de l'édition (`src/data/race.js`) sont ceux du site : Édition 01, Paris La Défense, **samedi 27 novembre 2027** (puis chaque année, fin novembre), *10 000 décideurs attendus*, trois distances (Le Sprint · Boucle Esplanade, La Référence · Entre les tours · le format central, Le Grand Format · 21,0975 km · distance officielle, « accès réseau ■ total » pour les trois), trois vagues (Early Bird 350 € jusqu'au 28 février 2027 → Régulier 400 € → Last Call 500 €, **à réaligner sur `server.js` du site**), les quatre étapes du dossier, le programme de l'après-midi `T+00…T+04`, les quatre principes, les quatre publics, les trois voies d'accès, la fiche du lieu. Les trois formules de course ont laissé la place aux trois paliers d'abonnement (voir « Le modèle d'accès »). Le site n'annonce ni dénivelé, ni temps de course, ni tracé précis : l'app n'en invente pas (la carte est un tracé indicatif, et le dit). `SITE_URL`, `APP_URL` et les adresses de contact y sont définis.

## Une course annuelle, un réseau toute l'année

Le fond et le ton de tout le texte de l'app sont fixés dans **[`CONTENU.md`](CONTENU.md)** : la course est le prétexte, le réseau est le sujet. Les quatre verbes — **recruter · lever · vendre · s'associer** — structurent le profil, l'annuaire, les rencontres et le pipeline. On y documente aussi ce qu'on emprunte aux formats qui existent déjà (clubs de fondateurs qui courent puis prennent un café, sorties mensuelles de dirigeants « pas de badge, pas de slide, pas de chrono », rencontres flash de salon, matchmaking par intention des apps d'événement, intros 1:1 hebdomadaires) et comment R.O.I l'adapte.

- **Accueil** — ton dossard et ta route vers la course (le seul bloc encre de l'app), ta semaine en trois
  chiffres, **ce qu'il y a à faire maintenant** (jusqu'à trois étapes, l'abonnement d'abord quand il
  touche à sa fin), les nouvelles de R.O.I, ton réseau en trois chiffres, puis le fil.
- **La course** (sheet, depuis la ligne de l'accueil ou « Ma course » dans les réglages) — le compte à
  rebours dans un bloc encre, les trois distances, le programme de l'après-midi, puis ton inscription :
  prendre un dossard sur le site, ou relier un dossier déjà ouvert.
- **Rencontres** — trois listes et rien d'autre : *Pour toi* (les propositions de la semaine, chacune
  expliquée en une phrase), *Chercher* (une barre de recherche et des filtres par intention, tous ouverts),
  *Contacts* (les demandes en attente d'abord, puis les personnes rencontrées, puis les demandes envoyées).
- **Les rencontres** — huit minutes, un sujet, un lieu : à l'Arena le jour J, en courant, autour d'un café,
  en visio. Six réservées à l'avance en Premium.
- **Le binôme** — la sortie à deux : jour, heure, lieu, distance, allure cible (la moyenne des deux).
- **Le suivi** (ex-« pipeline ») — où en est chaque relation : *Rencontré·e → En conversation → Présenté·e
  → En cours → Conclu*, avec les kilomètres investis par relation.
- **Ta semaine de course** — le volume hebdomadaire, les sorties, le temps couru et les kilomètres
  courus à plusieurs remontent dans le bloc « Cette semaine » de l'Accueil, et dans les stats des posts
  du fil (km · temps · allure · rencontrés). L'onglet *Courir* a disparu.
- **Messages** — les conversations et les groupes, dans une seule liste.
- **Profil** — ton avatar et ton numéro de dossard, trois chiffres, **tes courses** (les éditions déjà
  courues : dossard, chrono, classement, ce que la journée a produit), ce que tu cherches et ce que tu
  apportes, puis **une seule liste « Ton compte »** : ma course, rendez-vous, suivi, abonnement,
  invitations, applis connectées, nouvelles, confidentialité, revoir l'introduction, mode sobriété,
  réinitialisation — et l'aperçu des états.
- **Onboarding en trois écrans** — une course par an · un réseau toute l'année · **comment ça marche**
  (tu proposes, la personne dit oui, la conversation s'ouvre).

## Architecture

```
src/
  App.jsx              orchestrateur : état partagé + contexte + layout + overlays (+ lien profond ?dossier=)
  AppContext.js        contexte applicatif (useApp)
  data/race.js         l'édition : Édition 01 (nov. 2027), La Pilote, les six jalons d'avancement,
                       distances, vagues, programme, SITE_URL
  data/news.js         les nouvelles de R.O.I — la voix de l'organisation entre deux éditions
  data/plans.js        l'abonnement : Membre · Premium · Cercle, et l'état (actif / expiré)
  ../CONTENU.md        la bible de contenu : positionnement, ton, vocabulaire, emprunts aux formats existants
  data/                autres données fictives (user, network, profiling, events, messages, feed, activities…)
  lib/dossier.js       le pont : lecture du dossier sur le site, repli local
  lib/matching.js      moteur de matching comportemental « Pour toi »
  components/          Icon, Avatar, BottomNav, Sidebar, Sheet, BlocEdition, RouteMap, PostCard…
  components/primitives.jsx  Card, Btn, Chip, SectionTitle, Action, Chiffre, Tuile, Badge, ProgressBar, Logo
  components/Sheet.jsx  le conteneur commun des sheets (voile + panneau + sheetUp + en-tête collant)
  screens/             Accueil, Reseau, Messages, Profil, AccesReserve (le portail d'accès)
                       + fiches et sheets (RaceSheet = la course, NewsSheet = les nouvelles,
                       PlansSheet = l'abonnement)
  index.css            les classes partagées (.titre-section, .aide, .carte, .lien-bloc, .btn, .tag, .ico…)
public/fonts/          Archivo variable (les deux fichiers latin / latin-ext)
```

## Numérique responsable

- **Une seule fonte, auto-hébergée, deux fichiers** (Archivo latin préchargé, latin-ext en `font-display: swap`). JetBrains Mono a quitté le bundle avec les labels en capitales espacées. Aucun service tiers, aucun pisteur.
- **Chargement à la demande** — seul l'accueil est dans le bundle initial ; écrans, fiches et Leaflet sont chargés à l'ouverture.
- **Mode sobriété** (dans le profil, activé d'office si l'appareil signale « économiseur de données ») — pas de tuiles réseau sur les cartes, pas d'effets. Le **grain film a été supprimé de l'app** : c'était un filtre SVG plein écran, il ne coûte plus rien à personne.
- `prefers-reduced-motion` respecté.

## Stack

React 18 · Vite · Tailwind CSS · Leaflet (cartes). PWA installable (`manifest.webmanifest`, icône = le signe du site : encre, un filet craie, le point carré orange).

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production
```

> Déployée sur Railway : https://www.runoninvestment.com/app — c'est l'adresse que le site utilise pour « Ouvrir mon dossard dans l'app » (surchargeable côté site avec `data-app` sur `<body>`).
