'use client'

import { useState } from 'react'
import { Plus, Trash2, Award, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ProfileData } from '../profile-wizard'

interface CertificationsStepProps {
  data: ProfileData
  updateData: (section: keyof ProfileData, data: any) => void
  onNext: () => void
  onPrevious: () => void
}

export function CertificationsStep({ data, updateData, onNext, onPrevious }: CertificationsStepProps) {
  const [certifications, setCertifications] = useState(data.certifications || [])

  const addCertification = () => {
    const newCertification = {
      id: Date.now().toString(),
      name: '',
      issuer: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
      credentialUrl: ''
    }
    const updatedCertifications = [...certifications, newCertification]
    setCertifications(updatedCertifications)
    updateData('certifications', updatedCertifications)
  }

  const removeCertification = (id: string) => {
    const updatedCertifications = certifications.filter(cert => cert.id !== id)
    setCertifications(updatedCertifications)
    updateData('certifications', updatedCertifications)
  }

  const updateCertification = (id: string, field: string, value: string) => {
    const updatedCertifications = certifications.map(cert =>
      cert.id === id ? { ...cert, [field]: value } : cert
    )
    setCertifications(updatedCertifications)
    updateData('certifications', updatedCertifications)
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Certifications & Licenses</h3>
          <p className="text-sm text-gray-600">Add your professional certifications and licenses</p>
        </div>
        <Button onClick={addCertification} className="flex items-center">
          <Plus className="h-4 w-4 mr-2" />
          Add Certification
        </Button>
      </div>

      {certifications.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No certifications added</h3>
          <p className="text-gray-600 mb-4">Showcase your professional credentials</p>
          <Button onClick={addCertification}>Add Certification</Button>
        </div>
      ) : (
        <div className="space-y-6">
          {certifications.map((cert, index) => (
            <div key={cert.id} className="border border-gray-200 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <h4 className="font-medium text-gray-900">Certification #{index + 1}</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCertification(cert.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Certification Name *</Label>
                  <Input
                    value={cert.name}
                    onChange={(e) => updateCertification(cert.id, 'name', e.target.value)}
                    placeholder="e.g., AWS Certified Solutions Architect"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Issuing Organization *</Label>
                  <Input
                    value={cert.issuer}
                    onChange={(e) => updateCertification(cert.id, 'issuer', e.target.value)}
                    placeholder="e.g., Amazon Web Services"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Issue Date *</Label>
                  <Input
                    type="date"
                    value={cert.issueDate}
                    onChange={(e) => updateCertification(cert.id, 'issueDate', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Expiry Date (Optional)</Label>
                  <Input
                    type="date"
                    value={cert.expiryDate || ''}
                    onChange={(e) => updateCertification(cert.id, 'expiryDate', e.target.value)}
                  />
                  <p className="text-xs text-gray-500">Leave blank if certification doesn't expire</p>
                </div>
                <div className="space-y-2">
                  <Label>Credential ID (Optional)</Label>
                  <Input
                    value={cert.credentialId || ''}
                    onChange={(e) => updateCertification(cert.id, 'credentialId', e.target.value)}
                    placeholder="Certificate ID or License Number"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Credential URL (Optional)</Label>
                  <div className="relative">
                    <Input
                      type="url"
                      value={cert.credentialUrl || ''}
                      onChange={(e) => updateCertification(cert.id, 'credentialUrl', e.target.value)}
                      placeholder="https://www.credly.com/badges/..."
                      className="pr-10"
                    />
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-brand-primary"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Popular Certifications */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-3">🏆 Popular Certifications by Field</h4>
        <div className="space-y-3 text-sm">
          <div>
            <span className="font-medium text-blue-800">Technology: </span>
            <span className="text-blue-700">
              AWS Certified, Microsoft Azure, Google Cloud, Cisco CCNA, PMP, CompTIA Security+
            </span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Digital Marketing: </span>
            <span className="text-blue-700">
              Google Analytics, Google Ads, Facebook Blueprint, HubSpot, Salesforce
            </span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Finance: </span>
            <span className="text-blue-700">
              CPA, CFA, FRM, CISA, Six Sigma, Lean Management
            </span>
          </div>
          <div>
            <span className="font-medium text-blue-800">Healthcare: </span>
            <span className="text-blue-700">
              RN License, Medical Licenses, CPR Certification, HIPAA Training
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onNext} className="bg-brand-primary hover:bg-brand-primary/90">
          Continue to Documents
        </Button>
      </div>
    </div>
  )
}