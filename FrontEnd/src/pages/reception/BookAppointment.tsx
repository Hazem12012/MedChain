import { useEffect, useState } from 'react'; import { useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Box, Button, Chip, CircularProgress, Divider, MenuItem, Paper, Snackbar, Stack, TextField, Typography } from '@mui/material';
import EventNoteIcon from '@mui/icons-material/EventNote'; import ArrowBackIcon from '@mui/icons-material/ArrowBack'; import SearchIcon from '@mui/icons-material/Search';
import { bookAppointment, getDoctors, searchPatients } from '../../api/reception'; import { getErrorMessage } from '../../utils/errors';
export default function BookAppointment() {
  const navigate = useNavigate(); const [params] = useSearchParams();
  const [doctors, setDoctors] = useState<any[]>([]); const [patientSearch, setPatientSearch] = useState(''); const [patientResults, setPatientResults] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const now = new Date();
  const [form, setForm] = useState({ patient_id: params.get('patient') || '', doctor_id: '', reason: '', scheduled_date: now.toISOString().slice(0, 10), scheduled_time: `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`, priority: 'normal' });
  const [saving, setSaving] = useState(false); const [error, setError] = useState(''); const [snack, setSnack] = useState<any>(null);
  useEffect(() => { getDoctors().then(setDoctors).catch(() => {}); }, []);
  useEffect(() => { if (params.get('patient')) { searchPatients('').then(ps => { const p = ps.find((x: any) => String(x.id) === params.get('patient')); if (p) { setSelectedPatient(p); setPatientSearch(`${p.name} - ${p.national_id || 'بدون'}`); setForm(f => ({ ...f, patient_id: String(p.id) })); } }).catch(() => {}); } }, [params]);
  const handlePatientSearch = async (q: string) => { setPatientSearch(q); setSelectedPatient(null); if (q.trim().length < 2) { setPatientResults([]); return; } try { const r = await searchPatients(q.trim()); setPatientResults(r.slice(0, 5)); } catch {} };
  const selectPatient = (p: any) => { setSelectedPatient(p); setForm({...form, patient_id: String(p.id)}); setPatientSearch(`${p.name} - ${p.national_id || 'بدون'}`); setPatientResults([]); };
  const handleSubmit = async () => { if (!form.patient_id || !form.doctor_id || !form.reason.trim()) { setError('جميع الحقول مطلوبة'); return; } setSaving(true); setError(''); try { await bookAppointment({ patient_id: Number(form.patient_id), doctor_id: Number(form.doctor_id), reason: form.reason.trim(), scheduled_at: `${form.scheduled_date}T${form.scheduled_time}:00Z`, priority: form.priority }); setSnack({ msg: 'تم الحجز', severity: 'success' }); setTimeout(() => navigate('/reception/schedule'), 1500); } catch (e: any) { setError(getErrorMessage(e)); } finally { setSaving(false); } };
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2, overflow: 'auto' }}>
    <Stack direction="row" alignItems="center" spacing={1}><Button size="small" startIcon={<ArrowBackIcon />} onClick={() => navigate('/reception')}>العودة</Button><Typography variant="h6" fontWeight={700}>حجز موعد</Typography></Stack>
    {error && <Alert severity="error">{error}</Alert>}
    <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', p: 2 }}>
      <Stack spacing={2} sx={{ maxWidth: 700 }}>
        <Typography variant="subtitle2" fontWeight={700} color="primary">1. المريض</Typography>
        <Box><TextField fullWidth label="ابحث بالاسم أو الرقم" value={patientSearch} onChange={(e) => handlePatientSearch(e.target.value)} InputProps={{ startAdornment: <SearchIcon fontSize="small" color="action" sx={{ ml: 1 }} /> }} helperText={selectedPatient ? `تم: ${selectedPatient.name}${selectedPatient.is_child ? ' 👶' : ''}${selectedPatient.is_emergency_case ? ' 🚨' : ''}` : 'حرفين على الأقل'} />
          {patientResults.length > 0 && <Paper variant="outlined" sx={{ mt: 1, maxHeight: 180, overflow: 'auto' }}>{patientResults.map(p => <Box key={p.id} sx={{ p: 1.5, cursor: 'pointer', borderBottom: '1px solid', borderColor: 'divider', '&:hover': { bgcolor: 'action.hover' } }} onClick={() => selectPatient(p)}><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="body2" fontWeight={600}>{p.name}</Typography><Stack direction="row" spacing={0.5}>{p.is_emergency_case && <Chip size="small" label="طوارئ" color="error" sx={{ height: 20 }} />}{p.is_child && <Chip size="small" label="طفل" color="info" sx={{ height: 20 }} />}</Stack></Stack><Typography variant="caption" color="text.secondary" className="ltr-text">{p.national_id || 'بدون'} • {p.mobile || 'بدون'}</Typography></Box>)}</Paper>}
        </Box>
        <Divider /><Typography variant="subtitle2" fontWeight={700} color="primary">2. الموعد</Typography>
        <TextField fullWidth select required label="الأولوية" value={form.priority} onChange={(e) => setForm({...form, priority: e.target.value})}>
          <MenuItem value="normal"><Chip size="small" label="عادي" color="success" sx={{ mr: 1 }} />عادي</MenuItem>
          <MenuItem value="urgent"><Chip size="small" label="حرج" color="warning" sx={{ mr: 1 }} />حرج</MenuItem>
          <MenuItem value="emergency"><Chip size="small" label="طوارئ" color="error" sx={{ mr: 1 }} />طوارئ</MenuItem>
        </TextField>
        <TextField fullWidth select required label="الطبيب" value={form.doctor_id} onChange={(e) => setForm({...form, doctor_id: e.target.value})}>{doctors.map(d => <MenuItem key={d.id} value={d.id}>{d.name} — {d.specialist_at}</MenuItem>)}</TextField>
        <Stack direction="row" spacing={1.5}><TextField fullWidth required label="التاريخ" type="date" value={form.scheduled_date} onChange={(e) => setForm({...form, scheduled_date: e.target.value})} InputLabelProps={{ shrink: true }} /><TextField fullWidth required label="الوقت" type="time" value={form.scheduled_time} onChange={(e) => setForm({...form, scheduled_time: e.target.value})} InputLabelProps={{ shrink: true }} /></Stack>
        <TextField fullWidth required multiline minRows={3} label="السبب" value={form.reason} onChange={(e) => setForm({...form, reason: e.target.value})} />
        <Divider /><Stack direction="row" spacing={1} justifyContent="flex-end"><Button onClick={() => navigate('/reception')} disabled={saving}>إلغاء</Button><Button variant="contained" onClick={handleSubmit} disabled={saving || !selectedPatient} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <EventNoteIcon fontSize="small" />}>تأكيد</Button></Stack>
      </Stack>
    </Paper>
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
