from django.db import models
from django.db.models.functions import Lower
from accounts.models import User

class Order(models.Model):
    STATUS_CHOICES = (
        ('PLACED', 'Order Placed'),
        ('CONFIRMED', 'Order Placed & Verified'),
        ('PACKED', 'Quality Checked & Packed'),
        ('DISPATCHED', 'In Transit / Dispatched'),
        ('REACHING_SOON', 'Out for Delivery / Reaching Soon'),
        ('DELIVERED', 'Delivered & Handed Over'),
    )
    PAYMENT_STATUS_CHOICES = (
        ('PENDING', 'Payment Pending'),
        ('VERIFICATION_PENDING', 'UPI UTR Verification Pending'),
        ('PAID', 'Verified & Paid'),
        ('COD_DUE', 'Cash on Delivery Due'),
        ('FAILED', 'Payment Failed'),
    )

    order_id = models.CharField(max_length=50, unique=True, db_index=True)
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='orders')
    customer_name = models.CharField(max_length=255)
    customer_phone = models.CharField(max_length=30, db_index=True)
    customer_email = models.EmailField(blank=True, default='', db_index=True)
    
    street_address = models.TextField()
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=20)
    
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_mode = models.CharField(max_length=50, default='UPI')
    payment_status = models.CharField(max_length=30, choices=PAYMENT_STATUS_CHOICES, default='PENDING', db_index=True)
    payment_reference = models.CharField(max_length=120, blank=True, default='')
    payment_intent_id = models.CharField(max_length=64, blank=True, default='', db_index=True)
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='DISPATCHED', db_index=True)
    
    awb_number = models.CharField(max_length=50, blank=True, default='OM-948210384', db_index=True)
    carrier = models.CharField(max_length=100, default='Blue Dart Priority Air Express')
    items = models.JSONField(default=list)
    
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at'], name='order_user_created_idx'),
            models.Index(fields=['status', '-created_at'], name='order_status_created_idx'),
            models.Index(fields=['-created_at'], name='order_created_desc_idx'),
            models.Index(Lower('customer_email'), name='order_email_lower_idx'),
            models.Index(Lower('order_id'), name='order_id_lower_idx'),
            models.Index(Lower('awb_number'), name='order_awb_lower_idx'),
        ]

    def __str__(self):
        return f"Order #{self.order_id} - {self.customer_name} (₹{self.total_amount})"
