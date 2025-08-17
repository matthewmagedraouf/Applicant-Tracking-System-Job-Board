'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Briefcase, DollarSign, Clock, MapPin, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { ProfileData } from '../profile-wizard'

const professionalInfoSchema = z.object({
  currentJobTitle: z.string().optional(),
  industry: z.string().optional(),
  experienceLevel: z.string().min(1, 'Experience level is required'),
  salaryExpectation: z.string().optional(),
  availability: z.string().min(1, 'Availability is required'),
  workLocation: z.string().min(1, 'Work location preference is required'),
  summary: z.string().max(500, 'Summary must be less than 500 characters').optional(),
})

type ProfessionalInfoFormData = z.infer<typeof professionalInfoSchema>

interface ProfessionalInfoStepProps {
  data: ProfileData
  updateData: (section: keyof ProfileData, data: Record<string, unknown>) => void
  onNext: () => void
  onPrevious: () => void
}

export function ProfessionalInfoStep({ data, updateData, onNext, onPrevious }: ProfessionalInfoStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues,
    watch,
  } = useForm<ProfessionalInfoFormData>({
    resolver: zodResolver(professionalInfoSchema),
    defaultValues: {
      currentJobTitle: data.professionalInfo.currentJobTitle || '',
      industry: data.professionalInfo.industry || '',
      experienceLevel: data.professionalInfo.experienceLevel || '',
      salaryExpectation: data.professionalInfo.salaryExpectation || '',
      availability: data.professionalInfo.availability || '',
      workLocation: data.professionalInfo.workLocation || '',
      summary: data.professionalInfo.summary || '',
    }
  })

  const summary = watch('summary')
  const summaryLength = summary?.length || 0

  const onSubmit = (formData: ProfessionalInfoFormData) => {
    updateData('professionalInfo', formData)
    onNext()
  }

  // Auto-save on field changes
  const handleFieldChange = (field: keyof ProfessionalInfoFormData, value: string) => {
    setValue(field, value)
    const currentData = getValues()
    updateData('professionalInfo', {
      ...currentData,
      [field]: value,
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Current Position */}
      <div className="space-y-6">
        <Label className="text-lg font-semibold text-gray-900">
          Current Position
        </Label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="currentJobTitle" className="text-sm font-medium text-gray-700">
              Current Job Title
            </Label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="currentJobTitle"
                type="text"
                placeholder="e.g., Senior Software Engineer"
                className="pl-10 h-11"
                {...register('currentJobTitle')}
                onChange={(e) => handleFieldChange('currentJobTitle', e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="industry" className="text-sm font-medium text-gray-700">
              Industry
            </Label>
            <select
              id="industry"
              className="h-11 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary"
              {...register('industry')}
              onChange={(e) => handleFieldChange('industry', e.target.value)}
            >
              <option value="">Select Industry</option>
              <option value="technology">Technology</option>
              <option value="finance">Finance & Banking</option>
              <option value="healthcare">Healthcare</option>
              <option value="education">Education</option>
              <option value="retail">Retail & E-commerce</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="consulting">Consulting</option>
              <option value="marketing">Marketing & Advertising</option>
              <option value="media">Media & Entertainment</option>
              <option value="nonprofit">Non-profit</option>
              <option value="government">Government</option>
              <option value="real-estate">Real Estate</option>
              <option value="automotive">Automotive</option>
              <option value="aerospace">Aerospace</option>
              <option value="food-beverage">Food & Beverage</option>
              <option value="energy">Energy & Utilities</option>
              <option value="construction">Construction</option>
              <option value="transportation">Transportation & Logistics</option>
              <option value="telecommunications">Telecommunications</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Experience & Preferences */}
      <div className="space-y-6">
        <Label className="text-lg font-semibold text-gray-900">
          Experience & Preferences
        </Label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="experienceLevel" className="text-sm font-medium text-gray-700">
              Experience Level *
            </Label>
            <select
              id="experienceLevel"
              className={cn(
                'h-11 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary',
                errors.experienceLevel && 'border-red-500 focus:border-red-500'
              )}
              {...register('experienceLevel')}
              onChange={(e) => handleFieldChange('experienceLevel', e.target.value)}
            >
              <option value="">Select Experience Level</option>
              <option value="entry">Entry Level (0-2 years)</option>
              <option value="junior">Junior (1-3 years)</option>
              <option value="mid">Mid-Level (3-5 years)</option>
              <option value="senior">Senior (5-8 years)</option>
              <option value="lead">Lead/Principal (8-12 years)</option>
              <option value="executive">Executive (12+ years)</option>
            </select>
            {errors.experienceLevel && (
              <p className="text-sm text-red-600">{errors.experienceLevel.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="salaryExpectation" className="text-sm font-medium text-gray-700">
              Salary Expectation
            </Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                id="salaryExpectation"
                className="pl-10 h-11 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary"
                {...register('salaryExpectation')}
                onChange={(e) => handleFieldChange('salaryExpectation', e.target.value)}
              >
                <option value="">Select Salary Range</option>
                <option value="30k-50k">$30,000 - $50,000</option>
                <option value="50k-70k">$50,000 - $70,000</option>
                <option value="70k-100k">$70,000 - $100,000</option>
                <option value="100k-150k">$100,000 - $150,000</option>
                <option value="150k-200k">$150,000 - $200,000</option>
                <option value="200k-300k">$200,000 - $300,000</option>
                <option value="300k+">$300,000+</option>
                <option value="negotiable">Negotiable</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="availability" className="text-sm font-medium text-gray-700">
              Availability *
            </Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                id="availability"
                className={cn(
                  'pl-10 h-11 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary',
                  errors.availability && 'border-red-500 focus:border-red-500'
                )}
                {...register('availability')}
                onChange={(e) => handleFieldChange('availability', e.target.value)}
              >
                <option value="">Select Availability</option>
                <option value="immediately">Available Immediately</option>
                <option value="2weeks">2 Weeks Notice</option>
                <option value="1month">1 Month Notice</option>
                <option value="2months">2 Months Notice</option>
                <option value="3months">3+ Months Notice</option>
                <option value="not-looking">Not Currently Looking</option>
              </select>
            </div>
            {errors.availability && (
              <p className="text-sm text-red-600">{errors.availability.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="workLocation" className="text-sm font-medium text-gray-700">
              Work Location Preference *
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <select
                id="workLocation"
                className={cn(
                  'pl-10 h-11 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary',
                  errors.workLocation && 'border-red-500 focus:border-red-500'
                )}
                {...register('workLocation')}
                onChange={(e) => handleFieldChange('workLocation', e.target.value)}
              >
                <option value="">Select Work Location</option>
                <option value="remote">Remote Only</option>
                <option value="onsite">On-site Only</option>
                <option value="hybrid">Hybrid (Remote + On-site)</option>
                <option value="flexible">Flexible</option>
                <option value="willing-to-relocate">Willing to Relocate</option>
              </select>
            </div>
            {errors.workLocation && (
              <p className="text-sm text-red-600">{errors.workLocation.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Professional Summary */}
      <div className="space-y-6">
        <Label className="text-lg font-semibold text-gray-900">
          Professional Summary
        </Label>

        <div className="space-y-2">
          <Label htmlFor="summary" className="text-sm font-medium text-gray-700">
            Brief Professional Summary (Optional)
          </Label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <textarea
              id="summary"
              rows={5}
              placeholder="Write a brief summary highlighting your key skills, experience, and career objectives..."
              className={cn(
                'pl-10 pt-3 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary resize-none',
                errors.summary && 'border-red-500 focus:border-red-500'
              )}
              {...register('summary')}
              onChange={(e) => handleFieldChange('summary', e.target.value)}
            />
          </div>
          <div className="flex justify-between items-center">
            {errors.summary && (
              <p className="text-sm text-red-600">{errors.summary.message}</p>
            )}
            <span className={cn(
              'text-sm ml-auto',
              summaryLength > 450 ? 'text-red-600' : 'text-gray-200'
            )}>
              {summaryLength}/500 characters
            </span>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">💡 Professional Summary Tips:</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Highlight your key skills and unique value proposition</li>
            <li>• Mention your years of experience and industry expertise</li>
            <li>• Include your career goals and what you're looking for</li>
            <li>• Keep it concise and compelling (2-3 sentences)</li>
          </ul>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-between pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={onPrevious}
        >
          Previous
        </Button>
        <Button
          type="submit"
          className="bg-brand-primary hover:bg-brand-primary/90 px-8"
        >
          Continue to Work Experience
        </Button>
      </div>
    </form>
  )
}