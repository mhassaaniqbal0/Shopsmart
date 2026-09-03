import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/voc';

export type Comment = {
  _id: string;
  user: string;
  userName: string;
  text: string;
  likes: number;
  likedBy: string[];
  media: { type: 'image' | 'video'; url: string }[];
  shareCount: number;
  createdAt: string;
  replies: {
    user: string;
    userName: string;
    text: string;
    createdAt: string;
  }[];
}

export const vocService = {
  getComments: async (): Promise<Comment[]> => {
    try {
      const res = await axios.get<Comment[]>(API_BASE);
      return res.data;
    } catch (error) {
      console.error('Error fetching comments:', error);
      return [];
    }
  },

  postComment: async (commentData: FormData): Promise<Comment> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');
      const res = await axios.post<Comment>(API_BASE, commentData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        },
      });
      return res.data;
    } catch (error) {
      console.error('Error posting comment:', error);
      throw error;
    }
  },

  addReply: async (commentId: string, text: string, userName: string): Promise<Comment> => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');
      const res = await axios.post<Comment>(`${API_BASE}/${commentId}/reply`, { text, userName }, {
        headers: { 
          'Authorization': `Bearer ${token}`
        },
      });
      return res.data;
    } catch (error) {
      console.error('Error adding reply:', error);
      throw error;
    }
  },

  shareComment: async (commentId: string): Promise<{ shareCount: number }> => {
    try {
      const res = await axios.post<{ shareCount: number }>(`${API_BASE}/${commentId}/share`);
      return res.data;
    } catch (error) {
      console.error('Error sharing comment:', error);
      throw error;
    }
  },

  toggleLike: async (commentId: string): Promise<{ likes: number; hasLiked: boolean }> => {
    try {
      const token = localStorage.getItem('token');
      console.log("vocService: toggleLike called for comment:", commentId, "Token length:", token ? token.length : 0, "Token prefix:", token ? token.substring(0, 10) : "N/A");
      if (!token) throw new Error('No authentication token found');
      
      const res = await axios.post<{ likes: number; hasLiked: boolean }>(`${API_BASE}/${commentId}/like`, {}, {
        headers: { 
          'Authorization': `Bearer ${token}`
        },
      });
      return res.data;
    } catch (error) {
      console.error('Error toggling like:', error);
      throw error;
    }
  },

  submitFeedback: async (feedbackData: { subject: string; message: string; type: string }) => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/support', {
        subject: feedbackData.subject,
        description: feedbackData.message,
        Priority: 'Medium', 
      }, {
        headers: { 
          'Authorization': `Bearer ${token}`
        },
      });
      return res.data;
    } catch (error) {
      console.error('Error submitting feedback:', error);
      throw error;
    }
  },
};
