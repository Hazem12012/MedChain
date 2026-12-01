import { Button, Stack } from '@chakra-ui/react';
import { useState } from 'react';
import { FiUserPlus, FiUsers } from 'react-icons/fi';
import { FaUserMd } from 'react-icons/fa';

import { PageHeader } from '@/core/components/PageHeader';
import { SectionCard } from '@/core/components/SectionCard';

import { CreateStaffDialog } from '../components/CreateStaffDialog';
import { DoctorStatusForm } from '../components/DoctorStatusForm';
import { RecentStaffTable } from '../components/RecentStaffTable';

export function StaffPage() {
  const [dialog, setDialog] = useState<'doctor' | 'receptionist' | null>(null);

  return (
    <>
      <PageHeader
        icon={<FiUsers />}
        title="Staff"
        description="Create doctors and receptionists, and manage doctor availability."
        actions={
          <>
            <Button variant="outline" onClick={() => setDialog('receptionist')}>
              <FiUserPlus /> Receptionist
            </Button>
            <Button colorPalette="teal" onClick={() => setDialog('doctor')}>
              <FaUserMd /> Doctor
            </Button>
          </>
        }
      />

      <Stack gap="6">
        <DoctorStatusForm />
        <SectionCard title="Recently managed staff">
          <RecentStaffTable />
        </SectionCard>
      </Stack>

      <CreateStaffDialog kind={dialog ?? 'doctor'} open={dialog !== null} onClose={() => setDialog(null)} />
    </>
  );
}
