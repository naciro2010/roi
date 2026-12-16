import { Capacitor } from '@capacitor/core'
import { membreStocke, parametresDuLien } from './membre'

/* Le pont avec l'enveloppe native (Capacitor). Sur le web, tout ici est un
   no-op : l'app reste la PWA qu'elle a toujours été. */
export const estNatif = Capacitor.isNativePlatform()
export const plateforme = Capacitor.getPlatform() // 'ios' | 'android' | 'web'

/* Au démarrage : barre d'état craie, écran de lancement retiré, et le bouton
   « retour » d'Android qui ferme d'abord la sheet ouverte (via `surRetour`)
   avant de quitter l'app. */
export async function initNatif({ surRetour } = {}) {
  if (!estNatif) return
  try {
    const [{ StatusBar, Style }, { SplashScreen }, { App }] = await Promise.all([
      import('@capacitor/status-bar'),
      import('@capacitor/splash-screen'),
      import('@capacitor/app'),
    ])
    if (plateforme === 'android') {
      await StatusBar.setBackgroundColor({ color: '#EFEDE8' })
    }
    await StatusBar.setStyle({ style: Style.Light })
    await SplashScreen.hide()
    App.addListener('backButton', ({ canGoBack }) => {
      if (surRetour && surRetour()) return
      if (canGoBack) window.history.back()
      else App.exitApp()
    })
    /* Un lien ouvre l'app installée (roi://entrer?jeton=…, ?invitation=CODE) :
       on recharge l'écran d'entrée avec ses paramètres. Un membre déjà entré
       n'est pas remplacé par un lien : il lui faut d'abord quitter l'appareil. */
    const ouvre = (url) => {
      // Le retour de Strava (roi://entrer?strava=ok) : l'app est ouverte, elle l'apprend sans recharger.
      let strava = null
      try { strava = new URL(url).searchParams.get('strava') } catch { /* lien illisible */ }
      if (strava) { window.dispatchEvent(new CustomEvent('roi:strava', { detail: strava })); return }
      const parametres = parametresDuLien(url)
      if (parametres && !membreStocke()) window.location.replace(`${window.location.pathname}?${parametres}`)
    }
    App.addListener('appUrlOpen', ({ url }) => ouvre(url))
    // L'app lancée à froid par un lien : il est lu une fois, au démarrage.
    if (!new URLSearchParams(window.location.search).toString()) {
      App.getLaunchUrl().then((l) => { if (l?.url) ouvre(l.url) }).catch(() => {})
    }
  } catch {
    /* un plugin manquant ne doit jamais bloquer l'app */
  }
}

/* Notifications push : demandées seulement quand l'utilisateur les accepte
   (jamais au premier lancement). Nécessite Firebase (Android) et la clé APNs
   (iOS) — voir STORES.md. Renvoie le jeton d'appareil ou null. */
export async function activerPush() {
  if (!estNatif) return null
  try {
    const { PushNotifications } = await import('@capacitor/push-notifications')
    const etat = await PushNotifications.requestPermissions()
    if (etat.receive !== 'granted') return null
    return await new Promise((resolve) => {
      PushNotifications.addListener('registration', (t) => resolve(t.value))
      PushNotifications.addListener('registrationError', () => resolve(null))
      PushNotifications.register()
    })
  } catch {
    return null
  }
}
