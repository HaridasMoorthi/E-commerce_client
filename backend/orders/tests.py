from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from accounts.models import User


class OrderPerUserIsolationTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            email='admin@oldmoney.luxury',
            password='admin123',
            name='Store Admin',
        )
        self.user_a = User.objects.create_user(
            email='usera@gmail.com',
            password='password123',
            name='User A',
            phone='9876543210',
        )
        self.user_b = User.objects.create_user(
            email='userb@gmail.com',
            password='password123',
            name='User B',
            phone='9876543210',  # Deliberately same test phone to confirm zero phone leak
        )

    def _get_token(self, email, password):
        res = self.client.post(reverse('login'), {'email': email, 'password': password}, format='json')
        return res.data['tokens']['access']

    def test_customer_only_sees_own_orders_while_admin_sees_all(self):
        token_a = self._get_token('usera@gmail.com', 'password123')
        token_b = self._get_token('userb@gmail.com', 'password123')
        token_admin = self._get_token('admin@oldmoney.luxury', 'admin123')

        # Anonymous gets empty list
        anon_res = self.client.get(reverse('orders-list-create'))
        self.assertEqual(anon_res.data, [])

        # User A places order
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token_a}')
        create_res = self.client.post(reverse('orders-list-create'), {
            'order_id': 'OM-111111',
            'customer_name': 'User A',
            'customer_phone': '9876543210',
            'street_address': '10 Savile Row',
            'city': 'Mumbai',
            'pincode': '400001',
            'total_amount': '5999.00',
            'payment_mode': 'UPI',
            'items': [{'title': 'White Western Shirt', 'quantity': 1}],
        }, format='json')
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)

        # Client attempting to forge status='DELIVERED' on checkout gets coerced to 'CONFIRMED'
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token_a}')
        forged_res = self.client.post(reverse('orders-list-create'), {
            'order_id': 'OM-222222',
            'customer_name': 'User A',
            'customer_phone': '9876543210',
            'street_address': '10 Savile Row',
            'city': 'Mumbai',
            'pincode': '400001',
            'total_amount': '5999.00',
            'status': 'DELIVERED',
            'payment_mode': 'UPI',
            'items': [{'title': 'White Western Shirt', 'quantity': 1}],
        }, format='json')
        self.assertEqual(forged_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(forged_res.data['order']['status'], 'CONFIRMED')

        # Negative total_amount rejected
        bad_total = self.client.post(reverse('orders-list-create'), {
            'customer_name': 'User A',
            'customer_phone': '9876543210',
            'street_address': '10 Savile Row',
            'city': 'Mumbai',
            'pincode': '400001',
            'total_amount': '-500.00',
        }, format='json')
        self.assertEqual(bad_total.status_code, status.HTTP_400_BAD_REQUEST)

        # User A sees own order
        res_a = self.client.get(reverse('orders-list-create'))
        self.assertEqual({o['order_id'] for o in res_a.data}, {'OM-111111', 'OM-222222'})

        # User B sees 0 orders (even with matching phone!) & cannot track User A's order
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token_b}')
        res_b = self.client.get(reverse('orders-list-create'))
        self.assertEqual(res_b.data, [])
        track_b = self.client.get(reverse('order-tracking', kwargs={'identifier': 'OM-111111'}))
        self.assertEqual(track_b.status_code, status.HTTP_404_NOT_FOUND)

        # Customer cannot update order status
        patch_b = self.client.patch(
            reverse('order-detail-update', kwargs={'identifier': 'OM-111111'}),
            {'status': 'DELIVERED'},
            format='json',
        )
        self.assertEqual(patch_b.status_code, status.HTTP_403_FORBIDDEN)

        # Admin sees all orders and can update status to REACHING_SOON
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token_admin}')
        res_admin = self.client.get(reverse('orders-list-create'))
        self.assertEqual({o['order_id'] for o in res_admin.data}, {'OM-111111', 'OM-222222'})

        patch_admin = self.client.patch(
            reverse('order-detail-update', kwargs={'identifier': 'OM-111111'}),
            {'status': 'REACHING_SOON'},
            format='json',
        )
        self.assertEqual(patch_admin.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_admin.data['status'], 'REACHING_SOON')
