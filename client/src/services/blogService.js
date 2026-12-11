import api from './api';

export async function fetchBlogs(params = {}) {
  const { data } = await api.get('/blogs', { params });
  return data;
}

export async function searchBlogs(params = {}) {
  const { data } = await api.get('/blogs/search', { params });
  return data;
}

export async function fetchBlogById(id, options = {}) {
  const { data } = await api.get(`/blogs/${id}`, {
    params: options.noView ? { noView: 'true' } : undefined,
  });
  return data;
}

export async function createBlog(formData) {
  const { data } = await api.post('/blogs', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateBlog(id, formData) {
  const { data } = await api.put(`/blogs/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteBlog(id) {
  const { data } = await api.delete(`/blogs/${id}`);
  return data;
}
