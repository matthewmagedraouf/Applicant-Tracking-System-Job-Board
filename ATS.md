## Sample Shadcn/ui Profile Form Implementation

**Example: PersonalInfoForm Component**
```typescript
// components/profile/PersonalInfoForm.tsx
"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Upload } from "lucide-react"
import { format } from "date-fns"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const personalInfoSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  middleName: z.string().min(2, "Middle name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  birthDate: z.date({
    required_error: "Birth date is required",
  }),
  gender: z.string().min(1, "Please select your gender"),
  nationality: z.string().min(1, "Please select your nationality"),
  maritalStatus: z.string().min(1, "Please select your marital status"),
  militaryService: z.string().min(1, "Please select military service status"),
  dependents: z.number().min(0, "Dependents cannot be negative"),
  ownsCar: z.boolean(),
  hasDrivingLicense: z.boolean(),
  profilePhoto: z.string().optional(),
})

type PersonalInfoFormValues = z.infer<typeof personalInfoSchema>

export function PersonalInfoForm({ initialData, onSubmit }: {
  initialData?: Partial<PersonalInfoFormValues>
  onSubmit: (data: PersonalInfoFormValues) => void
}) {
  const form = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      firstName: initialData?.firstName || "",
      middleName: initialData?.middleName || "",
      lastName: initialData?.lastName || "",
      birthDate: initialData?.birthDate || undefined,
      gender: initialData?.gender || "",
      nationality: initialData?.nationality || "",
      maritalStatus: initialData?.maritalStatus || "",
      militaryService: initialData?.militaryService || "",
      dependents: initialData?.dependents || 0,
      ownsCar: initialData?.ownsCar || false,
      hasDrivingLicense: initialData?.hasDrivingLicense || false,
      profilePhoto: initialData?.profilePhoto || "",
    },
  })

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-primary-600">Personal Information</CardTitle>
        <CardDescription>
          Please provide your personal details. All fields marked with * are required.
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Profile Photo Section */}
            <div className="flex flex-col items-center space-y-4 sm:flex-row sm:space-y-0 sm:space-x-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={form.watch("profilePhoto")} alt="Profile" />
                <AvatarFallback className="text-lg">
                  {form.watch("firstName")?.charAt(0)}{form.watch("lastName")?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-2">
                <Label>Profile Photo *</Label>
                <Button type="button" variant="outline" size="sm">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Photo
                </Button>
                <p className="text-sm text-muted-foreground">
                  JPG, PNG up to 5MB
                </p>
              </div>
            </div>

            {/* Name Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your first name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="middleName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Middle Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your middle name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="lastName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Birth Date */}
            <FormField
              control={form.control}
              name="birthDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Birth Date *</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={`w-full pl-3 text-left font-normal ${!field.value && "text-muted-foreground"}`}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          date > new Date() || date < new Date("1900-01-01")
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Personal Details Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                        <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nationality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nationality *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your nationality" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="eg">Egyptian</SelectItem>
                        <SelectItem value="us">American</SelectItem>
                        <SelectItem value="uk">British</SelectItem>
                        <SelectItem value="ca">Canadian</SelectItem>
                        <SelectItem value="au">Australian</SelectItem>
                        <SelectItem value="de">German</SelectItem>
                        <SelectItem value="fr">French</SelectItem>
                        <SelectItem value="in">Indian</SelectItem>
                        {/* Add more nationalities */}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="maritalStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Marital Status *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select marital status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="single">Single</SelectItem>
                        <SelectItem value="married">Married</SelectItem>
                        <SelectItem value="divorced">Divorced</SelectItem>
                        <SelectItem value="widowed">Widowed</SelectItem>
                        <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="militaryService"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Military Service *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select military service status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="exempted">Exempted</SelectItem>
                        <SelectItem value="not-applicable">Not Applicable</SelectItem>
                        <SelectItem value="deferred">Deferred</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Dependents */}
            <FormField
              control={form.control}
              name="dependents"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Number of Dependents *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="0"
                      placeholder="Enter number of dependents"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormDescription>
                    Number of people financially dependent on you
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Transportation */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Transportation</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="ownsCar"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Do you own a car? *</FormLabel>
                        <FormDescription>
                          This helps us understand your transportation options
                        </FormDescription>
                      </div>
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="h-4 w-4"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hasDrivingLicense"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Do you have a driving license? *</FormLabel>
                        <FormDescription>
                          Valid driving license for your country/region
                        </FormDescription>
                      </div>
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="h-4 w-4"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline">
                Save as Draft
              </Button>
              <Button type="submit" className="bg-primary-600 hover:bg-primary-700">
                Continue to Contact Info
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
```

