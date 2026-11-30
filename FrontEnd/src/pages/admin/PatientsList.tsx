import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Grid, IconButton, Paper, Snackbar, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography, MenuItem } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import VisibilityIcon from '@mui/icons-material/Visibility'; import EditIcon from '@mui/icons-material/Edit'; import BloodtypeIcon from '@mui/icons-material/Bloodtype'; import SaveIcon from '@mui/icons-material/Save'; import WarningAmberIcon from '@mui/icons-material/WarningAmber'; import DeleteIcon from '@mui/icons-material/Delete'; import AddIcon from '@mui/icons-material/Add';
import DataTable from '../../components/DataTable'; import { getPatient, listPatients, updatePatient } from '../../api/admin'; import { getErrorMessage } from '../../utils/errors'; import { formatDate, formatDateTime, GENDER_LABEL, LOG_TYPE_LABEL } from '../../utils/format';
function InfoRow({ label, value }: any) { return <Stack direction="row" spacing={1} sx={{ py: 0.5 }}><Typography variant="body2" color="text.secondary" sx={{ minWidth: 100, fontSize: '0.85rem' }}>{label}:</Typography><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{value === null || value === undefined || value === '' ? '—' : value}</Typography></Stack>; }
const safeFixedData = (fd: any) => fd || { blood_type: '', allergies: '', chronic_diseases: '', notes: '' };
const safeAdditionals = (ad: any) => ad || { address: '', mobile2: '', mobile3: '' };
const safeEmergencies = (em: any) => Array.isArray(em) ? em : [];
const RELATIONS = ['الأب', 'الأم', 'الزوج', 'الزوجة', 'الابن', 'الابنة', 'الأخ', 'الأخت', 'أخرى'];
export default function PatientsList() {
  const [patients, setPatients] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [selected, setSelected] = useState<any>(null); const [editOpen, setEditOpen] = useState(false); const [editing, setEditing] = useState<any>(null);
  const [saving, setSaving] = useState(false); const [snack, setSnack] = useState<any>(null);
  const [newEmergency, setNewEmergency] = useState({ name: '', mobile: '', relation: 'الأب' });
  const load = useCallback(async () => { setLoading(true); setError(''); try { setPatients(await listPatients()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const openEdit = async (p: any) => { try { const full = await getPatient(p.id); setEditing({ ...full, emergency_notes: full.emergency_notes || '', fixed_data: safeFixedData(full.fixed_data), additionals: safeAdditionals(full.additionals), emergencies: safeEmergencies(full.emergencies) }); setNewEmergency({ name: '', mobile: '', relation: 'الأب' }); setEditOpen(true); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } };
  const handleSave = async () => { if (!editing) return; setSaving(true); try { const fd = safeFixedData(editing.fixed_data); const ad = safeAdditionals(editing.additionals); const payload = { name: editing.name || '', national_id: editing.national_id || '', mobile: editing.mobile || '', birth_date: editing.birth_date || '', age: Number(editing.age) || 0, gender: editing.gender || 'male', emergency_notes: editing.emergency_notes || '', address: ad.address || '', mobile2: ad.mobile2 || '', blood_type: fd.blood_type || '', allergies: fd.allergies || '', chronic_diseases: fd.chronic_diseases || '', notes: fd.notes || '' }; await updatePatient(editing.id, payload); setSnack({ msg: 'تم التحديث.', severity: 'success' }); setEditOpen(false); setEditing(null); await load(); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setSaving(false); } };
  const addEmergency = () => { if (!editing || !newEmergency.name.trim() || !newEmergency.mobile.trim()) { setSnack({ msg: 'الاسم والموبايل مطلوبان', severity: 'warning' }); return; } setEditing({ ...editing, emergencies: [...editing.emergencies, { id: Date.now(), patient_id: editing.id, name: newEmergency.name.trim(), mobile: newEmergency.mobile.trim(), relation: newEmergency.relation }] }); setNewEmergency({ name: '', mobile: '', relation: 'الأب' }); };
  const removeEmergency = (id: number) => { if (editing) setEditing({ ...editing, emergencies: editing.emergencies.filter((e: any) => e.id !== id) }); };
  const updateEmergency = (id: number, field: string, value: string) => { if (editing) setEditing({ ...editing, emergencies: editing.emergencies.map((e: any) => e.id === id ? { ...e, [field]: value } : e) }); };
  const columns = [
    { key: 'name', label: 'اسم المريض', sortValue: (p: any) => p.name, render: (p: any) => <Box><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{p.name}</Typography><Typography variant="caption" color="text.secondary">{GENDER_LABEL[p.gender] ?? p.gender}</Typography></Box> },
    { key: 'national_id', label: 'الرقم القومي', sortValue: (p: any) => p.national_id, render: (p: any) => <Typography variant="body2" fontSize="0.85rem" className="ltr-text">{p.national_id}</Typography> },
    { key: 'mobile', label: 'الموبايل', render: (p: any) => <Typography variant="body2" fontSize="0.85rem" className="ltr-text">{p.mobile || '—'}</Typography> },
    { key: 'age', label: 'العمر', sortValue: (p: any) => p.age, render: (p: any) => <Typography variant="body2" fontSize="0.85rem">{p.age} سنة</Typography> },
    { key: 'blood_type', label: 'فصيلة الدم', render: (p: any) => p.fixed_data?.blood_type ? <Chip size="small" icon={<BloodtypeIcon fontSize="small" />} label={p.fixed_data.blood_type} color="error" variant="outlined" sx={{ height: 24, fontSize: '0.75rem' }} /> : <Typography variant="body2">—</Typography> },
    { key: 'logs_count', label: 'السجلات', sortValue: (p: any) => p.logs_count, render: (p: any) => <Chip size="small" label={p.logs_count} variant="outlined" sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'actions', label: 'إجراء', width: 100, render: (p: any) => (<Stack direction="row" spacing={0.5} justifyContent="center"><Tooltip title="تعديل"><IconButton size="small" color="primary" onClick={() => openEdit(p)} sx={{ p: 0.5 }}><EditIcon fontSize="small" /></IconButton></Tooltip><Tooltip title="التفاصيل"><IconButton size="small" color="info" onClick={() => setSelected(p)} sx={{ p: 0.5 }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip></Stack>) },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={700}>قائمة المرضى</Typography><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <DataTable columns={columns} rows={patients} getRowId={(p: any) => p.id} searchPlaceholder="بحث..." searchText={(p: any) => `${p.name} ${p.national_id} ${p.mobile}`} emptyMessage={loading ? 'جارٍ...' : 'لا توجد نتائج'} />
    <Dialog open={Boolean(selected)} onClose={() => setSelected(null)} maxWidth="md">
      <DialogTitle sx={{ pb: 1 }}>ملف المريض: {selected?.name}<Typography variant="caption" color="text.secondary" display="block">الرقم القومي: <span className="ltr-text">{selected?.national_id}</span></Typography></DialogTitle>
      <DialogContent dividers>{selected && <Grid container spacing={2}>
        <Grid item xs={12} md={6}><Paper elevation={0} variant="outlined" sx={{ p: 1.5 }}><Typography variant="subtitle2" fontWeight={700} gutterBottom fontSize="0.9rem">البيانات الأساسية</Typography><Divider sx={{ mb: 1 }} /><InfoRow label="الاسم" value={selected.name} /><InfoRow label="الموبايل" value={selected.mobile} /><InfoRow label="تاريخ الميلاد" value={formatDate(selected.birth_date)} /><InfoRow label="النوع" value={GENDER_LABEL[selected.gender]} /></Paper></Grid>
        <Grid item xs={12} md={6}><Paper elevation={0} variant="outlined" sx={{ p: 1.5, height: '100%' }}><Typography variant="subtitle2" fontWeight={700} gutterBottom fontSize="0.9rem">البيانات الطبية</Typography><Divider sx={{ mb: 1 }} />{selected.fixed_data ? (<><InfoRow label="فصيلة الدم" value={selected.fixed_data.blood_type} /><InfoRow label="الحساسية" value={selected.fixed_data.allergies} /><InfoRow label="أمراض مزمنة" value={selected.fixed_data.chronic_diseases} /><InfoRow label="ملاحظات" value={selected.fixed_data.notes} /></>) : <Typography variant="body2" color="text.secondary" fontSize="0.85rem">لا توجد بيانات طبية.</Typography>}</Paper></Grid>
        <Grid item xs={12} md={6}><Paper elevation={0} variant="outlined" sx={{ p: 1.5, bgcolor: 'warning.50', borderColor: 'warning.light' }}><Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}><WarningAmberIcon color="warning" fontSize="small" /><Typography variant="subtitle2" fontWeight={700} fontSize="0.9rem" color="warning.dark">بيانات الطوارئ</Typography></Stack><Divider sx={{ mb: 1 }} /><InfoRow label="ملاحظات الطوارئ" value={selected.emergency_notes || 'لا توجد'} /><Divider sx={{ my: 1 }} /><Typography variant="caption" color="text.secondary" fontWeight={700}>جهات الاتصال ({(selected.emergencies || []).length})</Typography>{(selected.emergencies || []).length === 0 ? <Typography variant="body2" color="text.secondary" fontSize="0.85rem" sx={{ mt: 1 }}>لا توجد جهات اتصال.</Typography> : (selected.emergencies || []).map((e: any, i: number) => <Box key={i} sx={{ mt: 1, p: 1, bgcolor: 'background.paper', borderRadius: 1, border: '1px solid', borderColor: 'divider' }}><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{e.name} <Typography component="span" color="text.secondary" fontWeight={400}>({e.relation})</Typography></Typography><Typography variant="caption" color="text.secondary" className="ltr-text">{e.mobile}</Typography></Box>)}</Paper></Grid>
        <Grid item xs={12}><Paper elevation={0} variant="outlined" sx={{ p: 1.5 }}><Typography variant="subtitle2" fontWeight={700} gutterBottom fontSize="0.9rem">السجلات الطبية ({(selected.logs || []).length})</Typography><Divider sx={{ mb: 1 }} />{(selected.logs || []).length === 0 ? <Typography variant="body2" color="text.secondary" fontSize="0.85rem">لا توجد سجلات.</Typography> : (<Table size="small"><TableHead><TableRow><TableCell>النوع</TableCell><TableCell>العنوان</TableCell><TableCell>الطبيب</TableCell><TableCell>التاريخ</TableCell></TableRow></TableHead><TableBody>{(selected.logs || []).map((log: any) => <TableRow key={log.id} hover><TableCell><Chip size="small" variant="outlined" label={LOG_TYPE_LABEL[log.log_type] ?? log.log_type} sx={{ height: 24, fontSize: '0.75rem' }} /></TableCell><TableCell><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{log.title}</Typography><Typography variant="caption" color="text.secondary">{log.content}</Typography></TableCell><TableCell><Typography variant="caption">{log.doctor_name}</Typography></TableCell><TableCell><Typography variant="caption">{formatDateTime(log.created_at)}</Typography></TableCell></TableRow>)}</TableBody></Table>)}</Paper></Grid>
      </Grid>}</DialogContent>
      <DialogActions sx={{ px: 2, pb: 2 }}><Button onClick={() => setSelected(null)} variant="contained">إغلاق</Button></DialogActions>
    </Dialog>
    <Dialog open={editOpen} onClose={() => { if (!saving) { setEditOpen(false); setEditing(null); } }} maxWidth="md" fullWidth>
      <DialogTitle>تعديل بيانات المريض</DialogTitle>
      <DialogContent dividers sx={{ maxHeight: '70vh', overflow: 'auto' }}>
        {editing ? (
          <Stack spacing={2}>
            <Typography variant="subtitle2" fontWeight={700} color="primary">البيانات الأساسية</Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}><TextField fullWidth label="الاسم" value={editing.name || ''} onChange={(e) => setEditing({...editing, name: e.target.value})} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="الرقم القومي" value={editing.national_id || ''} onChange={(e) => setEditing({...editing, national_id: e.target.value})} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="الموبايل" value={editing.mobile || ''} onChange={(e) => setEditing({...editing, mobile: e.target.value})} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="العمر" type="number" value={editing.age || 0} onChange={(e) => setEditing({...editing, age: Number(e.target.value)})} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth select label="النوع" value={editing.gender || 'male'} onChange={(e) => setEditing({...editing, gender: e.target.value})}><MenuItem value="male">ذكر</MenuItem><MenuItem value="female">أنثى</MenuItem></TextField></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="تاريخ الميلاد" type="date" InputLabelProps={{ shrink: true }} value={editing.birth_date || ''} onChange={(e) => setEditing({...editing, birth_date: e.target.value})} /></Grid>
            </Grid>
            <Divider /><Typography variant="subtitle2" fontWeight={700} color="warning.dark" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><WarningAmberIcon fontSize="small" /> بيانات الطوارئ</Typography>
            <TextField fullWidth multiline minRows={2} label="ملاحظات الطوارئ" value={editing.emergency_notes || ''} onChange={(e) => setEditing({...editing, emergency_notes: e.target.value})} />
            <Box><Typography variant="subtitle2" fontWeight={700} gutterBottom>جهات اتصال الطوارئ ({editing.emergencies.length})</Typography>
              {editing.emergencies.length === 0 ? <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>لا توجد جهات اتصال.</Typography> : (
                <Stack spacing={1}>{editing.emergencies.map((e: any) => (<Paper key={e.id} variant="outlined" sx={{ p: 1.5 }}><Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap"><TextField size="small" label="الاسم" value={e.name || ''} onChange={(ev) => updateEmergency(e.id, 'name', ev.target.value)} sx={{ flex: 1, minWidth: 150 }} /><TextField size="small" label="الموبايل" value={e.mobile || ''} onChange={(ev) => updateEmergency(e.id, 'mobile', ev.target.value)} sx={{ flex: 1, minWidth: 150 }} /><TextField size="small" select label="العلاقة" value={e.relation || ''} onChange={(ev) => updateEmergency(e.id, 'relation', ev.target.value)} sx={{ minWidth: 120 }}>{RELATIONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}</TextField><IconButton size="small" color="error" onClick={() => removeEmergency(e.id)}><DeleteIcon fontSize="small" /></IconButton></Stack></Paper>))}</Stack>
              )}
              <Divider sx={{ my: 1 }} /><Typography variant="caption" fontWeight={700}>إضافة جهة اتصال جديدة</Typography>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mt: 1 }}>
                <TextField size="small" label="الاسم" value={newEmergency.name} onChange={(e) => setNewEmergency({...newEmergency, name: e.target.value})} sx={{ flex: 1, minWidth: 150 }} />
                <TextField size="small" label="الموبايل" value={newEmergency.mobile} onChange={(e) => setNewEmergency({...newEmergency, mobile: e.target.value})} sx={{ flex: 1, minWidth: 150 }} />
                <TextField size="small" select label="العلاقة" value={newEmergency.relation} onChange={(e) => setNewEmergency({...newEmergency, relation: e.target.value})} sx={{ minWidth: 120 }}>{RELATIONS.map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}</TextField>
                <Button variant="contained" startIcon={<AddIcon fontSize="small" />} onClick={addEmergency}>إضافة</Button>
              </Stack>
            </Box>
            <Divider /><Typography variant="subtitle2" fontWeight={700}>البيانات الطبية</Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}><TextField fullWidth label="فصيلة الدم" value={editing.fixed_data.blood_type || ''} onChange={(e) => setEditing({...editing, fixed_data: {...editing.fixed_data, blood_type: e.target.value}})} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="الحساسية" value={editing.fixed_data.allergies || ''} onChange={(e) => setEditing({...editing, fixed_data: {...editing.fixed_data, allergies: e.target.value}})} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="أمراض مزمنة" value={editing.fixed_data.chronic_diseases || ''} onChange={(e) => setEditing({...editing, fixed_data: {...editing.fixed_data, chronic_diseases: e.target.value}})} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="ملاحظات طبية" value={editing.fixed_data.notes || ''} onChange={(e) => setEditing({...editing, fixed_data: {...editing.fixed_data, notes: e.target.value}})} /></Grid>
            </Grid>
            <Divider /><Typography variant="subtitle2" fontWeight={700}>بيانات إضافية</Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12}><TextField fullWidth label="العنوان" value={editing.additionals.address || ''} onChange={(e) => setEditing({...editing, additionals: {...editing.additionals, address: e.target.value}})} /></Grid>
              <Grid item xs={12} sm={6}><TextField fullWidth label="موبايل احتياطي" value={editing.additionals.mobile2 || ''} onChange={(e) => setEditing({...editing, additionals: {...editing.additionals, mobile2: e.target.value}})} /></Grid>
            </Grid>
          </Stack>
        ) : <Box sx={{ py: 4, display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>}
      </DialogContent>
      <DialogActions sx={{ px: 2, pb: 2 }}>
        <Button onClick={() => { setEditOpen(false); setEditing(null); }} disabled={saving}>إلغاء</Button>
        <Button variant="contained" onClick={handleSave} disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon fontSize="small" />}>حفظ التعديلات</Button>
      </DialogActions>
    </Dialog>
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
