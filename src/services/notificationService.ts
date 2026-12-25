import { api } from "../lib/api";

export interface Notification {
  _id: string;
  sender: { _id: string; name?: string; firstName?: string; lastName?: string } | null;
  type: "like" | "comment" | "reply";
  commentId: { _id: string; text: string } | null;
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  getNotifications: async () => (await api.get<Notification[]>("/notifications")).data,
  markAsRead: async (id: string) => {
    await api.put(`/notifications/${id}/read`);
  },
  markAllAsRead: async () => {
    await api.put("/notifications/read-all");
  },
};
