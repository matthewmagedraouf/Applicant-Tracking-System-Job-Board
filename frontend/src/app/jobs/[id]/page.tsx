'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { PageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PageLoadingSpinner, ButtonLoadingSpinner } from '@/components/ui/loading-spinner'
import { ErrorDisplay } from '@/components/ui/error-boundary'
import { Skeleton } from '@/components/ui/skeleton'
import { apiClient, Job, ApplicationEligibility, handleApiError } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

export default function JobDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuth()
  const [job, setJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [eligibility, setEligibility] = useState<ApplicationEligibility | null>(null)
  const [checkingEligibility, setCheckingEligibility] = useState(false)
  const [applying, setApplying] = useState(false)

  const jobId = parseInt(params.id as string)

  const fetchJobDetail = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const jobData = await apiClient.getJob(jobId)
      setJob(jobData)
    } catch (error) {
      console.error('Failed to fetch job details:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to load job details'
      setError(errorMessage)
      handleApiError(error as Error)
    } finally {
      setLoading(false)
    }
  }, [jobId])

  const checkEligibility = useCallback(async () => {
    try {
      setCheckingEligibility(true)
      const eligibilityData = await apiClient.checkApplicationEligibility(jobId)
      setEligibility(eligibilityData)
    } catch (error) {
      console.error('Failed to check eligibility:', error)
    } finally {
      setCheckingEligibility(false)
    }
  }, [jobId])

  useEffect(() => {
    if (jobId) {
      fetchJobDetail()
      if (user) {
        checkEligibility()
      }
    }
  }, [jobId, user, fetchJobDetail, checkEligibility])

  const handleApply = async () => {
    if (!user) {
      router.push('/login')
      return
    }

    try {
      setApplying(true)
      await apiClient.createApplication({
        job_id: jobId,
        source: 'direct'
      })
      
      // Refresh eligibility after applying
      await checkEligibility()
      
      // Show success message (handled by API client)
    } catch (error) {
      console.error('Failed to apply for job:', error)
      handleApiError(error as Error)
    } finally {
      setApplying(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    })
  }

  const getApplicationStatus = () => {
    if (!user) {
      return (
        <Button 
          onClick={() => router.push('/login')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-medium"
        >
          Sign In to Apply
        </Button>
      )
    }

    if (checkingEligibility) {
      return (
        <Button 
          disabled 
          className="bg-gray-400 text-white px-8 py-3 rounded-lg text-lg font-medium"
        >
          <ButtonLoadingSpinner text="Checking Eligibility..." />
        </Button>
      )
    }

    if (!eligibility) return null

    if (!eligibility.eligible) {
      if (eligibility.reason === 'already_applied') {
        return (
          <div className="text-center">
            <div className="bg-green-100 text-green-800 px-6 py-3 rounded-lg mb-4">
              ✅ You have already applied for this job
            </div>
            <Button 
              onClick={() => router.push('/applications')}
              variant="outline"
              className="border-blue-600 text-blue-600 hover:bg-blue-50 px-6 py-2 rounded-lg"
            >
              View Application Status
            </Button>
          </div>
        )
      }

      if (eligibility.reason === 'profile_incomplete') {
        return (
          <div className="text-center">
            <div className="bg-yellow-100 text-yellow-800 px-6 py-3 rounded-lg mb-4">
              ⚠️ Profile must be {eligibility.completion_percentage}% complete to apply
            </div>
            <Button 
              onClick={() => router.push('/profile')}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded-lg"
            >
              Complete Profile ({eligibility.completion_percentage}%)
            </Button>
          </div>
        )
      }

      return (
        <div className="bg-red-100 text-red-800 px-6 py-3 rounded-lg">
          ❌ {eligibility.message}
        </div>
      )
    }

    return (
      <Button 
        onClick={handleApply}
        disabled={applying}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-8 py-3 rounded-lg text-lg font-medium"
      >
{applying ? <ButtonLoadingSpinner text="Applying..." /> : 'Apply Now'}
      </Button>
    )
  }

  if (loading) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center py-8">
            <PageLoadingSpinner text="Loading job details..." />
          </div>
          
          {/* Job Detail Skeleton */}
          <div className="space-y-8">
            <Card className="p-8">
              <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-6 w-1/2" />
                <div className="flex space-x-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-28" />
                </div>
                <Skeleton className="h-6 w-1/3" />
                <div className="flex space-x-4">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            </Card>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card className="p-6">
                  <Skeleton className="h-6 w-32 mb-4" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </Card>
              </div>
              
              <div className="space-y-6">
                <Card className="p-6">
                  <Skeleton className="h-5 w-24 mb-4" />
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </PageLayout>
    )
  }

  if (error) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto py-8">
          <ErrorDisplay 
            error={error} 
            onRetry={() => fetchJobDetail()}
            className="mb-8"
          />
        </div>
      </PageLayout>
    )
  }

  if (!job) {
    return (
      <PageLayout>
        <div className="text-center py-16">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Job Not Found</h1>
          <p className="text-gray-600 mb-6">
            The job you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <Button 
            onClick={() => router.push('/jobs')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Browse All Jobs
          </Button>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 border border-gray-200">
          <div className="flex justify-between items-start mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-3xl font-bold text-gray-800">{job.title}</h1>
                {job.is_featured && (
                  <span className="bg-yellow-100 text-yellow-800 text-sm font-medium px-3 py-1 rounded-full">
                    ⭐ Featured
                  </span>
                )}
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                {job.company.logo && (
                  <Image 
                    src={job.company.logo} 
                    alt={`${job.company.name} logo`}
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded object-cover"
                  />
                )}
                <h2 className="text-xl font-semibold text-blue-600">
                  {job.company.name}
                </h2>
                {job.company.verified && (
                  <span className="text-green-600 text-sm font-medium">
                    ✓ Verified Company
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-6 text-sm text-gray-600 mb-6">
                <div className="flex items-center gap-2">
                  <span>📍</span>
                  <span>{job.location_display}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>💼</span>
                  <span>{job.job_type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>📊</span>
                  <span>{job.experience_level}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>🏠</span>
                  <span>{job.work_arrangement}</span>
                </div>
              </div>

              {job.salary_range_display && (
                <div className="text-2xl font-bold text-green-600 mb-6">
                  💰 {job.salary_range_display}
                </div>
              )}

              <div className="flex items-center gap-6 text-sm text-gray-500">
                <span>Posted {job.days_since_posted === 0 ? 'today' : `${job.days_since_posted} days ago`}</span>
                <span>👁 {job.view_count} views</span>
                <span>📝 {job.application_count} applications</span>
                {job.application_deadline && (
                  <span>⏰ Apply by {formatDate(job.application_deadline)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Application Section */}
          <div className="border-t pt-6">
            {getApplicationStatus()}
          </div>
        </div>

        {/* Job Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Description */}
            <Card className="p-6">
              <h3 className="text-xl font-semibold text-gray-800 mb-4">Job Description</h3>
              <div 
                className="prose prose-blue max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: job.description?.replace(/\n/g, '<br>') || '' }}
              />
            </Card>

            {/* Requirements */}
            {job.requirements && (
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Requirements</h3>
                <div 
                  className="prose prose-blue max-w-none text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: job.requirements.replace(/\n/g, '<br>') }}
                />
              </Card>
            )}

            {/* Nice to Have */}
            {job.nice_to_have && (
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Nice to Have</h3>
                <div 
                  className="prose prose-blue max-w-none text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: job.nice_to_have.replace(/\n/g, '<br>') }}
                />
              </Card>
            )}

            {/* Benefits */}
            {job.benefits && (
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">Benefits & Perks</h3>
                <div 
                  className="prose prose-blue max-w-none text-gray-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: job.benefits.replace(/\n/g, '<br>') }}
                />
              </Card>
            )}

            {/* Custom Questions Preview */}
            {job.custom_questions && job.custom_questions.length > 0 && (
              <Card className="p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-4">
                  Application Questions ({job.custom_questions.length})
                </h3>
                <p className="text-gray-600 mb-4">
                  You&apos;ll be asked to answer these questions when you apply:
                </p>
                <div className="space-y-3">
                  {job.custom_questions.slice(0, 3).map((question, index) => (
                    <div key={question.id} className="border-l-4 border-blue-500 pl-4">
                      <p className="font-medium text-gray-800">
                        {index + 1}. {question.question_text}
                        {question.is_required && <span className="text-red-500 ml-1">*</span>}
                      </p>
                      <p className="text-sm text-gray-500">
                        Type: {question.question_type.replace('_', ' ')}
                      </p>
                    </div>
                  ))}
                  {job.custom_questions.length > 3 && (
                    <p className="text-sm text-gray-500 italic">
                      ...and {job.custom_questions.length - 3} more questions
                    </p>
                  )}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Info */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Job Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <div className="font-medium text-gray-600">Location</div>
                  <div className="text-gray-800">{job.location_display}</div>
                  {job.location_address && (
                    <div className="text-gray-500 text-xs mt-1">{job.location_address}</div>
                  )}
                </div>
                <div>
                  <div className="font-medium text-gray-600">Job Type</div>
                  <div className="text-gray-800">{job.job_type}</div>
                </div>
                <div>
                  <div className="font-medium text-gray-600">Experience Level</div>
                  <div className="text-gray-800">{job.experience_level}</div>
                </div>
                <div>
                  <div className="font-medium text-gray-600">Work Arrangement</div>
                  <div className="text-gray-800">{job.work_arrangement}</div>
                </div>
                {job.salary_range_display && (
                  <div>
                    <div className="font-medium text-gray-600">Salary Range</div>
                    <div className="text-gray-800">{job.salary_range_display}</div>
                  </div>
                )}
                {job.application_deadline && (
                  <div>
                    <div className="font-medium text-gray-600">Application Deadline</div>
                    <div className="text-gray-800">{formatDate(job.application_deadline)}</div>
                  </div>
                )}
                {job.max_applications && (
                  <div>
                    <div className="font-medium text-gray-600">Max Applications</div>
                    <div className="text-gray-800">{job.max_applications}</div>
                  </div>
                )}
              </div>
            </Card>

            {/* Skills Required */}
            {job.skills_required_list && job.skills_required_list.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Skills Required</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills_required_list.map((skill, index) => (
                    <span 
                      key={index}
                      className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {/* Tags */}
            {job.tags_list && job.tags_list.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {job.tags_list.map((tag, index) => (
                    <span 
                      key={index}
                      className="bg-gray-100 text-gray-700 text-sm font-medium px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Card>
            )}

            {/* Company Info */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">About {job.company.name}</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <div className="font-medium text-gray-600">Industry</div>
                  <div className="text-gray-800">{job.company.industry}</div>
                </div>
                <div>
                  <div className="font-medium text-gray-600">Company Size</div>
                  <div className="text-gray-800">{job.company.company_size}</div>
                </div>
                <div>
                  <div className="font-medium text-gray-600">Founded</div>
                  <div className="text-gray-800">{job.company.founded_year || 'Not specified'}</div>
                </div>
                <div>
                  <div className="font-medium text-gray-600">Headquarters</div>
                  <div className="text-gray-800">{job.company.headquarters_location}</div>
                </div>
              </div>
              
              {job.company.description && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {job.company.description.length > 200 
                      ? `${job.company.description.substring(0, 200)}...` 
                      : job.company.description}
                  </p>
                </div>
              )}

              <div className="mt-4 flex gap-2">
                {job.company.website && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(job.company.website, '_blank')}
                    className="text-xs"
                  >
                    🌐 Website
                  </Button>
                )}
                {job.company.linkedin_url && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(job.company.linkedin_url, '_blank')}
                    className="text-xs"
                  >
                    💼 LinkedIn
                  </Button>
                )}
              </div>
            </Card>

            {/* Application Requirements */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Application Requirements</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Complete LeanOn profile</span>
                </div>
                {job.requires_cover_letter && (
                  <div className="flex items-center gap-2">
                    <span className="text-orange-600">⚠</span>
                    <span>Cover letter required</span>
                  </div>
                )}
                {job.requires_portfolio && (
                  <div className="flex items-center gap-2">
                    <span className="text-orange-600">⚠</span>
                    <span>Portfolio required</span>
                  </div>
                )}
                {job.custom_questions && job.custom_questions.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-blue-600">ℹ</span>
                    <span>{job.custom_questions.length} custom questions</span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Back to Jobs */}
        <div className="text-center">
          <Button 
            onClick={() => router.push('/jobs')}
            variant="outline"
            className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2 rounded-lg"
          >
            ← Back to All Jobs
          </Button>
        </div>
      </div>
    </PageLayout>
  )
}