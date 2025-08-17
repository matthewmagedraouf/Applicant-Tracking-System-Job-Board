from rest_framework import serializers
from django.utils import timezone
from .models import Job, Company, JobQuestion


class CompanySerializer(serializers.ModelSerializer):
    """
    Serializer for Company model - used in job listings and details.
    """
    headquarters_location = serializers.SerializerMethodField()
    
    class Meta:
        model = Company
        fields = [
            'id', 'name', 'logo', 'description', 'website', 
            'linkedin_url', 'industry', 'company_size', 'founded_year',
            'headquarters_country', 'headquarters_city', 'headquarters_location',
            'verified', 'is_active'
        ]
    
    def get_headquarters_location(self, obj):
        """Get formatted headquarters location."""
        if obj.headquarters_city and obj.headquarters_country:
            return f"{obj.headquarters_city}, {obj.headquarters_country}"
        return obj.headquarters_country or 'Location not specified'


class AnonymousCompanySerializer(serializers.ModelSerializer):
    """
    Anonymous company serializer - shows minimal info when company_visible_to_candidates is False.
    """
    class Meta:
        model = Company
        fields = ['id', 'name', 'industry']


class JobQuestionSerializer(serializers.ModelSerializer):
    """
    Serializer for JobQuestion model - used in job details.
    """
    class Meta:
        model = JobQuestion
        fields = [
            'id', 'question_text', 'question_type', 'is_required', 
            'help_text', 'choices', 'min_length', 'max_length', 'display_order'
        ]


class JobListSerializer(serializers.ModelSerializer):
    """
    Serializer for Job model - used in job listings (condensed view).
    """
    company = serializers.SerializerMethodField()
    location_display = serializers.SerializerMethodField()
    salary_range_display = serializers.SerializerMethodField()
    days_since_posted = serializers.SerializerMethodField()
    is_featured = serializers.BooleanField(source='featured', read_only=True)
    
    class Meta:
        model = Job
        fields = [
            'id', 'title', 'company', 'job_type', 'experience_level',
            'work_arrangement', 'location_display', 'salary_range_display',
            'status', 'is_featured', 'view_count', 'application_count',
            'published_at', 'days_since_posted', 'application_deadline'
        ]
    
    def get_location_display(self, obj):
        """Get formatted location display."""
        location_parts = []
        if obj.location_city:
            location_parts.append(obj.location_city)
        if obj.location_country:
            location_parts.append(obj.location_country)
        return ', '.join(location_parts) if location_parts else 'Remote'
    
    def get_salary_range_display(self, obj):
        """Get formatted salary range display."""
        if obj.salary_min and obj.salary_max:
            currency = obj.salary_currency or 'USD'
            period = obj.salary_period or 'yearly'
            
            # Format numbers with commas
            min_formatted = f"{obj.salary_min:,.0f}"
            max_formatted = f"{obj.salary_max:,.0f}"
            
            return f"{currency} {min_formatted} - {max_formatted} ({period})"
        elif obj.salary_min:
            currency = obj.salary_currency or 'USD'
            period = obj.salary_period or 'yearly'
            min_formatted = f"{obj.salary_min:,.0f}"
            return f"{currency} {min_formatted}+ ({period})"
        return 'Salary not specified'
    
    def get_days_since_posted(self, obj):
        """Get days since job was posted."""
        if obj.published_at:
            delta = timezone.now() - obj.published_at
            return delta.days
        return None
    
    def get_company(self, obj):
        """Get company information based on visibility setting."""
        if obj.company_visible_to_candidates:
            return CompanySerializer(obj.company).data
        else:
            return AnonymousCompanySerializer(obj.company).data


class JobDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for Job model - used in job details (complete view).
    """
    company = serializers.SerializerMethodField()
    location_display = serializers.SerializerMethodField()
    salary_range_display = serializers.SerializerMethodField()
    days_since_posted = serializers.SerializerMethodField()
    is_featured = serializers.BooleanField(source='featured', read_only=True)
    custom_questions = JobQuestionSerializer(many=True, read_only=True)
    skills_required_list = serializers.SerializerMethodField()
    tags_list = serializers.SerializerMethodField()
    
    class Meta:
        model = Job
        fields = [
            'id', 'title', 'company', 'description', 'requirements',
            'nice_to_have', 'job_type', 'experience_level', 'work_arrangement',
            'location_display', 'location_country', 'location_city', 'location_address',
            'salary_range_display', 'salary_min', 'salary_max', 'salary_currency',
            'salary_period', 'benefits', 'status', 'is_featured', 'priority',
            'view_count', 'application_count', 'published_at', 'days_since_posted',
            'application_deadline', 'max_applications', 'requires_cover_letter',
            'requires_portfolio', 'custom_questions', 'skills_required_list',
            'tags_list', 'created_at', 'updated_at'
        ]
    
    def get_location_display(self, obj):
        """Get formatted location display."""
        location_parts = []
        if obj.location_city:
            location_parts.append(obj.location_city)
        if obj.location_country:
            location_parts.append(obj.location_country)
        return ', '.join(location_parts) if location_parts else 'Remote'
    
    def get_salary_range_display(self, obj):
        """Get formatted salary range display."""
        if obj.salary_min and obj.salary_max:
            currency = obj.salary_currency or 'USD'
            period = obj.salary_period or 'yearly'
            
            # Format numbers with commas
            min_formatted = f"{obj.salary_min:,.0f}"
            max_formatted = f"{obj.salary_max:,.0f}"
            
            return f"{currency} {min_formatted} - {max_formatted} ({period})"
        elif obj.salary_min:
            currency = obj.salary_currency or 'USD'
            period = obj.salary_period or 'yearly'
            min_formatted = f"{obj.salary_min:,.0f}"
            return f"{currency} {min_formatted}+ ({period})"
        return 'Salary not specified'
    
    def get_days_since_posted(self, obj):
        """Get days since job was posted."""
        if obj.published_at:
            delta = timezone.now() - obj.published_at
            return delta.days
        return None
    
    def get_skills_required_list(self, obj):
        """Get skills required as a list."""
        if obj.skills_required:
            try:
                # If stored as JSON array
                import json
                if isinstance(obj.skills_required, str):
                    return json.loads(obj.skills_required)
                return obj.skills_required
            except (json.JSONDecodeError, TypeError):
                # If stored as comma-separated string
                return [skill.strip() for skill in str(obj.skills_required).split(',') if skill.strip()]
        return []
    
    def get_tags_list(self, obj):
        """Get tags as a list."""
        if obj.tags:
            try:
                # If stored as JSON array
                import json
                if isinstance(obj.tags, str):
                    return json.loads(obj.tags)
                return obj.tags
            except (json.JSONDecodeError, TypeError):
                # If stored as comma-separated string
                return [tag.strip() for tag in str(obj.tags).split(',') if tag.strip()]
        return []
    
    def get_company(self, obj):
        """Get company information based on visibility setting."""
        if obj.company_visible_to_candidates:
            return CompanySerializer(obj.company).data
        else:
            return AnonymousCompanySerializer(obj.company).data


class JobSearchSerializer(serializers.Serializer):
    """
    Serializer for job search parameters.
    """
    search = serializers.CharField(required=False, help_text='Search in title, company, description')
    location = serializers.CharField(required=False, help_text='Filter by city or country')
    job_type = serializers.CharField(required=False, help_text='Filter by job type')
    experience_level = serializers.CharField(required=False, help_text='Filter by experience level')
    work_arrangement = serializers.CharField(required=False, help_text='Filter by work arrangement')
    company = serializers.CharField(required=False, help_text='Filter by company name')
    industry = serializers.CharField(required=False, help_text='Filter by company industry')
    salary_min = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, help_text='Minimum salary filter')
    salary_max = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, help_text='Maximum salary filter')
    featured_only = serializers.BooleanField(required=False, help_text='Show only featured jobs')
    posted_since = serializers.IntegerField(required=False, help_text='Jobs posted within X days')
    
    # Pagination
    page = serializers.IntegerField(required=False, min_value=1, help_text='Page number')
    page_size = serializers.IntegerField(required=False, min_value=1, max_value=100, help_text='Results per page')
    
    # Sorting
    ordering = serializers.CharField(required=False, help_text='Sort by: latest, oldest, salary_asc, salary_desc, company_name')


class CompanyDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for Company detail view with job statistics.
    """
    headquarters_location = serializers.SerializerMethodField()
    active_jobs_count = serializers.SerializerMethodField()
    total_jobs_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Company
        fields = [
            'id', 'name', 'logo', 'description', 'website', 
            'linkedin_url', 'industry', 'company_size', 'founded_year',
            'headquarters_country', 'headquarters_city', 'headquarters_address',
            'headquarters_location', 'contact_email', 'contact_phone',
            'company_culture', 'benefits_offered', 'verified', 'is_active',
            'active_jobs_count', 'total_jobs_count', 'created_at'
        ]
    
    def get_headquarters_location(self, obj):
        """Get formatted headquarters location."""
        if obj.headquarters_city and obj.headquarters_country:
            return f"{obj.headquarters_city}, {obj.headquarters_country}"
        return obj.headquarters_country or 'Location not specified'
    
    def get_active_jobs_count(self, obj):
        """Get count of active jobs for this company."""
        return obj.jobs.filter(status='active').count()
    
    def get_total_jobs_count(self, obj):
        """Get total count of jobs posted by this company."""
        return obj.jobs.count()