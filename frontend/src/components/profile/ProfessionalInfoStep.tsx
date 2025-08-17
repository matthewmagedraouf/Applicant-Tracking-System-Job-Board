'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Briefcase, DollarSign, Clock, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import { apiClient, ProfessionalInfo, handleApiError } from '@/lib/api'
import { cleanFormData } from '@/lib/form-utils'

interface ProfessionalInfoStepProps {
  data: Partial<ProfessionalInfo>
  onDataChange: (data: Partial<ProfessionalInfo>) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

const CAREER_LEVELS = [
  { value: 'entry-level', label: 'Entry-Level / Intern' },
  { value: 'junior', label: 'Junior / Associate' },
  { value: 'mid-level', label: 'Mid-Level / Specialist' },
  { value: 'senior', label: 'Senior / Lead' },
  { value: 'manager', label: 'Manager / Head of Department' },
  { value: 'director', label: 'Director / VP' },
  { value: 'executive', label: 'Executive / C-Level' }
]

const NOTICE_PERIODS = [
  { value: '1-week', label: '1 Week' },
  { value: '2-weeks', label: '2 Weeks' },
  { value: '3-weeks', label: '3 Weeks' },
  { value: '1-month', label: '1 Month' },
  { value: '45-days', label: '45 Days' },
  { value: '2-months', label: '2 Months' },
  { value: '60-plus-days', label: '60+ Days' }
]

const JOB_SEARCH_STATUS = [
  'Actively Looking',
  'Open to Opportunities',
  'Not Looking',
  'Employed but Open'
]

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'EGP', 'SAR', 'AED']
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship']
const WORK_PLACES = ['Office', 'Remote', 'Hybrid', 'Travel Required']

