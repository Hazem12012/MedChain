package services_test

import (
	"context"
	"net/http"
	"strings"
	"testing"
	"time"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/models"
	"medchain/internal/services"
	"medchain/internal/utils"
)

// --- In-memory Mock Repositories ---

type mockTxManager struct{}

func (mockTxManager) WithinTransaction(ctx context.Context, fn func(ctx context.Context) error) error {
	return fn(ctx)
}

type mockUserRepo struct {
	seq   uint
	byID  map[uint]*models.User
}

func newMockUserRepo() *mockUserRepo {
	return &mockUserRepo{byID: make(map[uint]*models.User)}
}

func (m *mockUserRepo) seed(u models.User) *models.User {
	if u.ID == 0 {
		m.seq++
		u.ID = m.seq
	} else if u.ID > m.seq {
		m.seq = u.ID
	}
	u.Email = strings.ToLower(u.Email)
	cp := u
	m.byID[u.ID] = &cp
	return &cp
}

func (m *mockUserRepo) Create(_ context.Context, user *models.User) error {
	email := strings.ToLower(user.Email)
	for _, existing := range m.byID {
		if existing.Email == email {
			return utils.ErrDuplicate
		}
	}
	m.seq++
	user.ID = m.seq
	user.Email = email
	cp := *user
	m.byID[user.ID] = &cp
	return nil
}

func (m *mockUserRepo) GetByID(_ context.Context, id uint) (*models.User, error) {
	u, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	cp := *u
	return &cp, nil
}

func (m *mockUserRepo) GetByEmail(_ context.Context, email string) (*models.User, error) {
	norm := strings.ToLower(strings.TrimSpace(email))
	for _, u := range m.byID {
		if u.Email == norm {
			cp := *u
			return &cp, nil
		}
	}
	return nil, utils.ErrNotFound
}

func (m *mockUserRepo) UpdateActiveStatus(_ context.Context, id uint, isActive bool) (*models.User, error) {
	u, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	u.IsActive = isActive
	cp := *u
	return &cp, nil
}

type mockPatientRepo struct {
	seq         uint
	byID        map[uint]*models.Patient
	assignments map[[2]uint]bool
}

func newMockPatientRepo() *mockPatientRepo {
	return &mockPatientRepo{
		byID:        make(map[uint]*models.Patient),
		assignments: make(map[[2]uint]bool),
	}
}

func (m *mockPatientRepo) Create(_ context.Context, p *models.Patient) error {
	for _, existing := range m.byID {
		if existing.NationalID == p.NationalID {
			return utils.ErrDuplicate
		}
	}
	m.seq++
	p.ID = m.seq
	cp := *p
	m.byID[p.ID] = &cp
	return nil
}

func (m *mockPatientRepo) GetByID(_ context.Context, id uint) (*models.Patient, error) {
	p, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	cp := *p
	return &cp, nil
}

func (m *mockPatientRepo) UpdateOnboarding(_ context.Context, id uint, bloodType, allergies, chronic string) (*models.Patient, error) {
	p, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	p.BloodType = bloodType
	p.Allergies = allergies
	p.ChronicConditions = chronic
	p.OnboardingCompleted = true
	cp := *p
	return &cp, nil
}

func (m *mockPatientRepo) ListAll(_ context.Context, search string, p utils.Pagination) (utils.Page[models.Patient], error) {
	var out []models.Patient
	q := strings.ToLower(search)
	for _, pat := range m.byID {
		if q == "" || strings.Contains(strings.ToLower(pat.Name), q) || strings.Contains(strings.ToLower(pat.NationalID), q) {
			out = append(out, *pat)
		}
	}
	return utils.NewPage(out, p, int64(len(out))), nil
}

func (m *mockPatientRepo) ListByCreator(_ context.Context, creatorID uint, p utils.Pagination) (utils.Page[models.Patient], error) {
	var out []models.Patient
	for _, pat := range m.byID {
		if pat.CreatedByID == creatorID {
			out = append(out, *pat)
		}
	}
	return utils.NewPage(out, p, int64(len(out))), nil
}

