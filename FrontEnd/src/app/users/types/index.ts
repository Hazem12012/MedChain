import type { PageParams, User } from '@/core/types';

/** dto.CreateDoctorRequest */
export interface CreateDoctorPayload {
  name: string;
  email: string;
  password: string;
  specialty: string;
}

/** dto.CreateReceptionistRequest */
export interface CreateReceptionistPayload {
  name: string;
  email: string;
  password: string;
}

/** dto.UpdateDoctorStatusRequest */
export interface UpdateDoctorStatusPayload {
  is_active: boolean;
}

export interface FilterParams extends PageParams {
  role?: string;
  is_active?: boolean;
  q?: string;
}

export type StaffUser = User;
