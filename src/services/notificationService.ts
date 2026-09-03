import axios from 'axios';

const API_URL = 'http://localhost:5000/api/notifications';

export interface Notification {
  _id: string;
  recipient: string;
  sender: {
    _id: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    email?: string;
    username?: string;
  };
  type: 'like' | 'comment' | 'reply';
  commentId: {
    _id: string;
    text: string;
  };
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  getNotifications: async (): Promise<Notification[]> => {
    try {
      const token = localStorage.getItem('token');
      console.log("notificationService: getNotifications called. Token length:", token ? token.length : 0, "Token prefix:", token ? token.substring(0, 10) : "N/A");
      if (!token) return [];
      const response = await axios.get<Notification[]>(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        console.error("❌ Notification Auth Error (401):", error.response.data?.message || "Unauthorized");
      } else {
        console.error("❌ Error fetching notifications:", error.message);
      }
      return [];
    }
  },

  markAsRead: async (id: string): Promise<void> => {
    const token = localStorage.getItem('token');
    if (!token) return;
    await axios.put(`${API_URL}/${id}/read`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
  },

  markAllAsRead: async (): Promise<void> => {
    const token = localStorage.getItem('token');
    if (!token) return;
    await axios.put(`${API_URL}/read-all`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
};
