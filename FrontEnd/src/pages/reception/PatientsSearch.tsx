import { useCallback, useEffect, useState } from 'react'; import { Alert, Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh'; import VisibilityIcon from '@mui/icons-material/Visibility'; import EventNoteIcon from '@mui/icons-material/EventNote';
import DataTable from '../../components/DataTable';
import { searchPatients } from '../../api/reception'; import { getErrorMessage } from '../../utils/errors'; import { formatDate, GENDER_LABEL } from '../../utils/format';
import { useNavigate } from 'react-router-dom';
export default function PatientsSearch() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { setPatients(await searchPatients('')); } catch (e) { setError(getErrorMessage(e)); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  const columns = [
    { key: 'name', label: 'الاسم', sortValue: (p: any) => p.name, render: (p: any) => <Typography variant="body2" fontWeight={600} fontSize="0.85rem">{p.name}{p.is_child ? ' 👶' : ''}{p.is_emergency_case ? ' 🚨' : ''}</Typography> },
    { key: 'national_id', label: 'الرقم', sortValue: (p: any) => p.national_id, render: (p: any) => <Typography variant="body2" fontSize="0.85rem" className="ltr-text">{p.national_id || '—'}</Typography> },
    { key: 'mobile', label: 'الموبايل', render: (p: any) => <Typography variant="body2" fontSize="0.85rem" className="ltr-text">{p.mobile || '—'}</Typography> },
    { key: 'age', label: 'العمر/النوع', sortValue: (p: any) => p.age, render: (p: any) => <Typography variant="body2" fontSize="0.85rem">{p.age ? `${p.age} سنة` : '—'} • {GENDER_LABEL[p.gender]}</Typography> },
    { key: 'created_at', label: 'التسجيل', sortValue: (p: any) => p.created_at, render: (p: any) => <Typography variant="caption">{formatDate(p.created_at)}</Typography> },
    { key: 'actions', label: 'إجراء', width: 100, render: (p: any) => (<Stack direction="row" spacing={0.5} justifyContent="center"><Tooltip title="عرض"><IconButton size="small" color="primary" onClick={() => navigate(`/reception/patients/${p.id}`)} sx={{ p: 0.5 }}><VisibilityIcon fontSize="small" /></IconButton></Tooltip><Tooltip title="حجز"><IconButton size="small" color="info" onClick={() => navigate(`/reception/book?patient=${p.id}`)} sx={{ p: 0.5 }}><EventNoteIcon fontSize="small" /></IconButton></Tooltip></Stack>) },
  ];
  return (<Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={700}>المرضى</Typography><Button startIcon={<RefreshIcon fontSize="small" />} onClick={load} disabled={loading}>تحديث</Button></Stack>
    {error && <Alert severity="error" action={<Button size="small" onClick={load}>إعادة</Button>}>{error}</Alert>}
    <DataTable columns={columns} rows={patients} getRowId={(p: any) => p.id} searchPlaceholder="ابحث..." searchText={(p: any) => `${p.name} ${p.national_id || ''} ${p.mobile || ''}`} emptyMessage={loading ? 'جارٍ...' : 'لا يوجد'} />
  </Box>);
}
