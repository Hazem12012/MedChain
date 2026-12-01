
import { useMutation } from "@tanstack/react-query";
import { notify } from "@/core/components/notify";
import { usersApi } from "../api/usersApi";
import type {  UpdateDoctorStatusPayload } from "../types";



export function useCreateDoctor() {
  return useMutation({
    mutationFn: usersApi.createDoctor,
    onSuccess: (user) => {
      notify.success("Doctor created", `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, "Could not create doctor"),
  });
}

export function useCreateReceptionist() {
  return useMutation({
    mutationFn: usersApi.createReceptionist,
    onSuccess: (user) => {
      notify.success("Receptionist created", `${user.name} (#${user.id})`);
    },
    onError: (error) => notify.error(error, "Could not create receptionist"),
  });
}

export function useUpdateDoctorStatus() {
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: UpdateDoctorStatusPayload & { id: number }) =>
      usersApi.updateDoctorStatus(id, payload),
    onSuccess: (user) => {
      notify.success(
        `Doctor ${user.is_active ? "activated" : "deactivated"}`,
        user.name,
      );
    },
    onError: (error) => notify.error(error, "Could not update doctor status"),
  });
}
