importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAZMpG6NevkrG3hXtJZOGp529v60_7LQ8M",
  authDomain: "cafe-pager-42ba8.firebaseapp.com",
  databaseURL: "https://cafe-pager-42ba8-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "cafe-pager-42ba8",
  storageBucket: "cafe-pager-42ba8.firebasestorage.app",
  messagingSenderId: "967013486754",
  appId: "1:967013486754:web:dd3fc3801d8344ed5507fb",
  measurementId: "G-8HQTN76FMM"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const data = payload.data || {};
  const notif = payload.notification || {};

  const title = notif.title || data.title || "طلبك جاهز للاستلام ☕";
  const orderNum = data.orderNum || "";
  const body = notif.body || data.body || (
    orderNum
      ? `الطلب رقم (${orderNum}) أصبح جاهزاً الآن، حياك للاستلام.`
      : "تم تجهيز طلبك الآن، حياك للاستلام."
  );

  const targetUrl = orderNum
    ? `./index.html?order=${encodeURIComponent(orderNum)}`
    : "./index.html";

  self.registration.showNotification(title, {
    body,
    icon: "https://cdn-icons-png.flaticon.com/512/924/924514.png",
    badge: "https://cdn-icons-png.flaticon.com/512/924/924514.png",
    vibrate: [300, 150, 300],
    tag: orderNum ? `order-${orderNum}` : "cafe-pager-ready",
    renotify: true,
    requireInteraction: true,
    data: { url: targetUrl }
  });
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  try {
    const raw = event.data.json();
    // إذا كانت الرسالة لا تحتوي على حقل notification أو فشل onBackgroundMessage نعرضها مباشرة
    if (!raw.notification) {
      const d = raw.data || raw;
      const title = d.title || "طلبك جاهز للاستلام ☕";
      const orderNum = d.orderNum || "";
      const body = d.body || (
        orderNum
          ? `الطلب رقم (${orderNum}) أصبح جاهزاً الآن.`
          : "تم تجهيز طلبك الآن."
      );
      const targetUrl = orderNum
        ? `./index.html?order=${encodeURIComponent(orderNum)}`
        : "./index.html";

      event.waitUntil(
        self.registration.showNotification(title, {
          body,
          icon: "https://cdn-icons-png.flaticon.com/512/924/924514.png",
          vibrate: [300, 150, 300],
          tag: orderNum ? `order-${orderNum}` : "cafe-pager-ready",
          renotify: true,
          requireInteraction: true,
          data: { url: targetUrl }
        })
      );
    }
  } catch (e) {}
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const urlToOpen = (event.notification.data && event.notification.data.url) || "./index.html";

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes("index.html") && "focus" in client) {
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