'use client'

import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { PersonalInfo } from '@/lib/api'

const personalInfoSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  nationality: z.string().optional(),
})

type PersonalInfoFormData = z.infer<typeof personalInfoSchema>

interface PersonalInfoStepProps {
  data: Partial<PersonalInfo>
  onDataChange: (data: Partial<PersonalInfo>) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

export function PersonalInfoStep({ data, onDataChange, onComplete, onSkip, saving }: PersonalInfoStepProps) {
  const [profilePhoto, setProfilePhoto] = useState<File | null>(data.profile_photo || null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    getValues,
  } = useForm<PersonalInfoFormData>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      firstName: data.first_name || '',
      lastName: data.last_name || '',
      dateOfBirth: data.birth_date || '',
      gender: data.gender || '',
      nationality: data.nationality || '',
    }
  })

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('File size must be less than 5MB')
        return
      }

      if (!file.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }

      setProfilePhoto(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setPhotoPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)

      // Update parent data
      updateData('personalInfo', {
        ...data.personalInfo,
        profilePhoto: file
      })
    }
  }

  const removePhoto = () => {
    setProfilePhoto(null)
    setPhotoPreview(null)
    updateData('personalInfo', {
      ...data.personalInfo,
      profilePhoto: null
    })
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const onSubmit = (formData: PersonalInfoFormData) => {
    updateData('personalInfo', {
      ...formData,
      profilePhoto
    })
    onNext()
  }

  // Auto-save on field changes
  const handleFieldChange = (field: keyof PersonalInfoFormData, value: string) => {
    setValue(field, value)
    const currentData = getValues()
    updateData('personalInfo', {
      ...currentData,
      [field]: value,
      profilePhoto
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Profile Photo Section */}
      <div className="space-y-4">
        <Label className="text-lg font-semibold text-gray-900">
          Profile Photo
        </Label>
        <div className="flex items-start space-x-6">
          {/* Photo Preview/Placeholder */}
          <div className="relative">
            <div className={cn(
              'w-32 h-32 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden',
              photoPreview && 'border-solid border-brand-primary'
            )}>
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Profile preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center">
                  <Camera className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <span className="text-xs text-gray-500">No photo</span>
                </div>
              )}
            </div>
            {photoPreview && (
              <button
                type="button"
                onClick={removePhoto}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Upload Controls */}
          <div className="space-y-3">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Photo
              </Button>
            </div>
            <div className="text-sm text-gray-500">
              <p>Recommended: Square image, at least 200x200px</p>
              <p>Maximum file size: 5MB</p>
              <p>Supported formats: JPG, PNG, WebP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="firstName" className="text-sm font-medium text-gray-700">
            First Name *
          </Label>
          <Input
            id="firstName"
            type="text"
            placeholder="Enter your first name"
            className={cn(
              'h-11',
              errors.firstName && 'border-red-500 focus:border-red-500'
            )}
            {...register('firstName')}
            onChange={(e) => handleFieldChange('firstName', e.target.value)}
          />
          {errors.firstName && (
            <p className="text-sm text-red-600">{errors.firstName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName" className="text-sm font-medium text-gray-700">
            Last Name *
          </Label>
          <Input
            id="lastName"
            type="text"
            placeholder="Enter your last name"
            className={cn(
              'h-11',
              errors.lastName && 'border-red-500 focus:border-red-500'
            )}
            {...register('lastName')}
            onChange={(e) => handleFieldChange('lastName', e.target.value)}
          />
          {errors.lastName && (
            <p className="text-sm text-red-600">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      {/* Optional Information */}
      <div className="space-y-6">
        <div>
          <Label className="text-lg font-semibold text-gray-900 mb-4 block">
            Additional Information (Optional)
          </Label>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth" className="text-sm font-medium text-gray-700">
                Date of Birth
              </Label>
              <Input
                id="dateOfBirth"
                type="date"
                className="h-11"
                {...register('dateOfBirth')}
                onChange={(e) => handleFieldChange('dateOfBirth', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender" className="text-sm font-medium text-gray-700">
                Gender
              </Label>
              <select
                id="gender"
                className="h-11 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:border-brand-primary focus:border-brand-primary"
                {...register('gender')}
                onChange={(e) => handleFieldChange('gender', e.target.value)}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="nationality" className="text-sm font-medium text-gray-700">
                Nationality
              </Label>
              <Input
                id="nationality"
                type="text"
                placeholder="e.g., American, British, Canadian"
                className="h-11"
                {...register('nationality')}
                onChange={(e) => handleFieldChange('nationality', e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end pt-6">
        <Button
          type="submit"
          className="bg-brand-primary hover:bg-brand-primary/90 px-8"
        >
          Continue to Contact Information
        </Button>
      </div>
    </form>
  )
}