from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator, RegexValidator
from django.utils import timezone
import json


class PersonalInfo(models.Model):
    """
    Personal Information section of candidate profile.
    All fields are required as per ATS requirements.
    """
    
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
        ('prefer-not-to-say', 'Prefer not to say'),
    ]
    
    MARITAL_STATUS_CHOICES = [
        ('single', 'Single'),
        ('married', 'Married'),
        ('divorced', 'Divorced'),
        ('widowed', 'Widowed'),
        ('prefer-not-to-say', 'Prefer not to say'),
    ]
    
    MILITARY_SERVICE_CHOICES = [
        ('completed', 'Completed'),
        ('exempted', 'Exempted'),
        ('not-applicable', 'Not Applicable'),
        ('deferred', 'Deferred'),
    ]
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='personal_info'
    )
    
    # Profile photo
    profile_photo = models.ImageField(
        upload_to='profile_photos/',
        blank=True,
        null=True,
        help_text='Profile photo (JPG, PNG up to 5MB)'
    )
    
    # Name fields
    first_name = models.CharField(
        max_length=100,
        help_text='First name as it appears on official documents'
    )
    middle_name = models.CharField(
        max_length=100,
        blank=True,
        help_text='Middle name as it appears on official documents'
    )
    last_name = models.CharField(
        max_length=100,
        help_text='Last name as it appears on official documents'
    )
    
    # Personal details
    birth_date = models.DateField(
        help_text='Date of birth'
    )
    gender = models.CharField(
        max_length=20,
        choices=GENDER_CHOICES,
        help_text='Gender identity'
    )
    nationality = models.CharField(
        max_length=100,
        help_text='Nationality/citizenship'
    )
    marital_status = models.CharField(
        max_length=20,
        choices=MARITAL_STATUS_CHOICES,
        help_text='Current marital status'
    )
    military_service = models.CharField(
        max_length=20,
        choices=MILITARY_SERVICE_CHOICES,
        help_text='Military service status'
    )
    dependents = models.PositiveIntegerField(
        default=0,
        validators=[MaxValueValidator(20)],
        help_text='Number of financial dependents'
    )
    
    # Location details
    country = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text='Country of residence'
    )
    city = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text='City of residence'
    )
    residence_area = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        help_text='Residence area/district'
    )
    
    # Transportation
    owns_car = models.BooleanField(
        default=False,
        help_text='Do you own a car?'
    )
    has_driving_license = models.BooleanField(
        default=False,
        help_text='Do you have a driving license?'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'personal_info'
        verbose_name = 'Personal Information'
        verbose_name_plural = 'Personal Information'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['nationality']),
            models.Index(fields=['country']),
            models.Index(fields=['country', 'city']),
            models.Index(fields=['updated_at']),
        ]
    
    def __str__(self):
        return f"{self.first_name} {self.middle_name} {self.last_name}"
    
    @property
    def full_name(self):
        return f"{self.first_name} {self.middle_name} {self.last_name}".strip()
    
    @property
    def age(self):
        """Calculate age from birth date."""
        today = timezone.now().date()
        return today.year - self.birth_date.year - ((today.month, today.day) < (self.birth_date.month, self.birth_date.day))


