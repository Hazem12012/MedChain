import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/Login'; import NotFound from './pages/NotFound'; import Unauthorized from './pages/Unauthorized';
import AdminLayout from './components/AdminLayout'; import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement'; import AccessRequests from './pages/admin/AccessRequests';
import PatientsList from './pages/admin/PatientsList'; import AuditLogs from './pages/admin/AuditLogs';
import DoctorLayout from './components/DoctorLayout'; import DoctorDashboard from './pages/doctor/DoctorDashboard';
import WaitingPatients from './pages/doctor/WaitingPatients'; import MyPatients from './pages/doctor/MyPatients';
import PatientDetails from './pages/doctor/PatientDetails'; import MyRequests from './pages/doctor/MyRequests'; import AddLog from './pages/doctor/AddLog';
import ReceptionLayout from './components/ReceptionLayout'; import ReceptionDashboard from './pages/reception/ReceptionDashboard';
import RegisterPatient from './pages/reception/RegisterPatient'; import BookAppointment from './pages/reception/BookAppointment';
import TodaysSchedule from './pages/reception/TodaysSchedule'; import WaitingRoom from './pages/reception/WaitingRoom';
import PatientsSearch from './pages/reception/PatientsSearch'; import PatientView from './pages/reception/PatientView'; import ActivityLog from './pages/reception/ActivityLog';
export default function App() { return (<Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/unauthorized" element={<Unauthorized />} />
  <Route path="/admin" element={<AdminLayout />}>
    <Route index element={<AdminDashboard />} />
    <Route path="users" element={<UserManagement />} />
    <Route path="access-requests" element={<AccessRequests />} />
    <Route path="patients" element={<PatientsList />} />
    <Route path="audit-logs" element={<AuditLogs />} />
  </Route>
  <Route path="/doctor" element={<DoctorLayout />}>
    <Route index element={<DoctorDashboard />} />
    <Route path="waiting" element={<WaitingPatients />} />
    <Route path="patients" element={<MyPatients />} />
    <Route path="patients/:id" element={<PatientDetails />} />
    <Route path="requests" element={<MyRequests />} />
    <Route path="add-log" element={<AddLog />} />
  </Route>
  <Route path="/reception" element={<ReceptionLayout />}>
    <Route index element={<ReceptionDashboard />} />
    <Route path="register" element={<RegisterPatient />} />
    <Route path="book" element={<BookAppointment />} />
    <Route path="schedule" element={<TodaysSchedule />} />
    <Route path="waiting" element={<WaitingRoom />} />
    <Route path="patients" element={<PatientsSearch />} />
    <Route path="patients/:id" element={<PatientView />} />
    <Route path="activity" element={<ActivityLog />} />
  </Route>
  <Route path="/" element={<Navigate to="/login" replace />} />
  <Route path="*" element={<NotFound />} />
</Routes>); }
