import toast from "react-hot-toast";
import { api } from "@/src/lib/api";
import { requestFcmToken } from "@/src/lib/firebase";

export function EnableNotificationsButton() {
  async function handleEnableNotifications() {
    try {
      const token = await requestFcmToken();

      if (!token) {
        toast.error("Notification permission was not granted.");
        return;
      }

      await api.post("/notification-tokens", {
        token,
        platform: "web",
      });

      toast.success("Notifications enabled.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to enable notifications.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleEnableNotifications}
      className="rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white"
    >
      Enable Notifications
    </button>
  );
}
