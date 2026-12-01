import { Button, HStack, Input, Switch, Text } from '@chakra-ui/react';
import { useState, type FormEvent } from 'react';
import { FiSave } from 'react-icons/fi';

import { FormField } from '@/core/components/FormField';
import { SectionCard } from '@/core/components/SectionCard';

import { useUpdateDoctorStatus } from '../hooks/useUsers';

/** Activate / deactivate any doctor by ID (PATCH /admin/doctors/:id/status). */
export function DoctorStatusForm() {
  const [doctorId, setDoctorId] = useState('');
  const [active, setActive] = useState(true);
  const update = useUpdateDoctorStatus();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const id = Number(doctorId);
    if (!id) return;
    update.mutate({ id, is_active: active });
  };

  return (
    <SectionCard title="Doctor status by ID">
      <form onSubmit={submit}>
        <HStack align="end" gap="4" wrap="wrap">
          <FormField label="Doctor ID" maxW="40">
            <Input type="number" min={1} value={doctorId} onChange={(e) => setDoctorId(e.target.value)} />
          </FormField>
          <Switch.Root
            colorPalette="teal"
            checked={active}
            onCheckedChange={(e) => setActive(e.checked)}
            pb="2"
          >
            <Switch.HiddenInput />
            <Switch.Control />
            <Switch.Label>
              <Text>{active ? 'Active' : 'Inactive'}</Text>
            </Switch.Label>
          </Switch.Root>
          <Button type="submit" colorPalette="teal" loading={update.isPending} disabled={!Number(doctorId)}>
            <FiSave /> Update
          </Button>
        </HStack>
      </form>
    </SectionCard>
  );
}
