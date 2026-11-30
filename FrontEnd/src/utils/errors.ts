import axios from 'axios';
export const getErrorMessage = (err: unknown): string => { if (axios.isAxiosError(err)) { const d = err.response?.data as any; if (d?.error) return String(d.error); if (!err.response) return 'تعذّر الاتصال.'; return err.message || 'خطأ'; } return err instanceof Error ? err.message : 'خطأ'; };
