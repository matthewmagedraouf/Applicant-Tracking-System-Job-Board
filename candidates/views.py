from rest_framework import generics, status, permissions, viewsets
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.core.files.storage import default_storage
from django.core.files.base import ContentFile
from django.utils import timezone
import json

from .models import (
    PersonalInfo, ContactInfo, ProfessionalInfo, 
    WorkExperience, Education, Skill, Certification, 
    ProfileAttachment, ProfileCompletion
)
from .serializers import (
    PersonalInfoSerializer, ContactInfoSerializer, ProfessionalInfoSerializer,
    WorkExperienceSerializer, EducationSerializer, SkillsSerializer,
    CertificationsSerializer, AttachmentsSerializer, ProfileCompletionSerializer,
    CompleteProfileSerializer
)


class PersonalInfoView(generics.RetrieveUpdateAPIView, generics.CreateAPIView):
    """Personal information endpoint"""
    serializer_class = PersonalInfoSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        try:
            return PersonalInfo.objects.get(user=self.request.user)
        except PersonalInfo.DoesNotExist:
            # Return None if doesn't exist - will trigger 404 for GET requests
            return None

    def get(self, request, *args, **kwargs):
        """Get personal info, return 404 if doesn't exist"""
        try:
            instance = PersonalInfo.objects.get(user=request.user)
            serializer = self.get_serializer(instance)
            return Response(serializer.data)
        except PersonalInfo.DoesNotExist:
            return Response(
                {'detail': 'Personal information not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

    def perform_create(self, serializer):
        # Check if user already has personal info, update instead of create
        try:
            existing = PersonalInfo.objects.get(user=self.request.user)
            # Update existing record
            for attr, value in serializer.validated_data.items():
                setattr(existing, attr, value)
            existing.save()
            serializer.instance = existing
        except PersonalInfo.DoesNotExist:
            # Create new record
            serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class ContactInfoView(generics.RetrieveUpdateAPIView, generics.CreateAPIView):
    """Contact information endpoint"""
    serializer_class = ContactInfoSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        try:
            return ContactInfo.objects.get(user=self.request.user)
        except ContactInfo.DoesNotExist:
            return None

    def get(self, request, *args, **kwargs):
        """Get contact info, return 404 if doesn't exist"""
        try:
            instance = ContactInfo.objects.get(user=request.user)
            serializer = self.get_serializer(instance)
            return Response(serializer.data)
        except ContactInfo.DoesNotExist:
            return Response(
                {'detail': 'Contact information not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

    def perform_create(self, serializer):
        # Check if user already has contact info, update instead of create
        try:
            existing = ContactInfo.objects.get(user=self.request.user)
            # Update existing record
            for attr, value in serializer.validated_data.items():
                setattr(existing, attr, value)
            existing.save()
            serializer.instance = existing
        except ContactInfo.DoesNotExist:
            # Create new record
            serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class ProfessionalInfoView(generics.RetrieveUpdateAPIView, generics.CreateAPIView):
    """Professional information endpoint"""
    serializer_class = ProfessionalInfoSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        try:
            return ProfessionalInfo.objects.get(user=self.request.user)
        except ProfessionalInfo.DoesNotExist:
            return None

    def get(self, request, *args, **kwargs):
        """Get professional info, return 404 if doesn't exist"""
        try:
            instance = ProfessionalInfo.objects.get(user=request.user)
            serializer = self.get_serializer(instance)
            return Response(serializer.data)
        except ProfessionalInfo.DoesNotExist:
            return Response(
                {'detail': 'Professional information not found'}, 
                status=status.HTTP_404_NOT_FOUND
            )

    def perform_create(self, serializer):
        # Check if user already has professional info, update instead of create
        try:
            existing = ProfessionalInfo.objects.get(user=self.request.user)
            # Update existing record
            for attr, value in serializer.validated_data.items():
                setattr(existing, attr, value)
            existing.save()
            serializer.instance = existing
        except ProfessionalInfo.DoesNotExist:
            # Create new record
            serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class WorkExperienceViewSet(viewsets.ModelViewSet):
    """Work experience CRUD operations"""
    serializer_class = WorkExperienceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WorkExperience.objects.filter(user=self.request.user).order_by('-start_date')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class EducationViewSet(viewsets.ModelViewSet):
    """Education CRUD operations"""
    serializer_class = EducationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Education.objects.filter(user=self.request.user).order_by('-start_date')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class SkillsView(viewsets.ModelViewSet):
    """Skills CRUD operations"""
    serializer_class = SkillsSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Skill.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class CertificationsViewSet(viewsets.ModelViewSet):
    """Certifications CRUD operations"""
    serializer_class = CertificationsSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Certification.objects.filter(user=self.request.user).order_by('-issue_date')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class AttachmentsView(viewsets.ModelViewSet):
    """File attachments CRUD operations"""
    serializer_class = AttachmentsSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ProfileAttachment.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_update(self, serializer):
        serializer.save(user=self.request.user)


class ProfileCompletionView(generics.RetrieveAPIView):
    """Profile completion status with detailed section tracking"""
    serializer_class = ProfileCompletionSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        obj, created = ProfileCompletion.objects.get_or_create(user=self.request.user)
        # Always recalculate on retrieval to ensure accuracy
        self._update_completion(obj)
        return obj

    def _update_completion(self, profile_completion):
        """Update completion percentage based on detailed section requirements"""
        user = self.request.user
        
        # Check each section's completion status with specific requirements
        sections = {
            'personal_info_complete': self._check_personal_info_complete(user),
            'contact_info_complete': self._check_contact_info_complete(user),
            'professional_info_complete': self._check_professional_info_complete(user),
            'work_experience_complete': self._check_work_experience_complete(user),
            'education_complete': self._check_education_complete(user),
            'skills_complete': self._check_skills_complete(user),
            'leadership_experience_complete': self._check_leadership_complete(user),
            'certifications_complete': self._check_certifications_complete(user),
            'attachments_complete': self._check_attachments_complete(user),
        }
        
        # Calculate completion percentage
        completed_sections = sum(sections.values())
        total_sections = len(sections)
        completion_percentage = (completed_sections / total_sections) * 100
        
        # Update ProfileCompletion model
        for field, value in sections.items():
            setattr(profile_completion, field, value)
        
        profile_completion.overall_completion_percentage = completion_percentage
        profile_completion.last_completion_check = timezone.now()
        profile_completion.save()
        
        # Update user's profile_completed flag
        user.profile_completed = completion_percentage == 100
        user.profile_completion_percentage = completion_percentage
        user.save(update_fields=['profile_completed', 'profile_completion_percentage'])
    
    def _check_personal_info_complete(self, user):
        """Check if personal info section is complete"""
        try:
            personal_info = PersonalInfo.objects.get(user=user)
            required_fields = [
                'first_name', 'last_name', 'birth_date', 'gender', 
                'nationality', 'marital_status', 'military_service'
            ]
            return all(getattr(personal_info, field) for field in required_fields)
        except PersonalInfo.DoesNotExist:
            return False
    
    def _check_contact_info_complete(self, user):
        """Check if contact info section is complete"""
        try:
            contact_info = ContactInfo.objects.get(user=user)
            required_fields = [
                'street_address', 'country', 'city', 'mobile_number_1'
            ]
            return all(getattr(contact_info, field) for field in required_fields)
        except ContactInfo.DoesNotExist:
            return False
    
    def _check_professional_info_complete(self, user):
        """Check if professional info section is complete"""
        try:
            prof_info = ProfessionalInfo.objects.get(user=user)
            required_fields = [
                'notice_period', 'last_net_salary', 'career_level', 'min_salary_expectation'
            ]
            return all(getattr(prof_info, field) for field in required_fields)
        except ProfessionalInfo.DoesNotExist:
            return False
    
    def _check_work_experience_complete(self, user):
        """Check if work experience section is complete (at least 1 entry)"""
        work_experiences = WorkExperience.objects.filter(user=user)
        if not work_experiences.exists():
            return False
        
        # Check if at least one work experience has all required fields
        for exp in work_experiences:
            required_fields = [
                'company_name', 'job_title', 'industry', 'start_date'
            ]
            if all(getattr(exp, field) for field in required_fields):
                return True
        return False
    
    def _check_education_complete(self, user):
        """Check if education section is complete (at least 1 entry)"""
        educations = Education.objects.filter(user=user)
        if not educations.exists():
            return False
        
        # Check if at least one education has all required fields
        for edu in educations:
            required_fields = [
                'degree_type', 'field_of_study', 'institution_name', 'country'
            ]
            if all(getattr(edu, field) for field in required_fields):
                return True
        return False
    
    def _check_skills_complete(self, user):
        """Check if skills section is complete (at least 3 skills)"""
        return Skill.objects.filter(user=user).count() >= 3
    
    def _check_leadership_complete(self, user):
        """Check if leadership experience is provided"""
        from .models import LeadershipExperience
        return LeadershipExperience.objects.filter(user=user).exists()
    
    def _check_certifications_complete(self, user):
        """Check if certifications are provided (optional but recommended)"""
        return Certification.objects.filter(user=user).exists()
    
    def _check_attachments_complete(self, user):
        """Check if resume is uploaded"""
        return ProfileAttachment.objects.filter(user=user, file_type='resume').exists()

    def post(self, request):
        """Recalculate profile completion on demand"""
        profile_completion = self.get_object()
        serializer = self.get_serializer(profile_completion)
        return Response({
            'message': 'Profile completion recalculated',
            'data': serializer.data
        }, status=status.HTTP_200_OK)


class CompleteProfileView(generics.CreateAPIView):
    """Create or update complete profile in one request"""
    serializer_class = CompleteProfileSerializer
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        profile_data = serializer.save()
        
        return Response({
            'message': 'Profile updated successfully',
            'data': profile_data
        }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_complete_profile(request):
    """Get complete profile data for a user"""
    user = request.user
    
    try:
        # Get all profile sections
        personal_info = PersonalInfo.objects.filter(user=user).first()
        contact_info = ContactInfo.objects.filter(user=user).first()
        professional_info = ProfessionalInfo.objects.filter(user=user).first()
        work_experience = WorkExperience.objects.filter(user=user).order_by('-start_date')
        education = Education.objects.filter(user=user).order_by('-start_date')
        skills = Skill.objects.filter(user=user).first()
        certifications = Certification.objects.filter(user=user).order_by('-issue_date')
        attachments = ProfileAttachment.objects.filter(user=user).first()
        profile_completion = ProfileCompletion.objects.filter(user=user).first()

        # Serialize data
        profile_data = {
            'personal_info': PersonalInfoSerializer(personal_info).data if personal_info else None,
            'contact_info': ContactInfoSerializer(contact_info).data if contact_info else None,
            'professional_info': ProfessionalInfoSerializer(professional_info).data if professional_info else None,
            'work_experience': WorkExperienceSerializer(work_experience, many=True).data,
            'education': EducationSerializer(education, many=True).data,
            'skills': SkillsSerializer(skills).data if skills else None,
            'certifications': CertificationsSerializer(certifications, many=True).data,
            'attachments': AttachmentsSerializer(attachments).data if attachments else None,
            'profile_completion': ProfileCompletionSerializer(profile_completion).data if profile_completion else None,
        }

        return Response({
            'message': 'Profile retrieved successfully',
            'data': profile_data
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'error': 'Failed to retrieve profile',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_file(request):
    """Upload files (resume, cover letter, portfolio, etc.)"""
    try:
        file_type = request.data.get('file_type')  # 'resume', 'cover_letter', 'portfolio', 'other'
        uploaded_file = request.FILES.get('file')
        
        if not file_type or not uploaded_file:
            return Response({
                'error': 'file_type and file are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Validate file type
        allowed_types = {
            'resume': ['.pdf', '.doc', '.docx'],
            'cover_letter': ['.pdf', '.doc', '.docx'],
            'portfolio': ['.pdf', '.jpg', '.jpeg', '.png', '.zip'],
            'profile_photo': ['.jpg', '.jpeg', '.png', '.webp'],
            'other': ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.zip']
        }

        file_extension = '.' + uploaded_file.name.split('.')[-1].lower()
        if file_extension not in allowed_types.get(file_type, []):
            return Response({
                'error': f'File type {file_extension} not allowed for {file_type}'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check file size (10MB limit)
        if uploaded_file.size > 10 * 1024 * 1024:
            return Response({
                'error': 'File size exceeds 10MB limit'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Save file
        file_path = f'profiles/{request.user.id}/{file_type}/{uploaded_file.name}'
        saved_path = default_storage.save(file_path, ContentFile(uploaded_file.read()))

        # Handle profile_photo separately
        if file_type == 'profile_photo':
            # Update PersonalInfo model
            personal_info, created = PersonalInfo.objects.get_or_create(user=request.user)
            personal_info.profile_photo = saved_path
            personal_info.save()
        else:
            # Update or create attachments record for other file types
            attachments, created = ProfileAttachment.objects.get_or_create(user=request.user)
            setattr(attachments, file_type, saved_path)
            attachments.save()

        return Response({
            'message': 'File uploaded successfully',
            'file_path': saved_path,
            'file_type': file_type
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({
            'error': 'File upload failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def auto_save_profile(request):
    """Auto-save profile section"""
    try:
        section = request.data.get('section')
        data = request.data.get('data')
        
        if not section or not data:
            return Response({
                'error': 'section and data are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Route to appropriate serializer based on section
        serializer_map = {
            'personal_info': PersonalInfoSerializer,
            'contact_info': ContactInfoSerializer,
            'professional_info': ProfessionalInfoSerializer,
            'skills': SkillsSerializer,
        }

        if section not in serializer_map:
            return Response({
                'error': f'Invalid section: {section}'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Get or create the model instance
        model_map = {
            'personal_info': PersonalInfo,
            'contact_info': ContactInfo,
            'professional_info': ProfessionalInfo,
            'skills': Skill,
        }

        model_class = model_map[section]
        instance, created = model_class.objects.get_or_create(user=request.user)

        # Update the instance
        serializer = serializer_map[section](instance, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': f'{section} auto-saved successfully',
                'data': serializer.data
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'error': 'Invalid data',
                'details': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

    except Exception as e:
        return Response({
            'error': 'Auto-save failed',
            'details': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
