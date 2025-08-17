'use client'

import React, { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { NationalitySelect } from '@/components/ui/nationality-select'
import { apiClient, PersonalInfo, handleApiError } from '@/lib/api'
import { cleanFormData } from '@/lib/form-utils'
import { Camera, Upload, X } from 'lucide-react'

interface PersonalInfoStepProps {
  data: Partial<PersonalInfo>
  onDataChange: (data: Partial<PersonalInfo>) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

export const PersonalInfoStep: React.FC<PersonalInfoStepProps> = ({
  data,
  onDataChange,
  onComplete,
  onSkip,
  saving
}) => {
  const [formData, setFormData] = useState<Partial<PersonalInfo>>(data)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [profileImage, setProfileImage] = useState<string | null>(data.profile_photo || null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUploading, setImageUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleInputChange = (field: keyof PersonalInfo, value: any) => {
    let updatedData = { ...formData, [field]: value }
    
    
    setFormData(updatedData)
    onDataChange(updatedData)
    
    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' })
    }
  }

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setErrors({ ...errors, profile_photo: 'Please select a valid image file' })
      return
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, profile_photo: 'Image size must be less than 5MB' })
      return
    }

    setImageFile(file)
    
    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setProfileImage(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    // Clear any previous errors
    if (errors.profile_photo) {
      setErrors({ ...errors, profile_photo: '' })
    }
  }

  const handleImageUpload = async () => {
    if (!imageFile) return

    setImageUploading(true)
    try {
      const result = await apiClient.uploadProfileFile(imageFile, 'profile_photo')
      
      // Update form data with the uploaded file path
      const updatedData = { ...formData, profile_photo: result.file_path }
      setFormData(updatedData)
      onDataChange(updatedData)
      
      console.log('Profile photo uploaded successfully:', result.file_path)
    } catch (error) {
      console.error('Failed to upload profile photo:', error)
      setErrors({ ...errors, profile_photo: 'Failed to upload image. Please try again.' })
    } finally {
      setImageUploading(false)
    }
  }

  const handleRemoveImage = () => {
    setProfileImage(null)
    setImageFile(null)
    const updatedData = { ...formData, profile_photo: undefined }
    setFormData(updatedData)
    onDataChange(updatedData)
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.first_name?.trim()) {
      newErrors.first_name = 'First name is required'
    }

    if (!formData.last_name?.trim()) {
      newErrors.last_name = 'Last name is required'
    }

    if (!formData.birth_date) {
      newErrors.birth_date = 'Birth date is required'
    }

    if (!formData.gender) {
      newErrors.gender = 'Gender is required'
    }

    if (!formData.nationality?.trim()) {
      newErrors.nationality = 'Nationality is required'
    }

    if (!formData.marital_status) {
      newErrors.marital_status = 'Marital status is required'
    }

    if (!formData.military_service) {
      newErrors.military_service = 'Military service status is required'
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
      // Upload profile image first if there's a new image
      if (imageFile) {
        await handleImageUpload()
      }

      // Clean and prepare the data
      const requiredFields = ['first_name', 'last_name', 'birth_date', 'gender', 'nationality', 'marital_status', 'military_service']
      const cleanedData = cleanFormData(formData, requiredFields)
      
      const personalInfoData: PersonalInfo = {
        first_name: cleanedData.first_name || '',
        middle_name: cleanedData.middle_name || '',
        last_name: cleanedData.last_name || '',
        birth_date: cleanedData.birth_date || '',
        gender: cleanedData.gender || '',
        nationality: cleanedData.nationality || '',
        marital_status: cleanedData.marital_status || '',
        military_service: cleanedData.military_service || '',
        dependents: cleanedData.dependents || 0,
        owns_car: cleanedData.owns_car || false,
        has_driving_license: cleanedData.has_driving_license || false,
        profile_photo: cleanedData.profile_photo
      }

      if (formData.id) {
        console.log('Updating existing PersonalInfo with ID:', formData.id)
        await apiClient.updatePersonalInfo(personalInfoData)
      } else {
        console.log('Creating new PersonalInfo')
        await apiClient.createPersonalInfo(personalInfoData)
      }

      console.log('PersonalInfo saved successfully, calling onComplete()')
      onComplete()
    } catch (error) {
      console.error('Failed to save personal info:', error)
      handleApiError(error as any)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Personal Information</h3>
        <p className="text-gray-600">Tell us about yourself</p>
      </div>

      {/* Profile Picture Upload */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative">
          <div className="w-32 h-32 rounded-full border-4 border-gray-200 overflow-hidden bg-gray-100 flex items-center justify-center">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <Camera className="w-12 h-12 text-gray-400" />
            )}
          </div>
          
          {profileImage && (
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-col items-center space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          
          <div className="flex space-x-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={imageUploading}
              className="flex items-center space-x-2"
            >
              <Upload className="w-4 h-4" />
              <span>Choose Photo</span>
            </Button>
            
            {imageFile && !formData.profile_photo && (
              <Button
                type="button"
                size="sm"
                onClick={handleImageUpload}
                disabled={imageUploading}
                className="flex items-center space-x-2"
              >
                {imageUploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload</span>
                  </>
                )}
              </Button>
            )}
          </div>

          {errors.profile_photo && (
            <p className="text-red-500 text-sm">{errors.profile_photo}</p>
          )}
          
          <p className="text-xs text-gray-500 text-center">
            Upload a professional photo (JPG, PNG, max 5MB)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* First Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            First Name *
          </label>
          <input
            type="text"
            value={formData.first_name || ''}
            onChange={(e) => handleInputChange('first_name', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.first_name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter your first name"
          />
          {errors.first_name && (
            <p className="text-red-500 text-sm mt-1">{errors.first_name}</p>
          )}
        </div>

        {/* Middle Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Middle Name
          </label>
          <input
            type="text"
            value={formData.middle_name || ''}
            onChange={(e) => handleInputChange('middle_name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter your middle name (optional)"
          />
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Last Name *
          </label>
          <input
            type="text"
            value={formData.last_name || ''}
            onChange={(e) => handleInputChange('last_name', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.last_name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter your last name"
          />
          {errors.last_name && (
            <p className="text-red-500 text-sm mt-1">{errors.last_name}</p>
          )}
        </div>

        {/* Birth Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Birth Date *
          </label>
          <input
            type="date"
            value={formData.birth_date || ''}
            onChange={(e) => handleInputChange('birth_date', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.birth_date ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          {errors.birth_date && (
            <p className="text-red-500 text-sm mt-1">{errors.birth_date}</p>
          )}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Gender *
          </label>
          <select
            value={formData.gender || ''}
            onChange={(e) => handleInputChange('gender', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.gender ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
            <option value="prefer-not-to-say">Prefer not to say</option>
          </select>
          {errors.gender && (
            <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
          )}
        </div>

        {/* Nationality */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nationality *
          </label>
          <NationalitySelect
            value={formData.nationality || ''}
            onChange={(nationality) => handleInputChange('nationality', nationality)}
            error={!!errors.nationality}
            placeholder="Select your nationality"
          />
          {errors.nationality && (
            <p className="text-red-500 text-sm mt-1">{errors.nationality}</p>
          )}
        </div>


        {/* Marital Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Marital Status *
          </label>
          <select
            value={formData.marital_status || ''}
            onChange={(e) => handleInputChange('marital_status', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.marital_status ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select marital status</option>
            <option value="single">Single</option>
            <option value="married">Married</option>
            <option value="divorced">Divorced</option>
            <option value="widowed">Widowed</option>
            <option value="prefer-not-to-say">Prefer not to say</option>
          </select>
          {errors.marital_status && (
            <p className="text-red-500 text-sm mt-1">{errors.marital_status}</p>
          )}
        </div>

        {/* Military Service */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Military Service Status *
          </label>
          <select
            value={formData.military_service || ''}
            onChange={(e) => handleInputChange('military_service', e.target.value)}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.military_service ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select military service status</option>
            <option value="completed">Completed</option>
            <option value="exempted">Exempted</option>
            <option value="not-applicable">Not Applicable</option>
            <option value="deferred">Deferred</option>
          </select>
          {errors.military_service && (
            <p className="text-red-500 text-sm mt-1">{errors.military_service}</p>
          )}
        </div>

        {/* Dependents */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Number of Dependents
          </label>
          <input
            type="number"
            min="0"
            max="20"
            value={formData.dependents || 0}
            onChange={(e) => handleInputChange('dependents', parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Transportation */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-3">Transportation</label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.owns_car || false}
                onChange={(e) => handleInputChange('owns_car', e.target.checked)}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">I own a car</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={formData.has_driving_license || false}
                onChange={(e) => handleInputChange('has_driving_license', e.target.checked)}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">I have a driving license</span>
            </label>
          </div>
        </div>
      </div>

      {/* Actions */}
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