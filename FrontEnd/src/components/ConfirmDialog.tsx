import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';
export default function ConfirmDialog({ open, title, message, confirmLabel = 'تأكيد', cancelLabel = 'إلغاء', loading = false, color = 'primary', onConfirm, onClose }: any) {
  return (<Dialog open={open} onClose={onClose}><DialogTitle>{title}</DialogTitle><DialogContent><DialogContentText>{message}</DialogContentText></DialogContent><DialogActions sx={{ px: 2, pb: 2 }}><Button onClick={onClose} disabled={loading} color="inherit">{cancelLabel}</Button><Button onClick={onConfirm} disabled={loading} variant="contained" color={color}>{confirmLabel}</Button></DialogActions></Dialog>);
}
