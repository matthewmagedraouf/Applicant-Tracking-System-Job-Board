'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CheckCircle, ArrowLeft, ArrowRight, HelpCircle } from 'lucide-react'
import { Job } from '@/lib/api'
import { cn } from '@/lib/utils'

interface ApplicationStageTwoProps {
  job: Job
  onComplete: (data: Record<string, unknown>) => void
  onPrevious: () => void
  submitting: boolean
}

interface ScreeningAnswer {
  question_id: string
  question_text: string
  answer: string
  answer_type: 'text' | 'select' | 'number' | 'boolean'
}

export const ApplicationStageTwo: React.FC<ApplicationStageTwoProps> = ({
  job,
  onComplete,
  onPrevious,
  submitting
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Standard screening questions that apply to all jobs
  const screeningQuestions = [
    {
      id: 'relocate_willingness',
      text: `Would you be willing to relocate to ${job.location_display || 'the job location'} if the new job required this?`,
      type: 'select' as const,
      options: [
        { value: 'yes', label: 'Yes, I am willing to relocate' },
        { value: 'no', label: 'No, I prefer to work remotely or locally' },
        { value: 'depends', label: 'It depends on the circumstances' }
      ],
      required: true
    },
    {
      id: 'work_authorization',
      text: `Are you authorized to work in ${job.company.location || 'this country'}?`,
      type: 'select' as const,
      options: [
        { value: 'yes_citizen', label: 'Yes, I am a citizen' },
        { value: 'yes_permanent', label: 'Yes, I have permanent residency' },
        { value: 'yes_visa', label: 'Yes, I have a valid work visa' },
        { value: 'no', label: 'No, I would need work authorization' }
      ],
      required: true
    },
    {
      id: 'visa_sponsorship',
      text: 'Will you now or in the future require visa sponsorship for employment?',
      type: 'select' as const,
      options: [
        { value: 'no', label: 'No, I do not require sponsorship' },
        { value: 'yes_now', label: 'Yes, I require sponsorship now' },
        { value: 'yes_future', label: 'Yes, I will require sponsorship in the future' }
      ],
      required: true
    },
    {
      id: 'notice_period',
      text: 'What is your current notice period or availability to start?',
      type: 'select' as const,
      options: [
        { value: 'immediate', label: 'Available immediately' },
        { value: '2_weeks', label: '2 weeks notice' },
        { value: '1_month', label: '1 month notice' },
        { value: '2_months', label: '2 months notice' },
        { value: '3_months', label: '3 months notice' },
        { value: 'other', label: 'Other (please specify)' }
      ],
      required: true
    },
    {
      id: 'salary_expectation',
      text: 'What is your salary expectation for this role?',
      type: 'text' as const,
      placeholder: 'e.g., $70,000 - $80,000 annually',
      required: false
    },
    {
      id: 'remote_work_preference',
      text: 'What is your preference for remote work?',
      type: 'select' as const,
      options: [
        { value: 'office_only', label: 'I prefer working in the office' },
        { value: 'remote_only', label: 'I prefer working remotely' },
        { value: 'hybrid', label: 'I prefer a hybrid arrangement' },
        { value: 'flexible', label: 'I am flexible with any arrangement' }
      ],
      required: true
    }
  ]

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }))
    
    // Clear error when user provides an answer
    if (errors[questionId]) {
      setErrors(prev => ({ ...prev, [questionId]: '' }))
    }
  }

  const validateAnswers = () => {
    const newErrors: Record<string, string> = {}
    
    screeningQuestions.forEach(question => {
      if (question.required && (!answers[question.id] || answers[question.id].trim() === '')) {
        newErrors[question.id] = 'This question is required'
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (!validateAnswers()) {
      return
    }

    const screeningAnswers: ScreeningAnswer[] = screeningQuestions.map(question => ({
      question_id: question.id,
      question_text: question.text,
      answer: answers[question.id] || '',
      answer_type: question.type
    }))

    onComplete({
      stage: 2,
      screening_answers: screeningAnswers
    })
  }

  const renderQuestion = (question: typeof screeningQuestions[0], index: number) => {
    const value = answers[question.id] || ''
    const hasError = !!errors[question.id]

    return (
      <Card key={question.id} className="p-6">
        <div className="flex items-start space-x-3 mb-4">
          <div className="w-8 h-8 bg-brand-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-sm font-medium text-brand-primary">{index + 1}</span>
          </div>
          
          <div className="flex-1">
            <Label className="text-base font-medium text-gray-900 leading-relaxed">
              {question.text}
              {question.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            
            {question.type === 'text' && (
              <div className="mt-3">
                <Input
                  value={value}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  placeholder={question.placeholder || 'Your answer...'}
                  className={cn(hasError && 'border-red-500 focus:border-red-500')}
                />
              </div>
            )}

            {question.type === 'select' && (
              <div className="mt-3">
                <Select value={value} onValueChange={(value) => handleAnswerChange(question.id, value)}>
                  <SelectTrigger className={cn(hasError && 'border-red-500 focus:border-red-500')}>
                    <SelectValue placeholder="Please select an option" />
                  </SelectTrigger>
                  <SelectContent>
                    {question.options?.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Show additional text input for "Other" option */}
            {question.id === 'notice_period' && value === 'other' && (
              <div className="mt-3">
                <Input
                  value={answers[`${question.id}_other`] || ''}
                  onChange={(e) => handleAnswerChange(`${question.id}_other`, e.target.value)}
                  placeholder="Please specify your notice period..."
                />
              </div>
            )}

            {hasError && (
              <p className="text-sm text-red-600 mt-2">{errors[question.id]}</p>
            )}
          </div>
        </div>
      </Card>
    )
  }

  const answeredQuestions = screeningQuestions.filter(q => answers[q.id]).length
  const totalQuestions = screeningQuestions.length
  const progressPercentage = (answeredQuestions / totalQuestions) * 100

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center">
            <HelpCircle className="h-6 w-6 text-brand-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Screening Questions</h2>
            <p className="text-gray-600">Please answer these general questions about your availability and preferences</p>
          </div>
        </div>

        {/* Progress */}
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
      </Card>

      {/* Questions */}
      <div className="space-y-4">
        {screeningQuestions.map((question, index) => renderQuestion(question, index))}
      </div>

      {/* Information Box */}
      <Card className="p-6 bg-blue-50 border-blue-200">
        <div className="flex items-start space-x-3">
          <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h3 className="font-medium text-blue-900 mb-2">Why We Ask These Questions</h3>
            <p className="text-sm text-blue-800 leading-relaxed">
              These standard screening questions help us understand your availability, work authorization status, 
              and basic preferences. Your answers help us ensure this role is a good mutual fit before proceeding 
              to the job-specific questions.
            </p>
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
          {answeredQuestions < totalQuestions && (
            <span className="text-amber-600">
              {totalQuestions - answeredQuestions} questions remaining
            </span>
          )}
        </div>

        <Button
          onClick={handleSubmit}
          disabled={submitting || answeredQuestions === 0}
          className="bg-brand-primary hover:bg-brand-primary/90 flex items-center"
        >
          {submitting ? 'Saving...' : 'Continue to Job Questions'}
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}