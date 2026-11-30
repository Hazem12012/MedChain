import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, CircularProgress, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People'; import HourglassTopIcon from '@mui/icons-material/HourglassTop'; import CheckCircleIcon from '@mui/icons-material/CheckCircle'; import EventIcon from '@mui/icons-material/Event'; import RefreshIcon from '@mui/icons-material/Refresh';
import { Link as RouterLink } from 'react-router-dom'; import StatCard from '../../components/StatCard'; import { getDashboard } from '../../api/doctor'; import { getErrorMessage } from '../../utils/errors';
export default function DoctorDashboard() {
  const [stats, setStats] = useState<any>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setStats(await getDashboard()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  if (loading && !stats) return <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>;
  if (!stats) return null;
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={700}>لوحة التحكم</Typography><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    <Grid container spacing={1.5}>
      <Grid item xs={6} md={3}><StatCard title="في الانتظار" value={stats.waiting_count} icon={<HourglassTopIcon fontSize="small" />} color="warning" /></Grid>
      <Grid item xs={6} md={3}><StatCard title="قيد العلاج" value={stats.in_treatment_count} icon={<EventIcon fontSize="small" />} color="info" /></Grid>
      <Grid item xs={6} md={3}><StatCard title="طلبات معلقة" value={stats.pending_requests} icon={<HourglassTopIcon fontSize="small" />} color="warning" /></Grid>
      <Grid item xs={6} md={3}><StatCard title="مكتمل اليوم" value={stats.completed_today} icon={<CheckCircleIcon fontSize="small" />} color="success" /></Grid>
      <Grid item xs={12} md={8}>
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', p: 2, height: '100%' }}>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>إجراءات سريعة</Typography><Divider sx={{ mb: 2 }} />
          <Stack spacing={1.5}>
            <Button fullWidth variant="contained" component={RouterLink} to="/doctor/waiting" startIcon={<HourglassTopIcon fontSize="small" />}>قائمة الانتظار ({stats.waiting_count})</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/doctor/patients" startIcon={<PeopleIcon fontSize="small" />}>مرضاي ({stats.in_treatment_count})</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/doctor/add-log" startIcon={<CheckCircleIcon fontSize="small" />}>إضافة سجل طبي</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/doctor/requests" startIcon={<HourglassTopIcon fontSize="small" />}>طلبات الوصول</Button>
          </Stack>
        </Paper>
      </Grid>
      <Grid item xs={12} md={4}>
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', p: 2, height: '100%' }}>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>دليل العمل</Typography><Divider sx={{ mb: 2 }} />
          <Stack spacing={1}>
            <Typography variant="body2" fontSize="0.85rem">1️⃣ الاستقبال يحجز → قائمة الانتظار</Typography>
            <Typography variant="body2" fontSize="0.85rem">2️⃣ اضغط بدء العلاج → ينتقل لمرضاي</Typography>
            <Typography variant="body2" fontSize="0.85rem">3️⃣ صلاحيات أساسية تلقائية</Typography>
            <Typography variant="body2" fontSize="0.85rem">4️⃣ أضف سجل (إجباري قبل الإنهاء)</Typography>
            <Typography variant="body2" fontSize="0.85rem">5️⃣如需 بيانات إضافية → طلب وصول</Typography>
            <Typography variant="body2" fontSize="0.85rem">6️⃣ إنهاء أو إعادة للانتظار</Typography>
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  </Box>);
}
