from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from .models import (
    PersonalInfo, ContactInfo, ProfessionalInfo, WorkExperience, 
    Education, Skill, LeadershipExperience, Certification, 
    ProfileAttachment, ProfileCompletion
)


# Inline admin classes for related models
class WorkExperienceInline(admin.TabularInline):
    """Inline editing for work experiences."""
    model = WorkExperience
    extra = 1
    fields = ('company_name', 'job_title', 'start_date', 'end_date', 'is_current_job', 'display_order')
    ordering = ['display_order', '-start_date']


class EducationInline(admin.TabularInline):
    """Inline editing for education entries."""
    model = Education
    extra = 1
    fields = ('degree_type', 'field_of_study', 'institution_name', 'start_date', 'end_date', 'display_order')
    ordering = ['display_order', '-end_date']


class SkillInline(admin.TabularInline):
    """Inline editing for skills."""
    model = Skill
    extra = 1
    fields = ('skill_name', 'skill_category', 'proficiency_level', 'interest_level', 'years_of_experience')


class CertificationInline(admin.TabularInline):
    """Inline editing for certifications."""
    model = Certification
    extra = 1
    fields = ('certification_name', 'issuing_organization', 'issue_date', 'expiry_date', 'never_expires')
    ordering = ['-issue_date']


class ProfileAttachmentInline(admin.TabularInline):
    """Inline editing for profile attachments."""
    model = ProfileAttachment
    extra = 1
    fields = ('file_type', 'file', 'description', 'is_primary')