func (m *mockPatientRepo) ListByDoctor(_ context.Context, doctorID uint, p utils.Pagination) (utils.Page[models.Patient], error) {
	var out []models.Patient
	for _, pat := range m.byID {
		if (pat.CurrentDoctorID != nil && *pat.CurrentDoctorID == doctorID) || m.assignments[[2]uint{pat.ID, doctorID}] {
			out = append(out, *pat)
		}
	}
	return utils.NewPage(out, p, int64(len(out))), nil
}

func (m *mockPatientRepo) AssignDoctor(_ context.Context, patientID, doctorID, _ uint) error {
	pat, ok := m.byID[patientID]
	if !ok {
		return utils.ErrNotFound
	}
	docID := doctorID
	pat.CurrentDoctorID = &docID
	m.assignments[[2]uint{patientID, doctorID}] = true
	return nil
}

func (m *mockPatientRepo) IsAssignedToDoctor(_ context.Context, patientID, doctorID uint) (bool, error) {
	pat, ok := m.byID[patientID]
	if !ok {
		return false, nil
	}
	if pat.CurrentDoctorID != nil && *pat.CurrentDoctorID == doctorID {
		return true, nil
	}
	return m.assignments[[2]uint{patientID, doctorID}], nil
}

type mockSessionRepo struct {
	seq  uint
	byID map[uint]*models.Session
}

func newMockSessionRepo() *mockSessionRepo {
	return &mockSessionRepo{byID: make(map[uint]*models.Session)}
}

func (m *mockSessionRepo) Create(_ context.Context, s *models.Session) error {
	m.seq++
	s.ID = m.seq
	cp := *s
	m.byID[s.ID] = &cp
	return nil
}

func (m *mockSessionRepo) GetByID(_ context.Context, id uint) (*models.Session, error) {
	s, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	cp := *s
	return &cp, nil
}

func (m *mockSessionRepo) ListByPatient(_ context.Context, patientID uint, p utils.Pagination) (utils.Page[models.Session], error) {
	var out []models.Session
	for _, s := range m.byID {
		if s.PatientID == patientID {
			out = append(out, *s)
		}
	}
	return utils.NewPage(out, p, int64(len(out))), nil
}

func (m *mockSessionRepo) UpdateNotes(_ context.Context, id uint, notes string) (*models.Session, error) {
	s, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	s.Notes = notes
	cp := *s
	return &cp, nil
}

type mockAccessRequestRepo struct {
	seq  uint
	byID map[uint]*models.AccessRequest
}

func newMockAccessRequestRepo() *mockAccessRequestRepo {
	return &mockAccessRequestRepo{byID: make(map[uint]*models.AccessRequest)}
}

func (m *mockAccessRequestRepo) Create(_ context.Context, r *models.AccessRequest) error {
	m.seq++
	r.ID = m.seq
	cp := *r
	m.byID[r.ID] = &cp
	return nil
}

func (m *mockAccessRequestRepo) GetByID(_ context.Context, id uint) (*models.AccessRequest, error) {
	r, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	cp := *r
	return &cp, nil
}

func (m *mockAccessRequestRepo) HasPending(_ context.Context, patientID, doctorID uint) (bool, error) {
	for _, r := range m.byID {
		if r.PatientID == patientID && r.DoctorID == doctorID && r.Status == utils.RequestStatusPending {
			return true, nil
		}
	}
	return false, nil
}

func (m *mockAccessRequestRepo) List(_ context.Context, status string, p utils.Pagination) (utils.Page[models.AccessRequest], error) {
	var out []models.AccessRequest
	for _, r := range m.byID {
		if status == "" || r.Status == status {
			out = append(out, *r)
		}
	}
	return utils.NewPage(out, p, int64(len(out))), nil
}

