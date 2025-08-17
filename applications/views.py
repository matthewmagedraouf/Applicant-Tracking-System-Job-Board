from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.pagination import PageNumberPagination
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q, Count, Avg
import logging

from .models import (
    JobApplication, ScreeningQuestion, ScreeningAnswer, 
    JobQuestionAnswer, ApplicationStatusLog
)
from .serializers import (
    JobApplicationListSerializer, JobApplicationDetailSerializer,
    JobApplicationCreateSerializer, ApplicationEligibilitySerializer,
    ApplicationStageUpdateSerializer, ApplicationStatusUpdateSerializer,
    ScreeningQuestionSerializer
)
from jobs.models import Job
from candidates.models import ProfileCompletion

logger = logging.getLogger(__name__)


class ApplicationPagination(PageNumberPagination):
    """Custom pagination for application listings."""
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class JobApplicationCreateView(generics.CreateAPIView):
    """
    Create job application with profile completion enforcement and validation.
    """
    serializer_class = JobApplicationCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        """Create application with proper validation and metadata."""
        # Add request metadata
        extra_data = {
            'ip_address': self.get_client_ip(self.request),
            'user_agent': self.request.META.get('HTTP_USER_AGENT', '')
        }
        
        application = serializer.save(**extra_data)
        
        # Log the creation
        logger.info(f"Job application created: User {self.request.user.id} applied for Job {application.job.id}")
        
        return application

    def create(self, request, *args, **kwargs):
        """Override create to add profile completion checks."""
        # Check if profile is 100% complete
        try:
            profile_completion = request.user.profile_completion
            if not request.user.profile_completed or profile_completion.overall_completion_percentage < 100:
                incomplete_sections = self.get_incomplete_sections(profile_completion)
                return Response({
                    'error': 'Profile must be 100% complete to apply for jobs',
                    'completion_percentage': profile_completion.overall_completion_percentage,
                    'incomplete_sections': incomplete_sections,
                    'next_step': 'complete_profile'
                }, status=status.HTTP_400_BAD_REQUEST)
        except ProfileCompletion.DoesNotExist:
            return Response({
                'error': 'Profile completion record not found. Please complete your profile.',
                'completion_percentage': 0,
                'next_step': 'complete_profile'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check for duplicate application
        job_id = request.data.get('job_id')
        if job_id:
            existing_application = JobApplication.objects.filter(
                applicant=request.user,
                job_id=job_id
            ).first()
            
            if existing_application:
                return Response({
                    'error': 'You have already applied for this job',
                    'application_id': existing_application.id,
                    'application_status': existing_application.status
                }, status=status.HTTP_400_BAD_REQUEST)

        # Proceed with standard creation
        response = super().create(request, *args, **kwargs)
        
        # Add success metadata to response
        if response.status_code == 201:
            application_id = response.data.get('id')
            if application_id:
                try:
                    application = JobApplication.objects.select_related('job', 'job__company').get(id=application_id)
                    response.data.update({
                        'message': 'Application submitted successfully',
                        'job_title': application.job.title,
                        'company_name': application.job.company.name,
                        'next_steps': 'Your application is being reviewed. You will receive updates via email.'
                    })
                except JobApplication.DoesNotExist:
                    pass
        
        return response

    def get_incomplete_sections(self, profile_completion):
        """Get list of incomplete profile sections."""
        incomplete = []
        
        section_map = {
            'personal_info_complete': 'Personal Information',
            'contact_info_complete': 'Contact Information',
            'professional_info_complete': 'Professional Information',
            'work_experience_complete': 'Work Experience',
            'education_complete': 'Education',
            'skills_complete': 'Skills',
            'leadership_experience_complete': 'Leadership Experience',
            'certifications_complete': 'Certifications',
            'attachments_complete': 'Resume Upload'
        }
        
        for field, display_name in section_map.items():
            if not getattr(profile_completion, field, False):
                incomplete.append({
                    'section': field.replace('_complete', ''),
                    'display_name': display_name,
                    'required': True
                })
        
        return incomplete

    def get_client_ip(self, request):
        """Get client IP address from request."""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip


class JobApplicationListView(generics.ListAPIView):
    """
    List user's job applications with filtering and search.
    """
    serializer_class = JobApplicationListSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = ApplicationPagination

    def get_queryset(self):
        """Get applications for authenticated user with filters."""
        queryset = JobApplication.objects.filter(
            applicant=self.request.user
        ).select_related(
            'job', 'job__company', 'assigned_recruiter'
        ).prefetch_related(
            'interviews', 'status_logs'
        ).order_by('-applied_at')

        # Apply filters from query params
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)

        stage_filter = self.request.query_params.get('stage')
        if stage_filter:
            try:
                stage_num = int(stage_filter)
                queryset = queryset.filter(current_stage=stage_num)
            except ValueError:
                pass

        company_filter = self.request.query_params.get('company')
        if company_filter:
            queryset = queryset.filter(job__company__name__icontains=company_filter)

        search_query = self.request.query_params.get('search')
        if search_query:
            queryset = queryset.filter(
                Q(job__title__icontains=search_query) |
                Q(job__company__name__icontains=search_query) |
                Q(job__description__icontains=search_query)
            )

        return queryset

    def list(self, request, *args, **kwargs):
        """Override list to add metadata."""
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)
        
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response({
                'applications': serializer.data,
                'total_count': queryset.count(),
                'status_counts': self.get_status_counts(queryset)
            })
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({
            'applications': serializer.data,
            'total_count': queryset.count(),
            'status_counts': self.get_status_counts(queryset)
        })

    def get_status_counts(self, queryset):
        """Get count of applications by status."""
        from django.db.models import Count
        status_counts = queryset.values('status').annotate(count=Count('status'))
        return {item['status']: item['count'] for item in status_counts}