**Mobile-Optimized Profile Progress Component:**
```typescript
// components/profile/ProfileProgress.tsx
"use client"

import { Progress } from "@/components/ui/progress"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Circle, Clock } from "lucide-react"

interface ProfileSection {
  id: string
  title: string
  completed: boolean
  current: boolean
}

interface ProfileProgressProps {
  sections: ProfileSection[]
  overallProgress: number
}

export function ProfileProgress({ sections, overallProgress }: ProfileProgressProps) {
  return (
    <Card className="sticky top-4">
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Profile Completion</h3>
            <span className="text-2xl font-bold text-primary-600">{overallProgress}%</span>
          </div>
          
          <Progress value={overallProgress} className="h-2" />
          
          <div className="space-y-3">
            {sections.map((section) => (
              <div key={section.id} className="flex items-center space-x-3">
                {section.completed ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : section.current ? (
                  <Clock className="h-5 w-5 text-primary-600" />
                ) : (
                  <Circle className="h-5 w-5 text-gray-300" />
                )}
                <span className={`text-sm ${
                  section.completed ? 'text-green-600 line-through' :
                  section.current ? 'text-primary-600 font-medium' :
                  'text-gray-500'
                }`}>
                  {section.title}
                </span>
              </div>
            ))}
          </div>
          
          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Complete your profile to start applying for jobs
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
```

**Example Implementation: Public Job Browsing Component**
```typescript
// app/jobs/page.tsx
"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { MapPin, Calendar, DollarSign, Building } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { AuthGate } from "@/components/auth/AuthGate"

interface Job {
  id: string
  title: string
  company: string
  location: string
  jobType: string
  salary?: string
  postedDate: string
  description: string
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const { isAuthenticated, user } = useAuth()

  const handleApplyClick = (jobId: string) => {
    if (!isAuthenticated) {
      setSelectedJobId(jobId)
      setShowAuthModal(true)
      return
    }
    
    // Check if profile is complete
    if (!user?.profileComplete) {
      // Redirect to profile completion with return URL
      window.location.href = `/profile?redirect=/apply/${jobId}`
      return
    }
    
    // Direct to application process
    window.location.href = `/apply/${jobId}`
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Search and Filters - Always visible */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Input 
            placeholder="Search jobs by title, company, or keywords..." 
            className="flex-1"
          />
          <Button variant="outline">Filters</Button>
        </div>
      </div>

      {/* Job Listings - Public access */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <Card key={job.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <CardDescription className="flex items-center mt-1">
                    <Building className="h-4 w-4 mr-1" />
                    {job.company}
                  </CardDescription>
                </div>
                <Badge variant="secondary">{job.jobType}</Badge>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-1" />
                  {job.location}
                </div>
                
                {job.salary && (
                  <div className="flex items-center text-sm text-muted-foreground">
                    <DollarSign className="h-4 w-4 mr-1" />
                    {job.salary}
                  </div>
                )}
                
                <div className="flex items-center text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4 mr-1" />
                  Posted {job.postedDate}
                </div>
                
                <p className="text-sm line-clamp-3">{job.description}</p>
                
                <div className="flex gap-2 pt-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => window.location.href = `/jobs/${job.id}`}
                  >
                    View Details
                  </Button>
                  <Button 
                    size="sm" 
                    className="flex-1 bg-primary-600 hover:bg-primary-700"
                    onClick={() => handleApplyClick(job.id)}
                  >
                    Apply Now
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Authentication Modal - Only shows when needed */}
      <AuthGate 
        open={showAuthModal}
        onOpenChange={setShowAuthModal}
        redirectUrl={selectedJobId ? `/apply/${selectedJobId}` : undefined}
        message="Please sign in or create an account to apply for this position"
      />
    </div>
  )
}
```

**Authentication Gate Component:**
```typescript
// components/auth/AuthGate.tsx
"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { LogIn, UserPlus } from "lucide-react"

interface AuthGateProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  redirectUrl?: string
  message?: string
}

export function AuthGate({ open, onOpenChange, redirectUrl, message }: AuthGateProps) {
  const handleLogin = () => {
    const url = redirectUrl ? `/auth/login?redirect=${redirectUrl}` : '/auth/login'
    window.location.href = url
  }

  const handleRegister = () => {
    const url = redirectUrl ? `/auth/register?redirect=${redirectUrl}` : '/auth/register'
    window.location.href = url
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sign in Required</DialogTitle>
          <DialogDescription>
            {message || "Please sign in or create an account to continue"}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Button 
            onClick={handleLogin} 
            className="w-full" 
            size="lg"
          >
            <LogIn className="h-4 w-4 mr-2" />
            Sign In
          </Button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>
          
          <Button 
            onClick={handleRegister} 
            variant="outline" 
            className="w-full" 
            size="lg"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Create Account
          </Button>
        </div>
        
        <div className="text-center text-sm text-muted-foreground">
          <p>After creating an account, you'll need to complete your profile before applying for jobs.</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
```# Claude Code Prompt: LeanOn Hub Complete Job Board & ATS System

## Project Overview
Build a comprehensive Job Board and ATS (Applicant Tracking System) web application for "LeanOn Hub" HR consultancy from scratch. The system prioritizes mobile-first design inspired by Unilever's careers website aesthetic and incorporates AI-powered smart assistance features.

## 🚨 CRITICAL DEVELOPMENT RULE: Build Clean & Scalable From Scratch

**BUILDING ENTIRELY NEW APPLICATION - NO LEGACY CONSTRAINTS**

