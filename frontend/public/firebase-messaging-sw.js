// public/firebase-messaging-sw.js

try {
  importScripts(
    "https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js",
  );
  importScripts(
    "https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js",
  );

  firebase.initializeApp({
    apiKey: "AIzaSyBqkrywRDquA16EO8AdwNQr2O48paYe57U",
    authDomain: "pmihk-a405c.firebaseapp.com",
    projectId: "pmihk-a405c",
    storageBucket: "pmihk-a405c.firebasestorage.app",
    messagingSenderId: "310672084494",
    appId: "1:310672084494:web:de678a4f14418a2c91365f",
  });

  const messaging = firebase.messaging();

  messaging.onBackgroundMessage(function (payload) {
    const title =
      payload.notification && payload.notification.title
        ? payload.notification.title
        : "Emergency Alert";

    const body =
      payload.notification && payload.notification.body
        ? payload.notification.body
        : "New alert available.";

    self.registration.showNotification(title, {
      body: body,
      icon: "/icon.png",
      data: {
        url: payload.data && payload.data.url ? payload.data.url : "/alerts",
      },
    });
  });
} catch (error) {
  console.error("firebase sw failed", error);
}
