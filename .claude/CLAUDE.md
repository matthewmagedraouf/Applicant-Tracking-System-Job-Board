# CLAUDE.md - LeanOn Hub Job Board & ATS System

## Project Overview
Building a comprehensive Job Board and ATS (Applicant Tracking System) for "LeanOn Hub" HR consultancy. This is a **brand new application** built from scratch with modern technologies and mobile-first design with custom brand styling.

## Core System Concept

### User Experience Flow
```
Public Job Browsing → Apply Button → Simple Registration (Email + Password) → Mandatory Profile Completion → Job Application
```

**Critical UX Rules**: 
- Users can browse ALL jobs without authentication
- Registration requires only Email + Password + Confirm Password
- Users MUST complete 100% of their profile before applying to any job
- Profile completion is mandatory and tracked across 7 sections

### Technology Stack
- **Backend**: Django 5.1.4 + DRF 3.15.2 + MySQL 8.0
- **Frontend**: Next.js 15.1 + Shadcn/ui + TypeScript 5.6
- **Database**: MySQL with provided credentials
- **UI Library**: Shadcn/ui with Radix primitives + custom brand styling
- **Styling**: Tailwind CSS with client-provided brand colors

## Database Connection (MySQL)
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'ats_webapp',
        'USER': 'Leanon',
        'PASSWORD': 'Leanon2025careers',
        'HOST': '127.0.0.1',
        'PORT': '3306',
        'OPTIONS': {
            'init_command': "SET sql_mode='STRICT_TRANS_TABLES'",
            'charset': 'utf8mb4',
        },
    }
}
```

## API Architecture & Testing

### Always Test API Endpoints
**Before implementing any frontend feature, ALWAYS**:
1. Create the Django model
2. Build the API endpoint
3. Test the endpoint with curl/Postman
4. Verify response format
5. Then build frontend component

### API Testing Commands
```bash
# Test simplified registration (only email + password)
curl -X POST http://localhost:8000/api/v1/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{"email": "candidate@example.com", "password": "securepass123"}'

# Test authentication
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "candidate@example.com", "password": "securepass123"}'

# Test job listings (public endpoint - no auth required)
curl http://localhost:8000/api/v1/jobs/

# Test profile completion status
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/v1/candidates/profile-completion/

# Test profile endpoints (with auth token)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/v1/candidates/profile/

# Test job application (requires 100% profile completion)
curl -X POST http://localhost:8000/api/v1/applications/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"job_id": 1, "cover_letter": "I am interested..."}'
  
