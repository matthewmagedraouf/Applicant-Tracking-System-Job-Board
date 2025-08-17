'use client'

import { Logo } from '@/components/ui/logo'
import { Facebook, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FooterProps {
  className?: string
}

export function Footer({ className }: FooterProps) {
  // Use static year to prevent hydration mismatch
  const currentYear = 2025

  return (
    <footer className={cn(
      'bg-brand-primary text-white mt-auto',
      className
    )}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-12">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="filter brightness-0 invert">
              <Logo size="md" href="/" priority />
            </div>
            <p className="text-white/90 text-sm leading-relaxed">
              Smart HR & Talent Solutions for modern businesses. Connect with top talent and find your dream job.
            </p>
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="text-white/80 hover:text-semantic-info transition-colors duration-200"
                aria-label="Follow us on Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="text-white/80 hover:text-semantic-info transition-colors duration-200"
                aria-label="Follow us on Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="text-white/80 hover:text-semantic-info transition-colors duration-200"
                aria-label="Connect on LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/jobs" className="text-white/80 hover:text-white transition-colors duration-200">
                  Find Jobs
                </a>
              </li>
              <li>
                <a href="/companies" className="text-white/80 hover:text-white transition-colors duration-200">
                  For Employers
                </a>
              </li>
              <li>
                <a href="/resources" className="text-white/80 hover:text-semantic-warning transition-colors duration-200">
                  Career Resources
                </a>
              </li>
              <li>
                <a href="/about" className="text-white/80 hover:text-leanon-accent-cyan transition-colors duration-200">
                  About Us
                </a>
              </li>
              <li>
                <a href="/contact" className="text-white/80 hover:text-semantic-warning transition-colors duration-200">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Services</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/services/recruitment" className="text-white/80 hover:text-brand-secondary transition-colors duration-200">
                  Talent Acquisition
                </a>
              </li>
              <li>
                <a href="/services/hr-consulting" className="text-white/80 hover:text-brand-secondary transition-colors duration-200">
                  HR Consulting
                </a>
              </li>
              <li>
                <a href="/services/background-check" className="text-white/80 hover:text-brand-secondary transition-colors duration-200">
                  Background Screening
                </a>
              </li>
              <li>
                <a href="/services/training" className="text-white/80 hover:text-brand-secondary transition-colors duration-200">
                  Training & Development
                </a>
              </li>
              <li>
                <a href="/services/payroll" className="text-white/80 hover:text-brand-secondary transition-colors duration-200">
                  Payroll Management
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Get in Touch</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-brand-secondary flex-shrink-0" />
                <span className="text-white/80">
                  123 Business Ave, Suite 100<br />
                  City, State 12345
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-brand-secondary flex-shrink-0" />
                <a href="tel:+1234567890" className="text-white/80 hover:text-brand-secondary transition-colors duration-200">
                  +1 (234) 567-8900
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-brand-secondary flex-shrink-0" />
                <a href="mailto:contact@leanonhub.com" className="text-white/80 hover:text-brand-secondary transition-colors duration-200">
                  contact@leanonhub.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/20 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-white/90">
              © {currentYear} LeanOn Hub. All rights reserved.
            </div>
            <div className="flex flex-wrap justify-center md:justify-end space-x-6 text-sm">
              <a href="/privacy" className="text-white/80 hover:text-leanon-accent-cyan transition-colors duration-200">
                Privacy Policy
              </a>
              <a href="/terms" className="text-white/80 hover:text-leanon-accent-cyan transition-colors duration-200">
                Terms of Service
              </a>
              <a href="/cookies" className="text-white/80 hover:text-leanon-accent-cyan transition-colors duration-200">
                Cookie Policy
              </a>
              <a href="/accessibility" className="text-white/80 hover:text-leanon-accent-cyan transition-colors duration-200">
                Accessibility
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}