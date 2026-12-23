package model

import (
	"errors"
	"math"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/setting/operation_setting"
	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

// ReferralCommission records the rate and credited quota at settlement time.
// A top-up can generate at most one commission.
type ReferralCommission struct {
	Id          int     `json:"id"`
	TopUpId     int     `json:"topup_id" gorm:"uniqueIndex;not null"`
	InviterId   int     `json:"inviter_id" gorm:"index;not null"`
	InviteeId   int     `json:"invitee_id" gorm:"not null"`
	BaseQuota   int     `json:"base_quota" gorm:"type:bigint;not null"`
	Percent     float64 `json:"percent" gorm:"not null"`
	RewardQuota int     `json:"reward_quota" gorm:"type:bigint;not null"`
	CreateTime  int64   `json:"create_time" gorm:"index"`
}

func referralCommissionQuota(base int, percent float64) (int, error) {
	if base <= 0 || percent <= 0 || percent > 100 || math.IsNaN(percent) || math.IsInf(percent, 0) {
		return 0, nil
	}
	return common.WalletQuotaFromDecimalStrict(decimal.NewFromInt(int64(base)).Mul(decimal.NewFromFloat(percent)).Div(decimal.NewFromInt(100)))
}

// Called only for a verified, newly completed paid order inside its transaction.
// Redemptions and balance purchases do not generate a second commission.
func creditPaidTopUp(tx *gorm.DB, topup *TopUp, quota int, updates map[string]any) error {
	if err := creditTopUpQuota(tx, topup.UserId, quota, updates); err != nil {
		return err
	}
	common.OptionMapRWMutex.RLock()
	percent := operation_setting.GetPaymentSetting().ReferralRechargePercent
	confirmed := operation_setting.IsPaymentComplianceConfirmed()
	common.OptionMapRWMutex.RUnlock()
	if !confirmed || percent <= 0 || percent > 100 {
		return nil
	}

	var invitee User
	if err := tx.Select("id", "inviter_id").First(&invitee, topup.UserId).Error; err != nil {
		return err
	}
	if invitee.InviterId <= 0 || invitee.InviterId == invitee.Id {
		return nil
	}
	reward, err := referralCommissionQuota(quota, percent)
	if err != nil {
		return err
	}
	if reward <= 0 {
		return nil
	}

	// Ignore deleted or missing inviters. Updating the counters atomically
	// also serializes concurrent commissions for the same inviter.
	result := tx.Model(&User{}).
		Where("id = ? AND aff_quota <= ? AND aff_history <= ?", invitee.InviterId, common.MaxWalletQuota-reward, common.MaxWalletQuota-reward).
		Updates(map[string]any{
			"aff_quota":   gorm.Expr("aff_quota + ?", reward),
			"aff_history": gorm.Expr("aff_history + ?", reward),
		})
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		var count int64
		if err := tx.Model(&User{}).Where("id = ?", invitee.InviterId).Count(&count).Error; err != nil {
			return err
		}
		if count == 0 {
			return nil
		}
		return errors.New("referral reward quota limit exceeded")
	}
	return tx.Create(&ReferralCommission{
		TopUpId: topup.Id, InviterId: invitee.InviterId, InviteeId: invitee.Id,
		BaseQuota: quota, Percent: percent, RewardQuota: reward, CreateTime: common.GetTimestamp(),
	}).Error
}

func GetReferralCommissions(userId int, page *common.PageInfo) ([]ReferralCommission, int64, error) {
	var rows []ReferralCommission
	var total int64
	query := DB.Model(&ReferralCommission{}).Where("inviter_id = ?", userId)
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	err := query.Order("id desc").Limit(page.GetPageSize()).Offset(page.GetStartIdx()).Find(&rows).Error
	return rows, total, err
}