Development Approach:
- Start with completely fresh codebase and database design
- Implement modern best practices from day one
- Design scalable architecture that can grow with business needs
- Use latest stable versions of all technologies
- Build with mobile-first, performance-optimized approach
- Implement comprehensive testing from the beginning

## User Experience Flow & Navigation

### Core UX Journey

**1. Public Job Browsing (No Authentication Required)**
- Users can visit the website and immediately browse all active job postings
- Full access to job listings with search and filter functionality
- Users can view complete job descriptions, requirements, and company information
- Job cards display: title, company, location, job type, salary range (if available)
- Advanced filtering: location, job title, industry, job type, experience level, salary range
- Search functionality with auto-suggestions and recent searches

**2. Application Trigger Point**
- When user clicks "Apply Now" on any job posting → Authentication gate
- Clear messaging: "Please sign in or create an account to apply for this position"
- Seamless redirect back to the specific job after authentication
- Option to bookmark/save jobs for later (requires authentication)

**3. Authentication Flow**
```
Job Browse (Public) → Apply Button → Login/Register Gate → Profile Completion → Job Application
```

**4. Post-Authentication Experience**
- After login/registration → Mandatory profile completion check
- If profile incomplete → Redirect to profile completion wizard
- If profile complete → Direct access to job application process
- Dashboard showing: saved jobs, application history, profile completion status

### Detailed Navigation Structure

**Public Pages (No Auth Required):**
```
/ (Homepage)
├── /jobs (Job listings with filters)
│   ├── /jobs/[id] (Individual job details)
│   └── /jobs/search (Search results)
├── /about (About LeanOn Hub)
├── /contact (Contact information)
└── /auth
    ├── /auth/login
    └── /auth/register
```

**Protected Pages (Auth Required):**
```
/dashboard (User dashboard)
├── /profile (Profile management)
│   ├── /profile/personal
│   ├── /profile/contact  
│   ├── /profile/professional
│   ├── /profile/experience
│   ├── /profile/education
│   ├── /profile/skills
│   └── /profile/attachments
├── /applications (My applications)
│   ├── /applications/[id] (Application details)
│   └── /applications/history
├── /saved-jobs (Bookmarked jobs)
└── /settings (Account settings)
```

**Application Flow (Auth Required):**
```
/apply/[job-id]
├── Step 1: Profile Review
├── Step 2: Screening Questions  
└── Step 3: Vacancy-Specific Questions
```

### Component Behavior Specifications

**Homepage/Landing Page:**
```typescript
// components/HomePage.tsx
- Hero section with search bar
- Featured job listings (6-8 jobs)
- Quick stats (total jobs, companies, success stories)
- Call-to-action: "Browse All Jobs" button
- No authentication required for any content
```

**Job Listings Page:**
```typescript
// app/jobs/page.tsx
- Display all active jobs in grid/list view
- Sidebar with filters (location, type, salary, etc.)
- Search bar with auto-complete
- Pagination or infinite scroll
- "Apply Now" buttons that trigger auth check
- Job cards show: title, company, location, type, posted date
```

**Individual Job Page:**
```typescript
// app/jobs/[id]/page.tsx
- Complete job description and requirements
- Company information and culture
- Application deadline and posted date
- Related jobs suggestions
- Large "Apply Now" button (triggers auth if not logged in)
- Social sharing options
```

**Authentication Gate Component:**
```typescript
// components/auth/AuthGate.tsx
- Modal/overlay that appears when unauthenticated user tries to apply
- Options: "Sign In" or "Create Account"
- Clear messaging about profile completion requirement
- Remember the intended job application for post-auth redirect
```

**Navigation Header:**
```typescript
// components/layout/Navigation.tsx
- Logo (links to homepage)
- Search bar (global job search)
- Navigation: Jobs, About, Contact
- Auth buttons: Login/Register (if not authenticated)
- User menu: Dashboard, Profile, Applications, Logout (if authenticated)
- Mobile hamburger menu for responsive design
```

### Authentication States & Redirects

**Unauthenticated User Flow:**
1. **Browse Jobs** → Full access to job listings and details
2. **Click Apply** → Show authentication modal/page
3. **Complete Auth** → Check profile completion
4. **Profile Incomplete** → Redirect to profile wizard
5. **Profile Complete** → Redirect to job application

**Authenticated User Flow:**
1. **Browse Jobs** → Full access with additional features (save jobs)
2. **Click Apply** → Direct to application process (if profile complete)
3. **Profile Incomplete** → Redirect to complete missing sections
4. **Dashboard Access** → View applications, saved jobs, profile

**URL Handling for Post-Auth Redirects:**
```typescript
// Example: User tries to apply for job ID 123
// Before auth: /jobs/123 → Apply button clicked
// Redirect: /auth/login?redirect=/apply/123
// After auth: Automatic redirect to /apply/123
```

### Mobile UX Considerations

**Mobile Navigation:**
- Collapsible hamburger menu for mobile
- Bottom navigation bar for authenticated users
- Swipe gestures for job cards
- Touch-optimized filter panels

**Mobile Job Browsing:**
- Card-based layout optimized for mobile screens
- Quick apply buttons easily accessible
- Filter panel slides up from bottom
- Search with voice input option