class ContactInfo(models.Model):
    """
    Contact Information section of candidate profile.
    """
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='contact_info'
    )
    
    # Address information
    street_address = models.TextField(
        help_text='Complete street address'
    )
    country = models.CharField(
        max_length=100,
        help_text='Country of residence'
    )
    city = models.CharField(
        max_length=100,
        help_text='City of residence'
    )
    residence_area = models.CharField(
        max_length=100,
        blank=True,
        help_text='Area/neighborhood of residence'
    )
    postal_code = models.CharField(
        max_length=20,
        blank=True,
        help_text='Postal/ZIP code'
    )
    area = models.CharField(
        max_length=100,
        blank=True,
        help_text='Specific area within city'
    )
    
    # Contact details
    mobile_number_1 = models.CharField(
        max_length=20,
        help_text='Primary mobile number with country code'
    )
    mobile_number_2 = models.CharField(
        max_length=20,
        blank=True,
        help_text='Secondary mobile number (optional)'
    )
    home_number = models.CharField(
        max_length=20,
        blank=True,
        help_text='Home/landline number (optional)'
    )
    
    # Online presence
    linkedin_url = models.URLField(
        blank=True,
        help_text='LinkedIn profile URL'
    )
    github_url = models.URLField(
        blank=True,
        help_text='GitHub profile URL (optional)'
    )
    stackoverflow_url = models.URLField(
        blank=True,
        help_text='StackOverflow profile URL (optional)'
    )
    portfolio_url = models.URLField(
        blank=True,
        help_text='Personal portfolio/website URL (optional)'
    )
    facebook_url = models.URLField(
        blank=True,
        help_text='Facebook profile URL (optional)'
    )
    instagram_url = models.URLField(
        blank=True,
        help_text='Instagram profile URL (optional)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'contact_info'
        verbose_name = 'Contact Information'
        verbose_name_plural = 'Contact Information'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['country', 'city']),
            models.Index(fields=['updated_at']),
        ]
    
    def __str__(self):
        return f"Contact info for {self.user.email}"


class ProfessionalInfo(models.Model):
    """
    Professional Information section of candidate profile.
    """
    
    NOTICE_PERIOD_CHOICES = [
        ('1-week', '1 Week'),
        ('2-weeks', '2 Weeks'),
        ('3-weeks', '3 Weeks'),
        ('1-month', '1 Month'),
        ('45-days', '45 Days'),
        ('2-months', '2 Months'),
        ('60-plus-days', '60+ Days'),
    ]
    
    CAREER_LEVEL_CHOICES = [
        ('entry-level', 'Entry-Level / Intern'),
        ('junior', 'Junior / Associate'),
        ('mid-level', 'Mid-Level / Specialist'),
        ('senior', 'Senior / Lead'),
        ('manager', 'Manager / Head of Department'),
        ('director', 'Director / Executive'),
    ]
    
    JOB_TYPE_CHOICES = [
        ('full-time', 'Full Time'),
        ('part-time', 'Part Time'),
        ('contract', 'Contract'),
        ('freelance', 'Freelance'),
        ('internship', 'Internship'),
        ('temporary', 'Temporary'),
        ('remote', 'Remote'),
        ('hybrid', 'Hybrid'),
    ]
    
    WORK_PLACE_CHOICES = [
        ('on-site', 'On-site'),
        ('remote', 'Remote'),
        ('hybrid', 'Hybrid'),
    ]
    
    JOB_SEARCH_STATUS_CHOICES = [
        ('actively-looking', 'Actively Looking'),
        ('open-to-opportunities', 'Open to Opportunities'),
        ('not-looking', 'Not Looking'),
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
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='professional_info'
    )
    
    # Availability
    notice_period = models.CharField(
        max_length=20,
        choices=NOTICE_PERIOD_CHOICES,
        help_text='Required notice period for current position'
    )
    
    # Current compensation
    last_net_salary = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text='Last net salary received'
    )
    salary_currency = models.CharField(
        max_length=3,
        choices=CURRENCY_CHOICES,
        default='USD',
        help_text='Currency for salary amounts'
    )
    monthly_allowances = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Total monthly allowances (optional)'
    )
    yearly_bonus = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Yearly bonus amount (optional)'
    )
    yearly_incentives = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Yearly incentives amount (optional)'
    )
    yearly_commission = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Yearly commission amount (optional)'
    )
    yearly_profit_sharing = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='Yearly profit sharing amount (optional)'
    )
    
    # Benefits
    medical_insurance = models.BooleanField(
        default=False,
        help_text='Does your current position include medical insurance?'
    )
    social_insurance = models.BooleanField(
        default=False,
        help_text='Does your current position include social insurance?'
    )
    
    # Career interests
    career_level = models.CharField(
        max_length=20,
        choices=CAREER_LEVEL_CHOICES,
        help_text='Current career level'
    )
    min_salary_expectation = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        help_text='Minimum salary expectation'
    )
    expectation_currency = models.CharField(
        max_length=3,
        choices=CURRENCY_CHOICES,
        default='USD',
        help_text='Currency for salary expectations'
    )
    
    # JSON fields for multi-select choices
    preferred_job_types = models.JSONField(
        default=list,
        help_text='Preferred job types (stored as JSON array)'
    )
    preferred_work_places = models.JSONField(
        default=list,
        help_text='Preferred work places (stored as JSON array)'
    )
    
    job_search_status = models.CharField(
        max_length=30,
        choices=JOB_SEARCH_STATUS_CHOICES,
        default='actively-looking',
        help_text='Current job search status'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'professional_info'
        verbose_name = 'Professional Information'
        verbose_name_plural = 'Professional Information'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['career_level']),
            models.Index(fields=['job_search_status']),
            models.Index(fields=['updated_at']),
        ]
    
    def __str__(self):
        return f"Professional info for {self.user.email}"
    
    @property
    def total_compensation(self):
        """Calculate total yearly compensation."""
        total = float(self.last_net_salary) * 12
        if self.monthly_allowances:
            total += float(self.monthly_allowances) * 12
        if self.yearly_bonus:
            total += float(self.yearly_bonus)
        if self.yearly_incentives:
            total += float(self.yearly_incentives)
        if self.yearly_commission:
            total += float(self.yearly_commission)
        if self.yearly_profit_sharing:
            total += float(self.yearly_profit_sharing)
        return total


