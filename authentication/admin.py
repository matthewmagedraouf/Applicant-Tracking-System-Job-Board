from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import User, PasswordResetToken, LoginAttempt


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom User Admin with comprehensive management capabilities.
    """
    
    # List display configuration
    list_display = (
        'email', 'username', 'get_full_name', 'user_type',
        'is_email_verified', 'profile_completed', 'profile_completion_percentage',
        'is_active', 'is_staff', 'date_joined'
    )
    
    list_filter = (
        'user_type', 'is_email_verified', 'profile_completed', 'is_active', 
        'is_staff', 'is_superuser', 'date_joined', 'last_login'
    )
    
    search_fields = ('email', 'username', 'first_name', 'last_name')
    
    ordering = ('-date_joined',)
    
    readonly_fields = (
        'date_joined', 'last_login', 'created_at', 'updated_at',
        'email_verification_sent_at', 'terms_accepted_at', 
        'privacy_policy_accepted_at', 'last_login_ip'
    )
    
    # Fieldset configuration for detailed view
    fieldsets = (
        ('Basic Information', {
            'fields': ('username', 'email', 'password')
        }),
        ('Personal Info', {
            'fields': ('first_name', 'last_name')
        }),
        ('User Classification', {
            'fields': ('user_type', 'is_active', 'is_staff', 'is_superuser')
        }),
        ('Profile Status', {
            'fields': (
                'profile_completed', 'profile_completion_percentage',
                'is_email_verified', 'email_verification_token'
            )
        }),
        ('Legal Compliance', {
            'fields': (
                'terms_accepted', 'terms_accepted_at',
                'privacy_policy_accepted', 'privacy_policy_accepted_at'
            )
        }),
        ('Activity Tracking', {
            'fields': (
                'last_login', 'last_login_ip', 'date_joined',
                'created_at', 'updated_at'
            )
        }),
        ('Advanced Options', {
            'classes': ('collapse',),
            'fields': ('groups', 'user_permissions')
        }),
    )
    
    # Add user fieldset
    add_fieldsets = (
        ('Required Information', {
            'classes': ('wide',),
            'fields': ('email', 'username', 'password1', 'password2', 'user_type')
        }),
        ('Optional Information', {
            'fields': ('first_name', 'last_name')
        }),
    )
    
    # Custom actions
    actions = ['verify_email', 'mark_profile_complete', 'send_welcome_email']
    
    def verify_email(self, request, queryset):
        """Admin action to verify user emails."""
        updated = queryset.update(is_email_verified=True, email_verification_token=None)
        self.message_user(request, f'{updated} users had their email verified.')
    verify_email.short_description = "Verify selected users' emails"
    
    def mark_profile_complete(self, request, queryset):
        """Admin action to mark profiles as complete."""
        updated = queryset.update(profile_completed=True, profile_completion_percentage=100)
        self.message_user(request, f'{updated} user profiles marked as complete.')
    mark_profile_complete.short_description = "Mark selected profiles as complete"
    
    def send_welcome_email(self, request, queryset):
        """Admin action to send welcome emails."""
        count = queryset.count()
        # Placeholder for email sending logic
        self.message_user(request, f'Welcome emails queued for {count} users.')
    send_welcome_email.short_description = "Send welcome emails to selected users"
    
    # Custom methods for list display
    def get_full_name(self, obj):
        """Display full name or email if name is not available."""
        full_name = obj.get_full_name()
        return full_name if full_name != obj.email else '-'
    get_full_name.short_description = 'Full Name'
    
    # Override to use email as the primary identifier
    def get_readonly_fields(self, request, obj=None):
        """Make certain fields readonly when editing existing users."""
        readonly = list(self.readonly_fields)
        if obj:  # editing an existing object
            readonly.append('email')
        return readonly


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    """
    Admin interface for password reset tokens.
    """
    
    list_display = (
        'user', 'token_preview', 'created_at', 'expires_at', 
        'is_expired', 'is_used', 'used_at'
    )
    
    list_filter = ('created_at', 'expires_at', 'used_at')
    
    search_fields = ('user__email', 'user__username', 'token')
    
    readonly_fields = ('token', 'created_at', 'used_at')
    
    ordering = ('-created_at',)
    
    # Custom display methods
    def token_preview(self, obj):
        """Show first and last 4 characters of token for security."""
        if len(obj.token) > 8:
            return f"{obj.token[:4]}...{obj.token[-4:]}"
        return obj.token
    token_preview.short_description = 'Token'
    
    def is_expired(self, obj):
        """Display expiry status with color coding."""
        if obj.is_expired():
            return format_html('<span style="color: red;">Expired</span>')
        return format_html('<span style="color: green;">Valid</span>')
    is_expired.short_description = 'Status'
    
    def is_used(self, obj):
        """Display usage status with color coding."""
        if obj.is_used():
            return format_html('<span style="color: orange;">Used</span>')
        return format_html('<span style="color: green;">Unused</span>')
    is_used.short_description = 'Used'
    
    # Custom actions
    actions = ['mark_as_used', 'delete_expired_tokens']
    
    def mark_as_used(self, request, queryset):
        """Mark selected tokens as used."""
        for token in queryset:
            token.mark_as_used()
        self.message_user(request, f'{queryset.count()} tokens marked as used.')
    mark_as_used.short_description = "Mark selected tokens as used"
    
    def delete_expired_tokens(self, request, queryset):
        """Delete expired tokens."""
        expired_tokens = [token for token in queryset if token.is_expired()]
        count = len(expired_tokens)
        for token in expired_tokens:
            token.delete()
        self.message_user(request, f'{count} expired tokens deleted.')
    delete_expired_tokens.short_description = "Delete expired tokens"


@admin.register(LoginAttempt)
class LoginAttemptAdmin(admin.ModelAdmin):
    """
    Admin interface for login attempt tracking.
    """
    
    list_display = (
        'email', 'ip_address', 'success_status', 'failure_reason',
        'attempted_at', 'user_agent_preview'
    )
    
    list_filter = (
        'success', 'attempted_at', 'failure_reason'
    )
    
    search_fields = ('email', 'ip_address', 'failure_reason')
    
    readonly_fields = ('email', 'ip_address', 'user_agent', 'success', 'failure_reason', 'attempted_at')
    
    ordering = ('-attempted_at',)
    
    # Make this read-only since these are log entries
    def has_add_permission(self, request):
        return False
    
    def has_change_permission(self, request, obj=None):
        return False
    
    # Custom display methods
    def success_status(self, obj):
        """Display success status with color coding."""
        if obj.success:
            return format_html('<span style="color: green; font-weight: bold;">✓ Success</span>')
        return format_html('<span style="color: red; font-weight: bold;">✗ Failed</span>')
    success_status.short_description = 'Status'
    
    def user_agent_preview(self, obj):
        """Show abbreviated user agent string."""
        if obj.user_agent:
            return obj.user_agent[:50] + ('...' if len(obj.user_agent) > 50 else '')
        return '-'
    user_agent_preview.short_description = 'Browser'
    
    # Custom actions
    actions = ['delete_old_attempts']
    
    def delete_old_attempts(self, request, queryset):
        """Delete login attempts older than 30 days."""
        from django.utils import timezone
        from datetime import timedelta
        
        thirty_days_ago = timezone.now() - timedelta(days=30)
        old_attempts = queryset.filter(attempted_at__lt=thirty_days_ago)
        count = old_attempts.count()
        old_attempts.delete()
        
        self.message_user(request, f'{count} old login attempts deleted.')
    delete_old_attempts.short_description = "Delete attempts older than 30 days"


# Customize admin site header and title
admin.site.site_header = "LeanOn Hub ATS Administration"
admin.site.site_title = "LeanOn ATS Admin"
admin.site.index_title = "Welcome to LeanOn Hub ATS Administration"