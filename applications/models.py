from django.db import models
from django.conf import settings
from django.utils import timezone
from jobs.models import Job, JobQuestion


class JobApplication(models.Model):
    """
    Job application model linking candidates to job postings.
    """
    
    STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('under_review', 'Under Review'),
        ('shortlisted', 'Shortlisted'),
        ('interview_scheduled', 'Interview Scheduled'),
        ('rejected', 'Rejected'),
        ('hired', 'Hired'),
        ('withdrawn', 'Withdrawn'),
    ]
    
    STAGE_CHOICES = [
        (1, 'Profile Review'),
        (2, 'Screening Questions'),
        (3, 'Job-Specific Questions'),
        (4, 'Application Complete'),
    ]
    
    # Core relationship
    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='job_applications',
        help_text='User who submitted this application'
    )
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='applications',
        help_text='Job being applied for'
    )
    
    # Application status and progress
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        help_text='Current status of the application'
    )
    current_stage = models.PositiveIntegerField(
        choices=STAGE_CHOICES,
        default=1,
        help_text='Current stage in the application process'
    )
    
    # Stage completion tracking
    stage_1_completed = models.BooleanField(
        default=False,
        help_text='Profile review stage completed'
    )
    stage_2_completed = models.BooleanField(
        default=False,
        help_text='Screening questions stage completed'
    )
    stage_3_completed = models.BooleanField(
        default=False,
        help_text='Job-specific questions stage completed'
    )
    application_completed = models.BooleanField(
        default=False,
        help_text='Whether the entire application process is completed'
    )
    
    # Application content
    cover_letter = models.TextField(
        blank=True,
        help_text='Cover letter text (optional unless required by job)'
    )
    
    # Recruiter management
    assigned_recruiter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_applications',
        help_text='Recruiter assigned to review this application'
    )
    recruiter_notes = models.TextField(
        blank=True,
        help_text='Internal notes from recruiters'
    )
    
    # Scoring and evaluation
    profile_match_score = models.PositiveIntegerField(
        default=0,
        help_text='AI-calculated profile match score (0-100)'
    )
    recruiter_rating = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Recruiter rating (1-5 stars)'
    )
    
    # Application metadata
    source = models.CharField(
        max_length=50,
        default='direct',
        help_text='How the candidate found this job (direct, referral, etc.)'
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        help_text='IP address from which application was submitted'
    )
    user_agent = models.TextField(
        blank=True,
        help_text='Browser user agent string'
    )
    
    # Important dates
    applied_at = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    reviewed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When application was first reviewed by recruiter'
    )
    status_changed_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When status was last changed'
    )
    
    class Meta:
        db_table = 'job_applications'
        verbose_name = 'Job Application'
        verbose_name_plural = 'Job Applications'
        ordering = ['-applied_at']
        unique_together = ['applicant', 'job']  # Prevent duplicate applications
        indexes = [
            models.Index(fields=['applicant', 'status']),
            models.Index(fields=['job', 'status']),
            models.Index(fields=['status', 'applied_at']),
            models.Index(fields=['assigned_recruiter']),
            models.Index(fields=['current_stage']),
            models.Index(fields=['profile_match_score']),
            models.Index(fields=['applied_at']),
        ]
    
    def __str__(self):
        return f"{self.applicant.email} -> {self.job.title}"
    
    @property
    def completion_percentage(self):
        """Calculate application completion percentage."""
        completed_stages = sum([
            self.stage_1_completed,
            self.stage_2_completed,
            self.stage_3_completed,
        ])
        return int((completed_stages / 3) * 100)
    
    @property
    def days_since_applied(self):
        """Calculate days since application was submitted."""
        return (timezone.now() - self.applied_at).days
    
    def advance_to_next_stage(self):
        """Advance application to the next stage."""
        if self.current_stage < 4:
            self.current_stage += 1
            self.save(update_fields=['current_stage'])
    
    def mark_stage_completed(self, stage_number):
        """Mark a specific stage as completed."""
        stage_field = f'stage_{stage_number}_completed'
        if hasattr(self, stage_field):
            setattr(self, stage_field, True)
            
            # Check if all stages are completed
            if self.stage_1_completed and self.stage_2_completed and self.stage_3_completed:
                self.application_completed = True
                self.current_stage = 4
            
            self.save(update_fields=[stage_field, 'application_completed', 'current_stage'])
    
    def change_status(self, new_status, recruiter=None, notes=None):
        """Change application status with proper tracking."""
        old_status = self.status
        self.status = new_status
        self.status_changed_at = timezone.now()
        
        if recruiter:
            self.assigned_recruiter = recruiter
            if not self.reviewed_at:
                self.reviewed_at = timezone.now()
        
        if notes:
            if self.recruiter_notes:
                self.recruiter_notes += f"\n\n{timezone.now().strftime('%Y-%m-%d %H:%M:%S')}: {notes}"
            else:
                self.recruiter_notes = f"{timezone.now().strftime('%Y-%m-%d %H:%M:%S')}: {notes}"
        
        self.save(update_fields=['status', 'status_changed_at', 'assigned_recruiter', 'reviewed_at', 'recruiter_notes'])
        
        # Create status change log
        ApplicationStatusLog.objects.create(
            application=self,
            old_status=old_status,
            new_status=new_status,
            changed_by=recruiter,
            notes=notes
        )


