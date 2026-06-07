import { initializeApp } from "firebase/app";
import {
  getMessaging,
  getToken,
  isSupported,
  Messaging,
} from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyBqkrywRDquA16EO8AdwNQr2O48paYe57U",
  authDomain: "pmihk-a405c.firebaseapp.com",
  projectId: "pmihk-a405c",
  storageBucket: "pmihk-a405c.firebasestorage.app",
  messagingSenderId: "310672084494",
  appId: "1:310672084494:web:de678a4f14418a2c91365f",
  measurementId: "G-NF1995PNVD",
};
export const firebaseApp = initializeApp(firebaseConfig);

export async function getFirebaseMessaging(): Promise<Messaging | null> {
  const supported = await isSupported();

  if (!supported) return null;

  return getMessaging(firebaseApp);
}

export async function requestFcmToken() {
  const messaging = await getFirebaseMessaging();

  if (!messaging) return null;

  const permission = await Notification.requestPermission();

  if (permission !== "granted") return null;

  const registration = await navigator.serviceWorker.register(
    "/firebase-messaging-sw.js",
    {
      scope: "/",
    },
  );

  return getToken(messaging, {
    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
}