# Expected response if profile incomplete:
# {"error": "Profile must be 100% complete to apply for jobs", "completion_percentage": 45}
```

### Required API Endpoints

**Public APIs (No Auth Required):**
- `GET /api/v1/jobs/` - List all active jobs
- `GET /api/v1/jobs/{id}/` - Get job details
- `GET /api/v1/jobs/search/` - Search jobs with filters
- `POST /api/v1/auth/register/` - User registration
- `POST /api/v1/auth/login/` - User login

**Protected APIs (Auth Required):**
- `GET/PUT /api/v1/candidates/profile/` - Profile management
- `GET /api/v1/candidates/profile-completion/` - Get profile completion status
- `GET/POST /api/v1/candidates/experiences/` - Work experience
- `GET/POST /api/v1/candidates/education/` - Education history
- `GET/POST /api/v1/candidates/skills/` - Skills management
- `POST /api/v1/candidates/resume-upload/` - Resume upload & parsing
- `GET/POST /api/v1/applications/` - Job applications (requires 100% profile completion)
- `GET /api/v1/applications/{id}/` - Application details

## Registration & Profile Completion Flow

### Step 1: Simple Registration
**Registration Form (Only 3 fields required):**
- Email Address* (unique identifier)
- Password* (minimum 8 characters)
- Confirm Password*

**Backend automatic assignment:**
- `user_type = 'candidate'` (default for all registrations)
- `profile_completed = False` (must complete profile to apply)
- Create `ProfileCompletion` record with 0% completion

### Step 2: Mandatory Profile Completion (7 Sections)
**Users CANNOT apply for jobs until ALL sections are 100% complete:**

#### Section 1: **Personal Information** (Required)
- Profile Photo*, First Name*, Middle Name*, Last Name*
- Birth Date*, Gender*, Nationality*, Marital Status*
- Military Service*, Dependents*, Car Ownership*, Driving License*

#### Section 2: **Contact Information** (Required)
- Address (Street*, Country*, City*, Area*)
- Contact (Mobile 1*, LinkedIn URL*)
- Online Presence (GitHub, Portfolio, etc.)

#### Section 3: **Professional Information** (Required)
- Availability (Notice Period*)
- Current Compensation (Last Salary*, Currency*)
- Career Goals (Level*, Min Salary*, Job Types*, Work Places*)

#### Section 4: **Work Experience** (At least 1 entry required)
- Company*, Job Title*, Industry*, Location*
- Start/End Dates*, Description*, Skills Used*

#### Section 5: **Education** (At least 1 entry required)
- Degree Type*, Field*, Institution*, Country*
- Start/End Dates*, GPA (optional)

#### Section 6: **Skills & Certifications** (Required)
- Technical Skills, Leadership Experience
- Professional Certifications (optional but recommended)

#### Section 7: **Resume Upload** (Required)
- Resume/CV upload with AI parsing
- Document validation and profile data extraction

## Job Application Process (After 100% Profile Completion)

### Prerequisites for Job Applications
- User must be authenticated (logged in)
- Profile completion status = 100% (all 7 sections complete)
- `profile_completed = True` in User model
- All mandatory fields filled across all profile sections

### Stage 1: Profile Verification & Review
- **Gate Check**: Verify profile completion = 100%
- Show complete profile summary with strength score
- Allow last-minute quick edits to any section
- Display profile quality indicators
- **Block application** if profile incomplete (redirect to completion flow)

### Stage 2: Standard Screening Questions
1. "Would you be willing to relocate to [city/country] if required?"
2. "Are you authorized to work in [country]?"
3. "Will you require visa sponsorship for employment?"

### Stage 3: Job-Specific Questions
- Dynamic questions created by recruiters per job posting
- Template system with variable substitution
- Example: "Do you have `5` years experience in `Python`?"
- File upload questions for portfolios/certificates if required

### Application Submission
- Combine profile data + screening answers + job-specific answers
- Create JobApplication record with `current_stage = 1`
- Send confirmation email to candidate
- Notify assigned recruiters

## Frontend Component Structure

### Shadcn/ui Implementation
```typescript
// Always use Shadcn components for consistency
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

// Mobile-first responsive design
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
```

### Color Palette (Custom Brand Colors)
```css
/* Use the brand colors provided by the client */
/* Colors will be specified in separate design guidelines */
/* Default to Shadcn/ui default theme until custom colors are provided */
```

## Profile Completion Enforcement

### Backend Profile Validation
```python
# In job application API endpoint
class JobApplicationCreateView(APIView):
    def post(self, request):
        user = request.user
        
        # Check if profile is 100% complete
        try:
            profile_completion = user.profile_completion
            if not user.profile_completed or profile_completion.overall_completion_percentage < 100:
                return Response({
                    'error': 'Profile must be 100% complete to apply for jobs',
                    'completion_percentage': profile_completion.overall_completion_percentage,
                    'incomplete_sections': self.get_incomplete_sections(profile_completion)
                }, status=400)
        except ProfileCompletion.DoesNotExist:
            return Response({
                'error': 'Profile completion record not found. Please complete your profile.',
                'completion_percentage': 0
            }, status=400)
        
        # Proceed with application creation
        # ... rest of application logic
