import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, IconButton, Snackbar, Stack, Tooltip, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import CancelIcon from '@mui/icons-material/Cancel'; import Tab from '@mui/material/Tab'; import Tabs from '@mui/material/Tabs';
import DataTable from '../../components/DataTable'; import ConfirmDialog from '../../components/ConfirmDialog';
import { getMyRequests, cancelRequest } from '../../api/doctor'; import { getErrorMessage } from '../../utils/errors'; import { formatDateTime, REQUEST_STATUS_LABEL } from '../../utils/format';
const STATUS_COLOR: any = { pending: 'warning', approved: 'success', rejected: 'error' };
export default function MyRequests() {
  const [requests, setRequests] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [tab, setTab] = useState('all'); const [cancelTarget, setCancelTarget] = useState<any>(null); const [canceling, setCanceling] = useState(false); const [snack, setSnack] = useState<any>(null);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setRequests(await getMyRequests()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const handleCancel = async () => { if (!cancelTarget) return; setCanceling(true); try { await cancelRequest(cancelTarget.id); setSnack({ msg: 'تم الإلغاء', severity: 'success' }); setCancelTarget(null); await load(); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setCanceling(false); } };
  const counts = { all: requests.length, pending: requests.filter(r => r.status === 'pending').length, approved: requests.filter(r => r.status === 'approved').length, rejected: requests.filter(r => r.status === 'rejected').length };
  const visible = tab === 'all' ? requests : requests.filter(r => r.status === tab);
  const columns = [
    { key: 'patient_name', label: 'المريض', render: (r: any) => <Box><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{r.patient_name || '—'}</Typography><Typography variant="caption" color="text.secondary" className="ltr-text">{r.patient_national_id || ''}</Typography></Box> },
    { key: 'reason', label: 'السبب', render: (r: any) => <Typography variant="body2" fontSize="0.85rem" sx={{ maxWidth: 250 }} noWrap title={r.reason}>{r.reason}</Typography> },
    { key: 'status', label: 'الحالة', render: (r: any) => <Chip size="small" label={REQUEST_STATUS_LABEL[r.status]} color={STATUS_COLOR[r.status]} variant={r.status === 'pending' ? 'filled' : 'outlined'} sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'admin_notes', label: 'ملاحظات', render: (r: any) => <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 200, display: 'block' }} noWrap title={r.admin_notes}>{r.admin_notes || '—'}</Typography> },
    { key: 'created_at', label: 'التاريخ', render: (r: any) => <Typography variant="caption">{formatDateTime(r.created_at)}</Typography> },
    { key: 'actions', label: 'إجراء', width: 80, render: (r: any) => r.status === 'pending' ? <Tooltip title="إلغاء"><IconButton size="small" color="error" onClick={() => setCancelTarget(r)} sx={{ p: 0.5 }}><CancelIcon fontSize="small" /></IconButton></Tooltip> : <Typography variant="caption" color="text.secondary">—</Typography> },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={700}>طلباتي</Typography><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}><Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={{ minHeight: 40 }}><Tab value="all" label={`الكل (${counts.all})`} /><Tab value="pending" label={`معلق (${counts.pending})`} /><Tab value="approved" label={`موافق (${counts.approved})`} /><Tab value="rejected" label={`مرفوض (${counts.rejected})`} /></Tabs></Box>
    <DataTable columns={columns} rows={visible} getRowId={(r: any) => r.id} searchPlaceholder="بحث..." searchText={(r: any) => `${r.patient_name || ''} ${r.reason || ''}`} emptyMessage={loading ? 'جارٍ...' : 'لا توجد'} />
    <ConfirmDialog open={Boolean(cancelTarget)} title="إلغاء" message={`إلغاء طلب «${cancelTarget?.patient_name || 'غير معروف'}»؟`} confirmLabel="نعم" color="error" loading={canceling} onConfirm={handleCancel} onClose={() => setCancelTarget(null)} />
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
