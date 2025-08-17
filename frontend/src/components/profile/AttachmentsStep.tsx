'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'

interface AttachmentsStepProps {
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

export const AttachmentsStep: React.FC<AttachmentsStepProps> = ({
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
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Resume & Documents</h3>
        <p className="text-gray-600">Upload your resume and other documents</p>
      </div>

      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">File upload form will be implemented here</p>
        <p className="text-sm text-gray-500">Upload your resume, cover letter, and portfolio</p>
      </div>

      <div className="flex justify-between pt-6">
        <Button onClick={onSkip} variant="outline" disabled={loading}>Skip This Step</Button>
        <Button onClick={handleSave} disabled={loading || saving} className="bg-blue-600 hover:bg-blue-700 text-white">
          {loading ? 'Saving...' : 'Complete Profile'}
        </Button>
      </div>
    </div>
  )
}