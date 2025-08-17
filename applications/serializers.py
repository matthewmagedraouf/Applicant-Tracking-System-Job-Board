from rest_framework import serializers
from django.utils import timezone
from .models import (
    JobApplication, ScreeningQuestion, ScreeningAnswer, 
    JobQuestionAnswer, ApplicationStatusLog, ApplicationInterview
)
from jobs.models import Job, JobQuestion
from jobs.serializers import JobDetailSerializer, JobQuestionSerializer


class ScreeningQuestionSerializer(serializers.ModelSerializer):
    """
    Serializer for ScreeningQuestion model.
    """
    class Meta:
        model = ScreeningQuestion
        fields = [
            'id', 'question_text', 'question_type', 'is_required', 
            'display_order', 'choices'
        ]


class ScreeningAnswerSerializer(serializers.ModelSerializer):
    """
    Serializer for ScreeningAnswer model.
    """
    question = ScreeningQuestionSerializer(read_only=True)
    question_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = ScreeningAnswer
        fields = [
            'id', 'question', 'question_id', 'answer_text', 
            'created_at', 'updated_at'
        ]


class JobQuestionAnswerSerializer(serializers.ModelSerializer):
    """
    Serializer for JobQuestionAnswer model.
    """
    question = JobQuestionSerializer(read_only=True)
    question_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = JobQuestionAnswer
        fields = [
            'id', 'question', 'question_id', 'answer_text', 
            'answer_file', 'created_at', 'updated_at'
        ]


class ApplicationStatusLogSerializer(serializers.ModelSerializer):
    """
    Serializer for ApplicationStatusLog model.
    """
    changed_by_name = serializers.SerializerMethodField()
    
    class Meta:
        model = ApplicationStatusLog
        fields = [
            'id', 'old_status', 'new_status', 'changed_by_name', 
            'notes', 'changed_at'
        ]
    
    def get_changed_by_name(self, obj):
        """Get full name of user who changed status."""
        return obj.changed_by.get_full_name() if obj.changed_by else 'System'


class ApplicationInterviewSerializer(serializers.ModelSerializer):
    """
    Serializer for ApplicationInterview model.
    """
    interviewer_name = serializers.SerializerMethodField()
    additional_interviewer_names = serializers.SerializerMethodField()
    average_score = serializers.SerializerMethodField()
    
    class Meta:
        model = ApplicationInterview
        fields = [
            'id', 'interview_type', 'scheduled_date', 'duration_minutes',
            'location', 'meeting_link', 'interviewer_name', 'additional_interviewer_names',
            'status', 'interview_notes', 'candidate_feedback', 'technical_score',
            'communication_score', 'cultural_fit_score', 'overall_score',
            'average_score', 'created_at', 'updated_at'
        ]
        read_only_fields = ['average_score']
    
    def get_interviewer_name(self, obj):
        """Get interviewer full name."""
        return obj.interviewer.get_full_name() if obj.interviewer else None
    
    def get_additional_interviewer_names(self, obj):
        """Get additional interviewer names."""
        return [interviewer.get_full_name() for interviewer in obj.additional_interviewers.all()]
    
    def get_average_score(self, obj):
        """Get calculated average score."""
        return obj.average_score


