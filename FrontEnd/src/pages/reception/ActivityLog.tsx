import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, Stack, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import HistoryIcon from '@mui/icons-material/History';
import DataTable from '../../components/DataTable'; import { getActivityLog } from '../../api/reception'; import { getErrorMessage } from '../../utils/errors'; import { formatDateTime } from '../../utils/format';
export default function ActivityLog() {
  const [logs, setLogs] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setLogs(await getActivityLog()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const columns = [
    { key: 'created_at', label: 'الوقت', sortValue: (l: any) => l.created_at, render: (l: any) => <Typography variant="caption">{formatDateTime(l.created_at)}</Typography> },
    { key: 'user_name', label: 'الموظف', render: (l: any) => <Typography variant="body2" fontWeight={600} fontSize="0.85rem">{l.user_name}</Typography> },
    { key: 'action', label: 'الإجراء', render: (l: any) => <Chip size="small" label={l.action} color="primary" variant="outlined" sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'details', label: 'التفاصيل', render: (l: any) => <Typography variant="body2" fontSize="0.85rem" sx={{ maxWidth: 400 }} noWrap title={l.details}>{l.details}</Typography> },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Stack direction="row" spacing={1} alignItems="center"><Typography variant="h6" fontWeight={700}>سجل النشاطات</Typography><Chip size="small" icon={<HistoryIcon fontSize="small" />} label={`${logs.length}`} color="info" variant="outlined" sx={{ height: 22, fontSize: '0.7rem' }} /></Stack><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <DataTable columns={columns} rows={logs} getRowId={(l: any) => l.id} searchPlaceholder="بحث..." searchText={(l: any) => `${l.user_name} ${l.action} ${l.details}`} emptyMessage={loading ? 'جارٍ...' : 'لا توجد'} defaultRowsPerPage={25} />
  </Box>);
}
