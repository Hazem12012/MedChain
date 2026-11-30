import { api } from './client'; import type { LoginResponse } from '../types';
export const login = (employee_id: string, password: string) => api.post<LoginResponse>('/api/auth/login', { employee_id, password }).then(r => r.data);
