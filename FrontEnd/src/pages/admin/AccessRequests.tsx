import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Checkbox, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel, FormGroup, Paper, Snackbar, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import CheckCircleIcon from '@mui/icons-material/CheckCircle'; import CancelIcon from '@mui/icons-material/Cancel'; import ShieldIcon from '@mui/icons-material/Shield';
import DataTable from '../../components/DataTable'; import PermissionsSummary from '../../components/PermissionsSummary';
import { approveAccessRequest, getPatient, listAccessRequests, rejectAccessRequest } from '../../api/admin';
import { getErrorMessage } from '../../utils/errors'; import { formatDateTime, LOG_TYPE_LABEL, REQUEST_STATUS_LABEL } from '../../utils/format';
const STATUS_COLOR: any = { pending: 'warning', approved: 'success', rejected: 'error' };
const EMPTY_PERMS = { basic_info: false, fixed_data: false, emergencies: false, additional_info: false, allow_all_logs: false, allowed_log_ids: [] };
export default function AccessRequests() {
  const [requests, setRequests] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [tab, setTab] = useState('all');
  const [approvalReq, setApprovalReq] = useState<any>(null); const [patientData, setPatientData] = useState<any>(null); const [loadingPatient, setLoadingPatient] = useState(false);
  const [permissions, setPermissions] = useState<any>(EMPTY_PERMS); const [adminNotes, setAdminNotes] = useState('');
  const [rejectReq, setRejectReq] = useState<any>(null); const [rejectNotes, setRejectNotes] = useState(''); const [rejectError, setRejectError] = useState('');
  const [submitting, setSubmitting] = useState(false); const [snack, setSnack] = useState<any>(null);
  const load = useCallback(async () => { setLoading(true); setError(''); try { setRequests(await listAccessRequests()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const counts = useMemo(() => ({ all: requests.length, pending: requests.filter(r => r.status === 'pending').length, approved: requests.filter(r => r.status === 'approved').length, rejected: requests.filter(r => r.status === 'rejected').length }), [requests]);
  const visible = useMemo(() => (tab === 'all' ? requests : requests.filter(r => r.status === tab)), [requests, tab]);
  const openApproval = async (req: any) => { setApprovalReq(req); setPermissions(EMPTY_PERMS); setAdminNotes(''); setLoadingPatient(true); try { setPatientData(await getPatient(req.patient_id)); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); setApprovalReq(null); } finally { setLoadingPatient(false); } };
  const closeApproval = () => { if (submitting) return; setApprovalReq(null); setPatientData(null); setPermissions(EMPTY_PERMS); setAdminNotes(''); };
  const toggleLogId = (logId: number) => { setPermissions((p: any) => ({ ...p, allowed_log_ids: p.allowed_log_ids.includes(logId) ? p.allowed_log_ids.filter((id: number) => id !== logId) : [...p.allowed_log_ids, logId] })); };
  const toggleAllowAllLogs = (checked: boolean) => { setPermissions((p: any) => ({ ...p, allow_all_logs: checked, allowed_log_ids: checked ? [] : p.allowed_log_ids })); };
  const hasAnyPermission = () => permissions.basic_info || permissions.fixed_data || permissions.emergencies || permissions.additional_info || permissions.allow_all_logs || permissions.allowed_log_ids.length > 0;
  const submitApproval = async () => { if (!approvalReq) return; if (!hasAnyPermission()) { setSnack({ msg: 'يجب تحديد صلاحيات', severity: 'error' }); return; } setSubmitting(true); try { await approveAccessRequest(approvalReq.id, adminNotes.trim(), permissions); setSnack({ msg: 'تمت الموافقة.', severity: 'success' }); closeApproval(); await load(); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setSubmitting(false); } };
  const submitReject = async () => { if (!rejectReq) return; if (!rejectNotes.trim()) { setRejectError('السبب مطلوب.'); return; } setSubmitting(true); try { await rejectAccessRequest(rejectReq.id, rejectNotes.trim()); setSnack({ msg: 'تم الرفض.', severity: 'success' }); setRejectReq(null); setRejectNotes(''); setRejectError(''); await load(); } catch (e) { setSnack({ msg: getErrorMessage(e), severity: 'error' }); } finally { setSubmitting(false); } };
  const columns = [
    { key: 'patient_name', label: 'المريض', sortValue: (r: any) => r.patient_name ?? '', render: (r: any) => <Box><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{r.patient_name}</Typography><Typography variant="caption" color="text.secondary" className="ltr-text">{r.patient_national_id}</Typography></Box> },
    { key: 'doctor_name', label: 'الطبيب', sortValue: (r: any) => r.doctor_name ?? '', render: (r: any) => <Box><Typography variant="body2" fontSize="0.85rem">{r.doctor_name}</Typography></Box> },
    { key: 'reason', label: 'السبب', render: (r: any) => <Typography variant="body2" fontSize="0.85rem" sx={{ maxWidth: 180 }} noWrap title={r.reason}>{r.reason}</Typography> },
    { key: 'status', label: 'الحالة', sortValue: (r: any) => r.status, render: (r: any) => <Chip size="small" label={REQUEST_STATUS_LABEL[r.status]} color={STATUS_COLOR[r.status]} variant={r.status === 'pending' ? 'filled' : 'outlined'} sx={{ height: 24, fontSize: '0.75rem' }} /> },
    { key: 'permissions', label: 'الصلاحيات', width: 220, render: (r: any) => r.status === 'approved' && r.granted_permissions ? <PermissionsSummary permissions={r.granted_permissions} totalLogs={0} /> : r.status === 'rejected' ? <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 200 }} noWrap title={r.admin_notes}>{r.admin_notes}</Typography> : <Typography variant="caption">—</Typography> },
    { key: 'created_at', label: 'التاريخ', sortValue: (r: any) => r.created_at, render: (r: any) => <Typography variant="caption">{formatDateTime(r.created_at)}</Typography> },
    { key: 'actions', label: 'إجراء', width: 120, render: (r: any) => r.status === 'pending' ? (<Stack direction="row" spacing={0.5} justifyContent="center"><Button size="small" variant="contained" color="success" onClick={() => openApproval(r)} sx={{ minWidth: 0, px: 1 }}><CheckCircleIcon fontSize="small" /></Button><Button size="small" variant="outlined" color="error" onClick={() => { setRejectReq(r); setRejectNotes(''); setRejectError(''); }} sx={{ minWidth: 0, px: 1 }}><CancelIcon fontSize="small" /></Button></Stack>) : <Typography variant="caption" color="text.secondary">تمت</Typography> },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Stack direction="row" spacing={1} alignItems="center"><Typography variant="h6" fontWeight={700}>طلبات الوصول</Typography><Chip size="small" icon={<ShieldIcon fontSize="small" />} label="حماية الخصوصية" color="info" variant="outlined" sx={{ height: 22, fontSize: '0.7rem' }} /></Stack><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <Box sx={{ borderBottom: 1, borderColor: 'divider' }}><Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile sx={{ minHeight: 40 }}><Tab value="all" label={`الكل (${counts.all})`} /><Tab value="pending" label={`معلق (${counts.pending})`} /><Tab value="approved" label={`موافق (${counts.approved})`} /><Tab value="rejected" label={`مرفوض (${counts.rejected})`} /></Tabs></Box>
    <DataTable columns={columns} rows={visible} getRowId={(r: any) => r.id} searchPlaceholder="بحث..." searchText={(r: any) => `${r.patient_name} ${r.doctor_name} ${r.reason}`} emptyMessage={loading ? 'جارٍ...' : 'لا توجد نتائج'} />
    <Dialog open={Boolean(approvalReq)} onClose={closeApproval} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}><ShieldIcon color="info" fontSize="small" /><Box><Typography variant="subtitle1" fontWeight={700}>مراجعة طلب الوصول</Typography><Typography variant="caption" color="text.secondary">حدد الصلاحيات الممنوحة</Typography></Box></DialogTitle>
      <DialogContent dividers>
        {loadingPatient || !patientData ? <Box sx={{ py: 4, display: 'grid', placeItems: 'center' }}><CircularProgress /></Box> : approvalReq && (
          <Stack spacing={2}>
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'action.hover' }}><Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap><Box><Typography variant="caption" color="text.secondary">الطبيب</Typography><Typography variant="body2" fontWeight={600}>{approvalReq.doctor_name}</Typography></Box><Box><Typography variant="caption" color="text.secondary">المريض</Typography><Typography variant="body2" fontWeight={600}>{approvalReq.patient_name}</Typography></Box><Box sx={{ flex: 1, minWidth: 200 }}><Typography variant="caption" color="text.secondary">السبب</Typography><Typography variant="body2">{approvalReq.reason}</Typography></Box></Stack></Paper>
            <Box><Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><ShieldIcon fontSize="small" color="primary" /> الصلاحيات</Typography>
              <Paper variant="outlined" sx={{ p: 1.5 }}><FormGroup>
                <FormControlLabel control={<Checkbox size="small" checked={permissions.basic_info} onChange={(e) => setPermissions({ ...permissions, basic_info: e.target.checked })} />} label={<Box><Typography variant="body2" fontWeight={600}>البيانات الأساسية</Typography><Typography variant="caption" color="text.secondary">الاسم، العمر، النوع</Typography></Box>} />
                <FormControlLabel control={<Checkbox size="small" checked={permissions.fixed_data} onChange={(e) => setPermissions({ ...permissions, fixed_data: e.target.checked })} />} label={<Box><Typography variant="body2" fontWeight={600}>البيانات الطبية</Typography><Typography variant="caption" color="text.secondary">فصيلة الدم، الحساسية</Typography></Box>} />
                <FormControlLabel control={<Checkbox size="small" checked={permissions.emergencies} onChange={(e) => setPermissions({ ...permissions, emergencies: e.target.checked })} />} label={<Box><Typography variant="body2" fontWeight={600}>جهات الطوارئ</Typography><Typography variant="caption" color="text.secondary">أسماء وأرقام</Typography></Box>} />
                <FormControlLabel control={<Checkbox size="small" checked={permissions.additional_info} onChange={(e) => setPermissions({ ...permissions, additional_info: e.target.checked })} />} label={<Box><Typography variant="body2" fontWeight={600}>بيانات إضافية</Typography><Typography variant="caption" color="text.secondary">العنوان، موبايلات</Typography></Box>} />
              </FormGroup></Paper>
            </Box>
            <Box><Typography variant="subtitle2" fontWeight={700} gutterBottom>السجلات الطبية ({patientData.logs.length})</Typography>
              <Paper variant="outlined" sx={{ p: 1.5 }}>
                {patientData.logs.length === 0 ? <Typography variant="body2" color="text.secondary">لا توجد سجلات.</Typography> : (
                  <Stack spacing={1}>
                    <FormControlLabel control={<Checkbox size="small" checked={permissions.allow_all_logs} onChange={(e) => toggleAllowAllLogs(e.target.checked)} />} label={<Typography variant="body2" fontWeight={600}>السماح بجميع السجلات</Typography>} />
                    {!permissions.allow_all_logs && (<><Divider /><Typography variant="caption" color="text.secondary">أو اختر سجلات محددة:</Typography>
                      <Box sx={{ maxHeight: 180, overflow: 'auto', pr: 1 }}><FormGroup>
                        {patientData.logs.map((log: any) => <FormControlLabel key={log.id} control={<Checkbox size="small" checked={permissions.allowed_log_ids.includes(log.id)} onChange={() => toggleLogId(log.id)} />} label={<Stack direction="row" spacing={1} alignItems="center" sx={{ width: '100%' }}><Chip size="small" label={LOG_TYPE_LABEL[log.log_type] ?? log.log_type} sx={{ height: 20, fontSize: '0.7rem' }} /><Typography variant="body2" fontSize="0.85rem" fontWeight={600}>{log.title}</Typography><Typography variant="caption" color="text.secondary" sx={{ mr: 'auto' }}>{formatDateTime(log.created_at)}</Typography></Stack>} />)}
                      </FormGroup></Box>
                    </>)}
                  </Stack>
                )}
              </Paper>
            </Box>
            <TextField fullWidth multiline minRows={2} label="ملاحظات (اختياري)" value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} />
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'success.50', borderColor: 'success.light' }}><Typography variant="caption" color="text.secondary" gutterBottom>الملخص:</Typography><PermissionsSummary permissions={permissions} totalLogs={patientData.logs.length} /></Paper>
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 2, pb: 2 }}><Button onClick={closeApproval} disabled={submitting}>إلغاء</Button><Button onClick={submitApproval} disabled={submitting || !hasAnyPermission()} variant="contained" color="success" startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <CheckCircleIcon fontSize="small" />}>تأكيد الموافقة</Button></DialogActions>
    </Dialog>
    <Dialog open={Boolean(rejectReq)} onClose={() => { if (!submitting) { setRejectReq(null); setRejectNotes(''); setRejectError(''); } }}>
      <DialogTitle>رفض طلب الوصول</DialogTitle>
      <DialogContent dividers>{rejectReq && <Stack spacing={1.5}><Stack direction="row" spacing={1}><Typography variant="body2" color="text.secondary" sx={{ minWidth: 80 }}>المريض:</Typography><Typography variant="body2" fontWeight={600}>{rejectReq.patient_name}</Typography></Stack><Stack direction="row" spacing={1}><Typography variant="body2" color="text.secondary" sx={{ minWidth: 80 }}>الطبيب:</Typography><Typography variant="body2" fontWeight={600}>{rejectReq.doctor_name}</Typography></Stack><Divider /><TextField fullWidth multiline minRows={3} label="سبب الرفض (مطلوب)" value={rejectNotes} onChange={(e) => { setRejectNotes(e.target.value); setRejectError(''); }} error={Boolean(rejectError)} helperText={rejectError} /></Stack>}</DialogContent>
      <DialogActions sx={{ px: 2, pb: 2 }}><Button onClick={() => { setRejectReq(null); setRejectNotes(''); setRejectError(''); }} disabled={submitting}>إلغاء</Button><Button onClick={submitReject} disabled={submitting} variant="contained" color="error" startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}>تأكيد الرفض</Button></DialogActions>
    </Dialog>
    <Snackbar open={Boolean(snack)} autoHideDuration={3000} onClose={() => setSnack(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={snack?.severity ?? 'success'} onClose={() => setSnack(null)} variant="filled">{snack?.msg}</Alert></Snackbar>
  </Box>);
}
