from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from django.db.models import Count
from .models import Company, Job, JobQuestion


# Inline admin classes
class JobInline(admin.TabularInline):
    """Inline editing for company jobs."""
    model = Job
    extra = 0
    fields = ('title', 'status', 'job_type', 'location_city', 'created_at', 'application_count')
    readonly_fields = ('created_at', 'application_count')
    show_change_link = True


class JobQuestionInline(admin.TabularInline):
    """Inline editing for job-specific questions."""
    model = JobQuestion
    extra = 1
    fields = ('question_text', 'question_type', 'is_required', 'display_order')
    ordering = ['display_order']


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    """
    Admin interface for Company management.
    """
    
    list_display = (
        'name', 'industry', 'company_size', 'headquarters_location',
        'verified_status', 'active_jobs_count', 'is_active', 'created_at'
    )
    
    list_filter = (
        'industry', 'company_size', 'verified', 'is_active',
        'headquarters_country', 'created_at'
    )
    
    search_fields = (
        'name', 'description', 'industry', 'headquarters_country', 
        'headquarters_city', 'website'
    )
    
    readonly_fields = (
        'created_at', 'updated_at', 'active_jobs_count'
    )
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'logo', 'description')
        }),
        ('Company Details', {
            'fields': (
                'website', 'linkedin_url', 'industry', 'company_size', 'founded_year'
            )
        }),
        ('Location', {
            'fields': (
                'headquarters_country', 'headquarters_city', 'headquarters_address'
            )
        }),
        ('Contact Information', {
            'fields': ('contact_email', 'contact_phone')
        }),
        ('Company Culture', {
            'classes': ('collapse',),
            'fields': ('company_culture', 'benefits_offered')
        }),
        ('Management', {
            'fields': ('created_by', 'verified', 'is_active')
        }),
        ('Statistics', {
            'classes': ('collapse',),
            'fields': ('active_jobs_count',)
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    # Inline models
    inlines = [JobInline]
    
    # Custom actions
    actions = ['verify_companies', 'activate_companies', 'deactivate_companies']
    
    def verify_companies(self, request, queryset):
        """Mark selected companies as verified."""
        updated = queryset.update(verified=True)
        self.message_user(request, f'{updated} companies were marked as verified.')
    verify_companies.short_description = "Verify selected companies"
    
    def activate_companies(self, request, queryset):
        """Activate selected companies."""
        updated = queryset.update(is_active=True)
        self.message_user(request, f'{updated} companies were activated.')
    activate_companies.short_description = "Activate selected companies"
    
    def deactivate_companies(self, request, queryset):
        """Deactivate selected companies."""
        updated = queryset.update(is_active=False)
        self.message_user(request, f'{updated} companies were deactivated.')
    deactivate_companies.short_description = "Deactivate selected companies"
    
    # Custom display methods
    def headquarters_location(self, obj):
        """Display headquarters location."""
        return f"{obj.headquarters_city}, {obj.headquarters_country}"
    headquarters_location.short_description = 'Headquarters'
    headquarters_location.admin_order_field = 'headquarters_country'
    
    def verified_status(self, obj):
        """Display verification status with color coding."""
        if obj.verified:
            return format_html('<span style="color: green; font-weight: bold;">✓ Verified</span>')
        return format_html('<span style="color: orange;">⚠ Unverified</span>')
    verified_status.short_description = 'Verification'
    verified_status.admin_order_field = 'verified'
    
    def get_queryset(self, request):
        """Optimize queryset with related data."""
        queryset = super().get_queryset(request)
        queryset = queryset.annotate(
            jobs_count=Count('jobs')
        )
        return queryset


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    """
    Admin interface for Job postings.
    """
    
    list_display = (
        'title', 'company', 'job_type', 'experience_level', 'work_arrangement',
        'location_display', 'salary_range_display', 'status_display', 'featured',
        'application_count', 'view_count', 'created_at'
    )
    
    list_filter = (
        'status', 'job_type', 'experience_level', 'work_arrangement', 
        'featured', 'priority', 'location_country', 'salary_currency',
        'created_at', 'published_at', 'application_deadline'
    )
    
    search_fields = (
        'title', 'company__name', 'description', 'requirements',
        'location_city', 'location_country', 'tags', 'skills_required'
    )
    
    readonly_fields = (
        'view_count', 'application_count', 'created_at', 
        'updated_at', 'published_at', 'is_active', 'days_since_posted'
    )
    
    date_hierarchy = 'created_at'
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'company', 'posted_by')
        }),
        ('Job Description', {
            'fields': ('description', 'requirements', 'nice_to_have')
        }),
        ('Job Classification', {
            'fields': ('job_type', 'experience_level', 'work_arrangement')
        }),
        ('Location', {
            'fields': ('location_country', 'location_city', 'location_address')
        }),
        ('Compensation', {
            'fields': (
                'salary_min', 'salary_max', 'salary_currency', 'salary_period', 'benefits'
            )
        }),
        ('Application Settings', {
            'fields': (
                'application_deadline', 'max_applications', 'requires_cover_letter', 
                'requires_portfolio'
            )
        }),
        ('Job Management', {
            'fields': ('status', 'priority', 'featured')
        }),
        ('SEO & Discovery', {
            'classes': ('collapse',),
            'fields': ('tags', 'skills_required')
        }),
        ('Statistics', {
            'classes': ('collapse',),
            'fields': (
                'view_count', 'application_count', 'is_active', 'days_since_posted'
            )
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at', 'published_at')
        }),
    )
    
    # Inline models
    inlines = [JobQuestionInline]
    
    # Custom actions
    actions = [
        'publish_jobs', 'pause_jobs', 'close_jobs', 'feature_jobs', 
        'unfeature_jobs', 'duplicate_jobs'
    ]
    
    def publish_jobs(self, request, queryset):
        """Publish selected jobs."""
        updated = queryset.update(status='active')
        self.message_user(request, f'{updated} jobs were published.')
    publish_jobs.short_description = "Publish selected jobs"
    
    def pause_jobs(self, request, queryset):
        """Pause selected jobs."""
        updated = queryset.update(status='paused')
        self.message_user(request, f'{updated} jobs were paused.')
    pause_jobs.short_description = "Pause selected jobs"
    
    def close_jobs(self, request, queryset):
        """Close selected jobs."""
        updated = queryset.update(status='closed')
        self.message_user(request, f'{updated} jobs were closed.')
    close_jobs.short_description = "Close selected jobs"
    
    def feature_jobs(self, request, queryset):
        """Feature selected jobs."""
        updated = queryset.update(featured=True)
        self.message_user(request, f'{updated} jobs were featured.')
    feature_jobs.short_description = "Feature selected jobs"
    
    def unfeature_jobs(self, request, queryset):
        """Unfeature selected jobs."""
        updated = queryset.update(featured=False)
        self.message_user(request, f'{updated} jobs were unfeatured.')
    unfeature_jobs.short_description = "Unfeature selected jobs"
    
    def duplicate_jobs(self, request, queryset):
        """Duplicate selected jobs."""
        duplicated_count = 0
        for job in queryset:
            # Create a duplicate with modified title
            job.pk = None  # This will create a new object when saved
            job.title = f"Copy of {job.title}"
            job.status = 'draft'
            job.published_at = None
            job.view_count = 0
            job.application_count = 0
            job.save()
            duplicated_count += 1
        
        self.message_user(request, f'{duplicated_count} jobs were duplicated.')
    duplicate_jobs.short_description = "Duplicate selected jobs"
    
    # Custom display methods
    def location_display(self, obj):
        """Display job location."""
        return f"{obj.location_city}, {obj.location_country}"
    location_display.short_description = 'Location'
    location_display.admin_order_field = 'location_country'
    
    def status_display(self, obj):
        """Display status with color coding."""
        colors = {
            'draft': 'gray',
            'active': 'green', 
            'paused': 'orange',
            'closed': 'red',
            'filled': 'blue'
        }
        color = colors.get(obj.status, 'black')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color, obj.get_status_display()
        )
    status_display.short_description = 'Status'
    status_display.admin_order_field = 'status'
    
    def get_queryset(self, request):
        """Optimize queryset with select_related."""
        queryset = super().get_queryset(request)
        queryset = queryset.select_related('company', 'posted_by')
        return queryset


