import { Input, Text } from "@chakra-ui/react";
import { useState } from "react";

import { FormDialog } from "@/core/components/form/FormDialog";
import { FormField } from "@/core/components/form/FormField";
import { getFieldErrors } from "@/core/utils/errors";

import { useAssignDoctor } from "../hooks/usePatients";
import type { AdminPatient } from "../types";

interface AssignDoctorDialogProps {
  patient: AdminPatient | null;
  onClose: () => void;
}

export function AssignDoctorDialog({
  patient,
  onClose,
}: AssignDoctorDialogProps) {
  const [doctorId, setDoctorId] = useState("");
  const [error, setError] = useState<string>();
  const assign = useAssignDoctor();

  const close = () => {
    setDoctorId("");
    setError(undefined);
    assign.reset();
    onClose();
  };

  const submit = async () => {
    const id = Number(doctorId);
    if (!Number.isInteger(id) || id <= 0) {
      setError("Enter a valid doctor ID");
      return;
    }
    if (!patient) return;
    try {
      await assign.mutateAsync({ patientId: patient.id, doctorId: id });
      close();
    } catch {
      /* toast shown by hook */
    }
  };

  return (
    <FormDialog
      title="Assign doctor"
      open={!!patient}
      onClose={close}
      onSubmit={submit}
      submitLabel="Assign"
      isSubmitting={assign.isPending}
      size="sm">
      <Text textStyle="sm" color="fg.muted">
        Patient: <b>{patient?.name}</b>
        {patient?.current_doctor_id
          ? ` — currently doctor #${patient.current_doctor_id}`
          : " — unassigned"}
      </Text>
      <FormField
        label="Doctor ID"
        required
        error={error ?? getFieldErrors(assign.error).doctor_id}>
        <Input
          type="number"
          min={1}
          value={doctorId}
          onChange={(e) => setDoctorId(e.target.value)}
        />
      </FormField>
    </FormDialog>
  );
}
