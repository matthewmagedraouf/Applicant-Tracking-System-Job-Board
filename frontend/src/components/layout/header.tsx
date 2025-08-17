'use client'

import { useState } from 'react'
import { Menu, X, User, LogOut, Settings } from 'lucide-react'
import { Logo, LogoMobile } from '@/components/ui/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

interface HeaderProps {
  className?: string
  isAuthenticated?: boolean
  user?: {
    name: string
    email: string
    avatar?: string
  }
}

export function Header({ className, isAuthenticated = false, user }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const { user: authUser, logout } = useAuth()
  
  // Use auth context user if available, fallback to prop user
  const currentUser = authUser || user

  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen)
  const toggleProfileMenu = () => setIsProfileMenuOpen(!isProfileMenuOpen)

  const handleLogout = async () => {
    setIsProfileMenuOpen(false)
    await logout()
  }


  return (
    <header className={cn(
      'sticky top-0 z-50 w-full border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80',
      className
    )}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <div className="hidden sm:block">
              <Logo size="md" priority />
            </div>
            <div className="sm:hidden">
              <LogoMobile />
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <a 
              href="/jobs" 
              className="text-black hover:text-brand-primary transition-colors duration-200 font-medium"
            >
              Find Jobs
            </a>
            <a 
              href="/companies" 
              className="text-black hover:text-brand-secondary transition-colors duration-200 font-medium"
            >
              Companies
            </a>
            <a 
              href="/resources" 
              className="text-black hover:text-semantic-info transition-colors duration-200 font-medium"
            >
              Resources
            </a>
          </nav>

          {/* Right side actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated && currentUser ? (
              <>
                {/* Profile Menu */}
                <div className="relative">
                  <Button
                    variant="ghost"
                    onClick={toggleProfileMenu}
                    className="flex items-center space-x-3 hover:bg-gray-100 p-2"
                  >
                    {/* Profile Photo */}
                    <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-gray-200 flex items-center justify-center bg-gray-100">
                      {currentUser.profile_photo ? (
                        <img
                          src={currentUser.profile_photo}
                          alt={`${currentUser.first_name} ${currentUser.last_name}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-gray-600 text-sm font-medium">
                          {currentUser.first_name?.charAt(0).toUpperCase() || currentUser.email?.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    
                    {/* Full Name */}
                    <div className="hidden sm:block text-left">
                      <div className="text-black font-medium text-sm">
                        {currentUser.first_name && currentUser.last_name 
                          ? `${currentUser.first_name} ${currentUser.last_name}`
                          : currentUser.full_name || currentUser.email
                        }
                      </div>
                    </div>
                  </Button>

                  {/* Profile Dropdown */}
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border border-gray-200">
                      <a
                        href="/profile"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <User className="h-4 w-4 mr-3" />
                        My Profile
                      </a>
                      <a
                        href="/settings"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Settings className="h-4 w-4 mr-3" />
                        Settings
                      </a>
                      <hr className="my-1" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4 mr-3" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                {/* Auth buttons for non-authenticated users */}
                <Link href="/login">
                  <Button variant="ghost" className="hidden sm:inline-flex">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button className="bg-brand-primary hover:bg-brand-primary/90 text-white shadow-brand">
                    Get Started
                  </Button>
                </Link>
              </>
            )}

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMobileMenu}
              className="md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-4">
              <a 
                href="/jobs" 
                className="text-black hover:text-brand-primary transition-colors duration-200 font-medium"
              >
                Find Jobs
              </a>
              <a 
                href="/companies" 
                className="text-black hover:text-brand-secondary transition-colors duration-200 font-medium"
              >
                Companies
              </a>
              <a 
                href="/resources" 
                className="text-black hover:text-semantic-info transition-colors duration-200 font-medium"
              >
                Resources
              </a>
              
              {!isAuthenticated && (
                <>
                  <hr className="border-gray-200" />
                  <Link href="/login">
                    <Button variant="ghost" className="justify-start">
                      Sign In
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button className="bg-brand-primary hover:bg-brand-primary/90 text-white shadow-brand">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>

    </header>
  )
}