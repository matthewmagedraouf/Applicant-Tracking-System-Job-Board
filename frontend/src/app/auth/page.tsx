import { AuthLayout } from '@/components/layout'
import { AuthTabs } from '@/components/auth/auth-modal'

export default function AuthPage() {
  return (
    <AuthLayout>
      <AuthTabs />
    </AuthLayout>
  )
}