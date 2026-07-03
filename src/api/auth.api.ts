import client from './client';

export const login = async (email: string, password: string) => {
  const res = await client.post('/auth/login', { email, password });
  return res.data;
};

export const register = async (data: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) => {
  const res = await client.post('/auth/register', data);
  return res.data;
};

export const getProfile = async () => {
  const res = await client.get('/auth/profile');
  return res.data;
};
