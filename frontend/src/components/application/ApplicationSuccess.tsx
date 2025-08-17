'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, Calendar, Bell, FileText, Building2, MapPin, Clock, ArrowRight } from 'lucide-react'
import { Job, ApplicationDetail } from '@/lib/api'

interface ApplicationSuccessProps {
  job: Job
  application: ApplicationDetail
  onBackToJobs: () => void
}

export const ApplicationSuccess: React.FC<ApplicationSuccessProps> = ({
  job,
  application,
  onBackToJobs
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'under_review':
        return 'bg-blue-100 text-blue-800'
      case 'shortlisted':
        return 'bg-green-100 text-green-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const nextSteps = [
    {
      icon: Bell,
      title: 'Application Review',
      description: 'Your application will be reviewed by the hiring team within 3-5 business days.',
      timeframe: '3-5 business days'
    },
    {
      icon: FileText,
      title: 'Initial Screening',
      description: 'If shortlisted, you may receive follow-up questions or a phone screening.',
      timeframe: '1-2 weeks'
    },
    {
      icon: Calendar,
      title: 'Interview Process',
      description: 'Qualified candidates will be invited for interviews (phone, video, or in-person).',
      timeframe: '2-4 weeks'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <Card className="p-8 text-center bg-green-50 border-green-200">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-green-900 mb-2">
          Application Submitted Successfully!
        </h1>
        
        <p className="text-green-700 mb-6">
          Your application for <strong>{job.title}</strong> has been submitted and is now under review.
        </p>

        <div className="flex items-center justify-center space-x-4 text-sm text-green-700">
          <div className="flex items-center space-x-1">
            <Calendar className="h-4 w-4" />
            <span>Submitted: {formatDate(application.applied_at)}</span>
          </div>
          <div className="flex items-center space-x-1">
            <FileText className="h-4 w-4" />
            <span>Application ID: #{application.id}</span>
          </div>
        </div>
      </Card>

      {/* Job Summary */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Position Details</h2>
        
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-brand-primary/10 rounded-lg flex items-center justify-center">
            <Building2 className="h-6 w-6 text-brand-primary" />
          </div>
          
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{job.title}</h3>
            <p className="text-lg text-gray-700 mb-3">
              {job.company_visible_to_candidates ? job.company.name : 'Confidential Company'}
            </p>
            
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-4">
              <div className="flex items-center space-x-1">
                <MapPin className="h-4 w-4" />
                <span>{job.location_display}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="h-4 w-4" />
                <span>{job.job_type}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Building2 className="h-4 w-4" />
                <span>{job.work_arrangement}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Badge className={getStatusColor(application.status)}>
                {application.status.replace('_', ' ').toUpperCase()}
              </Badge>
              <span className="text-sm text-gray-600">
                Stage {application.current_stage} of 3 completed
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Application Summary */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Application Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <h3 className="font-medium text-gray-900">Profile Review</h3>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <h3 className="font-medium text-gray-900">Screening Questions</h3>
            <p className="text-sm text-gray-600">Answered</p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 text-center">
            <CheckCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <h3 className="font-medium text-gray-900">Job Questions</h3>
            <p className="text-sm text-gray-600">Submitted</p>
          </div>
        </div>
      </Card>

      {/* What Happens Next */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">What Happens Next?</h2>
        
        <div className="space-y-4">
          {nextSteps.map((step, index) => (
            <div key={index} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg">
              <div className="w-10 h-10 bg-brand-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                <step.icon className="h-5 w-5 text-brand-primary" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-medium text-gray-900">{step.title}</h3>
                  <Badge variant="outline" className="text-xs">{step.timeframe}</Badge>
                </div>
                <p className="text-sm text-gray-600">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Important Notes */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <h2 className="text-lg font-semibold text-blue-900 mb-4">Important Notes</h2>
        
        <div className="space-y-3 text-sm text-blue-800">
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <p>
              You will receive email notifications for any updates on your application status.
            </p>
          </div>
          
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <p>
              You can track your application progress and view all your applications in your dashboard.
            </p>
          </div>
          
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <p>
              If you have any questions, you can contact the recruiter directly once they review your application.
            </p>
          </div>
          
          <div className="flex items-start space-x-2">
            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
            <p>
              Keep your profile updated as recruiters may view it during the review process.
            </p>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          onClick={() => window.open('/dashboard', '_self')}
          variant="outline"
          className="flex items-center"
        >
          <FileText className="h-4 w-4 mr-2" />
          View My Applications
        </Button>
        
        <Button
          onClick={onBackToJobs}
          className="bg-brand-primary hover:bg-brand-primary/90 flex items-center"
        >
          Browse More Jobs
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}