'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { LoginForm } from './login-form'
import { RegisterForm } from './register-form'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  initialTab?: 'login' | 'register'
  onSuccess?: () => void
}

export function AuthModal({ isOpen, onClose, initialTab = 'login', onSuccess }: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab)

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.body.style.paddingRight = '0px' // Prevent layout shift
    } else {
      document.body.style.overflow = 'unset'
      document.body.style.paddingRight = '0px'
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset'
      document.body.style.paddingRight = '0px'
    }
  }, [isOpen])

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSuccess = () => {
    onSuccess?.()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal Container - Scrollable */}
      <div className="relative w-full max-w-md max-h-full overflow-hidden">
        <div className="max-h-[calc(100vh-2rem)] overflow-y-auto overscroll-contain">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 bg-white/90 hover:bg-white border border-gray-200 rounded-full h-8 w-8 p-0 shadow-sm"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </Button>

          {/* Content */}
          <div className="bg-gradient-to-br from-brand-primary/5 to-brand-secondary/5 p-6 rounded-lg shadow-xl border border-white/20">
            {activeTab === 'login' ? (
              <LoginForm
                onSuccess={handleSuccess}
                onSwitchToRegister={() => setActiveTab('register')}
              />
            ) : (
              <RegisterForm
                onSuccess={handleSuccess}
                onSwitchToLogin={() => setActiveTab('login')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Standalone auth pages
export function AuthTabs({ className }: { className?: string }) {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')

  return (
    <div className={cn('w-full max-w-md mx-auto px-4', className)}>
      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-lg border border-gray-200 mb-4 sm:mb-6">
        <div className="flex">
          <button
            onClick={() => setActiveTab('login')}
            className={cn(
              'flex-1 py-2 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-center rounded-l-lg transition-colors',
              activeTab === 'login'
                ? 'bg-brand-primary text-white'
                : 'text-gray-600 hover:text-brand-primary hover:bg-gray-50'
            )}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('register')}
            className={cn(
              'flex-1 py-2 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-medium text-center rounded-r-lg transition-colors border-l border-gray-200',
              activeTab === 'register'
                ? 'bg-brand-primary text-white'
                : 'text-gray-600 hover:text-brand-primary hover:bg-gray-50'
            )}
          >
            Create Account
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'login' ? (
        <LoginForm onSwitchToRegister={() => setActiveTab('register')} />
      ) : (
        <RegisterForm onSwitchToLogin={() => setActiveTab('login')} />
      )}
    </div>
  )
}