func (m *mockAccessRequestRepo) UpdateDecision(_ context.Context, id uint, status string, decidedByID uint, decidedAt time.Time) (*models.AccessRequest, error) {
	r, ok := m.byID[id]
	if !ok {
		return nil, utils.ErrNotFound
	}
	if r.Status != utils.RequestStatusPending {
		return nil, utils.ErrStateConflict
	}
	r.Status = status
	r.DecidedByID = &decidedByID
	r.DecidedAt = &decidedAt
	cp := *r
	return &cp, nil
}

// --- Test Suite Helpers ---

type testFixture struct {
	users      *mockUserRepo
	patients   *mockPatientRepo
	sessions   *mockSessionRepo
	requests   *mockAccessRequestRepo
	authSvc    *services.AuthService
	adminSvc   *services.AdminService
	patientSvc *services.PatientService
	sessionSvc *services.SessionService
	reqSvc     *services.AccessRequestService

	adminActor  utils.Actor
	doc1Actor   utils.Actor // active doctor
	doc2Actor   utils.Actor // active doctor (unassigned)
	recep1Actor utils.Actor
	recep2Actor utils.Actor
}

func setupFixture(t *testing.T) *testFixture {
	t.Helper()
	users := newMockUserRepo()
	patients := newMockPatientRepo()
	sessions := newMockSessionRepo()
	requests := newMockAccessRequestRepo()

	pwHash, err := helper.HashPassword("Secret@123")
	if err != nil {
		t.Fatalf("hash password: %v", err)
	}

	admin := users.seed(models.User{Name: "Chief Admin", Email: "admin@clinic.test", PasswordHash: pwHash, Role: utils.RoleAdminDoctor, IsActive: true})
	doc1 := users.seed(models.User{Name: "Dr. Alice", Email: "alice@clinic.test", PasswordHash: pwHash, Role: utils.RoleDoctor, Specialty: "Cardiology", IsActive: true})
	doc2 := users.seed(models.User{Name: "Dr. Bob", Email: "bob@clinic.test", PasswordHash: pwHash, Role: utils.RoleDoctor, Specialty: "Neurology", IsActive: true})
	rec1 := users.seed(models.User{Name: "Rec One", Email: "rec1@clinic.test", PasswordHash: pwHash, Role: utils.RoleReceptionist, IsActive: true})
	rec2 := users.seed(models.User{Name: "Rec Two", Email: "rec2@clinic.test", PasswordHash: pwHash, Role: utils.RoleReceptionist, IsActive: true})

	tokens := helper.NewTokenManager("super-secret-test-jwt-key-12345", 15*time.Minute)

	return &testFixture{
		users:       users,
		patients:    patients,
		sessions:    sessions,
		requests:    requests,
		authSvc:     services.NewAuthService(users, tokens),
		adminSvc:    services.NewAdminService(users, patients, requests, mockTxManager{}),
		patientSvc:  services.NewPatientService(users, patients),
		sessionSvc:  services.NewSessionService(users, patients, sessions),
		reqSvc:      services.NewAccessRequestService(users, patients, requests),
		adminActor:  utils.Actor{ID: admin.ID, Role: admin.Role},
		doc1Actor:   utils.Actor{ID: doc1.ID, Role: doc1.Role},
		doc2Actor:   utils.Actor{ID: doc2.ID, Role: doc2.Role},
		recep1Actor: utils.Actor{ID: rec1.ID, Role: rec1.Role},
		recep2Actor: utils.Actor{ID: rec2.ID, Role: rec2.Role},
	}
}

func assertStatus(t *testing.T, err error, wantCode int) {
	t.Helper()
	if err == nil {
		t.Fatalf("expected HTTP %d error, got nil", wantCode)
	}
	ae, ok := utils.AsAppError(err)
	if !ok {
		t.Fatalf("expected *utils.AppError, got %T (%v)", err, err)
	}
	if ae.Code != wantCode {
		t.Fatalf("expected HTTP %d, got %d (%s)", wantCode, ae.Code, ae.Message)
	}
}

