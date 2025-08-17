# LeanOn Hub ATS Implementation Tasks
**Implementing Updated CLAUDE.md Workflow: Simplified Registration + Mandatory Profile Completion**

## 🎯 Overview
Implement the revised user experience flow:
```
Public Job Browsing → Apply Button → Simple Registration (Email + Password) → Mandatory Profile Completion → Job Application
```

## 📋 Implementation Tasks

### Phase 1: Backend API Updates (Priority: HIGH)

#### 1.1 Authentication API Simplification
- [ ] **Update Registration Endpoint** (`authentication/views.py`)
  - Modify `POST /api/v1/auth/register/` to only require email + password
  - Remove username, first_name, last_name from required fields
  - Auto-assign `user_type = 'candidate'`
  - Auto-create `ProfileCompletion` record with 0% completion
  - Set `profile_completed = False` on user creation

- [ ] **Update Registration Serializer** (`authentication/serializers.py`)
  - Simplify to only validate email, password, password_confirm
  - Add password strength validation
  - Ensure email uniqueness validation

- [ ] **Test Registration API**
  ```bash
  curl -X POST http://localhost:8000/api/v1/auth/register/ \
    -H "Content-Type: application/json" \
    -d '{"email": "test@example.com", "password": "securepass123", "password_confirm": "securepass123"}'
  ```

#### 1.2 Profile Completion API
- [ ] **Create Profile Completion Endpoint** (`candidates/views.py`)
  - `GET /api/v1/candidates/profile-completion/` - Get completion status
  - `POST /api/v1/candidates/profile-completion/recalculate/` - Recalculate completion
  - Return completion percentage and incomplete sections

- [ ] **Profile Completion Serializer** (`candidates/serializers.py`)
  - Serialize ProfileCompletion model
  - Include section-by-section completion status
  - Calculate which sections are incomplete

- [ ] **Profile Update Hooks**
  - Add signals to auto-update completion percentage when profile sections change
  - Update `profile_completed` flag on User model when reaching 100%

#### 1.3 Job Application Enforcement
- [ ] **Update Job Application API** (`applications/views.py`)
  - Add profile completion check before allowing applications
  - Return 400 error with completion percentage if profile incomplete
  - Block application creation if `profile_completed = False`

- [ ] **Application Validation**
  - Check `user.profile_completed = True` and `completion_percentage = 100`
  - Return informative error messages with missing sections
  - Add tests for application blocking

### Phase 2: Frontend Registration Simplification (Priority: HIGH)

#### 2.1 Registration Form Update
- [ ] **Simplify Registration Form** (`src/components/auth/register-form.tsx`)
  - Remove username, first_name, last_name fields
  - Keep only: email, password, confirmPassword
  - Add proper validation and error handling
  - Style with Shadcn/ui components

- [ ] **Update Auth Context** (`src/contexts/AuthContext.tsx`)
  - Add `profileCompleted` and `profileCompletionPercentage` to auth state
  - Update login/register flows to fetch profile completion status
  - Add methods to refresh profile completion data

#### 2.2 Profile Completion Flow
- [ ] **Profile Completion Gate Component**
  - Create `ProfileCompletionGate` wrapper component
  - Block job applications if profile incomplete
  - Show completion percentage and missing sections
  - Redirect to profile completion flow

- [ ] **Profile Completion Progress** (`src/components/profile/`)
  - Update progress indicators to show 7 sections
  - Real-time completion percentage display
  - Section-by-section completion checkmarks
  - "Step X of 7" progress indicators

#### 2.3 Application Flow Updates
- [ ] **Job Application Component Updates**
  - Add profile completion check before showing application form
  - Display completion requirements if profile incomplete
  - Show completion percentage and missing sections
  - Add "Complete Profile" call-to-action button

### Phase 3: Profile Completion Implementation (Priority: MEDIUM)

#### 3.1 Profile Section Components
- [ ] **Update Profile Wizard** (`src/components/profile/profile-wizard.tsx`)
  - Ensure all 7 sections are properly tracked
  - Add completion validation for each section
  - Update progress indicators and navigation

