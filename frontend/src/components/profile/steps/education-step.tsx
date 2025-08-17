'use client'

import { useState } from 'react'
import { Plus, Trash2, GraduationCap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProfileData } from '../profile-wizard'

interface EducationStepProps {
  data: ProfileData
  updateData: (section: keyof ProfileData, data: Record<string, unknown>) => void
  onNext: () => void
  onPrevious: () => void
}

export function EducationStep({ data, updateData, onNext, onPrevious }: EducationStepProps) {
  const [education, setEducation] = useState(data.education || [])

  const addEducation = () => {
    const newEducation = {
      id: Date.now().toString(),
      institution: '',
      degree: '',
      fieldOfStudy: '',
      startDate: '',
      endDate: '',
      isCurrentlyStudying: false,
      gpa: '',
      achievements: []
    }
    const updatedEducation = [...education, newEducation]
    setEducation(updatedEducation)
    updateData('education', updatedEducation)
  }

  const removeEducation = (id: string) => {
    const updatedEducation = education.filter(edu => edu.id !== id)
    setEducation(updatedEducation)
    updateData('education', updatedEducation)
  }

  const updateEducationItem = (id: string, field: string, value: unknown) => {
    const updatedEducation = education.map(edu =>
      edu.id === id ? { ...edu, [field]: value } : edu
    )
    setEducation(updatedEducation)
    updateData('education', updatedEducation)
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Education</h3>
          <p className="text-sm text-gray-600">Add your educational background</p>
        </div>
        <Button onClick={addEducation} className="flex items-center">
          <Plus className="h-4 w-4 mr-2" />
          Add Education
        </Button>
      </div>

      {education.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No education added</h3>
          <p className="text-gray-600 mb-4">Add your educational qualifications</p>
          <Button onClick={addEducation}>Add Education</Button>
        </div>
      ) : (
        <div className="space-y-6">
          {education.map((edu, index) => (
            <div key={edu.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium text-gray-900">Education #{index + 1}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeEducation(edu.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Institution *</Label>
                  <Input
                    value={edu.institution}
                    onChange={(e) => updateEducationItem(edu.id, 'institution', e.target.value)}
                    placeholder="University/School name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Degree *</Label>
                  <select
                    value={edu.degree}
                    onChange={(e) => updateEducationItem(edu.id, 'degree', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md h-11"
                  >
                    <option value="">Select Degree</option>
                    <option value="high-school">High School Diploma</option>
                    <option value="associate">Associate Degree</option>
                    <option value="bachelor">Bachelor's Degree</option>
                    <option value="master">Master's Degree</option>
                    <option value="phd">PhD</option>
                    <option value="professional">Professional Degree</option>
                    <option value="certificate">Certificate</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Field of Study</Label>
                  <Input
                    value={edu.fieldOfStudy}
                    onChange={(e) => updateEducationItem(edu.id, 'fieldOfStudy', e.target.value)}
                    placeholder="e.g., Computer Science, Business Administration"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={edu.startDate}
                    onChange={(e) => updateEducationItem(edu.id, 'startDate', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input
                    type="date"
                    value={edu.endDate}
                    onChange={(e) => updateEducationItem(edu.id, 'endDate', e.target.value)}
                    disabled={edu.isCurrentlyStudying}
                  />
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id={`current-study-${edu.id}`}
                      checked={edu.isCurrentlyStudying}
                      onChange={(e) => updateEducationItem(edu.id, 'isCurrentlyStudying', e.target.checked)}
                      className="mr-2"
                    />
                    <label htmlFor={`current-study-${edu.id}`} className="text-sm">
                      Currently studying
                    </label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>GPA (Optional)</Label>
                  <Input
                    value={edu.gpa || ''}
                    onChange={(e) => updateEducationItem(edu.id, 'gpa', e.target.value)}
                    placeholder="e.g., 3.8/4.0"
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
          Continue to Skills
        </Button>
      </div>
    </div>
  )
}