```

### Frontend Profile Gates
```typescript
// Profile completion hook
const useProfileCompletion = () => {
  const [completion, setCompletion] = useState(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    fetchProfileCompletion()
  }, [])
  
  const fetchProfileCompletion = async () => {
    try {
      const response = await api.get('/candidates/profile-completion/')
      setCompletion(response.data)
    } catch (error) {
      console.error('Failed to fetch profile completion:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return { completion, loading, refetch: fetchProfileCompletion }
}

// Profile completion enforcer component
const ProfileCompletionEnforcer = ({ children, jobId }) => {
  const { completion, loading } = useProfileCompletion()
  
  if (loading) return <LoadingSpinner />
  
  if (!completion || completion.overall_completion_percentage < 100) {
    return (
      <ProfileCompletionRequired 
        currentPercentage={completion?.overall_completion_percentage || 0}
        incompleteSection={completion?.incomplete_sections || []}
        targetJobId={jobId}
      />
    )
  }
  
  return children
}
```

## Development Guidelines

### Error Prevention Checklist
- [ ] Test database connection before starting
- [ ] Verify API endpoints with curl before frontend
- [ ] Implement profile completion checks in all application endpoints
- [ ] Add profile completion gates in frontend components
- [ ] Implement proper error handling in all components
- [ ] Add loading states for all async operations
- [ ] Use TypeScript strictly - no `any` types
- [ ] Validate all form inputs on both client and server
- [ ] Test mobile responsiveness on real devices
- [ ] Implement proper authentication state management
- [ ] Test registration flow with only email/password
- [ ] Verify profile completion enforcement works

### File Upload & Resume Parsing
```python
# Backend: Handle resume uploads
class ResumeUploadView(APIView):
    def post(self, request):
        file = request.FILES.get('resume')
        # Validate file type and size
        # Parse with spaCy/PyPDF2
        # Extract profile data
        # Return structured JSON
```

### Authentication & Profile Completion Flow
```typescript
// Frontend: Enhanced auth state management
const { 
  user, 
  isAuthenticated, 
  profileCompleted,
  profileCompletionPercentage,
  isLoading 
} = useAuth()

// Multi-gate protection for job applications
const JobApplicationGate = ({ jobId, children }) => {
  // Gate 1: Authentication check
  if (!isAuthenticated) {
    return <SimpleRegistrationModal redirectUrl={`/apply/${jobId}`} />
  }
  
  // Gate 2: Profile completion check
  if (!profileCompleted || profileCompletionPercentage < 100) {
    return (
      <ProfileCompletionFlow 
        currentPercentage={profileCompletionPercentage}
        redirectUrl={`/apply/${jobId}`} 
      />
    )
  }
  
  // All gates passed - show application form
  return children
}

// Simple registration form (3 fields only)
const SimpleRegistrationForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  })
  
  const handleSubmit = async (data) => {
    // POST /api/v1/auth/register/ - only email & password
    const response = await registerUser(data.email, data.password)
    
    if (response.success) {
      // Auto-redirect to profile completion flow
      router.push('/profile/complete')
    }
  }
}

// Profile completion progress tracking
const ProfileCompletionProgress = () => {
  const { profileCompletion } = useProfileCompletion()
  
  const sections = [
    { name: 'Personal Info', completed: profileCompletion.personal_info_complete },
    { name: 'Contact Info', completed: profileCompletion.contact_info_complete },
    { name: 'Professional Info', completed: profileCompletion.professional_info_complete },
    { name: 'Work Experience', completed: profileCompletion.work_experience_complete },
    { name: 'Education', completed: profileCompletion.education_complete },
    { name: 'Skills & Certs', completed: profileCompletion.skills_complete },
    { name: 'Resume Upload', completed: profileCompletion.attachments_complete }
  ]
  
  const completedSections = sections.filter(s => s.completed).length
  const progressPercentage = (completedSections / sections.length) * 100
  
  return (
    <div className="profile-completion-tracker">
      <Progress value={progressPercentage} max={100} />
      <p>Step {completedSections + 1} of {sections.length}</p>
    </div>
  )
}
```

## Mobile-First Design Requirements

### Touch Targets
- Minimum 44px for all interactive elements
- Proper spacing between clickable items
- Touch-friendly form inputs

### Performance Targets
- Page load time: < 3 seconds on 3G
- First Contentful Paint: < 1.5 seconds
- Lighthouse score: 90+ for Performance, Accessibility

### Responsive Breakpoints
- Mobile: 320px-768px (primary focus)
- Tablet: 768px-1024px
- Desktop: 1024px+

## Testing Strategy

### API Testing (Always Required)
```bash
# Test every endpoint before frontend implementation
python manage.py test
pytest

