from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from django.urls import reverse


class Company(models.Model):
    """
    Company model for storing employer information.
    """
    
    COMPANY_SIZE_CHOICES = [
        ('startup', 'Startup (1-10 employees)'),
        ('small', 'Small (11-50 employees)'),
        ('medium', 'Medium (51-200 employees)'),
        ('large', 'Large (201-1000 employees)'),
        ('enterprise', 'Enterprise (1001+ employees)'),
    ]
    
    INDUSTRY_CHOICES = [
        ('technology', 'Technology'),
        ('finance', 'Finance & Banking'),
        ('healthcare', 'Healthcare & Medical'),
        ('education', 'Education'),
        ('retail', 'Retail & E-commerce'),
        ('manufacturing', 'Manufacturing'),
        ('consulting', 'Consulting'),
        ('real-estate', 'Real Estate'),
        ('automotive', 'Automotive'),
        ('telecommunications', 'Telecommunications'),
        ('media-entertainment', 'Media & Entertainment'),
        ('non-profit', 'Non-Profit'),
        ('government', 'Government'),
        ('agriculture', 'Agriculture'),
        ('energy', 'Energy & Utilities'),
        ('transportation', 'Transportation & Logistics'),
        ('hospitality', 'Hospitality & Tourism'),
        ('construction', 'Construction'),
        ('legal', 'Legal Services'),
        ('other', 'Other'),
    ]
    
    # Basic company information
    name = models.CharField(
        max_length=200,
        unique=True,
        help_text='Official company name'
    )
    logo = models.ImageField(
        upload_to='company_logos/',
        blank=True,
        null=True,
        help_text='Company logo (optional)'
    )
    
    # Company details
    description = models.TextField(
        help_text='Company description and overview'
    )
    website = models.URLField(
        blank=True,
        help_text='Company website URL (optional)'
    )
    linkedin_url = models.URLField(
        blank=True,
        help_text='Company LinkedIn page (optional)'
    )
    
    # Company characteristics
    industry = models.CharField(
        max_length=30,
        choices=INDUSTRY_CHOICES,
        help_text='Primary industry sector'
    )
    company_size = models.CharField(
        max_length=20,
        choices=COMPANY_SIZE_CHOICES,
        help_text='Company size category'
    )
    founded_year = models.PositiveIntegerField(
        blank=True,
        null=True,
        validators=[
            MinValueValidator(1800),
            MaxValueValidator(timezone.now().year)
        ],
        help_text='Year company was founded (optional)'
    )
    
    # Location information
    headquarters_country = models.CharField(
        max_length=100,
        help_text='Country where company is headquartered'
    )
    headquarters_city = models.CharField(
        max_length=100,
        help_text='City where company is headquartered'
    )
    headquarters_address = models.TextField(
        blank=True,
        help_text='Full headquarters address (optional)'
    )
    
    # Contact information
    contact_email = models.EmailField(
        blank=True,
        help_text='General contact email (optional)'
    )
    contact_phone = models.CharField(
        max_length=20,
        blank=True,
        help_text='General contact phone (optional)'
    )
    
    # Company culture and benefits
    company_culture = models.TextField(
        blank=True,
        help_text='Description of company culture and values (optional)'
    )
    benefits_offered = models.TextField(
        blank=True,
        help_text='Benefits and perks offered to employees (optional)'
    )
    
    # Account management
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_companies',
        help_text='User who created this company profile'
    )
    verified = models.BooleanField(
        default=False,
        help_text='Whether company has been verified by administrators'
    )
    is_active = models.BooleanField(
        default=True,
        help_text='Whether company is active and can post jobs'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'companies'
        verbose_name = 'Company'
        verbose_name_plural = 'Companies'
        ordering = ['name']
        indexes = [
            models.Index(fields=['name']),
            models.Index(fields=['industry']),
            models.Index(fields=['company_size']),
            models.Index(fields=['headquarters_country', 'headquarters_city']),
            models.Index(fields=['verified', 'is_active']),
            models.Index(fields=['created_at']),
        ]
    
    def __str__(self):
        return self.name
    
    def get_absolute_url(self):
        return reverse('company_detail', kwargs={'id': self.id})
    
    @property
    def active_jobs_count(self):
        """Return count of active jobs for this company."""
        return self.jobs.filter(status='active').count()


class Job(models.Model):
    """
    Job posting model for storing job opportunities.
    """
    
    JOB_TYPE_CHOICES = [
        ('full-time', 'Full-time'),
        ('part-time', 'Part-time'),
        ('contract', 'Contract'),
        ('freelance', 'Freelance'),
        ('internship', 'Internship'),
        ('temporary', 'Temporary'),
    ]
    
    EXPERIENCE_LEVEL_CHOICES = [
        ('entry-level', 'Entry Level (0-2 years)'),
        ('mid-level', 'Mid Level (3-5 years)'),
        ('senior-level', 'Senior Level (6-10 years)'),
        ('executive-level', 'Executive Level (10+ years)'),
    ]
    
    WORK_ARRANGEMENT_CHOICES = [
        ('on-site', 'On-site'),
        ('remote', 'Remote'),
        ('hybrid', 'Hybrid'),
    ]
    
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('active', 'Active'),
        ('paused', 'Paused'),
        ('closed', 'Closed'),
        ('filled', 'Filled'),
    ]
    
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('normal', 'Normal'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]
    
    CURRENCY_CHOICES = [
        ('USD', 'US Dollar'),
        ('EUR', 'Euro'),
        ('EGP', 'Egyptian Pound'),
        ('GBP', 'British Pound'),
        ('SAR', 'Saudi Riyal'),
        ('AED', 'UAE Dirham'),
        ('CAD', 'Canadian Dollar'),
    ]
    
    # Basic job information
    title = models.CharField(
        max_length=200,
        help_text='Job title/position name'
    )
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name='jobs',
        help_text='Company posting this job'
    )
    
    # Job details
    description = models.TextField(
        help_text='Detailed job description including responsibilities'
    )
    requirements = models.TextField(
        help_text='Job requirements including skills, education, experience'
    )
    nice_to_have = models.TextField(
        blank=True,
        help_text='Nice-to-have qualifications (optional)'
    )
    
    # Job classification
    job_type = models.CharField(
        max_length=20,
        choices=JOB_TYPE_CHOICES,
        help_text='Type of employment'
    )
    experience_level = models.CharField(
        max_length=20,
        choices=EXPERIENCE_LEVEL_CHOICES,
        help_text='Required experience level'
    )
    work_arrangement = models.CharField(
        max_length=20,
        choices=WORK_ARRANGEMENT_CHOICES,
        help_text='Work arrangement (remote/on-site/hybrid)'
    )
    
    # Location information
    location_country = models.CharField(
        max_length=100,
        help_text='Country where job is located'
    )
    location_city = models.CharField(
        max_length=100,
        help_text='City where job is located'
    )
    location_address = models.TextField(
        blank=True,
        help_text='Specific address (optional, for on-site positions)'
    )
    
    # Compensation
    salary_min = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Minimum salary range (optional)'
    )
    salary_max = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Maximum salary range (optional)'
    )
    salary_currency = models.CharField(
        max_length=3,
        choices=CURRENCY_CHOICES,
        default='USD',
        help_text='Currency for salary amounts'
    )
    salary_period = models.CharField(
        max_length=20,
        choices=[
            ('hourly', 'Per Hour'),
            ('daily', 'Per Day'),
            ('monthly', 'Per Month'),
            ('yearly', 'Per Year'),
        ],
        default='monthly',
        help_text='Salary payment period'
    )
    benefits = models.TextField(
        blank=True,
        help_text='Benefits and perks offered (optional)'
    )
    
    # Application settings
    application_deadline = models.DateTimeField(
        blank=True,
        null=True,
        help_text='Application deadline (optional)'
    )
    max_applications = models.PositiveIntegerField(
        blank=True,
        null=True,
        help_text='Maximum number of applications (optional)'
    )
    requires_cover_letter = models.BooleanField(
        default=False,
        help_text='Whether cover letter is required'
    )
    requires_portfolio = models.BooleanField(
        default=False,
        help_text='Whether portfolio is required'
    )
    
    # Job management
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='draft',
        help_text='Current status of the job posting'
    )
    priority = models.CharField(
        max_length=20,
        choices=PRIORITY_CHOICES,
        default='normal',
        help_text='Hiring priority level'
    )
    featured = models.BooleanField(
        default=False,
        help_text='Whether job should be featured prominently'
    )
    
    # Company privacy controls
    company_visible_to_candidates = models.BooleanField(
        default=True,
        help_text='Whether company information is visible to candidates'
    )
    
    # SEO and discoverability
    tags = models.JSONField(
        default=list,
        help_text='Tags for job categorization and search (stored as JSON array)'
    )
    skills_required = models.JSONField(
        default=list,
        help_text='Required skills (stored as JSON array)'
    )
    
    # Tracking
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='posted_jobs',
        help_text='User who posted this job'
    )
    view_count = models.PositiveIntegerField(
        default=0,
        help_text='Number of times job has been viewed'
    )
    application_count = models.PositiveIntegerField(
        default=0,
        help_text='Number of applications received'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(
        blank=True,
        null=True,
        help_text='When job was first published'
    )
    
    class Meta:
        db_table = 'jobs'
        verbose_name = 'Job'
        verbose_name_plural = 'Jobs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['title']),
            models.Index(fields=['company', 'status']),
            models.Index(fields=['status', 'featured']),
            models.Index(fields=['job_type']),
            models.Index(fields=['experience_level']),
            models.Index(fields=['work_arrangement']),
            models.Index(fields=['location_country', 'location_city']),
            models.Index(fields=['created_at']),
            models.Index(fields=['published_at']),
            models.Index(fields=['application_deadline']),
        ]
    
    def __str__(self):
        return f"{self.title} at {self.company.name}"
    
    def get_absolute_url(self):
        return reverse('job_detail', kwargs={'id': self.id})
    
    @property
    def is_active(self):
        """Check if job is currently active and accepting applications."""
        if self.status != 'active':
            return False
        
        if self.application_deadline and timezone.now() > self.application_deadline:
            return False
        
        if self.max_applications and self.application_count >= self.max_applications:
            return False
        
        return True
    
    @property
    def days_since_posted(self):
        """Calculate days since job was posted."""
        if self.published_at:
            return (timezone.now() - self.published_at).days
        return 0
    
    @property
    def salary_range_display(self):
        """Return formatted salary range string."""
        if not self.salary_min and not self.salary_max:
            return None
        
        currency_symbol = {
            'USD': '$', 'EUR': '€', 'EGP': 'EGP', 'GBP': '£',
            'SAR': 'SAR', 'AED': 'AED', 'CAD': 'CAD$'
        }.get(self.salary_currency, self.salary_currency)
        
        if self.salary_min and self.salary_max:
            return f"{currency_symbol}{self.salary_min:,.0f} - {currency_symbol}{self.salary_max:,.0f}"
        elif self.salary_min:
            return f"From {currency_symbol}{self.salary_min:,.0f}"
        else:
            return f"Up to {currency_symbol}{self.salary_max:,.0f}"
    
    def increment_view_count(self):
        """Increment the view count for this job."""
        self.view_count += 1
        self.save(update_fields=['view_count'])
    
    def save(self, *args, **kwargs):
        """Override save to set published_at when status changes to active."""
        if self.status == 'active' and not self.published_at:
            self.published_at = timezone.now()
        super().save(*args, **kwargs)


