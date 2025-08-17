'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Trash2, Zap, Code, Users, Lightbulb } from 'lucide-react'
import { cn } from '@/lib/utils'
import { apiClient, Skill, handleApiError } from '@/lib/api'

interface SkillsStepProps {
  data: Skill[]
  onDataChange: (data: Skill[]) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

const SKILL_CATEGORIES = [
  'Technical',
  'Programming Languages',
  'Frameworks & Libraries',
  'Databases',
  'Cloud & DevOps',
  'Design',
  'Project Management',
  'Leadership',
  'Communication',
  'Languages',
  'Other'
]

const PROFICIENCY_LEVELS = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert'
]

const INTEREST_LEVELS = [
  'Low',
  'Medium',
  'High',
  'Very High'
]

export const SkillsStep: React.FC<SkillsStepProps> = ({
  data,
  onDataChange,
  onComplete,
  onSkip,
  saving
}) => {
  const [formData, setFormData] = useState<Skill[]>(data.length > 0 ? data : [getEmptySkill()])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<number, Record<string, string>>>({})

  useEffect(() => {
    onDataChange(formData)
  }, [formData, onDataChange])

  function getEmptySkill(): Skill {
    return {
      skill_name: '',
      skill_category: '',
      proficiency_level: '',
      interest_level: '',
      years_of_experience: undefined
    }
  }

  const handleChange = (index: number, field: keyof Skill, value: any) => {
    const newFormData = [...formData]
    newFormData[index] = { ...newFormData[index], [field]: value }
    setFormData(newFormData)
    
    // Clear errors
    if (errors[index]?.[field]) {
      const newErrors = { ...errors }
      delete newErrors[index][field]
      setErrors(newErrors)
    }
  }

  const addSkill = () => {
    setFormData([...formData, getEmptySkill()])
  }

  const removeSkill = (index: number) => {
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

    formData.forEach((skill, index) => {
      const skillErrors: Record<string, string> = {}

      if (!skill.skill_name.trim()) {
        skillErrors.skill_name = 'Skill name is required'
      }
      if (!skill.skill_category.trim()) {
        skillErrors.skill_category = 'Skill category is required'
      }

      if (Object.keys(skillErrors).length > 0) {
        newErrors[index] = skillErrors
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
      // Save each skill
      for (const skill of formData) {
        if (skill.skill_name.trim()) {
          await apiClient.createSkill(skill)
        }
      }
      onComplete()
    } catch (error) {
      console.error('Failed to save skills:', error)
      handleApiError(error as any)
    } finally {
      setLoading(false)
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Technical':
      case 'Programming Languages':
      case 'Frameworks & Libraries':
        return <Code className="h-4 w-4" />
      case 'Leadership':
      case 'Project Management':
        return <Users className="h-4 w-4" />
      case 'Design':
        return <Lightbulb className="h-4 w-4" />
      default:
        return <Zap className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Skills & Expertise</h3>
        <p className="text-gray-600">Add your professional skills and proficiency levels</p>
      </div>

      <div className="space-y-4">
        {formData.map((skill, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-medium text-gray-800 flex items-center">
                {getCategoryIcon(skill.skill_category)}
                <span className="ml-2">Skill {index + 1}</span>
              </h4>
              {formData.length > 1 && (
                <Button
                  type="button"
                  onClick={() => removeSkill(index)}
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
                <Label htmlFor={`skill_name_${index}`}>Skill Name *</Label>
                <Input
                  id={`skill_name_${index}`}
                  value={skill.skill_name}
                  onChange={(e) => handleChange(index, 'skill_name', e.target.value)}
                  placeholder="React, Python, Project Management, etc."
                  className={cn(errors[index]?.skill_name && 'border-red-500')}
                />
                {errors[index]?.skill_name && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].skill_name}</p>
                )}
              </div>

              <div>
                <Label htmlFor={`skill_category_${index}`}>Category *</Label>
                <Select 
                  value={skill.skill_category || ''} 
                  onValueChange={(value) => handleChange(index, 'skill_category', value)}
                >
                  <SelectTrigger className={cn(errors[index]?.skill_category && 'border-red-500')}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {SKILL_CATEGORIES.map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors[index]?.skill_category && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].skill_category}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor={`proficiency_level_${index}`}>Proficiency Level</Label>
                <Select 
                  value={skill.proficiency_level || ''} 
                  onValueChange={(value) => handleChange(index, 'proficiency_level', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROFICIENCY_LEVELS.map(level => (
                      <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor={`interest_level_${index}`}>Interest Level</Label>
                <Select 
                  value={skill.interest_level || ''} 
                  onValueChange={(value) => handleChange(index, 'interest_level', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select interest" />
                  </SelectTrigger>
                  <SelectContent>
                    {INTEREST_LEVELS.map(level => (
                      <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor={`years_of_experience_${index}`}>Years of Experience</Label>
                <Input
                  id={`years_of_experience_${index}`}
                  type="number"
                  value={skill.years_of_experience || ''}
                  onChange={(e) => handleChange(index, 'years_of_experience', Number(e.target.value) || undefined)}
                  placeholder="3"
                  min="0"
                  max="50"
                />
              </div>
            </div>
          </div>
        ))}

        <Button
          type="button"
          onClick={addSkill}
          variant="outline"
          className="w-full border-dashed border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Skill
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