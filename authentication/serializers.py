from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import timedelta
import secrets
import string

from .models import User, PasswordResetToken


class UserRegistrationSerializer(serializers.ModelSerializer):
    """
    Simplified serializer for user registration - only email and password required.
    Profile completion is handled separately after registration.
    """
    email = serializers.EmailField(
        required=True,
        validators=[UniqueValidator(queryset=User.objects.all())]
    )
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    password_confirm = serializers.CharField(
        write_only=True, 
        required=True,
        style={'input_type': 'password'}
    )

    class Meta:
        model = User
        fields = ['email', 'password', 'password_confirm']

    def validate(self, attrs):
        """Validate password confirmation."""
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({
                "password": "Password fields didn't match."
            })
        return attrs

    def create(self, validated_data):
        """Create user with simplified registration flow."""
        # Remove password_confirm from validated_data
        validated_data.pop('password_confirm', None)
        
        # Create user with email as username and default settings
        user = User.objects.create_user(
            username=validated_data['email'],  # Use email as username
            email=validated_data['email'],
            password=validated_data['password'],
            user_type='candidate',  # Auto-assign as candidate
            profile_completed=False,  # Profile must be completed separately
            # Set default names to empty - will be filled during profile completion
            first_name='',
            last_name=''
        )
        
        # Generate email verification token
        user.email_verification_token = self.generate_verification_token()
        user.email_verification_sent_at = timezone.now()
        user.save()
        
        # Create ProfileCompletion record with 0% completion
        self.create_profile_completion(user)
        
        return user
    
    def create_profile_completion(self, user):
        """Create initial ProfileCompletion record for the user."""
        from candidates.models import ProfileCompletion
        
        ProfileCompletion.objects.create(
            user=user,
            personal_info_complete=False,
            contact_info_complete=False,
            professional_info_complete=False,
            work_experience_complete=False,
            education_complete=False,
            skills_complete=False,
            leadership_experience_complete=False,
            certifications_complete=False,
            attachments_complete=False,
            overall_completion_percentage=0,
            profile_quality_score=0
        )

    def generate_verification_token(self):
        """Generate a secure verification token."""
        alphabet = string.ascii_letters + string.digits
        return ''.join(secrets.choice(alphabet) for _ in range(32))


class UserLoginSerializer(serializers.Serializer):
    """
    Serializer for user login with email and password.
    """
    email = serializers.EmailField(required=True)
    password = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    remember_me = serializers.BooleanField(default=False)

    def validate(self, attrs):
        """Validate user credentials."""
        email = attrs.get('email')
        password = attrs.get('password')

        if email and password:
            # Try to authenticate with email as username
            user = authenticate(
                request=self.context.get('request'),
                username=email,
                password=password
            )

            if not user:
                raise serializers.ValidationError(
                    'Unable to log in with provided credentials.',
                    code='authorization'
                )

            if not user.is_active:
                raise serializers.ValidationError(
                    'User account is disabled.',
                    code='authorization'
                )

            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError(
                'Must include "email" and "password".',
                code='authorization'
            )


class EmailVerificationSerializer(serializers.Serializer):
    """
    Serializer for email verification.
    """
    token = serializers.CharField(required=True)

    def validate_token(self, value):
        """Validate verification token."""
        try:
            user = User.objects.get(
                email_verification_token=value,
                is_email_verified=False
            )
            
            # Check if token is expired (24 hours)
            if user.email_verification_sent_at:
                expiry_time = user.email_verification_sent_at + timedelta(hours=24)
                if timezone.now() > expiry_time:
                    raise serializers.ValidationError(
                        'Verification token has expired. Please request a new one.'
                    )
            
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError('Invalid verification token.')

    def save(self):
        """Mark user as verified."""
        token = self.validated_data['token']
        user = User.objects.get(email_verification_token=token)
        user.mark_email_verified()
        return user


class PasswordResetRequestSerializer(serializers.Serializer):
    """
    Serializer for password reset request.
    """
    email = serializers.EmailField(required=True)

    def validate_email(self, value):
        """Validate that user exists with this email."""
        try:
            user = User.objects.get(email=value, is_active=True)
            return value
        except User.DoesNotExist:
            # Don't reveal whether user exists for security
            return value

    def save(self):
        """Create password reset token."""
        email = self.validated_data['email']
        try:
            user = User.objects.get(email=email, is_active=True)
            
            # Invalidate existing tokens
            PasswordResetToken.objects.filter(
                user=user,
                used_at__isnull=True
            ).update(used_at=timezone.now())
            
            # Create new token
            token = PasswordResetToken.objects.create(
                user=user,
                token=self.generate_reset_token(),
                expires_at=timezone.now() + timedelta(hours=1)  # 1 hour expiry
            )
            return token
        except User.DoesNotExist:
            # Return None but don't raise error for security
            return None

    def generate_reset_token(self):
        """Generate a secure reset token."""
        alphabet = string.ascii_letters + string.digits
        return ''.join(secrets.choice(alphabet) for _ in range(32))


