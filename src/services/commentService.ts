import api from "./api";

export interface Comment {
  id: number;
  content: string;
  rating: number;
  created_at: string;
  user_name: string;
  user_avatar: string;
}

export async function getComments(bookId: string | number): Promise<Comment[]> {
  const { data } = await api.get(`/comments/${bookId}`);
  return data.data as Comment[];
}

export async function addComment(
  bookId: string | number,
  content: string,
  rating: number = 5
): Promise<Comment> {
  const { data } = await api.post("/comments", { bookId, content, rating });
  return data.data as Comment;
}
