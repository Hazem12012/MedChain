import { useState, type FormEvent } from 'react'; import { useNavigate } from 'react-router-dom';
import { Alert, Avatar, Box, Button, CircularProgress, Divider, IconButton, InputAdornment, Paper, Stack, TextField, Typography } from '@mui/material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital'; import Visibility from '@mui/icons-material/Visibility'; import VisibilityOff from '@mui/icons-material/VisibilityOff'; import LoginIcon from '@mui/icons-material/Login';
import { useAuth } from '../context/AuthContext'; import { getErrorMessage } from '../utils/errors';
export default function Login() {
  const { user, signIn } = useAuth(); const navigate = useNavigate();
  const [employeeId, setEmployeeId] = useState(''); const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  if (user) { if (user.user_type === 'admin') navigate('/admin', { replace: true }); else if (user.user_type === 'doctor') navigate('/doctor', { replace: true }); else if (user.user_type === 'reception') navigate('/reception', { replace: true }); return null; }
  const handleSubmit = async (event: FormEvent) => { event.preventDefault(); setError(''); if (!employeeId.trim() || !password) { setError('يرجى إدخال البيانات.'); return; } setLoading(true); try { const loggedIn = await signIn(employeeId.trim(), password); if (loggedIn.user_type === 'admin') navigate('/admin', { replace: true }); else if (loggedIn.user_type === 'doctor') navigate('/doctor', { replace: true }); else if (loggedIn.user_type === 'reception') navigate('/reception', { replace: true }); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } };
  return (<Box sx={{ height: '100vh', display: 'grid', placeItems: 'center', p: 2, bgcolor: '#f8fafc', background: 'radial-gradient(circle at 15% 15%, #ccfbf1 0%, transparent 45%), radial-gradient(circle at 85% 85%, #e0f2fe 0%, transparent 45%), #f8fafc' }}>
    <Paper elevation={0} sx={{ width: '100%', maxWidth: 900, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, overflow: 'hidden', border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
      <Box sx={{ display: { xs: 'none', md: 'flex' }, flexDirection: 'column', justifyContent: 'center', gap: 2, p: 5, color: '#fff', background: 'linear-gradient(160deg, #0f766e 0%, #0f172a 100%)' }}>
        <Avatar sx={{ bgcolor: 'rgba(255,255,255,.15)', width: 64, height: 64 }}><LocalHospitalIcon sx={{ fontSize: 40 }} /></Avatar>
        <Typography variant="h4" fontWeight={800}>MedChain</Typography>
        <Typography variant="body1" sx={{ opacity: 0.9, lineHeight: 1.9 }}>النظام المتكامل لإدارة السجلات الطبية</Typography>
        <Divider sx={{ borderColor: 'rgba(255,255,255,.2)', my: 1 }} />
        <Stack spacing={1}>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>• لوحة المدير — إدارة المستخدمين والصلاحيات</Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>• بوابة الطبيب — إدارة المرضى والسجلات</Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>• بوابة الاستقبال — التسجيل والحجز</Typography>
        </Stack>
      </Box>
      <Box sx={{ p: { xs: 3, sm: 5 }, bgcolor: 'background.paper' }}>
        <Stack spacing={0.5} sx={{ mb: 3 }}>
          <Typography variant="h5" fontWeight={800}>تسجيل الدخول</Typography>
          <Typography variant="body2" color="text.secondary">أدخل بيانات حسابك للدخول إلى النظام</Typography>
        </Stack>
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2.5}>
            <TextField label="رقم الموظف" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} autoFocus fullWidth size="medium" />
            <TextField label="كلمة المرور" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} fullWidth size="medium" InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(v => !v)} edge="end" size="small">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }} />
            <Button type="submit" variant="contained" size="large" disabled={loading} startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />} sx={{ py: 1.5, fontSize: '1rem' }}>{loading ? 'جارٍ التحقق...' : 'دخول'}</Button>
          </Stack>
        </Box>
        <Divider sx={{ my: 3 }} />
        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ display: 'block', mb: 1 }}>حسابات تجريبية:</Typography>
        <Stack spacing={0.75}>
          <Box sx={{ p: 1, bgcolor: 'primary.50', borderRadius: 1, border: '1px solid', borderColor: 'primary.light' }}><Typography variant="caption" color="primary.dark" fontWeight={700}>👨‍💼 المدير:</Typography><Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}><strong>ADM001</strong> / <strong>admin123</strong></Typography></Box>
          <Box sx={{ p: 1, bgcolor: 'info.50', borderRadius: 1, border: '1px solid', borderColor: 'info.light' }}><Typography variant="caption" color="info.dark" fontWeight={700}>👨‍⚕️ الطبيب:</Typography><Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}><strong>DOC001</strong> / <strong>doctor123</strong></Typography></Box>
          <Box sx={{ p: 1, bgcolor: 'warning.50', borderRadius: 1, border: '1px solid', borderColor: 'warning.light' }}><Typography variant="caption" color="warning.dark" fontWeight={700}>🧑‍💼 الاستقبال:</Typography><Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}><strong>REC001</strong> / <strong>reception123</strong></Typography></Box>
        </Stack>
      </Box>
    </Paper>
  </Box>);
}
