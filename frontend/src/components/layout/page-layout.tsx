'use client'

import { ReactNode } from 'react'
import { Header } from './header'
import { Footer } from './footer'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'

interface PageLayoutProps {
  children: ReactNode
  className?: string
  showHeader?: boolean
  showFooter?: boolean
  containerized?: boolean
}

export function PageLayout({ 
  children, 
  className,
  showHeader = true,
  showFooter = true,
  containerized = true
}: PageLayoutProps) {
  const { user, isAuthenticated } = useAuth()

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {showHeader && (
        <Header 
          isAuthenticated={isAuthenticated}
          user={user ? {
            name: user.full_name || `${user.first_name} ${user.last_name}`.trim() || user.email,
            email: user.email,
            avatar: user.profile_photo
          } : undefined}
        />
      )}
      
      <main className={cn(
        'flex-1 flex flex-col',
        containerized && 'container mx-auto px-4 sm:px-6 lg:px-8',
        className
      )}>
        {children}
      </main>
      
      {showFooter && <Footer />}
    </div>
  )
}

// Specialized layout for auth pages
export function AuthLayout({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className={cn(
      'min-h-screen flex items-center justify-center bg-gradient-to-br from-leanon-primary/5 to-leanon-secondary/5 px-4 sm:px-6 lg:px-8',
      className
    )}>
      <div className="w-full max-w-md space-y-8">
        {children}
      </div>
    </div>
  )
}

// Specialized layout for dashboard/app pages
export function DashboardLayout({ 
  children, 
  className,
  user 
}: { 
  children: ReactNode
  className?: string
  user?: {
    name: string
    email: string
    avatar?: string
  }
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        isAuthenticated={true}
        user={user}
      />
      
      <div className={cn(
        'flex flex-1',
        className
      )}>
        {/* Sidebar would go here if needed */}
        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}