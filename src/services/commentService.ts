import api from "./api";

// Matches DB schema: comments(id, user_id, book_id, comment, rating, created_at)
// Joined with users(name)
export interface Comment {
  id: number;
  comment: string;   // DB column name is 'comment', not 'content'
  rating: number;
  created_at: string;
  user_name: string; // joined from users.name
}

export async function getComments(bookId: string | number): Promise<Comment[]> {
  const { data } = await api.get(`/comments/${bookId}`);
  return data.data as Comment[];
}

export async function addComment(
  bookId: string | number,
  comment: string,   // matches the 'comment' column name
  rating: number = 5
): Promise<Comment> {
  // API body must use key 'comment' (not 'content') to match DB column
  const { data } = await api.post("/comments", { bookId, comment, rating });
  return data.data as Comment;
}
