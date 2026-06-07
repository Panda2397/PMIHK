// src/components/firebase/NotificationListener.tsx

"use client";

import { useEffect } from "react";
import { onMessage } from "firebase/messaging";
import { getFirebaseMessaging } from "@/src/lib/firebase";

export default function NotificationListener() {
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    async function setup() {
      const messaging = await getFirebaseMessaging();

      if (!messaging) return;

      unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground FCM message:", payload);

        if (Notification.permission === "granted") {
          new Notification(payload.notification?.title ?? "PMIHK Alert", {
            body: payload.notification?.body ?? "New alert available.",
            icon: "/icon.png",
          });
        }
      });
    }

    setup();

    return () => {
      unsubscribe?.();
    };
  }, []);

  return null;
}
