// PlantSaathi push-notification handlers.
// This file is imported into the Workbox-generated service worker via
// vite.config.js → VitePWA → workbox.importScripts. It runs in the
// service-worker scope (self), so it can listen for push events even
// when the app/tab is closed.

// Fired when the server sends a Web Push message. Payload is JSON:
//   { title, body, url, tag }
self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch (e) {
    // Non-JSON payload — fall back to plain text body.
    data = { body: event.data ? event.data.text() : '' }
  }

  const title = data.title || 'PlantSaathi 🌱'
  const options = {
    body:  data.body || 'Your plants need some care today',
    icon:  '/icon-192.png',
    badge: '/icon-192.png',
    tag:   data.tag || 'plantsaathi-reminder',  // collapses duplicates
    renotify: true,
    data:  { url: data.url || '/garden' },
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

// Fired when the user taps the notification. Focus an existing tab if
// one is open, otherwise open a new window at the target URL.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const targetUrl = (event.notification.data && event.notification.data.url) || '/garden'

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          // Reuse an already-open PlantSaathi tab.
          if ('focus' in client) {
            client.navigate(targetUrl).catch(() => {})
            return client.focus()
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl)
        }
      })
  )
})
