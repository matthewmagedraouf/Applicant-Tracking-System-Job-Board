'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { PageLayout } from '@/components/layout'
import { LoadingSpinner } from '@/components/ui/loading-spinner'

export default function ProfilePage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        // Redirect to login if not authenticated
        router.push('/login')
      } else {
        // Redirect to profile completion page
        router.push('/profile/complete')
      }
    }
  }, [user, isLoading, router])

  // Show loading while redirecting
  return (
    <PageLayout>
      <div className="min-h-[400px] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading profile..." />
      </div>
    </PageLayout>
  )
}