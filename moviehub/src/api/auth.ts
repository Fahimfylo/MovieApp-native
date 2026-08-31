import api from './client';

export async function loginApi(email: string, password: string) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function registerApi(name: string, email: string, password: string) {
  const { data } = await api.post('/auth/register', { name, email, password });
  return data;
}

export async function verifyEmailApi(email: string, code: string) {
  const { data } = await api.post('/auth/verify-email', { email, code });
  return data;
}

export async function resendVerificationApi(email: string) {
  const { data } = await api.post('/auth/resend-verification', { email });
  return data;
}

export async function forgotPasswordApi(email: string) {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
}

export async function resetPasswordApi(token: string, password: string) {
  const { data } = await api.post('/auth/reset-password', { token, password });
  return data;
}

export async function logoutApi() {
  try {
    await api.post('/auth/logout');
  } catch {
    // Ignore logout errors
  }
}

export async function getMeApi() {
  const { data } = await api.get('/auth/me');
  return data.data;
}