class PasswordResetConfirmSerializer(serializers.Serializer):
    """
    Serializer for password reset confirmation.
    """
    token = serializers.CharField(required=True)
    new_password = serializers.CharField(
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )

    def validate(self, attrs):
        """Validate token and password confirmation."""
        token_value = attrs.get('token')
        new_password = attrs.get('new_password')
        new_password_confirm = attrs.get('new_password_confirm')

        # Validate password confirmation
        if new_password != new_password_confirm:
            raise serializers.ValidationError({
                "new_password": "Password fields didn't match."
            })

        # Validate token
        try:
            token = PasswordResetToken.objects.get(
                token=token_value,
                used_at__isnull=True
            )
            
            if token.is_expired():
                raise serializers.ValidationError({
                    "token": "Reset token has expired. Please request a new one."
                })
            
            attrs['reset_token'] = token
            return attrs
        except PasswordResetToken.DoesNotExist:
            raise serializers.ValidationError({
                "token": "Invalid reset token."
            })

    def save(self):
        """Reset user password and mark token as used."""
        token = self.validated_data['reset_token']
        new_password = self.validated_data['new_password']
        
        user = token.user
        user.set_password(new_password)
        user.save()
        
        token.mark_as_used()
        return user


class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer for changing password (authenticated users).
    """
    old_password = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )
    new_password = serializers.CharField(
        required=True,
        validators=[validate_password],
        style={'input_type': 'password'}
    )
    new_password_confirm = serializers.CharField(
        required=True,
        style={'input_type': 'password'}
    )

    def validate_old_password(self, value):
        """Validate old password."""
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError('Old password is incorrect.')
        return value

    def validate(self, attrs):
        """Validate password confirmation."""
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError({
                "new_password": "Password fields didn't match."
            })
        return attrs

    def save(self):
        """Change user password."""
        user = self.context['request'].user
        new_password = self.validated_data['new_password']
        user.set_password(new_password)
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    """
    Serializer for user profile information with profile completion details.
    """
    full_name = serializers.SerializerMethodField()
    profile_photo = serializers.SerializerMethodField()
    profile_completion_percentage = serializers.IntegerField(read_only=True)
    profile_completion_details = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name', 'profile_photo',
            'user_type', 'is_email_verified', 'profile_completed',
            'profile_completion_percentage', 'profile_completion_details',
            'last_login', 'date_joined'
        ]
        read_only_fields = [
            'id', 'email', 'username', 'user_type', 'is_email_verified',
            'profile_completed', 'profile_completion_percentage', 
            'profile_completion_details', 'last_login', 'date_joined'
        ]

    def get_full_name(self, obj):
        """Get user's full name."""
        return obj.get_full_name()
    
    def get_profile_photo(self, obj):
        """Get user's profile photo from PersonalInfo."""
        try:
            from candidates.models import PersonalInfo
            personal_info = PersonalInfo.objects.get(user=obj)
            return personal_info.profile_photo if personal_info.profile_photo else None
        except PersonalInfo.DoesNotExist:
            return None
    
    def get_profile_completion_details(self, obj):
        """Get detailed profile completion status."""
        try:
            completion = obj.profile_completion
            return {
                'personal_info_complete': completion.personal_info_complete,
                'contact_info_complete': completion.contact_info_complete,
                'professional_info_complete': completion.professional_info_complete,
                'work_experience_complete': completion.work_experience_complete,
                'education_complete': completion.education_complete,
                'skills_complete': completion.skills_complete,
                'leadership_experience_complete': completion.leadership_experience_complete,
                'certifications_complete': completion.certifications_complete,
                'attachments_complete': completion.attachments_complete,
                'overall_completion_percentage': completion.overall_completion_percentage,
                'profile_quality_score': completion.profile_quality_score
            }
        except AttributeError:
            # If ProfileCompletion doesn't exist, return default
            return {
                'personal_info_complete': False,
                'contact_info_complete': False,
                'professional_info_complete': False,
                'work_experience_complete': False,
                'education_complete': False,
                'skills_complete': False,
                'leadership_experience_complete': False,
                'certifications_complete': False,
                'attachments_complete': False,
                'overall_completion_percentage': 0,
                'profile_quality_score': 0
            }


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user profile.
    """
    class Meta:
        model = User
        fields = ['first_name', 'last_name']

    def update(self, instance, validated_data):
        """Update user instance."""
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.save()
        return instance


class ResendVerificationSerializer(serializers.Serializer):
    """
    Serializer for resending email verification.
    """
    email = serializers.EmailField(required=True)

    def validate_email(self, value):
        """Validate that user exists and is not verified."""
        try:
            user = User.objects.get(email=value)
            if user.is_email_verified:
                raise serializers.ValidationError(
                    'This email address is already verified.'
                )
            return value
        except User.DoesNotExist:
            raise serializers.ValidationError(
                'No user found with this email address.'
            )

    def save(self):
        """Resend verification email."""
        email = self.validated_data['email']
        user = User.objects.get(email=email)
        
        # Generate new token
        alphabet = string.ascii_letters + string.digits
        user.email_verification_token = ''.join(secrets.choice(alphabet) for _ in range(32))
        user.email_verification_sent_at = timezone.now()
        user.save()
        
        return user