// --- Tests ---

func TestAuthAndInactiveDoctorRules(t *testing.T) {
	f := setupFixture(t)
	ctx := context.Background()

	// Active doctor logs in successfully
	loginRes, err := f.authSvc.Login(ctx, dto.LoginRequest{Email: "alice@clinic.test", Password: "Secret@123"})
	if err != nil {
		t.Fatalf("expected login success, got %v", err)
	}
	if loginRes.AccessToken == "" || loginRes.User.Role != utils.RoleDoctor {
		t.Fatalf("unexpected login response: %+v", loginRes)
	}

	// Wrong password -> 401
	_, err = f.authSvc.Login(ctx, dto.LoginRequest{Email: "alice@clinic.test", Password: "wrongpassword"})
	assertStatus(t, err, http.StatusUnauthorized)

	// Admin deactivates Dr. Alice -> login and actions become 403 Forbidden
	inactive := false
	if _, err := f.adminSvc.SetDoctorStatus(ctx, f.adminActor, f.doc1Actor.ID, dto.UpdateDoctorStatusRequest{IsActive: &inactive}); err != nil {
		t.Fatalf("set doctor inactive failed: %v", err)
	}

	_, err = f.authSvc.Login(ctx, dto.LoginRequest{Email: "alice@clinic.test", Password: "Secret@123"})
	assertStatus(t, err, http.StatusForbidden)

	_, err = f.patientSvc.ListDoctorPatients(ctx, f.doc1Actor, utils.NewPagination(1, 10))
	assertStatus(t, err, http.StatusForbidden)
}

func TestReceptionistIsolationAndMedicalRestriction(t *testing.T) {
	f := setupFixture(t)
	ctx := context.Background()

	// Receptionist 1 creates Patient A; Receptionist 2 creates Patient B
	patA, err := f.patientSvc.CreateForm1(ctx, f.recep1Actor, dto.CreatePatientRequest{
		Name: "Patient A", NationalID: "NAT-1001", BirthDate: "1990-05-12", Phone1: "+20100000001",
	})
	if err != nil {
		t.Fatalf("recep1 create patient: %v", err)
	}
	_, err = f.patientSvc.CreateForm1(ctx, f.recep2Actor, dto.CreatePatientRequest{
		Name: "Patient B", NationalID: "NAT-1002", BirthDate: "1985-08-20", Phone1: "+20100000002",
	})
	if err != nil {
		t.Fatalf("recep2 create patient: %v", err)
	}

	// Receptionist 1 sees ONLY Patient A
	mine, err := f.patientSvc.ListMyPatients(ctx, f.recep1Actor, utils.NewPagination(1, 10))
	if err != nil {
		t.Fatalf("list my patients: %v", err)
	}
	if len(mine.Items) != 1 || mine.Items[0].ID != patA.ID {
		t.Fatalf("expected only Patient A for recep1, got %+v", mine.Items)
	}

	// Receptionist is forbidden from Form_2 onboarding, medical view, and sessions (403)
	_, err = f.patientSvc.CompleteOnboarding(ctx, f.recep1Actor, patA.ID, dto.OnboardingRequest{BloodType: "O+"})
	assertStatus(t, err, http.StatusForbidden)

	_, err = f.patientSvc.GetPatientForDoctor(ctx, f.recep1Actor, patA.ID)
	assertStatus(t, err, http.StatusForbidden)

	_, err = f.sessionSvc.CreateSession(ctx, f.recep1Actor, patA.ID, dto.CreateSessionRequest{
		SessionType: "Checkup", Status: utils.SessionStatusLow, Date: "2026-11-27",
	})
	assertStatus(t, err, http.StatusForbidden)

	// Doctor cannot create Form_1 patient -> 403
	_, err = f.patientSvc.CreateForm1(ctx, f.doc1Actor, dto.CreatePatientRequest{
		Name: "Patient C", NationalID: "NAT-1003", BirthDate: "1992-01-01", Phone1: "+20100000003",
	})
	assertStatus(t, err, http.StatusForbidden)
}

