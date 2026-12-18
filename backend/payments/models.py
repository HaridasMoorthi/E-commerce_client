import os
import secrets
from django.db import models
from django.utils import timezone
from accounts.models import User
from orders.models import Order


class MerchantPaymentSettings(models.Model):
    """
    Singleton merchant payout & gateway configuration managed strictly by Admins.
    Stores ONLY merchant VPA / display labels / masked hint — never raw bank passwords,
    full account numbers, or API secrets (secrets belong strictly in environment vars).
    """
    key = models.CharField(max_length=32, unique=True, default='primary')
    merchant_name = models.CharField(max_length=120, default='Old Money Atelier')
    upi_vpa = models.CharField(
        max_length=150,
        default=os.environ.get('MERCHANT_UPI_VPA', 'oldmoneyatelier@okicici'),
    )
    settlement_bank_name = models.CharField(max_length=120, default='Personal Settlement Bank Account (UPI)')
    settlement_account_mask = models.CharField(max_length=40, blank=True, default='•••• 4821')
    enable_upi_qr = models.BooleanField(default=True)
    enable_razorpay = models.BooleanField(default=True)
    enable_cod = models.BooleanField(default=True)
    require_manual_utr_review = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(key='primary')
        return obj

    def __str__(self):
        return f"{self.merchant_name} ({self.upi_vpa})"


def default_intent_id() -> str:
    return f"PAY-{secrets.token_hex(6).upper()}"


def default_nonce() -> str:
    return secrets.token_hex(16)


def default_expiry():
    return timezone.now() + timezone.timedelta(minutes=20)


class PaymentTransaction(models.Model):
    GATEWAY_CHOICES = (
        ('UPI_QR', 'Direct UPI QR & Bank'),
        ('RAZORPAY', 'Razorpay Secure Gateway'),
        ('COD', 'Cash on Delivery'),
    )
    STATUS_CHOICES = (
        ('CREATED', 'Intent Created'),
        ('PENDING_VERIFICATION', 'UPI UTR Verification Pending'),
        ('VERIFIED_PAID', 'Verified & Paid'),
        ('COD_DUE', 'Cash on Delivery Authorized'),
        ('FAILED', 'Verification Failed'),
        ('EXPIRED', 'Intent Expired'),
    )

    intent_id = models.CharField(max_length=64, unique=True, default=default_intent_id, db_index=True)
    order = models.ForeignKey(Order, on_delete=models.SET_NULL, null=True, blank=True, related_name='payment_transactions')
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='payment_transactions')
    customer_name = models.CharField(max_length=255, blank=True, default='')
    customer_email = models.EmailField(blank=True, default='', db_index=True)
    customer_phone = models.CharField(max_length=30, blank=True, default='')

    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default='INR')
    gateway_mode = models.CharField(max_length=24, choices=GATEWAY_CHOICES, default='UPI_QR', db_index=True)
    status = models.CharField(max_length=32, choices=STATUS_CHOICES, default='CREATED', db_index=True)

    # Anti-tamper cryptographic lock & anti-replay guards
    nonce = models.CharField(max_length=64, default=default_nonce)
    hmac_signature = models.CharField(max_length=128)
    idempotency_key = models.CharField(max_length=140, unique=True, null=True, blank=True)
    expires_at = models.DateTimeField(default=default_expiry, db_index=True)

    # Settlement proofs (unique UTR prevents double-spending a single UPI transfer)
    upi_utr = models.CharField(max_length=40, unique=True, null=True, blank=True, db_index=True)
    razorpay_order_id = models.CharField(max_length=80, blank=True, default='')
    razorpay_payment_id = models.CharField(max_length=80, blank=True, default='')
    verified_at = models.DateTimeField(null=True, blank=True)
    settled_by_admin = models.CharField(max_length=150, blank=True, default='')
    audit_note = models.TextField(blank=True, default='')
    encrypted_audit_payload = models.TextField(blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', '-created_at'], name='pay_status_created_idx'),
            models.Index(fields=['gateway_mode', 'status'], name='pay_gw_status_idx'),
            models.Index(fields=['customer_email', '-created_at'], name='pay_email_created_idx'),
        ]

    def __str__(self):
        return f"{self.intent_id} [{self.gateway_mode}] ₹{self.amount} - {self.status}"
