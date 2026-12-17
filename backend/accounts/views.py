import json
import urllib.parse
import urllib.request
from django.conf import settings
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from django.contrib.auth import authenticate
from django.db.models import Q, Sum
from .models import User
from .serializers import UserSerializer, RegisterSerializer, get_tokens_for_user
from orders.models import Order

class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            tokens = get_tokens_for_user(user)
            return Response({
                'message': 'Account created successfully',
                'user': UserSerializer(user).data,
                'tokens': tokens
            }, status=status.HTTP_201_CREATED)
        return Response({
            'error': list(serializer.errors.values())[0][0] if serializer.errors else 'Registration failed'
        }, status=status.HTTP_400_BAD_REQUEST)

class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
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
        return Response({
            'user': UserSerializer(request.user).data
        }, status=status.HTTP_200_OK)

def _verify_google_id_token(id_token: str) -> dict | None:
    """Verify Google/Firebase OAuth ID token against Google's tokeninfo endpoint."""
    if not id_token or len(id_token) < 20:
        return None
    try:
        req = urllib.request.Request(
            f"https://oauth2.googleapis.com/tokeninfo?id_token={urllib.parse.quote(id_token)}"
        )
        with urllib.request.urlopen(req, timeout=4) as resp:
            if resp.status == 200:
                payload = json.loads(resp.read().decode('utf-8'))
                if payload.get('email_verified') in (True, 'true', 'True') and payload.get('email'):
                    return payload
    except Exception:
        return None
    return None


class GoogleAuthView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'

    def post(self, request):
        import urllib.parse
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
    """Strictly Admin-Only endpoint returning all registered accounts & order stats."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return Response(
                {'error': 'Admin authorization required to view client directory.'},
                status=status.HTTP_403_FORBIDDEN
            )

        users = User.objects.all().order_by('-created_at')
        results = []
        for u in users:
            user_orders = Order.objects.filter(
                Q(user=u) | Q(customer_email__iexact=u.email)
            ).distinct()
            total_spend = user_orders.aggregate(total=Sum('total_amount'))['total'] or 0
            results.append({
                'id': str(u.id),
                'email': u.email,
                'name': u.name,
                'phone': u.phone,
                'role': u.role,
                'is_staff': u.is_staff,
                'created_at': u.created_at.isoformat() if u.created_at else None,
                'orders_count': user_orders.count(),
                'total_spend': float(total_spend),
            })

        return Response({'users': results}, status=status.HTTP_200_OK)
