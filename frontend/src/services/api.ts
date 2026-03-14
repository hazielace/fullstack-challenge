import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function login(username: string, password: string): Promise<string> {
  const { data } = await api.post('/auth/login', { username, password });
  return data.token as string;
}

export interface QRResponse {
  Q: number[][];
  R: number[][];
  stats: {
    max: number;
    min: number;
    average: number;
    sum: number;
    isDiagonal: boolean;
    isDiagonalQ?: boolean;
    isDiagonalR?: boolean;
    error?: string;
  };
}

export async function computeQR(matrix: number[][]): Promise<QRResponse> {
  const { data } = await api.post('/api/matrix/qr', { matrix });
  return data as QRResponse;
}

export default api;