export const ProfessionalInfoStep: React.FC<ProfessionalInfoStepProps> = ({
  data,
  onDataChange,
  onComplete,
  onSkip,
  saving
}) => {
  const [formData, setFormData] = useState<Partial<ProfessionalInfo>>(data)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    onDataChange(formData)
  }, [formData, onDataChange])

  const handleChange = (field: keyof ProfessionalInfo, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const handleArrayChange = (field: keyof ProfessionalInfo, value: string, checked: boolean) => {
    const currentArray = (formData[field] as string[]) || []
    const newArray = checked 
      ? [...currentArray, value]
      : currentArray.filter(item => item !== value)
    
    handleChange(field, newArray)
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.career_level) {
      newErrors.career_level = 'Career level is required'
    }
    if (!formData.notice_period) {
      newErrors.notice_period = 'Notice period is required'
    }
    if (!formData.job_search_status) {
      newErrors.job_search_status = 'Job search status is required'
    }
    if (!formData.min_salary_expectation || formData.min_salary_expectation <= 0) {
      newErrors.min_salary_expectation = 'Minimum salary expectation is required'
    }
    if (!formData.expectation_currency) {
      newErrors.expectation_currency = 'Currency is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    setLoading(true)
    try {
      await apiClient.createProfessionalInfo(formData as ProfessionalInfo)
      onComplete()
    } catch (error) {
      console.error('Failed to save professional info:', error)
      handleApiError(error as any)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Professional Information</h3>
        <p className="text-gray-600">Tell us about your career preferences</p>
      </div>

      <div className="space-y-6">
        {/* Career Information */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800 flex items-center">
            <Briefcase className="h-4 w-4 mr-2" />
            Career Information
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="career_level">Career Level *</Label>
              <Select 
                value={formData.career_level || ''} 
                onValueChange={(value) => handleChange('career_level', value)}
              >
                <SelectTrigger className={cn(errors.career_level && 'border-red-500')}>
                  <SelectValue placeholder="Select career level" />
                </SelectTrigger>
                <SelectContent>
                  {CAREER_LEVELS.map(level => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.career_level && (
                <p className="text-sm text-red-600 mt-1">{errors.career_level}</p>
              )}
            </div>

            <div>
              <Label htmlFor="notice_period">Notice Period *</Label>
              <Select 
                value={formData.notice_period || ''} 
                onValueChange={(value) => handleChange('notice_period', value)}
              >
                <SelectTrigger className={cn(errors.notice_period && 'border-red-500')}>
                  <SelectValue placeholder="Select notice period" />
                </SelectTrigger>
                <SelectContent>
                  {NOTICE_PERIODS.map(period => (
                    <SelectItem key={period} value={period}>{period}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.notice_period && (
                <p className="text-sm text-red-600 mt-1">{errors.notice_period}</p>
              )}
            </div>
          </div>

          <div>
            <Label htmlFor="job_search_status">Job Search Status *</Label>
            <Select 
              value={formData.job_search_status || ''} 
              onValueChange={(value) => handleChange('job_search_status', value)}
            >
              <SelectTrigger className={cn(errors.job_search_status && 'border-red-500')}>
                <SelectValue placeholder="Select your job search status" />
              </SelectTrigger>
              <SelectContent>
                {JOB_SEARCH_STATUS.map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.job_search_status && (
              <p className="text-sm text-red-600 mt-1">{errors.job_search_status}</p>
            )}
          </div>
        </div>

        {/* Current Salary Information */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800 flex items-center">
            <DollarSign className="h-4 w-4 mr-2" />
            Current Compensation
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="last_net_salary">Last Net Salary</Label>
              <Input
                id="last_net_salary"
                type="number"
                value={formData.last_net_salary || ''}
                onChange={(e) => handleChange('last_net_salary', Number(e.target.value))}
                placeholder="50000"
              />
            </div>

            <div>
              <Label htmlFor="salary_currency">Currency</Label>
              <Select 
                value={formData.salary_currency || ''} 
                onValueChange={(value) => handleChange('salary_currency', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map(currency => (
                    <SelectItem key={currency} value={currency}>{currency}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="monthly_allowances">Monthly Allowances</Label>
              <Input
                id="monthly_allowances"
                type="number"
                value={formData.monthly_allowances || ''}
                onChange={(e) => handleChange('monthly_allowances', Number(e.target.value))}
                placeholder="5000"
              />
            </div>

            <div>
              <Label htmlFor="yearly_bonus">Yearly Bonus</Label>
              <Input
                id="yearly_bonus"
                type="number"
                value={formData.yearly_bonus || ''}
                onChange={(e) => handleChange('yearly_bonus', Number(e.target.value))}
                placeholder="10000"
              />
            </div>
          </div>
        </div>

        {/* Salary Expectations */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800 flex items-center">
            <Target className="h-4 w-4 mr-2" />
            Salary Expectations
          </h4>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="min_salary_expectation">Minimum Salary Expectation *</Label>
              <Input
                id="min_salary_expectation"
                type="number"
                value={formData.min_salary_expectation || ''}
                onChange={(e) => handleChange('min_salary_expectation', Number(e.target.value))}
                placeholder="60000"
                className={cn(errors.min_salary_expectation && 'border-red-500')}
              />
              {errors.min_salary_expectation && (
                <p className="text-sm text-red-600 mt-1">{errors.min_salary_expectation}</p>
              )}
            </div>

            <div>
              <Label htmlFor="expectation_currency">Currency *</Label>
              <Select 
                value={formData.expectation_currency || ''} 
                onValueChange={(value) => handleChange('expectation_currency', value)}
              >
                <SelectTrigger className={cn(errors.expectation_currency && 'border-red-500')}>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map(currency => (
                    <SelectItem key={currency} value={currency}>{currency}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.expectation_currency && (
                <p className="text-sm text-red-600 mt-1">{errors.expectation_currency}</p>
              )}
            </div>
          </div>
        </div>

        {/* Job Preferences */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800 flex items-center">
            <Clock className="h-4 w-4 mr-2" />
            Job Preferences
          </h4>
          
          <div>
            <Label>Preferred Job Types</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {JOB_TYPES.map(type => (
                <div key={type} className="flex items-center space-x-2">
                  <Checkbox
                    id={`job_type_${type}`}
                    checked={(formData.preferred_job_types || []).includes(type)}
                    onCheckedChange={(checked) => 
                      handleArrayChange('preferred_job_types', type, checked as boolean)
                    }
                  />
                  <Label htmlFor={`job_type_${type}`} className="text-sm">{type}</Label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label>Preferred Work Arrangements</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {WORK_PLACES.map(place => (
                <div key={place} className="flex items-center space-x-2">
                  <Checkbox
                    id={`work_place_${place}`}
                    checked={(formData.preferred_work_places || []).includes(place)}
                    onCheckedChange={(checked) => 
                      handleArrayChange('preferred_work_places', place, checked as boolean)
                    }
                  />
                  <Label htmlFor={`work_place_${place}`} className="text-sm">{place}</Label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800">Benefits</h4>
          
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="medical_insurance"
                checked={formData.medical_insurance || false}
                onCheckedChange={(checked) => handleChange('medical_insurance', checked)}
              />
              <Label htmlFor="medical_insurance">Medical Insurance</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="social_insurance"
                checked={formData.social_insurance || false}
                onCheckedChange={(checked) => handleChange('social_insurance', checked)}
              />
              <Label htmlFor="social_insurance">Social Insurance</Label>
            </div>
          </div>
        </div>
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