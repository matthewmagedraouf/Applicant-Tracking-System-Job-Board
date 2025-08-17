from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from django.contrib.auth import login
from django.utils import timezone
from django.conf import settings
import logging

from .models import User, LoginAttempt
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, EmailVerificationSerializer,
    PasswordResetRequestSerializer, PasswordResetConfirmSerializer,
    ChangePasswordSerializer, UserProfileSerializer, UserUpdateSerializer,
    ResendVerificationSerializer
)

logger = logging.getLogger(__name__)


def get_client_ip(request):
    """Get client IP address from request."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def log_login_attempt(email, request, success=True, failure_reason=''):
    """Log login attempt for security monitoring."""
    try:
        LoginAttempt.objects.create(
            email=email,
            ip_address=get_client_ip(request),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
            success=success,
            failure_reason=failure_reason
        )
    except Exception as e:
        logger.error(f"Failed to log login attempt: {e}")


def get_tokens_for_user(user, remember_me=False):
    """Generate JWT tokens for user."""
    refresh = RefreshToken.for_user(user)
    
    # Set longer expiry for remember me
    if remember_me:
        refresh.set_exp(lifetime=settings.SIMPLE_JWT.get('REFRESH_TOKEN_LIFETIME') * 7)  # 7x longer
    
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class UserRegistrationView(APIView):
    """
    User registration endpoint.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Log successful registration
            logger.info(f"New user registered: {user.email}")
            
            # Generate tokens (user will still need to verify email)
            tokens = get_tokens_for_user(user)
            
            return Response({
                'message': 'Registration successful. Please complete your profile to apply for jobs.',
                'user': UserProfileSerializer(user).data,
                'tokens': tokens,
                'email_verification_required': not user.is_email_verified,
                'profile_completion_required': True,
                'next_step': 'complete_profile'
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Custom JWT token obtain view with enhanced security and logging.
    """
    
    def post(self, request, *args, **kwargs):
        serializer = UserLoginSerializer(data=request.data, context={'request': request})
        
        if serializer.is_valid():
            user = serializer.validated_data['user']
            remember_me = serializer.validated_data.get('remember_me', False)
            
            # Update last login IP
            user.last_login_ip = get_client_ip(request)
            user.last_login = timezone.now()
            user.save(update_fields=['last_login_ip', 'last_login'])
            
            # Generate tokens
            tokens = get_tokens_for_user(user, remember_me)
            
            # Log successful login
            log_login_attempt(user.email, request, success=True)
            logger.info(f"User logged in: {user.email}")
            
            return Response({
                'message': 'Login successful',
                'user': UserProfileSerializer(user).data,
                'tokens': tokens,
                'email_verification_required': not user.is_email_verified
            }, status=status.HTTP_200_OK)
        
        # Log failed login attempt
        email = request.data.get('email', '')
        if email:
            log_login_attempt(email, request, success=False, failure_reason='Invalid credentials')
        
        return Response({
            'error': 'Invalid credentials',
            'message': 'Please check your email and password and try again.'
        }, status=status.HTTP_401_UNAUTHORIZED)


class CustomTokenRefreshView(TokenRefreshView):
    """
    Custom JWT token refresh view with enhanced error handling.
    """
    
    def post(self, request, *args, **kwargs):
        try:
            response = super().post(request, *args, **kwargs)
            if response.status_code == 200:
                logger.info(f"Token refreshed for IP: {get_client_ip(request)}")
            return response
        except TokenError as e:
            logger.warning(f"Token refresh failed: {e}")
            return Response({
                'error': 'Token refresh failed',
                'message': 'Please log in again.'
            }, status=status.HTTP_401_UNAUTHORIZED)


class EmailVerificationView(APIView):
    """
    Email verification endpoint.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = EmailVerificationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            logger.info(f"Email verified for user: {user.email}")
            
            return Response({
                'message': 'Email verified successfully',
                'user': UserProfileSerializer(user).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ResendVerificationView(APIView):
    """
    Resend email verification endpoint.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = ResendVerificationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            logger.info(f"Verification email resent to: {user.email}")
            
            return Response({
                'message': 'Verification email sent. Please check your inbox.'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetRequestView(APIView):
    """
    Password reset request endpoint.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if serializer.is_valid():
            reset_token = serializer.save()
            
            # Always return success for security (don't reveal if email exists)
            return Response({
                'message': 'If your email address exists in our database, you will receive a password reset email shortly.'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(APIView):
    """
    Password reset confirmation endpoint.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            logger.info(f"Password reset for user: {user.email}")
            
            return Response({
                'message': 'Password reset successful. You can now log in with your new password.'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ChangePasswordView(APIView):
    """
    Change password endpoint for authenticated users.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.save()
            logger.info(f"Password changed for user: {user.email}")
            
            return Response({
                'message': 'Password changed successfully'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(APIView):
    """
    User profile endpoint for authenticated users.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Get current user profile."""
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        """Update current user profile."""
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            user = serializer.save()
            logger.info(f"Profile updated for user: {user.email}")
            
            return Response({
                'message': 'Profile updated successfully',
                'user': UserProfileSerializer(user).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LogoutView(APIView):
    """
    Logout endpoint to blacklist refresh token.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
                
                logger.info(f"User logged out: {request.user.email}")
                return Response({
                    'message': 'Successfully logged out'
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Refresh token is required'
                }, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            logger.error(f"Logout error: {e}")
            return Response({
                'error': 'Invalid token'
            }, status=status.HTTP_400_BAD_REQUEST)


class CheckAuthView(APIView):
    """
    Check if user is authenticated and return profile.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        """Check authentication status."""
        return Response({
            'authenticated': True,
            'user': UserProfileSerializer(request.user).data
        }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def health_check(request):
    """
    Health check endpoint for monitoring.
    """
    return Response({
        'status': 'healthy',
        'timestamp': timezone.now().isoformat(),
        'version': '1.0.0'
    }, status=status.HTTP_200_OK)


# Custom exception handler for better error responses
def custom_exception_handler(exc, context):
    """
    Custom exception handler for authentication errors.
    """
    from rest_framework.views import exception_handler
    
    response = exception_handler(exc, context)
    
    if response is not None:
        custom_response_data = {
            'error': True,
            'message': 'An error occurred',
            'details': response.data
        }
        
        # Customize specific error messages
        if response.status_code == 401:
            custom_response_data['message'] = 'Authentication required'
        elif response.status_code == 403:
            custom_response_data['message'] = 'Permission denied'
        elif response.status_code == 404:
            custom_response_data['message'] = 'Resource not found'
        elif response.status_code == 400:
            custom_response_data['message'] = 'Invalid request data'
        
        response.data = custom_response_data
    
    return response