'use client'

import { useState } from 'react'
import { Plus, Trash2, Building, Calendar, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { ProfileData } from '../profile-wizard'

interface WorkExperienceStepProps {
  data: ProfileData
  updateData: (section: keyof ProfileData, data: Record<string, unknown>) => void
  onNext: () => void
  onPrevious: () => void
}

export function WorkExperienceStep({ data, updateData, onNext, onPrevious }: WorkExperienceStepProps) {
  const [experiences, setExperiences] = useState(data.workExperience || [])

  const addExperience = () => {
    const newExperience = {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      isCurrentJob: false,
      description: '',
      location: '',
      achievements: []
    }
    const updatedExperiences = [...experiences, newExperience]
    setExperiences(updatedExperiences)
    updateData('workExperience', updatedExperiences)
  }

  const removeExperience = (id: string) => {
    const updatedExperiences = experiences.filter(exp => exp.id !== id)
    setExperiences(updatedExperiences)
    updateData('workExperience', updatedExperiences)
  }

  const updateExperience = (id: string, field: string, value: unknown) => {
    const updatedExperiences = experiences.map(exp =>
      exp.id === id ? { ...exp, [field]: value } : exp
    )
    setExperiences(updatedExperiences)
    updateData('workExperience', updatedExperiences)
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Work Experience</h3>
          <p className="text-sm text-gray-600">Add your work history and key achievements</p>
        </div>
        <Button onClick={addExperience} className="flex items-center">
          <Plus className="h-4 w-4 mr-2" />
          Add Experience
        </Button>
      </div>

      {experiences.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No work experience added</h3>
          <p className="text-gray-600 mb-4">Start by adding your most recent position</p>
          <Button onClick={addExperience}>Add Your First Experience</Button>
        </div>
      ) : (
        <div className="space-y-6">
          {experiences.map((experience, index) => (
            <div key={experience.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium text-gray-900">Experience #{index + 1}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeExperience(experience.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company *</Label>
                  <Input
                    value={experience.company}
                    onChange={(e) => updateExperience(experience.id, 'company', e.target.value)}
                    placeholder="Company name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Position *</Label>
                  <Input
                    value={experience.position}
                    onChange={(e) => updateExperience(experience.id, 'position', e.target.value)}
                    placeholder="Job title"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Start Date *</Label>
                  <Input
                    type="date"
                    value={experience.startDate}
                    onChange={(e) => updateExperience(experience.id, 'startDate', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input
                    type="date"
                    value={experience.endDate}
                    onChange={(e) => updateExperience(experience.id, 'endDate', e.target.value)}
                    disabled={experience.isCurrentJob}
                  />
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`current-${experience.id}`}
                      checked={experience.isCurrentJob}
                      onChange={(e) => updateExperience(experience.id, 'isCurrentJob', e.target.checked)}
                      className="mr-2"
                    />
                    <label htmlFor={`current-${experience.id}`} className="text-sm">
                      Current position
                    </label>
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Location</Label>
                  <Input
                    value={experience.location}
                    onChange={(e) => updateExperience(experience.id, 'location', e.target.value)}
                    placeholder="City, State/Country"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Description</Label>
                  <textarea
                    value={experience.description}
                    onChange={(e) => updateExperience(experience.id, 'description', e.target.value)}
                    placeholder="Describe your role and responsibilities..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md h-24 resize-none"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onNext} className="bg-brand-primary hover:bg-brand-primary/90">
          Continue to Education
        </Button>
      </div>
    </div>
  )
}