class JobQuestion(models.Model):
    """
    Custom questions for specific job applications.
    """
    
    QUESTION_TYPE_CHOICES = [
        ('text', 'Text Input'),
        ('textarea', 'Long Text'),
        ('number', 'Number'),
        ('yes_no', 'Yes/No'),
        ('multiple_choice', 'Multiple Choice'),
        ('dropdown', 'Dropdown'),
        ('date', 'Date'),
        ('file', 'File Upload'),
    ]
    
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='custom_questions',
        help_text='Job this question belongs to'
    )
    
    # Question details
    question_text = models.TextField(
        help_text='The question to ask applicants'
    )
    question_type = models.CharField(
        max_length=20,
        choices=QUESTION_TYPE_CHOICES,
        help_text='Type of input expected from applicants'
    )
    
    # Question configuration
    is_required = models.BooleanField(
        default=True,
        help_text='Whether this question must be answered'
    )
    display_order = models.PositiveIntegerField(
        default=0,
        help_text='Order in which questions are displayed'
    )
    
    # For multiple choice/dropdown questions
    choices = models.JSONField(
        default=list,
        blank=True,
        help_text='Available choices for multiple choice/dropdown questions (JSON array)'
    )
    
    # Validation settings
    min_length = models.PositiveIntegerField(
        blank=True,
        null=True,
        help_text='Minimum length for text answers (optional)'
    )
    max_length = models.PositiveIntegerField(
        blank=True,
        null=True,
        help_text='Maximum length for text answers (optional)'
    )
    
    # Help text for applicants
    help_text = models.TextField(
        blank=True,
        help_text='Additional help text for applicants (optional)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'job_questions'
        verbose_name = 'Job Question'
        verbose_name_plural = 'Job Questions'
        ordering = ['display_order', 'created_at']
        indexes = [
            models.Index(fields=['job', 'display_order']),
            models.Index(fields=['question_type']),
            models.Index(fields=['is_required']),
        ]
    
    def __str__(self):
        return f"Question for {self.job.title}: {self.question_text[:50]}..."