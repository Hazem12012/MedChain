import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, CircularProgress, Divider, Grid, LinearProgress, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People'; import MedicalServicesIcon from '@mui/icons-material/MedicalServices'; import FolderSharedIcon from '@mui/icons-material/FolderShared'; import HourglassTopIcon from '@mui/icons-material/HourglassTop'; import RefreshIcon from '@mui/icons-material/Refresh';
import { Link as RouterLink } from 'react-router-dom'; import StatCard from '../../components/StatCard'; import { getDashboard } from '../../api/admin'; import { getErrorMessage } from '../../utils/errors'; import { formatDateTime } from '../../utils/format';
export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setStats(await getDashboard()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  if (loading && !stats) return <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>;
  if (!stats) return null;
  const total = stats.approved_requests + stats.rejected_requests + stats.pending_requests || 1;
  const pct = (v: number) => Math.round((v / total) * 100);
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={700}>نظرة عامة</Typography><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    <Grid container spacing={1.5}>
      <Grid item xs={6} md={3}><StatCard title="المستخدمين" value={stats.users_count} icon={<PeopleIcon fontSize="small" />} subtitle={`${stats.doctors_count} طبيب • ${stats.reception_count} استقبال`} /></Grid>
      <Grid item xs={6} md={3}><StatCard title="الأطباء" value={stats.doctors_count} icon={<MedicalServicesIcon fontSize="small" />} color="info" subtitle={`${stats.admins_count} مدير`} /></Grid>
      <Grid item xs={6} md={3}><StatCard title="المرضى" value={stats.patients_count} icon={<FolderSharedIcon fontSize="small" />} color="success" /></Grid>
      <Grid item xs={6} md={3}><StatCard title="طلبات معلقة" value={stats.pending_requests} icon={<HourglassTopIcon fontSize="small" />} color={stats.pending_requests > 0 ? 'warning' : 'success'} /></Grid>
      <Grid item xs={12} md={8}>
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}><Typography variant="subtitle2" fontWeight={700}>أحدث الطلبات المعلقة</Typography><Button size="small" component={RouterLink} to="/admin/access-requests">عرض الكل</Button></Box>
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            {stats.recent_requests.length === 0 ? <Box sx={{ p: 4, textAlign: 'center' }}><Typography variant="body2" color="text.secondary">لا توجد طلبات معلقة 🎉</Typography></Box> :
              <Table size="small" stickyHeader><TableHead><TableRow><TableCell>المريض</TableCell><TableCell>الطبيب</TableCell><TableCell>السبب</TableCell><TableCell>التاريخ</TableCell></TableRow></TableHead>
              <TableBody>{stats.recent_requests.map((r: any) => <TableRow key={r.id} hover><TableCell><Typography variant="body2" fontWeight={600} fontSize="0.85rem">{r.patient_name}</Typography><Typography variant="caption" color="text.secondary" className="ltr-text">{r.patient_national_id}</Typography></TableCell><TableCell><Typography variant="body2" fontSize="0.85rem">{r.doctor_name}</Typography></TableCell><TableCell sx={{ maxWidth: 200 }}><Typography variant="body2" fontSize="0.85rem" noWrap title={r.reason}>{r.reason}</Typography></TableCell><TableCell><Typography variant="caption">{formatDateTime(r.created_at)}</Typography></TableCell></TableRow>)}</TableBody></Table>}
          </Box>
        </Paper>
      </Grid>
      <Grid item xs={12} md={4}>
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', p: 2, height: '100%' }}>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>توزيع الطلبات ({total})</Typography>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Box><Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}><Typography variant="body2" fontSize="0.85rem">موافق</Typography><Typography variant="body2" fontWeight={700} fontSize="0.85rem">{stats.approved_requests}</Typography></Stack><LinearProgress variant="determinate" value={pct(stats.approved_requests)} color="success" sx={{ height: 6, borderRadius: 3 }} /></Box>
            <Box><Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}><Typography variant="body2" fontSize="0.85rem">معلق</Typography><Typography variant="body2" fontWeight={700} fontSize="0.85rem">{stats.pending_requests}</Typography></Stack><LinearProgress variant="determinate" value={pct(stats.pending_requests)} color="warning" sx={{ height: 6, borderRadius: 3 }} /></Box>
            <Box><Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}><Typography variant="body2" fontSize="0.85rem">مرفوض</Typography><Typography variant="body2" fontWeight={700} fontSize="0.85rem">{stats.rejected_requests}</Typography></Stack><LinearProgress variant="determinate" value={pct(stats.rejected_requests)} color="error" sx={{ height: 6, borderRadius: 3 }} /></Box>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Stack direction="row" spacing={1}><Button fullWidth variant="outlined" component={RouterLink} to="/admin/users" startIcon={<PeopleIcon fontSize="small" />}>المستخدمين</Button><Button fullWidth variant="outlined" component={RouterLink} to="/admin/patients" startIcon={<FolderSharedIcon fontSize="small" />}>المرضى</Button></Stack>
        </Paper>
      </Grid>
    </Grid>
  </Box>);
}
