from django.urls import path
from .views import OrderListCreateView, OrderTrackingView, OrderDetailUpdateView

urlpatterns = [
    path('', OrderListCreateView.as_view(), name='orders-list-create'),
    path('track/<str:identifier>/', OrderTrackingView.as_view(), name='order-tracking'),
    path('<str:identifier>/', OrderDetailUpdateView.as_view(), name='order-detail-update'),
]
