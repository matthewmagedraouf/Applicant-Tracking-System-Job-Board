from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.pagination import PageNumberPagination
from django.shortcuts import get_object_or_404
from django.db.models import Q, F, Count
from django.utils import timezone
from datetime import timedelta
import logging

from .models import Job, Company, JobQuestion
from .serializers import (
    JobListSerializer, JobDetailSerializer, CompanySerializer, 
    CompanyDetailSerializer, JobSearchSerializer
)

logger = logging.getLogger(__name__)


class JobPagination(PageNumberPagination):
    """Custom pagination for job listings."""
    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100


class JobListView(generics.ListAPIView):
    """
    List all active jobs - PUBLIC endpoint (no authentication required).
    """
    serializer_class = JobListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = JobPagination
    
    def get_queryset(self):
        """Get active jobs with company information."""
        queryset = Job.objects.filter(
            status='active'
        ).select_related(
            'company', 'posted_by'
        ).prefetch_related(
            'custom_questions'
        ).order_by('-featured', '-published_at', '-created_at')
        
        return queryset
    
    def list(self, request, *args, **kwargs):
        """Override list to add metadata with consistent structure."""
        queryset = self.get_queryset()
        page = self.paginate_queryset(queryset)
        
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            # Create consistent paginated response structure
            paginated_response = self.get_paginated_response(serializer.data)
            paginated_data = paginated_response.data
            
            # Wrap in results structure that frontend expects
            return Response({
                'count': paginated_data.get('count', 0),
                'next': paginated_data.get('next'),
                'previous': paginated_data.get('previous'),
                'results': {
                    'jobs': serializer.data,
                    'total_count': queryset.count(),
                    'featured_count': queryset.filter(featured=True).count()
                }
            })
        
        serializer = self.get_serializer(queryset, many=True)
        total_count = queryset.count()
        return Response({
            'count': total_count,
            'next': None,
            'previous': None,
            'results': {
                'jobs': serializer.data,
                'total_count': total_count,
                'featured_count': queryset.filter(featured=True).count()
            }
        })


