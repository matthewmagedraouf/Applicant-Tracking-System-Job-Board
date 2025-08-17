from django.urls import path
from . import views

urlpatterns = [
    # Job listing and details
    path('', views.JobListView.as_view(), name='job-list'),
    path('<int:id>/', views.JobDetailView.as_view(), name='job-detail'),
    
    # Job search and filtering
    path('search/', views.JobSearchView.as_view(), name='job-search'),
    path('filters/', views.job_filters, name='job-filters'),
    path('statistics/', views.job_statistics, name='job-statistics'),
    
    # Company endpoints
    path('companies/', views.CompanyListView.as_view(), name='company-list'),
    path('companies/<int:id>/', views.CompanyDetailView.as_view(), name='company-detail'),
    path('companies/<int:company_id>/jobs/', views.CompanyJobsView.as_view(), name='company-jobs'),
]