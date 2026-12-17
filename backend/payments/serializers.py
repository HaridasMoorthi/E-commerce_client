from rest_framework import serializers
from .models import MerchantPaymentSettings, PaymentTransaction
from .security import mask_sensitive_digits, is_valid_upi_vpa, get_razorpay_credentials


class MerchantPaymentAdminSerializer(serializers.ModelSerializer):
    razorpay_configured = serializers.SerializerMethodField()

    class Meta:
        model = MerchantPaymentSettings
        fields = (
            'merchant_name',
            'upi_vpa',
            'settlement_bank_name',
            'settlement_account_mask',
            'enable_upi_qr',
            'enable_razorpay',
            'enable_cod',
            'require_manual_utr_review',
            'razorpay_configured',
            'updated_at',
        )
        read_only_fields = ('updated_at', 'razorpay_configured')

    def get_razorpay_configured(self, obj):
        key_id, key_secret = get_razorpay_credentials()
        return bool(key_id and key_secret)

    def validate_upi_vpa(self, value):
        cleaned = (value or '').strip()
        if not is_valid_upi_vpa(cleaned):
            raise serializers.ValidationError('Enter a valid UPI ID (example: merchant@okicici or name@ybl).')
        return cleaned

    def validate_settlement_account_mask(self, value):
        # Enforce masked representation even if owner types extra digits
        return mask_sensitive_digits(value)

    def validate_settlement_bank_name(self, value):
        return mask_sensitive_digits(value)


class PaymentTransactionAdminSerializer(serializers.ModelSerializer):
    order_code = serializers.SerializerMethodField()

    class Meta:
        model = PaymentTransaction
        fields = (
            'intent_id',
            'order_code',
            'customer_name',
            'customer_email',
            'customer_phone',
            'amount',
            'currency',
            'gateway_mode',
            'status',
            'upi_utr',
            'razorpay_order_id',
            'razorpay_payment_id',
            'verified_at',
            'settled_by_admin',
            'audit_note',
            'created_at',
            'expires_at',
        )

    def get_order_code(self, obj):
        return obj.order.order_id if obj.order else ''
