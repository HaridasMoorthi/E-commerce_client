import os
import json
import urllib.parse
import urllib.request
from django.conf import settings
from django.core.cache import cache
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle, UserRateThrottle
from django.contrib.auth import authenticate
from django.db.models import Q
from django.db.models.functions import Lower
from .models import User
from .serializers import UserSerializer, RegisterSerializer, get_tokens_for_user
from orders.models import Order


def _no_store(response: Response) -> Response:
    response['Cache-Control'] = 'no-store, no-cache, must-revalidate, private'
    return response


class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, ScopedRateThrottle]
    throttle_scope = 'auth'

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            cache.delete('admin:users_list:default')
            tokens = get_tokens_for_user(user)
            return _no_store(Response({
                'message': 'Account created successfully',
                'user': UserSerializer(user).data,
                'tokens': tokens
            }, status=status.HTTP_201_CREATED))
        return _no_store(Response({
            'error': list(serializer.errors.values())[0][0] if serializer.errors else 'Registration failed'
        }, status=status.HTTP_400_BAD_REQUEST))

class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, ScopedRateThrottle]
    throttle_scope = 'auth'

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        password = request.data.get('password', '')

        if not email or not password:
            return Response({'error': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        # Authenticate with email
        user = authenticate(request, email=email, password=password)
        if user is None:
            # Fallback direct lookup for custom user model
            try:
                candidate = User.objects.get(email=email)
                if candidate.check_password(password):
                    user = candidate
            except User.DoesNotExist:
                pass

        if user is not None and user.is_active:
            tokens = get_tokens_for_user(user)
            return Response({
                'message': 'Sign in successful',
                'user': UserSerializer(user).data,
                'tokens': tokens
            }, status=status.HTTP_200_OK)

        return Response({'error': 'Invalid email address or password.'}, status=status.HTTP_401_UNAUTHORIZED)

class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return _no_store(Response({
            'user': UserSerializer(request.user).data
        }, status=status.HTTP_200_OK))

def _verify_google_id_token(id_token: str) -> dict | None:
    """Verify Google OAuth ID token against Google's tokeninfo endpoint with optional aud check."""
    if not id_token or len(id_token) < 20:
        return None
    expected_aud = (os.environ.get('GOOGLE_OAUTH_CLIENT_ID') or '').strip()
    try:
        req = urllib.request.Request(
            f"https://oauth2.googleapis.com/tokeninfo?id_token={urllib.parse.quote(id_token)}"
        )
        with urllib.request.urlopen(req, timeout=4) as resp:
            if resp.status == 200:
                payload = json.loads(resp.read().decode('utf-8'))
                if expected_aud and payload.get('aud') != expected_aud:
                    return None
                if payload.get('email_verified') in (True, 'true', 'True') and payload.get('email'):
                    return payload
    except Exception:
        return None
    return None


class GoogleAuthView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, ScopedRateThrottle]
    throttle_scope = 'auth'

    def post(self, request):
        email = request.data.get('email', '').strip().lower()
        name = request.data.get('name', 'Valued Client').strip()
        phone = request.data.get('phone', '').strip()
        id_token = request.data.get('id_token', '').strip()

        verified_claims = _verify_google_id_token(id_token) if id_token else None
        if verified_claims:
            email = verified_claims['email'].strip().lower()
            name = verified_claims.get('name', name or 'Valued Client').strip()

        if not email or '@' not in email:
            return Response({'error': 'Valid Google email is required.'}, status=status.HTTP_400_BAD_REQUEST)

        # In production (DEBUG=False), strictly require a verified Google/Firebase ID token
        if not settings.DEBUG and not verified_claims:
            return Response(
                {'error': 'Verified Google ID token is required.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        existing_user = User.objects.filter(email=email).first()
        if existing_user:
            # Block privilege escalation: staff/admin accounts can NEVER log in via Google auth
            if existing_user.is_staff or existing_user.role == 'admin':
                return Response(
                    {'error': 'Administrator accounts must authenticate with verified password credentials.'},
                    status=status.HTTP_403_FORBIDDEN
                )
            # Block takeover of existing password-protected customer accounts without a verified OAuth token
            if existing_user.has_usable_password() and not verified_claims:
                return Response(
                    {'error': 'This account is password-protected. Please sign in with your password.'},
                    status=status.HTTP_403_FORBIDDEN
                )

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'name': name or 'Valued Client',
                'phone': phone,
                'role': 'customer'
            }
        )

        # Ensure freshly created Google accounts have unusable password (only via verified OAuth / dev chooser)
        if created and user.has_usable_password():
            user.set_unusable_password()
            user.save(update_fields=['password'])

        # Update display name on existing customer accounts if previously blank
        if not created and name and (not user.name or user.name == 'Valued Client'):
            user.name = name
            user.save(update_fields=['name', 'updated_at'])

        tokens = get_tokens_for_user(user)
        return Response({
            'message': 'Google authentication successful',
            'user': UserSerializer(user).data,
            'tokens': tokens,
            'is_new_user': created
        }, status=status.HTTP_200_OK)


class UsersListView(APIView):
    """Strictly Admin-Only endpoint returning bounded accounts & order stats in O(1) SQL queries."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return _no_store(Response(
                {'error': 'Admin authorization required to view client directory.'},
                status=status.HTTP_403_FORBIDDEN
            ))

        search_q = (request.query_params.get('q') or '').strip()
        try:
            limit = max(1, min(500, int(request.query_params.get('limit', 200))))
        except (TypeError, ValueError):
            limit = 200

        users_qs = User.objects.all().order_by('-created_at')
        if search_q:
            users_qs = users_qs.filter(
                Q(email__icontains=search_q) | Q(name__icontains=search_q) | Q(phone__icontains=search_q)
            )
        users = list(users_qs[:limit])

        user_ids = [u.id for u in users]
        emails_lower = [u.email.lower() for u in users if u.email]

        stats_by_user: dict = {u.id: {'count': 0, 'spend': 0.0, 'seen_orders': set()} for u in users}
        email_to_uids: dict[str, list] = {}
        for u in users:
            if u.email:
                email_to_uids.setdefault(u.email.lower(), []).append(u.id)

        if user_ids or emails_lower:
            matching_orders = (
                Order.objects.annotate(email_norm=Lower('customer_email'))
                .filter(Q(user_id__in=user_ids) | Q(email_norm__in=emails_lower))
                .values('id', 'user_id', 'email_norm', 'total_amount')
            )
            for row in matching_orders:
                target_uids = set()
                if row['user_id'] in stats_by_user:
                    target_uids.add(row['user_id'])
                for uid in email_to_uids.get(row['email_norm'] or '', []):
                    target_uids.add(uid)
                for uid in target_uids:
                    bucket = stats_by_user[uid]
                    if row['id'] not in bucket['seen_orders']:
                        bucket['seen_orders'].add(row['id'])
                        bucket['count'] += 1
                        bucket['spend'] += float(row['total_amount'] or 0)

        results = []
        for u in users:
            bucket = stats_by_user[u.id]
            results.append({
                'id': str(u.id),
                'email': u.email,
                'name': u.name,
                'phone': u.phone,
                'role': u.role,
                'is_staff': u.is_staff,
                'created_at': u.created_at.isoformat() if u.created_at else None,
                'orders_count': bucket['count'],
                'total_spend': bucket['spend'],
            })

        return _no_store(Response({'users': results}, status=status.HTTP_200_OK))
