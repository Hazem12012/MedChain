import axios from 'axios'; import { mockAdapter } from './mock/mockAdapter';
const USE_MOCK = String(import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() !== 'false';
export const api = axios.create({ baseURL: USE_MOCK ? '' : import.meta.env.VITE_API_URL, headers: { 'Content-Type': 'application/json' }, timeout: 10000 });
if (USE_MOCK) api.defaults.adapter = mockAdapter;
api.interceptors.request.use((c) => { const t = localStorage.getItem('medchain_token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
api.interceptors.response.use(r => r, e => { if (e.response?.status === 401 && !window.location.pathname.startsWith('/login')) { localStorage.clear(); window.location.href = '/login'; } return Promise.reject(e); });
