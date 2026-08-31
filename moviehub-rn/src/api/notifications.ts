import api from './client';

export async function getNotificationsApi(page: number = 1) {
  const { data } = await api.get('/notifications', { params: { page, limit: 50 } });
  return data;
}

export async function markNotificationReadApi(id: string) {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data;
}

export async function markAllNotificationsReadApi() {
  const { data } = await api.patch('/notifications/read-all');
  return data;
}
