const CACHE_NAME = 'clonezap-pwa-v5';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});

async function exibirNotificacaoBarra({ title, body, chatId, tag }) {
  const options = {
    body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: tag || (chatId ? `clonezap-chat-${chatId}` : 'clonezap-geral'),
    renotify: true,
    vibrate: [150, 70, 150],
    data: { chatId },
    actions: [
      { action: 'reply', type: 'text', title: '↩️ Responder', placeholder: 'Digite sua resposta...' },
      { action: 'mark-read', title: '✔ Marcar lida' }
    ]
  };

  try {
    await self.registration.showNotification(title, options);
  } catch (err) {
    // Fallback para navegadores sem suporte a actions/type:'text'
    delete options.actions;
    await self.registration.showNotification(title, options);
  }
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;

  if (data.type === 'SHOW_SYSTEM_NOTIFICATION') {
    event.waitUntil(exibirNotificacaoBarra(data));
  } else if (data.type === 'SCHEDULE_NOTIFICATION') {
    const delay = Math.max(0, Math.min(30000, Number(data.delayMs) || 5000));
    event.waitUntil(
      new Promise((resolve) => {
        setTimeout(() => {
          exibirNotificacaoBarra(data).finally(resolve);
        }, delay);
      })
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const chatId = event.notification.data ? event.notification.data.chatId : null;
  const action = event.action;
  const replyText = event.reply;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      if (action === 'mark-read' && chatId) {
        clientList.forEach((client) => client.postMessage({ type: 'MARK_CHAT_READ', chatId }));
        return;
      }

      if (action === 'reply' && replyText && chatId) {
        if (clientList.length > 0) {
          clientList.forEach((client) => client.postMessage({ type: 'NOTIFICATION_REPLY', chatId, text: replyText }));
          return;
        }
      }

      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if (chatId) {
            client.postMessage({ type: 'OPEN_CHAT', chatId });
          }
          return;
        }
      }

      if (self.clients.openWindow) {
        const targetUrl = chatId ? `./index.html?chat=${encodeURIComponent(chatId)}` : './index.html';
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
