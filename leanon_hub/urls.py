"""
URL configuration for leanon_hub project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.0/topics/http/urls/
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse

def api_root(request):
    """API root endpoint with version information."""
    return JsonResponse({
        'message': 'Welcome to LeanOn Hub ATS API',
        'version': '1.0.0',
        'endpoints': {
            'authentication': '/api/v1/auth/',
            'candidates': '/api/v1/candidates/',
            'jobs': '/api/v1/jobs/',
            'applications': '/api/v1/applications/',
            'admin': '/admin/',
            'docs': '/api/docs/'
        }
    })

urlpatterns = [
    # Admin interface
    path('admin/', admin.site.urls),
    
    # API root
    path('api/', api_root, name='api_root'),
    
    # API v1 endpoints
    path('api/v1/auth/', include('authentication.urls')),
    path('api/v1/profile/', include('candidates.urls')),
    path('api/v1/jobs/', include('jobs.urls')),
    path('api/v1/applications/', include('applications.urls')),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