func TestDoctorAssignmentOnboardingAndSessionsAuthorization(t *testing.T) {
	f := setupFixture(t)
	ctx := context.Background()

	// Unauthenticated actor -> 401
	_, err := f.patientSvc.ListDoctorPatients(ctx, utils.Actor{}, utils.NewPagination(1, 10))
	assertStatus(t, err, http.StatusUnauthorized)

	// Form_2 before Form_1 exists -> 404 even for admin_doctor
	_, err = f.patientSvc.CompleteOnboarding(ctx, f.adminActor, 999, dto.OnboardingRequest{BloodType: "A+"})
	assertStatus(t, err, http.StatusNotFound)

	// Receptionist creates Form_1 patient
	pat, err := f.patientSvc.CreateForm1(ctx, f.recep1Actor, dto.CreatePatientRequest{
		Name: "John Doe", NationalID: "NAT-2001", BirthDate: "1988-03-15", Phone1: "+20111222333",
	})
	if err != nil {
		t.Fatalf("create Form_1 failed: %v", err)
	}

	// Unassigned Dr. Alice requests patient -> 404 Not Found
	_, err = f.patientSvc.GetPatientForDoctor(ctx, f.doc1Actor, pat.ID)
	assertStatus(t, err, http.StatusNotFound)

	_, err = f.patientSvc.CompleteOnboarding(ctx, f.doc1Actor, pat.ID, dto.OnboardingRequest{BloodType: "A+"})
	assertStatus(t, err, http.StatusNotFound)

	_, err = f.sessionSvc.CreateSession(ctx, f.doc1Actor, pat.ID, dto.CreateSessionRequest{
		SessionType: "Initial", Status: utils.SessionStatusMd, Date: "2026-11-27",
	})
	assertStatus(t, err, http.StatusNotFound)

	// Admin assigns Dr. Alice to patient
	if _, err := f.adminSvc.AssignDoctor(ctx, f.adminActor, pat.ID, dto.AssignDoctorRequest{DoctorID: f.doc1Actor.ID}); err != nil {
		t.Fatalf("assign doctor failed: %v", err)
	}

	// Assigned Dr. Alice completes Form_2 onboarding
	onboarded, err := f.patientSvc.CompleteOnboarding(ctx, f.doc1Actor, pat.ID, dto.OnboardingRequest{
		BloodType:         "A+",
		Allergies:         "Penicillin",
		ChronicConditions: "Hypertension",
	})
	if err != nil {
		t.Fatalf("onboarding failed: %v", err)
	}
	if !onboarded.OnboardingCompleted || onboarded.BloodType != "A+" {
		t.Fatalf("expected onboarding_completed=true and BloodType=A+, got %+v", onboarded)
	}

	// Assigned Dr. Alice creates session and edits notes
	sess, err := f.sessionSvc.CreateSession(ctx, f.doc1Actor, pat.ID, dto.CreateSessionRequest{
		SessionType:             "Cardiology Consult",
		Status:                  utils.SessionStatusHi,
		Notes:                   "BP elevated",
		Medicine:                "Amlodipine 5mg",
		Date:                    "2026-11-27",
		EstimatedTimeToMedicine: "30m",
	})
	if err != nil {
		t.Fatalf("create session failed: %v", err)
	}

	// Unassigned Dr. Bob cannot view patient's sessions or edit session notes -> 404
	_, err = f.sessionSvc.ListPatientSessions(ctx, f.doc2Actor, pat.ID, utils.NewPagination(1, 10))
	assertStatus(t, err, http.StatusNotFound)

	_, err = f.sessionSvc.UpdateNotes(ctx, f.doc2Actor, sess.ID, dto.UpdateSessionNotesRequest{Notes: "Tampered"})
	assertStatus(t, err, http.StatusNotFound)

	// Assigned Dr. Alice updates notes
	updatedSess, err := f.sessionSvc.UpdateNotes(ctx, f.doc1Actor, sess.ID, dto.UpdateSessionNotesRequest{Notes: "BP stabilized"})
	if err != nil || updatedSess.Notes != "BP stabilized" {
		t.Fatalf("expected updated notes, got err=%v sess=%+v", err, updatedSess)
	}

	// Admin Doctor has full access to all patients and sessions
	allPats, err := f.adminSvc.ListPatients(ctx, f.adminActor, "John", utils.NewPagination(1, 10))
	if err != nil || len(allPats.Items) != 1 {
		t.Fatalf("admin list patients failed: err=%v count=%d", err, len(allPats.Items))
	}
	adminSessions, err := f.sessionSvc.ListPatientSessions(ctx, f.adminActor, pat.ID, utils.NewPagination(1, 10))
	if err != nil || len(adminSessions.Items) != 1 {
		t.Fatalf("admin list sessions failed: err=%v count=%d", err, len(adminSessions.Items))
	}
}

