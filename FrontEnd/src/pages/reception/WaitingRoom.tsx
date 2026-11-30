import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, IconButton, Paper, Snackbar, Stack, Tooltip, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import CancelIcon from '@mui/icons-material/Cancel'; import VisibilityIcon from '@mui/icons-material/Visibility'; import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DataTable from '../../components/DataTable'; import ConfirmDialog from '../../components/ConfirmDialog';
import { getWaitingRoom, cancelAppointment } from '../../api/reception'; import { getErrorMessage } from '../../utils/errors'; import { formatTime, GENDER_LABEL, CASE_PRIORITY_LABEL, CASE_PRIORITY_COLOR } from '../../utils/format';
import { useNavigate } from 'react-router-dom';
export default function WaitingRoom() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState<any>(null); const [canceling, setCanceling] = useState(false); const [snack, setSnack] = useState<any>(null);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setPatients(await getWaitingRoom()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const handleCancel = async () => { if (!cancelTarget) return; setCanceling(true); try { await cancelAppointment(cancelTarget.id); setSnack({ msg: 'تم الإلغاء', severity: 'success' }); setCancelTarget(null); await load(); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setCanceling(false); } };
  const columns = [
    { key: 'priority', label: 'الأولوية', render: (p: any) => <Chip size="small" label={CASE_PRIORITY_LABEL[p.priority] || 'عادي'} color={CASE_PRIORITY_COLOR[p.priority] || 'default'} variant="filled" sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'patient_name', label: 'المريض', sortValue: (p: any) => p.patient_name || '', render: (p: any) => <Box><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{p.patient_name}{p.patient_is_child ? ' 👶' : ''}{p.priority === 'emergency' ? ' 🚨' : ''}</Typography><Typography variant="caption" color="text.secondary">{p.patient_age ? `${p.patient_age} سنة` : '—'} • {GENDER_LABEL[p.patient_gender] || ''}</Typography></Box> },
    { key: 'doctor_name', label: 'الطبيب', render: (p: any) => <Box><Typography variant="body2" fontSize="0.85rem">{p.doctor_name}</Typography><Typography variant="caption" color="text.secondary">{p.doctor_specialist}</Typography></Box> },
    { key: 'reason', label: 'السبب', render: (p: any) => <Typography variant="body2" fontSize="0.85rem" sx={{ maxWidth: 200 }} noWrap title={p.reason}>{p.reason}</Typography> },
    { key: 'checked_in_at', label: 'الوصول', render: (p: any) => <Stack direction="row" spacing={0.5} alignItems="center"><AccessTimeIcon fontSize="small" color="warning" /><Typography variant="caption">{formatTime(p.checked_in_at)}</Typography></Stack> },
    { key: 'actions', label: 'إجراء', width: 100, render: (p: any) => (<Stack direction="row" spacing={0.5} justifyContent="center"><Tooltip title="عرض"><IconButton size="small" color="primary" onClick={() => navigate(`/reception/patients/${p.patient_id}`)} sx={{ p: 0.5 }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip><Tooltip title="إلغاء"><IconButton size="small" color="error" onClick={() => setCancelTarget(p)} sx={{ p: 0.5 }}><CancelIcon fontSize="small" /></IconButton></Tooltip></Stack>) },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Stack direction="row" spacing={1} alignItems="center"><Typography variant="h6" fontWeight={700}>غرفة الانتظار</Typography><Chip size="small" icon={<AccessTimeIcon fontSize="small" />} label={`${patients.length}`} color="warning" sx={{ height: 22, fontSize: '0.7rem' }} /></Stack><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    {patients.length > 0 && <Paper elevation={0} sx={{ p: 1.5, bgcolor: 'warning.50', border: '1px solid', borderColor: 'warning.light' }}><Typography variant="body2" color="warning.dark" fontWeight={700}>⚠️ مرتبون حسب الأولوية (طوارئ → حرج → عادي) ثم وقت الوصول</Typography></Paper>}
    <DataTable columns={columns} rows={patients} getRowId={(p: any) => p.id} searchPlaceholder="بحث..." searchText={(p: any) => `${p.patient_name || ''} ${p.doctor_name || ''}`} emptyMessage={loading ? 'جارٍ...' : 'فارغة'} />
    <ConfirmDialog open={Boolean(cancelTarget)} title="إلغاء" message={`إلغاء موعد «${cancelTarget?.patient_name}»؟`} confirmLabel="نعم" color="error" loading={canceling} onConfirm={handleCancel} onClose={() => setCancelTarget(null)} />
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
