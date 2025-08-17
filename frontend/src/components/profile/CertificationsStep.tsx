'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Trash2, Award, Calendar, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { apiClient, handleApiError } from '@/lib/api'

interface Certification {
  id?: number
  name: string
  issuing_organization: string
  issue_date: string
  expiry_date?: string
  does_not_expire: boolean
  credential_id?: string
  credential_url?: string
  description?: string
  skills_gained?: string
  status: 'Active' | 'Expired' | 'Pending'
}

interface CertificationsStepProps {
  data: Certification[]
  onDataChange: (data: Certification[]) => void
  onComplete: () => void
  onSkip: () => void
  saving: boolean
}

const CERTIFICATION_STATUS = ['Active', 'Expired', 'Pending']

export const CertificationsStep: React.FC<CertificationsStepProps> = ({
  data,
  onDataChange,
  onComplete,
  onSkip,
  saving
}) => {
  const [formData, setFormData] = useState<Certification[]>(data.length > 0 ? data : [getEmptyCertification()])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<number, Record<string, string>>>({})

  useEffect(() => {
    onDataChange(formData)
  }, [formData, onDataChange])

  function getEmptyCertification(): Certification {
    return {
      name: '',
      issuing_organization: '',
      issue_date: '',
      expiry_date: '',
      does_not_expire: false,
      credential_id: '',
      credential_url: '',
      description: '',
      skills_gained: '',
      status: 'Active'
    }
  }

  const handleChange = (index: number, field: keyof Certification, value: any) => {
    const newFormData = [...formData]
    newFormData[index] = { ...newFormData[index], [field]: value }
    
    // Handle non-expiring certification logic
    if (field === 'does_not_expire' && value) {
      newFormData[index].expiry_date = ''
    }
    
    setFormData(newFormData)
    
    // Clear errors
    if (errors[index]?.[field]) {
      const newErrors = { ...errors }
      delete newErrors[index][field]
      setErrors(newErrors)
    }
  }

  const addCertification = () => {
    setFormData([...formData, getEmptyCertification()])
  }

  const removeCertification = (index: number) => {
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

    formData.forEach((certification, index) => {
      const certificationErrors: Record<string, string> = {}

      if (!certification.name.trim()) {
        certificationErrors.name = 'Certification name is required'
      }
      if (!certification.issuing_organization.trim()) {
        certificationErrors.issuing_organization = 'Issuing organization is required'
      }
      if (!certification.issue_date) {
        certificationErrors.issue_date = 'Issue date is required'
      }
      if (!certification.does_not_expire && !certification.expiry_date) {
        certificationErrors.expiry_date = 'Expiry date is required for expiring certifications'
      }

      if (Object.keys(certificationErrors).length > 0) {
        newErrors[index] = certificationErrors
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
      // Save each certification
      for (const certification of formData) {
        if (certification.name.trim()) {
          await apiClient.createCertification(certification)
        }
      }
      onComplete()
    } catch (error) {
      console.error('Failed to save certifications:', error)
      handleApiError(error as any)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Certifications & Courses</h3>
        <p className="text-gray-600">Add your professional certifications and completed courses</p>
      </div>

      <div className="space-y-6">
        {formData.map((certification, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-medium text-gray-800 flex items-center">
                <Award className="h-4 w-4 mr-2" />
                Certification {index + 1}
              </h4>
              {formData.length > 1 && (
                <Button
                  type="button"
                  onClick={() => removeCertification(index)}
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
                <Label htmlFor={`name_${index}`}>Certification Name *</Label>
                <Input
                  id={`name_${index}`}
                  value={certification.name}
                  onChange={(e) => handleChange(index, 'name', e.target.value)}
                  placeholder="AWS Solutions Architect, PMP, etc."
                  className={cn(errors[index]?.name && 'border-red-500')}
                />
                {errors[index]?.name && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].name}</p>
                )}
              </div>

              <div>
                <Label htmlFor={`issuing_organization_${index}`}>Issuing Organization *</Label>
                <Input
                  id={`issuing_organization_${index}`}
                  value={certification.issuing_organization}
                  onChange={(e) => handleChange(index, 'issuing_organization', e.target.value)}
                  placeholder="Amazon Web Services, PMI, etc."
                  className={cn(errors[index]?.issuing_organization && 'border-red-500')}
                />
                {errors[index]?.issuing_organization && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].issuing_organization}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor={`issue_date_${index}`}>Issue Date *</Label>
                <Input
                  id={`issue_date_${index}`}
                  type="date"
                  value={certification.issue_date}
                  onChange={(e) => handleChange(index, 'issue_date', e.target.value)}
                  className={cn(errors[index]?.issue_date && 'border-red-500')}
                />
                {errors[index]?.issue_date && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].issue_date}</p>
                )}
              </div>

              <div>
                <Label htmlFor={`expiry_date_${index}`}>Expiry Date {!certification.does_not_expire && '*'}</Label>
                <Input
                  id={`expiry_date_${index}`}
                  type="date"
                  value={certification.expiry_date || ''}
                  onChange={(e) => handleChange(index, 'expiry_date', e.target.value)}
                  disabled={certification.does_not_expire}
                  className={cn(errors[index]?.expiry_date && 'border-red-500')}
                />
                {errors[index]?.expiry_date && (
                  <p className="text-sm text-red-600 mt-1">{errors[index].expiry_date}</p>
                )}
              </div>

              <div>
                <Label htmlFor={`status_${index}`}>Status</Label>
                <Select 
                  value={certification.status} 
                  onValueChange={(value) => handleChange(index, 'status', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {CERTIFICATION_STATUS.map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={`does_not_expire_${index}`}
                checked={certification.does_not_expire}
                onChange={(e) => handleChange(index, 'does_not_expire', e.target.checked)}
                className="h-4 w-4 text-blue-600 border-gray-300 rounded"
              />
              <Label htmlFor={`does_not_expire_${index}`} className="text-sm flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                This certification does not expire
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor={`credential_id_${index}`}>Credential ID</Label>
                <Input
                  id={`credential_id_${index}`}
                  value={certification.credential_id || ''}
                  onChange={(e) => handleChange(index, 'credential_id', e.target.value)}
                  placeholder="ABC123XYZ"
                />
              </div>

              <div>
                <Label htmlFor={`credential_url_${index}`} className="flex items-center">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Credential URL
                </Label>
                <Input
                  id={`credential_url_${index}`}
                  type="url"
                  value={certification.credential_url || ''}
                  onChange={(e) => handleChange(index, 'credential_url', e.target.value)}
                  placeholder="https://verify.certification.org/..."
                />
              </div>
            </div>

            <div>
              <Label htmlFor={`description_${index}`}>Description</Label>
              <Textarea
                id={`description_${index}`}
                value={certification.description || ''}
                onChange={(e) => handleChange(index, 'description', e.target.value)}
                placeholder="Describe what this certification covers..."
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor={`skills_gained_${index}`}>Skills Gained</Label>
              <Textarea
                id={`skills_gained_${index}`}
                value={certification.skills_gained || ''}
                onChange={(e) => handleChange(index, 'skills_gained', e.target.value)}
                placeholder="List the key skills and knowledge gained from this certification..."
                rows={2}
              />
            </div>
          </div>
        ))}

        <Button
          type="button"
          onClick={addCertification}
          variant="outline"
          className="w-full border-dashed border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Another Certification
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