func TestOpenAccessRequestApprovalFlow(t *testing.T) {
	f := setupFixture(t)
	ctx := context.Background()

	// Non-admin cannot access admin endpoints -> 403
	_, err := f.adminSvc.ListRequests(ctx, f.doc1Actor, "", utils.NewPagination(1, 10))
	assertStatus(t, err, http.StatusForbidden)

	pat, err := f.adminSvc.CreatePatient(ctx, f.adminActor, dto.CreatePatientRequest{
		Name: "Sara Connor", NationalID: "NAT-3001", BirthDate: "1995-07-04", Phone1: "+20155555555",
	})
	if err != nil {
		t.Fatalf("admin create patient: %v", err)
	}

	// Dr. Bob creates open access request #1 -> Admin rejects ("No")
	req1, err := f.reqSvc.CreateAccessRequest(ctx, f.doc2Actor, pat.ID, dto.CreateAccessRequestDTO{Reason: "Need neuro consult"})
	if err != nil {
		t.Fatalf("create access request: %v", err)
	}
	// Duplicate pending request -> 409 Conflict
	_, err = f.reqSvc.CreateAccessRequest(ctx, f.doc2Actor, pat.ID, dto.CreateAccessRequestDTO{Reason: "Duplicate"})
	assertStatus(t, err, http.StatusConflict)

	decidedNo, err := f.adminSvc.DecideRequest(ctx, f.adminActor, req1.ID, dto.DecideAccessRequestDTO{Approve: "No"})
	if err != nil || decidedNo.Status != utils.RequestStatusRejected {
		t.Fatalf("expected rejected status, got err=%v res=%+v", err, decidedNo)
	}
	// Dr. Bob still cannot access patient (404)
	_, err = f.patientSvc.GetPatientForDoctor(ctx, f.doc2Actor, pat.ID)
	assertStatus(t, err, http.StatusNotFound)

	// Dr. Bob submits new request #2 -> Admin approves ("Yes") -> Dr. Bob gains access
	req2, err := f.reqSvc.CreateAccessRequest(ctx, f.doc2Actor, pat.ID, dto.CreateAccessRequestDTO{Reason: "Follow-up referral"})
	if err != nil {
		t.Fatalf("create second access request: %v", err)
	}
	decidedYes, err := f.adminSvc.DecideRequest(ctx, f.adminActor, req2.ID, dto.DecideAccessRequestDTO{Approve: "Yes"})
	if err != nil || decidedYes.Status != utils.RequestStatusApproved {
		t.Fatalf("expected approved status, got err=%v res=%+v", err, decidedYes)
	}

	got, err := f.patientSvc.GetPatientForDoctor(ctx, f.doc2Actor, pat.ID)
	if err != nil || got.ID != pat.ID {
		t.Fatalf("expected Dr. Bob to access assigned patient after approval, got err=%v", err)
	}
}
