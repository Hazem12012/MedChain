import { useEffect, useState } from 'react'; import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Badge, Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, Stack, Toolbar, Typography, useMediaQuery, useTheme } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard'; import PersonAddIcon from '@mui/icons-material/PersonAdd'; import EventNoteIcon from '@mui/icons-material/EventNote'; import CalendarTodayIcon from '@mui/icons-material/CalendarToday'; import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty'; import PeopleIcon from '@mui/icons-material/People'; import HistoryIcon from '@mui/icons-material/History'; import MenuIcon from '@mui/icons-material/Menu'; import LogoutIcon from '@mui/icons-material/Logout'; import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import { useAuth } from '../context/AuthContext'; import { ROLE_LABEL } from '../utils/format'; import { getDashboard } from '../api/reception';
const DRAWER_WIDTH = 240;
const NAV_ITEMS = [{ label: 'لوحة التحكم', path: '/reception', icon: <DashboardIcon fontSize="small" /> }, { label: 'تسجيل مريض', path: '/reception/register', icon: <PersonAddIcon fontSize="small" /> }, { label: 'حجز موعد', path: '/reception/book', icon: <EventNoteIcon fontSize="small" /> }, { label: 'مواعيد اليوم', path: '/reception/schedule', icon: <CalendarTodayIcon fontSize="small" />, badgeKey: 'scheduled' }, { label: 'غرفة الانتظار', path: '/reception/waiting', icon: <HourglassEmptyIcon fontSize="small" />, badgeKey: 'waiting' }, { label: 'المرضى', path: '/reception/patients', icon: <PeopleIcon fontSize="small" /> }, { label: 'سجل النشاطات', path: '/reception/activity', icon: <HistoryIcon fontSize="small" /> }];
export default function ReceptionLayout() {
  const theme = useTheme(); const isDesktop = useMediaQuery(theme.breakpoints.up('md')); const location = useLocation(); const navigate = useNavigate(); const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false); const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null); const [stats, setStats] = useState<any>(null);
  const isActive = (path: string) => path === '/reception' ? location.pathname === '/reception' : location.pathname.startsWith(path);
  const roleLabel = ROLE_LABEL[user?.user_type as keyof typeof ROLE_LABEL] || user?.user_type || '';
  useEffect(() => { getDashboard().then(setStats).catch(() => {}); }, []);
  return (<Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', bgcolor: 'background.default', overflow: 'hidden' }}>
    <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', zIndex: theme.zIndex.drawer + 1 }}>
      <Toolbar sx={{ minHeight: 56, gap: 1 }}>
        {!isDesktop && <IconButton edge="start" onClick={() => setMobileOpen(true)}><MenuIcon fontSize="small" /></IconButton>}
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, fontSize: '1rem' }}>{NAV_ITEMS.find(i => isActive(i.path))?.label ?? 'MedChain — Reception'}</Typography>
        <Box onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ cursor: 'pointer', px: 1.5, py: 0.75, borderRadius: 2, background: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%)', border: '1px solid', borderColor: 'primary.light' }}>
          <Typography variant="body2" fontWeight={700} fontSize="0.875rem" color="primary.dark">{user?.name}</Typography>
          <Typography variant="caption" fontWeight={600} fontSize="0.7rem" color="primary.main">{roleLabel}</Typography>
        </Box>
      </Toolbar>
    </AppBar>
    <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}><MenuItem onClick={() => { setAnchorEl(null); signOut(); navigate('/login', { replace: true }); }}><ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon> خروج</MenuItem></Menu>
    <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer variant={isDesktop ? 'permanent' : 'temporary'} open={isDesktop ? true : mobileOpen} onClose={() => setMobileOpen(false)} sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, borderLeft: '1px solid', borderColor: 'divider' } }}>
          <Box sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}><LocalHospitalIcon color="primary" /><Typography variant="h6" fontWeight={800} fontSize="1rem">MedChain</Typography></Box>
          <List sx={{ px: 1, py: 1, overflow: 'auto' }}>{NAV_ITEMS.map(item => { const bc = item.badgeKey === 'waiting' ? stats?.today_waiting : item.badgeKey === 'scheduled' ? stats?.today_scheduled : 0; return (<ListItemButton key={item.path} onClick={() => { navigate(item.path); setMobileOpen(false); }} selected={isActive(item.path)} sx={{ borderRadius: 1, mb: 0.5, minHeight: 40, '&.Mui-selected': { bgcolor: 'primary.main', color: 'primary.contrastText' } }}><ListItemIcon sx={{ minWidth: 36 }}>{bc ? <Badge badgeContent={bc} color="error">{item.icon}</Badge> : item.icon}</ListItemIcon><ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600, fontSize: '0.85rem' }} /></ListItemButton>); })}</List>
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, width: { md: `calc(100% - ${DRAWER_WIDTH}px)` }, p: 2, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}><Outlet /></Box>
    </Box>
  </Box>);
}
