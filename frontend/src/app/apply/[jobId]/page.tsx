'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { PageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { CheckCircle, Circle, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { apiClient, Job, ApplicationDetail, handleApiError } from '@/lib/api'
import { ApplicationStageOne } from '@/components/application/ApplicationStageOne'
import { ApplicationStageTwo } from '@/components/application/ApplicationStageTwo'
import { ApplicationStageThree } from '@/components/application/ApplicationStageThree'
import { ApplicationSuccess } from '@/components/application/ApplicationSuccess'

export default function JobApplicationPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const jobId = parseInt(params.jobId as string)

  const [job, setJob] = useState<Job | null>(null)
  const [application, setApplication] = useState<ApplicationDetail | null>(null)
  const [currentStage, setCurrentStage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)

  const stages = [
    { id: 1, title: 'Profile Review', description: 'Review and complete your profile' },
    { id: 2, title: 'Screening Questions', description: 'Answer general screening questions' },
    { id: 3, title: 'Job-Specific Questions', description: 'Answer questions about this position' },
  ]

  const fetchApplicationData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Fetch job details
      const jobData = await apiClient.getJob(jobId)
      setJob(jobData)

      // Check if application already exists
      try {
        const existingApplication = await apiClient.getApplication(jobId)
        setApplication(existingApplication)
        setCurrentStage(existingApplication.current_stage)
        
        // Check if application is completed
        if (existingApplication.stage_3_completed) {
          setIsCompleted(true)
        }
      } catch {
        // No existing application found, which is fine
        console.log('No existing application found')
      }
    } catch (error) {
      console.error('Failed to fetch application data:', error)
      handleApiError(error as Error)
      router.push('/jobs')
    } finally {
      setLoading(false)
    }
  }, [jobId, router])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/apply/${jobId}`)
      return
    }

    if (!user?.profile_completed) {
      router.push('/profile/complete')
      return
    }

    fetchApplicationData()
  }, [isAuthenticated, user, jobId, router, fetchApplicationData])

  const handleStageComplete = async (stageData: Record<string, unknown>) => {
    setSubmitting(true)
    try {
      if (!application) {
        // Create new application
        const newApplication = await apiClient.createApplication({
          job_id: jobId,
          ...stageData
        })
        setApplication(newApplication)
      } else {
        // Update existing application
        await apiClient.updateApplicationStage(application.id, currentStage, true)
      }

      if (currentStage < 3) {
        setCurrentStage(currentStage + 1)
      } else {
        setIsCompleted(true)
      }
    } catch (error) {
      console.error('Failed to save application stage:', error)
      handleApiError(error as Error)
    } finally {
      setSubmitting(false)
    }
  }

  const handlePreviousStage = () => {
    if (currentStage > 1) {
      setCurrentStage(currentStage - 1)
    }
  }

  const handleBackToJobs = () => {
    router.push('/jobs')
  }

  const getStageProgress = () => {
    if (isCompleted) return 100
    return ((currentStage - 1) / 3) * 100
  }

  const renderStageContent = () => {
    if (isCompleted) {
      return (
        <ApplicationSuccess
          job={job!}
          application={application!}
          onBackToJobs={handleBackToJobs}
        />
      )
    }

    switch (currentStage) {
      case 1:
        return (
          <ApplicationStageOne
            job={job!}
            user={user!}
            onComplete={handleStageComplete}
            submitting={submitting}
          />
        )
      case 2:
        return (
          <ApplicationStageTwo
            job={job!}
            onComplete={handleStageComplete}
            onPrevious={handlePreviousStage}
            submitting={submitting}
          />
        )
      case 3:
        return (
          <ApplicationStageThree
            job={job!}
            onComplete={handleStageComplete}
            onPrevious={handlePreviousStage}
            submitting={submitting}
          />
        )
      default:
        return null
    }
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
          </div>
        </div>
      </PageLayout>
    )
  }

  if (!job) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
            <p className="text-gray-600 mb-6">The job you&apos;re looking for doesn&apos;t exist or has been removed.</p>
            <Button onClick={handleBackToJobs}>Back to Jobs</Button>
          </div>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={handleBackToJobs}
            variant="outline"
            className="mb-4 flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Jobs
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Apply for {job.title}
          </h1>
          <p className="text-lg text-gray-600">
            at {job.company.name}
          </p>
        </div>

        {/* Progress Indicator */}
        {!isCompleted && (
          <Card className="p-6 mb-8">
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-semibold text-gray-900">Application Progress</h2>
                <span className="text-sm text-gray-600">
                  Step {currentStage} of {stages.length}
                </span>
              </div>
              <Progress value={getStageProgress()} className="mb-4" />
            </div>

            <div className="flex justify-between">
              {stages.map((stage, index) => (
                <div key={stage.id} className="flex flex-col items-center flex-1">
                  <div className="flex items-center mb-2">
                    {currentStage > stage.id ? (
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    ) : currentStage === stage.id ? (
                      <div className="h-6 w-6 rounded-full bg-brand-primary flex items-center justify-center">
                        <span className="text-white text-sm font-medium">{stage.id}</span>
                      </div>
                    ) : (
                      <Circle className="h-6 w-6 text-gray-400" />
                    )}
                    
                    {index < stages.length - 1 && (
                      <div className="w-full h-0.5 bg-gray-200 ml-2">
                        <div 
                          className="h-full bg-brand-primary transition-all duration-300"
                          style={{ width: currentStage > stage.id ? '100%' : '0%' }}
                        />
                      </div>
                    )}
                  </div>
                  
                  <div className="text-center">
                    <h3 className="text-sm font-medium text-gray-900">{stage.title}</h3>
                    <p className="text-xs text-gray-600">{stage.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Stage Content */}
        {renderStageContent()}
      </div>
    </PageLayout>
  )
}