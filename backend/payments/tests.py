import hashlib
import hmac
import os
from unittest.mock import patch
from django.test import TestCase
from rest_framework.test import APIClient
from accounts.models import User
from orders.models import Order
from .models import MerchantPaymentSettings, PaymentTransaction


class PaymentSecurityGatewayTests(TestCase):
    def setUp(self):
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
