'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { WorkExperience } from '@/lib/api'

interface WorkExperienceStepProps {
  data: WorkExperience[]
  onDataChange: (data: WorkExperience[]) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

export const WorkExperienceStep: React.FC<WorkExperienceStepProps> = ({
  onComplete,
  onSkip,
  saving
}) => {
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    setLoading(true)
    try {
      onComplete()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Work Experience</h3>
        <p className="text-gray-600">Add your work history</p>
      </div>

      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">Work Experience form will be implemented here</p>
        <p className="text-sm text-gray-500">Add your previous jobs and current position</p>
      </div>

      <div className="flex justify-between pt-6">
        <Button onClick={onSkip} variant="outline" disabled={loading}>Skip This Step</Button>
        <Button onClick={handleSave} disabled={loading || saving} className="bg-blue-600 hover:bg-blue-700 text-white">
          {loading ? 'Saving...' : 'Save & Continue'}
        </Button>
      </div>
    </div>
  )
}