@admin.register(PersonalInfo)
class PersonalInfoAdmin(admin.ModelAdmin):
    """
    Admin interface for Personal Information.
    """
    
    list_display = (
        'get_user_email', 'full_name', 'birth_date', 'age', 'gender', 
        'nationality', 'marital_status', 'owns_car', 'updated_at'
    )
    
    list_filter = (
        'gender', 'nationality', 'marital_status', 'military_service', 
        'owns_car', 'has_driving_license', 'updated_at'
    )
    
    search_fields = ('user__email', 'first_name', 'middle_name', 'last_name', 'nationality')
    
    readonly_fields = ('created_at', 'updated_at', 'age')
    
    fieldsets = (
        ('User Association', {
            'fields': ('user',)
        }),
        ('Profile Photo', {
            'fields': ('profile_photo',)
        }),
        ('Name Information', {
            'fields': ('first_name', 'middle_name', 'last_name')
        }),
        ('Personal Details', {
            'fields': (
                'birth_date', 'gender', 'nationality', 'marital_status', 
                'military_service', 'dependents'
            )
        }),
        ('Transportation', {
            'fields': ('owns_car', 'has_driving_license')
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'


@admin.register(ContactInfo)
class ContactInfoAdmin(admin.ModelAdmin):
    """
    Admin interface for Contact Information.
    """
    
    list_display = (
        'get_user_email', 'country', 'city', 'residence_area',
        'mobile_number_1', 'has_linkedin', 'updated_at'
    )
    
    list_filter = ('country', 'city', 'updated_at')
    
    search_fields = (
        'user__email', 'country', 'city', 'residence_area', 
        'mobile_number_1', 'mobile_number_2'
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('User Association', {
            'fields': ('user',)
        }),
        ('Address Information', {
            'fields': (
                'street_address', 'country', 'city', 'residence_area', 
                'postal_code', 'area'
            )
        }),
        ('Contact Details', {
            'fields': ('mobile_number_1', 'mobile_number_2', 'home_number')
        }),
        ('Online Presence', {
            'fields': (
                'linkedin_url', 'github_url', 'stackoverflow_url',
                'portfolio_url', 'facebook_url', 'instagram_url'
            )
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'
    
    def has_linkedin(self, obj):
        """Show if user has LinkedIn profile."""
        return format_html(
            '<span style="color: {};">●</span>',
            'green' if obj.linkedin_url else 'red'
        )
    has_linkedin.short_description = 'LinkedIn'


@admin.register(ProfessionalInfo)
class ProfessionalInfoAdmin(admin.ModelAdmin):
    """
    Admin interface for Professional Information.
    """
    
    list_display = (
        'get_user_email', 'career_level', 'notice_period', 
        'last_net_salary', 'salary_currency', 'min_salary_expectation',
        'job_search_status', 'updated_at'
    )
    
    list_filter = (
        'career_level', 'notice_period', 'salary_currency', 
        'job_search_status', 'expectation_currency', 'updated_at'
    )
    
    search_fields = ('user__email', 'career_level', 'job_search_status')
    
    readonly_fields = ('created_at', 'updated_at', 'total_compensation')
    
    fieldsets = (
        ('User Association', {
            'fields': ('user',)
        }),
        ('Availability', {
            'fields': ('notice_period',)
        }),
        ('Current Compensation', {
            'fields': (
                'last_net_salary', 'salary_currency', 'monthly_allowances',
                'yearly_bonus', 'yearly_incentives', 'yearly_commission',
                'yearly_profit_sharing'
            )
        }),
        ('Benefits', {
            'fields': ('medical_insurance', 'social_insurance')
        }),
        ('Career Preferences', {
            'fields': (
                'career_level', 'min_salary_expectation', 'expectation_currency',
                'preferred_job_types', 'preferred_work_places', 'job_search_status'
            )
        }),
        ('Calculated Fields', {
            'classes': ('collapse',),
            'fields': ('total_compensation',)
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'


@admin.register(WorkExperience)
class WorkExperienceAdmin(admin.ModelAdmin):
    """
    Admin interface for Work Experience.
    """
    
    list_display = (
        'get_user_email', 'job_title', 'company_name', 'industry',
        'start_date', 'end_date', 'is_current_job', 'duration_months'
    )
    
    list_filter = (
        'industry', 'company_head_count', 'work_country', 'work_city',
        'is_current_job', 'start_date', 'updated_at'
    )
    
    search_fields = (
        'user__email', 'company_name', 'job_title', 'industry',
        'work_country', 'work_city'
    )
    
    readonly_fields = ('created_at', 'updated_at', 'duration_months')
    
    ordering = ['user', 'display_order', '-start_date']
    
    fieldsets = (
        ('User Association', {
            'fields': ('user',)
        }),
        ('Position Information', {
            'fields': ('job_title', 'company_name', 'company_head_count', 'industry')
        }),
        ('Location', {
            'fields': ('work_country', 'work_city', 'working_district')
        }),
        ('Duration', {
            'fields': ('start_date', 'end_date', 'is_current_job', 'duration_months')
        }),
        ('Job Details', {
            'fields': ('job_description', 'key_achievements', 'skills_used')
        }),
        ('Display Settings', {
            'fields': ('display_order',)
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    """
    Admin interface for Education.
    """
    
    list_display = (
        'get_user_email', 'degree_type', 'field_of_study', 'institution_name',
        'country', 'start_date', 'end_date', 'gpa'
    )
    
    list_filter = (
        'degree_type', 'country', 'end_date', 'updated_at'
    )
    
    search_fields = (
        'user__email', 'field_of_study', 'institution_name', 
        'country', 'degree_type'
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    ordering = ['user', 'display_order', '-end_date']
    
    fieldsets = (
        ('User Association', {
            'fields': ('user',)
        }),
        ('Education Details', {
            'fields': ('degree_type', 'field_of_study', 'institution_name', 'country')
        }),
        ('Duration', {
            'fields': ('start_date', 'end_date')
        }),
        ('Academic Performance', {
            'fields': ('gpa',)
        }),
        ('Additional Information', {
            'fields': ('description', 'achievements')
        }),
        ('Display Settings', {
            'fields': ('display_order',)
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    """
    Admin interface for Skills.
    """
    
    list_display = (
        'get_user_email', 'skill_name', 'skill_category', 
        'proficiency_level', 'interest_level', 'years_of_experience'
    )
    
    list_filter = (
        'skill_category', 'proficiency_level', 'interest_level', 'updated_at'
    )
    
    search_fields = ('user__email', 'skill_name', 'skill_category')
    
    readonly_fields = ('created_at', 'updated_at')
    
    ordering = ['user', 'skill_category', 'skill_name']
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'


@admin.register(LeadershipExperience)
class LeadershipExperienceAdmin(admin.ModelAdmin):
    """
    Admin interface for Leadership Experience.
    """
    
    list_display = (
        'get_user_email', 'has_led_teams', 'max_team_size',
        'has_led_remote_teams', 'max_remote_team_size', 'updated_at'
    )
    
    list_filter = ('has_led_teams', 'has_led_remote_teams', 'updated_at')
    
    search_fields = ('user__email', 'leadership_philosophy')
    
    readonly_fields = ('created_at', 'updated_at')
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'


@admin.register(Certification)
class CertificationAdmin(admin.ModelAdmin):
    """
    Admin interface for Certifications.
    """
    
    list_display = (
        'get_user_email', 'certification_name', 'issuing_organization',
        'certification_type', 'issue_date', 'expiry_date', 
        'is_expired', 'never_expires'
    )
    
    list_filter = (
        'certification_type', 'never_expires', 'issue_date', 
        'expiry_date', 'updated_at'
    )
    
    search_fields = (
        'user__email', 'certification_name', 'issuing_organization',
        'certification_type', 'credential_id'
    )
    
    readonly_fields = ('created_at', 'updated_at', 'is_expired')
    
    ordering = ['user', '-issue_date']
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'
    
    def is_expired(self, obj):
        """Display expiry status with color coding."""
        if obj.never_expires:
            return format_html('<span style="color: blue;">Never Expires</span>')
        elif obj.is_expired:
            return format_html('<span style="color: red;">Expired</span>')
        return format_html('<span style="color: green;">Valid</span>')
    is_expired.short_description = 'Status'


@admin.register(ProfileAttachment)
class ProfileAttachmentAdmin(admin.ModelAdmin):
    """
    Admin interface for Profile Attachments.
    """
    
    list_display = (
        'get_user_email', 'file_type', 'original_filename', 
        'file_size_display', 'is_primary', 'parsing_completed', 'uploaded_at'
    )
    
    list_filter = (
        'file_type', 'is_primary', 'parsing_completed', 'uploaded_at'
    )
    
    search_fields = (
        'user__email', 'original_filename', 'file_type', 'description'
    )
    
    readonly_fields = (
        'original_filename', 'file_size', 'file_size_display', 
        'uploaded_at', 'updated_at', 'parsed_data', 'parsing_errors'
    )
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'
    
    def file_size_display(self, obj):
        """Display file size in human-readable format."""
        size = obj.file_size
        for unit in ['bytes', 'KB', 'MB', 'GB']:
            if size < 1024.0:
                return f"{size:.1f} {unit}"
            size /= 1024.0
        return f"{size:.1f} TB"
    file_size_display.short_description = 'File Size'


@admin.register(ProfileCompletion)
class ProfileCompletionAdmin(admin.ModelAdmin):
    """
    Admin interface for Profile Completion tracking.
    """
    
    list_display = (
        'get_user_email', 'overall_completion_percentage', 'profile_quality_score',
        'personal_info_complete', 'professional_info_complete', 
        'work_experience_complete', 'education_complete', 'last_updated'
    )
    
    list_filter = (
        'overall_completion_percentage', 'profile_quality_score',
        'personal_info_complete', 'professional_info_complete',
        'work_experience_complete', 'education_complete', 'last_updated'
    )
    
    search_fields = ('user__email',)
    
    readonly_fields = (
        'last_updated', 'last_completion_check', 'overall_completion_percentage',
        'profile_quality_score'
    )
    
    fieldsets = (
        ('User Association', {
            'fields': ('user',)
        }),
        ('Completion Status', {
            'fields': (
                'overall_completion_percentage', 'profile_quality_score',
                'last_updated', 'last_completion_check'
            )
        }),
        ('Section Completion', {
            'fields': (
                'personal_info_complete', 'contact_info_complete',
                'professional_info_complete', 'work_experience_complete',
                'education_complete', 'skills_complete',
                'leadership_experience_complete', 'certifications_complete',
                'attachments_complete'
            )
        }),
    )
    
    # Custom actions
    actions = ['recalculate_completion']
    
    def recalculate_completion(self, request, queryset):
        """Recalculate completion percentage for selected profiles."""
        for profile_completion in queryset:
            profile_completion.calculate_completion_percentage()
        self.message_user(request, f'{queryset.count()} profiles had completion recalculated.')
    recalculate_completion.short_description = "Recalculate completion percentage"
    
    def get_user_email(self, obj):
        """Display associated user email."""
        return obj.user.email
    get_user_email.short_description = 'User Email'
    get_user_email.admin_order_field = 'user__email'


# Register additional admin configurations
# This creates a comprehensive view of candidate profiles with inline editing
class CandidateProfileAdmin(admin.ModelAdmin):
    """
    Comprehensive candidate profile view combining multiple related models.
    This is registered separately to provide a unified view.
    """
    
    inlines = [
        WorkExperienceInline, EducationInline, SkillInline, 
        CertificationInline, ProfileAttachmentInline
    ]
    
    def has_module_permission(self, request):
        """Hide this from admin index since it's just for inlines."""
        return False