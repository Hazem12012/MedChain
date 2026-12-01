import { api } from '@/core/api/client';

import type {
  CreateDoctorPayload,
  CreateReceptionistPayload,
  StaffUser,
  UpdateDoctorStatusPayload,
} from '../types';

export const usersApi = {
  /** POST /admin/doctors */
  createDoctor: (payload: CreateDoctorPayload) => api.post<StaffUser>('/admin/doctors', payload),

  /** POST /admin/receptionists */
  createReceptionist: (payload: CreateReceptionistPayload) =>
    api.post<StaffUser>('/admin/receptionists', payload),

  /** PATCH /admin/doctors/:id/status */
  updateDoctorStatus: (id: number, payload: UpdateDoctorStatusPayload) =>
    api.patch<StaffUser>(`/admin/doctors/${id}/status`, payload),
};
