'use client'

import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Building2, MapPin, Users, Calendar, Globe, Mail, Phone, ExternalLink } from 'lucide-react'
import { Company } from '@/lib/api'
import { cn } from '@/lib/utils'

interface CompanyInfoModalProps {
  isOpen: boolean
  onClose: () => void
  company: Company | null
  isAnonymous?: boolean
}

export const CompanyInfoModal: React.FC<CompanyInfoModalProps> = ({
  isOpen,
  onClose,
  company,
  isAnonymous = false
}) => {
  if (!company) return null

  const formatEmployeeCount = (count: number | undefined) => {
    if (!count) return 'Unknown'
    if (count < 50) return '1-50 employees'
    if (count < 200) return '50-200 employees'
    if (count < 1000) return '200-1,000 employees'
    if (count < 5000) return '1,000-5,000 employees'
    return '5,000+ employees'
  }

  const formatFoundedYear = (year: number | undefined) => {
    if (!year) return 'Unknown'
    const currentYear = new Date().getFullYear()
    const yearsInBusiness = currentYear - year
    return `Founded ${year} (${yearsInBusiness} years)`
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader className="space-y-4">
          <div className="flex items-start space-x-4">
            {/* Company Logo */}
            <div className="flex-shrink-0">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={`${company.name} logo`}
                  className="w-16 h-16 rounded-lg object-cover border border-gray-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-brand-primary/10 flex items-center justify-center">
                  <Building2 className="h-8 w-8 text-brand-primary" />
                </div>
              )}
            </div>

            {/* Company Name and Basic Info */}
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-xl font-bold text-gray-900 mb-2">
                {isAnonymous ? 'Confidential Company' : company.name}
              </DialogTitle>
              
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {company.industry && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    {company.industry}
                  </Badge>
                )}
                {company.company_size && (
                  <Badge variant="outline" className="text-gray-600">
                    <Users className="h-3 w-3 mr-1" />
                    {formatEmployeeCount(company.company_size)}
                  </Badge>
                )}
              </div>

              {company.location && (
                <div className="flex items-center text-gray-600 mb-2">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span className="text-sm">{company.location}</span>
                </div>
              )}
            </div>
          </div>

          {/* Company Description */}
          {company.description && (
            <DialogDescription className="text-left text-gray-700 leading-relaxed">
              {company.description}
            </DialogDescription>
          )}
        </DialogHeader>

        {/* Company Details */}
        <div className="space-y-6 mt-6">
          {/* Quick Facts */}
          <div className="grid grid-cols-2 gap-4">
            {company.founded_year && (
              <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                <Calendar className="h-4 w-4 text-gray-500" />
                <div>
                  <div className="text-xs text-gray-500 font-medium">Founded</div>
                  <div className="text-sm text-gray-900">{formatFoundedYear(company.founded_year)}</div>
                </div>
              </div>
            )}

            {company.company_type && (
              <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                <Building2 className="h-4 w-4 text-gray-500" />
                <div>
                  <div className="text-xs text-gray-500 font-medium">Company Type</div>
                  <div className="text-sm text-gray-900">{company.company_type}</div>
                </div>
              </div>
            )}
          </div>

          {/* Contact Information */}
          {!isAnonymous && (company.website || company.email || company.phone) && (
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Contact Information</h4>
              <div className="space-y-2">
                {company.website && (
                  <div className="flex items-center space-x-2">
                    <Globe className="h-4 w-4 text-gray-500" />
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-brand-primary hover:text-brand-primary/80 flex items-center"
                    >
                      {company.website}
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                )}

                {company.email && (
                  <div className="flex items-center space-x-2">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <a
                      href={`mailto:${company.email}`}
                      className="text-sm text-brand-primary hover:text-brand-primary/80"
                    >
                      {company.email}
                    </a>
                  </div>
                )}

                {company.phone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <a
                      href={`tel:${company.phone}`}
                      className="text-sm text-brand-primary hover:text-brand-primary/80"
                    >
                      {company.phone}
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Company Culture/Benefits */}
          {company.benefits && company.benefits.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Benefits & Perks</h4>
              <div className="flex flex-wrap gap-2">
                {company.benefits.map((benefit, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {benefit}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Additional Information */}
          {isAnonymous && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 bg-amber-400 rounded-full mt-2 flex-shrink-0" />
                <div>
                  <h5 className="font-medium text-amber-800 mb-1">Confidential Opportunity</h5>
                  <p className="text-sm text-amber-700">
                    Company details will be revealed during the interview process. 
                    This is a legitimate opportunity from a verified employer.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-2 mt-6 pt-4 border-t border-gray-200">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
          {!isAnonymous && company.website && (
            <Button asChild>
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center"
              >
                Visit Website
                <ExternalLink className="h-4 w-4 ml-2" />
              </a>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}