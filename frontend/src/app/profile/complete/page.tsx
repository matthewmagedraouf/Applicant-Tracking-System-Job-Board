'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { PageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageLoadingSpinner } from '@/components/ui/loading-spinner'
import { ErrorDisplay } from '@/components/ui/error-boundary'
import { ProfileSectionSkeleton } from '@/components/ui/skeleton'
import { 
  apiClient, 
  PersonalInfo, ContactInfo, ProfessionalInfo, 
  WorkExperience, Education, Skill,
  ProfileCompletionStatus, 
  handleApiError 
} from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

// Step components
import { PersonalInfoStep } from '@/components/profile/PersonalInfoStep'
import { ContactInfoStep } from '@/components/profile/ContactInfoStep'
import { ProfessionalInfoStep } from '@/components/profile/ProfessionalInfoStep'
import { WorkExperienceStep } from '@/components/profile/WorkExperienceStep'
import { EducationStep } from '@/components/profile/EducationStep'
import { SkillsStep } from '@/components/profile/SkillsStep'
import { LeadershipExperienceStep } from '@/components/profile/LeadershipExperienceStep'
import { CertificationsStep } from '@/components/profile/CertificationsStep'
import { AttachmentsStep } from '@/components/profile/AttachmentsStep'

export default function ProfileCompletePage() {
  const router = useRouter()
  const { refreshUser } = useAuth()
  
  const [currentStep, setCurrentStep] = useState(1)
  const [completionStatus, setCompletionStatus] = useState<ProfileCompletionStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  
  // Form data states
  const [personalInfo, setPersonalInfo] = useState<Partial<PersonalInfo>>({})
  const [contactInfo, setContactInfo] = useState<Partial<ContactInfo>>({})
  const [professionalInfo, setProfessionalInfo] = useState<Partial<ProfessionalInfo>>({})
  const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([])
  const [education, setEducation] = useState<Education[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [leadershipExperiences, setLeadershipExperiences] = useState<Record<string, unknown>[]>([])
  const [certifications, setCertifications] = useState<Record<string, unknown>[]>([])

  const steps = [
    { id: 1, title: 'Personal Information', key: 'personal_info' },
    { id: 2, title: 'Contact Information', key: 'contact_info' },
    { id: 3, title: 'Professional Information', key: 'professional_info' },
    { id: 4, title: 'Work Experience', key: 'work_experience' },
    { id: 5, title: 'Education', key: 'education' },
    { id: 6, title: 'Skills', key: 'skills' },
    { id: 7, title: 'Leadership Experience', key: 'leadership_experience' },
    { id: 8, title: 'Certifications', key: 'certifications' },
    { id: 9, title: 'Resume & Documents', key: 'attachments' },
  ]

  const fetchProfileData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Fetch completion status
      const status = await apiClient.getProfileCompletionStatus()
      setCompletionStatus(status)
      
      // Fetch existing data
      await Promise.allSettled([
        fetchPersonalInfo(),
        fetchContactInfo(),
        fetchProfessionalInfo(),
        fetchWorkExperiences(),
        fetchEducation(),
        fetchSkills()
      ])
      
      // Set current step based on completion
      setCurrentStep(getNextIncompleteStep(status))
      
    } catch (error) {
      console.error('Failed to fetch profile data:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to load profile data'
      setError(errorMessage)
      handleApiError(error as Error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProfileData()
  }, [fetchProfileData])

  const fetchPersonalInfo = async () => {
    try {
      const data = await apiClient.getPersonalInfo()
      setPersonalInfo(data)
    } catch (error) {
      if ((error as { status?: number })?.status !== 404) {
        console.error('Failed to fetch personal info:', error)
      }
    }
  }

  const fetchContactInfo = async () => {
    try {
      const data = await apiClient.getContactInfo()
      setContactInfo(data)
    } catch (error) {
      if ((error as { status?: number })?.status !== 404) {
        console.error('Failed to fetch contact info:', error)
      }
    }
  }

  const fetchProfessionalInfo = async () => {
    try {
      const data = await apiClient.getProfessionalInfo()
      setProfessionalInfo(data)
    } catch (error) {
      if ((error as { status?: number })?.status !== 404) {
        console.error('Failed to fetch professional info:', error)
      }
    }
  }

  const fetchWorkExperiences = async () => {
    try {
      const data = await apiClient.getWorkExperiences()
      setWorkExperiences(data)
    } catch (error) {
      console.error('Failed to fetch work experiences:', error)
    }
  }

  const fetchEducation = async () => {
    try {
      const data = await apiClient.getEducation()
      setEducation(data)
    } catch (error) {
      console.error('Failed to fetch education:', error)
    }
  }

  const fetchSkills = async () => {
    try {
      const data = await apiClient.getSkills()
      setSkills(data)
    } catch (error) {
      console.error('Failed to fetch skills:', error)
    }
  }

  const getNextIncompleteStep = (status: ProfileCompletionStatus): number => {
    if (!status) return 1
    if (!status.personal_info_complete) return 1
    if (!status.contact_info_complete) return 2
    if (!status.professional_info_complete) return 3
    if (!status.work_experience_complete) return 4
    if (!status.education_complete) return 5
    if (!status.skills_complete) return 6
    if (!status.attachments_complete) return 7
    return 1
  }

  const handleStepComplete = async () => {
    setSaving(true)
    try {
      // Refresh completion status
      const status = await apiClient.getProfileCompletionStatus()
      setCompletionStatus(status)
      
      // Check if profile is now complete
      if (status.overall_completion_percentage >= 80) {
        // Update user context
        await refreshUser()
        
        // Redirect to home page
        router.push('/')
        return
      }
      
      // Move to next incomplete step
      const nextStep = getNextIncompleteStep(status)
      setCurrentStep(nextStep)
      
    } catch (error) {
      console.error('Failed to update completion status:', error)
      handleApiError(error as Error)
    } finally {
      setSaving(false)
    }
  }

  const handleSkipStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <PersonalInfoStep
            data={personalInfo}
            onDataChange={setPersonalInfo}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 2:
        return (
          <ContactInfoStep
            data={contactInfo}
            onDataChange={setContactInfo}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 3:
        return (
          <ProfessionalInfoStep
            data={professionalInfo}
            onDataChange={setProfessionalInfo}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 4:
        return (
          <WorkExperienceStep
            data={workExperiences}
            onDataChange={setWorkExperiences}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 5:
        return (
          <EducationStep
            data={education}
            onDataChange={setEducation}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 6:
        return (
          <SkillsStep
            data={skills}
            onDataChange={setSkills}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 7:
        return (
          <LeadershipExperienceStep
            data={leadershipExperiences}
            onDataChange={setLeadershipExperiences}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 8:
        return (
          <CertificationsStep
            data={certifications}
            onDataChange={setCertifications}
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      case 9:
        return (
          <AttachmentsStep
            onComplete={handleStepComplete}
            onSkip={handleSkipStep}
            saving={saving}
          />
        )
      default:
        return null
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="max-w-7xl mx-auto py-8">
          <div className="text-center py-8">
            <PageLoadingSpinner text="Loading your profile..." />
          </div>
          
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <ProfileSectionSkeleton key={index} />
            ))}
          </div>
        </div>
      </PageLayout>
    )
  }

  if (error) {
    return (
      <PageLayout>
        <div className="max-w-7xl mx-auto py-8">
          <ErrorDisplay 
            error={error} 
            onRetry={() => fetchProfileData()}
            className="mb-8"
          />
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Complete Your Profile</h1>
          <p className="text-gray-600 mb-4">
            Let&apos;s get your profile ready so you can start applying for jobs!
          </p>
          
          {/* Progress bar */}
          {completionStatus && (
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Profile Completion</span>
                <span>{completionStatus.completion_percentage}% Complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${completionStatus.completion_percentage}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* Step navigation */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium
                  ${currentStep === step.id 
                    ? 'bg-blue-600 text-white' 
                    : currentStep > step.id 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }
                `}>
                  {currentStep > step.id ? '✓' : step.id}
                </div>
                {index < steps.length - 1 && (
                  <div className={`
                    flex-1 h-1 mx-2
                    ${currentStep > step.id ? 'bg-green-600' : 'bg-gray-200'}
                  `}></div>
                )}
              </div>
            ))}
          </div>
          
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-800">
              Step {currentStep}: {steps[currentStep - 1]?.title}
            </h2>
          </div>
        </div>

        {/* Step content */}
        <Card className="p-8">
          {renderStepContent()}
        </Card>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-6">
          <Button
            onClick={handlePreviousStep}
            disabled={currentStep === 1}
            variant="outline"
            className="disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </Button>
          
          <div className="text-sm text-gray-500">
            {currentStep} of {steps.length} steps
          </div>
          
          <Button
            onClick={handleSkipStep}
            disabled={currentStep === steps.length}
            variant="outline"
            className="disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Skip Step →
          </Button>
        </div>
      </div>
    </PageLayout>
  )
}