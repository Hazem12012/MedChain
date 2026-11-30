import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Snackbar, Stack, TextField, Tooltip, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import VisibilityIcon from '@mui/icons-material/Visibility'; import BloodtypeIcon from '@mui/icons-material/Bloodtype'; import CheckCircleIcon from '@mui/icons-material/CheckCircle'; import SendIcon from '@mui/icons-material/Send'; import ReplayIcon from '@mui/icons-material/Replay'; import NoteAddIcon from '@mui/icons-material/NoteAdd';
import DataTable from '../../components/DataTable'; import ConfirmDialog from '../../components/ConfirmDialog';
import { getMyPatients, completeTreatment, returnToWaiting, requestExtendedAccess } from '../../api/doctor'; import { getErrorMessage } from '../../utils/errors'; import { GENDER_LABEL, APPOINTMENT_STATUS_LABEL_DOC, APPOINTMENT_STATUS_COLOR_DOC } from '../../utils/format';
import { useNavigate } from 'react-router-dom';
export default function MyPatients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [actionType, setActionType] = useState<'complete' | 'return' | 'request' | null>(null);
  const [actionPatient, setActionPatient] = useState<any>(null);
  const [requestReason, setRequestReason] = useState(''); const [actionLoading, setActionLoading] = useState(false);
  const [snack, setSnack] = useState<any>(null);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setPatients(await getMyPatients()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const openAction = (type: 'complete' | 'return' | 'request', patient: any) => { setActionType(type); setActionPatient(patient); if (type === 'request') setRequestReason(''); };
  const closeAction = () => { setActionType(null); setActionPatient(null); setRequestReason(''); };
  const handleAction = async () => {
    if (!actionPatient) return; setActionLoading(true);
    try {
      if (actionType === 'complete') { await completeTreatment(actionPatient.appointment_id); setSnack({ msg: 'تم إنهاء العلاج', severity: 'success' }); }
      else if (actionType === 'return') { await returnToWaiting(actionPatient.appointment_id); setSnack({ msg: 'تم الإعادة للانتظار', severity: 'warning' }); }
      else if (actionType === 'request') {
        if (!requestReason.trim()) { setSnack({ msg: 'يرجى كتابة السبب', severity: 'warning' }); setActionLoading(false); return; }
        await requestExtendedAccess(actionPatient.appointment_id, requestReason.trim());
        setSnack({ msg: 'تم إرسال الطلب', severity: 'info' });
      }
      closeAction(); await load();
    } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setActionLoading(false); }
  };
  const columns = [
    { key: 'name', label: 'الاسم', sortValue: (p: any) => p.patient?.name || '', render: (p: any) => <Box><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{p.patient?.name || '****'}</Typography><Typography variant="caption" color="text.secondary">{GENDER_LABEL[p.patient?.gender] ?? ''}</Typography></Box> },
    { key: 'national_id', label: 'الرقم', render: (p: any) => <Typography variant="body2" fontSize="0.85rem" className="ltr-text">{p.patient?.national_id || '****'}</Typography> },
    { key: 'age', label: 'العمر', render: (p: any) => <Typography variant="body2" fontSize="0.85rem">{p.patient?.age ? `${p.patient.age} سنة` : '—'}</Typography> },
    { key: 'blood_type', label: 'فصيلة', render: (p: any) => p.patient?.fixed_data?.blood_type ? <Chip size="small" icon={<BloodtypeIcon fontSize="small" />} label={p.patient.fixed_data.blood_type} color="error" variant="outlined" sx={{ height: 24, fontSize: '0.75rem' }} /> : <Typography variant="body2" fontSize="0.85rem">—</Typography> },
    { key: 'status', label: 'الحالة', render: (p: any) => <Chip size="small" label={APPOINTMENT_STATUS_LABEL_DOC[p.appointment_status] || p.appointment_status} color={APPOINTMENT_STATUS_COLOR_DOC[p.appointment_status] || 'default'} variant={p.appointment_status === 'in_treatment' ? 'filled' : 'outlined'} sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'session_logs', label: 'السجلات', width: 100, render: (p: any) => { const count = p.session_logs_count || 0; return <Chip size="small" label={`${count} سجل`} color={count > 0 ? 'success' : 'default'} variant={count > 0 ? 'filled' : 'outlined'} sx={{ height: 24, fontSize: '0.75rem' }} />; } },
    { key: 'permissions', label: 'الصلاحيات', width: 180, render: (p: any) => { const perms = p.permissions || {}; const items: string[] = []; if (perms.basic_info) items.push('أساسية'); if (perms.fixed_data) items.push('طبية'); if (perms.emergencies) items.push('طوارئ'); if (perms.additional_info) items.push('إضافية'); if (perms.allow_all_logs) items.push('كل'); else if (perms.allowed_log_ids?.length) items.push(`${perms.allowed_log_ids.length}`); return <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>{items.map(i => <Chip key={i} size="small" label={i} color="success" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />)}</Stack>; } },
    { key: 'actions', label: 'إجراء', width: 180, render: (p: any) => { const hasSessionLogs = (p.session_logs_count || 0) > 0; return (<Stack direction="row" spacing={0.5} justifyContent="center" flexWrap="wrap">
      <Tooltip title="التفاصيل"><IconButton size="small" color="primary" onClick={() => navigate(`/doctor/patients/${p.patient?.id}`)} sx={{ p: 0.5 }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip>
      <Tooltip title="إضافة سجل"><IconButton size="small" color="info" onClick={() => navigate(`/doctor/add-log?patient=${p.patient?.id}`)} sx={{ p: 0.5 }}><NoteAddIcon fontSize="small" /></IconButton></Tooltip>
      {p.appointment_status === 'in_treatment' && (<>
        <Tooltip title="طلب وصول إضافي"><IconButton size="small" color="primary" onClick={() => openAction('request', p)} sx={{ p: 0.5 }}><SendIcon fontSize="small" /></IconButton></Tooltip>
        <Tooltip title={!hasSessionLogs ? 'يجب إضافة سجل' : 'إنهاء'}><span><IconButton size="small" color="success" onClick={() => openAction('complete', p)} disabled={!hasSessionLogs} sx={{ p: 0.5 }}><CheckCircleIcon fontSize="small" /></IconButton></span></Tooltip>
        <Tooltip title={!hasSessionLogs ? 'يجب إضافة سجل' : 'إعادة'}><span><IconButton size="small" color="warning" onClick={() => openAction('return', p)} disabled={!hasSessionLogs} sx={{ p: 0.5 }}><ReplayIcon fontSize="small" /></IconButton></span></Tooltip>
      </>)}
    </Stack>); } },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Stack direction="row" spacing={1} alignItems="center"><Typography variant="h6" fontWeight={700}>مرضاي</Typography><Chip size="small" label="يجب إضافة سجل قبل الإنهاء" color="info" variant="outlined" sx={{ height: 22, fontSize: '0.7rem' }} /></Stack><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <DataTable columns={columns} rows={patients} getRowId={(p: any) => p.patient?.id} searchPlaceholder="بحث..." searchText={(p: any) => `${p.patient?.name || ''} ${p.patient?.national_id || ''}`} emptyMessage={loading ? 'جارٍ...' : 'لا يوجد مرضى'} />
    <ConfirmDialog open={actionType === 'complete'} title="إنهاء العلاج" message={`إنهاء علاج «${actionPatient?.patient?.name}»؟ (${actionPatient?.session_logs_count || 0} سجل)`} confirmLabel="نعم" color="success" loading={actionLoading} onConfirm={handleAction} onClose={closeAction} />
    <ConfirmDialog open={actionType === 'return'} title="إعادة للانتظار" message={`إعادة «${actionPatient?.patient?.name}»؟ (${actionPatient?.session_logs_count || 0} سجل)`} confirmLabel="نعم" color="warning" loading={actionLoading} onConfirm={handleAction} onClose={closeAction} />
    <Dialog open={actionType === 'request'} onClose={closeAction} maxWidth="sm" fullWidth>
      <DialogTitle>طلب وصول إضافي لـ «{actionPatient?.patient?.name}»</DialogTitle>
      <DialogContent dividers><Stack spacing={2}>
        <Typography variant="body2" color="text.secondary">لديك صلاحيات أساسية. اطلب صلاحيات إضافية.</Typography>
        <TextField fullWidth multiline minRows={3} label="السبب" value={requestReason} onChange={(e) => setRequestReason(e.target.value)} helperText="مثال: أحتاج بيانات الطوارئ" autoFocus />
      </Stack></DialogContent>
      <DialogActions sx={{ px: 2, pb: 2 }}><Button onClick={closeAction} disabled={actionLoading}>إلغاء</Button><Button variant="contained" onClick={handleAction} disabled={actionLoading || !requestReason.trim()} startIcon={actionLoading ? <CircularProgress size={16} color="inherit" /> : <SendIcon fontSize="small" />}>إرسال</Button></DialogActions>
    </Dialog>
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
