import api from './api';

export async function fetchMyProfile() {
  const { data } = await api.get('/users/profile');
  return data;
}

export async function updateMyProfile(formData) {
  const { data } = await api.put('/users/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function fetchPublicProfile(username) {
  const { data } = await api.get(`/users/public/${encodeURIComponent(username)}`);
  return data;
}

export async function fetchUserBlogs(userId) {
  const { data } = await api.get(`/users/${userId}/blogs`);
  return data;
}
