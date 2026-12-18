import hashlib
import hmac
import os
from unittest.mock import patch
from django.core.cache import cache
from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import User
from orders.models import Order
from .models import MerchantPaymentSettings, PaymentTransaction
from .security import decrypt_sensitive_payload


class PaymentSecurityGatewayTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            email='admin@oldmoney.luxury',
            password='StrongAdminPassword1!',
            name='Atelier Director',
        )
        self.customer = User.objects.create_user(
            email='client@example.com',
            password='ClientPassword1!',
            name='Vikramaditya',
            phone='9876543210',
        )

    def test_public_config_masks_sensitive_data(self):
        cfg = MerchantPaymentSettings.get_solo()
        cfg.upi_vpa = 'oldmoney@okhdfcbank'
        cfg.settlement_account_mask = '123456789012'
        cfg.save()

        resp = self.client.get('/api/payments/public-config/')
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data['upi_vpa'], 'oldmoney@okhdfcbank')
        self.assertNotIn('RAZORPAY_KEY_SECRET', str(data))
        self.assertNotIn('payment_hmac_secret', str(data).lower())

    def test_non_admin_blocked_from_admin_payment_endpoints(self):
        # Anonymous
        self.assertEqual(self.client.get('/api/payments/admin-config/').status_code, 401)
        self.assertEqual(self.client.get('/api/payments/admin-transactions/').status_code, 401)

        # Authenticated normal customer
        self.client.force_authenticate(user=self.customer)
        self.assertEqual(self.client.get('/api/payments/admin-config/').status_code, 403)
        self.assertEqual(
            self.client.patch('/api/payments/admin-config/', {'upi_vpa': 'hacker@ybl'}, format='json').status_code,
            403,
        )
        self.assertEqual(self.client.get('/api/payments/admin-transactions/').status_code, 403)

    def test_admin_config_validates_vpa_and_masks_raw_account_digits(self):
        self.client.force_authenticate(user=self.admin)

        bad_resp = self.client.patch('/api/payments/admin-config/', {'upi_vpa': 'not-a-valid-vpa'}, format='json')
        self.assertEqual(bad_resp.status_code, 400)

        good_resp = self.client.patch(
            '/api/payments/admin-config/',
            {
                'upi_vpa': 'haridas@okicici',
                'merchant_name': 'Old Money Private Ltd',
                'settlement_bank_name': 'ICICI Current Account',
                'settlement_account_mask': '998877665544',
            },
            format='json',
        )
        self.assertEqual(good_resp.status_code, 200)
        self.assertEqual(good_resp.json()['settlement_account_mask'], '••••5544')
        self.assertEqual(good_resp.json()['upi_vpa'], 'haridas@okicici')

    def test_create_intent_rejects_tampered_amount_vs_items(self):
        resp = self.client.post(
            '/api/payments/create-intent/',
            {
                'gateway_mode': 'UPI_QR',
                'amount': 1.00,  # tampered amount!
                'items': [{'price': 19499, 'quantity': 1}],
                'customer_email': 'client@example.com',
            },
            format='json',
        )
        self.assertEqual(resp.status_code, 400)
        self.assertIn('integrity mismatch', resp.json()['error'].lower())

    def test_hmac_anti_tamper_replay_and_utr_uniqueness(self):
        # 1. Create authentic signed UPI QR intent
        intent_resp = self.client.post(
            '/api/payments/create-intent/',
            {
                'gateway_mode': 'UPI_QR',
                'amount': 19499,
                'items': [{'price': 19499, 'quantity': 1}],
                'customer_email': 'client@example.com',
                'customer_name': 'Vikramaditya',
            },
            format='json',
        )
        self.assertEqual(intent_resp.status_code, 201)
        intent = intent_resp.json()
        self.assertTrue(intent['upi_uri'].startswith('upi://pay?'))
        self.assertTrue(intent['hmac_signature'])

        # 2. Tampered HMAC signature must fail
        tamper_resp = self.client.post(
            '/api/payments/verify/',
            {
                'intent_id': intent['intent_id'],
                'hmac_signature': '0' * 64,
                'upi_utr': '435219847102',
            },
            format='json',
        )
        self.assertEqual(tamper_resp.status_code, 400)

        # 3. Invalid short UTR must fail
        bad_utr = self.client.post(
            '/api/payments/verify/',
            {
                'intent_id': intent['intent_id'],
                'hmac_signature': intent['hmac_signature'],
                'upi_utr': '12345',
            },
            format='json',
        )
        self.assertEqual(bad_utr.status_code, 400)

        # 4. Valid UTR succeeds -> PENDING_VERIFICATION
        ok_verify = self.client.post(
            '/api/payments/verify/',
            {
                'intent_id': intent['intent_id'],
                'hmac_signature': intent['hmac_signature'],
                'upi_utr': '435219847102',
            },
            format='json',
        )
        self.assertEqual(ok_verify.status_code, 200)
        self.assertEqual(ok_verify.json()['order_payment_status'], 'VERIFICATION_PENDING')

        # 5. Replay same intent must fail with 409
        replay_resp = self.client.post(
            '/api/payments/verify/',
            {
                'intent_id': intent['intent_id'],
                'hmac_signature': intent['hmac_signature'],
                'upi_utr': '999999999999',
            },
            format='json',
        )
        self.assertEqual(replay_resp.status_code, 409)

        # 6. Duplicate UTR on a brand new intent must also fail with 409
        intent2 = self.client.post(
            '/api/payments/create-intent/',
            {
                'gateway_mode': 'UPI_QR',
                'amount': 5999,
                'items': [{'price': 5999, 'quantity': 1}],
                'customer_email': 'client@example.com',
            },
            format='json',
        ).json()
        dup_utr = self.client.post(
            '/api/payments/verify/',
            {
                'intent_id': intent2['intent_id'],
                'hmac_signature': intent2['hmac_signature'],
                'upi_utr': '435219847102',
            },
            format='json',
        )
        self.assertEqual(dup_utr.status_code, 409)

        # 7. Order creation cannot spoof PAID without valid verified intent; binding real intent links cleanly
        self.client.force_authenticate(user=self.customer)
        spoof_order = self.client.post(
            '/api/orders/',
            {
                'order_id': 'OM-888111',
                'customer_name': 'Vikramaditya',
                'customer_phone': '9876543210',
                'customer_email': 'client@example.com',
                'street_address': '42 Park St',
                'city': 'Mumbai',
                'pincode': '400001',
                'total_amount': 19499,
                'payment_mode': 'UPI',
                'payment_status': 'PAID',  # spoofed attempt!
            },
            format='json',
        )
        self.assertEqual(spoof_order.status_code, 201)
        self.assertEqual(spoof_order.json()['order']['payment_status'], 'PENDING')

        real_order = self.client.post(
            '/api/orders/',
            {
                'order_id': 'OM-888222',
                'customer_name': 'Vikramaditya',
                'customer_phone': '9876543210',
                'customer_email': 'client@example.com',
                'street_address': '42 Park St',
                'city': 'Mumbai',
                'pincode': '400001',
                'total_amount': 19499,
                'payment_mode': 'UPI_QR',
                'payment_intent_id': intent['intent_id'],
            },
            format='json',
        )
        self.assertEqual(real_order.status_code, 201)
        self.assertEqual(real_order.json()['order']['payment_status'], 'VERIFICATION_PENDING')
        self.assertEqual(real_order.json()['order']['payment_reference'], '435219847102')

        # 8. Admin settles payment -> marks PaymentTransaction VERIFIED_PAID and Order PAID
        self.client.force_authenticate(user=self.admin)
        settle = self.client.post(f"/api/payments/admin-settle/{intent['intent_id']}/", {'action': 'APPROVE'}, format='json')
        self.assertEqual(settle.status_code, 200)
        self.assertEqual(settle.json()['status'], 'VERIFIED_PAID')
        order_obj = Order.objects.get(order_id='OM-888222')
        self.assertEqual(order_obj.payment_status, 'PAID')

    @patch('payments.views.create_razorpay_order_remote')
    def test_razorpay_hmac_signature_verification(self, mock_rzp_create):
        mock_rzp_create.return_value = {'id': 'order_RzpTest12345'}
        with patch.dict(os.environ, {'RAZORPAY_KEY_ID': 'rzp_test_key123', 'RAZORPAY_KEY_SECRET': 'super_secret_rzp'}):
            intent = self.client.post(
                '/api/payments/create-intent/',
                {
                    'gateway_mode': 'RAZORPAY',
                    'amount': 14999,
                    'items': [{'price': 14999, 'quantity': 1}],
                    'customer_email': 'client@example.com',
                },
                format='json',
            ).json()
            self.assertEqual(intent['razorpay_order_id'], 'order_RzpTest12345')

            # Forged Razorpay signature must fail
            forged = self.client.post(
                '/api/payments/verify/',
                {
                    'intent_id': intent['intent_id'],
                    'hmac_signature': intent['hmac_signature'],
                    'razorpay_order_id': 'order_RzpTest12345',
                    'razorpay_payment_id': 'pay_Valid999',
                    'razorpay_signature': 'bad_sig',
                },
                format='json',
            )
            self.assertEqual(forged.status_code, 400)

            # Create fresh intent & sign authentic Razorpay HMAC-SHA256
            intent_ok = self.client.post(
                '/api/payments/create-intent/',
                {
                    'gateway_mode': 'RAZORPAY',
                    'amount': 14999,
                    'items': [{'price': 14999, 'quantity': 1}],
                    'customer_email': 'client@example.com',
                },
                format='json',
            ).json()
            rzp_payload = "order_RzpTest12345|pay_Auth777".encode('utf-8')
            valid_rzp_sig = hmac.new(b'super_secret_rzp', rzp_payload, hashlib.sha256).hexdigest()
            verified = self.client.post(
                '/api/payments/verify/',
                {
                    'intent_id': intent_ok['intent_id'],
                    'hmac_signature': intent_ok['hmac_signature'],
                    'razorpay_order_id': 'order_RzpTest12345',
                    'razorpay_payment_id': 'pay_Auth777',
                    'razorpay_signature': valid_rzp_sig,
                },
                format='json',
            )
            self.assertEqual(verified.status_code, 200)
            self.assertEqual(verified.json()['order_payment_status'], 'PAID')

    def test_at_rest_aes_fernet_encryption_and_tamper_rejection(self):
        intent = self.client.post(
            '/api/payments/create-intent/',
            {
                'gateway_mode': 'UPI_QR',
                'amount': 4999,
                'items': [{'price': 4999, 'quantity': 1}],
                'customer_email': 'cipher@example.com',
            },
            format='json',
        ).json()
        resp = self.client.post(
            '/api/payments/verify/',
            {
                'intent_id': intent['intent_id'],
                'hmac_signature': intent['hmac_signature'],
                'upi_utr': '510928374651',
            },
            format='json',
        )
        self.assertEqual(resp.status_code, 200)
        self.assertIn('no-store', resp.headers.get('Cache-Control', ''))

        tx = PaymentTransaction.objects.get(intent_id=intent['intent_id'])
        self.assertTrue(tx.encrypted_audit_payload.startswith('enc:v1:'))
        self.assertNotIn('510928374651', tx.encrypted_audit_payload)

        decrypted = decrypt_sensitive_payload(tx.encrypted_audit_payload)
        self.assertIsNotNone(decrypted)
        self.assertEqual(decrypted['upi_utr'], '510928374651')

        # Tampered ciphertext returns None cleanly
        tampered = tx.encrypted_audit_payload[:-4] + 'XXXX'
        self.assertIsNone(decrypt_sensitive_payload(tampered))

    def test_public_config_caching_invalidation_and_multi_user_idempotency(self):
        r1 = self.client.get('/api/payments/public-config/')
        self.assertEqual(r1.status_code, 200)
        self.assertIn('max-age=30', r1.headers.get('Cache-Control', ''))

        # Updating config via Admin invalidates cache immediately
        self.client.force_authenticate(user=self.admin)
        self.client.patch('/api/payments/admin-config/', {'upi_vpa': 'hosuratelier@okaxis'}, format='json')
        self.client.force_authenticate(user=None)
        r2 = self.client.get('/api/payments/public-config/')
        self.assertEqual(r2.json()['upi_vpa'], 'hosuratelier@okaxis')

        # Two separate users submitting the exact same idempotency_key never collide
        i1 = self.client.post(
            '/api/payments/create-intent/',
            {
                'gateway_mode': 'UPI_QR',
                'amount': 5999,
                'customer_email': 'buyer1@example.com',
                'idempotency_key': 'same-cart-key',
            },
            format='json',
        )
        i2 = self.client.post(
            '/api/payments/create-intent/',
            {
                'gateway_mode': 'UPI_QR',
                'amount': 5999,
                'customer_email': 'buyer2@example.com',
                'idempotency_key': 'same-cart-key',
            },
            format='json',
        )
        self.assertEqual(i1.status_code, 201)
        self.assertEqual(i2.status_code, 201)
        self.assertNotEqual(i1.json()['intent_id'], i2.json()['intent_id'])

    def test_rate_limiting_o1_users_query_and_order_serializer_validation(self):
        # 1. Verify AdminUsersList uses constant <= 5 SQL queries regardless of multiple users/orders
        for idx in range(5):
            u = User.objects.create_user(email=f'bulk{idx}@example.com', password='ClientPassword1!', name=f'Bulk {idx}')
            Order.objects.create(
                order_id=f'OM-9900{idx}',
                user=u,
                customer_name=u.name,
                customer_phone=f'980000000{idx}',
                customer_email=u.email,
                street_address='1 Main St',
                city='Hosur',
                pincode='635109',
                total_amount=5000,
                status='CONFIRMED',
            )
        self.client.force_authenticate(user=self.admin)
        with self.assertNumQueries(2):
            res_users = self.client.get('/api/auth/users/')
        self.assertEqual(res_users.status_code, 200)
        self.assertIn('no-store', res_users.headers.get('Cache-Control', ''))
        self.assertGreaterEqual(len(res_users.data['users']), 6)

        # 2. Verify OrderDetailUpdateView rejects invalid enum status cleanly via serializer
        bad_patch = self.client.patch('/api/orders/OM-99000/', {'status': 'INVALID_STAGE'}, format='json')
        self.assertEqual(bad_patch.status_code, 400)

        # 3. Verify scoped rate limiting triggers HTTP 429 on excessive bursts
        self.client.force_authenticate(user=None)
        cache.clear()
        got_429 = False
        for _ in range(25):
            r = self.client.post('/api/auth/login/', {'email': 'nobody@example.com', 'password': 'wrong'}, format='json')
            if r.status_code == 429:
                got_429 = True
                break
        self.assertTrue(got_429, 'Expected 429 Too Many Requests after exceeding 20/min auth rate limit')

    def test_weak_numeric_password_oversized_payload_and_guest_intent_theft_blocked(self):
        # 1. All-numeric password rejected by RegisterSerializer validate_password
        weak_reg = self.client.post(
            '/api/auth/register/',
            {'name': 'Weak User', 'email': 'weak@example.com', 'password': '12345678'},
            format='json',
        )
        self.assertEqual(weak_reg.status_code, 400)

        # 2. Oversized 55-item payload rejected (400) on both create-intent and orders
        huge_items = [{'price': 100, 'quantity': 1} for _ in range(55)]
        oversized_intent = self.client.post(
            '/api/payments/create-intent/',
            {'gateway_mode': 'UPI_QR', 'amount': 5500, 'items': huge_items},
            format='json',
        )
        self.assertEqual(oversized_intent.status_code, 400)

        oversized_order = self.client.post(
            '/api/orders/',
            {
                'customer_name': 'Flood',
                'customer_phone': '9876543210',
                'customer_email': 'flood@example.com',
                'street_address': '1 Rd',
                'city': 'Hosur',
                'pincode': '635109',
                'total_amount': 5500,
                'items': huge_items,
            },
            format='json',
        )
        self.assertEqual(oversized_order.status_code, 400)

        # 3. Anonymous actor cannot hijack another customer's verified payment_intent_id
        intent = self.client.post(
            '/api/payments/create-intent/',
            {'gateway_mode': 'COD', 'amount': 4999, 'customer_email': 'victim@example.com'},
            format='json',
        ).json()
        self.client.post(
            '/api/payments/verify/',
            {'intent_id': intent['intent_id'], 'hmac_signature': intent['hmac_signature']},
            format='json',
        )
        hijack = self.client.post(
            '/api/orders/',
            {
                'customer_name': 'Attacker',
                'customer_phone': '9999999999',
                'customer_email': 'attacker@example.com',
                'street_address': '2 Rd',
                'city': 'Hosur',
                'pincode': '635109',
                'total_amount': 4999,
                'payment_intent_id': intent['intent_id'],
            },
            format='json',
        )
        self.assertEqual(hijack.status_code, 403)
