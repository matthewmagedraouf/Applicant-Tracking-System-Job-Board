from rest_framework import serializers
from .models import (
    PersonalInfo, ContactInfo, ProfessionalInfo, 
    WorkExperience, Education, Skill, Certification, 
    ProfileAttachment, ProfileCompletion
)


class PersonalInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = PersonalInfo
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class ContactInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactInfo
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class ProfessionalInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfessionalInfo
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class WorkExperienceSerializer(serializers.ModelSerializer):
    achievements = serializers.ListField(
        child=serializers.CharField(max_length=500),
        required=False,
        allow_empty=True
    )

    class Meta:
        model = WorkExperience
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']

    def validate(self, data):
        """Validate that end_date is after start_date if provided"""
        if data.get('end_date') and data.get('start_date'):
            if data['end_date'] <= data['start_date']:
                raise serializers.ValidationError(
                    "End date must be after start date"
                )
        
        # If current job, end_date should be None
        if data.get('is_current_job') and data.get('end_date'):
            data['end_date'] = None
            
        return data


class EducationSerializer(serializers.ModelSerializer):
    achievements = serializers.ListField(
        child=serializers.CharField(max_length=500),
        required=False,
        allow_empty=True
    )

    class Meta:
        model = Education
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']

    def validate(self, data):
        """Validate that end_date is after start_date if provided"""
        if data.get('end_date') and data.get('start_date'):
            if data['end_date'] <= data['start_date']:
                raise serializers.ValidationError(
                    "End date must be after start date"
                )
        
        # If currently studying, end_date should be None
        if data.get('is_currently_studying') and data.get('end_date'):
            data['end_date'] = None
            
        return data


class SkillsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class CertificationsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Certification
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']

    def validate(self, data):
        """Validate that expiry_date is after issue_date if provided"""
        if data.get('expiry_date') and data.get('issue_date'):
            if data['expiry_date'] <= data['issue_date']:
                raise serializers.ValidationError(
                    "Expiry date must be after issue date"
                )
        return data


class AttachmentsSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileAttachment
        fields = '__all__'
        read_only_fields = ['user', 'uploaded_at', 'updated_at']


class ProfileCompletionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileCompletion
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']


class CompleteProfileSerializer(serializers.Serializer):
    """Serializer for creating/updating complete profile in one request"""
    personal_info = PersonalInfoSerializer(required=False)
    contact_info = ContactInfoSerializer(required=False)
    professional_info = ProfessionalInfoSerializer(required=False)
    work_experience = WorkExperienceSerializer(many=True, required=False)
    education = EducationSerializer(many=True, required=False)
    skills = SkillsSerializer(required=False)
    certifications = CertificationsSerializer(many=True, required=False)
    attachments = AttachmentsSerializer(required=False)

    def create(self, validated_data):
        """Create complete profile for user"""
        user = self.context['request'].user
        
        # Create or update each section
        profile_data = {}
        
        # Personal Info
        if 'personal_info' in validated_data:
            personal_info, created = PersonalInfo.objects.get_or_create(
                user=user,
                defaults=validated_data['personal_info']
            )
            if not created:
                for attr, value in validated_data['personal_info'].items():
                    setattr(personal_info, attr, value)
                personal_info.save()
            profile_data['personal_info'] = personal_info

        # Contact Info
        if 'contact_info' in validated_data:
            contact_info, created = ContactInfo.objects.get_or_create(
                user=user,
                defaults=validated_data['contact_info']
            )
            if not created:
                for attr, value in validated_data['contact_info'].items():
                    setattr(contact_info, attr, value)
                contact_info.save()
            profile_data['contact_info'] = contact_info

        # Professional Info
        if 'professional_info' in validated_data:
            professional_info, created = ProfessionalInfo.objects.get_or_create(
                user=user,
                defaults=validated_data['professional_info']
            )
            if not created:
                for attr, value in validated_data['professional_info'].items():
                    setattr(professional_info, attr, value)
                professional_info.save()
            profile_data['professional_info'] = professional_info

        # Work Experience
        if 'work_experience' in validated_data:
            # Clear existing work experience
            WorkExperience.objects.filter(user=user).delete()
            # Create new work experience entries
            work_experiences = []
            for exp_data in validated_data['work_experience']:
                exp_data['user'] = user
                work_exp = WorkExperience.objects.create(**exp_data)
                work_experiences.append(work_exp)
            profile_data['work_experience'] = work_experiences

        # Education
        if 'education' in validated_data:
            # Clear existing education
            Education.objects.filter(user=user).delete()
            # Create new education entries
            educations = []
            for edu_data in validated_data['education']:
                edu_data['user'] = user
                education = Education.objects.create(**edu_data)
                educations.append(education)
            profile_data['education'] = educations

        # Skills
        if 'skills' in validated_data:
            skills, created = Skill.objects.get_or_create(
                user=user,
                defaults=validated_data['skills']
            )
            if not created:
                for attr, value in validated_data['skills'].items():
                    setattr(skills, attr, value)
                skills.save()
            profile_data['skills'] = skills

        # Certifications
        if 'certifications' in validated_data:
            # Clear existing certifications
            Certification.objects.filter(user=user).delete()
            # Create new certification entries
            certifications = []
            for cert_data in validated_data['certifications']:
                cert_data['user'] = user
                certification = Certification.objects.create(**cert_data)
                certifications.append(certification)
            profile_data['certifications'] = certifications

        # Attachments
        if 'attachments' in validated_data:
            attachments, created = ProfileAttachment.objects.get_or_create(
                user=user,
                defaults=validated_data['attachments']
            )
            if not created:
                for attr, value in validated_data['attachments'].items():
                    setattr(attachments, attr, value)
                attachments.save()
            profile_data['attachments'] = attachments

        # Update profile completion
        self._update_profile_completion(user)
        
        return profile_data

    def _update_profile_completion(self, user):
        """Calculate and update profile completion percentage"""
        completion_data = {}
        
        # Check each section
        sections = {
            'personal_info': PersonalInfo.objects.filter(user=user).exists(),
            'contact_info': ContactInfo.objects.filter(user=user).exists(),
            'professional_info': ProfessionalInfo.objects.filter(user=user).exists(),
            'work_experience': WorkExperience.objects.filter(user=user).exists(),
            'education': Education.objects.filter(user=user).exists(),
            'skills': Skill.objects.filter(user=user).exists(),
            'certifications': Certification.objects.filter(user=user).exists(),
            'attachments': ProfileAttachment.objects.filter(user=user).exists(),
        }
        
        # Calculate completion percentage
        completed_sections = sum(sections.values())
        total_sections = len(sections)
        completion_percentage = (completed_sections / total_sections) * 100
        
        # Update or create profile completion
        profile_completion, created = ProfileCompletion.objects.get_or_create(
            user=user,
            defaults={
                'completion_percentage': completion_percentage,
                **{f'has_{section}': completed for section, completed in sections.items()}
            }
        )
        
        if not created:
            profile_completion.completion_percentage = completion_percentage
            for section, completed in sections.items():
                setattr(profile_completion, f'has_{section}', completed)
            profile_completion.save()
        
        return profile_completion