**Mobile Application Flow:**
- Single-step forms for mobile completion
- Progress indicator for multi-step application
- Easy navigation between application steps
- Auto-save functionality for incomplete applications

This UX flow ensures users can explore opportunities freely while creating a conversion funnel that encourages registration and profile completion for serious job seekers.

## Detailed Profile Structure (Primary Focus)

### 1. Personal Information Section
**Required Fields (marked with *):**
- Profile Photo* (image upload with crop functionality)
- First Name*
- Middle Name*
- Last Name*
- Birth Date* (date picker with age calculation)
- Gender* (dropdown with inclusive options)
- Nationality* (searchable country dropdown)
- Marital Status* (dropdown: Single, Married, Divorced, Widowed, Prefer not to say)
- Military Service* (dropdown: Completed, Exempted, Not Applicable, Deferred)
- Dependents* (number input with validation)
- Do you own a car?* (Yes/No toggle)
- Do you have a driving license?* (Yes/No toggle)

**Smart Features for Personal Info:**
- Auto-detect nationality from location/IP
- Age calculation from birth date
- Profile photo upload with automatic crop suggestions
- Form validation with helpful error messages

### 2. Contact Information Section

**Address Information:**
- Street Address*
- Country* (searchable dropdown with flags)
- City* (auto-populate based on country)
- Residence Area*
- Postal Code (auto-format based on country)
- Area*

**Contact Details:**
- Email Address* (validated and verified)
- Mobile Number 1* (international format with country code)
- Mobile Number 2 (optional)
- Home Number (optional)

**Online Presence:**
- LinkedIn URL* (auto-validate LinkedIn profile format)
- GitHub URL (auto-validate GitHub profile)
- StackOverflow URL (auto-validate SO profile)
- Portfolio URL (auto-validate website format)
- Facebook (optional)
- Instagram (optional)

**Smart Features for Contact Info:**
- Google Places API integration for address auto-complete
- Phone number international formatting
- Social media profile validation
- Duplicate contact detection

### 3. Professional Information Section

**Availability:**
- Notice Period* (dropdown: 1 week, 2 weeks, 3 weeks, 1 month, 45 days, 2 months, 60+ days)

**Current Compensation (with currency selection):**
- Last Net Salary*
- Total Monthly Allowances
- Yearly Bonus
- Yearly Incentives
- Yearly Commission
- Yearly Profit Sharing

**Benefits & Insurance:**
- Medical Insurance* (Yes/No with details option)
- Social Insurance* (Yes/No with details option)

**Career Interests:**

**A) Career Level* (with interactive descriptions):**
- **Entry-Level / Intern**: Little to no work experience required. Often for fresh graduates or career switchers.
- **Junior / Associate**: 1–2 years of relevant experience. Some autonomy but still requires supervision.
- **Mid-Level / Specialist**: 3–5 years of experience. Works independently, may mentor juniors.
- **Senior / Lead**: 5–8+ years of experience. Oversees projects, mentors others, makes strategic decisions.
- **Manager / Head of Department**: Leads teams, responsible for budgets and strategy in a department.
- **Director / Executive**: C-level or top leadership roles, full business responsibility.

**B) Minimum Salary Expectation* (with currency selection)**
**C) Preferred Job Types* (multi-select):** Full Time, Part Time, Contract, Freelance, Internship, Temporary, Remote, Hybrid
**D) Preferred Work Places* (multi-select):** On-site, Remote, Hybrid
**E) Job Search Status:** Actively Looking, Open to opportunities, Not Looking

### 4. Work Experience Section (Minimum 1 Required)

**For each experience entry:**
- Company Name* (auto-complete from company database)
- Job Title* (standardized title suggestions)
- Company Head Count*: 1-10 / 11-50 / 51-200 / 201-1000 / 1001-5000 / 5001-10000 / 10000+
- Industry* (searchable dropdown)
- Work Location*: Country / City / Working District
- Start & End Date* (with "Currently work here" option)
- Job Description* (AI writing assistance)
- Key Achievements (achievement framework prompts)
- Skills Used (auto-suggest from skills database)

**Smart Features:**
- LinkedIn experience import
- Job description templates by role
- Achievement quantification prompts
- Skills extraction from descriptions

### 5. Skills Section (Strongly Recommended)

**Leadership & Management:**
- Did you lead or manage teams before? (If Yes):
  - Start Date
  - Largest number of people you led
- Did you lead or manage teams remotely before? (If Yes):
  - Start Date  
  - Largest number of people you led

**Programs & Software (SaaS, ERPs):**
- Oracle, Odoo, SAP, Salesforce, etc.
- Each with: Proficiency Level (Beginner/Intermediate/Advanced/Expert)
- Interest Level (Low/Medium/High)

**Technical Skills:**
- JavaScript, Python, Excel, etc.
- Each with: Proficiency Level and Interest Level

**Smart Features:**
- Skills recommendation engine
- Market demand indicators for skills
- Auto-complete from comprehensive skills database
- Skill clustering and categorization

### 6. Education Section (Minimum 1 Required)

