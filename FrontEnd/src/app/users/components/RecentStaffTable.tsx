import { Badge, HStack, IconButton, Switch, Text } from '@chakra-ui/react';
import { FiX } from 'react-icons/fi';

import { DataTable, type Column } from '@/core/components/DataTable';
import { ROLES } from '@/core/types';
import { formatDateTime, roleLabel } from '@/core/utils/format';

import { useForgetStaff, useRecentStaff, useUpdateDoctorStatus } from '../hooks/useUsers';
import type { StaffUser } from '../types';

export function RecentStaffTable() {
  const { data, isLoading } = useRecentStaff();
  const update = useUpdateDoctorStatus();
  const forget = useForgetStaff();

  const columns: Column<StaffUser>[] = [
    { key: 'id', header: 'ID', width: '70px', render: (u) => `#${u.id}` },
    {
      key: 'name',
      header: 'Name',
      render: (u) => (
        <>
          <Text fontWeight="medium">{u.name}</Text>
          <Text textStyle="xs" color="fg.muted">
            {u.email}
          </Text>
        </>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => (
        <Badge colorPalette={u.role === ROLES.RECEPTIONIST ? 'purple' : 'blue'}>{roleLabel(u.role)}</Badge>
      ),
    },
    { key: 'specialty', header: 'Specialty', render: (u) => u.specialty || '—' },
    {
      key: 'status',
      header: 'Active',
      render: (u) =>
        u.role === ROLES.DOCTOR ? (
          <Switch.Root
            size="sm"
            colorPalette="teal"
            checked={u.is_active}
            disabled={update.isPending}
            onCheckedChange={(e) => update.mutate({ id: u.id, is_active: e.checked })}
          >
            <Switch.HiddenInput />
            <Switch.Control />
          </Switch.Root>
        ) : (
          <Badge colorPalette={u.is_active ? 'green' : 'gray'}>{u.is_active ? 'Active' : 'Inactive'}</Badge>
        ),
    },
    { key: 'updated', header: 'Updated', render: (u) => formatDateTime(u.updated_at) },
    {
      key: 'actions',
      header: '',
      align: 'end',
      render: (u) => (
        <HStack justify="end">
          <IconButton aria-label="Remove from list" size="xs" variant="ghost" onClick={() => forget(u.id)}>
            <FiX />
          </IconButton>
        </HStack>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={data}
      rowKey={(u) => u.id}
      isLoading={isLoading}
      emptyTitle="No staff created yet"
      emptyDescription="Doctors and receptionists you create from this browser will appear here."
    />
  );
}
