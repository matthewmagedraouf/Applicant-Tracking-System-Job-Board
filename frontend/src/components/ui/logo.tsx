'use client'

import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'full' | 'compact'
  href?: string
  priority?: boolean
}

const sizeClasses = {
  sm: 'h-8',
  md: 'h-10', 
  lg: 'h-12',
  xl: 'h-16'
}

export function Logo({ 
  className, 
  size = 'md', 
  variant = 'full',
  href = '/',
  priority = false 
}: LogoProps) {
  const logoClasses = cn(
    'transition-transform duration-200 hover:scale-105',
    sizeClasses[size],
    className
  )

  const LogoImage = (
    <div className={logoClasses}>
      <Image
        src="/Lean_slogan.webp"
        alt="LeanOn Hub - Smart HR & Talent Solutions"
        width={variant === 'full' ? 160 : 120}
        height={variant === 'full' ? 60 : 40}
        className="h-full w-auto object-contain"
        priority={priority}
      />
    </div>
  )

  if (href) {
    return (
      <Link 
        href={href} 
        className="inline-block focus:outline-none focus-visible:ring-2 focus-visible:border-brand-primary focus-visible:ring-offset-2 rounded-sm"
        aria-label="Go to LeanOn Hub homepage"
      >
        {LogoImage}
      </Link>
    )
  }

  return LogoImage
}

// Animated loading version
export function LogoLoader({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center justify-center', className)}>
      <div className="animate-pulse-slow">
        <Logo size="lg" href={null} priority />
      </div>
      <div className="ml-4 animate-bounce-subtle">
        <div className="h-2 w-2 bg-brand-secondary rounded-full"></div>
      </div>
    </div>
  )
}

// Compact version for mobile
export function LogoMobile({ className }: { className?: string }) {
  return (
    <Logo 
      size="sm" 
      variant="compact" 
      className={className}
      priority
    />
  )
}