**For each education entry:**
- Degree Type*:
  1. High School / Secondary Certificate
  2. Technical or Vocational Secondary Certificate
  3. Associate Degree (AA, AS, AAS)
  4. Diploma / Higher National Diploma (HND)
  5. Bachelor's Degree (BA, BSc, BBA, LLB, BEng, etc.)
  6. Bachelor's Honours Degree
  7. Graduate Diploma / Graduate Certificate
  8. Master's Degree (MA, MSc, MBA, MEng, LLM, MPhil)
  9. Integrated Master's Degree
  10. Doctorate (PhD, DPhil, EdD, etc.)
  11. Professional Doctorate (DBA, EngD, DNP, etc.)

- Field of Study* (auto-complete with related fields)
- Country* (searchable dropdown)
- Institution / University* (auto-complete from global database)
- Start & End Date*
- GPA (optional, with grade system conversion)
- Description (optional)
- Achievements (optional)

### 7. Certifications Section (Optional)

**For each certification:**
- Certification Name*
- Type*:
  1. Professional Licenses & Certifications
  2. Technical & Engineering Certifications
  3. Information Technology (IT) & Digital Skills Certifications
  4. Trade & Vocational Qualifications
  5. Language Proficiency Credentials
  6. Graduate & Postgraduate Certificates
  7. Regulatory & Compliance Credentials
  8. Creative, Media & Design Certifications
  9. Leadership & Executive Education Certificates
  10. Healthcare & Medical Practice Certifications

- Issuing Organization* (auto-complete)
- Issuing Date & Expiry Date* (with "Never expires" option)
- Credential ID (optional)
- Credential URL (optional, auto-validate)
- Description (optional)
- Related Skills (auto-suggest)

### 8. Attachments Section

**Resume/CV Upload:**
- **AI-Powered Resume Parser**: NLP/OCR model to extract and auto-populate profile fields
- Support for PDF, DOCX, DOC formats
- Auto-fill capabilities with manual review and approval
- Multiple resume versions support

## Job Application Process

### Stage 1: Profile Review
- Display complete profile with completion percentage
- Highlight any missing required fields
- Allow quick edit functionality for any section
- Show profile strength score
- Preview how profile appears to recruiters

### Stage 2: Standard Screening Questions
**Required for all applications:**
1. Would you be willing to relocate to [city/country] if the new job required this?
2. Are you authorized to work in [country]?
3. Will you now or in the future require visa sponsorship for employment?

### Stage 3: Vacancy-Related Questions
**Dynamic, recruiter-created questions with templates:**
- Template system for common questions
- Variable substitution (e.g., "Do you have `5` years experience in `Python`?")
- Question types: Multiple choice, Yes/No, Text input, Number input
- Conditional logic based on previous answers

## Development Standards & Best Practices

### Code Quality Requirements
- **Clean Architecture**: Implement proper separation of concerns (Models, Views, Controllers, Services)
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Validation**: Both client-side and server-side validation for all inputs
- **Security**: Implement OWASP security best practices from day one
- **Documentation**: Code comments, API documentation, and setup instructions
- **Testing**: Unit tests, integration tests, and end-to-end testing
- **Performance**: Optimize for speed and scalability from the beginning

### Development Setup Instructions (Updated)

**Step 1: Backend Setup with Latest Python Dependencies**
```bash
# Create virtual environment with Python 3.12+
python3.12 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Upgrade pip to latest version
pip install --upgrade pip

# Install latest Django and dependencies
pip install -r requirements.txt

# Create Django project structure
django-admin startproject leanon_hub
cd leanon_hub

# Create Django apps
python manage.py startapp authentication
python manage.py startapp candidates  
python manage.py startapp jobs
python manage.py startapp applications
python manage.py startapp resume_parser
```

**Step 2: Frontend Setup with Next.js 15 + Shadcn/ui**
```bash
# Create Next.js 15 app with TypeScript
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

cd frontend

# Initialize Shadcn/ui
npx shadcn@latest init

# Install core Shadcn components for profile forms
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add form
npx shadcn@latest add card
npx shadcn@latest add progress
npx shadcn@latest add tabs
npx shadcn@latest add select
npx shadcn@latest add checkbox
npx shadcn@latest add radio-group
npx shadcn@latest add textarea
npx shadcn@latest add calendar
npx shadcn@latest add popover
npx shadcn@latest add dialog
npx shadcn@latest add sheet
npx shadcn@latest add toast
npx shadcn@latest add avatar
npx shadcn@latest add separator
npx shadcn@latest add accordion

# Install additional dependencies
npm install @tanstack/react-query @tanstack/react-query-devtools
npm install react-hook-form @hookform/resolvers zod
npm install framer-motion lucide-react
npm install date-fns react-dropzone sonner
npm install class-variance-authority clsx tailwind-merge
```

**Step 3: Database Configuration**
```bash
# Connect to MySQL and verify database
mysql -u Leanon -p -h 127.0.0.1 -P 3306 ats_webapp

# Test connection in Django
python manage.py dbshell
```

