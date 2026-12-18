import hashlib
from decimal import Decimal, InvalidOperation
from django.core.cache import cache
from django.db import IntegrityError
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle, UserRateThrottle
from rest_framework.views import APIView

from .models import MerchantPaymentSettings, PaymentTransaction, default_expiry, default_intent_id, default_nonce
from .serializers import MerchantPaymentAdminSerializer, PaymentTransactionAdminSerializer
from .security import (
    build_upi_intent_uri,
    compute_intent_hmac,
    create_razorpay_order_remote,
    encrypt_sensitive_payload,
    get_razorpay_credentials,
    is_valid_utr,
    normalize_utr,
    verify_intent_hmac,
    verify_razorpay_signature,
)

PUBLIC_PAYMENT_CACHE_KEY = 'payments:public_config:v1'


def is_admin_user(user) -> bool:
    return bool(user and user.is_authenticated and (user.is_staff or getattr(user, 'role', '') == 'admin'))


def _client_ip(request) -> str:
    xff = request.META.get('HTTP_X_FORWARDED_FOR')
    if xff:
        return xff.split(',')[0].strip()[:64]
    return (request.META.get('REMOTE_ADDR') or '')[:64]


def _no_store(response: Response) -> Response:
    response['Cache-Control'] = 'no-store, no-cache, must-revalidate, private'
    return response


class PublicPaymentConfigView(APIView):
    """
    Publicly readable safe checkout metadata (cached cleanly in memory / Redis).
    Never exposes API secrets, raw bank account numbers, IFSC codes, or admin audit notes.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        payload = cache.get(PUBLIC_PAYMENT_CACHE_KEY)
        if payload is None:
            cfg = MerchantPaymentSettings.get_solo()
            key_id, key_secret = get_razorpay_credentials()
            razorpay_configured = bool(key_id and key_secret)
            payload = {
                'merchant_name': cfg.merchant_name,
                'upi_vpa': cfg.upi_vpa if cfg.enable_upi_qr else '',
                'settlement_bank_name': cfg.settlement_bank_name,
                'settlement_account_mask': cfg.settlement_account_mask,
                'enable_upi_qr': cfg.enable_upi_qr,
                'enable_razorpay': cfg.enable_razorpay,
                'enable_cod': cfg.enable_cod,
                'razorpay_configured': razorpay_configured,
                'razorpay_key_id': key_id if (cfg.enable_razorpay and razorpay_configured) else '',
                'security_protocol': 'HMAC-SHA256 + AES-Fernet Audit + UTR Anti-Replay',
            }
            cache.set(PUBLIC_PAYMENT_CACHE_KEY, payload, timeout=120)
        resp = Response(payload)
        resp['Cache-Control'] = 'public, max-age=30'
        return resp


class AdminPaymentConfigView(APIView):
    """Strictly Admin-Only endpoint to view and update personal bank UPI / gateway settings."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin_user(request.user):
            return _no_store(Response({'error': 'Admin authorization required.'}, status=status.HTTP_403_FORBIDDEN))
        cfg = MerchantPaymentSettings.get_solo()
        return _no_store(Response(MerchantPaymentAdminSerializer(cfg).data))

    def patch(self, request):
        if not is_admin_user(request.user):
            return _no_store(Response({'error': 'Admin authorization required.'}, status=status.HTTP_403_FORBIDDEN))
        cfg = MerchantPaymentSettings.get_solo()
        serializer = MerchantPaymentAdminSerializer(cfg, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            cache.delete(PUBLIC_PAYMENT_CACHE_KEY)
            return _no_store(Response(serializer.data, status=status.HTTP_200_OK))
        return _no_store(Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST))


