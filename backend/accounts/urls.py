from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import RegisterView, LoginView, ProfileView, GoogleAuthView, UsersListView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('google/', GoogleAuthView.as_view(), name='google_auth'),
    path('users/', UsersListView.as_view(), name='users-list'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
