'use client'

import { PageLayout } from '@/components/layout'
import { RegisterForm } from '@/components/auth/register-form'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter()
  return (
    <PageLayout containerized={false}>
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-black">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-black">
            Or{' '}
            <Link
              href="/login"
              className="font-medium text-brand-primary hover:text-brand-primary/80"
            >
              sign in to existing account
            </Link>
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow-professional sm:rounded-lg sm:px-10">
            <RegisterForm 
              onSuccess={() => {
                // Redirect to dashboard or home
                router.push('/')
              }}
            />
          </div>
        </div>
      </div>
    </PageLayout>
  )
}