import { useEffect, useMemo, useState } from 'react';
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, TextField, InputAdornment, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
export default function DataTable({ columns, rows, getRowId, searchable = true, searchPlaceholder = 'بحث...', searchText, toolbar, emptyMessage = 'لا توجد بيانات', defaultRowsPerPage = 10 }: any) {
  const [query, setQuery] = useState(''); const [orderBy, setOrderBy] = useState<string | null>(null); const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(0); const [rowsPerPage, setRowsPerPage] = useState(defaultRowsPerPage);
  useEffect(() => { setPage(0); }, [query, rowsPerPage]);
  const filtered = useMemo(() => { let out = rows; const q = query.trim().toLowerCase(); if (q && searchText) out = out.filter((row: any) => searchText(row).toLowerCase().includes(q)); if (orderBy) { const col = columns.find((c: any) => c.key === orderBy); if (col?.sortValue) { const acc = col.sortValue; out = [...out].sort((a: any, b: any) => { const va = acc(a), vb = acc(b); return va < vb ? (order === 'asc' ? -1 : 1) : (va > vb ? (order === 'asc' ? 1 : -1) : 0); }); } } return out; }, [rows, query, orderBy, order, columns, searchText]);
  const paged = useMemo(() => rowsPerPage === -1 ? filtered : filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage), [filtered, page, rowsPerPage]);
  const handleSort = (key: string) => { if (orderBy === key) setOrder(p => p === 'asc' ? 'desc' : 'asc'); else { setOrderBy(key); setOrder('asc'); } };
  return (<Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
    {(searchable || toolbar) && <Box sx={{ p: 1.5, display: 'flex', gap: 1, alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
      {searchable && <TextField size="small" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={searchPlaceholder} sx={{ flexGrow: 1, maxWidth: 320 }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" color="action" /></InputAdornment> }} />}
      {toolbar && <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>{toolbar}</Box>}
    </Box>}
    <TableContainer sx={{ flex: 1, overflow: 'auto' }}>
      <Table size="small" stickyHeader><TableHead><TableRow>{columns.map((col: any) => <TableCell key={col.key} sx={{ width: col.width, whiteSpace: 'nowrap' }} sortDirection={orderBy === col.key ? order : false}>{col.sortValue ? <TableSortLabel active={orderBy === col.key} direction={orderBy === col.key ? order : 'asc'} onClick={() => handleSort(col.key)}>{col.label}</TableSortLabel> : col.label}</TableCell>)}</TableRow></TableHead>
      <TableBody>{paged.length === 0 ? <TableRow><TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}><Typography variant="body2" color="text.secondary">{emptyMessage}</Typography></TableCell></TableRow> : paged.map((row: any) => <TableRow key={getRowId(row)} hover>{columns.map((col: any) => <TableCell key={col.key}>{col.render ? col.render(row) : row[col.key] ?? '—'}</TableCell>)}</TableRow>)}</TableBody></Table>
    </TableContainer>
    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}>
      <TablePagination component="div" count={filtered.length} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => setRowsPerPage(Number(e.target.value))} rowsPerPageOptions={[10, 25, 50]} labelRowsPerPage="صفوف:" labelDisplayedRows={({ from, to, count }) => `${from}–${to} من ${count}`} sx={{ minHeight: 36 }} />
    </Box>
  </Paper>);
}
