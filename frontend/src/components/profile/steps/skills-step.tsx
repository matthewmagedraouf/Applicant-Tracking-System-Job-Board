'use client'

import { useState, KeyboardEvent } from 'react'
import { Plus, X, Code, Users, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProfileData } from '../profile-wizard'

interface SkillsStepProps {
  data: ProfileData
  updateData: (section: keyof ProfileData, data: Record<string, unknown>) => void
  onNext: () => void
  onPrevious: () => void
}

export function SkillsStep({ data, updateData, onNext, onPrevious }: SkillsStepProps) {
  const [skills, setSkills] = useState(data.skills || { technical: [], soft: [], languages: [] })
  const [newTechnicalSkill, setNewTechnicalSkill] = useState('')
  const [newSoftSkill, setNewSoftSkill] = useState('')
  const [newLanguage, setNewLanguage] = useState('')
  const [newLanguageProficiency, setNewLanguageProficiency] = useState('beginner')

  const updateSkillsData = (updatedSkills: Record<string, unknown>) => {
    setSkills(updatedSkills)
    updateData('skills', updatedSkills)
  }

  const addTechnicalSkill = () => {
    if (newTechnicalSkill.trim()) {
      const updatedSkills = {
        ...skills,
        technical: [...skills.technical, newTechnicalSkill.trim()]
      }
      updateSkillsData(updatedSkills)
      setNewTechnicalSkill('')
    }
  }

  const addSoftSkill = () => {
    if (newSoftSkill.trim()) {
      const updatedSkills = {
        ...skills,
        soft: [...skills.soft, newSoftSkill.trim()]
      }
      updateSkillsData(updatedSkills)
      setNewSoftSkill('')
    }
  }

  const addLanguage = () => {
    if (newLanguage.trim()) {
      const updatedSkills = {
        ...skills,
        languages: [...skills.languages, {
          language: newLanguage.trim(),
          proficiency: newLanguageProficiency
        }]
      }
      updateSkillsData(updatedSkills)
      setNewLanguage('')
      setNewLanguageProficiency('beginner')
    }
  }

  const removeTechnicalSkill = (index: number) => {
    const updatedSkills = {
      ...skills,
      technical: skills.technical.filter((_, i) => i !== index)
    }
    updateSkillsData(updatedSkills)
  }

  const removeSoftSkill = (index: number) => {
    const updatedSkills = {
      ...skills,
      soft: skills.soft.filter((_, i) => i !== index)
    }
    updateSkillsData(updatedSkills)
  }

  const removeLanguage = (index: number) => {
    const updatedSkills = {
      ...skills,
      languages: skills.languages.filter((_, i) => i !== index)
    }
    updateSkillsData(updatedSkills)
  }

  const handleKeyPress = (e: KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      action()
    }
  }

  return (
    <div className="space-y-8">
      {/* Technical Skills */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Code className="h-5 w-5 text-brand-primary" />
          <Label className="text-lg font-semibold text-gray-900">Technical Skills</Label>
        </div>
        
        <div className="flex space-x-2">
          <Input
            value={newTechnicalSkill}
            onChange={(e) => setNewTechnicalSkill(e.target.value)}
            onKeyPress={(e) => handleKeyPress(e, addTechnicalSkill)}
            placeholder="e.g., JavaScript, Python, React"
            className="flex-1"
          />
          <Button onClick={addTechnicalSkill} type="button">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.technical.map((skill, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-brand-primary/10 text-brand-primary"
            >
              {skill}
              <button
                onClick={() => removeTechnicalSkill(index)}
                className="ml-2 hover:text-red-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Soft Skills */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Users className="h-5 w-5 text-brand-primary" />
          <Label className="text-lg font-semibold text-gray-900">Soft Skills</Label>
        </div>
        
        <div className="flex space-x-2">
          <Input
            value={newSoftSkill}
            onChange={(e) => setNewSoftSkill(e.target.value)}
            onKeyPress={(e) => handleKeyPress(e, addSoftSkill)}
            placeholder="e.g., Leadership, Communication, Problem Solving"
            className="flex-1"
          />
          <Button onClick={addSoftSkill} type="button">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.soft.map((skill, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-brand-secondary/10 text-brand-secondary"
            >
              {skill}
              <button
                onClick={() => removeSoftSkill(index)}
                className="ml-2 hover:text-red-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Globe className="h-5 w-5 text-brand-primary" />
          <Label className="text-lg font-semibold text-gray-900">Languages</Label>
        </div>
        
        <div className="flex space-x-2">
          <Input
            value={newLanguage}
            onChange={(e) => setNewLanguage(e.target.value)}
            onKeyPress={(e) => handleKeyPress(e, addLanguage)}
            placeholder="e.g., English, Spanish, Mandarin"
            className="flex-1"
          />
          <select
            value={newLanguageProficiency}
            onChange={(e) => setNewLanguageProficiency(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="native">Native</option>
          </select>
          <Button onClick={addLanguage} type="button">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.languages.map((lang, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
            >
              {lang.language} ({lang.proficiency})
              <button
                onClick={() => removeLanguage(index)}
                className="ml-2 hover:text-red-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* Popular Skills Suggestions */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold text-gray-900 mb-3">💡 Popular Skills by Category</h4>
        <div className="space-y-3">
          <div>
            <span className="text-sm font-medium text-gray-700">Technical: </span>
            <span className="text-sm text-gray-600">
              JavaScript, Python, React, Node.js, AWS, Docker, Git, SQL, MongoDB, TypeScript
            </span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">Soft Skills: </span>
            <span className="text-sm text-gray-600">
              Leadership, Communication, Problem Solving, Teamwork, Time Management, Adaptability
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onNext} className="bg-brand-primary hover:bg-brand-primary/90">
          Continue to Certifications
        </Button>
      </div>
    </div>
  )
}