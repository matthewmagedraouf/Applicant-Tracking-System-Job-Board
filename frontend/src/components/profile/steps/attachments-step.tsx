'use client'

import { useState, useRef } from 'react'
import { Upload, FileText, X, Download, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { ProfileData } from '../profile-wizard'

interface AttachmentsStepProps {
  data: ProfileData
  updateData: (section: keyof ProfileData, data: any) => void
  onNext: () => void
  onPrevious: () => void
}

export function AttachmentsStep({ data, updateData, onNext, onPrevious }: AttachmentsStepProps) {
  const [attachments, setAttachments] = useState(data.attachments || {
    resume: null,
    coverLetter: null,
    portfolio: null,
    other: null
  })

  const resumeInputRef = useRef<HTMLInputElement>(null)
  const coverLetterInputRef = useRef<HTMLInputElement>(null)
  const portfolioInputRef = useRef<HTMLInputElement>(null)
  const otherInputRef = useRef<HTMLInputElement>(null)

  const updateAttachmentsData = (updatedAttachments: any) => {
    setAttachments(updatedAttachments)
    updateData('attachments', updatedAttachments)
  }

  const handleFileUpload = (type: keyof typeof attachments, files: FileList | null) => {
    if (!files) return

    const maxSize = 10 * 1024 * 1024 // 10MB
    const allowedTypes = {
      resume: ['.pdf', '.doc', '.docx'],
      coverLetter: ['.pdf', '.doc', '.docx'],
      portfolio: ['.pdf', '.jpg', '.jpeg', '.png', '.zip'],
      other: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.zip']
    }

    if (type === 'portfolio' || type === 'other') {
      // Multiple files
      const validFiles = Array.from(files).filter(file => {
        if (file.size > maxSize) {
          alert(`File "${file.name}" is too large. Maximum size is 10MB.`)
          return false
        }
        const fileExt = '.' + file.name.split('.').pop()?.toLowerCase()
        if (!allowedTypes[type].includes(fileExt)) {
          alert(`File "${file.name}" has an unsupported format.`)
          return false
        }
        return true
      })

      if (validFiles.length > 0) {
        updateAttachmentsData({
          ...attachments,
          [type]: validFiles
        })
      }
    } else {
      // Single file
      const file = files[0]
      if (file.size > maxSize) {
        alert('File is too large. Maximum size is 10MB.')
        return
      }

      const fileExt = '.' + file.name.split('.').pop()?.toLowerCase()
      if (!allowedTypes[type].includes(fileExt)) {
        alert('Unsupported file format.')
        return
      }

      updateAttachmentsData({
        ...attachments,
        [type]: file
      })
    }
  }

  const removeFile = (type: keyof typeof attachments, index?: number) => {
    if (type === 'portfolio' || type === 'other') {
      const files = attachments[type] as File[]
      if (files && index !== undefined) {
        const updatedFiles = files.filter((_, i) => i !== index)
        updateAttachmentsData({
          ...attachments,
          [type]: updatedFiles.length > 0 ? updatedFiles : null
        })
      }
    } else {
      updateAttachmentsData({
        ...attachments,
        [type]: null
      })
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const FileUploadArea = ({ 
    type, 
    title, 
    description, 
    accept, 
    multiple = false,
    inputRef 
  }: {
    type: keyof typeof attachments
    title: string
    description: string
    accept: string
    multiple?: boolean
    inputRef: React.RefObject<HTMLInputElement>
  }) => {
    const files = attachments[type]
    const hasFiles = files && (Array.isArray(files) ? files.length > 0 : true)

    return (
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-brand-primary transition-colors">
        <div className="text-center">
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
          <p className="text-sm text-gray-600 mb-4">{description}</p>
          
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={(e) => handleFileUpload(type, e.target.files)}
            className="hidden"
          />
          
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            className="mb-4"
          >
            <Upload className="h-4 w-4 mr-2" />
            Choose {multiple ? 'Files' : 'File'}
          </Button>

          {hasFiles && (
            <div className="mt-4 space-y-2">
              {Array.isArray(files) ? (
                files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium">{file.name}</span>
                      <span className="text-xs text-gray-500">({formatFileSize(file.size)})</span>
                    </div>
                    <button
                      onClick={() => removeFile(type, index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium">{(files as File).name}</span>
                    <span className="text-xs text-gray-500">({formatFileSize((files as File).size)})</span>
                  </div>
                  <button
                    onClick={() => removeFile(type)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Documents & Attachments</h3>
        <p className="text-sm text-gray-600">Upload your resume, cover letter, and portfolio files</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Resume */}
        <FileUploadArea
          type="resume"
          title="Resume / CV"
          description="Upload your most recent resume (PDF, DOC, DOCX)"
          accept=".pdf,.doc,.docx"
          inputRef={resumeInputRef}
        />

        {/* Cover Letter */}
        <FileUploadArea
          type="coverLetter"
          title="Cover Letter"
          description="Upload your cover letter (PDF, DOC, DOCX)"
          accept=".pdf,.doc,.docx"
          inputRef={coverLetterInputRef}
        />

        {/* Portfolio */}
        <FileUploadArea
          type="portfolio"
          title="Portfolio Files"
          description="Upload portfolio items (PDF, Images, ZIP)"
          accept=".pdf,.jpg,.jpeg,.png,.zip"
          multiple={true}
          inputRef={portfolioInputRef}
        />

        {/* Other Documents */}
        <FileUploadArea
          type="other"
          title="Other Documents"
          description="Additional documents (Certificates, References, etc.)"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.zip"
          multiple={true}
          inputRef={otherInputRef}
        />
      </div>

      {/* File Requirements */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-semibold text-yellow-900 mb-2">📋 File Requirements</h4>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Maximum file size: 10MB per file</li>
          <li>• Supported formats: PDF, DOC, DOCX, JPG, PNG, ZIP</li>
          <li>• Resume is highly recommended for better job matching</li>
          <li>• Portfolio files help showcase your work to employers</li>
          <li>• All files are securely stored and only shared with your consent</li>
        </ul>
      </div>

      {/* Progress Summary */}
      <div className="bg-brand-primary/5 border border-brand-primary/20 rounded-lg p-6">
        <h4 className="font-semibold text-brand-primary mb-4">🎉 Profile Completion Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="font-medium text-gray-900">Personal Info</div>
            <div className="text-brand-primary">✓ Complete</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-gray-900">Contact Info</div>
            <div className="text-brand-primary">✓ Complete</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-gray-900">Professional</div>
            <div className="text-brand-primary">✓ Complete</div>
          </div>
          <div className="text-center">
            <div className="font-medium text-gray-900">Documents</div>
            <div className="text-brand-secondary">
              {attachments.resume ? '✓ Resume Added' : '⚠ Resume Missing'}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onNext} className="bg-brand-primary hover:bg-brand-primary/90 px-8">
          Complete Profile Setup
        </Button>
      </div>
    </div>
  )
}