class JobApplicationDetailView(generics.RetrieveAPIView):
    """
    Get detailed job application information.
    """
    serializer_class = JobApplicationDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'id'
    lookup_url_kwarg = 'application_id'

    def get_queryset(self):
        """Get applications for authenticated user with all related data."""
        return JobApplication.objects.filter(
            applicant=self.request.user
        ).select_related(
            'job', 'job__company', 'assigned_recruiter', 'job__posted_by'
        ).prefetch_related(
            'job__custom_questions',
            'screening_answers__question',
            'job_question_answers__question',
            'status_logs__changed_by',
            'interviews__interviewer',
            'interviews__additional_interviewers'
        )


class ApplicationStageUpdateView(APIView):
    """
    Update application stage completion.
    """
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, application_id):
        """Update stage completion for user's application."""
        try:
            application = JobApplication.objects.get(
                id=application_id,
                applicant=request.user
            )
        except JobApplication.DoesNotExist:
            return Response({
                'error': 'Application not found'
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = ApplicationStageUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'error': 'Invalid data',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        stage_number = serializer.validated_data['stage_number']
        completed = serializer.validated_data.get('completed', True)

        if completed:
            application.mark_stage_completed(stage_number)
        else:
            # Mark stage as incomplete
            stage_field = f'stage_{stage_number}_completed'
            if hasattr(application, stage_field):
                setattr(application, stage_field, False)
                application.save(update_fields=[stage_field])

        return Response({
            'message': f'Stage {stage_number} updated successfully',
            'stage_progress': {
                'stage_1_completed': application.stage_1_completed,
                'stage_2_completed': application.stage_2_completed,
                'stage_3_completed': application.stage_3_completed,
                'application_completed': application.application_completed,
                'current_stage': application.current_stage,
                'completion_percentage': application.completion_percentage
            }
        })


class ScreeningQuestionsView(generics.ListAPIView):
    """
    Get active screening questions.
    """
    serializer_class = ScreeningQuestionSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        """Get all active screening questions."""
        return ScreeningQuestion.objects.filter(
            is_active=True
        ).order_by('display_order', 'created_at')


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def application_statistics(request):
    """
    Get user's application statistics.
    """
    user_applications = JobApplication.objects.filter(applicant=request.user)
    
    # Status counts
    status_counts = user_applications.values('status').annotate(count=Count('status'))
    status_dict = {item['status']: item['count'] for item in status_counts}
    
    # Stage counts
    stage_counts = user_applications.values('current_stage').annotate(count=Count('current_stage'))
    stage_dict = {f'stage_{item["current_stage"]}': item['count'] for item in stage_counts}
    
    # Recent activity
    recent_applications = user_applications.select_related(
        'job', 'job__company'
    ).order_by('-applied_at')[:5]
    
    recent_activity = []
    for app in recent_applications:
        recent_activity.append({
            'id': app.id,
            'job_title': app.job.title,
            'company_name': app.job.company.name,
            'status': app.status,
            'applied_at': app.applied_at,
            'days_since_applied': app.days_since_applied
        })
    
    return Response({
        'total_applications': user_applications.count(),
        'status_counts': status_dict,
        'stage_counts': stage_dict,
        'recent_activity': recent_activity,
        'average_match_score': user_applications.aggregate(
            avg_score=Avg('profile_match_score')
        )['avg_score'] or 0,
        'last_updated': timezone.now()
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def check_application_eligibility(request, job_id):
    """
    Check if user is eligible to apply for a specific job.
    """
    try:
        # Check if job exists and is active
        job = Job.objects.get(id=job_id, status='active')
        
        # Check profile completion
        try:
            profile_completion = request.user.profile_completion
            if not request.user.profile_completed or profile_completion.overall_completion_percentage < 100:
                incomplete_sections = []
                section_map = {
                    'personal_info_complete': 'Personal Information',
                    'contact_info_complete': 'Contact Information',
                    'professional_info_complete': 'Professional Information',
                    'work_experience_complete': 'Work Experience',
                    'education_complete': 'Education',
                    'skills_complete': 'Skills',
                    'leadership_experience_complete': 'Leadership Experience',
                    'certifications_complete': 'Certifications',
                    'attachments_complete': 'Resume Upload'
                }
                
                for field, display_name in section_map.items():
                    if not getattr(profile_completion, field, False):
                        incomplete_sections.append(display_name)
                
                return Response({
                    'eligible': False,
                    'reason': 'profile_incomplete',
                    'message': 'Profile must be 100% complete to apply for jobs',
                    'completion_percentage': profile_completion.overall_completion_percentage,
                    'incomplete_sections': incomplete_sections
                }, status=status.HTTP_200_OK)
        except ProfileCompletion.DoesNotExist:
            return Response({
                'eligible': False,
                'reason': 'profile_incomplete',
                'message': 'Profile completion record not found',
                'completion_percentage': 0,
                'incomplete_sections': ['All sections']
            }, status=status.HTTP_200_OK)

        # Check if user already applied
        existing_application = JobApplication.objects.filter(
            applicant=request.user,
            job=job
        ).first()
        
        if existing_application:
            return Response({
                'eligible': False,
                'reason': 'already_applied',
                'message': 'You have already applied for this job',
                'application_id': existing_application.id,
                'application_status': existing_application.status
            }, status=status.HTTP_200_OK)

        return Response({
            'eligible': True,
            'message': 'You are eligible to apply for this job',
            'job_title': job.title,
            'company_name': job.company.name
        }, status=status.HTTP_200_OK)

    except Job.DoesNotExist:
        return Response({
            'eligible': False,
            'reason': 'job_not_found',
            'message': 'Job not found or not active'
        }, status=status.HTTP_404_NOT_FOUND)