# Manual API testing
curl -X GET/POST/PUT/DELETE [endpoint]
```

### Frontend Testing
```bash
# Component testing
npm run test

# E2E testing
npm run test:e2e

# Build verification
npm run build
```

## Security Requirements

### Input Validation
- Sanitize all user inputs
- Validate file uploads (type, size, content)
- Use parameterized queries
- Implement rate limiting

### Authentication Security
- JWT with refresh tokens
- Secure password policies
- Email verification
- Session management

## Development Workflow

### Step-by-Step Process
1. **Create Django models** for data structure
2. **Build API endpoints** with proper serializers
3. **Test APIs** with curl/Postman
4. **Create TypeScript types** matching API responses
5. **Build Shadcn/ui components** with proper validation
6. **Implement error handling** and loading states
7. **Test mobile responsiveness**
8. **Verify complete user flow**

### Branch Strategy
- `main` - Production ready code
- `develop` - Integration branch
- `feature/component-name` - Individual features

## Common Pitfalls to Avoid

1. **Never skip API testing** - Always verify endpoints work before frontend
2. **Don't overcomplicate registration** - Only email + password + confirm password required
3. **Never allow incomplete profiles to apply** - Enforce 100% completion check
4. **Don't forget profile completion gates** - Add checks in both frontend and backend
5. **Don't use hardcoded values** - Use environment variables
6. **Avoid inline styles** - Use Tailwind classes consistently
7. **Don't ignore mobile** - Test on actual mobile devices
8. **Never skip validation** - Validate on both client and server
9. **Don't forget loading states** - All async operations need loading UI
10. **Avoid deep nesting** - Keep component structure flat and reusable
11. **Don't skip profile completion tracking** - Update completion percentage after each section

## Success Criteria

### Technical Metrics
- All API endpoints tested and documented
- 100% TypeScript coverage (no `any` types)
- Mobile-first responsive design
- Profile completion rate > 95%
- Page load times < 3 seconds

### User Experience Metrics
- Seamless job browsing without authentication
- Smooth authentication flow with proper redirects
- Intuitive profile completion process
- Professional, accessible UI with custom brand identity

## Quick Reference Commands

```bash
# Backend development
python manage.py runserver 8000
python manage.py makemigrations
python manage.py migrate
python manage.py test

# Frontend development
npm run dev
npm run build
npm run test
npx shadcn@latest add [component]

# Database
mysql -u Leanon -p -h 127.0.0.1 -P 3306 ats_webapp
python manage.py dbshell
```

## 🎯 Updated User Experience Summary

### The Complete User Journey
```
1. Job Discovery → Browse ALL jobs without authentication (public access)
2. Application Intent → Click "Apply" button on any job
3. Simple Registration → Email + Password + Confirm Password (3 fields only)
4. Mandatory Profile → Complete ALL 7 sections (tracked percentage)
5. Profile Validation → Must reach 100% completion to proceed  
6. Job Application → 3-stage application process after profile completion
```

### Key Enforcement Points
- ✅ **Registration**: Simplified to 3 fields only
- ✅ **Profile Completion**: Mandatory 7-section completion tracked in real-time
- ✅ **Application Blocking**: Cannot apply until profile = 100% complete
- ✅ **Progress Tracking**: Visual indicators and section-by-section completion
- ✅ **User Experience**: Smooth flow from browsing to application with clear requirements

### Backend Validation
- User model: `profile_completed = False` until 100%
- ProfileCompletion model: Tracks each section completion status
- API endpoints: Enforce profile completion before job applications
- Database constraints: Maintain data integrity throughout the flow

### Frontend Implementation
- Multi-gate authentication system (auth + profile completion)
- Progressive profile completion wizard with step indicators
- Real-time completion percentage tracking
- Application blocking UI for incomplete profiles

Remember: **Always test APIs first, then build frontend components. Mobile-first design. Simple registration, mandatory profile completion, seamless job application experience.**