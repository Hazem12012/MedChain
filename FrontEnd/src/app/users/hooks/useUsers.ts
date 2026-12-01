import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { notify } from '@/core/components/Toaster';

import { usersApi } from '../api/usersApi';
import type { StaffUser, UpdateDoctorStatusPayload } from '../types';
import { readRecentStaff, removeRecentStaff, staffKeys, upsertRecentStaff } from '../utils/recentStaff';

/** Locally remembered staff (no list endpoint on the backend). */
export function useRecentStaff() {
  return useQuery({
    queryKey: staffKeys.recent(),
    queryFn: () => readRecentStaff(),
    staleTime: Infinity,
  });
}

function useRememberStaff() {
  const qc = useQueryClient();
  return (user: StaffUser) => qc.setQueryData(staffKeys.recent(), upsertRecentStaff(user));
}

export function useForgetStaff() {
  const qc = useQueryClient();
  return (id: number) => qc.setQueryData(staffKeys.recent(), removeRecentStaff(id));
}

export function useCreateDoctor() {
  const remember = useRememberStaff();
  return useMutation({
    mutationFn: usersApi.createDoctor,
    onSuccess: (user) => {
      remember(user);
      notify.success('Doctor created', `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, 'Could not create doctor'),
  });
}

export function useCreateReceptionist() {
  const remember = useRememberStaff();
  return useMutation({
    mutationFn: usersApi.createReceptionist,
    onSuccess: (user) => {
      remember(user);
      notify.success('Receptionist created', `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, 'Could not create receptionist'),
  });
}

export function useUpdateDoctorStatus() {
  const remember = useRememberStaff();
  return useMutation({
    mutationFn: ({ id, ...payload }: UpdateDoctorStatusPayload & { id: number }) =>
      usersApi.updateDoctorStatus(id, payload),
    onSuccess: (user) => {
      remember(user);
      notify.success(`Doctor ${user.is_active ? 'activated' : 'deactivated'}`, user.name);
    },
    onError: (error) => notify.error(error, 'Could not update doctor status'),
  });
}
