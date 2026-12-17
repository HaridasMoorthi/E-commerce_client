import random
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.db.models import Q
from .models import Order
from .serializers import OrderSerializer

class OrderListCreateView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user = request.user if request.user.is_authenticated else None

        # Only authenticated users or admins can query orders
        if not user:
            return Response([])

        # If admin, return all atelier orders
        if user.is_staff or getattr(user, 'role', '') == 'admin':
            orders = Order.objects.all()
            return Response(OrderSerializer(orders, many=True).data)

        # Authenticated customer: strictly return ONLY this customer's own orders (matched by user or exact account email)
        q = Q(user=user)
        if user.email:
            q |= Q(customer_email__iexact=user.email)

        orders = Order.objects.filter(q).distinct()
        return Response(OrderSerializer(orders, many=True).data)

    def post(self, request):
        data = request.data.copy()

        # Security: never allow client payloads to forge order status, AWB, or ownership
        data['status'] = 'CONFIRMED'
        data.pop('user', None)

        try:
            amount_val = float(data.get('total_amount', 0))
            if amount_val <= 0:
                return Response({'error': 'Order total_amount must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST)
        except (TypeError, ValueError):
            return Response({'error': 'Invalid total_amount.'}, status=status.HTTP_400_BAD_REQUEST)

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
            order = serializer.save()
            return Response({
                'message': 'Order placed and securely saved to PostgreSQL database.',
                'order': OrderSerializer(order).data
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class OrderTrackingView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, identifier):
        user = request.user if request.user.is_authenticated else None
        if not user:
            return Response({'error': 'Sign in required to track orders.'}, status=status.HTTP_401_UNAUTHORIZED)

        clean_id = identifier.strip()
        order = Order.objects.filter(
            Q(order_id__iexact=clean_id) |
            Q(awb_number__iexact=clean_id)
        ).first()

        if not order:
            return Response({'error': f'No order found matching "{identifier}"'}, status=status.HTTP_404_NOT_FOUND)

        is_admin = user.is_staff or getattr(user, 'role', '') == 'admin'
        is_owner = (
            (order.user_id == user.id)
            or (bool(user.email) and order.customer_email.lower() == user.email.lower())
        )

        if is_admin or is_owner:
            return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)

        return Response({'error': f'No order found matching "{identifier}"'}, status=status.HTTP_404_NOT_FOUND)


class OrderDetailUpdateView(APIView):
    """Strictly Admin-Only endpoint to update shipment status / carrier / AWB."""
    permission_classes = [IsAuthenticated]

    def patch(self, request, identifier):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return Response({'error': 'Admin authorization required.'}, status=status.HTTP_403_FORBIDDEN)

        order = Order.objects.filter(order_id__iexact=identifier.strip()).first()
        if not order:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        allowed_fields = ['status', 'awb_number', 'carrier']
        updated = False
        for field in allowed_fields:
            if field in request.data:
                setattr(order, field, request.data[field])
                updated = True

        if updated:
            order.save()

        return Response(OrderSerializer(order).data, status=status.HTTP_200_OK)
