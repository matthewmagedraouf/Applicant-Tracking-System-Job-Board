#!/usr/bin/env python
"""
Sample data creation script for LeanOn ATS system.
Creates test companies, jobs, and users to demonstrate functionality.
"""

import os
import sys
import django
from datetime import datetime, timedelta
from decimal import Decimal

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'leanon_hub.settings')
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

django.setup()

from django.contrib.auth import get_user_model
from jobs.models import Company, Job, JobQuestion
from candidates.models import PersonalInfo, ContactInfo, ProfessionalInfo, WorkExperience, Education, Skill

User = get_user_model()

def create_sample_data():
    """Create comprehensive sample data for ATS system."""
    print("Creating sample data for LeanOn ATS...")
    
    # Create admin user if doesn't exist
    admin_user, created = User.objects.get_or_create(
        email='admin@leanonhub.com',
        defaults={
            'username': 'admin',
            'first_name': 'Admin',
            'last_name': 'User',
            'is_staff': True,
            'is_superuser': True,
            'is_active': True
        }
    )
    if created:
        admin_user.set_password('Admin123!')
        admin_user.save()
        print("[OK] Admin user created")
    else:
        print("[OK] Admin user already exists")
    
    # Create recruiter users
    recruiters = []
    for i, (first, last, email) in enumerate([
        ('Sarah', 'Johnson', 'sarah.johnson@leanonhub.com'),
        ('Michael', 'Chen', 'michael.chen@leanonhub.com'),
        ('Emily', 'Rodriguez', 'emily.rodriguez@leanonhub.com')
    ]):
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'username': f'{first.lower()}.{last.lower()}',
                'first_name': first,
                'last_name': last,
                'is_staff': True,
                'is_active': True,
                'user_type': 'recruiter'
            }
        )
        if created:
            user.set_password('Recruiter123!')
            user.save()
        recruiters.append(user)
    print(f"[OK] Created {len(recruiters)} recruiter users")
    
    # Create candidate users
    candidates = []
    for i, (first, last, email) in enumerate([
        ('John', 'Doe', 'john.doe@example.com'),
        ('Jane', 'Smith', 'jane.smith@example.com'),
        ('Ahmed', 'Hassan', 'ahmed.hassan@example.com'),
        ('Maria', 'Garcia', 'maria.garcia@example.com'),
        ('David', 'Wilson', 'david.wilson@example.com')
    ]):
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                'username': f'{first.lower()}.{last.lower()}',
                'first_name': first,
                'last_name': last,
                'is_active': True,
                'user_type': 'candidate'
            }
        )
        if created:
            user.set_password('Candidate123!')
            user.save()
        candidates.append(user)
    print(f"[OK] Created {len(candidates)} candidate users")
    
    # Create companies
    companies_data = [
        {
            'name': 'TechCorp Solutions',
            'description': 'Leading technology solutions company specializing in enterprise software and cloud services.',
            'website': 'https://techcorp-solutions.com',
            'industry': 'technology',
            'company_size': 'large',
            'founded_year': 2010,
            'headquarters_country': 'Egypt',
            'headquarters_city': 'Cairo',
            'verified': True
        },
        {
            'name': 'Global Finance Group',
            'description': 'International financial services company providing banking and investment solutions.',
            'website': 'https://globalfinance.com',
            'industry': 'finance',
            'company_size': 'enterprise',
            'founded_year': 1995,
            'headquarters_country': 'UAE',
            'headquarters_city': 'Dubai',
            'verified': True
        },
        {
            'name': 'HealthTech Innovations',
            'description': 'Innovative healthcare technology company developing AI-powered medical solutions.',
            'website': 'https://healthtech-innovations.com',
            'industry': 'healthcare',
            'company_size': 'medium',
            'founded_year': 2018,
            'headquarters_country': 'Saudi Arabia',
            'headquarters_city': 'Riyadh',
            'verified': False
        }
    ]
    
    companies = []
    for company_data in companies_data:
        company, created = Company.objects.get_or_create(
            name=company_data['name'],
            defaults={**company_data, 'created_by': admin_user}
        )
        companies.append(company)
    print(f"[OK] Created {len(companies)} companies")
    
    # Create jobs
    jobs_data = [
        {
            'company': companies[0],
            'title': 'Senior Software Engineer',
            'description': 'We are seeking a senior software engineer to join our development team...',
            'requirements': 'Bachelor\'s degree in Computer Science, 5+ years experience...',
            'job_type': 'full-time',
            'experience_level': 'senior-level',
            'work_arrangement': 'hybrid',
            'location_country': 'Egypt',
            'location_city': 'Cairo',
            'salary_min': Decimal('15000.00'),
            'salary_max': Decimal('25000.00'),
            'salary_currency': 'EGP',
            'salary_period': 'monthly',
            'status': 'active',
            'featured': True,
            'posted_by': recruiters[0]
        },
        {
            'company': companies[0],
            'title': 'Frontend Developer',
            'description': 'Join our frontend team to build amazing user experiences...',
            'requirements': 'React, TypeScript, 3+ years experience...',
            'job_type': 'full-time',
            'experience_level': 'mid-level',
            'work_arrangement': 'remote',
            'location_country': 'Egypt',
            'location_city': 'Cairo',
            'salary_min': Decimal('10000.00'),
            'salary_max': Decimal('18000.00'),
            'salary_currency': 'EGP',
            'salary_period': 'monthly',
            'status': 'active',
            'posted_by': recruiters[0]
        },
        {
            'company': companies[1],
            'title': 'Financial Analyst',
            'description': 'Analyze financial data and provide insights for investment decisions...',
            'requirements': 'Finance degree, CFA preferred, 2+ years experience...',
            'job_type': 'full-time',
            'experience_level': 'mid-level',
            'work_arrangement': 'on-site',
            'location_country': 'UAE',
            'location_city': 'Dubai',
            'salary_min': Decimal('8000.00'),
            'salary_max': Decimal('15000.00'),
            'salary_currency': 'AED',
            'salary_period': 'monthly',
            'status': 'active',
            'posted_by': recruiters[1]
        },
        {
            'company': companies[2],
            'title': 'AI/ML Engineer',
            'description': 'Develop machine learning models for healthcare applications...',
            'requirements': 'PhD/Masters in AI/ML, Python, TensorFlow, 3+ years...',
            'job_type': 'full-time',
            'experience_level': 'senior-level',
            'work_arrangement': 'hybrid',
            'location_country': 'Saudi Arabia',
            'location_city': 'Riyadh',
            'salary_min': Decimal('20000.00'),
            'salary_max': Decimal('35000.00'),
            'salary_currency': 'SAR',
            'salary_period': 'monthly',
            'status': 'active',
            'posted_by': recruiters[2]
        }
    ]
    
    jobs = []
    for job_data in jobs_data:
        job, created = Job.objects.get_or_create(
            title=job_data['title'],
            company=job_data['company'],
            defaults=job_data
        )
        jobs.append(job)
    print(f"[OK] Created {len(jobs)} job postings")
    
    # Create job questions
    questions_data = [
        {
            'job': jobs[0],
            'question_text': 'Describe your experience with microservices architecture.',
            'question_type': 'textarea',
            'is_required': True,
            'display_order': 1
        },
        {
            'job': jobs[0],
            'question_text': 'Which programming languages are you most proficient in?',
            'question_type': 'multiple_choice',
            'choices': ['Python', 'Java', 'JavaScript', 'C#', 'Go'],
            'is_required': True,
            'display_order': 2
        },
        {
            'job': jobs[1],
            'question_text': 'Upload your portfolio or provide a link to your work.',
            'question_type': 'text',
            'is_required': True,
            'display_order': 1
        }
    ]
    
    for question_data in questions_data:
        JobQuestion.objects.get_or_create(
            job=question_data['job'],
            question_text=question_data['question_text'],
            defaults=question_data
        )
    print("[OK] Created job-specific questions")
    
    # Create candidate profiles
    for i, candidate in enumerate(candidates[:3]):  # Create detailed profiles for first 3 candidates
        # Personal Info
        PersonalInfo.objects.get_or_create(
            user=candidate,
            defaults={
                'first_name': candidate.first_name,
                'last_name': candidate.last_name,
                'birth_date': datetime(1990 + i, 5, 15).date(),
                'gender': ['male', 'female', 'other'][i % 3],
                'nationality': 'Egyptian',
                'marital_status': ['single', 'married', 'divorced'][i % 3]
            }
        )
        
        # Contact Info
        ContactInfo.objects.get_or_create(
            user=candidate,
            defaults={
                'country': 'Egypt',
                'city': 'Cairo',
                'residence_area': f'Area {i+1}',
                'mobile_number_1': f'+20100000000{i}',
                'linkedin_url': f'https://linkedin.com/in/{candidate.first_name.lower()}-{candidate.last_name.lower()}'
            }
        )
        
        # Professional Info
        ProfessionalInfo.objects.get_or_create(
            user=candidate,
            defaults={
                'career_level': ['junior', 'mid-level', 'senior'][i % 3],
                'notice_period': ['immediate', '1-month', '2-months'][i % 3],
                'last_net_salary': Decimal(str(8000 + i * 2000)),
                'salary_currency': 'EGP',
                'min_salary_expectation': Decimal(str(10000 + i * 3000)),
                'expectation_currency': 'EGP',
                'job_search_status': 'actively_looking'
            }
        )
        
        # Work Experience
        WorkExperience.objects.get_or_create(
            user=candidate,
            job_title=f'{["Junior", "Mid-level", "Senior"][i]} Developer',
            company_name=f'Previous Company {i+1}',
            defaults={
                'industry': 'technology',
                'start_date': datetime(2020, 1, 1).date(),
                'end_date': datetime(2024, 1, 1).date() if i > 0 else None,
                'is_current_job': i == 0,
                'work_country': 'Egypt',
                'work_city': 'Cairo',
                'job_description': f'Worked as a {["Junior", "Mid-level", "Senior"][i]} developer...'
            }
        )
        
        # Education
        Education.objects.get_or_create(
            user=candidate,
            degree_type='bachelor',
            field_of_study='Computer Science',
            institution_name=f'University {i+1}',
            defaults={
                'country': 'Egypt',
                'start_date': datetime(2015, 9, 1).date(),
                'end_date': datetime(2019, 6, 1).date(),
                'gpa': 3.5 + (i * 0.2)
            }
        )
        
        # Skills
        skills = [
            ('Python', 'programming'),
            ('JavaScript', 'programming'),
            ('React', 'framework'),
            ('Django', 'framework'),
            ('SQL', 'database')
        ]
        
        for skill_name, category in skills:
            Skill.objects.get_or_create(
                user=candidate,
                skill_name=skill_name,
                defaults={
                    'skill_category': category,
                    'proficiency_level': ['beginner', 'intermediate', 'advanced', 'expert'][i % 4],
                    'interest_level': ['low', 'medium', 'high'][i % 3],
                    'years_of_experience': 1 + i
                }
            )
    
    print(f"[OK] Created detailed profiles for {min(3, len(candidates))} candidates")
    
    print("\n[SUCCESS] Sample data creation completed successfully!")
    print("\nYou can now:")
    print("1. Access Django Admin at http://127.0.0.1:8000/admin/")
    print("2. Login with: admin@leanonhub.com / Admin123!")
    print("3. Explore Companies, Jobs, Candidates, and Applications")
    print("4. Test CRUD operations on all models")
    
    return {
        'users': len([admin_user] + recruiters + candidates),
        'companies': len(companies),
        'jobs': len(jobs),
        'candidates_with_profiles': min(3, len(candidates))
    }

if __name__ == '__main__':
    stats = create_sample_data()
    print(f"\nCreated: {stats['users']} users, {stats['companies']} companies, {stats['jobs']} jobs, {stats['candidates_with_profiles']} detailed candidate profiles")