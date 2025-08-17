'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MapPin, Phone, Globe, Linkedin, Github } from 'lucide-react'
import { CountrySelect } from '@/components/ui/country-select'
import { CitySelect } from '@/components/ui/city-select'
import { cn } from '@/lib/utils'
import { apiClient, ContactInfo, TokenManager } from '@/lib/api'

interface ContactInfoStepProps {
  data: Partial<ContactInfo>
  onDataChange: (data: Partial<ContactInfo>) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

export const ContactInfoStep: React.FC<ContactInfoStepProps> = ({
  data,
  onDataChange,
  onComplete,
  onSkip,
  saving
}) => {
  const [formData, setFormData] = useState<Partial<ContactInfo>>(data)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Clear submit error when form data changes
  useEffect(() => {
    if (errors.submit) {
      setErrors(prev => ({ ...prev, submit: '' }))
    }
  }, [formData, errors.submit])

  useEffect(() => {
    onDataChange(formData)
  }, [formData, onDataChange])

  const handleChange = (field: keyof ContactInfo, value: string | null) => {
    setFormData(prev => ({ ...prev, [field]: value || '' }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.street_address?.trim()) {
      newErrors.street_address = 'Street address is required'
    }
    if (!formData.country?.trim()) {
      newErrors.country = 'Country is required'
    }
    if (!formData.city?.trim()) {
      newErrors.city = 'City is required'
    }
    if (!formData.mobile_number_1?.trim()) {
      newErrors.mobile_number_1 = 'Primary mobile number is required'
    }
    // LinkedIn is optional - no validation needed

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    // Check authentication before making API call
    const token = TokenManager.getAccessToken()
    if (!token) {
      setErrors({ submit: 'Please log in to save your contact information.' })
      setTimeout(() => {
        window.location.href = '/login'
      }, 2000)
      return
    }

    setLoading(true)
    try {
      // Filter out empty values and prepare data
      const cleanedData = Object.fromEntries(
        Object.entries(formData).filter(([_, value]) => 
          value && typeof value === 'string' && value.trim() !== ''
        )
      )
      
      await apiClient.createContactInfo(cleanedData as ContactInfo)
      onComplete()
    } catch (error: any) {
      console.error('Failed to save contact info:', error)
      
      // Handle authentication errors
      if (error?.status === 401 || error?.message?.includes('Authentication')) {
        setErrors({ submit: 'Please log in to save your contact information.' })
        // Redirect to login after a short delay
        setTimeout(() => {
          window.location.href = '/login'
        }, 2000)
      } else {
        // Set error state for user feedback
        setErrors({ submit: 'Failed to save contact information. Please try again.' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Contact Information</h3>
        <p className="text-gray-600">How can employers reach you?</p>
      </div>

      <div className="space-y-4">
        {/* Address Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800 flex items-center">
            <MapPin className="h-4 w-4 mr-2" />
            Address
          </h4>
          
          <div className="space-y-3">
            <div>
              <Label htmlFor="street_address">Street Address *</Label>
              <Input
                id="street_address"
                value={formData.street_address || ''}
                onChange={(e) => handleChange('street_address', e.target.value)}
                placeholder="123 Main Street"
                className={cn(errors.street_address && 'border-red-500')}
              />
              {errors.street_address && (
                <p className="text-sm text-red-600 mt-1">{errors.street_address}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="country">Country of Residence *</Label>
                <CountrySelect
                  value={formData.country || ''}
                  onChange={(country: string | null) => {
                    handleChange('country', country)
                    // Clear city when country changes
                    if (formData.city) {
                      handleChange('city', null)
                    }
                  }}
                  placeholder="Select your country"
                />
                {errors.country && (
                  <p className="text-sm text-red-600 mt-1">{errors.country}</p>
                )}
              </div>

              <div>
                <Label htmlFor="city">City *</Label>
                <CitySelect
                  value={formData.city || ''}
                  onChange={(city: string | null) => handleChange('city', city)}
                  countryName={formData.country || null}
                  placeholder="Select your city"
                />
                {errors.city && (
                  <p className="text-sm text-red-600 mt-1">{errors.city}</p>
                )}
              </div>
            </div>

            <div>
              <Label htmlFor="residence_area">Area/District</Label>
              <Input
                id="residence_area"
                value={formData.residence_area || ''}
                onChange={(e) => handleChange('residence_area', e.target.value)}
                placeholder="Manhattan"
              />
            </div>
          </div>
        </div>

        {/* Phone Numbers Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800 flex items-center">
            <Phone className="h-4 w-4 mr-2" />
            Phone Numbers
          </h4>
          
          <div className="space-y-3">
            <div>
              <Label htmlFor="mobile_number_1">Primary Mobile *</Label>
              <Input
                id="mobile_number_1"
                value={formData.mobile_number_1 || ''}
                onChange={(e) => handleChange('mobile_number_1', e.target.value)}
                placeholder="+1 (555) 123-4567"
                className={cn(errors.mobile_number_1 && 'border-red-500')}
              />
              {errors.mobile_number_1 && (
                <p className="text-sm text-red-600 mt-1">{errors.mobile_number_1}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="mobile_number_2">Secondary Mobile</Label>
                <Input
                  id="mobile_number_2"
                  value={formData.mobile_number_2 || ''}
                  onChange={(e) => handleChange('mobile_number_2', e.target.value)}
                  placeholder="+1 (555) 987-6543"
                />
              </div>

              <div>
                <Label htmlFor="home_number">Home Phone</Label>
                <Input
                  id="home_number"
                  value={formData.home_number || ''}
                  onChange={(e) => handleChange('home_number', e.target.value)}
                  placeholder="+1 (555) 555-1234"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Media & Portfolio Section */}
        <div className="space-y-4">
          <h4 className="font-medium text-gray-800 flex items-center">
            <Globe className="h-4 w-4 mr-2" />
            Professional Links
          </h4>
          
          <div className="space-y-3">
            <div>
              <Label htmlFor="linkedin_url" className="flex items-center">
                <Linkedin className="h-4 w-4 mr-2" />
                LinkedIn Profile
              </Label>
              <Input
                id="linkedin_url"
                value={formData.linkedin_url || ''}
                onChange={(e) => handleChange('linkedin_url', e.target.value)}
                placeholder="https://linkedin.com/in/yourprofile"
                className={cn(errors.linkedin_url && 'border-red-500')}
              />
              {errors.linkedin_url && (
                <p className="text-sm text-red-600 mt-1">{errors.linkedin_url}</p>
              )}
            </div>

            <div>
              <Label htmlFor="github_url" className="flex items-center">
                <Github className="h-4 w-4 mr-2" />
                GitHub Profile
              </Label>
              <Input
                id="github_url"
                value={formData.github_url || ''}
                onChange={(e) => handleChange('github_url', e.target.value)}
                placeholder="https://github.com/yourusername"
              />
            </div>

            <div>
              <Label htmlFor="portfolio_url">Portfolio Website</Label>
              <Input
                id="portfolio_url"
                value={formData.portfolio_url || ''}
                onChange={(e) => handleChange('portfolio_url', e.target.value)}
                placeholder="https://yourportfolio.com"
              />
            </div>

            <div>
              <Label htmlFor="stackoverflow_url">Stack Overflow</Label>
              <Input
                id="stackoverflow_url"
                value={formData.stackoverflow_url || ''}
                onChange={(e) => handleChange('stackoverflow_url', e.target.value)}
                placeholder="https://stackoverflow.com/users/yourprofile"
              />
            </div>

            <div>
              <Label htmlFor="facebook_url">Facebook Profile</Label>
              <Input
                id="facebook_url"
                value={formData.facebook_url || ''}
                onChange={(e) => handleChange('facebook_url', e.target.value)}
                placeholder="https://facebook.com/yourprofile"
              />
            </div>
          </div>
        </div>
      </div>

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-4">
          <p className="text-sm text-red-600">{errors.submit}</p>
        </div>
      )}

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