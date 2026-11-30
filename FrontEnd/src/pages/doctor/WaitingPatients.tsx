import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, Snackbar, Stack, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DataTable from '../../components/DataTable';
import { getWaitingPatients, startTreatment } from '../../api/doctor'; import { getErrorMessage } from '../../utils/errors'; import { GENDER_LABEL, formatDateTime } from '../../utils/format';
export default function WaitingPatients() {
  const [patients, setPatients] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [snack, setSnack] = useState<any>(null);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setPatients(await getWaitingPatients()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const handleStartTreatment = async (appt: any) => { try { await startTreatment(appt.id); setSnack({ msg: `تم بدء علاج ${appt.patient_name}`, severity: 'success' }); await load(); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } };
  const columns = [
    { key: 'patient_name', label: 'المريض', sortValue: (p: any) => p.patient_name || '', render: (p: any) => <Box><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{p.patient_name}</Typography><Typography variant="caption" color="text.secondary" className="ltr-text">{p.patient_national_id}</Typography></Box> },
    { key: 'patient_age', label: 'العمر/النوع', render: (p: any) => <Typography variant="body2" fontSize="0.85rem">{p.patient_age ? `${p.patient_age} سنة` : '—'} • {GENDER_LABEL[p.patient_gender] || ''}</Typography> },
    { key: 'reason', label: 'السبب', render: (p: any) => <Typography variant="body2" fontSize="0.85rem" sx={{ maxWidth: 200 }} noWrap title={p.reason}>{p.reason}</Typography> },
    { key: 'created_at', label: 'الحجز', render: (p: any) => <Typography variant="caption">{formatDateTime(p.created_at)}</Typography> },
    { key: 'actions', label: 'إجراء', width: 140, render: (p: any) => <Button size="small" variant="contained" startIcon={<PlayArrowIcon fontSize="small" />} onClick={() => handleStartTreatment(p)}>بدء العلاج</Button> },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Stack direction="row" spacing={1} alignItems="center"><Typography variant="h6" fontWeight={700}>قائمة الانتظار</Typography><Chip size="small" label={`${patients.length} مريض`} color="warning" sx={{ height: 22, fontSize: '0.7rem' }} /></Stack><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <DataTable columns={columns} rows={patients} getRowId={(p: any) => p.id} searchPlaceholder="بحث..." searchText={(p: any) => `${p.patient_name || ''} ${p.patient_national_id || ''}`} emptyMessage={loading ? 'جارٍ...' : 'لا يوجد مرضى'} />
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
