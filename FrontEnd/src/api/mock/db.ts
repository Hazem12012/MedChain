import type { AccessRequest, AdditionalInfo, Appointment, AuditLog, EmergencyContact, FixedData, Patient, PatientLog, User } from '../../types';
export type DbUser = User & { password: string };
export interface DbShape { users: DbUser[]; patients: Patient[]; patient_emergencies: EmergencyContact[]; patient_additionals: AdditionalInfo[]; patient_fixed_data: FixedData[]; patient_logs: PatientLog[]; access_requests: AccessRequest[]; appointments: Appointment[]; audit_logs: AuditLog[]; }
const STORAGE_KEY = 'medchain_unified_mock_v1';
const today = new Date().toISOString().slice(0, 10);
function seed(): DbShape { return {
  users: [
    { id: 1, name: 'أحمد محمد محمود', employee_id: 'ADM001', password: 'admin123', mobile: '01001234567', email: 'admin@med.local', user_type: 'admin', specialist_at: '', created_at: '2025-01-04T08:00:00Z', updated_at: '2025-01-04T08:00:00Z' },
    { id: 2, name: 'د. سارة علي حسن', employee_id: 'DOC001', password: 'doctor123', mobile: '01011234567', email: 'sara@med.local', user_type: 'doctor', specialist_at: 'الأشعة التشخيصية', created_at: '2025-01-06T09:30:00Z', updated_at: '2025-01-06T09:30:00Z' },
    { id: 3, name: 'د. محمد حسن إبراهيم', employee_id: 'DOC002', password: 'doctor123', mobile: '01021234567', email: 'm@med.local', user_type: 'doctor', specialist_at: 'الباطنة العامة', created_at: '2025-01-08T11:15:00Z', updated_at: '2025-01-08T11:15:00Z' },
    { id: 4, name: 'د. فاطمة أحمد', employee_id: 'DOC003', password: 'doctor123', mobile: '01031234567', email: 'fatma@med.local', user_type: 'doctor', specialist_at: 'الأطفال', created_at: '2025-01-09T10:00:00Z', updated_at: '2025-01-09T10:00:00Z' },
    { id: 5, name: 'منى إبراهيم سعيد', employee_id: 'REC001', password: 'reception123', mobile: '01041234567', email: 'mona@med.local', user_type: 'reception', specialist_at: '', created_at: '2025-01-10T10:00:00Z', updated_at: '2025-01-10T10:00:00Z' },
    { id: 6, name: 'خالد فؤاد عبد الله', employee_id: 'REC002', password: 'reception123', mobile: '01051234567', email: 'khaled@med.local', user_type: 'reception', specialist_at: '', created_at: '2025-01-12T14:20:00Z', updated_at: '2025-01-12T14:20:00Z' }
  ],
  patients: [
    { id: 1, name: 'ياسر عبد الله محمد', national_id: '29001011234567', mobile: '01112345678', birth_date: '1990-01-01', age: 35, gender: 'male', emergency_notes: 'حساسية بنسلين', is_emergency_case: false, is_child: false, created_at: '2025-02-01T09:00:00Z', updated_at: '2025-02-01T09:00:00Z' },
    { id: 2, name: 'هدى مصطفى أحمد', national_id: '29505051234568', mobile: '01122345678', birth_date: '1995-05-05', age: 30, gender: 'female', emergency_notes: 'سكري', is_emergency_case: false, is_child: false, created_at: '2025-02-03T10:10:00Z', updated_at: '2025-02-03T10:10:00Z' },
    { id: 3, name: 'عمر سعيد حسين', national_id: '28512121234569', mobile: '01132345678', birth_date: '1985-12-12', age: 40, gender: 'male', emergency_notes: 'مريض قلب', is_emergency_case: false, is_child: false, created_at: '2025-02-05T12:45:00Z', updated_at: '2025-02-05T12:45:00Z' },
    { id: 4, name: 'نورهان أشرف محمود', national_id: '30003031234570', mobile: '01142345678', birth_date: '2000-03-03', age: 25, gender: 'female', emergency_notes: '', is_emergency_case: false, is_child: false, created_at: '2025-02-08T08:25:00Z', updated_at: '2025-02-08T08:25:00Z' },
    { id: 5, name: 'كريم الشريف علي', national_id: '27507071234571', mobile: '01152345678', birth_date: '1975-07-07', age: 50, gender: 'male', emergency_notes: 'ضغط', is_emergency_case: false, is_child: false, created_at: '2025-02-11T15:40:00Z', updated_at: '2025-02-11T15:40:00Z' },
    { id: 6, name: 'سلمى يوسف حسن', national_id: '30209091234572', mobile: '01162345678', birth_date: '2002-09-09', age: 23, gender: 'female', emergency_notes: 'حامل', is_emergency_case: false, is_child: false, created_at: '2025-02-14T11:05:00Z', updated_at: '2025-02-14T11:05:00Z' },
    { id: 7, name: 'مريض طوارئ', national_id: '', mobile: '', birth_date: '', age: 0, gender: 'male', emergency_notes: 'مجهول', is_emergency_case: true, is_child: false, created_at: `${today}T10:30:00Z`, updated_at: `${today}T10:30:00Z` },
    { id: 8, name: 'يوسف أحمد', national_id: '', mobile: '01222345680', birth_date: '2020-05-15', age: 5, gender: 'male', emergency_notes: 'طفل', is_emergency_case: false, is_child: true, created_at: `${today}T11:00:00Z`, updated_at: `${today}T11:00:00Z` }
  ],
  patient_emergencies: [
    { id: 1, patient_id: 1, name: 'عبد الله ياسر', mobile: '01212345678', relation: 'الأب' },
    { id: 2, patient_id: 1, name: 'مريم أحمد', mobile: '01222345678', relation: 'الزوجة' },
    { id: 3, patient_id: 2, name: 'مصطفى هدى', mobile: '01232345678', relation: 'الأخ' },
    { id: 4, patient_id: 3, name: 'سعيد عمر', mobile: '01242345678', relation: 'الأب' },
    { id: 5, patient_id: 5, name: 'شريف كريم', mobile: '01262345678', relation: 'الابن' },
    { id: 6, patient_id: 6, name: 'يوسف سلمى', mobile: '01272345678', relation: 'الأخ' },
    { id: 7, patient_id: 8, name: 'أحمد يوسف', mobile: '01222345681', relation: 'الأب' }
  ],
  patient_additionals: [
    { id: 1, patient_id: 1, address: 'القاهرة - مدينة نصر', mobile2: '01512345678', mobile3: '' },
    { id: 2, patient_id: 2, address: 'الجيزة - الدقي', mobile2: '', mobile3: '' },
    { id: 3, patient_id: 3, address: 'الإسكندرية - سموحة', mobile2: '01532345678', mobile3: '' },
    { id: 4, patient_id: 5, address: 'القاهرة - المعادي', mobile2: '', mobile3: '' }
  ],
  patient_fixed_data: [
    { id: 1, patient_id: 1, blood_type: 'O+', allergies: 'بنسلين', chronic_diseases: 'ضغط', notes: 'يتناول أدوية الضغط' },
    { id: 2, patient_id: 2, blood_type: 'A-', allergies: 'لا', chronic_diseases: 'سكري', notes: 'متابعة دورية' },
    { id: 3, patient_id: 3, blood_type: 'B+', allergies: 'أسبرين', chronic_diseases: 'سكري', notes: 'متابعة' },
    { id: 4, patient_id: 5, blood_type: 'AB+', allergies: 'لا', chronic_diseases: 'ضغط', notes: 'حالة مستقرة' }
  ],
  patient_logs: [
    { id: 1, patient_id: 1, doctor_id: 2, log_type: 'scan', title: 'أشعة صدر', content: 'طبيعي', created_at: '2025-03-01T10:15:00Z' },
    { id: 2, patient_id: 2, doctor_id: 3, log_type: 'report', title: 'تقرير متابعة', content: 'مستقرة', created_at: '2025-03-05T13:30:00Z' }
  ],
  access_requests: [
    { id: 1, doctor_id: 2, patient_id: 1, reason: 'مراجعة أشعة', status: 'approved', admin_notes: 'تم', created_at: '2025-03-08T09:20:00Z', updated_at: '2025-03-08T09:20:00Z', granted_permissions: { basic_info: true, fixed_data: true, emergencies: true, additional_info: false, allow_all_logs: true, allowed_log_ids: [] } },
    { id: 2, doctor_id: 2, patient_id: 2, reason: 'متابعة', status: 'approved', admin_notes: '', created_at: '2025-03-07T11:00:00Z', updated_at: '2025-03-07T12:30:00Z', granted_permissions: { basic_info: true, fixed_data: true, emergencies: false, additional_info: false, allow_all_logs: false, allowed_log_ids: [2] } },
    { id: 3, doctor_id: 2, patient_id: 5, reason: 'مراجعة أشعة', status: 'approved', admin_notes: 'طارئة', created_at: '2025-03-09T10:40:00Z', updated_at: '2025-03-09T10:40:00Z', granted_permissions: { basic_info: true, fixed_data: true, emergencies: true, additional_info: true, allow_all_logs: true, allowed_log_ids: [] } },
    { id: 4, doctor_id: 2, patient_id: 4, reason: 'طلب وصول إضافي', status: 'pending', admin_notes: '', created_at: `${today}T10:30:00Z`, updated_at: `${today}T10:30:00Z` }
  ],
  appointments: [
    { id: 1, patient_id: 1, doctor_id: 2, status: 'checked_in', priority: 'urgent', reason: 'ألم حاد', scheduled_at: `${today}T09:00:00Z`, checked_in_at: `${today}T08:45:00Z`, created_at: `${today}T08:30:00Z`, updated_at: `${today}T08:45:00Z`, patient_name: 'ياسر عبد الله محمد', patient_national_id: '29001011234567', patient_age: 35, patient_gender: 'male', patient_is_child: false, doctor_name: 'د. سارة علي حسن', doctor_specialist: 'الأشعة التشخيصية' },
    { id: 2, patient_id: 2, doctor_id: 3, status: 'in_treatment', priority: 'normal', reason: 'متابعة سكري', scheduled_at: `${today}T09:30:00Z`, checked_in_at: `${today}T09:20:00Z`, created_at: `${today}T09:00:00Z`, updated_at: `${today}T09:30:00Z`, patient_name: 'هدى مصطفى أحمد', patient_national_id: '29505051234568', patient_age: 30, patient_gender: 'female', patient_is_child: false, doctor_name: 'د. محمد حسن إبراهيم', doctor_specialist: 'الباطنة العامة' },
    { id: 3, patient_id: 3, doctor_id: 3, status: 'scheduled', priority: 'normal', reason: 'استشارة قلب', scheduled_at: `${today}T10:30:00Z`, created_at: `${today}T09:15:00Z`, updated_at: `${today}T09:15:00Z`, patient_name: 'عمر سعيد حسين', patient_national_id: '28512121234569', patient_age: 40, patient_gender: 'male', patient_is_child: false, doctor_name: 'د. محمد حسن إبراهيم', doctor_specialist: 'الباطنة العامة' },
    { id: 4, patient_id: 6, doctor_id: 4, status: 'checked_in', priority: 'urgent', reason: 'ألم حمل', scheduled_at: `${today}T10:00:00Z`, checked_in_at: `${today}T09:50:00Z`, created_at: `${today}T09:30:00Z`, updated_at: `${today}T09:50:00Z`, patient_name: 'سلمى يوسف حسن', patient_national_id: '30209091234572', patient_age: 23, patient_gender: 'female', patient_is_child: false, doctor_name: 'د. فاطمة أحمد', doctor_specialist: 'الأطفال' },
    { id: 5, patient_id: 4, doctor_id: 2, status: 'completed', priority: 'normal', reason: 'فحص دوري', scheduled_at: `${today}T08:00:00Z`, checked_in_at: `${today}T07:50:00Z`, created_at: `${today}T07:30:00Z`, updated_at: `${today}T08:45:00Z`, patient_name: 'نورهان أشرف محمود', patient_national_id: '30003031234570', patient_age: 25, patient_gender: 'female', patient_is_child: false, doctor_name: 'د. سارة علي حسن', doctor_specialist: 'الأشعة التشخيصية' },
    { id: 6, patient_id: 7, doctor_id: 3, status: 'checked_in', priority: 'emergency', reason: 'طوارئ - مجهول', scheduled_at: `${today}T10:30:00Z`, checked_in_at: `${today}T10:30:00Z`, created_at: `${today}T10:30:00Z`, updated_at: `${today}T10:30:00Z`, patient_name: 'مريض طوارئ', patient_national_id: '', patient_age: 0, patient_gender: 'male', patient_is_child: false, doctor_name: 'د. محمد حسن إبراهيم', doctor_specialist: 'الباطنة العامة' },
    { id: 7, patient_id: 8, doctor_id: 4, status: 'checked_in', priority: 'urgent', reason: 'حمى - طفل', scheduled_at: `${today}T11:00:00Z`, checked_in_at: `${today}T11:00:00Z`, created_at: `${today}T11:00:00Z`, updated_at: `${today}T11:00:00Z`, patient_name: 'يوسف أحمد', patient_national_id: '', patient_age: 5, patient_gender: 'male', patient_is_child: true, doctor_name: 'د. فاطمة أحمد', doctor_specialist: 'الأطفال' }
  ],
  audit_logs: [
    { id: 1, user_id: 1, user_name: 'أحمد محمد محمود', action: 'تسجيل مريض', target_type: 'patient', target_id: 7, details: 'تسجيل مريض طوارئ', created_at: `${today}T10:30:00Z` },
    { id: 2, user_id: 5, user_name: 'منى إبراهيم سعيد', action: 'حجز موعد', target_type: 'appointment', target_id: 1, details: 'حجز ياسر مع د. سارة', created_at: `${today}T08:30:00Z` },
    { id: 3, user_id: 5, user_name: 'منى إبراهيم سعيد', action: 'تسجيل وصول', target_type: 'appointment', target_id: 1, details: 'وصول ياسر', created_at: `${today}T08:45:00Z` }
  ]
}; }
export const loadDb = (): DbShape => { try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch {} const f = seed(); saveDb(f); return f; };
export const saveDb = (db: DbShape) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch {} };
export const addLog = (db: DbShape, auth: DbUser | null, action: string, targetType: string, targetId: number, details: string) => {
  const id = db.audit_logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
  db.audit_logs.unshift({ id, user_id: auth?.id || 0, user_name: auth?.name || 'System', action, target_type: targetType, target_id: targetId, details, created_at: new Date().toISOString() });
  if (db.audit_logs.length > 200) db.audit_logs.pop();
};
