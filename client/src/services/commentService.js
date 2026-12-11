import api from './api';

export async function fetchCommentsByBlog(blogId) {
  const { data } = await api.get(`/comments/${blogId}`);
  return data;
}

export async function createComment(payload) {
  const { data } = await api.post('/comments', payload);
  return data;
}

export async function deleteComment(commentId) {
  const { data } = await api.delete(`/comments/${commentId}`);
  return data;
}
