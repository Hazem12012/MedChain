package repository

import (
	"context"
	"strings"

	"gorm.io/gorm"

	"medchain/internal/models"
)

// UserRepository abstracts persistence operations for clinic staff accounts.
type UserRepository interface {
	Create(ctx context.Context, user *models.User) error
	GetByID(ctx context.Context, id uint) (*models.User, error)
	GetByEmail(ctx context.Context, email string) (*models.User, error)
	UpdateActiveStatus(ctx context.Context, id uint, isActive bool) (*models.User, error)
}

type gormUserRepository struct {
	db *gorm.DB
}

// NewUserRepository creates a GORM implementation of UserRepository.
func NewUserRepository(db *gorm.DB) UserRepository {
	return &gormUserRepository{db: db}
}

func (r *gormUserRepository) Create(ctx context.Context, user *models.User) error {
	user.Email = strings.ToLower(strings.TrimSpace(user.Email))
	return wrapDBError("create user", conn(ctx, r.db).Create(user).Error)
}

func (r *gormUserRepository) GetByID(ctx context.Context, id uint) (*models.User, error) {
	var u models.User
	if err := conn(ctx, r.db).First(&u, id).Error; err != nil {
		return nil, wrapDBError("get user by id", err)
	}
	return &u, nil
}

func (r *gormUserRepository) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	var u models.User
	norm := strings.ToLower(strings.TrimSpace(email))
	if err := conn(ctx, r.db).Where("email = ?", norm).First(&u).Error; err != nil {
		return nil, wrapDBError("get user by email", err)
	}
	return &u, nil
}

func (r *gormUserRepository) UpdateActiveStatus(ctx context.Context, id uint, isActive bool) (*models.User, error) {
	var u models.User
	db := conn(ctx, r.db)
	if err := db.First(&u, id).Error; err != nil {
		return nil, wrapDBError("find doctor", err)
	}
	if err := db.Model(&u).Update("is_active", isActive).Error; err != nil {
		return nil, wrapDBError("update doctor status", err)
	}
	u.IsActive = isActive
	return &u, nil
}
