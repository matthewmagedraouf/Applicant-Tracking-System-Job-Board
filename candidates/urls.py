from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

# Create router for ViewSets
router = DefaultRouter()
router.register(r'work-experience', views.WorkExperienceViewSet, basename='work-experience')
router.register(r'education', views.EducationViewSet, basename='education')
router.register(r'skills', views.SkillsView, basename='skills')
router.register(r'certifications', views.CertificationsViewSet, basename='certifications')
router.register(r'attachments', views.AttachmentsView, basename='attachments')

urlpatterns = [
    # Individual profile sections (non-ViewSet endpoints)
    path('personal-info/', views.PersonalInfoView.as_view(), name='personal-info'),
    path('contact-info/', views.ContactInfoView.as_view(), name='contact-info'),
    path('professional-info/', views.ProfessionalInfoView.as_view(), name='professional-info'),
    path('completion/', views.ProfileCompletionView.as_view(), name='profile-completion'),
    
    # Complete profile operations
    path('complete/', views.CompleteProfileView.as_view(), name='complete-profile'),
    path('complete/get/', views.get_complete_profile, name='get-complete-profile'),
    
    # File operations
    path('upload/', views.upload_file, name='upload-file'),
    
    # Auto-save
    path('auto-save/', views.auto_save_profile, name='auto-save-profile'),
    
    # Include router URLs
    path('', include(router.urls)),
]