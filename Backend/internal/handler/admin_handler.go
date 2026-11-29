package handler

import (
	"github.com/gin-gonic/gin"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/services"
)

// AdminHandler handles super-admin (/api/v1/admin/*) endpoints.
type AdminHandler struct {
	admin *services.AdminService
}

// NewAdminHandler constructs an AdminHandler.
func NewAdminHandler(admin *services.AdminService) *AdminHandler {
	return &AdminHandler{admin: admin}
}

// CreateDoctor handles POST /api/v1/admin/doctors.
func (h *AdminHandler) CreateDoctor(c *gin.Context) {
	var req dto.CreateDoctorRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.CreateDoctor(c.Request.Context(), helper.ActorFrom(c), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "doctor created successfully", res)
}

// CreateReceptionist handles POST /api/v1/admin/receptionists.
func (h *AdminHandler) CreateReceptionist(c *gin.Context) {
	var req dto.CreateReceptionistRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.CreateReceptionist(c.Request.Context(), helper.ActorFrom(c), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "receptionist created successfully", res)
}

// UpdateDoctorStatus handles PATCH /api/v1/admin/doctors/:id/status.
func (h *AdminHandler) UpdateDoctorStatus(c *gin.Context) {
	doctorID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.UpdateDoctorStatusRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.SetDoctorStatus(c.Request.Context(), helper.ActorFrom(c), doctorID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "doctor status updated", res)
}

// ListRequests handles GET /api/v1/admin/requests.
func (h *AdminHandler) ListRequests(c *gin.Context) {
	status := c.Query("status")
	pagination := helper.PaginationFrom(c)
	res, err := h.admin.ListRequests(c.Request.Context(), helper.ActorFrom(c), status, pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "access requests retrieved", res)
}

// DecideRequest handles PATCH /api/v1/admin/requests/:id.
func (h *AdminHandler) DecideRequest(c *gin.Context) {
	requestID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.DecideAccessRequestDTO
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.DecideRequest(c.Request.Context(), helper.ActorFrom(c), requestID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "access request updated", res)
}

// ListPatients handles GET /api/v1/admin/patients.
func (h *AdminHandler) ListPatients(c *gin.Context) {
	search := helper.SearchQuery(c)
	pagination := helper.PaginationFrom(c)
	res, err := h.admin.ListPatients(c.Request.Context(), helper.ActorFrom(c), search, pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "patients retrieved", res)
}

// CreatePatient handles POST /api/v1/admin/patients.
func (h *AdminHandler) CreatePatient(c *gin.Context) {
	var req dto.CreatePatientRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.CreatePatient(c.Request.Context(), helper.ActorFrom(c), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "patient created successfully", res)
}

// AssignDoctor handles POST /api/v1/admin/patients/:id/assign.
func (h *AdminHandler) AssignDoctor(c *gin.Context) {
	patientID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.AssignDoctorRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.AssignDoctor(c.Request.Context(), helper.ActorFrom(c), patientID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "doctor assigned to patient", res)
}
