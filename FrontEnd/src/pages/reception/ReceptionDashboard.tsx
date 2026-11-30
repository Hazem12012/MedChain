import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, Chip, CircularProgress, Divider, Grid, Paper, Stack, Typography } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd'; import EventNoteIcon from '@mui/icons-material/EventNote'; import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'; import MedicalServicesIcon from '@mui/icons-material/MedicalServices'; import RefreshIcon from '@mui/icons-material/Refresh'; import HistoryIcon from '@mui/icons-material/History';
import { Link as RouterLink } from 'react-router-dom'; import StatCard from '../../components/StatCard'; import { getDashboard } from '../../api/reception'; import { getErrorMessage } from '../../utils/errors'; import { formatDateTime } from '../../utils/format';
export default function ReceptionDashboard() {
  const [stats, setStats] = useState<any>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setStats(await getDashboard()); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  if (loading && !stats) return <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}><CircularProgress /></Box>;
  if (error) return <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>;
  if (!stats) return null;
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={700}>لوحة التحكم</Typography><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    <Grid container spacing={1.5}>
      <Grid item xs={6} md={3}><StatCard title="محجوزة" value={stats.today_scheduled} icon={<EventNoteIcon fontSize="small" />} color="info" /></Grid>
      <Grid item xs={6} md={3}><StatCard title="في الانتظار" value={stats.today_waiting} icon={<HourglassEmptyIcon fontSize="small" />} color="warning" /></Grid>
      <Grid item xs={6} md={3}><StatCard title="مكتملة" value={stats.today_completed} icon={<MedicalServicesIcon fontSize="small" />} color="success" /></Grid>
      <Grid item xs={6} md={3}><StatCard title="إجمالي المرضى" value={stats.total_patients} icon={<PersonAddIcon fontSize="small" />} color="primary" /></Grid>
      <Grid item xs={12} md={8}>
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', p: 2, height: '100%' }}>
          <Typography variant="subtitle2" fontWeight={700} gutterBottom>إجراءات سريعة</Typography><Divider sx={{ mb: 2 }} />
          <Stack spacing={1.5}>
            <Button fullWidth variant="contained" component={RouterLink} to="/reception/register" startIcon={<PersonAddIcon fontSize="small" />}>تسجيل مريض</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/reception/book" startIcon={<EventNoteIcon fontSize="small" />}>حجز موعد</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/reception/schedule" startIcon={<EventNoteIcon fontSize="small" />}>مواعيد اليوم</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/reception/waiting" startIcon={<HourglassEmptyIcon fontSize="small" />}>غرفة الانتظار ({stats.today_waiting})</Button>
            <Button fullWidth variant="outlined" component={RouterLink} to="/reception/patients" startIcon={<MedicalServicesIcon fontSize="small" />}>المرضى</Button>
          </Stack>
        </Paper>
      </Grid>
      <Grid item xs={12} md={4}>
        <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', p: 2, height: '100%' }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}><Typography variant="subtitle2" fontWeight={700}>آخر النشاطات</Typography><Button size="small" component={RouterLink} to="/reception/activity" endIcon={<HistoryIcon fontSize="small" />}>الكل</Button></Stack>
          <Divider sx={{ mb: 1.5 }} />
          {stats.recent_activities?.length === 0 ? <Typography variant="body2" color="text.secondary">لا توجد.</Typography> : (
            <Stack spacing={1}>{stats.recent_activities?.slice(0, 6).map((a: any) => (<Box key={a.id} sx={{ p: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center"><Chip size="small" label={a.action} color="primary" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} /><Typography variant="caption" color="text.secondary">{formatDateTime(a.created_at)}</Typography></Stack>
              <Typography variant="body2" fontSize="0.85rem" sx={{ mt: 0.5 }}>{a.details}</Typography>
            </Box>))}</Stack>
          )}
        </Paper>
      </Grid>
    </Grid>
  </Box>);
}