**Step 4: Environment Configuration (.env)**
```env
# Database Configuration
DB_ENGINE=django.db.backends.mysql
DB_NAME=leanon_ats
DB_USER=Leanon
DB_PASSWORD=Leanon2025careers
DB_HOST=127.0.0.1
DB_PORT=3306

# Django Configuration
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1,frontend-domain.com

# CORS Configuration for Next.js frontend
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# File Upload Settings
MEDIA_URL=/media/
MEDIA_ROOT=media/
MAX_UPLOAD_SIZE=10485760  # 10MB

# API Configuration
API_BASE_URL=http://localhost:8000/api/v1/

# External Services
RESUME_PARSER_API_KEY=your-api-key
LINKEDIN_CLIENT_ID=your-linkedin-client-id
GOOGLE_PLACES_API_KEY=your-google-places-key

# Email Configuration
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password

# Redis Configuration
REDIS_URL=redis://127.0.0.1:6379/0
CELERY_BROKER_URL=redis://127.0.0.1:6379/0
CELERY_RESULT_BACKEND=redis://127.0.0.1:6379/0
```

**Step 5: Development Workflow**
```bash
# Backend (Terminal 1)
cd leanon_hub
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000

# Frontend (Terminal 2)  
cd frontend
npm run dev  # Runs on localhost:3000

# Celery Worker (Terminal 3) - for background tasks
cd leanon_hub
celery -A leanon_hub worker --loglevel=info

# Redis Server (Terminal 4) - if not running as service
redis-server
```

**Step 6: Verification Commands**
```bash
# Test Django-MySQL connection
python manage.py dbshell

# Test API endpoints
curl http://localhost:8000/api/v1/auth/
curl http://localhost:8000/api/v1/candidates/

# Test frontend build
cd frontend && npm run build

# Check Shadcn components
npx shadcn@latest list
```

### Frontend (React/Vue.js) - Mobile-First Unilever Design
- **Mobile-First Responsive Design** based on Unilever careers aesthetic
- **Progressive Web App (PWA)** capabilities
- **Multi-Step Form Wizard** with smart navigation
- **Real-Time Validation** and auto-save functionality
- **File Upload Interface** with drag-drop and camera support
- **Auto-Complete Components** with fuzzy search
- **Progress Tracking** and completion gamification

### Design System (Unilever-Inspired)
- **Color Palette**: Deep blues (#003366), fresh greens (#00A651), warm oranges (#FF6900)
- **Typography**: Clean, readable fonts optimized for mobile
- **Component Library**: Consistent, reusable UI components
- **Touch-Friendly**: 44px+ touch targets, gesture support
- **Accessibility**: WCAG 2.1 AA compliance

### Database Configuration (MySQL)

**Production Database Credentials:**
```python
# settings/base.py or settings/production.py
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

**Required MySQL Python Package:**
```bash
pip install mysqlclient
# or alternatively
pip install PyMySQL
```

**MySQL-Specific Database Schema Adjustments:**

```sql
-- MySQL Schema (adjust from PostgreSQL)
-- Note: MySQL uses different syntax for some features

-- Core User Management
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Profile Completion Tracking
CREATE TABLE profile_completion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    personal_info_complete BOOLEAN DEFAULT FALSE,
    contact_info_complete BOOLEAN DEFAULT FALSE,
    professional_info_complete BOOLEAN DEFAULT FALSE,
    work_experience_complete BOOLEAN DEFAULT FALSE,
    education_complete BOOLEAN DEFAULT FALSE,
    overall_completion_percentage INT DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Personal Information
CREATE TABLE personal_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    profile_photo VARCHAR(500),
    first_name VARCHAR(100) NOT NULL,
    middle_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    birth_date DATE NOT NULL,
    gender VARCHAR(50) NOT NULL,
    nationality VARCHAR(100) NOT NULL,
    marital_status VARCHAR(50) NOT NULL,
    military_service VARCHAR(50) NOT NULL,
    dependents INT NOT NULL DEFAULT 0,
    owns_car BOOLEAN NOT NULL,
    has_driving_license BOOLEAN NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Contact Information
CREATE TABLE contact_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    street_address TEXT NOT NULL,
    country VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    residence_area VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20),
    area VARCHAR(100) NOT NULL,
    mobile_number_1 VARCHAR(20) NOT NULL,
    mobile_number_2 VARCHAR(20),
    home_number VARCHAR(20),
    linkedin_url VARCHAR(500) NOT NULL,
    github_url VARCHAR(500),
    stackoverflow_url VARCHAR(500),
    portfolio_url VARCHAR(500),
    facebook_url VARCHAR(500),
    instagram_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Professional Information
CREATE TABLE professional_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    notice_period VARCHAR(50) NOT NULL,
    last_net_salary DECIMAL(12,2) NOT NULL,
    salary_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    monthly_allowances DECIMAL(12,2),
    yearly_bonus DECIMAL(12,2),
    yearly_incentives DECIMAL(12,2),
    yearly_commission DECIMAL(12,2),
    yearly_profit_sharing DECIMAL(12,2),
    medical_insurance BOOLEAN NOT NULL,
    social_insurance BOOLEAN NOT NULL,
    career_level VARCHAR(50) NOT NULL,
    min_salary_expectation DECIMAL(12,2) NOT NULL,
    expectation_currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    preferred_job_types JSON, -- MySQL JSON type for arrays
    preferred_work_places JSON, -- MySQL JSON type for arrays
    job_search_status VARCHAR(50) NOT NULL DEFAULT 'actively_looking',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Work Experience
