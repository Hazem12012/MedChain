import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, Stack, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import HistoryIcon from '@mui/icons-material/History';
import DataTable from '../../components/DataTable'; import { getAuditLogs } from '../../api/admin'; import { getErrorMessage } from '../../utils/errors'; import { formatDateTime, ACTION_COLOR } from '../../utils/format';
export default function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setLogs(await getAuditLogs()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const columns = [
    { key: 'details', label: 'التفاصيل', render: (l: any) => <Typography variant="body2" fontSize="0.85rem" sx={{ maxWidth: 350 }} noWrap title={l.details}>{l.details}</Typography> },
    { key: 'target', label: 'الهدف', render: (l: any) => { const map: any = { patient: 'مريض', user: 'مستخدم', request: 'طلب', system: 'النظام', appointment: 'موعد', log: 'سجل' }; return <Typography variant="body2" fontSize="0.85rem" fontWeight={600}>{map[l.target_type] || l.target_type}</Typography>; } },
    { key: 'action', label: 'الإجراء', sortValue: (l: any) => l.action, render: (l: any) => <Chip size="small" label={l.action} color={ACTION_COLOR[l.action] || 'default'} sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'user_name', label: 'المستخدم', sortValue: (l: any) => l.user_name, render: (l: any) => <Typography variant="body2" fontWeight={600} fontSize="0.85rem">{l.user_name}</Typography> },
    { key: 'created_at', label: 'التاريخ', sortValue: (l: any) => l.created_at, render: (l: any) => <Typography variant="caption">{formatDateTime(l.created_at)}</Typography> },
  ];
  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Stack direction="row" spacing={1} alignItems="center"><Typography variant="h6" fontWeight={700}>سجل النشاطات</Typography><Chip size="small" icon={<HistoryIcon fontSize="small" />} label="تدقيق أمني" color="info" variant="outlined" sx={{ height: 22, fontSize: '0.7rem' }} /></Stack>
        <Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button>
      </Stack>
      {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
      <DataTable columns={columns} rows={logs} getRowId={(l: any) => l.id} searchPlaceholder="بحث في السجل..." searchText={(l: any) => `${l.user_name} ${l.action} ${l.details}`} emptyMessage={loading ? 'جارٍ التحميل...' : 'لا توجد نشاطات مسجلة'} defaultRowsPerPage={25} />
    </Box>
  );
}
