import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '../api/usersApi';
import type { UpdateDoctorStatusPayload } from '../types';
import { staffKeys } from '../utils/queryKeys';
import { notify } from '@/core/components/notify';

export function useCreateDoctor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: usersApi.createDoctor,
    onSuccess: (user) => {
      qc.invalidateQueries({ queryKey: staffKeys.lists() });
      notify.success('Doctor created', `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, 'Could not create doctor'),
  });
}

export function useCreateReceptionist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: usersApi.createReceptionist,
    onSuccess: (user) => {
      qc.invalidateQueries({ queryKey: staffKeys.lists() });
      notify.success('Receptionist created', `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, 'Could not create receptionist'),
  });
}

export function useUpdateDoctorStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: UpdateDoctorStatusPayload & { id: number }) =>
      usersApi.updateDoctorStatus(id, payload),
    onSuccess: (user) => {
      qc.invalidateQueries({ queryKey: staffKeys.lists() });
      notify.success(`Doctor ${user.is_active ? 'activated' : 'deactivated'}`, user.name);
    },
    onError: (error) => notify.error(error, 'Could not update doctor status'),
  });
}
