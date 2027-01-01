// Web Push subscription management for the PlantSaathi PWA.
//
// Flow: ask the OS for notification permission → subscribe to push via
// the service worker + VAPID public key → send the subscription to the
// server (/api/push-subscribe.php), which stores it against the
// signed-in user so the reminder cron can push to it later.
//
// Push REQUIRES sign-in: the server cron needs the user's synced plant
// data (users.data) to know which reminders are due. Guests get the
// in-app notification bell only.
//
// VAPID public key is safe to ship in the bundle (it's the public half
// of the keypair). Generate a pair with:  npx web-push generate-vapid-keys
// Put the PUBLIC key here; the PRIVATE key goes in secrets.php as
// $VAPID_PRIVATE_KEY (used by api/send-reminders.php).
const VAPID_PUBLIC_KEY = 'PASTE_YOUR_VAPID_PUBLIC_KEY_HERE'

export function isPushSupported() {
  return (
    'serviceWorker' in navigator &&
    'PushManager'   in window &&
    'Notification'  in window
  )
}

// 'granted' | 'denied' | 'default' | 'unsupported'
export function notificationPermission() {
  return isPushSupported() ? Notification.permission : 'unsupported'
}

// Has the user already got an active push subscription on this device?
export async function isSubscribed() {
  if (!isPushSupported()) return false
  try {
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()
    return !!sub
  } catch {
    return false
  }
}

// VAPID keys are base64url; the Push API wants a Uint8Array.
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64  = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw     = atob(base64)
  const arr     = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i)
  return arr
}

function authHeader() {
  const token = localStorage.getItem('authToken')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

// Request permission, subscribe, and register the subscription with the
// server. Throws with a user-friendly message on any failure.
export async function enablePush() {
  if (!isPushSupported()) {
    throw new Error('Notifications are not supported on this device/browser')
  }
  if (VAPID_PUBLIC_KEY.startsWith('PASTE_')) {
    throw new Error('Push not configured yet (missing VAPID key)')
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error('Notification permission was not granted')
  }

  const reg = await navigator.serviceWorker.ready
  let sub   = await reg.pushManager.getSubscription()
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly:      true,  // required by Chrome
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    })
  }

  const res = await fetch('/api/push-subscribe.php', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body:    JSON.stringify({ subscription: sub }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || 'Could not save subscription on the server')
  }
  return true
}

// Unsubscribe locally + tell the server to forget this device.
export async function disablePush() {
  if (!isPushSupported()) return
  try {
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()
    if (sub) {
      await fetch('/api/push-unsubscribe.php', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body:    JSON.stringify({ endpoint: sub.endpoint }),
      }).catch(() => {})
      await sub.unsubscribe()
    }
  } catch {
    // Best-effort — even if server call fails, local unsubscribe ran.
  }
}
