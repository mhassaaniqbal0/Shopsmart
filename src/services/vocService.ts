import { api } from "../lib/api";

export type Comment = {
  _id: string;
  user: string;
  userName: string;
  text: string;
  likes: number;
  likedBy: string[];
  media: { type: "image" | "video"; url: string }[];
  shareCount: number;
  createdAt: string;
  replies: { user: string; userName: string; text: string; createdAt: string }[];
};

export const vocService = {
  getComments: async () => (await api.get<Comment[]>("/voc")).data,
  postComment: async (data: FormData) => (await api.post<Comment>("/voc", data)).data,
  addReply: async (id: string, text: string) => (await api.post<Comment>(`/voc/${id}/reply`, { text })).data,
  shareComment: async (id: string) => (await api.post<{ shareCount: number }>(`/voc/${id}/share`)).data,
  toggleLike: async (id: string) => (await api.post<{ likes: number; hasLiked: boolean }>(`/voc/${id}/like`)).data,
  submitFeedback: async (f: { subject: string; message: string; type: string }) => {
    await api.post("/support", { subject: `[${f.type}] ${f.subject}`, description: f.message, Priority: "Medium" });
  },
};
