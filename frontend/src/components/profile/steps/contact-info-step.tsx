'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Phone, MapPin, Globe, Linkedin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { ContactInfo } from '@/lib/api'

const contactInfoSchema = z.object({
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  address: z.string().min(5, 'Please enter your full address'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State/Province is required'),
  country: z.string().min(2, 'Country is required'),
  linkedinUrl: z.string().url('Please enter a valid LinkedIn URL').optional().or(z.literal('')),
  portfolioUrl: z.string().url('Please enter a valid portfolio URL').optional().or(z.literal('')),
})

type ContactInfoFormData = z.infer<typeof contactInfoSchema>

interface ContactInfoStepProps {
  data: Partial<ContactInfo>
  onDataChange: (data: Partial<ContactInfo>) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

export function ContactInfoStep({ data, onDataChange, onComplete, onSkip, saving }: ContactInfoStepProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues,
  } = useForm<ContactInfoFormData>({
    resolver: zodResolver(contactInfoSchema),
    defaultValues: {
      phone: data.mobile_number_1 || '',
      address: data.street_address || '',
      city: data.city || '',
      state: data.residence_area || '',
      country: data.country || '',
      linkedinUrl: data.linkedin_url || '',
      portfolioUrl: data.portfolio_url || '',
    }
  })

  const onSubmit = (formData: ContactInfoFormData) => {
    // Map form data to ContactInfo structure
    const contactData: Partial<ContactInfo> = {
      mobile_number_1: formData.phone,
      street_address: formData.address,
      city: formData.city,
      residence_area: formData.state,
      country: formData.country,
      linkedin_url: formData.linkedinUrl,
      portfolio_url: formData.portfolioUrl,
    }
    onDataChange(contactData)
    onComplete()
  }

  // Auto-save on field changes
  const handleFieldChange = (field: keyof ContactInfoFormData, value: string) => {
    setValue(field, value)
    const currentData = getValues()
    // Map form data to ContactInfo structure for auto-save
    const contactData: Partial<ContactInfo> = {
      mobile_number_1: currentData.phone,
      street_address: currentData.address,
      city: currentData.city,
      residence_area: currentData.state,
      country: currentData.country,
      linkedin_url: currentData.linkedinUrl,
      portfolio_url: currentData.portfolioUrl,
    }
    onDataChange(contactData)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Contact Information */}
      <div className="space-y-6">
        <Label className="text-lg font-semibold text-gray-900">
          Contact Information
        </Label>

        <div className="space-y-2">
          <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
            Phone Number *
          </Label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <Input
              id="phone"
              type="tel"
              placeholder="+1 (555) 123-4567"
              className={cn(
                'pl-10 h-11',
                errors.phone && 'border-red-500 focus:border-red-500'
              )}
              {...register('phone')}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
            />
          </div>
          {errors.phone && (
            <p className="text-sm text-red-600">{errors.phone.message}</p>
          )}
        </div>
      </div>

      {/* Address Information */}
      <div className="space-y-6">
        <Label className="text-lg font-semibold text-gray-900">
          Address Information
        </Label>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address" className="text-sm font-medium text-gray-700">
              Street Address *
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="address"
                type="text"
                placeholder="123 Main Street, Apt 4B"
                className={cn(
                  'pl-10 h-11',
                  errors.address && 'border-red-500 focus:border-red-500'
                )}
                {...register('address')}
                onChange={(e) => handleFieldChange('address', e.target.value)}
              />
            </div>
            {errors.address && (
              <p className="text-sm text-red-600">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city" className="text-sm font-medium text-gray-700">
                City *
              </Label>
              <Input
                id="city"
                type="text"
                placeholder="New York"
                className={cn(
                  'h-11',
                  errors.city && 'border-red-500 focus:border-red-500'
                )}
                {...register('city')}
                onChange={(e) => handleFieldChange('city', e.target.value)}
              />
              {errors.city && (
                <p className="text-sm text-red-600">{errors.city.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="state" className="text-sm font-medium text-gray-700">
                State/Province *
              </Label>
              <Input
                id="state"
                type="text"
                placeholder="NY"
                className={cn(
                  'h-11',
                  errors.state && 'border-red-500 focus:border-red-500'
                )}
                {...register('state')}
                onChange={(e) => handleFieldChange('state', e.target.value)}
              />
              {errors.state && (
                <p className="text-sm text-red-600">{errors.state.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="country" className="text-sm font-medium text-gray-700">
              Country of Residence *
            </Label>
            <select
              id="country"
              className={cn(
                'h-11 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary',
                errors.country && 'border-red-500 focus:border-red-500'
              )}
              {...register('country')}
              onChange={(e) => handleFieldChange('country', e.target.value)}
            >
              <option value="">Select Country</option>
              <option value="US">United States</option>
              <option value="CA">Canada</option>
              <option value="GB">United Kingdom</option>
              <option value="AU">Australia</option>
              <option value="DE">Germany</option>
              <option value="FR">France</option>
              <option value="JP">Japan</option>
              <option value="IN">India</option>
              <option value="BR">Brazil</option>
              <option value="MX">Mexico</option>
              <option value="other">Other</option>
            </select>
            {errors.country && (
              <p className="text-sm text-red-600">{errors.country.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="space-y-6">
        <Label className="text-lg font-semibold text-gray-900">
          Professional Links (Optional)
        </Label>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="linkedinUrl" className="text-sm font-medium text-gray-700">
              LinkedIn Profile
            </Label>
            <div className="relative">
              <Linkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="linkedinUrl"
                type="url"
                placeholder="https://linkedin.com/in/yourprofile"
                className={cn(
                  'pl-10 h-11',
                  errors.linkedinUrl && 'border-red-500 focus:border-red-500'
                )}
                {...register('linkedinUrl')}
                onChange={(e) => handleFieldChange('linkedinUrl', e.target.value)}
              />
            </div>
            {errors.linkedinUrl && (
              <p className="text-sm text-red-600">{errors.linkedinUrl.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="portfolioUrl" className="text-sm font-medium text-gray-700">
              Portfolio/Website
            </Label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                id="portfolioUrl"
                type="url"
                placeholder="https://yourportfolio.com"
                className={cn(
                  'pl-10 h-11',
                  errors.portfolioUrl && 'border-red-500 focus:border-red-500'
                )}
                {...register('portfolioUrl')}
                onChange={(e) => handleFieldChange('portfolioUrl', e.target.value)}
              />
            </div>
            {errors.portfolioUrl && (
              <p className="text-sm text-red-600">{errors.portfolioUrl.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-between pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={onSkip}
          disabled={saving}
        >
          Skip This Step
        </Button>
        <Button
          type="submit"
          disabled={saving}
          className="bg-brand-primary hover:bg-brand-primary/90 px-8"
        >
          {saving ? 'Saving...' : 'Save & Continue'}
        </Button>
      </div>
    </form>
  )
}