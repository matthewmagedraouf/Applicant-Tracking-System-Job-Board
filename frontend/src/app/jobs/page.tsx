'use client'

import React, { useState, useEffect } from 'react'
import { PageLayout } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CompanyInfoModal } from '@/components/jobs/CompanyInfoModal'
import { PageLoadingSpinner } from '@/components/ui/loading-spinner'
import { JobCardSkeleton } from '@/components/ui/skeleton'
import { ErrorDisplay } from '@/components/ui/error-boundary'
import { apiClient, Job, JobSearchParams, JobFilters, Company, handleApiError } from '@/lib/api'

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // const [searchLoading, setSearchLoading] = useState(false) // Unused variable
  const [searchTitle, setSearchTitle] = useState('')
  const [searchLocation, setSearchLocation] = useState('')
  const [totalJobs, setTotalJobs] = useState(0)
  const [featuredJobs, setFeaturedJobs] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  
  // Filter states
  const [jobType, setJobType] = useState('')
  const [experienceLevel, setExperienceLevel] = useState('')
  const [workArrangement, setWorkArrangement] = useState('')
  const [company, setCompany] = useState('')
  const [industry, setIndustry] = useState('')
  const [salaryMin, setSalaryMin] = useState('')
  const [salaryMax, setSalaryMax] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [postedSince, setPostedSince] = useState('')
  const [ordering, setOrdering] = useState('latest')
  
  // Filter options
  const [filterOptions, setFilterOptions] = useState<JobFilters | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [hasNext, setHasNext] = useState(false)
  const [hasPrevious, setHasPrevious] = useState(false)
  
  // Company modal states
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null)
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false)

  const handleCompanyClick = (job: Job) => {
    setSelectedCompany(job.company)
    setIsCompanyModalOpen(true)
  }

  const handleCloseCompanyModal = () => {
    setIsCompanyModalOpen(false)
    setSelectedCompany(null)
  }

  const fetchJobs = async (params?: JobSearchParams, isSearch = false) => {
    try {
      if (isSearch) {
        setSearchLoading(true)
      } else {
        setLoading(true)
      }
      setError(null)
      
      const response = params 
        ? await apiClient.searchJobs(params)
        : await apiClient.getJobs()
      
      setJobs(response.results.jobs)
      setTotalJobs(response.results.total_count)
      setFeaturedJobs(response.results.featured_count)
      
      // Update pagination
      setCurrentPage(params?.page || 1)
      setTotalPages(Math.ceil(response.count / (params?.page_size || 20)))
      setHasNext(!!response.next)
      setHasPrevious(!!response.previous)
      
    } catch (error) {
      console.error('Failed to fetch jobs:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to load jobs'
      setError(errorMessage)
      handleApiError(error as Error)
    } finally {
      setLoading(false)
      // setSearchLoading(false) // Unused variable
    }
  }

  const fetchFilterOptions = async () => {
    try {
      const filters = await apiClient.getJobFilters()
      setFilterOptions(filters)
    } catch (error) {
      console.error('Failed to fetch filter options:', error)
    }
  }

  const buildSearchParams = (): JobSearchParams => {
    const params: JobSearchParams = {
      page: currentPage,
      page_size: 20,
      ordering
    }
    
    if (searchTitle) params.search = searchTitle
    if (searchLocation) params.location = searchLocation
    if (jobType) params.job_type = jobType
    if (experienceLevel) params.experience_level = experienceLevel
    if (workArrangement) params.work_arrangement = workArrangement
    if (company) params.company = company
    if (industry) params.industry = industry
    if (salaryMin) params.salary_min = parseInt(salaryMin)
    if (salaryMax) params.salary_max = parseInt(salaryMax)
    if (featuredOnly) params.featured_only = true
    if (postedSince) params.posted_since = parseInt(postedSince)
    
    return params
  }

  const handleSearch = () => {
    setCurrentPage(1)
    const params = buildSearchParams()
    fetchJobs(params)
  }

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage)
    const params = buildSearchParams()
    params.page = newPage
    fetchJobs(params)
  }

  const clearFilters = () => {
    setSearchTitle('')
    setSearchLocation('')
    setJobType('')
    setExperienceLevel('')
    setWorkArrangement('')
    setCompany('')
    setIndustry('')
    setSalaryMin('')
    setSalaryMax('')
    setFeaturedOnly(false)
    setPostedSince('')
    setOrdering('latest')
    setCurrentPage(1)
    fetchJobs()
  }

  useEffect(() => {
    fetchJobs()
    fetchFilterOptions()
  }, [])

  // const formatDate = (dateString: string) => {
  //   const date = new Date(dateString)
  //   return date.toLocaleDateString('en-US', { 
  //     month: 'short', 
  //     day: 'numeric', 
  //     year: 'numeric' 
  //   })
  // } // Unused function

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-leanon-primary">
            Find Your Dream Job
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Browse {totalJobs} job opportunities from top companies
          </p>
          {featuredJobs > 0 && (
            <p className="text-sm text-gray-500">
              {featuredJobs} featured jobs available
            </p>
          )}
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 border border-gray-100">
          {/* Basic Search */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <input
              type="text"
              placeholder="Job title or keywords"
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Location"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button 
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700 text-white w-full py-2 px-4 rounded-md"
            >
              Search Jobs
            </Button>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Button 
                onClick={() => setShowFilters(!showFilters)}
                variant="outline"
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                {showFilters ? 'Hide Filters' : 'Show Filters'} 
                {showFilters ? '▲' : '▼'}
              </Button>
              
              {(jobType || experienceLevel || workArrangement || industry || featuredOnly || postedSince) && (
                <Button 
                  onClick={clearFilters}
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  Clear Filters
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={ordering}
                onChange={(e) => {
                  setOrdering(e.target.value)
                  handleSearch()
                }}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="latest">Latest</option>
                <option value="oldest">Oldest</option>
                <option value="salary_desc">Salary: High to Low</option>
                <option value="salary_asc">Salary: Low to High</option>
                <option value="company_name">Company Name</option>
              </select>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Job Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Type</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Types</option>
                  {filterOptions?.job_types.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Experience Level */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Levels</option>
                  {filterOptions?.experience_levels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>

              {/* Work Arrangement */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Arrangement</label>
                <select
                  value={workArrangement}
                  onChange={(e) => setWorkArrangement(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Arrangements</option>
                  {filterOptions?.work_arrangements.map(arrangement => (
                    <option key={arrangement} value={arrangement}>{arrangement}</option>
                  ))}
                </select>
              </div>

              {/* Industry */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Industries</option>
                  {filterOptions?.industries.map(ind => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>

              {/* Company */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                <input
                  type="text"
                  placeholder="Company name"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Posted Since */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Posted</label>
                <select
                  value={postedSince}
                  onChange={(e) => setPostedSince(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Any time</option>
                  <option value="1">Last 24 hours</option>
                  <option value="7">Last week</option>
                  <option value="30">Last month</option>
                </select>
              </div>

              {/* Salary Range */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary Range</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min salary"
                    value={salaryMin}
                    onChange={(e) => setSalaryMin(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <span className="self-center text-gray-500">to</span>
                  <input
                    type="number"
                    placeholder="Max salary"
                    value={salaryMax}
                    onChange={(e) => setSalaryMax(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Featured Only */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured-only"
                  checked={featuredOnly}
                  onChange={(e) => setFeaturedOnly(e.target.checked)}
                  className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="featured-only" className="text-sm font-medium text-gray-700">
                  Featured jobs only
                </label>
              </div>

              {/* Apply Filters Button */}
              <div className="md:col-span-2 lg:col-span-3">
                <Button 
                  onClick={handleSearch}
                  className="bg-blue-600 hover:bg-blue-700 text-white w-full py-2 px-4 rounded-md"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Error State */}
        {error && (
          <ErrorDisplay 
            error={error} 
            onRetry={() => fetchJobs()}
            className="mb-8"
          />
        )}

        {/* Loading State */}
        {loading && !error && (
          <div className="space-y-6">
            <div className="text-center py-8">
              <PageLoadingSpinner text="Loading jobs..." />
            </div>
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <JobCardSkeleton key={index} />
              ))}
            </div>
          </div>
        )}

        {/* Jobs List */}
        {!loading && !error && jobs.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Available Jobs ({jobs.length})
            </h2>
            <div className="grid gap-6">
              {jobs.map((job) => (
                <Card key={job.id} className="p-6 hover:shadow-lg transition-shadow border border-gray-200">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-semibold text-gray-800">
                          {job.title}
                        </h3>
                        {job.is_featured && (
                          <span className="bg-yellow-100 text-yellow-800 text-xs font-medium px-2.5 py-0.5 rounded">
                            Featured
                          </span>
                        )}
                      </div>
                      
                      <div className="text-lg font-medium mb-3">
                        <button
                          onClick={() => handleCompanyClick(job)}
                          className="text-blue-600 hover:text-blue-800 hover:underline transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded"
                        >
                          {job.company_visible_to_candidates ? job.company.name : 'Confidential Company'}
                        </button>
                        {job.company.verified && (
                          <span className="ml-2 text-green-600 text-sm">✓ Verified</span>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center gap-1">
                          📍 {job.location_display}
                        </span>
                        <span className="flex items-center gap-1">
                          💼 {job.job_type}
                        </span>
                        <span className="flex items-center gap-1">
                          📊 {job.experience_level}
                        </span>
                        <span className="flex items-center gap-1">
                          🏠 {job.work_arrangement}
                        </span>
                      </div>
                      
                      {job.salary_range_display && (
                        <div className="text-green-600 font-medium mb-3">
                          💰 {job.salary_range_display}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Posted {job.days_since_posted === 0 ? 'today' : `${job.days_since_posted} days ago`}</span>
                        <span>👁 {job.view_count} views</span>
                        <span>📝 {job.application_count} applications</span>
                      </div>
                    </div>
                    
                    <div className="ml-6 flex flex-col gap-2">
                      <Button 
                        onClick={() => window.location.href = `/jobs/${job.id}`}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
                      >
                        View Details
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => window.location.href = `/apply/${job.id}`}
                        className="border-blue-600 text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-md"
                      >
                        Apply Now
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && jobs.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center space-x-4 mt-8">
            <Button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={!hasPrevious}
              variant="outline"
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </Button>
            
            <div className="flex items-center space-x-2">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum
                if (totalPages <= 5) {
                  pageNum = i + 1
                } else if (currentPage <= 3) {
                  pageNum = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = currentPage - 2 + i
                }
                
                return (
                  <Button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    variant={pageNum === currentPage ? "default" : "outline"}
                    className={`w-10 h-10 p-0 ${pageNum === currentPage ? 'bg-blue-600 text-white' : ''}`}
                  >
                    {pageNum}
                  </Button>
                )
              })}
            </div>

            <Button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={!hasNext}
              variant="outline"
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </Button>
          </div>
        )}

        {/* Results Summary */}
        {!loading && jobs.length > 0 && (
          <div className="text-center text-gray-600 mt-4">
            Showing {Math.min(currentPage * 20 - 19, totalJobs)} - {Math.min(currentPage * 20, totalJobs)} of {totalJobs} jobs
            {featuredJobs > 0 && (
              <span className="ml-2">({featuredJobs} featured)</span>
            )}
          </div>
        )}

        {/* No Jobs Found */}
        {!loading && jobs.length === 0 && (
          <div className="text-center py-16">
            <div className="bg-gray-50 rounded-lg p-12 max-w-2xl mx-auto">
              <h2 className="text-2xl font-semibold text-gray-700 mb-4">
                No Jobs Found
              </h2>
              <p className="text-gray-600 mb-6">
                We couldn&apos;t find any jobs matching your search criteria. 
                Try adjusting your search terms or browse all available positions.
              </p>
              <Button 
                onClick={() => {
                  setSearchTitle('')
                  setSearchLocation('')
                  fetchJobs()
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md"
              >
                View All Jobs
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Company Info Modal */}
      <CompanyInfoModal
        isOpen={isCompanyModalOpen}
        onClose={handleCloseCompanyModal}
        company={selectedCompany}
        isAnonymous={selectedCompany && jobs.find(j => j.company.id === selectedCompany.id)?.company_visible_to_candidates === false}
      />
    </PageLayout>
  )
}