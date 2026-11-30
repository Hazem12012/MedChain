export type UserType = 'admin' | 'doctor' | 'reception';
export type Gender = 'male' | 'female';
export type AccessRequestStatus = 'pending' | 'approved' | 'rejected';
export type AppointmentStatus = 'scheduled' | 'checked_in' | 'in_treatment' | 'completed' | 'cancelled' | 'no_show';
export type CasePriority = 'normal' | 'urgent' | 'emergency';
export type LogType = 'analysis' | 'scan' | 'report' | 'other';
export interface AccessPermissions { basic_info: boolean; fixed_data: boolean; emergencies: boolean; additional_info: boolean; allow_all_logs: boolean; allowed_log_ids: number[]; }
export interface User { id: number; name: string; employee_id: string; mobile: string; email: string; user_type: UserType; specialist_at: string; created_at: string; updated_at: string; }
export interface UserPayload { name: string; employee_id: string; password?: string; mobile: string; email: string; user_type: UserType; specialist_at?: string; }
export interface Patient { id: number; name: string; national_id: string; mobile: string; birth_date: string; age: number; gender: Gender; emergency_notes: string; is_emergency_case: boolean; is_child: boolean; created_at: string; updated_at: string; }
export interface PatientPayload { name: string; national_id: string; mobile: string; birth_date: string; age: number; gender: Gender; emergency_notes?: string; address?: string; mobile2?: string; blood_type?: string; allergies?: string; chronic_diseases?: string; notes?: string; is_emergency_case?: boolean; is_child?: boolean; }
export interface EmergencyContact { id: number; patient_id: number; name: string; mobile: string; relation: string; }
export interface AdditionalInfo { id: number; patient_id: number; address: string; mobile2: string; mobile3: string; }
export interface FixedData { id: number; patient_id: number; blood_type: string; allergies: string; chronic_diseases: string; notes: string; }
export interface PatientLog { id: number; patient_id: number; doctor_id: number; log_type: LogType; title: string; content: string; created_at: string; doctor_name?: string; }
export interface AccessRequest { id: number; doctor_id: number; patient_id: number; reason: string; status: AccessRequestStatus; admin_notes: string; created_at: string; updated_at: string; doctor_name?: string; patient_name?: string; patient_national_id?: string; granted_permissions?: AccessPermissions | null; }
export interface Appointment { id: number; patient_id: number; doctor_id: number; status: AppointmentStatus; reason: string; priority: CasePriority; scheduled_at?: string; checked_in_at?: string; session_started_at?: string; created_at: string; updated_at: string; patient_name?: string; patient_national_id?: string; patient_age?: number; patient_gender?: Gender; patient_is_child?: boolean; doctor_name?: string; doctor_specialist?: string; }
export interface Doctor { id: number; name: string; specialist_at: string; user_type: 'doctor'; }
export interface PatientFull extends Patient { emergencies: EmergencyContact[]; additionals: AdditionalInfo | null; fixed_data: FixedData | null; logs: PatientLog[]; logs_count: number; }
export interface DoctorPatientView { patient: PatientFull; permissions: AccessPermissions; appointment_id?: number; appointment_status?: AppointmentStatus; session_logs_count?: number; }
export interface ActivityLog { id: number; user_id?: number; user_name: string; action: string; target_type: string; target_id: number; details: string; created_at: string; }
export interface AuditLog { id: number; user_id: number; user_name: string; action: string; target_type: string; target_id: number; details: string; created_at: string; }
export interface AdminDashboardStats { users_count: number; doctors_count: number; reception_count: number; admins_count: number; patients_count: number; pending_requests: number; approved_requests: number; rejected_requests: number; recent_requests: AccessRequest[]; }
export interface DoctorDashboardStats { waiting_count: number; in_treatment_count: number; pending_requests: number; my_patients: number; completed_today: number; }
export interface ReceptionDashboardStats { today_scheduled: number; today_waiting: number; today_completed: number; total_patients: number; doctors_available: number; recent_activities: ActivityLog[]; }
export interface MedicalLogPayload { patient_id: number; log_type: LogType; title: string; content: string; }
export interface LoginResponse { token: string; user: User; }