class CreatePaymentIntentView(APIView):
    """
    Create a cryptographically signed, amount-locked payment intent before opening QR / PSP checkout.
    Prevents client-side amount tampering and generates single-use nonces + expiry windows.
    """
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, ScopedRateThrottle]
    throttle_scope = 'payments'

    def post(self, request):
        cfg = MerchantPaymentSettings.get_solo()
        gateway_mode = (request.data.get('gateway_mode') or 'UPI_QR').strip().upper()
        if gateway_mode not in ('UPI_QR', 'RAZORPAY', 'COD'):
            return Response({'error': 'Unsupported payment gateway mode.'}, status=status.HTTP_400_BAD_REQUEST)

        if gateway_mode == 'UPI_QR' and not cfg.enable_upi_qr:
            return Response({'error': 'Direct UPI QR checkout is currently paused by the merchant.'}, status=status.HTTP_400_BAD_REQUEST)
        if gateway_mode == 'RAZORPAY' and not cfg.enable_razorpay:
            return Response({'error': 'Razorpay card/netbanking gateway is currently paused by the merchant.'}, status=status.HTTP_400_BAD_REQUEST)
        if gateway_mode == 'COD' and not cfg.enable_cod:
            return Response({'error': 'Cash on Delivery is currently disabled.'}, status=status.HTTP_400_BAD_REQUEST)

        raw_amount = request.data.get('amount')
        try:
            submitted_amount = Decimal(str(raw_amount)).quantize(Decimal('0.01'))
        except (InvalidOperation, TypeError, ValueError):
            return Response({'error': 'Invalid payment amount.'}, status=status.HTTP_400_BAD_REQUEST)

        if submitted_amount <= Decimal('0.00') or submitted_amount > Decimal('10000000.00'):
            return Response({'error': 'Payment amount must be greater than ₹0.'}, status=status.HTTP_400_BAD_REQUEST)

        # Cross-verify line item arithmetic when cart items are provided
        items = request.data.get('items')
        discount = Decimal('0.00')
        shipping_fee = Decimal('0.00')
        try:
            if request.data.get('promo_discount') is not None:
                discount = max(Decimal('0.00'), Decimal(str(request.data.get('promo_discount'))).quantize(Decimal('0.01')))
            if request.data.get('shipping_fee') is not None:
                shipping_fee = max(Decimal('0.00'), Decimal(str(request.data.get('shipping_fee'))).quantize(Decimal('0.01')))
        except (InvalidOperation, TypeError, ValueError):
            return Response({'error': 'Invalid promo discount or shipping fee value.'}, status=status.HTTP_400_BAD_REQUEST)

        if isinstance(items, list):
            if len(items) > 50:
                return _no_store(Response(
                    {'error': 'Maximum 50 line items allowed per checkout intent.'},
                    status=status.HTTP_400_BAD_REQUEST,
                ))
        if isinstance(items, list) and len(items) > 0:
            computed = Decimal('0.00')
            for entry in items:
                try:
                    qty = int(entry.get('quantity', 1))
                    unit_price = Decimal(str(entry.get('price', 0))).quantize(Decimal('0.01'))
                    if qty <= 0 or qty > 99 or unit_price <= Decimal('0.00'):
                        return Response({'error': 'Cart line items must have positive quantity (1-99) and price.'}, status=status.HTTP_400_BAD_REQUEST)
                    computed += unit_price * qty
                except (InvalidOperation, TypeError, ValueError, AttributeError):
                    return Response({'error': 'Invalid cart line item format.'}, status=status.HTTP_400_BAD_REQUEST)
            expected_total = max(Decimal('0.00'), (computed - discount + shipping_fee).quantize(Decimal('0.01')))
            if abs(expected_total - submitted_amount) > Decimal('1.00'):
                return Response(
                    {'error': 'Order total integrity mismatch detected. Please refresh your bag.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        customer_email = (request.data.get('customer_email') or '').strip().lower()
        customer_name = (request.data.get('customer_name') or '').strip()
        customer_phone = (request.data.get('customer_phone') or '').strip()
        if request.user.is_authenticated:
            customer_email = customer_email or (request.user.email or '').lower()
            customer_name = customer_name or (request.user.name or '')
            customer_phone = customer_phone or (request.user.phone or '')

        raw_idem = (request.data.get('idempotency_key') or '').strip()
        idempotency_key = None
        if raw_idem:
            actor_tag = hashlib.sha256(
                f"{customer_email or _client_ip(request)}".encode('utf-8')
            ).hexdigest()[:16]
            idempotency_key = f"{actor_tag}:{raw_idem}"[:140]
            existing = PaymentTransaction.objects.filter(idempotency_key=idempotency_key).first()
            if existing and existing.status == 'CREATED' and existing.expires_at > timezone.now():
                if existing.amount == submitted_amount and existing.gateway_mode == gateway_mode:
                    upi_uri = (
                        build_upi_intent_uri(cfg.upi_vpa, cfg.merchant_name, existing.amount, existing.intent_id)
                        if existing.gateway_mode == 'UPI_QR'
                        else ''
                    )
                    key_id, key_secret = get_razorpay_credentials()
                    return _no_store(Response({
                        'intent_id': existing.intent_id,
                        'amount': str(existing.amount),
                        'currency': existing.currency,
                        'gateway_mode': existing.gateway_mode,
                        'hmac_signature': existing.hmac_signature,
                        'expires_at': existing.expires_at.isoformat(),
                        'upi_uri': upi_uri,
                        'upi_vpa': cfg.upi_vpa if existing.gateway_mode == 'UPI_QR' else '',
                        'merchant_name': cfg.merchant_name,
                        'razorpay_order_id': existing.razorpay_order_id,
                        'razorpay_key_id': key_id if (key_id and key_secret) else '',
                    }))
            elif existing:
                idempotency_key = f"{idempotency_key}:{default_nonce()[:8]}"[:140]

        intent_id = default_intent_id()
        nonce = default_nonce()
        expires_at = default_expiry()
        expires_ts = int(expires_at.timestamp())

        signature = compute_intent_hmac(
            intent_id=intent_id,
            amount=submitted_amount,
            currency='INR',
            gateway_mode=gateway_mode,
            customer_email=customer_email,
            nonce=nonce,
            expires_ts=expires_ts,
        )

        rzp_order_id = ''
        key_id, key_secret = get_razorpay_credentials()
        if gateway_mode == 'RAZORPAY' and key_id and key_secret:
            remote = create_razorpay_order_remote(
                submitted_amount,
                receipt=intent_id,
                notes={'customer_email': customer_email, 'intent_id': intent_id},
            )
            if remote and remote.get('id'):
                rzp_order_id = remote['id']

        try:
            tx = PaymentTransaction.objects.create(
                intent_id=intent_id,
                user=request.user if request.user.is_authenticated else None,
                customer_name=customer_name,
                customer_email=customer_email,
                customer_phone=customer_phone,
                amount=submitted_amount,
                currency='INR',
                gateway_mode=gateway_mode,
                status='CREATED',
                nonce=nonce,
                hmac_signature=signature,
                idempotency_key=idempotency_key,
                expires_at=expires_at,
                razorpay_order_id=rzp_order_id,
            )
        except IntegrityError:
            tx = PaymentTransaction.objects.create(
                intent_id=default_intent_id(),
                user=request.user if request.user.is_authenticated else None,
                customer_name=customer_name,
                customer_email=customer_email,
                customer_phone=customer_phone,
                amount=submitted_amount,
                currency='INR',
                gateway_mode=gateway_mode,
                status='CREATED',
                nonce=nonce,
                hmac_signature=signature,
                idempotency_key=None,
                expires_at=expires_at,
                razorpay_order_id=rzp_order_id,
            )

        upi_uri = (
            build_upi_intent_uri(cfg.upi_vpa, cfg.merchant_name, tx.amount, tx.intent_id)
            if gateway_mode == 'UPI_QR'
            else ''
        )

        return _no_store(Response({
            'intent_id': tx.intent_id,
            'amount': str(tx.amount),
            'currency': tx.currency,
            'gateway_mode': tx.gateway_mode,
            'hmac_signature': tx.hmac_signature,
            'expires_at': tx.expires_at.isoformat(),
            'upi_uri': upi_uri,
            'upi_vpa': cfg.upi_vpa if gateway_mode == 'UPI_QR' else '',
            'merchant_name': cfg.merchant_name,
            'razorpay_order_id': tx.razorpay_order_id,
            'razorpay_key_id': key_id if (gateway_mode == 'RAZORPAY' and key_id and key_secret) else '',
        }, status=status.HTTP_201_CREATED))


class VerifyPaymentView(APIView):
    """
    Cryptographically verify payment proof before allowing order confirmation.
    Enforces HMAC-SHA256 verification, expiry window, replay guard, and unique UTR validation.
    """
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, ScopedRateThrottle]
    throttle_scope = 'payments'

    def post(self, request):
        intent_id = (request.data.get('intent_id') or '').strip()
        provided_sig = (request.data.get('hmac_signature') or '').strip()
        if not intent_id or not provided_sig:
            return Response(
                {'error': 'intent_id and hmac_signature are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        tx = PaymentTransaction.objects.filter(intent_id=intent_id).first()
        if not tx:
            return Response({'error': 'Payment intent not found.'}, status=status.HTTP_404_NOT_FOUND)

        if not verify_intent_hmac(tx, provided_sig):
            return Response(
                {'error': 'Security verification failed: invalid or tampered payment signature.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if tx.status in ('VERIFIED_PAID', 'PENDING_VERIFICATION', 'COD_DUE'):
            return Response(
                {'error': 'This payment intent has already been processed (replay blocked).'},
                status=status.HTTP_409_CONFLICT,
            )

        if timezone.now() > tx.expires_at:
            tx.status = 'EXPIRED'
            tx.save(update_fields=['status', 'updated_at'])
            return Response({'error': 'Payment session expired. Please generate a fresh QR.'}, status=status.HTTP_400_BAD_REQUEST)

        cfg = MerchantPaymentSettings.get_solo()

        if tx.gateway_mode == 'UPI_QR':
            utr = normalize_utr(request.data.get('upi_utr', ''))
            if not is_valid_utr(utr):
                return Response(
                    {'error': 'Enter a valid 12-to-24 character UPI UTR / RRN reference from your payment app.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if PaymentTransaction.objects.filter(upi_utr=utr).exclude(id=tx.id).exists():
                return Response(
                    {'error': 'This UPI UTR reference has already been claimed on another order.'},
                    status=status.HTTP_409_CONFLICT,
                )
            tx.upi_utr = utr
            tx.verified_at = timezone.now()
            if cfg.require_manual_utr_review:
                tx.status = 'PENDING_VERIFICATION'
                order_payment_status = 'VERIFICATION_PENDING'
                tx.audit_note = f'Customer submitted UPI UTR {utr}. Awaiting merchant bank confirmation.'
            else:
                tx.status = 'VERIFIED_PAID'
                order_payment_status = 'PAID'
                tx.audit_note = f'Auto-authorized with unique UPI UTR {utr}.'
            tx.encrypted_audit_payload = encrypt_sensitive_payload({
                'intent_id': tx.intent_id,
                'gateway_mode': tx.gateway_mode,
                'upi_utr': utr,
                'client_ip': _client_ip(request),
                'verified_at': tx.verified_at.isoformat(),
                'amount': str(tx.amount),
            })
            tx.save()
            return _no_store(Response({
                'verified': True,
                'intent_id': tx.intent_id,
                'status': tx.status,
                'order_payment_status': order_payment_status,
                'payment_reference': tx.upi_utr,
                'message': 'UPI UTR locked securely and attached to your order.',
            }))

        if tx.gateway_mode == 'RAZORPAY':
            rzp_order_id = (request.data.get('razorpay_order_id') or tx.razorpay_order_id or '').strip()
            rzp_payment_id = (request.data.get('razorpay_payment_id') or '').strip()
            rzp_sig = (request.data.get('razorpay_signature') or '').strip()
            key_id, key_secret = get_razorpay_credentials()

            if not (key_id and key_secret):
                return Response(
                    {
                        'error': (
                            'Razorpay API credentials (RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET) are not configured on the server. '
                            'Use Direct UPI QR or Cash on Delivery, or add keys in .env.'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if not tx.razorpay_order_id or rzp_order_id != tx.razorpay_order_id:
                return Response({'error': 'Razorpay order mismatch detected.'}, status=status.HTTP_400_BAD_REQUEST)

            if not verify_razorpay_signature(rzp_order_id, rzp_payment_id, rzp_sig):
                tx.status = 'FAILED'
                tx.audit_note = 'Razorpay HMAC-SHA256 signature mismatch.'
                tx.save(update_fields=['status', 'audit_note', 'updated_at'])
                return Response({'error': 'Razorpay cryptographic signature verification failed.'}, status=status.HTTP_400_BAD_REQUEST)

            tx.razorpay_payment_id = rzp_payment_id
            tx.status = 'VERIFIED_PAID'
            tx.verified_at = timezone.now()
            tx.audit_note = 'Verified via Razorpay HMAC-SHA256 signature.'
            tx.encrypted_audit_payload = encrypt_sensitive_payload({
                'intent_id': tx.intent_id,
                'gateway_mode': tx.gateway_mode,
                'razorpay_order_id': rzp_order_id,
                'razorpay_payment_id': rzp_payment_id,
                'client_ip': _client_ip(request),
                'verified_at': tx.verified_at.isoformat(),
                'amount': str(tx.amount),
            })
            tx.save()
            return _no_store(Response({
                'verified': True,
                'intent_id': tx.intent_id,
                'status': tx.status,
                'order_payment_status': 'PAID',
                'payment_reference': tx.razorpay_payment_id,
                'message': 'Razorpay payment cryptographically verified.',
            }))

        # COD authorization
        tx.status = 'COD_DUE'
        tx.verified_at = timezone.now()
        tx.audit_note = 'Cash on Delivery authorized via HMAC-signed intent.'
        tx.encrypted_audit_payload = encrypt_sensitive_payload({
            'intent_id': tx.intent_id,
            'gateway_mode': tx.gateway_mode,
            'client_ip': _client_ip(request),
            'verified_at': tx.verified_at.isoformat(),
            'amount': str(tx.amount),
        })
        tx.save()
        return _no_store(Response({
            'verified': True,
            'intent_id': tx.intent_id,
            'status': tx.status,
            'order_payment_status': 'COD_DUE',
            'payment_reference': tx.intent_id,
            'message': 'Cash on Delivery payment intent authorized.',
        }))


class AdminPaymentTransactionListView(APIView):
    """Strictly Admin-Only endpoint to audit all gateway transactions."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not is_admin_user(request.user):
            return _no_store(Response({'error': 'Admin authorization required.'}, status=status.HTTP_403_FORBIDDEN))
        txs = PaymentTransaction.objects.select_related('order').all()[:200]
        return _no_store(Response(PaymentTransactionAdminSerializer(txs, many=True).data))


class AdminSettlePaymentView(APIView):
    """Strictly Admin-Only endpoint to mark a UPI UTR transaction as verified & settled in bank."""
    permission_classes = [IsAuthenticated]

    def post(self, request, intent_id):
        if not is_admin_user(request.user):
            return _no_store(Response({'error': 'Admin authorization required.'}, status=status.HTTP_403_FORBIDDEN))

        tx = PaymentTransaction.objects.select_related('order').filter(intent_id=intent_id.strip()).first()
        if not tx:
            return _no_store(Response({'error': 'Transaction not found.'}, status=status.HTTP_404_NOT_FOUND))

        action = (request.data.get('action') or 'APPROVE').strip().upper()
        if action not in ('APPROVE', 'REJECT'):
            return _no_store(Response({'error': 'Action must be APPROVE or REJECT.'}, status=status.HTTP_400_BAD_REQUEST))

        admin_email = getattr(request.user, 'email', 'admin')
        note = (request.data.get('note') or '').strip()

        if action == 'APPROVE':
            tx.status = 'VERIFIED_PAID'
            tx.settled_by_admin = admin_email
            tx.verified_at = tx.verified_at or timezone.now()
            tx.audit_note = note or f'Bank settlement confirmed by {admin_email}.'
            tx.encrypted_audit_payload = encrypt_sensitive_payload({
                'intent_id': tx.intent_id,
                'action': 'APPROVE',
                'settled_by': admin_email,
                'upi_utr': tx.upi_utr,
                'amount': str(tx.amount),
                'settled_at': timezone.now().isoformat(),
            })
            tx.save()
            if tx.order:
                tx.order.payment_status = 'PAID'
                tx.order.save(update_fields=['payment_status', 'updated_at'])
        else:
            tx.status = 'FAILED'
            tx.settled_by_admin = admin_email
            tx.audit_note = note or f'Marked unverified / rejected by {admin_email}.'
            tx.encrypted_audit_payload = encrypt_sensitive_payload({
                'intent_id': tx.intent_id,
                'action': 'REJECT',
                'settled_by': admin_email,
                'upi_utr': tx.upi_utr,
                'amount': str(tx.amount),
                'settled_at': timezone.now().isoformat(),
            })
            tx.save()
            if tx.order:
                tx.order.payment_status = 'FAILED'
                tx.order.save(update_fields=['payment_status', 'updated_at'])

        return _no_store(Response(PaymentTransactionAdminSerializer(tx).data, status=status.HTTP_200_OK))