class ScreeningQuestion(models.Model):
    """
    Standard screening questions applied to all job applications.
    """
    
    QUESTION_TYPE_CHOICES = [
        ('text', 'Text Input'),
        ('yes_no', 'Yes/No'),
        ('multiple_choice', 'Multiple Choice'),
    ]
    
    question_text = models.TextField(
        help_text='The screening question text'
    )
    question_type = models.CharField(
        max_length=20,
        choices=QUESTION_TYPE_CHOICES,
        help_text='Type of question'
    )
    is_active = models.BooleanField(
        default=True,
        help_text='Whether this question is currently active'
    )
    is_required = models.BooleanField(
        default=True,
        help_text='Whether this question must be answered'
    )
    display_order = models.PositiveIntegerField(
        default=0,
        help_text='Order in which questions are displayed'
    )
    
    # For multiple choice questions
    choices = models.JSONField(
        default=list,
        blank=True,
        help_text='Available choices for multiple choice questions (JSON array)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'screening_questions'
        verbose_name = 'Screening Question'
        verbose_name_plural = 'Screening Questions'
        ordering = ['display_order', 'created_at']
        indexes = [
            models.Index(fields=['is_active', 'display_order']),
            models.Index(fields=['question_type']),
        ]
    
    def __str__(self):
        return f"Screening Question: {self.question_text[:50]}..."


class ScreeningAnswer(models.Model):
    """
    Answers to standard screening questions.
    """
    
    application = models.ForeignKey(
        JobApplication,
        on_delete=models.CASCADE,
        related_name='screening_answers',
        help_text='Application this answer belongs to'
    )
    question = models.ForeignKey(
        ScreeningQuestion,
        on_delete=models.CASCADE,
        related_name='answers',
        help_text='Question being answered'
    )
    answer_text = models.TextField(
        help_text='The answer provided by the applicant'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'screening_answers'
        verbose_name = 'Screening Answer'
        verbose_name_plural = 'Screening Answers'
        unique_together = ['application', 'question']
        indexes = [
            models.Index(fields=['application']),
            models.Index(fields=['question']),
        ]
    
    def __str__(self):
        return f"Answer to '{self.question.question_text[:30]}...' by {self.application.applicant.email}"


class JobQuestionAnswer(models.Model):
    """
    Answers to job-specific custom questions.
    """
    
    application = models.ForeignKey(
        JobApplication,
        on_delete=models.CASCADE,
        related_name='job_question_answers',
        help_text='Application this answer belongs to'
    )
    question = models.ForeignKey(
        JobQuestion,
        on_delete=models.CASCADE,
        related_name='answers',
        help_text='Job-specific question being answered'
    )
    answer_text = models.TextField(
        help_text='The answer provided by the applicant'
    )
    
    # For file upload questions
    answer_file = models.FileField(
        upload_to='application_files/',
        blank=True,
        null=True,
        help_text='File upload for file-type questions'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'job_question_answers'
        verbose_name = 'Job Question Answer'
        verbose_name_plural = 'Job Question Answers'
        unique_together = ['application', 'question']
        indexes = [
            models.Index(fields=['application']),
            models.Index(fields=['question']),
        ]
    
    def __str__(self):
        return f"Answer to '{self.question.question_text[:30]}...' by {self.application.applicant.email}"


class ApplicationStatusLog(models.Model):
    """
    Log of status changes for job applications.
    """
    
    application = models.ForeignKey(
        JobApplication,
        on_delete=models.CASCADE,
        related_name='status_logs',
        help_text='Application this log entry belongs to'
    )
    old_status = models.CharField(
        max_length=20,
        help_text='Previous status'
    )
    new_status = models.CharField(
        max_length=20,
        help_text='New status'
    )
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        help_text='User who made the status change'
    )
    notes = models.TextField(
        blank=True,
        help_text='Notes about the status change'
    )
    changed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'application_status_logs'
        verbose_name = 'Application Status Log'
        verbose_name_plural = 'Application Status Logs'
        ordering = ['-changed_at']
        indexes = [
            models.Index(fields=['application', 'changed_at']),
            models.Index(fields=['changed_by']),
            models.Index(fields=['new_status']),
        ]
    
    def __str__(self):
        return f"{self.application.applicant.email} -> {self.old_status} to {self.new_status}"


class ApplicationInterview(models.Model):
    """
    Interview scheduling and management for applications.
    """
    
    INTERVIEW_TYPE_CHOICES = [
        ('phone', 'Phone Interview'),
        ('video', 'Video Interview'),
        ('in_person', 'In-Person Interview'),
        ('technical', 'Technical Interview'),
        ('panel', 'Panel Interview'),
        ('final', 'Final Interview'),
    ]
    
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('rescheduled', 'Rescheduled'),
        ('no_show', 'No Show'),
    ]
    
    application = models.ForeignKey(
        JobApplication,
        on_delete=models.CASCADE,
        related_name='interviews',
        help_text='Application this interview is for'
    )
    
    # Interview details
    interview_type = models.CharField(
        max_length=20,
        choices=INTERVIEW_TYPE_CHOICES,
        help_text='Type of interview'
    )
    scheduled_date = models.DateTimeField(
        help_text='Scheduled date and time for the interview'
    )
    duration_minutes = models.PositiveIntegerField(
        default=60,
        help_text='Expected duration in minutes'
    )
    
    # Location/connection details
    location = models.TextField(
        blank=True,
        help_text='Interview location or video call details'
    )
    meeting_link = models.URLField(
        blank=True,
        help_text='Video call link (for video interviews)'
    )
    
    # Interview participants
    interviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='conducted_interviews',
        help_text='Primary interviewer'
    )
    additional_interviewers = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        blank=True,
        related_name='participated_interviews',
        help_text='Additional interviewers (for panel interviews)'
    )
    
    # Status and notes
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='scheduled',
        help_text='Current status of the interview'
    )
    interview_notes = models.TextField(
        blank=True,
        help_text='Notes from the interview'
    )
    candidate_feedback = models.TextField(
        blank=True,
        help_text='Feedback about the candidate'
    )
    
    # Scoring
    technical_score = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Technical skills score (1-10)'
    )
    communication_score = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Communication skills score (1-10)'
    )
    cultural_fit_score = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Cultural fit score (1-10)'
    )
    overall_score = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Overall interview score (1-10)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'application_interviews'
        verbose_name = 'Application Interview'
        verbose_name_plural = 'Application Interviews'
        ordering = ['-scheduled_date']
        indexes = [
            models.Index(fields=['application']),
            models.Index(fields=['interviewer']),
            models.Index(fields=['scheduled_date']),
            models.Index(fields=['status']),
            models.Index(fields=['interview_type']),
        ]
    
    def __str__(self):
        return f"{self.get_interview_type_display()} for {self.application.applicant.email} on {self.scheduled_date.strftime('%Y-%m-%d %H:%M')}"
    
    @property
    def average_score(self):
        """Calculate average score from all scored categories."""
        scores = [s for s in [self.technical_score, self.communication_score, self.cultural_fit_score] if s is not None]
        return sum(scores) / len(scores) if scores else None