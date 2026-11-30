import { Avatar, Box, Paper, Typography } from '@mui/material';
export default function StatCard({ title, value, icon, color = 'primary', subtitle }: any) {
  return (<Paper elevation={0} sx={{ p: 1.5, height: '100%', display: 'flex', alignItems: 'center', gap: 1.5, border: '1px solid', borderColor: 'divider' }}>
    <Avatar variant="rounded" sx={{ bgcolor: `${color}.main`, color: `${color}.contrastText`, width: 40, height: 40 }}>{icon}</Avatar>
    <Box sx={{ minWidth: 0 }}><Typography variant="caption" color="text.secondary" noWrap>{title}</Typography><Typography variant="h6" fontWeight={800} lineHeight={1.2}>{value}</Typography>{subtitle && <Typography variant="caption" color="text.secondary" noWrap>{subtitle}</Typography>}</Box>
  </Paper>);
}
