'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { CheckCircle, AlertCircle, Edit, User, Mail, Briefcase, GraduationCap, Award } from 'lucide-react'
import { Job, User as UserType } from '@/lib/api'
import { cn } from '@/lib/utils'

interface ApplicationStageOneProps {
  job: Job
  user: UserType
  onComplete: (data: Record<string, unknown>) => void
  submitting: boolean
}

export const ApplicationStageOne: React.FC<ApplicationStageOneProps> = ({
  user,
  onComplete,
  submitting
}) => {
  const [showFullProfile, setShowFullProfile] = useState(false)

  // Calculate profile completion
  const getProfileCompletion = () => {
    const details = user.profile_completion_details
    if (!details) return 0
    return details.overall_completion_percentage || 0
  }

  const getProfileSections = () => {
    const details = user.profile_completion_details
    if (!details) return []

    return [
      { name: 'Personal Information', completed: details.personal_info_complete, icon: User },
      { name: 'Contact Information', completed: details.contact_info_complete, icon: Mail },
      { name: 'Professional Information', completed: details.professional_info_complete, icon: Briefcase },
      { name: 'Work Experience', completed: details.work_experience_complete, icon: Briefcase },
      { name: 'Education', completed: details.education_complete, icon: GraduationCap },
      { name: 'Skills', completed: details.skills_complete, icon: Award },
      { name: 'Leadership Experience', completed: details.leadership_experience_complete, icon: Award },
      { name: 'Certifications', completed: details.certifications_complete, icon: Award },
      { name: 'Documents', completed: details.attachments_complete, icon: Award },
    ]
  }

  const getProfileQualityScore = () => {
    const details = user.profile_completion_details
    if (!details) return 0
    return details.profile_quality_score || 0
  }

  const getQualityBadge = (score: number) => {
    if (score >= 90) return { label: 'Excellent', color: 'bg-green-100 text-green-800' }
    if (score >= 75) return { label: 'Good', color: 'bg-blue-100 text-blue-800' }
    if (score >= 60) return { label: 'Average', color: 'bg-yellow-100 text-yellow-800' }
    return { label: 'Needs Improvement', color: 'bg-red-100 text-red-800' }
  }

  const completionPercentage = getProfileCompletion()
  const qualityScore = getProfileQualityScore()
  const qualityBadge = getQualityBadge(qualityScore)
  const sections = getProfileSections()
  const incompleteSections = sections.filter(section => !section.completed)

  const handleProceed = () => {
    onComplete({
      stage: 1,
      profile_reviewed: true,
      completion_percentage: completionPercentage,
      quality_score: qualityScore
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center">
            <User className="h-6 w-6 text-brand-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Profile Review</h2>
            <p className="text-gray-600">Review your profile before applying</p>
          </div>
        </div>

        {/* Profile Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Profile Completion</span>
              <span className="text-sm text-gray-600">{completionPercentage}%</span>
            </div>
            <Progress value={completionPercentage} className="mb-2" />
            {completionPercentage < 100 && (
              <p className="text-xs text-amber-600">Complete your profile for better visibility</p>
            )}
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Profile Quality</span>
              <Badge className={qualityBadge.color}>{qualityBadge.label}</Badge>
            </div>
            <Progress value={qualityScore} className="mb-2" />
            <p className="text-xs text-gray-600">{qualityScore}/100 quality score</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Profile Strength</span>
              <span className="text-sm text-gray-600">
                {completionPercentage >= 90 ? 'Strong' : completionPercentage >= 70 ? 'Good' : 'Fair'}
              </span>
            </div>
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <div
                  key={star}
                  className={cn(
                    "w-3 h-3 rounded-full",
                    star <= Math.ceil(completionPercentage / 20) ? "bg-yellow-400" : "bg-gray-200"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Basic Profile Info */}
        <div className="border border-gray-200 rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900">Basic Information</h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open('/profile/complete', '_blank')}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Profile
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm">
                  {user.get_full_name || user.first_name + ' ' + user.last_name || 'Name not provided'}
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{user.email}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Briefcase className="h-4 w-4 text-gray-500" />
                <span className="text-sm">Profile: {completionPercentage}% complete</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">Email verified</span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Sections Status */}
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-gray-900">Profile Sections</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFullProfile(!showFullProfile)}
            >
              {showFullProfile ? 'Show Less' : 'Show All'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {sections.slice(0, showFullProfile ? sections.length : 6).map((section, index) => (
              <div key={index} className="flex items-center space-x-2 p-2 rounded bg-gray-50">
                <section.icon className="h-4 w-4 text-gray-500" />
                <span className="text-sm flex-1">{section.name}</span>
                {section.completed ? (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>
            ))}
          </div>

          {incompleteSections.length > 0 && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <h4 className="text-sm font-medium text-amber-800 mb-1">Incomplete Sections</h4>
              <p className="text-sm text-amber-700 mb-2">
                Complete these sections to improve your profile strength:
              </p>
              <div className="flex flex-wrap gap-2">
                {incompleteSections.map((section, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {section.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Job Match Preview */}
      <Card className="p-6">
        <h3 className="font-medium text-gray-900 mb-4">How Your Profile Appears to the Recruiter</h3>
        
        <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-10 h-10 bg-brand-primary/20 rounded-full flex items-center justify-center">
              <User className="h-5 w-5 text-brand-primary" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">
                {user.get_full_name || user.first_name + ' ' + user.last_name || 'Candidate'}
              </h4>
              <p className="text-sm text-gray-600">{user.email}</p>
            </div>
            <div className="ml-auto">
              <Badge className={qualityBadge.color}>{qualityBadge.label} Profile</Badge>
            </div>
          </div>
          
          <div className="text-sm text-gray-600 mb-2">
            Profile Completion: {completionPercentage}% • Quality Score: {qualityScore}/100
          </div>
          
          {completionPercentage < 80 && (
            <div className="text-sm text-amber-600">
              ⚠️ Profile appears incomplete to recruiters. Consider completing missing sections.
            </div>
          )}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600">
          {completionPercentage < 70 && (
            <span className="text-amber-600">
              💡 Tip: Complete your profile to increase your chances of being shortlisted
            </span>
          )}
        </div>

        <div className="flex space-x-3">
          {completionPercentage < 100 && (
            <Button
              variant="outline"
              onClick={() => window.open('/profile/complete', '_blank')}
            >
              Complete Profile First
            </Button>
          )}
          
          <Button
            onClick={handleProceed}
            disabled={submitting}
            className="bg-brand-primary hover:bg-brand-primary/90"
          >
            {submitting ? 'Processing...' : 'Continue Application'}
          </Button>
        </div>
      </div>
    </div>
  )
}