CREATE TABLE work_experiences (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    company_name VARCHAR(200) NOT NULL,
    job_title VARCHAR(200) NOT NULL,
    company_head_count VARCHAR(50) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    work_country VARCHAR(100) NOT NULL,
    work_city VARCHAR(100) NOT NULL,
    working_district VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    is_current_job BOOLEAN DEFAULT FALSE,
    job_description TEXT NOT NULL,
    key_achievements TEXT,
    skills_used JSON, -- MySQL JSON for array of skills
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Skills Management
CREATE TABLE skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    skill_name VARCHAR(100) NOT NULL,
    skill_category VARCHAR(50) NOT NULL, -- leadership, technical, programs
    proficiency_level VARCHAR(20), -- beginner, intermediate, advanced, expert
    interest_level VARCHAR(20), -- low, medium, high
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Leadership Experience
CREATE TABLE leadership_experience (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE,
    has_led_teams BOOLEAN DEFAULT FALSE,
    leadership_start_date DATE,
    max_team_size INT,
    has_led_remote_teams BOOLEAN DEFAULT FALSE,
    remote_leadership_start_date DATE,
    max_remote_team_size INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Education
CREATE TABLE education (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    degree_type VARCHAR(100) NOT NULL,
    field_of_study VARCHAR(200) NOT NULL,
    country VARCHAR(100) NOT NULL,
    institution_name VARCHAR(300) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    gpa DECIMAL(4,2),
    description TEXT,
    achievements TEXT,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Certifications
CREATE TABLE certifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    certification_name VARCHAR(300) NOT NULL,
    certification_type VARCHAR(100) NOT NULL,
    issuing_organization VARCHAR(300) NOT NULL,
    issue_date DATE NOT NULL,
    expiry_date DATE,
    never_expires BOOLEAN DEFAULT FALSE,
    credential_id VARCHAR(200),
    credential_url VARCHAR(500),
    description TEXT,
    related_skills JSON, -- MySQL JSON for array
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- File Attachments
CREATE TABLE profile_attachments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    file_type VARCHAR(50) NOT NULL, -- resume, cover_letter, portfolio
    file_path VARCHAR(500) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_size INT,
    parsed_data JSON, -- Store extracted resume data
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Jobs Table
CREATE TABLE jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    location VARCHAR(200) NOT NULL,
    job_type VARCHAR(50) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT NOT NULL,
    salary_range_min DECIMAL(12,2),
    salary_range_max DECIMAL(12,2),
    salary_currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) DEFAULT 'active', -- active, paused, closed
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Job Applications
CREATE TABLE job_applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    job_id INT,
    application_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    current_stage INT DEFAULT 1, -- 1: profile_review, 2: screening, 3: vacancy_questions
    stage_1_completed BOOLEAN DEFAULT FALSE,
    stage_2_completed BOOLEAN DEFAULT FALSE,
    stage_3_completed BOOLEAN DEFAULT FALSE,
    application_status VARCHAR(50) DEFAULT 'pending', -- pending, under_review, shortlisted, rejected, hired
    recruiter_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_job (user_id, job_id) -- Prevent duplicate applications
);

-- Screening Questions (Standard)
CREATE TABLE screening_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL, -- yes_no, text, multiple_choice
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0
);

-- Screening Answers
CREATE TABLE screening_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT,
    question_id INT,
    answer_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES job_applications(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES screening_questions(id)
);

-- Vacancy-Specific Questions
CREATE TABLE vacancy_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL, -- yes_no, text, number, multiple_choice
    is_required BOOLEAN DEFAULT TRUE,
    template_variables JSON, -- Store template replacements
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

-- Vacancy Question Answers
CREATE TABLE vacancy_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT,
    question_id INT,
    answer_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES job_applications(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES vacancy_questions(id) ON DELETE CASCADE
);

