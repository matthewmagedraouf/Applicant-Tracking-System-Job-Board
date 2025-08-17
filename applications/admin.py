from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from django.db.models import Count, Q
from .models import (
    JobApplication, ScreeningQuestion, ScreeningAnswer, JobQuestionAnswer,
    ApplicationStatusLog, ApplicationInterview
)


# Inline admin classes
class ScreeningAnswerInline(admin.TabularInline):
    """Inline editing for screening answers."""
    model = ScreeningAnswer
    extra = 0
    fields = ('question', 'answer_text')
    readonly_fields = ('question',)


class JobQuestionAnswerInline(admin.TabularInline):
    """Inline editing for job question answers."""
    model = JobQuestionAnswer
    extra = 0
    fields = ('question', 'answer_text', 'answer_file')
    readonly_fields = ('question',)


class ApplicationStatusLogInline(admin.TabularInline):
    """Inline editing for status logs."""
    model = ApplicationStatusLog
    extra = 0
    fields = ('old_status', 'new_status', 'changed_by', 'notes', 'changed_at')
    readonly_fields = ('old_status', 'new_status', 'changed_by', 'changed_at')
    ordering = ['-changed_at']


class ApplicationInterviewInline(admin.TabularInline):
    """Inline editing for interviews."""
    model = ApplicationInterview
    extra = 0
    fields = (
        'interview_type', 'scheduled_date', 'interviewer', 'status',
        'overall_score'
    )
    readonly_fields = ('overall_score',)


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    """
    Admin interface for Job Applications.
    """
    
    list_display = (
        'get_applicant_email', 'get_applicant_name', 'get_job_title', 
        'get_company_name', 'status_display', 'current_stage',
        'completion_percentage', 'profile_match_score', 'applied_at'
    )
    
    list_filter = (
        'status', 'current_stage', 'application_completed', 'job__company',
        'job__job_type', 'job__experience_level', 'assigned_recruiter',
        'applied_at'
    )
    
    search_fields = (
        'applicant__email', 'applicant__first_name', 'applicant__last_name',
        'job__title', 'job__company__name', 'source'
    )
    
    readonly_fields = (
        'applied_at', 'last_updated', 'reviewed_at', 'status_changed_at',
        'completion_percentage', 'days_since_applied', 'profile_match_score'
    )
    
    date_hierarchy = 'applied_at'
    
    fieldsets = (
        ('Application Details', {
            'fields': ('applicant', 'job', 'source')
        }),
        ('Status & Progress', {
            'fields': (
                'status', 'current_stage', 'completion_percentage',
                'stage_1_completed', 'stage_2_completed', 'stage_3_completed',
                'application_completed'
            )
        }),
        ('Application Content', {
            'fields': ('cover_letter',)
        }),
        ('Recruiter Management', {
            'fields': ('assigned_recruiter', 'recruiter_notes', 'recruiter_rating')
        }),
        ('Scoring & Evaluation', {
            'fields': ('profile_match_score',)
        }),
        ('Technical Details', {
            'classes': ('collapse',),
            'fields': ('ip_address', 'user_agent')
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': (
                'applied_at', 'last_updated', 'reviewed_at', 'status_changed_at',
                'days_since_applied'
            )
        }),
    )
    
    # Inline models
    inlines = [
        ScreeningAnswerInline, JobQuestionAnswerInline, 
        ApplicationStatusLogInline, ApplicationInterviewInline
    ]
    
    # Custom actions
    actions = [
        'shortlist_applications', 'reject_applications', 'schedule_interviews',
        'assign_to_recruiter', 'mark_under_review'
    ]
    
    def shortlist_applications(self, request, queryset):
        """Shortlist selected applications."""
        count = 0
        for application in queryset:
            application.change_status('shortlisted', request.user, 'Shortlisted via admin action')
            count += 1
        self.message_user(request, f'{count} applications were shortlisted.')
    shortlist_applications.short_description = "Shortlist selected applications"
    
    def reject_applications(self, request, queryset):
        """Reject selected applications."""
        count = 0
        for application in queryset:
            application.change_status('rejected', request.user, 'Rejected via admin action')
            count += 1
        self.message_user(request, f'{count} applications were rejected.')
    reject_applications.short_description = "Reject selected applications"
    
    def schedule_interviews(self, request, queryset):
        """Mark applications for interview scheduling."""
        count = 0
        for application in queryset:
            application.change_status('interview_scheduled', request.user, 'Ready for interview scheduling')
            count += 1
        self.message_user(request, f'{count} applications were marked for interview scheduling.')
    schedule_interviews.short_description = "Mark for interview scheduling"
    
    def assign_to_recruiter(self, request, queryset):
        """Assign applications to the current user (recruiter)."""
        updated = queryset.update(assigned_recruiter=request.user)
        self.message_user(request, f'{updated} applications were assigned to you.')
    assign_to_recruiter.short_description = "Assign to me as recruiter"
    
    def mark_under_review(self, request, queryset):
        """Mark applications as under review."""
        count = 0
        for application in queryset:
            application.change_status('under_review', request.user, 'Under review')
            count += 1
        self.message_user(request, f'{count} applications are now under review.')
    mark_under_review.short_description = "Mark as under review"
    
    # Custom display methods
    def get_applicant_email(self, obj):
        """Display applicant email."""
        return obj.applicant.email
    get_applicant_email.short_description = 'Applicant Email'
    get_applicant_email.admin_order_field = 'applicant__email'
    
    def get_applicant_name(self, obj):
        """Display applicant name."""
        return obj.applicant.get_full_name()
    get_applicant_name.short_description = 'Applicant Name'
    get_applicant_name.admin_order_field = 'applicant__first_name'
    
    def get_job_title(self, obj):
        """Display job title."""
        return obj.job.title
    get_job_title.short_description = 'Job Title'
    get_job_title.admin_order_field = 'job__title'
    
    def get_company_name(self, obj):
        """Display company name."""
        return obj.job.company.name
    get_company_name.short_description = 'Company'
    get_company_name.admin_order_field = 'job__company__name'
    
    def status_display(self, obj):
        """Display status with color coding."""
        colors = {
            'pending': 'orange',
            'under_review': 'blue',
            'shortlisted': 'green',
            'interview_scheduled': 'purple',
            'rejected': 'red',
            'hired': 'darkgreen',
            'withdrawn': 'gray'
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
        queryset = queryset.select_related(
            'applicant', 'job', 'job__company', 'assigned_recruiter'
        )
        return queryset


@admin.register(ScreeningQuestion)
class ScreeningQuestionAdmin(admin.ModelAdmin):
    """
    Admin interface for Screening Questions.
    """
    
    list_display = (
        'question_preview', 'question_type', 'is_required', 
        'is_active', 'display_order', 'answer_count', 'created_at'
    )
    
    list_filter = ('question_type', 'is_required', 'is_active', 'created_at')
    
    search_fields = ('question_text',)
    
    readonly_fields = ('created_at', 'updated_at', 'answer_count')
    
    ordering = ['display_order', 'created_at']
    
    fieldsets = (
        ('Question Details', {
            'fields': ('question_text', 'question_type')
        }),
        ('Configuration', {
            'fields': ('is_required', 'is_active', 'display_order')
        }),
        ('Multiple Choice Options', {
            'fields': ('choices',),
            'description': 'For multiple choice questions only. Enter as JSON array.'
        }),
        ('Statistics', {
            'classes': ('collapse',),
            'fields': ('answer_count',)
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    # Custom actions
    actions = ['activate_questions', 'deactivate_questions']
    
    def activate_questions(self, request, queryset):
        """Activate selected questions."""
        updated = queryset.update(is_active=True)
        self.message_user(request, f'{updated} questions were activated.')
    activate_questions.short_description = "Activate selected questions"
    
    def deactivate_questions(self, request, queryset):
        """Deactivate selected questions."""
        updated = queryset.update(is_active=False)
        self.message_user(request, f'{updated} questions were deactivated.')
    deactivate_questions.short_description = "Deactivate selected questions"
    
    # Custom display methods
    def question_preview(self, obj):
        """Display truncated question text."""
        return obj.question_text[:60] + ('...' if len(obj.question_text) > 60 else '')
    question_preview.short_description = 'Question'
    
    def answer_count(self, obj):
        """Display number of answers for this question."""
        return obj.answers.count()
    answer_count.short_description = 'Answers'


@admin.register(ScreeningAnswer)
class ScreeningAnswerAdmin(admin.ModelAdmin):
    """
    Admin interface for Screening Answers.
    """
    
    list_display = (
        'get_applicant_email', 'get_question_preview', 'answer_preview', 'created_at'
    )
    
    list_filter = ('question', 'created_at')
    
    search_fields = (
        'application__applicant__email', 'question__question_text', 'answer_text'
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    def get_applicant_email(self, obj):
        """Display applicant email."""
        return obj.application.applicant.email
    get_applicant_email.short_description = 'Applicant'
    get_applicant_email.admin_order_field = 'application__applicant__email'
    
    def get_question_preview(self, obj):
        """Display truncated question text."""
        return obj.question.question_text[:40] + ('...' if len(obj.question.question_text) > 40 else '')
    get_question_preview.short_description = 'Question'
    
    def answer_preview(self, obj):
        """Display truncated answer text."""
        return obj.answer_text[:50] + ('...' if len(obj.answer_text) > 50 else '')
    answer_preview.short_description = 'Answer'


@admin.register(JobQuestionAnswer)
class JobQuestionAnswerAdmin(admin.ModelAdmin):
    """
    Admin interface for Job Question Answers.
    """
    
    list_display = (
        'get_applicant_email', 'get_job_title', 'get_question_preview',
        'answer_preview', 'has_file', 'created_at'
    )
    
    list_filter = ('question__job__company', 'question__question_type', 'created_at')
    
    search_fields = (
        'application__applicant__email', 'question__question_text', 
        'answer_text', 'question__job__title'
    )
    
    readonly_fields = ('created_at', 'updated_at')
    
    def get_applicant_email(self, obj):
        """Display applicant email."""
        return obj.application.applicant.email
    get_applicant_email.short_description = 'Applicant'
    get_applicant_email.admin_order_field = 'application__applicant__email'
    
    def get_job_title(self, obj):
        """Display job title."""
        return obj.question.job.title
    get_job_title.short_description = 'Job'
    get_job_title.admin_order_field = 'question__job__title'
    
    def get_question_preview(self, obj):
        """Display truncated question text."""
        return obj.question.question_text[:40] + ('...' if len(obj.question.question_text) > 40 else '')
    get_question_preview.short_description = 'Question'
    
    def answer_preview(self, obj):
        """Display truncated answer text."""
        if obj.answer_text:
            return obj.answer_text[:50] + ('...' if len(obj.answer_text) > 50 else '')
        return '-'
    answer_preview.short_description = 'Answer'
    
    def has_file(self, obj):
        """Display if answer has a file attachment."""
        return format_html(
            '<span style="color: {};">●</span>',
            'green' if obj.answer_file else 'red'
        )
    has_file.short_description = 'File'


@admin.register(ApplicationStatusLog)
class ApplicationStatusLogAdmin(admin.ModelAdmin):
    """
    Admin interface for Application Status Logs.
    """
    
    list_display = (
        'get_applicant_email', 'get_job_title', 'old_status',
        'new_status', 'changed_by', 'changed_at'
    )
    
    list_filter = ('old_status', 'new_status', 'changed_by', 'changed_at')
    
    search_fields = (
        'application__applicant__email', 'application__job__title',
        'changed_by__email', 'notes'
    )
    
    readonly_fields = ('changed_at',)
    
    # Make this mostly read-only since these are log entries
    def has_add_permission(self, request):
        return False
    
    def has_change_permission(self, request, obj=None):
        return request.user.is_superuser
    
    def get_applicant_email(self, obj):
        """Display applicant email."""
        return obj.application.applicant.email
    get_applicant_email.short_description = 'Applicant'
    get_applicant_email.admin_order_field = 'application__applicant__email'
    
    def get_job_title(self, obj):
        """Display job title."""
        return obj.application.job.title
    get_job_title.short_description = 'Job'
    get_job_title.admin_order_field = 'application__job__title'


@admin.register(ApplicationInterview)
class ApplicationInterviewAdmin(admin.ModelAdmin):
    """
    Admin interface for Application Interviews.
    """
    
    list_display = (
        'get_applicant_email', 'get_job_title', 'interview_type',
        'scheduled_date', 'interviewer', 'status_display', 'overall_score'
    )
    
    list_filter = (
        'interview_type', 'status', 'interviewer', 'scheduled_date'
    )
    
    search_fields = (
        'application__applicant__email', 'application__job__title',
        'interviewer__email', 'location'
    )
    
    readonly_fields = ('created_at', 'updated_at', 'average_score')
    
    date_hierarchy = 'scheduled_date'
    
    fieldsets = (
        ('Interview Details', {
            'fields': (
                'application', 'interview_type', 'scheduled_date', 'duration_minutes'
            )
        }),
        ('Location/Connection', {
            'fields': ('location', 'meeting_link')
        }),
        ('Participants', {
            'fields': ('interviewer', 'additional_interviewers')
        }),
        ('Status & Notes', {
            'fields': ('status', 'interview_notes', 'candidate_feedback')
        }),
        ('Scoring', {
            'fields': (
                'technical_score', 'communication_score', 'cultural_fit_score',
                'overall_score', 'average_score'
            )
        }),
        ('Timestamps', {
            'classes': ('collapse',),
            'fields': ('created_at', 'updated_at')
        }),
    )
    
    # Custom actions
    actions = ['mark_completed', 'mark_cancelled', 'send_reminders']
    
    def mark_completed(self, request, queryset):
        """Mark selected interviews as completed."""
        updated = queryset.update(status='completed')
        self.message_user(request, f'{updated} interviews were marked as completed.')
    mark_completed.short_description = "Mark as completed"
    
    def mark_cancelled(self, request, queryset):
        """Mark selected interviews as cancelled."""
        updated = queryset.update(status='cancelled')
        self.message_user(request, f'{updated} interviews were cancelled.')
    mark_cancelled.short_description = "Mark as cancelled"
    
    def send_reminders(self, request, queryset):
        """Send interview reminders."""
        count = queryset.filter(status__in=['scheduled', 'confirmed']).count()
        self.message_user(request, f'Reminders queued for {count} interviews.')
    send_reminders.short_description = "Send interview reminders"
    
    # Custom display methods
    def get_applicant_email(self, obj):
        """Display applicant email."""
        return obj.application.applicant.email
    get_applicant_email.short_description = 'Applicant'
    get_applicant_email.admin_order_field = 'application__applicant__email'
    
    def get_job_title(self, obj):
        """Display job title."""
        return obj.application.job.title
    get_job_title.short_description = 'Job'
    get_job_title.admin_order_field = 'application__job__title'
    
    def status_display(self, obj):
        """Display status with color coding."""
        colors = {
            'scheduled': 'orange',
            'confirmed': 'blue',
            'completed': 'green',
            'cancelled': 'red',
            'rescheduled': 'purple',
            'no_show': 'darkred'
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
        queryset = queryset.select_related(
            'application', 'application__applicant', 'application__job', 'interviewer'
        )
        return queryset


# Custom admin dashboard configuration
class ApplicationsAdminConfig:
    """Custom configuration for Applications admin."""
    
    @staticmethod
    def get_application_statistics():
        """Get application statistics for dashboard."""
        stats = {
            'total_applications': JobApplication.objects.count(),
            'pending_applications': JobApplication.objects.filter(status='pending').count(),
            'shortlisted_applications': JobApplication.objects.filter(status='shortlisted').count(),
            'interviews_scheduled': ApplicationInterview.objects.filter(
                status__in=['scheduled', 'confirmed']
            ).count(),
            'completed_interviews': ApplicationInterview.objects.filter(status='completed').count(),
        }
        return stats