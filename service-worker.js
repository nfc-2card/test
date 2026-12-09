self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// استقبال إشعار Push وإظهاره على شاشة الجوال
self.addEventListener('push', (event) => {
  let payload = {
    title: 'طلبك جاهز للاستلام ☕',
    body: 'تم تجهيز طلبك الآن، حياك للاستلام.',
    orderNum: ''
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch (e) {
      payload.body = event.data.text() || payload.body;
    }
  }

  const targetUrl = payload.orderNum
    ? `./index.html?order=${encodeURIComponent(payload.orderNum)}`
    : './index.html';

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: 'https://cdn-icons-png.flaticon.com/512/924/924514.png',
      badge: 'https://cdn-icons-png.flaticon.com/512/924/924514.png',
      vibrate: [300, 150, 300],
      tag: payload.orderNum ? `order-${payload.orderNum}` : 'cafe-pager-ready',
      renotify: true,
      requireInteraction: true,
      data: { url: targetUrl }
    })
  );
});

// عند ضغط العميل على الإشعار يفتح صفحة طلبه مباشرة
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = (event.notification.data && event.notification.data.url) || './index.html';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes('index.html') && 'focus' in client) {
          client.navigate(urlToOpen);
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});