-- Database Indexes for Performance (MySQL syntax)
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_personal_info_user_id ON personal_info(user_id);
CREATE INDEX idx_contact_info_user_id ON contact_info(user_id);
CREATE INDEX idx_work_experiences_user_id ON work_experiences(user_id);
CREATE INDEX idx_education_user_id ON education(user_id);
CREATE INDEX idx_job_applications_user_id ON job_applications(user_id);
CREATE INDEX idx_job_applications_job_id ON job_applications(job_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_category ON jobs(category);
```

**Django Database Configuration Notes:**
- Use `mysqlclient` as the MySQL adapter (recommended by Django)
- Set charset to `utf8mb4` for full Unicode support including emojis
- Enable strict mode for better data integrity
- Use JSON fields for arrays (MySQL 5.7+ support)

## Critical Implementation Guidelines

### Error-Free Development Checklist

**Before Starting:**
✅ Set up proper development environment with version control  
✅ Create comprehensive project documentation  
✅ Implement proper logging and monitoring from day one  
✅ Set up automated testing pipeline  
✅ Configure code quality tools (linting, formatting)  

**During Development:**
✅ Write tests for every feature before implementation (TDD approach)  
✅ Implement comprehensive input validation and sanitization  
✅ Use TypeScript for frontend to catch errors at compile time  
✅ Implement proper error boundaries and fallback UI  
✅ Add comprehensive API error handling with user-friendly messages  
✅ Use database transactions for complex operations  
✅ Implement proper file upload validation and security  

**Security & Performance:**
✅ Implement rate limiting for all API endpoints  
✅ Add CSRF protection and secure headers  
✅ Validate and sanitize all user inputs  
✅ Use parameterized queries to prevent SQL injection  
✅ Implement proper image compression and optimization  
✅ Add database connection pooling  
✅ Implement caching strategy for frequently accessed data  

**Mobile-First Quality Assurance:**
✅ Test on real mobile devices, not just browser dev tools  
✅ Implement touch-friendly interactions (44px+ touch targets)  
✅ Add proper loading states and skeleton screens  
✅ Implement offline-first approach where possible  
✅ Optimize images for different screen densities  
✅ Test performance on slow 3G connections  

### Must-Have Features for MVP

**Authentication & Security:**
- Email verification with secure tokens
- Password reset functionality  
- JWT with refresh token rotation
- Rate limiting on sensitive endpoints
- HTTPS enforcement

**Profile Management:**
- Multi-step form wizard with progress tracking
- Real-time validation with helpful error messages
- Auto-save functionality every 30 seconds
- Profile completion percentage calculation
- Resume upload with basic parsing

**Job Application Process:**
- Three-stage application workflow as specified
- Dynamic question system for recruiters
- Application status tracking
- Email notifications for status changes

**Admin Panel:**
- Job posting and management
- Candidate profile viewing
- Application review and status updates
- Basic analytics dashboard

**Mobile Experience:**
- Responsive design that works on all devices
- Touch-optimized form inputs
- Fast loading times (<3 seconds)
- Progressive Web App capabilities

### Performance & Scalability
- **Database Optimization**: Proper indexing, query optimization
- **Caching Strategy**: Redis for sessions, auto-complete data
- **CDN Integration**: Static file delivery
- **Image Optimization**: Automatic compression and format conversion
- **API Rate Limiting**: Prevent abuse and ensure fair usage

### Security Implementation
- **Data Encryption**: At rest and in transit
- **Input Validation**: Comprehensive sanitization
- **File Upload Security**: Virus scanning, type validation
- **Authentication Security**: JWT with refresh tokens, password policies
- **Privacy Compliance**: GDPR/CCPA compliance for candidate data

## Development Workflow

### Phase 1: Foundation (Week 1-2)
1. Set up project structure and development environment
2. Design and implement database schema
3. Build authentication system
4. Create basic profile form structure
5. Implement mobile-first responsive framework

### Phase 2: Core Features (Week 3-4)
1. Complete all profile sections with validation
2. Implement resume parser and auto-fill functionality
3. Build job application workflow (3 stages)
4. Add auto-complete and smart suggestion features
5. Create admin panel for job and question management

### Phase 3: Enhancement (Week 5-6)
1. Implement AI-powered content suggestions
2. Add profile scoring and completion tracking
3. Build advanced search and filtering
4. Integrate external APIs (LinkedIn, Google Places)
5. Performance optimization and testing

### Phase 4: Polish (Week 7-8)
1. UI/UX refinement based on Unilever design standards
2. Comprehensive testing and bug fixes
3. Documentation and deployment preparation
4. Security audit and performance testing
5. User acceptance testing

## Success Metrics

### User Experience:
- **Profile Completion Rate**: 95%+ (target vs industry 60-70%)
- **Time to Complete Profile**: <20 minutes (with AI assistance)
- **Mobile User Satisfaction**: NPS 60+ 
- **Application Completion Rate**: 90%+ once profile is complete

### Technical Performance:
- **Page Load Time**: <3 seconds on mobile
- **API Response Time**: <500ms average
- **Uptime**: 99.9% availability
- **Mobile Performance**: Lighthouse score 90+

### Business Impact:
- **Candidate Quality Score**: Increase by 80% through better profiles
- **Recruiter Efficiency**: Reduce time-to-review by 60%
- **Application Volume**: Increase by 150% through better UX

## Questions for Developer

To ensure optimal implementation, please clarify:

1. **Technology Preferences**: React or Vue.js for frontend? Any specific Django packages preferred?

2. **Third-Party Services**: Budget for external APIs (LinkedIn, Google Places, Resume parsing services)?

3. **Deployment Environment**: Cloud platform preference (AWS, Azure, GCP)? Docker containerization?

4. **File Storage**: Local storage or cloud storage (S3, Google Cloud Storage) for resume uploads?

5. **Email Service**: Preferred email provider for notifications (SendGrid, AWS SES, Mailgun)?

6. **Analytics**: Google Analytics integration required? Custom analytics dashboard?

7. **Internationalization**: Multiple language support needed? Specific regions to focus on?

8. **Compliance**: Any specific data privacy regulations to consider (GDPR, CCPA)?

Please start by examining the requirements, setting up the project structure, and beginning with the database schema design and authentication system. Prioritize the mobile-first profile creation flow as the core feature that drives user engagement and business value.