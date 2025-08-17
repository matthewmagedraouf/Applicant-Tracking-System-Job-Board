'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, ArrowRight, FileText, Upload, AlertCircle } from 'lucide-react'
import { Job, JobQuestion, apiClient, handleApiError } from '@/lib/api'
import { cn } from '@/lib/utils'

interface ApplicationStageThreeProps {
  job: Job
  onComplete: (data: Record<string, unknown>) => void
  onPrevious: () => void
  submitting: boolean
}

interface JobQuestionAnswer {
  question_id: number
  answer_text: string
  answer_file?: File
}

export const ApplicationStageThree: React.FC<ApplicationStageThreeProps> = ({
  job,
  onComplete,
  onPrevious,
  submitting
}) => {
  const [questions, setQuestions] = useState<JobQuestion[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [files, setFiles] = useState<Record<number, File>>({})
  const [errors, setErrors] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [additionalDocuments, setAdditionalDocuments] = useState<File[]>([])

  useEffect(() => {
    fetchJobQuestions()
  }, [fetchJobQuestions])

  const fetchJobQuestions = useCallback(async () => {
    try {
      setLoading(true)
      const jobQuestions = await apiClient.getJobQuestions(job.id)
      setQuestions(jobQuestions)
    } catch (error) {
      console.error('Failed to fetch job questions:', error)
      handleApiError(error as Error)
    } finally {
      setLoading(false)
    }
  }, [job.id])

  const handleAnswerChange = (questionId: number, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }))
    
    // Clear error when user provides an answer
    if (errors[questionId]) {
      setErrors(prev => ({ ...prev, [questionId]: '' }))
    }
  }

  const handleFileChange = (questionId: number, file: File | null) => {
    if (file) {
      setFiles(prev => ({ ...prev, [questionId]: file }))
    } else {
      setFiles(prev => {
        const newFiles = { ...prev }
        delete newFiles[questionId]
        return newFiles
      })
    }

    // Clear error when user provides a file
    if (errors[questionId]) {
      setErrors(prev => ({ ...prev, [questionId]: '' }))
    }
  }

  const handleAdditionalDocumentChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    setAdditionalDocuments(prev => [...prev, ...files])
  }

  const removeAdditionalDocument = (index: number) => {
    setAdditionalDocuments(prev => prev.filter((_, i) => i !== index))
  }

  const validateAnswers = () => {
    const newErrors: Record<number, string> = {}
    
    questions.forEach(question => {
      if (question.is_required) {
        const hasTextAnswer = answers[question.id] && answers[question.id].trim() !== ''
        const hasFileAnswer = files[question.id]
        
        if (!hasTextAnswer && !hasFileAnswer) {
          newErrors[question.id] = 'This question is required'
        }
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (!validateAnswers()) {
      return
    }

    const jobQuestionAnswers: JobQuestionAnswer[] = questions.map(question => ({
      question_id: question.id,
      answer_text: answers[question.id] || '',
      answer_file: files[question.id]
    }))

    onComplete({
      stage: 3,
      job_question_answers: jobQuestionAnswers,
      additional_documents: additionalDocuments
    })
  }

  const renderQuestion = (question: JobQuestion, index: number) => {
    const textAnswer = answers[question.id] || ''
    const fileAnswer = files[question.id]
    const hasError = !!errors[question.id]

    return (
      <Card key={question.id} className="p-6">
        <div className="flex items-start space-x-3 mb-4">
          <div className="w-8 h-8 bg-brand-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-sm font-medium text-brand-primary">{index + 1}</span>
          </div>
          
          <div className="flex-1">
            <Label className="text-base font-medium text-gray-900 leading-relaxed">
              {question.question_text}
              {question.is_required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            
            {question.description && (
              <p className="text-sm text-gray-600 mt-1 mb-3">{question.description}</p>
            )}

            {/* Text/Textarea Input */}
            {(question.question_type === 'text' || question.question_type === 'textarea') && (
              <div className="mt-3">
                {question.question_type === 'text' ? (
                  <Input
                    value={textAnswer}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    placeholder="Your answer..."
                    className={cn(hasError && 'border-red-500 focus:border-red-500')}
                  />
                ) : (
                  <Textarea
                    value={textAnswer}
                    onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                    placeholder="Please provide a detailed answer..."
                    rows={4}
                    className={cn(hasError && 'border-red-500 focus:border-red-500')}
                  />
                )}
              </div>
            )}

            {/* Multiple Choice */}
            {question.question_type === 'multiple_choice' && question.choices && (
              <div className="mt-3">
                <Select 
                  value={textAnswer} 
                  onValueChange={(value) => handleAnswerChange(question.id, value)}
                >
                  <SelectTrigger className={cn(hasError && 'border-red-500 focus:border-red-500')}>
                    <SelectValue placeholder="Please select an option" />
                  </SelectTrigger>
                  <SelectContent>
                    {question.choices.map((choice, choiceIndex) => (
                      <SelectItem key={choiceIndex} value={choice}>
                        {choice}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Yes/No */}
            {question.question_type === 'yes_no' && (
              <div className="mt-3">
                <Select 
                  value={textAnswer} 
                  onValueChange={(value) => handleAnswerChange(question.id, value)}
                >
                  <SelectTrigger className={cn(hasError && 'border-red-500 focus:border-red-500')}>
                    <SelectValue placeholder="Please select Yes or No" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Number Input */}
            {question.question_type === 'number' && (
              <div className="mt-3">
                <Input
                  type="number"
                  value={textAnswer}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder="Enter a number..."
                  className={cn(hasError && 'border-red-500 focus:border-red-500')}
                />
              </div>
            )}

            {/* File Upload */}
            {question.allows_file_upload && (
              <div className="mt-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                  Attach a file (optional)
                </Label>
                
                {fileAnswer ? (
                  <div className="flex items-center justify-between p-2 bg-white border border-gray-200 rounded">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{fileAnswer.name}</span>
                      <span className="text-xs text-gray-500">
                        ({(fileAnswer.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFileChange(question.id, null)}
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Input
                      type="file"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) handleFileChange(question.id, file)
                      }}
                      accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
                      className="hidden"
                      id={`file-${question.id}`}
                    />
                    <Label 
                      htmlFor={`file-${question.id}`}
                      className="cursor-pointer flex items-center space-x-2 bg-white border border-gray-300 rounded px-3 py-2 text-sm hover:bg-gray-50"
                    >
                      <Upload className="h-4 w-4" />
                      <span>Choose File</span>
                    </Label>
                    <span className="text-xs text-gray-500">
                      PDF, DOC, TXT, or Image files (max 10MB)
                    </span>
                  </div>
                )}
              </div>
            )}

            {hasError && (
              <div className="flex items-center space-x-2 mt-2">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <p className="text-sm text-red-600">{errors[question.id]}</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    )
  }

  if (loading) {
    return (
      <Card className="p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary"></div>
          <span className="ml-3 text-gray-600">Loading questions...</span>
        </div>
      </Card>
    )
  }

  const answeredQuestions = questions.filter(q => 
    answers[q.id] || files[q.id]
  ).length
  const totalQuestions = questions.length
  const progressPercentage = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center">
            <FileText className="h-6 w-6 text-brand-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Job-Specific Questions</h2>
            <p className="text-gray-600">Answer questions specific to this {job.title} position</p>
          </div>
        </div>

        {/* Progress */}
        {totalQuestions > 0 && (
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Progress</span>
              <span className="text-sm text-gray-600">{answeredQuestions} of {totalQuestions} questions</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-brand-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Questions */}
      {totalQuestions > 0 ? (
        <div className="space-y-4">
          {questions.map((question, index) => renderQuestion(question, index))}
        </div>
      ) : (
        <Card className="p-8 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Additional Questions</h3>
          <p className="text-gray-600">
            The employer hasn&apos;t added any specific questions for this position. 
            You can proceed directly to submit your application.
          </p>
        </Card>
      )}

      {/* Additional Documents */}
      <Card className="p-6">
        <h3 className="font-medium text-gray-900 mb-4">Additional Documents (Optional)</h3>
        <p className="text-sm text-gray-600 mb-4">
          Upload any additional documents you&apos;d like to include with your application.
        </p>
        
        <div className="space-y-3">
          {additionalDocuments.map((doc, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded">
              <div className="flex items-center space-x-2">
                <FileText className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700">{doc.name}</span>
                <span className="text-xs text-gray-500">
                  ({(doc.size / 1024 / 1024).toFixed(2)} MB)
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeAdditionalDocument(index)}
              >
                Remove
              </Button>
            </div>
          ))}
          
          <div className="flex items-center space-x-2">
            <Input
              type="file"
              onChange={handleAdditionalDocumentChange}
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
              className="hidden"
              id="additional-docs"
              multiple
            />
            <Label 
              htmlFor="additional-docs"
              className="cursor-pointer flex items-center space-x-2 bg-white border border-gray-300 rounded px-4 py-2 text-sm hover:bg-gray-50"
            >
              <Upload className="h-4 w-4" />
              <span>Add Documents</span>
            </Label>
            <span className="text-xs text-gray-500">
              Portfolio, certificates, or other relevant files
            </span>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <Button
          onClick={onPrevious}
          variant="outline"
          disabled={submitting}
          className="flex items-center"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous Step
        </Button>

        <div className="text-sm text-gray-600">
          {totalQuestions > 0 && answeredQuestions < totalQuestions && (
            <span className="text-amber-600">
              {totalQuestions - answeredQuestions} questions remaining
            </span>
          )}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={submitting}
          className="bg-green-600 hover:bg-green-700 flex items-center"
        >
          {submitting ? 'Submitting Application...' : 'Submit Application'}
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}