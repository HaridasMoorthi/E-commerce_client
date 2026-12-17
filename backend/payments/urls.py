from django.urls import path
from .views import (
    AdminPaymentConfigView,
    AdminPaymentTransactionListView,
    AdminSettlePaymentView,
    CreatePaymentIntentView,
    PublicPaymentConfigView,
    VerifyPaymentView,
)

urlpatterns = [
    path('public-config/', PublicPaymentConfigView.as_view(), name='payments-public-config'),
    path('admin-config/', AdminPaymentConfigView.as_view(), name='payments-admin-config'),
    path('create-intent/', CreatePaymentIntentView.as_view(), name='payments-create-intent'),
    path('verify/', VerifyPaymentView.as_view(), name='payments-verify'),
    path('admin-transactions/', AdminPaymentTransactionListView.as_view(), name='payments-admin-transactions'),
    path('admin-settle/<str:intent_id>/', AdminSettlePaymentView.as_view(), name='payments-admin-settle'),
]