class JobApplicationListSerializer(serializers.ModelSerializer):
    """
    Serializer for JobApplication model - used in application listings.
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    company_name = serializers.CharField(source='job.company.name', read_only=True)
    company_logo = serializers.URLField(source='job.company.logo', read_only=True)
    location_display = serializers.SerializerMethodField()
    days_since_applied = serializers.SerializerMethodField()
    assigned_recruiter_name = serializers.SerializerMethodField()
    next_interview = serializers.SerializerMethodField()
    
    class Meta:
        model = JobApplication
        fields = [
            'id', 'job_title', 'company_name', 'company_logo', 'location_display',
            'status', 'current_stage', 'completion_percentage', 'profile_match_score',
            'recruiter_rating', 'applied_at', 'last_updated', 'days_since_applied',
            'assigned_recruiter_name', 'next_interview', 'application_completed'
        ]
    
    def get_location_display(self, obj):
        """Get formatted location display."""
        if obj.job.location_city and obj.job.location_country:
            return f"{obj.job.location_city}, {obj.job.location_country}"
        return obj.job.location_country or 'Remote'
    
    def get_days_since_applied(self, obj):
        """Get days since application was submitted."""
        return obj.days_since_applied
    
    def get_assigned_recruiter_name(self, obj):
        """Get assigned recruiter name."""
        return obj.assigned_recruiter.get_full_name() if obj.assigned_recruiter else None
    
    def get_next_interview(self, obj):
        """Get next scheduled interview."""
        next_interview = obj.interviews.filter(
            status__in=['scheduled', 'confirmed'],
            scheduled_date__gt=timezone.now()
        ).order_by('scheduled_date').first()
        
        if next_interview:
            return {
                'id': next_interview.id,
                'type': next_interview.interview_type,
                'scheduled_date': next_interview.scheduled_date,
                'interviewer': next_interview.interviewer.get_full_name()
            }
        return None


class JobApplicationDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for JobApplication model - used in application details.
    """
    job = JobDetailSerializer(read_only=True)
    screening_answers = ScreeningAnswerSerializer(many=True, read_only=True)
    job_question_answers = JobQuestionAnswerSerializer(many=True, read_only=True)
    status_logs = ApplicationStatusLogSerializer(many=True, read_only=True)
    interviews = ApplicationInterviewSerializer(many=True, read_only=True)
    assigned_recruiter_name = serializers.SerializerMethodField()
    days_since_applied = serializers.SerializerMethodField()
    next_interview = serializers.SerializerMethodField()
    
    class Meta:
        model = JobApplication
        fields = [
            'id', 'job', 'status', 'current_stage', 'stage_1_completed',
            'stage_2_completed', 'stage_3_completed', 'application_completed',
            'cover_letter', 'assigned_recruiter_name', 'recruiter_notes',
            'profile_match_score', 'recruiter_rating', 'source', 'applied_at',
            'last_updated', 'reviewed_at', 'status_changed_at', 'days_since_applied',
            'completion_percentage', 'screening_answers', 'job_question_answers',
            'status_logs', 'interviews', 'next_interview'
        ]
    
    def get_assigned_recruiter_name(self, obj):
        """Get assigned recruiter name."""
        return obj.assigned_recruiter.get_full_name() if obj.assigned_recruiter else None
    
    def get_days_since_applied(self, obj):
        """Get days since application was submitted."""
        return obj.days_since_applied
    
    def get_next_interview(self, obj):
        """Get next scheduled interview with detailed info."""
        next_interview = obj.interviews.filter(
            status__in=['scheduled', 'confirmed'],
            scheduled_date__gt=timezone.now()
        ).order_by('scheduled_date').first()
        
        if next_interview:
            return ApplicationInterviewSerializer(next_interview).data
        return None


class JobApplicationCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating job applications.
    """
    job_id = serializers.IntegerField(write_only=True)
    screening_answers = ScreeningAnswerSerializer(many=True, required=False)
    job_question_answers = JobQuestionAnswerSerializer(many=True, required=False)
    
    class Meta:
        model = JobApplication
        fields = [
            'job_id', 'cover_letter', 'source', 'screening_answers', 
            'job_question_answers'
        ]
    
    def validate_job_id(self, value):
        """Validate that job exists and is active."""
        try:
            job = Job.objects.get(id=value, status='active')
            return value
        except Job.DoesNotExist:
            raise serializers.ValidationError("Job not found or not active")
    
    def validate(self, data):
        """Custom validation."""
        job_id = data.get('job_id')
        if job_id:
            job = Job.objects.get(id=job_id)
            
            # Check if cover letter is required
            if job.requires_cover_letter and not data.get('cover_letter'):
                raise serializers.ValidationError({
                    'cover_letter': 'Cover letter is required for this job'
                })
        
        return data
    
    def create(self, validated_data):
        """Create job application with related answers."""
        job_id = validated_data.pop('job_id')
        screening_answers_data = validated_data.pop('screening_answers', [])
        job_question_answers_data = validated_data.pop('job_question_answers', [])
        
        # Get job and user from context
        job = Job.objects.get(id=job_id)
        user = self.context['request'].user
        
        # Create application
        application = JobApplication.objects.create(
            applicant=user,
            job=job,
            **validated_data
        )
        
        # Create screening answers
        for answer_data in screening_answers_data:
            question_id = answer_data.pop('question_id')
            ScreeningAnswer.objects.create(
                application=application,
                question_id=question_id,
                **answer_data
            )
        
        # Create job question answers
        for answer_data in job_question_answers_data:
            question_id = answer_data.pop('question_id')
            JobQuestionAnswer.objects.create(
                application=application,
                question_id=question_id,
                **answer_data
            )
        
        return application


class ApplicationEligibilitySerializer(serializers.Serializer):
    """
    Serializer for checking application eligibility.
    """
    job_id = serializers.IntegerField()
    
    def validate_job_id(self, value):
        """Validate that job exists and is active."""
        try:
            Job.objects.get(id=value, status='active')
            return value
        except Job.DoesNotExist:
            raise serializers.ValidationError("Job not found or not active")


class ApplicationStageUpdateSerializer(serializers.Serializer):
    """
    Serializer for updating application stages.
    """
    stage_number = serializers.IntegerField(min_value=1, max_value=3)
    completed = serializers.BooleanField(default=True)


class ApplicationStatusUpdateSerializer(serializers.Serializer):
    """
    Serializer for updating application status.
    """
    status = serializers.ChoiceField(choices=JobApplication.STATUS_CHOICES)
    notes = serializers.CharField(required=False, allow_blank=True)