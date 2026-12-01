import { api } from '@/core/api/client';
import type { Paginated } from '@/core/types';
import { compact } from '@/core/utils/format';

import type {
  CreateDoctorPayload,
  CreateReceptionistPayload,
  FilterParams,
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

  /** GET /admin/staff */
  getStaffUsers: (filter: FilterParams) =>
    api.get<Paginated<StaffUser> | StaffUser[]>('/admin/staff', compact(filter)),
};
