package model

import (
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/setting/operation_setting"
	"github.com/stretchr/testify/require"
)

func TestPaidTopUpReferralCommission(t *testing.T) {
	require.NoError(t, DB.Exec("DELETE FROM referral_commissions").Error)
	require.NoError(t, DB.Exec("DELETE FROM top_ups").Error)
	require.NoError(t, DB.Exec("DELETE FROM users").Error)
	t.Cleanup(func() {
		DB.Exec("DELETE FROM referral_commissions")
		DB.Exec("DELETE FROM top_ups")
		DB.Exec("DELETE FROM users")
	})
	setting := operation_setting.GetPaymentSetting()
	old := *setting
	setting.ReferralRechargePercent = 12.5
	setting.ComplianceConfirmed = true
	setting.ComplianceTermsVersion = operation_setting.CurrentComplianceTermsVersion
	t.Cleanup(func() { *setting = old })

	inviter := User{Username: "referrer", AffCode: "referrer", Status: common.UserStatusEnabled}
	require.NoError(t, DB.Create(&inviter).Error)
	invitee := User{Username: "invitee", AffCode: "invitee", InviterId: inviter.Id, Status: common.UserStatusEnabled}
	require.NoError(t, DB.Create(&invitee).Error)
	order := TopUp{UserId: invitee.Id, Amount: 2, Money: 2, TradeNo: "referral-test", PaymentProvider: PaymentProviderEpay, Status: common.TopUpStatusPending}
	require.NoError(t, DB.Create(&order).Error)
	done, err := RechargeEpay(order.TradeNo, "", "")
	require.NoError(t, err)
	require.False(t, done)
	done, err = RechargeEpay(order.TradeNo, "", "")
	require.NoError(t, err)
	require.True(t, done)

	var stored User
	require.NoError(t, DB.First(&stored, inviter.Id).Error)
	expected := int(common.QuotaPerUnit * 2 * 0.125)
	require.Equal(t, expected, stored.AffQuota)
	require.Equal(t, expected, stored.AffHistoryQuota)
	var records []ReferralCommission
	require.NoError(t, DB.Find(&records).Error)
	require.Len(t, records, 1)
	require.Equal(t, order.Id, records[0].TopUpId)
	require.Equal(t, invitee.Id, records[0].InviteeId)
	require.Equal(t, expected, records[0].RewardQuota)

	require.NoError(t, stored.TransferAffQuotaToQuota(expected))
	require.NoError(t, DB.First(&stored, inviter.Id).Error)
	require.Zero(t, stored.AffQuota)
	require.Equal(t, expected, stored.Quota)
	require.Equal(t, expected, stored.AffHistoryQuota)

	// Disabling the rate leaves the next paid order without a commission.
	setting.ReferralRechargePercent = 0
	next := TopUp{UserId: invitee.Id, Amount: 1, Money: 1, TradeNo: "referral-disabled", PaymentProvider: PaymentProviderEpay, Status: common.TopUpStatusPending}
	require.NoError(t, DB.Create(&next).Error)
	_, err = RechargeEpay(next.TradeNo, "", "")
	require.NoError(t, err)
	var count int64
	require.NoError(t, DB.Model(&ReferralCommission{}).Count(&count).Error)
	require.EqualValues(t, 1, count)

	// A ledger write failure must roll back both the credit and order status.
	setting.ReferralRechargePercent = 10
	broken := TopUp{UserId: invitee.Id, Amount: 1, Money: 1, TradeNo: "referral-rollback", PaymentProvider: PaymentProviderEpay, Status: common.TopUpStatusPending}
	require.NoError(t, DB.Create(&broken).Error)
	duplicate := ReferralCommission{TopUpId: broken.Id, InviterId: inviter.Id, InviteeId: invitee.Id}
	require.NoError(t, DB.Create(&duplicate).Error)
	var before User
	require.NoError(t, DB.First(&before, invitee.Id).Error)
	_, err = RechargeEpay(broken.TradeNo, "", "")
	require.Error(t, err)
	var after User
	require.NoError(t, DB.First(&after, invitee.Id).Error)
	require.Equal(t, before.Quota, after.Quota)
	require.NoError(t, DB.First(&broken, broken.Id).Error)
	require.Equal(t, common.TopUpStatusPending, broken.Status)

}
