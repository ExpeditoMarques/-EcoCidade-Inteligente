importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDj1fO_h4KsbL9wz2qtH7PRdDClzGc8hKw",
  authDomain: "ecocidade-inteligente.firebaseapp.com",
  projectId: "ecocidade-inteligente",
  storageBucket: "ecocidade-inteligente.firebasestorage.app",
  messagingSenderId: "882034469996",
  appId: "1:882034469996:web:112364d77c247fa329bc49"
});

const messaging = firebase.messaging();
messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {};
  const title = notification.title || "EcoCidade Inteligente";
  const options = {
    body: notification.body || "Sua ocorrência recebeu uma atualização.",
    icon: "./../icon.svg",
    badge: "./../icon.svg",
    tag: payload.data?.occurrenceId || "ecocidade-atualizacao",
    data: { url: "https://expeditomarques.github.io/-EcoCidade-Inteligente/" }
  };
  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "https://expeditomarques.github.io/-EcoCidade-Inteligente/";
  event.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
    for (const client of windows) {
      if (client.url.startsWith("https://expeditomarques.github.io/-EcoCidade-Inteligente/") && "focus" in client) return client.focus();
    }
    return clients.openWindow(target);
  }));
});