class WorkExperience(models.Model):
    """
    Work Experience entries for candidate profile.
    Minimum 1 entry required.
    """
    
    COMPANY_HEAD_COUNT_CHOICES = [
        ('1-10', '1-10 employees'),
        ('11-50', '11-50 employees'),
        ('51-200', '51-200 employees'),
        ('201-1000', '201-1000 employees'),
        ('1001-5000', '1001-5000 employees'),
        ('5001-10000', '5001-10000 employees'),
        ('10000+', '10000+ employees'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='work_experiences'
    )
    
    # Company information
    company_name = models.CharField(
        max_length=200,
        help_text='Name of the company/organization'
    )
    job_title = models.CharField(
        max_length=200,
        help_text='Job title/position held'
    )
    company_head_count = models.CharField(
        max_length=20,
        choices=COMPANY_HEAD_COUNT_CHOICES,
        help_text='Number of employees in the company'
    )
    industry = models.CharField(
        max_length=100,
        help_text='Industry sector'
    )
    
    # Location information
    work_country = models.CharField(
        max_length=100,
        help_text='Country where work was performed'
    )
    work_city = models.CharField(
        max_length=100,
        help_text='City where work was performed'
    )
    working_district = models.CharField(
        max_length=100,
        help_text='District/area where work was performed'
    )
    
    # Duration
    start_date = models.DateField(
        help_text='Start date of employment'
    )
    end_date = models.DateField(
        blank=True,
        null=True,
        help_text='End date of employment (leave blank if current)'
    )
    is_current_job = models.BooleanField(
        default=False,
        help_text='Is this your current job?'
    )
    
    # Job details
    job_description = models.TextField(
        help_text='Detailed description of job responsibilities'
    )
    key_achievements = models.TextField(
        blank=True,
        help_text='Key achievements and accomplishments (optional)'
    )
    
    # Skills used (JSON array)
    skills_used = models.JSONField(
        default=list,
        help_text='Skills used in this role (stored as JSON array)'
    )
    
    # Display order for multiple experiences
    display_order = models.PositiveIntegerField(
        default=0,
        help_text='Order for displaying experiences (0 = most recent)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'work_experiences'
        verbose_name = 'Work Experience'
        verbose_name_plural = 'Work Experiences'
        ordering = ['display_order', '-start_date']
        indexes = [
            models.Index(fields=['user', 'display_order']),
            models.Index(fields=['user', 'start_date']),
            models.Index(fields=['company_name']),
            models.Index(fields=['industry']),
            models.Index(fields=['is_current_job']),
        ]
    
    def __str__(self):
        return f"{self.job_title} at {self.company_name}"
    
    @property
    def duration_months(self):
        """Calculate duration in months."""
        end = self.end_date or timezone.now().date()
        return (end.year - self.start_date.year) * 12 + end.month - self.start_date.month
    
    def clean(self):
        """Validate that end_date is after start_date."""
        from django.core.exceptions import ValidationError
        if self.end_date and self.end_date <= self.start_date:
            raise ValidationError('End date must be after start date.')
        
        if self.is_current_job and self.end_date:
            raise ValidationError('Current job cannot have an end date.')


class Education(models.Model):
    """
    Education entries for candidate profile.
    Minimum 1 entry required.
    """
    
    DEGREE_TYPE_CHOICES = [
        ('high-school', 'High School / Secondary Certificate'),
        ('vocational-secondary', 'Technical or Vocational Secondary Certificate'),
        ('associate', 'Associate Degree (AA, AS, AAS)'),
        ('diploma', 'Diploma / Higher National Diploma (HND)'),
        ('bachelor', 'Bachelor\'s Degree (BA, BSc, BBA, LLB, BEng, etc.)'),
        ('bachelor-honours', 'Bachelor\'s Honours Degree'),
        ('graduate-diploma', 'Graduate Diploma / Graduate Certificate'),
        ('master', 'Master\'s Degree (MA, MSc, MBA, MEng, LLM, MPhil)'),
        ('integrated-master', 'Integrated Master\'s Degree'),
        ('doctorate', 'Doctorate (PhD, DPhil, EdD, etc.)'),
        ('professional-doctorate', 'Professional Doctorate (DBA, EngD, DNP, etc.)'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='education'
    )
    
    # Education details
    degree_type = models.CharField(
        max_length=30,
        choices=DEGREE_TYPE_CHOICES,
        help_text='Type of degree or qualification'
    )
    field_of_study = models.CharField(
        max_length=200,
        help_text='Field of study or major'
    )
    country = models.CharField(
        max_length=100,
        help_text='Country where education was completed'
    )
    institution_name = models.CharField(
        max_length=300,
        help_text='Name of school, college, or university'
    )
    
    # Duration
    start_date = models.DateField(
        help_text='Start date of education'
    )
    end_date = models.DateField(
        help_text='End date of education (or expected graduation)'
    )
    
    # Academic performance
    gpa = models.DecimalField(
        max_digits=4,
        decimal_places=2,
        blank=True,
        null=True,
        help_text='GPA or equivalent grade (optional)'
    )
    
    # Additional details
    description = models.TextField(
        blank=True,
        help_text='Additional description of coursework or focus areas (optional)'
    )
    achievements = models.TextField(
        blank=True,
        help_text='Academic achievements, honors, awards (optional)'
    )
    
    # Display order for multiple education entries
    display_order = models.PositiveIntegerField(
        default=0,
        help_text='Order for displaying education (0 = most recent)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'education'
        verbose_name = 'Education'
        verbose_name_plural = 'Education'
        ordering = ['display_order', '-end_date']
        indexes = [
            models.Index(fields=['user', 'display_order']),
            models.Index(fields=['user', 'end_date']),
            models.Index(fields=['degree_type']),
            models.Index(fields=['institution_name']),
        ]
    
    def __str__(self):
        return f"{self.get_degree_type_display()} in {self.field_of_study} from {self.institution_name}"
    
    def clean(self):
        """Validate that end_date is after start_date."""
        from django.core.exceptions import ValidationError
        if self.end_date <= self.start_date:
            raise ValidationError('End date must be after start date.')


class Skill(models.Model):
    """
    Skills for candidate profile with proficiency and interest levels.
    """
    
    SKILL_CATEGORY_CHOICES = [
        ('leadership', 'Leadership & Management'),
        ('technical', 'Technical Skills'),
        ('programs', 'Programs & Software (SaaS, ERPs)'),
        ('languages', 'Languages'),
        ('soft-skills', 'Soft Skills'),
    ]
    
    PROFICIENCY_LEVEL_CHOICES = [
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('advanced', 'Advanced'),
        ('expert', 'Expert'),
    ]
    
    INTEREST_LEVEL_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='skills'
    )
    
    # Skill details
    skill_name = models.CharField(
        max_length=100,
        help_text='Name of the skill'
    )
    skill_category = models.CharField(
        max_length=20,
        choices=SKILL_CATEGORY_CHOICES,
        help_text='Category of the skill'
    )
    proficiency_level = models.CharField(
        max_length=20,
        choices=PROFICIENCY_LEVEL_CHOICES,
        blank=True,
        help_text='Current proficiency level (optional)'
    )
    interest_level = models.CharField(
        max_length=20,
        choices=INTEREST_LEVEL_CHOICES,
        blank=True,
        help_text='Level of interest in using this skill (optional)'
    )
    
    # Years of experience with this skill
    years_of_experience = models.PositiveIntegerField(
        blank=True,
        null=True,
        validators=[MaxValueValidator(50)],
        help_text='Years of experience with this skill (optional)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'skills'
        verbose_name = 'Skill'
        verbose_name_plural = 'Skills'
        indexes = [
            models.Index(fields=['user', 'skill_category']),
            models.Index(fields=['skill_name']),
            models.Index(fields=['skill_category']),
            models.Index(fields=['proficiency_level']),
        ]
        unique_together = ['user', 'skill_name']  # Prevent duplicate skills per user
    
    def __str__(self):
        return f"{self.skill_name} ({self.get_skill_category_display()})"


class LeadershipExperience(models.Model):
    """
    Leadership and management experience for candidate profile.
    """
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='leadership_experience'
    )
    
    # Team leadership
    has_led_teams = models.BooleanField(
        default=False,
        help_text='Have you led or managed teams before?'
    )
    leadership_start_date = models.DateField(
        blank=True,
        null=True,
        help_text='When did you start leading teams? (if applicable)'
    )
    max_team_size = models.PositiveIntegerField(
        blank=True,
        null=True,
        validators=[MaxValueValidator(1000)],
        help_text='Largest number of people you have led (if applicable)'
    )
    
    # Remote team leadership
    has_led_remote_teams = models.BooleanField(
        default=False,
        help_text='Have you led or managed teams remotely before?'
    )
    remote_leadership_start_date = models.DateField(
        blank=True,
        null=True,
        help_text='When did you start leading remote teams? (if applicable)'
    )
    max_remote_team_size = models.PositiveIntegerField(
        blank=True,
        null=True,
        validators=[MaxValueValidator(1000)],
        help_text='Largest number of people you have led remotely (if applicable)'
    )
    
    # Leadership philosophy and examples
    leadership_philosophy = models.TextField(
        blank=True,
        help_text='Describe your leadership philosophy or approach (optional)'
    )
    leadership_achievements = models.TextField(
        blank=True,
        help_text='Key leadership achievements or examples (optional)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'leadership_experience'
        verbose_name = 'Leadership Experience'
        verbose_name_plural = 'Leadership Experience'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['has_led_teams']),
            models.Index(fields=['has_led_remote_teams']),
        ]
    
    def __str__(self):
        return f"Leadership experience for {self.user.email}"


class Certification(models.Model):
    """
    Professional certifications for candidate profile.
    """
    
    CERTIFICATION_TYPE_CHOICES = [
        ('professional-license', 'Professional Licenses & Certifications'),
        ('technical-engineering', 'Technical & Engineering Certifications'),
        ('it-digital', 'Information Technology (IT) & Digital Skills Certifications'),
        ('trade-vocational', 'Trade & Vocational Qualifications'),
        ('language-proficiency', 'Language Proficiency Credentials'),
        ('graduate-postgraduate', 'Graduate & Postgraduate Certificates'),
        ('regulatory-compliance', 'Regulatory & Compliance Credentials'),
        ('creative-media', 'Creative, Media & Design Certifications'),
        ('leadership-executive', 'Leadership & Executive Education Certificates'),
        ('healthcare-medical', 'Healthcare & Medical Practice Certifications'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='certifications'
    )
    
    # Certification details
    certification_name = models.CharField(
        max_length=300,
        help_text='Name of the certification'
    )
    certification_type = models.CharField(
        max_length=30,
        choices=CERTIFICATION_TYPE_CHOICES,
        help_text='Type/category of certification'
    )
    issuing_organization = models.CharField(
        max_length=300,
        help_text='Organization that issued the certification'
    )
    
    # Dates
    issue_date = models.DateField(
        help_text='Date when certification was issued'
    )
    expiry_date = models.DateField(
        blank=True,
        null=True,
        help_text='Expiry date (leave blank if it never expires)'
    )
    never_expires = models.BooleanField(
        default=False,
        help_text='Does this certification never expire?'
    )
    
    # Credential details
    credential_id = models.CharField(
        max_length=200,
        blank=True,
        help_text='Credential ID or license number (optional)'
    )
    credential_url = models.URLField(
        blank=True,
        help_text='URL to verify credential online (optional)'
    )
    
    # Additional details
    description = models.TextField(
        blank=True,
        help_text='Description of certification content/scope (optional)'
    )
    
    # Related skills (JSON array)
    related_skills = models.JSONField(
        default=list,
        help_text='Skills related to this certification (stored as JSON array)'
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'certifications'
        verbose_name = 'Certification'
        verbose_name_plural = 'Certifications'
        ordering = ['-issue_date']
        indexes = [
            models.Index(fields=['user', 'issue_date']),
            models.Index(fields=['certification_type']),
            models.Index(fields=['issuing_organization']),
            models.Index(fields=['expiry_date']),
        ]
    
    def __str__(self):
        return f"{self.certification_name} from {self.issuing_organization}"
    
    @property
    def is_expired(self):
        """Check if certification is expired."""
        if self.never_expires or not self.expiry_date:
            return False
        return timezone.now().date() > self.expiry_date
    
    def clean(self):
        """Validate dates and expiry settings."""
        from django.core.exceptions import ValidationError
        
        if self.expiry_date and self.expiry_date <= self.issue_date:
            raise ValidationError('Expiry date must be after issue date.')
        
        if self.never_expires and self.expiry_date:
            raise ValidationError('If certification never expires, expiry date should be empty.')


class ProfileAttachment(models.Model):
    """
    File attachments for candidate profile (resumes, cover letters, portfolios).
    """
    
    FILE_TYPE_CHOICES = [
        ('resume', 'Resume/CV'),
        ('cover_letter', 'Cover Letter'),
        ('portfolio', 'Portfolio'),
        ('transcript', 'Academic Transcript'),
        ('certificate', 'Certificate'),
        ('other', 'Other'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='profile_attachments'
    )
    
    # File details
    file_type = models.CharField(
        max_length=20,
        choices=FILE_TYPE_CHOICES,
        help_text='Type of file being uploaded'
    )
    file = models.FileField(
        upload_to='profile_attachments/',
        help_text='Upload file (PDF, DOC, DOCX, JPG, PNG up to 10MB)'
    )
    original_filename = models.CharField(
        max_length=255,
        help_text='Original filename as uploaded'
    )
    file_size = models.PositiveIntegerField(
        help_text='File size in bytes'
    )
    
    # AI parsing results (for resumes)
    parsed_data = models.JSONField(
        blank=True,
        null=True,
        help_text='Extracted data from resume parsing (stored as JSON)'
    )
    parsing_completed = models.BooleanField(
        default=False,
        help_text='Whether AI parsing has been completed'
    )
    parsing_errors = models.TextField(
        blank=True,
        help_text='Any errors encountered during parsing'
    )
    
    # File description
    description = models.TextField(
        blank=True,
        help_text='Optional description of the file contents'
    )
    
    # Display settings
    is_primary = models.BooleanField(
        default=False,
        help_text='Is this the primary file of its type?'
    )
    
    # Timestamps
    uploaded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'profile_attachments'
        verbose_name = 'Profile Attachment'
        verbose_name_plural = 'Profile Attachments'
        ordering = ['-is_primary', '-uploaded_at']
        indexes = [
            models.Index(fields=['user', 'file_type']),
            models.Index(fields=['user', 'is_primary']),
            models.Index(fields=['file_type']),
            models.Index(fields=['parsing_completed']),
        ]
    
    def __str__(self):
        return f"{self.get_file_type_display()} for {self.user.email}"
    
    def save(self, *args, **kwargs):
        """Set original filename and file size on save."""
        if self.file and not self.original_filename:
            self.original_filename = self.file.name
            self.file_size = self.file.size
        
        # Ensure only one primary file per type per user
        if self.is_primary:
            ProfileAttachment.objects.filter(
                user=self.user, 
                file_type=self.file_type, 
                is_primary=True
            ).exclude(pk=self.pk).update(is_primary=False)
        
        super().save(*args, **kwargs)


class ProfileCompletion(models.Model):
    """
    Track profile completion status for each user.
    """
    
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='profile_completion'
    )
    
    # Section completion flags
    personal_info_complete = models.BooleanField(default=False)
    contact_info_complete = models.BooleanField(default=False)
    professional_info_complete = models.BooleanField(default=False)
    work_experience_complete = models.BooleanField(default=False)
    education_complete = models.BooleanField(default=False)
    skills_complete = models.BooleanField(default=False)
    leadership_experience_complete = models.BooleanField(default=False)
    certifications_complete = models.BooleanField(default=False)
    attachments_complete = models.BooleanField(default=False)
    
    # Overall completion
    overall_completion_percentage = models.PositiveIntegerField(
        default=0,
        validators=[MaxValueValidator(100)],
        help_text='Overall profile completion percentage (0-100)'
    )
    
    # Profile quality score (AI-calculated)
    profile_quality_score = models.PositiveIntegerField(
        default=0,
        validators=[MaxValueValidator(100)],
        help_text='AI-calculated profile quality score (0-100)'
    )
    
    # Last completion check
    last_updated = models.DateTimeField(auto_now=True)
    last_completion_check = models.DateTimeField(
        blank=True,
        null=True,
        help_text='When completion percentage was last calculated'
    )
    
    class Meta:
        db_table = 'profile_completion'
        verbose_name = 'Profile Completion'
        verbose_name_plural = 'Profile Completion'
        indexes = [
            models.Index(fields=['user']),
            models.Index(fields=['overall_completion_percentage']),
            models.Index(fields=['profile_quality_score']),
        ]
    
    def __str__(self):
        return f"Profile completion for {self.user.email}: {self.overall_completion_percentage}%"
    
    def calculate_completion_percentage(self):
        """Calculate and update the overall completion percentage."""
        sections = [
            'personal_info_complete',
            'contact_info_complete', 
            'professional_info_complete',
            'work_experience_complete',
            'education_complete',
            'skills_complete',
            'attachments_complete',
            # Leadership and certifications are optional, so weighted less
        ]
        
        completed_sections = sum([
            getattr(self, section, False) for section in sections
        ])
        
        # Add partial credit for optional sections
        if self.leadership_experience_complete:
            completed_sections += 0.5
        if self.certifications_complete:
            completed_sections += 0.5
        
        # Calculate percentage (out of 8 total sections)
        self.overall_completion_percentage = min(100, int((completed_sections / 8) * 100))
        
        # Update user's profile completion status
        self.user.profile_completed = self.overall_completion_percentage >= 80
        self.user.profile_completion_percentage = self.overall_completion_percentage
        self.user.save(update_fields=['profile_completed', 'profile_completion_percentage'])
        
        self.last_completion_check = timezone.now()
        self.save(update_fields=['overall_completion_percentage', 'last_completion_check'])