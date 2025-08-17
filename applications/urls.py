from django.urls import path
from . import views

urlpatterns = [
    # Job application CRUD
    path('', views.JobApplicationCreateView.as_view(), name='create-application'),
    path('list/', views.JobApplicationListView.as_view(), name='list-applications'),
    path('<int:application_id>/', views.JobApplicationDetailView.as_view(), name='application-detail'),
    
    # Application management
    path('<int:application_id>/stage/', views.ApplicationStageUpdateView.as_view(), name='update-application-stage'),
    
    # Application utilities
    path('check-eligibility/<int:job_id>/', views.check_application_eligibility, name='check-eligibility'),
    path('statistics/', views.application_statistics, name='application-statistics'),
    
    # Screening questions
    path('screening-questions/', views.ScreeningQuestionsView.as_view(), name='screening-questions'),
]