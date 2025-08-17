from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import EmailValidator
from django.utils import timezone


class User(AbstractUser):
    """
    Extended User model for LeanOn Hub ATS system.
    Built on Django's AbstractUser for maximum compatibility.
    """
    
    # Override email to make it required and unique
    email = models.EmailField(
        unique=True, 
        validators=[EmailValidator()],
        help_text='Required. Enter a valid email address.'
    )
    
    # User type and status
    USER_TYPES = (
        ('candidate', 'Candidate'),
        ('recruiter', 'Recruiter'),
        ('admin', 'Administrator'),
    )
    
    user_type = models.CharField(
        max_length=20, 
        choices=USER_TYPES, 
        default='candidate',
        help_text='Type of user account'
    )
    
    # Email verification
    is_email_verified = models.BooleanField(
        default=False,
        help_text='Whether the user has verified their email address'
    )
    
    email_verification_token = models.CharField(
        max_length=100, 
        blank=True, 
        null=True,
        help_text='Token for email verification'
    )
    
    email_verification_sent_at = models.DateTimeField(
        blank=True, 
        null=True,
        help_text='When the email verification was sent'
    )
    
    # Profile completion tracking
    profile_completed = models.BooleanField(
        default=False,
        help_text='Whether the user has completed their profile'
    )
    
    profile_completion_percentage = models.PositiveIntegerField(
        default=0,
        help_text='Percentage of profile completion (0-100)'
    )
    
    # Account activity
    last_login_ip = models.GenericIPAddressField(
        blank=True, 
        null=True,
        help_text='IP address of last login'
    )
    
    # Terms and privacy
    terms_accepted = models.BooleanField(
        default=False,
        help_text='Whether user accepted terms of service'
    )
    
    terms_accepted_at = models.DateTimeField(
        blank=True, 
        null=True,
        help_text='When terms were accepted'
    )
    
    privacy_policy_accepted = models.BooleanField(
        default=False,
        help_text='Whether user accepted privacy policy'
    )
    
    privacy_policy_accepted_at = models.DateTimeField(
        blank=True, 
        null=True,
        help_text='When privacy policy was accepted'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Make email the unique identifier for login
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']  # Remove email from required fields since it's the USERNAME_FIELD
    
    class Meta:
        db_table = 'auth_users'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        indexes = [
            models.Index(fields=['email']),
            models.Index(fields=['user_type']),
            models.Index(fields=['is_email_verified']),
            models.Index(fields=['profile_completed']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return f"{self.email} ({self.get_user_type_display()})"
    
    def get_full_name(self):
        """Return the first_name plus the last_name, with a space in between."""
        full_name = f"{self.first_name} {self.last_name}".strip()
        return full_name if full_name else self.email
    
    def is_candidate(self):
        """Check if user is a candidate."""
        return self.user_type == 'candidate'
    
    def is_recruiter(self):
        """Check if user is a recruiter."""
        return self.user_type == 'recruiter'
    
    def is_admin_user(self):
        """Check if user is an admin."""
        return self.user_type == 'admin'
    
    def mark_email_verified(self):
        """Mark email as verified and clear verification token."""
        self.is_email_verified = True
        self.email_verification_token = None
        self.email_verification_sent_at = None
        self.save(update_fields=['is_email_verified', 'email_verification_token', 'email_verification_sent_at'])
    
    def accept_terms_and_privacy(self):
        """Mark terms and privacy policy as accepted."""
        now = timezone.now()
        self.terms_accepted = True
        self.terms_accepted_at = now
        self.privacy_policy_accepted = True
        self.privacy_policy_accepted_at = now
        self.save(update_fields=['terms_accepted', 'terms_accepted_at', 'privacy_policy_accepted', 'privacy_policy_accepted_at'])


class PasswordResetToken(models.Model):
    """
    Token for password reset functionality.
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='password_reset_tokens')
    token = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    used_at = models.DateTimeField(blank=True, null=True)
    expires_at = models.DateTimeField()
    
    class Meta:
        db_table = 'password_reset_tokens'
        indexes = [
            models.Index(fields=['token']),
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['expires_at']),
        ]
    
    def __str__(self):
        return f"Password reset token for {self.user.email}"
    
    def is_expired(self):
        """Check if the token is expired."""
        return timezone.now() > self.expires_at
    
    def is_used(self):
        """Check if the token has been used."""
        return self.used_at is not None
    
    def mark_as_used(self):
        """Mark token as used."""
        self.used_at = timezone.now()
        self.save(update_fields=['used_at'])


class LoginAttempt(models.Model):
    """
    Track login attempts for security purposes.
    """
    email = models.EmailField()
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField(blank=True)
    success = models.BooleanField(default=False)
    failure_reason = models.CharField(max_length=100, blank=True)
    attempted_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'login_attempts'
        indexes = [
            models.Index(fields=['email', 'attempted_at']),
            models.Index(fields=['ip_address', 'attempted_at']),
            models.Index(fields=['success']),
        ]
    
    def __str__(self):
        status = "Success" if self.success else f"Failed ({self.failure_reason})"
        return f"{self.email} from {self.ip_address} - {status}"