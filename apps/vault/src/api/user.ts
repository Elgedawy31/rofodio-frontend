import axios from 'axios';

export const getMe = () =>
  axios.get(`${import.meta.env.VITE_API_BASE_URL}/users/me`);

export const login = (data: { email: string; password: string }) =>
  axios.post(`${import.meta.env.VITE_API_BASE_URL}/login`, data);

export const logout = () =>
  axios.post(`${import.meta.env.VITE_API_BASE_URL}/logout`);

export const getAllUsers = () =>
  axios.get(`${import.meta.env.VITE_API_BASE_URL}/users`);

export const getUserById = (id: string) =>
  axios.get(`${import.meta.env.VITE_API_BASE_URL}/users/${id}`);

export const updateUser = (id: string, data: any) =>
  axios.put(`${import.meta.env.VITE_API_BASE_URL}/users/${id}`, data);

export const deleteUser = (id: string) =>
  axios.delete(`${import.meta.env.VITE_API_BASE_URL}/users/${id}`);
