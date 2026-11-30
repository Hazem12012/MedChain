import { Chip, Stack, Tooltip, Typography } from '@mui/material';
export default function PermissionsSummary({ permissions, totalLogs = 0 }: any) {
  const items = [{ label: 'أساسية', enabled: permissions.basic_info }, { label: 'طبية', enabled: permissions.fixed_data }, { label: 'طوارئ', enabled: permissions.emergencies }, { label: 'إضافية', enabled: permissions.additional_info }];
  const logCount = permissions.allow_all_logs ? totalLogs : permissions.allowed_log_ids.length;
  return (<Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
    {items.filter(i => i.enabled).map(i => <Tooltip key={i.label} title={i.label}><Chip size="small" label={i.label} color="success" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} /></Tooltip>)}
    {logCount > 0 && <Chip size="small" label={`${logCount} سجل${permissions.allow_all_logs ? ' (الكل)' : ''}`} color="info" variant="outlined" sx={{ height: 20, fontSize: '0.7rem' }} />}
    {items.every(i => !i.enabled) && logCount === 0 && <Typography variant="caption" color="text.secondary" fontSize="0.75rem">لا توجد صلاحيات</Typography>}
  </Stack>);
}