- [ ] **Section Completion Validation**
  - Personal Info: All required fields completed
  - Contact Info: Address and contact details
  - Professional Info: Career and salary information
  - Work Experience: At least 1 entry with required fields
  - Education: At least 1 entry with required fields
  - Skills: At least 3 skills added
  - Resume Upload: At least 1 resume file uploaded

#### 3.2 Real-time Progress Updates
- [ ] **Progress Tracking API Calls**
  - Update completion percentage after each section save
  - Refresh completion status in real-time
  - Show visual feedback when sections are completed

### Phase 4: User Experience Enhancements (Priority: MEDIUM)

#### 4.1 Registration Flow UX
- [ ] **Registration Success Flow**
  - Auto-redirect to profile completion after successful registration
  - Show welcome message with completion requirements
  - Display progress indicator starting at 0%

- [ ] **Profile Completion Motivation**
  - Show job application benefits of complete profiles
  - Display profile strength score
  - Add gamification elements (progress bars, checkmarks)

#### 4.2 Application Blocking UX
- [ ] **Incomplete Profile UI**
  - Clear messaging about completion requirements
  - Visual indicators of missing sections
  - Easy navigation to incomplete sections
  - "Complete Now" action buttons

### Phase 5: Testing & Validation (Priority: HIGH)

#### 5.1 API Testing
- [ ] **Registration API Tests**
  ```bash
  # Test simplified registration
  curl -X POST http://localhost:8000/api/v1/auth/register/ \
    -H "Content-Type: application/json" \
    -d '{"email": "candidate@test.com", "password": "testpass123", "password_confirm": "testpass123"}'
  
  # Test profile completion status
  curl -H "Authorization: Bearer TOKEN" \
    http://localhost:8000/api/v1/candidates/profile-completion/
  
  # Test blocked application
  curl -X POST http://localhost:8000/api/v1/applications/ \
    -H "Authorization: Bearer TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"job_id": 1}'
  ```

- [ ] **Profile Completion API Tests**
  - Test completion percentage calculation
  - Test section-by-section updates
  - Test profile completion enforcement

#### 5.2 Frontend Testing
- [ ] **Registration Flow Testing**
  - Test 3-field registration form
  - Test auto-redirect to profile completion
  - Test error handling and validation

- [ ] **Profile Completion Testing**
  - Test progress tracking across all 7 sections
  - Test application blocking when profile incomplete
  - Test completion percentage updates

### Phase 6: Documentation & Deployment (Priority: LOW)

#### 6.1 Documentation Updates
- [ ] **API Documentation**
  - Update API documentation with new endpoints
  - Document profile completion requirements
  - Add example requests/responses

- [ ] **User Guide**
  - Create user guide for profile completion
  - Document registration process
  - Add troubleshooting guide

#### 6.2 Deployment Preparation
- [ ] **Database Migrations**
  - Ensure all migrations are applied
  - Test data integrity after updates
  - Backup existing data

- [ ] **Production Testing**
  - Test complete registration flow in production environment
  - Validate profile completion enforcement
  - Monitor user completion rates

## 🚀 Implementation Priority Order

### Week 1 (Critical):
1. Backend API updates (Phase 1)
2. Frontend registration simplification (Phase 2.1)
3. Basic profile completion gate (Phase 2.2)

### Week 2 (Important):
1. Complete profile completion flow (Phase 3)
2. UX enhancements (Phase 4)
3. Comprehensive testing (Phase 5)

### Week 3 (Polish):
1. Documentation (Phase 6.1)
2. Deployment preparation (Phase 6.2)
3. Performance optimization

## ✅ Success Criteria

- [ ] Registration requires only email + password + confirm password
- [ ] Profile completion is tracked across all 7 sections
- [ ] Users cannot apply for jobs until profile is 100% complete
- [ ] Real-time progress indicators show completion status
- [ ] Application blocking works on both frontend and backend
- [ ] User experience is smooth and intuitive
- [ ] All API endpoints are tested and documented

## 📊 Key Metrics to Track
- Registration completion rate
- Profile completion rate by section
- Time to complete full profile
- Job application success rate after profile completion
- User drop-off rates at each profile section

---
**Next Steps**: Start with Phase 1.1 - Update Registration Endpoint to simplify the registration process.