class JobDetailView(generics.RetrieveAPIView):
    """
    Get specific job details - PUBLIC endpoint (no authentication required).
    """
    serializer_class = JobDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'id'
    
    def get_queryset(self):
        """Get active jobs with related data."""
        return Job.objects.filter(
            status='active'
        ).select_related(
            'company', 'posted_by'
        ).prefetch_related(
            'custom_questions'
        )
    
    def retrieve(self, request, *args, **kwargs):
        """Override retrieve to increment view count."""
        instance = self.get_object()
        
        # Increment view count
        Job.objects.filter(id=instance.id).update(view_count=F('view_count') + 1)
        
        # Refresh instance to get updated view count
        instance.refresh_from_db()
        
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class JobSearchView(APIView):
    """
    Search and filter jobs - PUBLIC endpoint (no authentication required).
    """
    permission_classes = [permissions.AllowAny]
    pagination_class = JobPagination
    
    def get(self, request):
        """Search jobs with various filters."""
        # Validate search parameters
        search_serializer = JobSearchSerializer(data=request.query_params)
        if not search_serializer.is_valid():
            return Response(
                {'error': 'Invalid search parameters', 'details': search_serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Start with active jobs with optimized queries
        queryset = Job.objects.filter(
            status='active'
        ).select_related('company', 'posted_by')
        
        # Apply filters
        filters = search_serializer.validated_data
        
        # Text search
        if filters.get('search'):
            search_term = filters['search']
            queryset = queryset.filter(
                Q(title__icontains=search_term) |
                Q(description__icontains=search_term) |
                Q(company__name__icontains=search_term) |
                Q(skills_required__icontains=search_term) |
                Q(tags__icontains=search_term)
            )
        
        # Location filter
        if filters.get('location'):
            location = filters['location']
            queryset = queryset.filter(
                Q(location_city__icontains=location) |
                Q(location_country__icontains=location)
            )
        
        # Job type filter
        if filters.get('job_type'):
            queryset = queryset.filter(job_type=filters['job_type'])
        
        # Experience level filter
        if filters.get('experience_level'):
            queryset = queryset.filter(experience_level=filters['experience_level'])
        
        # Work arrangement filter
        if filters.get('work_arrangement'):
            queryset = queryset.filter(work_arrangement=filters['work_arrangement'])
        
        # Company filter
        if filters.get('company'):
            queryset = queryset.filter(company__name__icontains=filters['company'])
        
        # Industry filter
        if filters.get('industry'):
            queryset = queryset.filter(company__industry=filters['industry'])
        
        # Salary filters
        if filters.get('salary_min'):
            queryset = queryset.filter(salary_min__gte=filters['salary_min'])
        
        if filters.get('salary_max'):
            queryset = queryset.filter(salary_max__lte=filters['salary_max'])
        
        # Featured only filter
        if filters.get('featured_only'):
            queryset = queryset.filter(featured=True)
        
        # Posted since filter (jobs posted within X days)
        if filters.get('posted_since'):
            since_date = timezone.now() - timedelta(days=filters['posted_since'])
            queryset = queryset.filter(published_at__gte=since_date)
        
        # Apply ordering
        ordering = filters.get('ordering', 'latest')
        ordering_map = {
            'latest': ['-featured', '-published_at', '-created_at'],
            'oldest': ['published_at', 'created_at'],
            'salary_desc': ['-salary_max', '-salary_min'],
            'salary_asc': ['salary_min', 'salary_max'],
            'company_name': ['company__name', '-published_at']
        }
        
        if ordering in ordering_map:
            queryset = queryset.order_by(*ordering_map[ordering])
        else:
            queryset = queryset.order_by('-featured', '-published_at', '-created_at')
        
        # Pagination
        paginator = JobPagination()
        page = paginator.paginate_queryset(queryset, request)
        
        if page is not None:
            serializer = JobListSerializer(page, many=True)
            # Create consistent paginated response structure
            paginated_response = paginator.get_paginated_response(serializer.data)
            paginated_data = paginated_response.data
            
            return Response({
                'count': paginated_data.get('count', 0),
                'next': paginated_data.get('next'),
                'previous': paginated_data.get('previous'),
                'results': {
                    'jobs': serializer.data,
                    'total_count': queryset.count(),
                    'featured_count': queryset.filter(featured=True).count(),
                    'search_params': filters
                }
            })
        
        serializer = JobListSerializer(queryset, many=True)
        total_count = queryset.count()
        return Response({
            'count': total_count,
            'next': None,
            'previous': None,
            'results': {
                'jobs': serializer.data,
                'total_count': total_count,
                'featured_count': queryset.filter(featured=True).count(),
                'search_params': filters
            }
        })


class CompanyListView(generics.ListAPIView):
    """
    List all active companies - PUBLIC endpoint.
    """
    serializer_class = CompanySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = JobPagination
    
    def get_queryset(self):
        """Get active companies with jobs."""
        return Company.objects.filter(
            is_active=True,
            jobs__status='active'
        ).distinct().select_related(
            'created_by'
        ).prefetch_related(
            'jobs'
        ).order_by('name')


class CompanyDetailView(generics.RetrieveAPIView):
    """
    Get specific company details with job statistics - PUBLIC endpoint.
    """
    serializer_class = CompanyDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'id'
    
    def get_queryset(self):
        """Get active companies."""
        return Company.objects.filter(
            is_active=True
        ).select_related(
            'created_by'
        ).prefetch_related(
            'jobs__company'
        )


class CompanyJobsView(generics.ListAPIView):
    """
    List all active jobs for a specific company - PUBLIC endpoint.
    """
    serializer_class = JobListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = JobPagination
    
    def get_queryset(self):
        """Get active jobs for the specified company."""
        company_id = self.kwargs['company_id']
        return Job.objects.filter(
            company__id=company_id,
            status='active'
        ).select_related(
            'company', 'posted_by'
        ).prefetch_related(
            'custom_questions'
        ).order_by('-featured', '-published_at')


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def job_statistics(request):
    """
    Get job statistics - PUBLIC endpoint.
    """
    try:
        total_jobs = Job.objects.filter(status='active').count()
        total_companies = Company.objects.filter(is_active=True, jobs__status='active').distinct().count()
        featured_jobs = Job.objects.filter(status='active', featured=True).count()
        
        # Get job counts by type
        job_types = Job.objects.filter(
            status='active'
        ).values('job_type').annotate(count=Count('id'))
        
        # Get job counts by experience level
        experience_levels = Job.objects.filter(
            status='active'
        ).values('experience_level').annotate(count=Count('id'))
        
        # Get top industries
        top_industries = Company.objects.filter(
            is_active=True, jobs__status='active'
        ).values('industry').annotate(
            job_count=Count('jobs', filter=Q(jobs__status='active'))
        ).order_by('-job_count')[:10]
        
        return Response({
            'total_jobs': total_jobs,
            'total_companies': total_companies,
            'featured_jobs': featured_jobs,
            'job_types': list(job_types),
            'experience_levels': list(experience_levels),
            'top_industries': list(top_industries),
            'last_updated': timezone.now()
        })
    
    except Exception as e:
        logger.error(f"Error getting job statistics: {e}")
        return Response({
            'error': 'Failed to get statistics'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def job_filters(request):
    """
    Get available filter options for job search - PUBLIC endpoint.
    """
    try:
        # Get distinct values for filters
        job_types = Job.objects.filter(
            status='active'
        ).values_list('job_type', flat=True).distinct()
        
        experience_levels = Job.objects.filter(
            status='active'
        ).values_list('experience_level', flat=True).distinct()
        
        work_arrangements = Job.objects.filter(
            status='active'
        ).values_list('work_arrangement', flat=True).distinct()
        
        locations = Job.objects.filter(
            status='active'
        ).exclude(
            location_city__isnull=True, location_country__isnull=True
        ).values_list('location_city', 'location_country').distinct()
        
        industries = Company.objects.filter(
            is_active=True, jobs__status='active'
        ).values_list('industry', flat=True).distinct()
        
        # Format locations
        formatted_locations = []
        for city, country in locations:
            if city and country:
                formatted_locations.append(f"{city}, {country}")
            elif country:
                formatted_locations.append(country)
        
        return Response({
            'job_types': [jt for jt in job_types if jt],
            'experience_levels': [el for el in experience_levels if el],
            'work_arrangements': [wa for wa in work_arrangements if wa],
            'locations': sorted(set(formatted_locations)),
            'industries': [ind for ind in industries if ind],
        })
    
    except Exception as e:
        logger.error(f"Error getting job filters: {e}")
        return Response({
            'error': 'Failed to get filter options'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
