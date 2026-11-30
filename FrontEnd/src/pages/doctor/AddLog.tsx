import { useEffect, useState } from 'react'; import { useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save'; import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { addMedicalLog, getMyPatients } from '../../api/doctor'; import { getErrorMessage } from '../../utils/errors';
export default function AddLog() {
  const navigate = useNavigate(); const [params] = useSearchParams();
  const [patients, setPatients] = useState<any[]>([]); const [loadingPatients, setLoadingPatients] = useState(true);
  const [form, setForm] = useState({ patient_id: params.get('patient') || '', log_type: 'report', title: '', content: '' });
  const [saving, setSaving] = useState(false); const [error, setError] = useState(''); const [success, setSuccess] = useState('');
  useEffect(() => { (async () => { try { setPatients(await getMyPatients()); } catch {} finally { setLoadingPatients(false); } })(); }, []);
  useEffect(() => { if (params.get('patient')) setForm(f => ({ ...f, patient_id: params.get('patient') || '' })); }, [params]);
  const handleSubmit = async () => {
    if (!form.patient_id || !form.log_type || !form.title.trim() || !form.content.trim()) { setError('جميع الحقول مطلوبة'); return; }
    setSaving(true); setError(''); setSuccess('');
    try { await addMedicalLog({ patient_id: Number(form.patient_id), log_type: form.log_type as any, title: form.title.trim(), content: form.content.trim() }); setSuccess('تم الحفظ'); setForm({ patient_id: '', log_type: 'report', title: '', content: '' }); setTimeout(() => navigate('/doctor/patients'), 1500); } catch (e) { setError(getErrorMessage(e)); } finally { setSaving(false); }
  };
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" alignItems="center" spacing={1}><Button size="small" startIcon={<ArrowBackIcon />} onClick={() => navigate('/doctor/patients')}>العودة</Button><Typography variant="h6" fontWeight={700}>إضافة سجل</Typography></Stack>
    <Alert severity="info" sx={{ fontSize: '0.85rem' }}>⚠️ يجب إضافة سجل قبل إنهاء العلاج.</Alert>
    {error && <Alert severity="error">{error}</Alert>}
    {success && <Alert severity="success">{success}</Alert>}
    <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', p: 2, flex: 1, overflow: 'auto' }}>
      {loadingPatients ? <Box sx={{ py: 4, display: 'grid', placeItems: 'center' }}><CircularProgress /></Box> : (
        <Stack spacing={2} sx={{ maxWidth: 700 }}>
          <Typography variant="subtitle2" fontWeight={700} color="primary">بيانات السجل</Typography>
          <TextField fullWidth select label="المريض" value={form.patient_id} onChange={(e) => setForm({...form, patient_id: e.target.value})}>
            {patients.length === 0 ? <MenuItem value="" disabled>لا يوجد مرضى</MenuItem> : patients.map((p: any) => <MenuItem key={p.patient?.id} value={p.patient?.id}>{p.patient?.name || 'مريض #' + p.patient?.id}</MenuItem>)}
          </TextField>
          <TextField fullWidth select label="النوع" value={form.log_type} onChange={(e) => setForm({...form, log_type: e.target.value})}>
            <MenuItem value="analysis">تحليل</MenuItem><MenuItem value="scan">أشعة</MenuItem><MenuItem value="report">تقرير</MenuItem><MenuItem value="other">أخرى</MenuItem>
          </TextField>
          <TextField fullWidth label="العنوان" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} />
          <TextField fullWidth multiline minRows={6} label="المحتوى" value={form.content} onChange={(e) => setForm({...form, content: e.target.value})} />
          <Stack direction="row" spacing={1} justifyContent="flex-end"><Button onClick={() => navigate('/doctor/patients')} disabled={saving}>إلغاء</Button><Button variant="contained" onClick={handleSubmit} disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon fontSize="small" />}>حفظ</Button></Stack>
        </Stack>
      )}
    </Paper>
  </Box>);
}
