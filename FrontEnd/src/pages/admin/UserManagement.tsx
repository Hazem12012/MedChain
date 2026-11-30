import { useCallback, useEffect, useMemo, useState } from 'react'; import { Alert, Avatar, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, MenuItem, Snackbar, Stack, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add'; import EditIcon from '@mui/icons-material/Edit'; import DeleteIcon from '@mui/icons-material/Delete'; import SaveIcon from '@mui/icons-material/Save'; import RefreshIcon from '@mui/icons-material/Refresh';
import DataTable from '../../components/DataTable'; import ConfirmDialog from '../../components/ConfirmDialog';
import { createUser, deleteUser, listUsers, updateUser } from '../../api/admin'; import { useAuth } from '../../context/AuthContext'; import { getErrorMessage } from '../../utils/errors'; import { formatDate } from '../../utils/format';
const EMPTY_FORM = { name: '', employee_id: '', password: '', mobile: '', email: '', user_type: 'doctor', specialist_at: '' };
const ROLE_META: any = { admin: { label: 'مدير', color: 'error' }, doctor: { label: 'طبيب', color: 'primary' }, reception: { label: 'استقبال', color: 'info' } };
export default function UserManagement() {
  const { user: currentUser } = useAuth(); const [users, setUsers] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [roleFilter, setRoleFilter] = useState(''); const [dialogOpen, setDialogOpen] = useState(false); const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(EMPTY_FORM); const [formErrors, setFormErrors] = useState<any>({}); const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any>(null); const [deleting, setDeleting] = useState(false); const [snack, setSnack] = useState<any>(null);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setUsers(await listUsers()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const filteredUsers = useMemo(() => (roleFilter ? users.filter((u) => u.user_type === roleFilter) : users), [users, roleFilter]);
  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setFormErrors({}); setDialogOpen(true); };
  const openEdit = (user: any) => { setEditing(user); setForm({ ...user, password: '' }); setFormErrors({}); setDialogOpen(true); };
  const closeDialog = () => { if (saving) return; setDialogOpen(false); setEditing(null); };
  const handleSave = async () => {
    const errs: any = {}; if (!form.name.trim()) errs.name = 'مطلوب'; if (!form.employee_id.trim()) errs.employee_id = 'مطلوب'; if (!editing && !form.password) errs.password = 'مطلوب'; if (form.password && form.password.length < 6) errs.password = '6 أحرف';
    setFormErrors(errs); if (Object.keys(errs).length > 0) return;
    setSaving(true); try {
      const payload: any = { name: form.name.trim(), employee_id: form.employee_id.trim(), mobile: form.mobile.trim(), email: form.email.trim(), user_type: form.user_type, specialist_at: form.user_type === 'doctor' ? form.specialist_at.trim() : '' };
      if (form.password) payload.password = form.password;
      if (editing) { await updateUser(editing.id, payload); setSnack({ msg: 'تم التحديث.', severity: 'success' }); } else { await createUser(payload); setSnack({ msg: 'تمت الإضافة.', severity: 'success' }); }
      closeDialog(); await load();
    } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setSaving(false); }
  };
  const handleDelete = async () => { if (!deleteTarget) return; setDeleting(true); try { await deleteUser(deleteTarget.id); setSnack({ msg: 'تم الحذف.', severity: 'success' }); setDeleteTarget(null); await load(); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setDeleting(false); } };
  const columns = [
    { key: 'name', label: 'الاسم', sortValue: (u: any) => u.name, render: (u: any) => <Stack direction="row" spacing={1} alignItems="center"><Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.light', fontSize: '0.75rem' }}>{u.name.charAt(0)}</Avatar><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{u.name}</Typography></Stack> },
    { key: 'employee_id', label: 'الرقم', sortValue: (u: any) => u.employee_id, render: (u: any) => <Typography variant="body2" fontSize="0.85rem" className="ltr-text">{u.employee_id}</Typography> },
    { key: 'user_type', label: 'الدور', render: (u: any) => <Chip size="small" label={ROLE_META[u.user_type].label} color={ROLE_META[u.user_type].color} variant="outlined" sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'specialist_at', label: 'التخصص', render: (u: any) => <Typography variant="body2" fontSize="0.85rem">{u.user_type === 'doctor' ? u.specialist_at || '—' : '—'}</Typography> },
    { key: 'mobile', label: 'الموبايل', render: (u: any) => <Typography variant="body2" fontSize="0.85rem" className="ltr-text">{u.mobile || '—'}</Typography> },
    { key: 'created_at', label: 'التاريخ', sortValue: (u: any) => u.created_at, render: (u: any) => <Typography variant="caption">{formatDate(u.created_at)}</Typography> },
    { key: 'actions', label: 'إجراء', width: 90, render: (u: any) => (<Stack direction="row" spacing={0.5} justifyContent="center"><Tooltip title="تعديل"><IconButton size="small" color="primary" onClick={() => openEdit(u)} sx={{ p: 0.5 }}><EditIcon fontSize="small" /></IconButton></Tooltip><Tooltip title={currentUser?.id === u.id ? 'لا يمكنك حذف حسابك' : 'حذف'}><span><IconButton size="small" color="error" disabled={currentUser?.id === u.id} onClick={() => setDeleteTarget(u)} sx={{ p: 0.5 }}><DeleteIcon fontSize="small" /></IconButton></span></Tooltip></Stack>) },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={700}>إدارة المستخدمين</Typography><Stack direction="row" spacing={1}><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button><Button variant="contained" startIcon={<AddIcon fontSize="small" />} onClick={openCreate}>إضافة</Button></Stack></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <DataTable columns={columns} rows={filteredUsers} getRowId={(u: any) => u.id} searchPlaceholder="بحث..." searchText={(u: any) => `${u.name} ${u.employee_id} ${u.email}`} emptyMessage={loading ? 'جارٍ...' : 'لا توجد نتائج'} toolbar={<TextField select size="small" label="الدور" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} sx={{ minWidth: 120 }}><MenuItem value="">الكل</MenuItem><MenuItem value="admin">مدير</MenuItem><MenuItem value="doctor">طبيب</MenuItem><MenuItem value="reception">استقبال</MenuItem></TextField>} />
    <Dialog open={dialogOpen} onClose={closeDialog} maxWidth="xs"><DialogTitle>{editing ? 'تعديل' : 'إضافة'}</DialogTitle><DialogContent dividers><Grid container spacing={1.5}>
      <Grid item xs={12}><TextField fullWidth label="الاسم" value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setFormErrors({ ...formErrors, name: '' }); }} error={Boolean(formErrors.name)} helperText={formErrors.name} /></Grid>
      <Grid item xs={12}><TextField fullWidth label="الرقم الوظيفي" value={form.employee_id} onChange={(e) => { setForm({ ...form, employee_id: e.target.value }); setFormErrors({ ...formErrors, employee_id: '' }); }} error={Boolean(formErrors.employee_id)} helperText={formErrors.employee_id} /></Grid>
      <Grid item xs={12}><TextField fullWidth label={editing ? 'كلمة مرور جديدة (اختياري)' : 'كلمة المرور'} type="password" value={form.password} onChange={(e) => { setForm({ ...form, password: e.target.value }); setFormErrors({ ...formErrors, password: '' }); }} error={Boolean(formErrors.password)} helperText={formErrors.password} /></Grid>
      <Grid item xs={12}><TextField fullWidth select label="نوع المستخدم" value={form.user_type} onChange={(e) => setForm({ ...form, user_type: e.target.value, specialist_at: '' })}><MenuItem value="doctor">طبيب</MenuItem><MenuItem value="reception">استقبال</MenuItem><MenuItem value="admin">مدير</MenuItem></TextField></Grid>
      {form.user_type === 'doctor' && <Grid item xs={12}><TextField fullWidth label="التخصص" value={form.specialist_at} onChange={(e) => setForm({ ...form, specialist_at: e.target.value })} /></Grid>}
      <Grid item xs={12}><TextField fullWidth label="الموبايل" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} inputProps={{ inputMode: 'numeric', maxLength: 11 }} /></Grid>
      <Grid item xs={12}><TextField fullWidth label="البريد الإلكتروني" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Grid>
    </Grid></DialogContent><DialogActions sx={{ px: 2, pb: 2 }}><Button onClick={closeDialog} disabled={saving}>إلغاء</Button><Button variant="contained" onClick={handleSave} disabled={saving} startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon fontSize="small" />}>{editing ? 'حفظ' : 'إضافة'}</Button></DialogActions></Dialog>
    <ConfirmDialog open={Boolean(deleteTarget)} title="حذف مستخدم" message={`حذف «${deleteTarget?.name}»؟`} confirmLabel="حذف" color="error" loading={deleting} onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
