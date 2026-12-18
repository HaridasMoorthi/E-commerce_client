from decimal import Decimal
import random
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle, UserRateThrottle
from django.db import transaction
from django.db.models import Q
from .models import Order
from .serializers import OrderSerializer
from payments.models import PaymentTransaction


def _no_store(response: Response) -> Response:
    response['Cache-Control'] = 'no-store, no-cache, must-revalidate, private'
    return response


class OrderListCreateView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, ScopedRateThrottle]
    throttle_scope = 'orders'

    def get(self, request):
        user = request.user if request.user.is_authenticated else None

        # Only authenticated users or admins can query orders
        if not user:
            return _no_store(Response([]))

        try:
            limit = max(1, min(500, int(request.query_params.get('limit', 200))))
        except (TypeError, ValueError):
            limit = 200

        # If admin, return bounded atelier orders with single select_related join
        if user.is_staff or getattr(user, 'role', '') == 'admin':
            orders = Order.objects.select_related('user').all()[:limit]
            return _no_store(Response(OrderSerializer(orders, many=True).data))

        # Authenticated customer: strictly return ONLY this customer's own orders (matched by user or exact account email)
        q = Q(user=user)
        if user.email:
            q |= Q(customer_email__iexact=user.email)

        orders = Order.objects.select_related('user').filter(q).distinct()[:limit]
        return _no_store(Response(OrderSerializer(orders, many=True).data))

    def post(self, request):
        data = request.data.copy()

        # Security: never allow client payloads to forge order status, payment status, or ownership
        data['status'] = 'CONFIRMED'
        data.pop('user', None)
        data.pop('payment_status', None)
        data.pop('payment_reference', None)
        raw_intent_id = (data.pop('payment_intent_id', '') or '').strip()
        if isinstance(raw_intent_id, list):
            raw_intent_id = (raw_intent_id[0] if raw_intent_id else '').strip()

        raw_items = data.get('items', [])
        if raw_items is not None:
            if not isinstance(raw_items, list) or len(raw_items) > 50:
                return _no_store(Response(
                    {'error': 'Order items must be a list with at most 50 garments.'},
                    status=status.HTTP_400_BAD_REQUEST,
                ))

        try:
            amount_dec = Decimal(str(data.get('total_amount', 0))).quantize(Decimal('0.01'))
            if amount_dec <= Decimal('0.00'):
                return _no_store(Response({'error': 'Order total_amount must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST))
        except Exception:
            return _no_store(Response({'error': 'Invalid total_amount.'}, status=status.HTTP_400_BAD_REQUEST))

        linked_tx = None
        if raw_intent_id:
            linked_tx = PaymentTransaction.objects.filter(intent_id=raw_intent_id).first()
            if not linked_tx:
                return _no_store(Response({'error': 'Invalid payment_intent_id.'}, status=status.HTTP_400_BAD_REQUEST))
            if linked_tx.order_id is not None:
                return _no_store(Response({'error': 'Payment intent has already been bound to an order.'}, status=status.HTTP_409_CONFLICT))
            if linked_tx.status not in ('VERIFIED_PAID', 'PENDING_VERIFICATION', 'COD_DUE'):
                return _no_store(Response({'error': 'Payment intent must be verified before placing the order.'}, status=status.HTTP_400_BAD_REQUEST))

            # Ownership check for BOTH authenticated and guest checkout sessions
            req_email = (request.user.email if request.user.is_authenticated else str(data.get('customer_email') or '')).strip().lower()
            if linked_tx.customer_email and req_email != linked_tx.customer_email.lower():
                return _no_store(Response({'error': 'Payment intent belongs to another account.'}, status=status.HTTP_403_FORBIDDEN))

            if abs(linked_tx.amount - amount_dec) > Decimal('1.00'):
                return _no_store(Response({'error': 'Order total mismatch against verified payment intent.'}, status=status.HTTP_400_BAD_REQUEST))

            status_map = {
                'VERIFIED_PAID': 'PAID',
                'PENDING_VERIFICATION': 'VERIFICATION_PENDING',
                'COD_DUE': 'COD_DUE',
            }
            data['payment_status'] = status_map.get(linked_tx.status, 'PENDING')
            data['payment_reference'] = linked_tx.razorpay_payment_id or linked_tx.upi_utr or linked_tx.intent_id
            data['payment_intent_id'] = linked_tx.intent_id
            data['payment_mode'] = linked_tx.gateway_mode
        else:
            mode = str(data.get('payment_mode', 'COD')).strip().upper()
            data['payment_status'] = 'COD_DUE' if mode == 'COD' else 'PENDING'
            data['payment_reference'] = ''
            data['payment_intent_id'] = ''

        # Auto-generate Order ID if not provided
        if not data.get('order_id'):
            data['order_id'] = f"OM-{random.randint(100000, 999999)}"
        if not data.get('awb_number'):
            data['awb_number'] = f"OM-{random.randint(900000000, 999999999)}"

        if request.user.is_authenticated:
            data['user'] = request.user.id
            if not data.get('customer_name'):
                data['customer_name'] = request.user.name
            if not data.get('customer_email'):
                data['customer_email'] = request.user.email
            if not data.get('customer_phone') and request.user.phone:
                data['customer_phone'] = request.user.phone

        serializer = OrderSerializer(data=data)
        if serializer.is_valid():
            with transaction.atomic():
                order = serializer.save()
                if linked_tx:
                    linked_tx.order = order
                    linked_tx.save(update_fields=['order', 'updated_at'])
            return Response({
                'message': 'Order placed and securely saved to PostgreSQL database.',
                'order': OrderSerializer(order).data
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class OrderTrackingView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle, UserRateThrottle, ScopedRateThrottle]
    throttle_scope = 'tracking'

    def get(self, request, identifier):
        user = request.user if request.user.is_authenticated else None
        if not user:
            return _no_store(Response({'error': 'Sign in required to track orders.'}, status=status.HTTP_401_UNAUTHORIZED))

        clean_id = identifier.strip()
        order = Order.objects.select_related('user').filter(
            Q(order_id__iexact=clean_id) |
            Q(awb_number__iexact=clean_id)
        ).first()

        if not order:
            return _no_store(Response({'error': f'No order found matching "{identifier}"'}, status=status.HTTP_404_NOT_FOUND))

        is_admin = user.is_staff or getattr(user, 'role', '') == 'admin'
        is_owner = (
            (order.user_id == user.id)
            or (bool(user.email) and order.customer_email.lower() == user.email.lower())
        )

        if is_admin or is_owner:
            return _no_store(Response(OrderSerializer(order).data, status=status.HTTP_200_OK))

        return _no_store(Response({'error': f'No order found matching "{identifier}"'}, status=status.HTTP_404_NOT_FOUND))


class OrderDetailUpdateView(APIView):
    """Strictly Admin-Only endpoint to update shipment status / carrier / AWB with full serializer validation."""
    permission_classes = [IsAuthenticated]

    def patch(self, request, identifier):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return _no_store(Response({'error': 'Admin authorization required.'}, status=status.HTTP_403_FORBIDDEN))

        order = Order.objects.filter(order_id__iexact=identifier.strip()).first()
        if not order:
            return _no_store(Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND))

        allowed_fields = ('status', 'awb_number', 'carrier')
        patch_data = {k: request.data[k] for k in allowed_fields if k in request.data}
        if patch_data:
            serializer = OrderSerializer(order, data=patch_data, partial=True)
            if not serializer.is_valid():
                return _no_store(Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST))
            order = serializer.save()

        return _no_store(Response(OrderSerializer(order).data, status=status.HTTP_200_OK))