@admin.register(JobQuestion)
class JobQuestionAdmin(admin.ModelAdmin):
    """
    Admin interface for Job Questions.
    """
    
    list_display = (
        'get_job_title', 'get_company_name', 'question_preview',
        'question_type', 'is_required', 'display_order'
    )
    
    list_filter = (
        'question_type', 'is_required', 'job__company', 'created_at'
    )
    
    search_fields = (
        'question_text', 'job__title', 'job__company__name'
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    ordering = ['job', 'display_order', 'created_at']
    
    fieldsets = (
        ('Job Association', {
            'fields': ('job',)
        }),
        ('Question Details', {
            'fields': ('question_text', 'question_type', 'help_text')
        }),
        ('Configuration', {
            'fields': ('is_required', 'display_order')
        }),
        ('Multiple Choice Options', {
            'fields': ('choices',),
            'description': 'For multiple choice and dropdown questions only. Enter as JSON array.'
        }),
        ('Validation', {
            'classes': ('collapse',),
            'fields': ('min_length', 'max_length')
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    # Custom display methods
    def get_job_title(self, obj):
        """Display associated job title."""
        return obj.job.title
    get_job_title.short_description = 'Job Title'
    get_job_title.admin_order_field = 'job__title'
    
    def get_company_name(self, obj):
        """Display associated company name."""
        return obj.job.company.name
    get_company_name.short_description = 'Company'
    get_company_name.admin_order_field = 'job__company__name'
    
    def question_preview(self, obj):
        """Display truncated question text."""
        return obj.question_text[:50] + ('...' if len(obj.question_text) > 50 else '')
    question_preview.short_description = 'Question'
    
    def get_queryset(self, request):
        """Optimize queryset with select_related."""
        queryset = super().get_queryset(request)
        queryset = queryset.select_related('job', 'job__company')
        return queryset


# Custom admin site configuration for better organization
class JobsAdminConfig:
    """Custom configuration for Jobs admin."""
    
    def __init__(self):
        # Add custom CSS and JavaScript if needed
        pass
    
    @staticmethod
    def get_job_statistics():
        """Get job statistics for dashboard."""
        from django.db.models import Count, Q
        
        stats = {
            'total_jobs': Job.objects.count(),
            'active_jobs': Job.objects.filter(status='active').count(),
            'draft_jobs': Job.objects.filter(status='draft').count(),
            'companies': Company.objects.count(),
            'verified_companies': Company.objects.filter(verified=True).count(),
        }
        return stats


# Custom admin site configuration complete