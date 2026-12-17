from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import User


class AuthAndAdminUsersIsolationTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            email='admin@oldmoney.luxury',
            password='admin123',
            name='Store Admin',
        )

    def test_public_register_and_google_auth_create_customers_only(self):
        reg_res = self.client.post(reverse('register'), {
            'name': 'Priya Sharma',
            'email': 'priya@example.com',
            'phone': '+91 98111 22233',
            'password': 'password123',
        }, format='json')
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(reg_res.data['user']['role'], 'customer')
        self.assertIn('access', reg_res.data['tokens'])

        google_res = self.client.post(reverse('google_auth'), {
            'name': 'Arjun Mehta',
            'email': 'arjun@gmail.com',
        }, format='json')
        self.assertEqual(google_res.status_code, status.HTTP_200_OK)
        self.assertEqual(google_res.data['user']['role'], 'customer')
        self.assertIn('access', google_res.data['tokens'])

    def test_only_admin_can_list_all_users(self):
        cust_res = self.client.post(reverse('register'), {
            'name': 'Normal Customer',
            'email': 'cust@example.com',
            'password': 'password123',
        }, format='json')
        cust_token = cust_res.data['tokens']['access']

        # Unauthenticated rejected
        anon_list = self.client.get(reverse('users-list'))
        self.assertEqual(anon_list.status_code, status.HTTP_401_UNAUTHORIZED)

        # Customer rejected (403)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {cust_token}')
        cust_list = self.client.get(reverse('users-list'))
        self.assertEqual(cust_list.status_code, status.HTTP_403_FORBIDDEN)

        # Admin succeeds and sees registered users
        login_res = self.client.post(reverse('login'), {
            'email': 'admin@oldmoney.luxury',
            'password': 'admin123',
        }, format='json')
        admin_token = login_res.data['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
        admin_list = self.client.get(reverse('users-list'))
        self.assertEqual(admin_list.status_code, status.HTTP_200_OK)
        emails = [u['email'] for u in admin_list.data['users']]
        self.assertIn('cust@example.com', emails)
        self.assertIn('admin@oldmoney.luxury', emails)
