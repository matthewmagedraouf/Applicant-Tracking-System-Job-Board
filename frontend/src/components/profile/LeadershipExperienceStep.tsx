'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus, Trash2, Award, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { apiClient, handleApiError } from '@/lib/api'

interface LeadershipExperience {
  id?: number
  position_title: string
  organization: string
  start_date: string
  end_date?: string
  is_current: boolean
  description: string
  achievements: string
  team_size?: number
}

interface LeadershipExperienceStepProps {
  data: LeadershipExperience[]
  onDataChange: (data: LeadershipExperience[]) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

export const LeadershipExperienceStep: React.FC<LeadershipExperienceStepProps> = ({
  data,
  onDataChange,
  onComplete,
  onSkip,
  saving
}) => {
  const [formData, setFormData] = useState<LeadershipExperience[]>(data.length > 0 ? data : [getEmptyExperience()])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<number, Record<string, string>>>({})

  useEffect(() => {
    onDataChange(formData)
  }, [formData, onDataChange])

  function getEmptyExperience(): LeadershipExperience {
    return {
      position_title: '',
      organization: '',
      start_date: '',
      end_date: '',
      is_current: false,
      description: '',
      achievements: '',
      team_size: undefined
    }
  }

  const handleChange = (index: number, field: keyof LeadershipExperience, value: any) => {
    const newFormData = [...formData]
    newFormData[index] = { ...newFormData[index], [field]: value }
    
    // Handle current position logic
    if (field === 'is_current' && value) {
      newFormData[index].end_date = ''
    }
    
    setFormData(newFormData)
    
    // Clear errors
    if (errors[index]?.[field]) {
      const newErrors = { ...errors }
      delete newErrors[index][field]
      setErrors(newErrors)
    }
  }

  const addExperience = () => {
    setFormData([...formData, getEmptyExperience()])
  }

  const removeExperience = (index: number) => {
    if (formData.length > 1) {
      const newFormData = formData.filter((_, i) => i !== index)
      setFormData(newFormData)
      
      // Remove errors for this index
      const newErrors = { ...errors }
      delete newErrors[index]
      setErrors(newErrors)
    }
  }

  const validateForm = () => {
    const newErrors: Record<number, Record<string, string>> = {}

    formData.forEach((experience, index) => {
      const experienceErrors: Record<string, string> = {}

      if (!experience.position_title.trim()) {
        experienceErrors.position_title = 'Position title is required'
      }
      if (!experience.organization.trim()) {
        experienceErrors.organization = 'Organization is required'
      }
      if (!experience.start_date) {
        experienceErrors.start_date = 'Start date is required'
      }
      if (!experience.is_current && !experience.end_date) {
        experienceErrors.end_date = 'End date is required for past positions'
      }
      if (!experience.description.trim()) {
        experienceErrors.description = 'Description is required'
      }

      if (Object.keys(experienceErrors).length > 0) {
        newErrors[index] = experienceErrors
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      // Save each leadership experience
      for (const experience of formData) {
        if (experience.position_title.trim()) {
          await apiClient.createLeadershipExperience(experience)
        }
      }
      onComplete()
    } catch (error) {
      console.error('Failed to save leadership experience:', error)
      handleApiError(error as any)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Leadership Experience</h3>
        <p className="text-gray-600">Share your leadership roles and achievements</p>
      </div>

      <div className="space-y-6">
        {formData.map((experience, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-medium text-gray-800 flex items-center">
                <Users className="h-4 w-4 mr-2" />
                Leadership Role {index + 1}
              </h4>
              {formData.length > 1 && (
                <Button
                  type="button"
                  onClick={() => removeExperience(index)}
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-300 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor={`position_title_${index}`}>Position Title *</Label>
                <Input
                  id={`position_title_${index}`}
                  value={experience.position_title}
                  onChange={(e) => handleChange(index, 'position_title', e.target.value)}
                  placeholder="Team Lead, Project Manager, etc."
                  className={cn(errors[index]?.position_title && 'border-red-500')}
                />
                {errors[index]?.position_title && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].position_title}</p>
                )}
              </div>

              <div>
                <Label htmlFor={`organization_${index}`}>Organization *</Label>
                <Input
                  id={`organization_${index}`}
                  value={experience.organization}
                  onChange={(e) => handleChange(index, 'organization', e.target.value)}
                  placeholder="Company, NGO, Club, etc."
                  className={cn(errors[index]?.organization && 'border-red-500')}
                />
                {errors[index]?.organization && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].organization}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor={`start_date_${index}`}>Start Date *</Label>
                <Input
                  id={`start_date_${index}`}
                  type="date"
                  value={experience.start_date}
                  onChange={(e) => handleChange(index, 'start_date', e.target.value)}
                  className={cn(errors[index]?.start_date && 'border-red-500')}
                />
                {errors[index]?.start_date && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].start_date}</p>
                )}
              </div>

              <div>
                <Label htmlFor={`end_date_${index}`}>End Date {!experience.is_current && '*'}</Label>
                <Input
                  id={`end_date_${index}`}
                  type="date"
                  value={experience.end_date || ''}
                  onChange={(e) => handleChange(index, 'end_date', e.target.value)}
                  disabled={experience.is_current}
                  className={cn(errors[index]?.end_date && 'border-red-500')}
                />
                {errors[index]?.end_date && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].end_date}</p>
                )}
              </div>

              <div>
                <Label htmlFor={`team_size_${index}`}>Team Size</Label>
                <Input
                  id={`team_size_${index}`}
                  type="number"
                  value={experience.team_size || ''}
                  onChange={(e) => handleChange(index, 'team_size', Number(e.target.value) || undefined)}
                  placeholder="5"
                  min="1"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={`is_current_${index}`}
                checked={experience.is_current}
                onChange={(e) => handleChange(index, 'is_current', e.target.checked)}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <Label htmlFor={`is_current_${index}`} className="text-sm">
                I currently hold this position
              </Label>
            </div>

            <div>
              <Label htmlFor={`description_${index}`}>Description *</Label>
              <Textarea
                id={`description_${index}`}
                value={experience.description}
                onChange={(e) => handleChange(index, 'description', e.target.value)}
                placeholder="Describe your leadership role and responsibilities..."
                rows={3}
                className={cn(errors[index]?.description && 'border-red-500')}
              />
              {errors[index]?.description && (
                <p className="text-sm text-red-600 mt-1">{errors[index].description}</p>
              )}
            </div>

            <div>
              <Label htmlFor={`achievements_${index}`} className="flex items-center">
                <Award className="h-4 w-4 mr-2" />
                Key Achievements
              </Label>
              <Textarea
                id={`achievements_${index}`}
                value={experience.achievements}
                onChange={(e) => handleChange(index, 'achievements', e.target.value)}
                placeholder="Highlight your accomplishments and impact..."
                rows={2}
              />
            </div>
          </div>
        ))}

        <Button
          type="button"
          onClick={addExperience}
          variant="outline"
          className="w-full border-dashed border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Leadership Role
        </Button>
      </div>

      <div className="flex justify-between pt-6">
        <Button
          onClick={onSkip}
          variant="outline"
          disabled={loading}
          className="text-gray-600 border-gray-300 hover:bg-gray-50"
        >
          Skip This Step
        </Button>
        
        <Button
          onClick={handleSave}
          disabled={loading || saving}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {loading ? 'Saving...' : 'Save & Continue'}
        </Button>
      </div>
    </div>
  )
}